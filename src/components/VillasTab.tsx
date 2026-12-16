import { useState } from 'react';
import { NcrItem, PourCard, QcEntry } from '../types/qc';
import { buildVillaMap } from '../utils/qcHelpers';

interface VillasTabProps {
  qcEntries: QcEntry[];
  pourCards: PourCard[];
  ncrs: NcrItem[];
  onAddCheckingForVilla: (villaNum: number) => void;
  onAddPourForVilla: (villaCode: string) => void;
}

export function VillasTab({
  qcEntries,
  pourCards,
  ncrs,
  onAddCheckingForVilla,
  onAddPourForVilla,
}: VillasTabProps) {
  const [villaSearch, setVillaSearch] = useState('');
  const [villaFilter, setVillaFilter] = useState<'ALL' | 'ACTIVE'>('ALL');
  const [selectedVilla, setSelectedVilla] = useState<number | null>(null);

  const villaMap = buildVillaMap(qcEntries, pourCards, ncrs);
  const activeCount = Array.from({ length: 64 }, (_, i) => i + 1).filter(
    (i) => villaMap[i].qc.length > 0 || villaMap[i].pours.length > 0 || villaMap[i].ncrs.length > 0
  ).length;

  const visibleVillas = Array.from({ length: 64 }, (_, i) => i + 1).filter((i) => {
    const info = villaMap[i];
    const hasData = info.qc.length > 0 || info.pours.length > 0 || info.ncrs.length > 0;
    if (villaFilter === 'ACTIVE' && !hasData) return false;
    if (villaSearch.trim() && !String(i).includes(villaSearch.trim())) return false;
    return true;
  });

  const activeDetail = selectedVilla ? villaMap[selectedVilla] : null;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Phase 1 Villa Folders (V-1 to V-64)</h2>
            <p className="text-xs text-slate-500">
              Select any villa to inspect its Checkings, Checklists, Rectifications & Pour Cards
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 font-mono tabular-nums">
            {activeCount} / 64 active
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={villaSearch}
            onChange={(e) => setVillaSearch(e.target.value)}
            placeholder="Jump to Villa No. (e.g. 12, 51, 54)..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600"
          />
          <select
            aria-label="Filter villas"
            value={villaFilter}
            onChange={(e) => setVillaFilter(e.target.value as 'ALL' | 'ACTIVE')}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
          >
            <option value="ALL">All 64 Villas</option>
            <option value="ACTIVE">With QC / Pour Data</option>
          </select>
        </div>
      </div>

      {/* Selected Villa Detail Panel */}
      {selectedVilla && activeDetail && (
        <div className="bg-white border border-rose-300 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Villa {selectedVilla} QC Folder</h3>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                {activeDetail.qc.length} Checkings · {activeDetail.ncrs.length} Issues ·{' '}
                {activeDetail.pours.length} Pour Cards ({activeDetail.cum.toFixed(1)} Cum)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddCheckingForVilla(selectedVilla)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg whitespace-nowrap"
              >
                + Checking
              </button>
              <button
                type="button"
                onClick={() =>
                  onAddPourForVilla(`V-${String(selectedVilla).padStart(2, '0')}`)
                }
                className="bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg whitespace-nowrap"
              >
                + Pour
              </button>
              <button
                type="button"
                onClick={() => setSelectedVilla(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 px-2 py-1.5"
              >
                Close
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {activeDetail.qc.map((x) => (
              <div
                key={x.id}
                className="bg-rose-50/50 border border-rose-100 rounded-lg px-3 py-2 text-xs flex justify-between gap-2"
              >
                <span>
                  <strong className="text-slate-900">{x.stage}</strong> — {x.desc}
                </span>
                <span className="text-slate-500 font-mono tabular-nums shrink-0">
                  CL {x.clDone}/{x.clRaised} · Rect {x.rectDone}/{x.rectRaised}
                </span>
              </div>
            ))}
            {activeDetail.ncrs.map((n) => (
              <div
                key={n.id}
                className="bg-purple-50/50 border border-purple-100 rounded-lg px-3 py-2 text-xs flex justify-between gap-2"
              >
                <span>
                  <strong className="text-purple-800">{n.type}</strong> — {n.desc}
                </span>
                <span className="text-slate-600 font-semibold shrink-0">{n.status}</span>
              </div>
            ))}
            {activeDetail.pours.map((p) => (
              <div
                key={p.id}
                className="bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 flex justify-between text-xs"
              >
                <span>
                  <strong className="font-mono">PC #{p.pcNo}</strong> · {p.structure} ({p.grade})
                </span>
                <strong className="font-mono tabular-nums text-slate-900">
                  {Number(p.qty).toFixed(1)} Cum
                </strong>
              </div>
            ))}
            {activeDetail.qc.length === 0 &&
              activeDetail.ncrs.length === 0 &&
              activeDetail.pours.length === 0 && (
                <p className="text-xs text-slate-400 py-2">
                  No QC or pour card entries recorded for Villa {selectedVilla} yet.
                </p>
              )}
          </div>
        </div>
      )}

      {/* 64-Villa Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {visibleVillas.map((i) => {
          const info = villaMap[i];
          const hasData =
            info.qc.length > 0 || info.pours.length > 0 || info.ncrs.length > 0;
          const isSelected = selectedVilla === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedVilla(i)}
              className={`p-2.5 rounded-xl border text-center transition-colors ${
                isSelected
                  ? 'border-rose-600 bg-rose-50 ring-1 ring-rose-600'
                  : hasData
                  ? 'bg-white border-emerald-300 hover:border-emerald-500'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 font-mono">V-{i}</p>
              <p
                className={`text-[10px] font-mono tabular-nums mt-0.5 ${
                  hasData ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                }`}
              >
                {hasData ? `${info.qc.length}q · ${info.pours.length}p` : 'Empty'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
