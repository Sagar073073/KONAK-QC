import React, { useEffect, useState } from 'react';
import { Check, Copy, Trash2, Users, X } from 'lucide-react';
import {
  CONCRETE_GRADES,
  FULL_MONTHS,
  MATERIAL_FOLDERS,
  QC_STAGES,
  QC_TRADES,
} from '../data/seed2026';
import {
  ConcreteGrade,
  ConcreteType,
  CubeCuring,
  CubeGrade,
  CubeResult,
  CubeTest,
  MaterialLot,
  MaterialResult,
  NcrItem,
  NcrStatus,
  NcrType,
  PourCard,
  QcEntry,
  TbtMeeting,
  WorkspaceMember,
} from '../types/qc';

export type ActiveModal =
  | null
  | { type: 'actionSheet' }
  | { type: 'qc'; villaNum?: number }
  | { type: 'mat'; folder?: string }
  | { type: 'pour'; card?: PourCard; prefillVilla?: string; monthOverride?: number }
  | { type: 'ncr' }
  | { type: 'tbt' }
  | { type: 'cube' }
  | { type: 'abstract'; monthIdx: number }
  | { type: 'paste' }
  | { type: 'team' };

interface QcModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  onSwitchModal: (next: ActiveModal) => void;
  nextPcNo: number;
  monthlyAbstract: number[];
  workspaceId: string;
  currentUid: string;
  isOwner: boolean;
  members: WorkspaceMember[];
  onSaveQc: (data: Omit<QcEntry, 'id' | 'workspaceId' | 'authorId'>) => Promise<void>;
  onSaveMat: (data: Omit<MaterialLot, 'id' | 'workspaceId' | 'authorId'>) => Promise<void>;
  onSavePour: (
    data: Omit<PourCard, 'id' | 'workspaceId' | 'authorId' | 'verified' | 'verifies'>,
    editId?: string
  ) => Promise<void>;
  onSaveNcr: (data: Omit<NcrItem, 'id' | 'workspaceId' | 'authorId'>) => Promise<void>;
  onSaveTbt: (data: Omit<TbtMeeting, 'id' | 'workspaceId' | 'authorId'>) => Promise<void>;
  onSaveCube: (data: Omit<CubeTest, 'id' | 'workspaceId' | 'authorId'>) => Promise<void>;
  onSaveAbstract: (monthIdx: number, cumValue: number) => Promise<void>;
  onImportPastedRows: (
    rows: Omit<PourCard, 'id' | 'workspaceId' | 'authorId' | 'verified' | 'verifies'>[]
  ) => Promise<void>;
  onAddMember: (uid: string, name: string, role: 'engineer' | 'manager') => Promise<void>;
  onRemoveMember: (uid: string) => Promise<void>;
  onSwitchWorkspace: (targetWorkspaceId: string) => Promise<void>;
}

function ModalShell({
  title,
  onClose,
  children,
  maxWidth = 'sm:max-w-lg',
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-white w-full ${maxWidth} rounded-t-2xl sm:rounded-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 shadow-xl`}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-900">{title}</h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function QcModals({
  modal,
  onClose,
  onSwitchModal,
  nextPcNo,
  monthlyAbstract,
  workspaceId,
  currentUid,
  isOwner,
  members,
  onSaveQc,
  onSaveMat,
  onSavePour,
  onSaveNcr,
  onSaveTbt,
  onSaveCube,
  onSaveAbstract,
  onImportPastedRows,
  onAddMember,
  onRemoveMember,
  onSwitchWorkspace,
}: QcModalsProps) {
  const [submitting, setSubmitting] = useState(false);

  // QC Form
  const [qDate, setQDate] = useState('2026-12-17');
  const [qVilla, setQVilla] = useState('1');
  const [qStage, setQStage] = useState<string>(QC_STAGES[0]);
  const [qTrade, setQTrade] = useState<string>(QC_TRADES[0]);
  const [qContractor, setQContractor] = useState('CONNECT');
  const [qDesc, setQDesc] = useState('');
  const [qCheckings, setQCheckings] = useState('1');
  const [qClRaised, setQClRaised] = useState('1');
  const [qClDone, setQClDone] = useState('1');
  const [qRectRaised, setQRectRaised] = useState('0');
  const [qRectDone, setQRectDone] = useState('0');
  const [qSnagsRaised, setQSnagsRaised] = useState('0');
  const [qSnagsClosed, setQSnagsClosed] = useState('0');

  // Material Form
  const [mDate, setMDate] = useState('2026-12-17');
  const [mChallan, setMChallan] = useState('');
  const [mFolder, setMFolder] = useState<string>(MATERIAL_FOLDERS[0].name);
  const [mQty, setMQty] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mSupplier, setMSupplier] = useState('');
  const [mResult, setMResult] = useState<MaterialResult>('PASS');
  const [mNote, setMNote] = useState('');

  // Pour Card Form
  const [pNo, setPNo] = useState('1');
  const [pDate, setPDate] = useState('2026-12-15');
  const [pVilla, setPVilla] = useState('');
  const [pStruct, setPStruct] = useState('');
  const [pType, setPType] = useState<ConcreteType>('RCC');
  const [pGrade, setPGrade] = useState<ConcreteGrade>('M-25');
  const [pQty, setPQty] = useState('');
  const [pContractor, setPContractor] = useState('CONNECT');
  const [pRemarks, setPRemarks] = useState('');

  // NCR Form
  const [nDate, setNDate] = useState('2026-12-17');
  const [nVilla, setNVilla] = useState('');
  const [nType, setNType] = useState<NcrType>('Snag');
  const [nStatus, setNStatus] = useState<NcrStatus>('Open');
  const [nDebit, setNDebit] = useState('0');
  const [nContractor, setNContractor] = useState('CONNECT');
  const [nDesc, setNDesc] = useState('');

  // TBT Form
  const [tDate, setTDate] = useState('2026-12-17');
  const [tLocation, setTLocation] = useState('');
  const [tTopic, setTTopic] = useState('');
  const [tConductor, setTConductor] = useState('QC Engineer');
  const [tAgency, setTAgency] = useState('CONNECT');
  const [tCount, setTCount] = useState('14');
  const [tNotes, setTNotes] = useState('');

  // Cube Form
  const [cDate, setCDate] = useState('2026-12-12');
  const [cVilla, setCVilla] = useState('');
  const [cGrade, setCGrade] = useState<CubeGrade>('M-25');
  const [c7d, setC7d] = useState('');
  const [c28d, setC28d] = useState('');
  const [cCuring, setCCuring] = useState<CubeCuring>('In Curing Tank');
  const [cResult, setCResult] = useState<CubeResult>('PASS');

  // Abstract Form
  const [absCum, setAbsCum] = useState('0');

  // Paste Form
  const [pasteRows, setPasteRows] = useState('');

  // Team Form
  const [copiedId, setCopiedId] = useState(false);
  const [memberUid, setMemberUid] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState<'engineer' | 'manager'>('engineer');
  const [targetWsId, setTargetWsId] = useState(workspaceId);

  useEffect(() => {
    if (!modal) return;
    if (modal.type === 'qc') {
      setQDate('2026-12-17');
      setQVilla(modal.villaNum ? String(modal.villaNum) : '1');
      setQContractor('CONNECT');
      setQDesc('');
      setQCheckings('1');
      setQClRaised('1');
      setQClDone('1');
      setQRectRaised('0');
      setQRectDone('0');
      setQSnagsRaised('0');
      setQSnagsClosed('0');
    } else if (modal.type === 'mat') {
      setMDate('2026-12-17');
      setMChallan('');
      setMFolder(modal.folder || MATERIAL_FOLDERS[0].name);
      setMQty('');
      setMDesc('');
      setMSupplier('');
      setMResult('PASS');
      setMNote('');
    } else if (modal.type === 'pour') {
      if (modal.card) {
        setPNo(String(modal.card.pcNo));
        setPDate(modal.card.date);
        setPVilla(modal.card.villa);
        setPStruct(modal.card.structure);
        setPType(modal.card.type);
        setPGrade(modal.card.grade);
        setPQty(String(modal.card.qty));
        setPContractor(modal.card.contractor);
        setPRemarks(modal.card.remarks || '');
      } else {
        const mi = typeof modal.monthOverride === 'number' ? modal.monthOverride : 11;
        setPNo(String(nextPcNo));
        setPDate(`2026-${String(mi + 1).padStart(2, '0')}-15`);
        setPVilla(modal.prefillVilla || '');
        setPStruct('');
        setPType('RCC');
        setPGrade('M-25');
        setPQty('');
        setPContractor('CONNECT');
        setPRemarks('');
      }
    } else if (modal.type === 'abstract') {
      setAbsCum(String(monthlyAbstract[modal.monthIdx] ?? 0));
    } else if (modal.type === 'team') {
      setTargetWsId(workspaceId);
    }
  }, [modal, nextPcNo, monthlyAbstract, workspaceId]);

  if (!modal) return null;

  if (modal.type === 'actionSheet') {
    const actions = [
      {
        title: 'Log Site Checking & Checklist',
        sub: 'Checkings, CL Raised/Done & Rectifications',
        tone: 'border-rose-200 bg-rose-50/70 hover:bg-rose-50 text-rose-700',
        onClick: () => onSwitchModal({ type: 'qc' }),
      },
      {
        title: 'Raise Snag / NCR / Debit Note',
        sub: 'Open vs Rectified tracking & contractor debits',
        tone: 'border-purple-200 bg-purple-50/70 hover:bg-purple-50 text-purple-700',
        onClick: () => onSwitchModal({ type: 'ncr' }),
      },
      {
        title: 'Log Material Received & QC Tests',
        sub: 'Challan, Qty, IS-Spec & Pass / Fail',
        tone: 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-700',
        onClick: () => onSwitchModal({ type: 'mat' }),
      },
      {
        title: 'Add Concrete Pour Card',
        sub: '2026 PCC / RCC Pour Register',
        tone: 'border-sky-200 bg-sky-50/70 hover:bg-sky-50 text-sky-700',
        onClick: () => onSwitchModal({ type: 'pour' }),
      },
      {
        title: 'Log TBT Safety & QC Briefing',
        sub: 'Daily Toolbox Talk & attendee count',
        tone: 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800',
        onClick: () => onSwitchModal({ type: 'tbt' }),
      },
      {
        title: 'Log Concrete Cube Test (IS 456)',
        sub: 'Cast date, Pour Ref, MPa & Curing',
        tone: 'border-amber-200 bg-amber-50/70 hover:bg-amber-50 text-amber-800',
        onClick: () => onSwitchModal({ type: 'cube' }),
      },
    ];
    return (
      <ModalShell title="Log Site QC Entry" onClose={onClose} maxWidth="sm:max-w-md">
        <div className="p-4 space-y-2 overflow-y-auto">
          {actions.map((a) => (
            <button
              key={a.title}
              type="button"
              onClick={a.onClick}
              className={`w-full p-3.5 rounded-xl border text-left transition-colors ${a.tone}`}
            >
              <p className="text-xs font-bold">{a.title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{a.sub}</p>
            </button>
          ))}
        </div>
      </ModalShell>
    );
  }

  if (modal.type === 'qc') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSaveQc({
          date: qDate,
          villa: qVilla,
          stage: qStage,
          trade: qTrade,
          contractor: qContractor,
          desc: qDesc,
          checkings: parseInt(qCheckings, 10) || 0,
          clRaised: parseInt(qClRaised, 10) || 0,
          clDone: parseInt(qClDone, 10) || 0,
          rectRaised: parseInt(qRectRaised, 10) || 0,
          rectDone: parseInt(qRectDone, 10) || 0,
          snagsRaised: parseInt(qSnagsRaised, 10) || 0,
          snagsClosed: parseInt(qSnagsClosed, 10) || 0,
        });
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell title="Log Site Checking, Checklist & Rectification" onClose={onClose}>
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Inspection Date *
              </label>
              <input
                type="date"
                required
                value={qDate}
                onChange={(e) => setQDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Villa Folder (1–64) *
              </label>
              <select
                value={qVilla}
                onChange={(e) => setQVilla(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {Array.from({ length: 64 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={String(n)}>
                    Villa {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stage / Level *
              </label>
              <select
                value={qStage}
                onChange={(e) => setQStage(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {QC_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Trade / Discipline *
              </label>
              <select
                value={qTrade}
                onChange={(e) => setQTrade(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {QC_TRADES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contractor / Agency *
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={qContractor}
                onChange={(e) => setQContractor(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Checklist / Activity *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                placeholder="Pre-pour slab / brickwork check"
                value={qDesc}
                onChange={(e) => setQDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-rose-50/70 p-3 rounded-xl border border-rose-100">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Checkings *</label>
              <input
                type="number"
                min="0"
                required
                value={qCheckings}
                onChange={(e) => setQCheckings(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">CL Raised *</label>
              <input
                type="number"
                min="0"
                required
                value={qClRaised}
                onChange={(e) => setQClRaised(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">CL Done *</label>
              <input
                type="number"
                min="0"
                required
                value={qClDone}
                onChange={(e) => setQClDone(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 bg-purple-50/70 p-3 rounded-xl border border-purple-100">
            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1">Rect. Raised</label>
              <input
                type="number"
                min="0"
                value={qRectRaised}
                onChange={(e) => setQRectRaised(e.target.value)}
                className="w-full px-2 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1">Rectified</label>
              <input
                type="number"
                min="0"
                value={qRectDone}
                onChange={(e) => setQRectDone(e.target.value)}
                className="w-full px-2 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1">Snags Raised</label>
              <input
                type="number"
                min="0"
                value={qSnagsRaised}
                onChange={(e) => setQSnagsRaised(e.target.value)}
                className="w-full px-2 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1">Snags Closed</label>
              <input
                type="number"
                min="0"
                value={qSnagsClosed}
                onChange={(e) => setQSnagsClosed(e.target.value)}
                className="w-full px-2 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save QC Entry'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'mat') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSaveMat({
          date: mDate,
          challan: mChallan,
          folder: mFolder,
          qty: mQty,
          desc: mDesc,
          supplier: mSupplier,
          result: mResult,
          note: mNote,
        });
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell title="Log Material Received & QC Tests" onClose={onClose}>
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Received Date *
              </label>
              <input
                type="date"
                required
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Challan / DC No. *
              </label>
              <input
                type="text"
                required
                maxLength={60}
                placeholder="DC-2026-418"
                value={mChallan}
                onChange={(e) => setMChallan(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Material Folder *
              </label>
              <select
                value={mFolder}
                onChange={(e) => setMFolder(e.target.value)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {MATERIAL_FOLDERS.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity & Unit *
              </label>
              <input
                type="text"
                required
                maxLength={50}
                placeholder="12,000 Nos / 18 MT"
                value={mQty}
                onChange={(e) => setMQty(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Material Description *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                placeholder="First-Class Red Bricks"
                value={mDesc}
                onChange={(e) => setMDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supplier / Brand *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                placeholder="Supplier name"
                value={mSupplier}
                onChange={(e) => setMSupplier(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Final QC Result *
            </label>
            <select
              value={mResult}
              onChange={(e) => setMResult(e.target.value as MaterialResult)}
              className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              <option value="PASS">PASS — Accepted for Site Use</option>
              <option value="FAIL">FAIL — Rejected / Hold</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Test Values / Note
            </label>
            <input
              type="text"
              maxLength={240}
              placeholder="Dimension, water absorption, MTC verified..."
              value={mNote}
              onChange={(e) => setMNote(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Material Received'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'pour') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSavePour(
          {
            pcNo: parseInt(pNo, 10) || 1,
            date: pDate,
            villa: pVilla,
            structure: pStruct,
            type: pType,
            grade: pGrade,
            qty: parseFloat(pQty) || 0.1,
            contractor: pContractor || 'CONNECT',
            remarks: pRemarks,
          },
          modal.card?.id
        );
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell
        title={modal.card ? `Update PC #${modal.card.pcNo}` : 'Add Concrete Pour Card'}
        onClose={onClose}
      >
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pour Card No. *
              </label>
              <input
                type="number"
                required
                min="1"
                value={pNo}
                onChange={(e) => setPNo(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date (2026) *
              </label>
              <input
                type="date"
                required
                min="2026-01-01"
                max="2026-12-31"
                value={pDate}
                onChange={(e) => setPDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Villa / Location *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                placeholder="V-12 or V-50&51"
                value={pVilla}
                onChange={(e) => setPVilla(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Structure Details *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                placeholder="FF Roof Slab"
                value={pStruct}
                onChange={(e) => setPStruct(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">PCC / RCC</label>
              <select
                value={pType}
                onChange={(e) => setPType(e.target.value as ConcreteType)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="RCC">RCC</option>
                <option value="PCC">PCC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Grade</label>
              <select
                value={pGrade}
                onChange={(e) => setPGrade(e.target.value as ConcreteGrade)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {CONCRETE_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Qty (Cum) *</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={pQty}
                onChange={(e) => setPQty(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                RMC Contractor
              </label>
              <input
                type="text"
                maxLength={60}
                value={pContractor}
                onChange={(e) => setPContractor(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Remarks</label>
              <input
                type="text"
                maxLength={300}
                value={pRemarks}
                onChange={(e) => setPRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : modal.card ? 'Update Pour Card' : 'Save Pour Card'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'ncr') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSaveNcr({
          date: nDate,
          villa: nVilla,
          type: nType,
          status: nStatus,
          debit: parseFloat(nDebit) || 0,
          contractor: nContractor,
          desc: nDesc,
        });
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell title="Raise Snag, NCR or Debit Note" onClose={onClose}>
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={nDate}
                onChange={(e) => setNDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Villa / Location *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                placeholder="V-54"
                value={nVilla}
                onChange={(e) => setNVilla(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
              <select
                value={nType}
                onChange={(e) => setNType(e.target.value as NcrType)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="Snag">Snag</option>
                <option value="NCR">NCR</option>
                <option value="Debit Note">Debit Note</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={nStatus}
                onChange={(e) => setNStatus(e.target.value as NcrStatus)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="Open">Open</option>
                <option value="Rectified">Rectified</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Debit (₹)</label>
              <input
                type="number"
                min="0"
                value={nDebit}
                onChange={(e) => setNDebit(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contractor *</label>
            <input
              type="text"
              required
              maxLength={60}
              value={nContractor}
              onChange={(e) => setNContractor(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Observation / Rectification Scope *
            </label>
            <textarea
              rows={2}
              required
              maxLength={300}
              value={nDesc}
              onChange={(e) => setNDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Issue'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'tbt') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSaveTbt({
          date: tDate,
          location: tLocation,
          topic: tTopic,
          conductor: tConductor,
          agency: tAgency,
          count: parseInt(tCount, 10) || 1,
          notes: tNotes,
        });
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell title="Log TBT Meeting (Toolbox Talk)" onClose={onClose}>
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={tDate}
                onChange={(e) => setTDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Villa / Zone *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                placeholder="V-45 to V-56"
                value={tLocation}
                onChange={(e) => setTLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Topic *</label>
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Slab Pouring & Vibrator Usage"
              value={tTopic}
              onChange={(e) => setTTopic(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Conducted By *
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={tConductor}
                onChange={(e) => setTConductor(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agency *</label>
              <input
                type="text"
                required
                maxLength={60}
                value={tAgency}
                onChange={(e) => setTAgency(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Attendees *</label>
              <input
                type="number"
                min="1"
                required
                value={tCount}
                onChange={(e) => setTCount(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Key Points</label>
            <textarea
              rows={2}
              maxLength={300}
              value={tNotes}
              onChange={(e) => setTNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save TBT'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'cube') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSaveCube({
          date: cDate,
          villa: cVilla,
          grade: cGrade,
          d7: c7d,
          d28: c28d,
          curing: cCuring,
          result: cResult,
        });
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell title="Log Concrete Cube Test (IS 456)" onClose={onClose}>
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cast Date *
              </label>
              <input
                type="date"
                required
                value={cDate}
                onChange={(e) => setCDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pour Ref / Villa *
              </label>
              <input
                type="text"
                required
                maxLength={60}
                placeholder="PC #39 · V-56"
                value={cVilla}
                onChange={(e) => setCVilla(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Grade</label>
              <select
                value={cGrade}
                onChange={(e) => setCGrade(e.target.value as CubeGrade)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="M-20">M-20</option>
                <option value="M-25">M-25</option>
                <option value="M-25 WPC">M-25 WPC</option>
                <option value="M-30">M-30</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">7-Day MPa</label>
              <input
                type="number"
                step="0.1"
                placeholder="21.5"
                value={c7d}
                onChange={(e) => setC7d(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">28-Day MPa</label>
              <input
                type="number"
                step="0.1"
                placeholder="31.2"
                value={c28d}
                onChange={(e) => setC28d(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Curing</label>
              <select
                value={cCuring}
                onChange={(e) => setCCuring(e.target.value as CubeCuring)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="In Curing Tank">In Curing Tank</option>
                <option value="7-Day Tested">7-Day Tested</option>
                <option value="28-Day Completed">28-Day Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Result</label>
              <select
                value={cResult}
                onChange={(e) => setCResult(e.target.value as CubeResult)}
                className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="PASS">PASS</option>
                <option value="PENDING">PENDING</option>
                <option value="FAIL">FAIL</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Cube Test'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'abstract') {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      try {
        await onSaveAbstract(modal.monthIdx, parseFloat(absCum) || 0);
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell
        title={`Update ${FULL_MONTHS[modal.monthIdx]} 2026`}
        onClose={onClose}
        maxWidth="sm:max-w-sm"
      >
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Concrete Volume (Cum)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              value={absCum}
              onChange={(e) => setAbsCum(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'paste') {
    const handleImport = async () => {
      const raw = pasteRows.trim();
      if (!raw) return;
      const parsed: Omit<PourCard, 'id' | 'workspaceId' | 'authorId' | 'verified' | 'verifies'>[] = [];
      raw
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .forEach((line, idx) => {
          const cols = line.split('\t').map((s) => s.trim());
          if (cols.length < 4) return;
          const rawType = cols[4] === 'PCC' ? 'PCC' : 'RCC';
          const rawGrade = CONCRETE_GRADES.includes(cols[5] as ConcreteGrade)
            ? (cols[5] as ConcreteGrade)
            : 'M-25';
          parsed.push({
            pcNo: parseInt(cols[0], 10) || nextPcNo + idx,
            date: /^\d{4}-\d{2}-\d{2}$/.test(cols[1]) ? cols[1] : '2026-12-17',
            villa: cols[2] || 'V-01',
            structure: cols[3] || 'Slab',
            type: rawType,
            grade: rawGrade,
            qty: parseFloat(cols[6]) || 1,
            contractor: cols[7] || 'CONNECT',
            remarks: '',
          });
        });

      if (!parsed.length) return;
      setSubmitting(true);
      try {
        await onImportPastedRows(parsed);
        setPasteRows('');
        onClose();
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <ModalShell title="Paste Rows from Pour Card Sheet" onClose={onClose} maxWidth="sm:max-w-md">
        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-600">
            Tab-separated columns:{' '}
            <code className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
              PC No, YYYY-MM-DD, Villa, Structure, PCC/RCC, Grade, Qty, Contractor
            </code>
          </p>
          <textarea
            rows={5}
            value={pasteRows}
            onChange={(e) => setPasteRows(e.target.value)}
            placeholder={'40\t2026-12-17\tV-12\tFF Roof Slab\tRCC\tM-25\t18.5\tCONNECT'}
            className="w-full p-2.5 text-xs rounded-lg border border-slate-300 font-mono"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting || !pasteRows.trim()}
              onClick={handleImport}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {submitting ? 'Importing...' : 'Import Rows'}
            </button>
          </div>
        </div>
      </ModalShell>
    );
  }

  // Team Workspace Access Modal
  return (
    <ModalShell title="Team Workspace & Sharing" onClose={onClose} maxWidth="sm:max-w-md">
      <div className="p-5 overflow-y-auto space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
          <p className="text-xs font-semibold text-slate-700">Your User ID (Share with Workspace Owner)</p>
          <div className="flex items-center justify-between gap-2">
            <code className="text-xs font-mono text-slate-900 truncate">{currentUid}</code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(currentUid);
                setCopiedId(true);
                setTimeout(() => setCopiedId(false), 1800);
              }}
              className="text-xs font-semibold px-2.5 py-1 rounded bg-white border border-slate-200 inline-flex items-center gap-1 shrink-0"
            >
              {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-800">Open Team Workspace by ID</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={targetWsId}
              onChange={(e) => setTargetWsId(e.target.value)}
              placeholder="Paste owner Workspace ID..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 font-mono"
            />
            <button
              type="button"
              disabled={submitting || !targetWsId.trim()}
              onClick={async () => {
                setSubmitting(true);
                try {
                  await onSwitchWorkspace(targetWsId.trim());
                  onClose();
                } finally {
                  setSubmitting(false);
                }
              }}
              className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Switch
            </button>
          </div>
          {workspaceId !== currentUid && (
            <button
              type="button"
              onClick={() => onSwitchWorkspace(currentUid)}
              className="text-xs font-semibold text-purple-700 hover:underline"
            >
              Return to My Own Workspace
            </button>
          )}
        </div>

        {isOwner && (
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-700" />
              <h3 className="text-xs font-bold text-slate-900">Authorize Site Engineers</h3>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!memberUid.trim()) return;
                setSubmitting(true);
                try {
                  await onAddMember(memberUid.trim(), memberName.trim() || 'Site Engineer', memberRole);
                  setMemberUid('');
                  setMemberName('');
                } finally {
                  setSubmitting(false);
                }
              }}
              className="space-y-2"
            >
              <input
                type="text"
                required
                placeholder="Colleague User ID"
                value={memberUid}
                onChange={(e) => setMemberUid(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-mono"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Engineer Name"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <select
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value as 'engineer' | 'manager')}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="engineer">Engineer</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold"
              >
                {submitting ? 'Adding...' : 'Grant Workspace Access'}
              </button>
            </form>

            {members.length > 0 && (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {members.map((m) => (
                  <div key={m.uid} className="px-3 py-2 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-900">{m.displayName}</p>
                      <p className="text-[10px] font-mono text-slate-500">
                        {m.role} · {m.uid}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveMember(m.uid)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ModalShell>
  );
}
