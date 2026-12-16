import { CheckCircle2, ClipboardCheck, Hammer, Trash2, Users } from 'lucide-react';
import {
  CubeTest,
  NcrItem,
  NcrStatus,
  QcAggregates,
  QcEntry,
  QcSubTab,
  TbtMeeting,
} from '../types/qc';

interface CheckingsTabProps {
  subTab: QcSubTab;
  onSubTabChange: (sub: QcSubTab) => void;
  agg: QcAggregates;
  qcEntries: QcEntry[];
  ncrs: NcrItem[];
  tbts: TbtMeeting[];
  cubes: CubeTest[];
  search: string;
  onOpenQcModal: () => void;
  onOpenNcrModal: () => void;
  onOpenTbtModal: () => void;
  onOpenCubeModal: () => void;
  onUpdateNcrStatus: (ncrId: string, nextStatus: NcrStatus) => Promise<void>;
  onDeleteQc: (id: string) => Promise<void>;
  onDeleteNcr: (id: string) => Promise<void>;
  onDeleteTbt: (id: string) => Promise<void>;
  onDeleteCube: (id: string) => Promise<void>;
}

export function CheckingsTab({
  subTab,
  onSubTabChange,
  agg,
  qcEntries,
  ncrs,
  tbts,
  cubes,
  search,
  onOpenQcModal,
  onOpenNcrModal,
  onOpenTbtModal,
  onOpenCubeModal,
  onUpdateNcrStatus,
  onDeleteQc,
  onDeleteNcr,
  onDeleteTbt,
  onDeleteCube,
}: CheckingsTabProps) {
  const q = search.trim().toLowerCase();

  const filteredQc = qcEntries.filter(
    (item) =>
      !q ||
      `v-${item.villa} ${item.stage} ${item.trade} ${item.contractor} ${item.desc} ${item.date}`
        .toLowerCase()
        .includes(q)
  );

  const filteredNcrs = ncrs.filter(
    (item) =>
      !q ||
      `${item.villa} ${item.type} ${item.status} ${item.contractor} ${item.desc} ${item.date}`
        .toLowerCase()
        .includes(q)
  );

  const filteredTbts = tbts.filter(
    (item) =>
      !q ||
      `${item.topic} ${item.location} ${item.conductor} ${item.agency} ${item.notes} ${item.date}`
        .toLowerCase()
        .includes(q)
  );

  const filteredCubes = cubes.filter(
    (item) =>
      !q ||
      `${item.villa} ${item.grade} ${item.curing} ${item.result} ${item.date}`
        .toLowerCase()
        .includes(q)
  );

  const subTabs: { id: QcSubTab; label: string }[] = [
    { id: 'checkings', label: 'Checkings & CL' },
    { id: 'rect', label: 'Rectified & NCR' },
    { id: 'tbt', label: 'TBT Talks' },
    { id: 'cubes', label: 'Cube Tests' },
  ];

  return (
    <div className="space-y-4">
      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Checkings</p>
          <p className="text-xl font-bold text-slate-900 mt-1 font-mono tabular-nums">{agg.checkings}</p>
          <p className="text-xs text-slate-500 mt-0.5">Site inspections</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Checklists</p>
          <p className="text-xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
            {agg.clDone} / {agg.clRaised}
          </p>
          <p className="text-xs text-emerald-700 font-medium mt-0.5 tabular-nums">
            {agg.clPct}% completed
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Rectifications</p>
          <p className="text-xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
            {agg.rectDone} / {agg.rectRaised}
          </p>
          <p className="text-xs text-purple-700 font-medium mt-0.5 tabular-nums">
            {agg.rectPct}% rectified
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Snags Closed</p>
          <p className="text-xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
            {agg.snagsClosed} / {agg.snagsRaised}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {Math.max(0, agg.snagsRaised - agg.snagsClosed)} open snags · ₹{agg.totalDebit.toLocaleString('en-IN')} debit
          </p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSubTabChange(t.id)}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === t.id
                ? 'bg-rose-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SUB 1: Checkings & Checklists */}
      {subTab === 'checkings' && (
        <div className="space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Site Checkings & Checklists Register</h2>
              <p className="text-xs text-slate-500">
                Log Checkings, CL Raised/Done, Rectifications & Snags per Villa
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenQcModal}
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-4 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors"
            >
              + Log Checking
            </button>
          </div>

          {filteredQc.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800">No checkings logged yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Record villa stage inspections, checklists completed, and snag counts.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenQcModal}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Log First Checking
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {filteredQc.map((item) => (
                <div key={item.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-slate-900">V-{item.villa}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">{item.stage}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.trade}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.date}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{item.desc}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
                      <span>Contractor: {item.contractor}</span>
                      <span>Checkings: {item.checkings}</span>
                      <span>CL: {item.clDone}/{item.clRaised}</span>
                      <span>Rect: {item.rectDone}/{item.rectRaised}</span>
                      <span>Snags: {item.snagsClosed}/{item.snagsRaised}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete checking entry"
                    onClick={() => onDeleteQc(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB 2: Raised & Rectified / Snags / NCR / Debit Notes */}
      {subTab === 'rect' && (
        <div className="space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Raised & Rectified — Snags, NCR & Debit Notes
              </h2>
              <p className="text-xs text-slate-500">
                Track open issues, mark items Rectified or Closed, and record contractor debit values (₹)
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenNcrModal}
              className="bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs px-4 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors"
            >
              + Raise Issue
            </button>
          </div>

          {filteredNcrs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <Hammer className="w-8 h-8 text-slate-300 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800">No rectifications or NCRs raised yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Raise a Snag, NCR, or Debit Note to track open vs. rectified items.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNcrModal}
                className="bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Raise First Issue
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {filteredNcrs.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-slate-900">{item.villa}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-purple-700">{item.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.contractor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.date}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{item.desc}</p>
                    <p className="text-xs text-slate-600 font-mono tabular-nums">
                      Debit: ₹{Number(item.debit || 0).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md ${
                        item.status === 'Closed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.status === 'Rectified'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{item.status}</span>
                    </span>
                    {item.status === 'Open' && (
                      <button
                        type="button"
                        onClick={() => onUpdateNcrStatus(item.id, 'Rectified')}
                        className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Mark Rectified
                      </button>
                    )}
                    {item.status === 'Rectified' && (
                      <button
                        type="button"
                        onClick={() => onUpdateNcrStatus(item.id, 'Closed')}
                        className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Close Issue
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label="Delete issue"
                      onClick={() => onDeleteNcr(item.id)}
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
      )}

      {/* SUB 3: TBT Meetings */}
      {subTab === 'tbt' && (
        <div className="space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">TBT Meetings (Daily Toolbox Talks)</h2>
              <p className="text-xs text-slate-500">
                Quality & safety briefings, attendee headcount, and key instructions
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTbtModal}
              className="bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs px-4 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors"
            >
              + Log TBT
            </button>
          </div>

          {filteredTbts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <Users className="w-8 h-8 text-slate-300 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800">No TBT briefings logged yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Log daily crew safety & quality toolbox talks across site zones.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenTbtModal}
                className="bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Log First TBT
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {filteredTbts.map((t) => (
                <div key={t.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums font-medium text-slate-700">{t.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.agency}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{t.count} attendees</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{t.topic}</p>
                    <p className="text-xs text-slate-600">
                      Conducted by {t.conductor}
                      {t.notes ? ` · ${t.notes}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete TBT log"
                    onClick={() => onDeleteTbt(t.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB 4: Cube Tests */}
      {subTab === 'cubes' && (
        <div className="space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Concrete Cube Test Register (IS 456)</h2>
              <p className="text-xs text-slate-500">
                7-day & 28-day compressive strength (MPa) & curing tank tracker
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCubeModal}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-4 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors"
            >
              + Log Cube
            </button>
          </div>

          {filteredCubes.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800">No cube tests recorded yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Track 7-day and 28-day concrete cube compressive strength against pour cards.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCubeModal}
                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Log First Cube Test
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Cast Date</th>
                    <th className="py-2.5 px-3 font-semibold">Pour / Villa</th>
                    <th className="py-2.5 px-3 font-semibold">Grade</th>
                    <th className="py-2.5 px-3 font-semibold text-right">7-Day MPa</th>
                    <th className="py-2.5 px-3 font-semibold text-right">28-Day MPa</th>
                    <th className="py-2.5 px-3 font-semibold">Curing</th>
                    <th className="py-2.5 px-3 font-semibold">Result</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCubes.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono tabular-nums">{c.date}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{c.villa}</td>
                      <td className="py-2.5 px-3">{c.grade}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {c.d7 || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {c.d28 || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{c.curing}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block font-semibold px-2 py-0.5 rounded ${
                            c.result === 'PASS'
                              ? 'bg-emerald-50 text-emerald-700'
                              : c.result === 'FAIL'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {c.result}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          aria-label="Delete cube test"
                          onClick={() => onDeleteCube(c.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
