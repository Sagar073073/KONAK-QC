import { MaterialLot, NcrItem, PourCard, QcAggregates, QcEntry } from '../types/qc';

export function monthIdx(dateStr: string): number {
  const m = parseInt((dateStr || '').split('-')[1], 10);
  return Number.isNaN(m) ? 11 : Math.max(0, Math.min(11, m - 1));
}

export function extractVillaNums(villaText: string): number[] {
  const matches = String(villaText || '').match(/\d+/g);
  if (!matches) return [];
  return matches
    .map((n) => parseInt(n, 10))
    .filter((n) => n >= 1 && n <= 64);
}

export function getMonthlyCumArray(monthlyAbstract: number[], pourCards: PourCard[]): number[] {
  const totals = monthlyAbstract.length === 12 ? [...monthlyAbstract] : new Array(12).fill(0);
  pourCards.forEach((c) => {
    const idx = monthIdx(c.date);
    totals[idx] = Number((totals[idx] + (Number(c.qty) || 0)).toFixed(1));
  });
  return totals;
}

export function getQcAggregates(
  qcEntries: QcEntry[],
  ncrs: NcrItem[],
  materials: MaterialLot[]
): QcAggregates {
  let checkings = 0;
  let clRaised = 0;
  let clDone = 0;
  let rectRaised = 0;
  let rectDone = 0;
  let snagsRaised = 0;
  let snagsClosed = 0;
  let totalDebit = 0;

  qcEntries.forEach((q) => {
    checkings += Number(q.checkings) || 0;
    clRaised += Number(q.clRaised) || 0;
    clDone += Number(q.clDone) || 0;
    rectRaised += Number(q.rectRaised) || 0;
    rectDone += Number(q.rectDone) || 0;
    snagsRaised += Number(q.snagsRaised) || 0;
    snagsClosed += Number(q.snagsClosed) || 0;
  });

  ncrs.forEach((n) => {
    rectRaised += 1;
    if (n.status === 'Rectified' || n.status === 'Closed') {
      rectDone += 1;
    }
    totalDebit += Number(n.debit) || 0;
  });

  const matPass = materials.filter((m) => m.result === 'PASS').length;
  const matFail = materials.filter((m) => m.result === 'FAIL').length;

  return {
    checkings,
    clRaised,
    clDone,
    clPct: clRaised ? Math.round((clDone / clRaised) * 100) : 0,
    rectRaised,
    rectDone,
    rectPct: rectRaised ? Math.round((rectDone / rectRaised) * 100) : 0,
    snagsRaised,
    snagsClosed,
    matTotal: materials.length,
    matPass,
    matFail,
    matPct: materials.length ? Math.round((matPass / materials.length) * 100) : 0,
    totalDebit,
  };
}

export interface VillaFolderInfo {
  qc: QcEntry[];
  pours: PourCard[];
  ncrs: NcrItem[];
  cum: number;
}

export function buildVillaMap(
  qcEntries: QcEntry[],
  pourCards: PourCard[],
  ncrs: NcrItem[]
): Record<number, VillaFolderInfo> {
  const map: Record<number, VillaFolderInfo> = {};
  for (let i = 1; i <= 64; i++) {
    map[i] = { qc: [], pours: [], ncrs: [], cum: 0 };
  }
  qcEntries.forEach((q) => {
    const n = parseInt(q.villa, 10);
    if (map[n]) map[n].qc.push(q);
  });
  pourCards.forEach((p) => {
    extractVillaNums(p.villa).forEach((n) => {
      if (map[n]) {
        map[n].pours.push(p);
        map[n].cum += Number(p.qty) || 0;
      }
    });
  });
  ncrs.forEach((r) => {
    extractVillaNums(r.villa).forEach((n) => {
      if (map[n]) map[n].ncrs.push(r);
    });
  });
  return map;
}

export function downloadCsv(filename: string, rows: (string | number)[][]): void {
  const csv = rows
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
