import { CheckCircle2, FolderOpen, PackageCheck, Trash2, XCircle } from 'lucide-react';
import { MATERIAL_FOLDERS } from '../data/seed2026';
import { MaterialLot } from '../types/qc';

interface MaterialsTabProps {
  materials: MaterialLot[];
  search: string;
  onOpenMatModal: (folder?: string) => void;
  onDeleteMaterial: (id: string) => Promise<void>;
}

export function MaterialsTab({
  materials,
  search,
  onOpenMatModal,
  onDeleteMaterial,
}: MaterialsTabProps) {
  const q = search.trim().toLowerCase();
  const filteredMaterials = materials.filter(
    (m) =>
      !q ||
      `${m.folder} ${m.desc} ${m.challan} ${m.supplier} ${m.result} ${m.note} ${m.date}`
        .toLowerCase()
        .includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Inward Material Folders & IS-Spec QC Tests
          </h2>
          <p className="text-xs text-slate-500">
            Select any folder to log challan delivery, supplier details, and PASS / FAIL test results
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenMatModal()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors"
        >
          + Log Material Received
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {MATERIAL_FOLDERS.map((folder) => {
          const lots = materials.filter((m) => m.folder === folder.name);
          const fails = lots.filter((m) => m.result === 'FAIL').length;
          return (
            <button
              key={folder.name}
              type="button"
              onClick={() => onOpenMatModal(folder.name)}
              className="bg-white border border-slate-200 hover:border-emerald-400 rounded-xl p-3.5 text-left transition-colors flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-slate-900 leading-snug">{folder.name}</p>
                <FolderOpen className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
              <div className="mt-3 space-y-1">
                <p className="text-[11px] text-slate-500">
                  {folder.tests} IS tests · {folder.spec}
                </p>
                <p className="text-xs font-semibold text-emerald-700 font-mono tabular-nums">
                  {lots.length} received{fails > 0 ? ` (${fails} fail)` : ''}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700">Material Received Master Log</h3>
          <span className="text-xs font-semibold text-emerald-700 font-mono tabular-nums">
            {filteredMaterials.length} lots
          </span>
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <PackageCheck className="w-8 h-8 text-slate-300 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-slate-800">No materials logged yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Tap any IS-Spec material folder above or click "+ Log Material Received".
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMaterials.map((m) => (
              <div key={m.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-slate-900">{m.folder}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{m.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Challan: {m.challan}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{m.desc}</p>
                  <p className="text-xs text-slate-600">
                    {m.supplier} · {m.qty}
                    {m.note ? ` · ${m.note}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                      m.result === 'PASS'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {m.result === 'PASS' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    <span>{m.result}</span>
                  </span>
                  <button
                    type="button"
                    aria-label="Delete material lot"
                    onClick={() => onDeleteMaterial(m.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
