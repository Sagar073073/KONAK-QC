import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_MONTHLY_ABSTRACT, INITIAL_POUR_CARDS } from '../data/seed2026';
import {
  CubeTest,
  MaterialLot,
  NcrItem,
  NcrStatus,
  PourCard,
  QcEntry,
  SCHEMA_LIMITS,
  TbtMeeting,
  WorkspaceDoc,
  WorkspaceMember,
} from '../types/qc';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function trimTo(val: string, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

function validDate(dateStr: string): string {
  const s = String(dateStr ?? '').trim();
  return SCHEMA_LIMITS.DATE_REGEX.test(s) ? s : '2026-12-17';
}

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  return uid;
}

const seedInFlight = new Map<string, Promise<void>>();

export async function ensureWorkspaceAndSeed(uid: string): Promise<WorkspaceDoc> {
  const wsPath = `workspaces/${uid}`;
  const wsRef = doc(db, 'workspaces', uid);

  let snap;
  try {
    snap = await getDoc(wsRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, wsPath);
  }

  if (!snap.exists()) {
    try {
      await setDoc(wsRef, {
        ownerId: uid,
        projectName: 'M/S Ankura Homes · Phase 1 · 64 Villas',
        seeded: false,
        monthlyAbstract: [...DEFAULT_MONTHLY_ABSTRACT],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      snap = await getDoc(wsRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, wsPath);
    }
  }

  const data = snap.data() as Omit<WorkspaceDoc, 'id'>;
  if (!data.seeded) {
    if (!seedInFlight.has(uid)) {
      const p = (async () => {
        try {
          const batch = writeBatch(db);
          INITIAL_POUR_CARDS.forEach((c) => {
            const pcRef = doc(db, 'workspaces', uid, 'pourCards', c.id);
            batch.set(pcRef, {
              workspaceId: uid,
              authorId: uid,
              pcNo: c.pcNo,
              date: c.date,
              villa: trimTo(c.villa, SCHEMA_LIMITS.VILLA_MAX),
              structure: trimTo(c.structure, SCHEMA_LIMITS.STRUCTURE_MAX),
              type: c.type,
              grade: c.grade,
              qty: c.qty,
              contractor: trimTo(c.contractor, SCHEMA_LIMITS.CONTRACTOR_MAX),
              remarks: trimTo(c.remarks, SCHEMA_LIMITS.REMARKS_MAX),
              verified: c.verified,
              verifies: c.verifies,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          batch.update(wsRef, {
            seeded: true,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${wsPath}/pourCards`);
        } finally {
          seedInFlight.delete(uid);
        }
      })();
      seedInFlight.set(uid, p);
    }
    await seedInFlight.get(uid);
    return {
      id: uid,
      ownerId: data.ownerId,
      projectName: data.projectName,
      seeded: true,
      monthlyAbstract: Array.isArray(data.monthlyAbstract) && data.monthlyAbstract.length === 12
        ? data.monthlyAbstract
        : [...DEFAULT_MONTHLY_ABSTRACT],
    };
  }

  return {
    id: uid,
    ownerId: data.ownerId,
    projectName: data.projectName,
    seeded: Boolean(data.seeded),
    monthlyAbstract: Array.isArray(data.monthlyAbstract) && data.monthlyAbstract.length === 12
      ? data.monthlyAbstract
      : [...DEFAULT_MONTHLY_ABSTRACT],
  };
}

export async function loadWorkspaceById(workspaceId: string): Promise<WorkspaceDoc> {
  const wsPath = `workspaces/${workspaceId}`;
  try {
    const snap = await getDoc(doc(db, 'workspaces', workspaceId));
    if (!snap.exists()) {
      throw new Error('Workspace not found or access denied.');
    }
    const data = snap.data() as Omit<WorkspaceDoc, 'id'>;
    return {
      id: snap.id,
      ownerId: data.ownerId,
      projectName: data.projectName,
      seeded: Boolean(data.seeded),
      monthlyAbstract: Array.isArray(data.monthlyAbstract) && data.monthlyAbstract.length === 12
        ? data.monthlyAbstract
        : [...DEFAULT_MONTHLY_ABSTRACT],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, wsPath);
  }
}

export interface WorkspaceBundle {
  workspace: WorkspaceDoc;
  pourCards: PourCard[];
  qcEntries: QcEntry[];
  ncrs: NcrItem[];
  materials: MaterialLot[];
  tbts: TbtMeeting[];
  cubes: CubeTest[];
}

async function fetchSubcollection<T>(workspaceId: string, sub: string): Promise<T[]> {
  const path = `workspaces/${workspaceId}/${sub}`;
  try {
    const q = query(
      collection(db, 'workspaces', workspaceId, sub),
      where('workspaceId', '==', workspaceId),
      limit(500)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllWorkspaceData(workspaceId: string, currentUid: string): Promise<WorkspaceBundle> {
  const workspace =
    workspaceId === currentUid
      ? await ensureWorkspaceAndSeed(currentUid)
      : await loadWorkspaceById(workspaceId);

  const [pourCards, qcEntries, ncrs, materials, tbts, cubes] = await Promise.all([
    fetchSubcollection<PourCard>(workspaceId, 'pourCards'),
    fetchSubcollection<QcEntry>(workspaceId, 'qcEntries'),
    fetchSubcollection<NcrItem>(workspaceId, 'ncrs'),
    fetchSubcollection<MaterialLot>(workspaceId, 'materials'),
    fetchSubcollection<TbtMeeting>(workspaceId, 'tbts'),
    fetchSubcollection<CubeTest>(workspaceId, 'cubes'),
  ]);

  pourCards.sort((a, b) => b.date.localeCompare(a.date) || b.pcNo - a.pcNo);
  qcEntries.sort((a, b) => b.date.localeCompare(a.date));
  ncrs.sort((a, b) => b.date.localeCompare(a.date));
  materials.sort((a, b) => b.date.localeCompare(a.date));
  tbts.sort((a, b) => b.date.localeCompare(a.date));
  cubes.sort((a, b) => b.date.localeCompare(a.date));

  return { workspace, pourCards, qcEntries, ncrs, materials, tbts, cubes };
}

export async function createQcEntry(
  workspaceId: string,
  input: Omit<QcEntry, 'id' | 'workspaceId' | 'authorId'>
): Promise<QcEntry> {
  const uid = requireUid();
  const id = `qc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/qcEntries/${id}`;
  const payload = {
    workspaceId,
    authorId: uid,
    date: validDate(input.date),
    villa: trimTo(input.villa || '1', 10),
    stage: trimTo(input.stage || 'GF Roof Slab', 60),
    trade: trimTo(input.trade || 'Civil & RCC', 60),
    contractor: trimTo(input.contractor || 'CONNECT', SCHEMA_LIMITS.CONTRACTOR_MAX),
    desc: trimTo(input.desc || 'Site checking', SCHEMA_LIMITS.DESC_MAX),
    checkings: Math.max(0, Math.min(10000, Number(input.checkings) || 0)),
    clRaised: Math.max(0, Math.min(10000, Number(input.clRaised) || 0)),
    clDone: Math.max(0, Math.min(10000, Number(input.clDone) || 0)),
    rectRaised: Math.max(0, Math.min(10000, Number(input.rectRaised) || 0)),
    rectDone: Math.max(0, Math.min(10000, Number(input.rectDone) || 0)),
    snagsRaised: Math.max(0, Math.min(10000, Number(input.snagsRaised) || 0)),
    snagsClosed: Math.max(0, Math.min(10000, Number(input.snagsClosed) || 0)),
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'qcEntries', id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeQcEntry(workspaceId: string, entryId: string): Promise<void> {
  const path = `workspaces/${workspaceId}/qcEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'qcEntries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createNcrItem(
  workspaceId: string,
  input: Omit<NcrItem, 'id' | 'workspaceId' | 'authorId'>
): Promise<NcrItem> {
  const uid = requireUid();
  const id = `ncr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/ncrs/${id}`;
  const payload = {
    workspaceId,
    authorId: uid,
    date: validDate(input.date),
    villa: trimTo(input.villa || 'V-01', SCHEMA_LIMITS.VILLA_MAX),
    type: input.type,
    status: input.status,
    debit: Math.max(0, Math.min(100000000, Number(input.debit) || 0)),
    contractor: trimTo(input.contractor || 'CONNECT', SCHEMA_LIMITS.CONTRACTOR_MAX),
    desc: trimTo(input.desc || 'Quality observation', SCHEMA_LIMITS.NCR_DESC_MAX),
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'ncrs', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function transitionNcrStatus(
  workspaceId: string,
  ncrId: string,
  nextStatus: NcrStatus
): Promise<void> {
  const path = `workspaces/${workspaceId}/ncrs/${ncrId}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'ncrs', ncrId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeNcrItem(workspaceId: string, ncrId: string): Promise<void> {
  const path = `workspaces/${workspaceId}/ncrs/${ncrId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'ncrs', ncrId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createMaterialLot(
  workspaceId: string,
  input: Omit<MaterialLot, 'id' | 'workspaceId' | 'authorId'>
): Promise<MaterialLot> {
  const uid = requireUid();
  const id = `mat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/materials/${id}`;
  const payload = {
    workspaceId,
    authorId: uid,
    date: validDate(input.date),
    challan: trimTo(input.challan || 'DC-2026', SCHEMA_LIMITS.CHALLAN_MAX),
    folder: trimTo(input.folder || 'Red Brick', 60),
    qty: trimTo(input.qty || '1 Lot', SCHEMA_LIMITS.QTY_STR_MAX),
    desc: trimTo(input.desc || 'Material batch', SCHEMA_LIMITS.MAT_DESC_MAX),
    supplier: trimTo(input.supplier || 'Approved Vendor', SCHEMA_LIMITS.SUPPLIER_MAX),
    result: input.result,
    note: trimTo(input.note || '', SCHEMA_LIMITS.NOTE_MAX),
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'materials', id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeMaterialLot(workspaceId: string, matId: string): Promise<void> {
  const path = `workspaces/${workspaceId}/materials/${matId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'materials', matId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createPourCard(
  workspaceId: string,
  input: Omit<PourCard, 'id' | 'workspaceId' | 'authorId' | 'verified' | 'verifies'>
): Promise<PourCard> {
  const uid = requireUid();
  const id = `pc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/pourCards/${id}`;
  const payload = {
    workspaceId,
    authorId: uid,
    pcNo: Math.max(1, Math.min(100000, Math.round(Number(input.pcNo) || 1))),
    date: validDate(input.date),
    villa: trimTo(input.villa || 'V-01', SCHEMA_LIMITS.VILLA_MAX),
    structure: trimTo(input.structure || 'Slab', SCHEMA_LIMITS.STRUCTURE_MAX),
    type: input.type,
    grade: input.grade,
    qty: Math.max(0.1, Math.min(10000, Number(input.qty) || 0.1)),
    contractor: trimTo(input.contractor || 'CONNECT', SCHEMA_LIMITS.CONTRACTOR_MAX),
    remarks: trimTo(input.remarks || '', SCHEMA_LIMITS.REMARKS_MAX),
    verified: false,
    verifies: 0,
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'pourCards', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePourCardDetails(
  workspaceId: string,
  cardId: string,
  input: Omit<PourCard, 'id' | 'workspaceId' | 'authorId' | 'verified' | 'verifies'>
): Promise<void> {
  const path = `workspaces/${workspaceId}/pourCards/${cardId}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'pourCards', cardId), {
      pcNo: Math.max(1, Math.min(100000, Math.round(Number(input.pcNo) || 1))),
      date: validDate(input.date),
      villa: trimTo(input.villa || 'V-01', SCHEMA_LIMITS.VILLA_MAX),
      structure: trimTo(input.structure || 'Slab', SCHEMA_LIMITS.STRUCTURE_MAX),
      type: input.type,
      grade: input.grade,
      qty: Math.max(0.1, Math.min(10000, Number(input.qty) || 0.1)),
      contractor: trimTo(input.contractor || 'CONNECT', SCHEMA_LIMITS.CONTRACTOR_MAX),
      remarks: trimTo(input.remarks || '', SCHEMA_LIMITS.REMARKS_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleVerifyPourCard(
  workspaceId: string,
  card: PourCard
): Promise<{ verified: boolean; verifies: number }> {
  const path = `workspaces/${workspaceId}/pourCards/${card.id}`;
  const nextVerified = !card.verified;
  const nextVerifies = nextVerified ? card.verifies + 1 : Math.max(0, card.verifies - 1);
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId, 'pourCards', card.id), {
      verified: nextVerified,
      verifies: nextVerifies,
      updatedAt: serverTimestamp(),
    });
    return { verified: nextVerified, verifies: nextVerifies };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removePourCard(workspaceId: string, cardId: string): Promise<void> {
  const path = `workspaces/${workspaceId}/pourCards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'pourCards', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importPourCardsBatch(
  workspaceId: string,
  items: Omit<PourCard, 'id' | 'workspaceId' | 'authorId' | 'verified' | 'verifies'>[]
): Promise<PourCard[]> {
  const uid = requireUid();
  const path = `workspaces/${workspaceId}/pourCards`;
  const batch = writeBatch(db);
  const created: PourCard[] = [];

  items.slice(0, 200).forEach((item, idx) => {
    const id = `imp_${Date.now()}_${idx}`;
    const payload: PourCard = {
      id,
      workspaceId,
      authorId: uid,
      pcNo: Math.max(1, Math.min(100000, Math.round(Number(item.pcNo) || 1))),
      date: validDate(item.date),
      villa: trimTo(item.villa || 'V-01', SCHEMA_LIMITS.VILLA_MAX),
      structure: trimTo(item.structure || 'Slab', SCHEMA_LIMITS.STRUCTURE_MAX),
      type: item.type,
      grade: item.grade,
      qty: Math.max(0.1, Math.min(10000, Number(item.qty) || 0.1)),
      contractor: trimTo(item.contractor || 'CONNECT', SCHEMA_LIMITS.CONTRACTOR_MAX),
      remarks: trimTo(item.remarks || '', SCHEMA_LIMITS.REMARKS_MAX),
      verified: false,
      verifies: 0,
    };
    batch.set(doc(db, 'workspaces', workspaceId, 'pourCards', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    created.push(payload);
  });

  try {
    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createTbtMeeting(
  workspaceId: string,
  input: Omit<TbtMeeting, 'id' | 'workspaceId' | 'authorId'>
): Promise<TbtMeeting> {
  const uid = requireUid();
  const id = `tbt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/tbts/${id}`;
  const payload = {
    workspaceId,
    authorId: uid,
    date: validDate(input.date),
    location: trimTo(input.location || 'Phase 1 Site', SCHEMA_LIMITS.LOCATION_MAX),
    topic: trimTo(input.topic || 'Safety & Quality Briefing', SCHEMA_LIMITS.TOPIC_MAX),
    conductor: trimTo(input.conductor || 'QC Engineer', SCHEMA_LIMITS.CONDUCTOR_MAX),
    agency: trimTo(input.agency || 'CONNECT', SCHEMA_LIMITS.CONTRACTOR_MAX),
    count: Math.max(1, Math.min(5000, Math.round(Number(input.count) || 1))),
    notes: trimTo(input.notes || '', SCHEMA_LIMITS.TBT_NOTES_MAX),
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'tbts', id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeTbtMeeting(workspaceId: string, tbtId: string): Promise<void> {
  const path = `workspaces/${workspaceId}/tbts/${tbtId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'tbts', tbtId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCubeTest(
  workspaceId: string,
  input: Omit<CubeTest, 'id' | 'workspaceId' | 'authorId'>
): Promise<CubeTest> {
  const uid = requireUid();
  const id = `cube_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/cubes/${id}`;
  const payload = {
    workspaceId,
    authorId: uid,
    date: validDate(input.date),
    villa: trimTo(input.villa || 'V-01', 60),
    grade: input.grade,
    d7: trimTo(input.d7 || '', SCHEMA_LIMITS.MPA_MAX),
    d28: trimTo(input.d28 || '', SCHEMA_LIMITS.MPA_MAX),
    curing: input.curing,
    result: input.result,
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'cubes', id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeCubeTest(workspaceId: string, cubeId: string): Promise<void> {
  const path = `workspaces/${workspaceId}/cubes/${cubeId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'cubes', cubeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateMonthlyAbstract(
  workspaceId: string,
  monthlyAbstract: number[]
): Promise<number[]> {
  const path = `workspaces/${workspaceId}`;
  const sanitized = monthlyAbstract.slice(0, 12).map((n) => Math.max(0, Number(n) || 0));
  while (sanitized.length < 12) sanitized.push(0);
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId), {
      monthlyAbstract: sanitized,
      updatedAt: serverTimestamp(),
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  const path = `workspaces/${workspaceId}/members`;
  try {
    const snap = await getDocs(query(collection(db, 'workspaces', workspaceId, 'members'), limit(50)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkspaceMember, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addWorkspaceMember(
  workspaceId: string,
  memberUid: string,
  displayName: string,
  role: 'engineer' | 'manager'
): Promise<WorkspaceMember> {
  const uid = requireUid();
  const cleanUid = memberUid.trim();
  if (!SCHEMA_LIMITS.ID_REGEX.test(cleanUid)) {
    throw new Error('Invalid User ID format.');
  }
  const path = `workspaces/${workspaceId}/members/${cleanUid}`;
  const payload = {
    uid: cleanUid,
    displayName: trimTo(displayName || 'Site Engineer', 80),
    role,
    addedBy: uid,
  };
  try {
    await setDoc(doc(db, 'workspaces', workspaceId, 'members', cleanUid), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: cleanUid, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWorkspaceMember(workspaceId: string, memberUid: string): Promise<void> {
  const path = `workspaces/${workspaceId}/members/${memberUid}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId, 'members', memberUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
