import { useState } from 'react';
import { CheckCircle2, Layers, Pencil, Trash2 } from 'lucide-react';
import { CONCRETE_GRADES, FULL_MONTHS, MONTHS } from '../data/seed2026';
import { ConcreteGrade, PourCard } from '../types/qc';
import { monthIdx } from '../utils/qcHelpers';

interface PourCardsTabProps {
  pourCards: PourCard[];
  monthlyAbstract: number[];
  monthlyTotals: number[];
  search: string;
  onAddPour: (monthOverride?: number) => void;
  onEditPour: (card: PourCard) => void;
  onToggleVerify: (card: PourCard) => Promise<void>;
  onDeletePour: (id: string) => Promise<void>;
  onEditAbstract: (monthIndex: number) => void;
}

export function PourCardsTab({
  pourCards,
  monthlyTotals,
  search,
  onAddPour,
  onEditPour,
  onToggleVerify,
  onDeletePour,
  onEditAbstract,
}: PourCardsTabProps) {
  const [selectedMonth, setSelectedMonth] = useState<number | 'ALL'>('ALL');
  const [gradeFilter, setGradeFilter] = useState<ConcreteGrade | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const q = search.trim().toLowerCase();
  const ytd = monthlyTotals.reduce((a, b) => a + b, 0);

  const filteredCards = pourCards
    .filter((c) => {
      if (selectedMonth !== 'ALL' && monthIdx(c.date) !== selectedMonth) return false;
      if (gradeFilter !== 'ALL' && c.grade !== gradeFilter) return false;
      if (
        q &&
        !`pc #${c.pcNo} ${c.date} ${c.villa} ${c.structure} ${c.type} ${c.grade} ${c.contractor} ${c.remarks}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.pcNo - a.pcNo);

  const gradeSums: Record<ConcreteGrade, number> = {
    'M-10': 0,
    'M-20': 0,
    'M-20 SC': 0,
    'M-25': 0,
    'M-25 WPC': 0,
  };
  filteredCards.forEach((c) => {
    if (gradeSums[c.grade] !== undefined) {
      gradeSums[c.grade] += Number(c.qty) || 0;
    }
  });

  const periodTotal =
    selectedMonth === 'ALL' ? ytd : monthlyTotals[selectedMonth] ?? 0;

  const monthsAbs =
    selectedMonth === 'ALL'
      ? [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
      : selectedMonth < 11
      ? [selectedMonth]
      : [];

  return (
    <div className="space-y-4">
      {/* 12-Month 2026 Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">2026 Pour Cards — All 12 Months</h2>
          <span className="text-xs font-semibold text-sky-700 font-mono tabular-nums">
            {selectedMonth === 'ALL'
              ? `All 2026 · ${ytd.toFixed(1)} Cum`
              : `${MONTHS[selectedMonth]} 2026 · ${monthlyTotals[selectedMonth].toFixed(1)} Cum`}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedMonth('ALL')}
            className={`px-3 py-2 rounded-lg border text-left shrink-0 transition-colors ${
              selectedMonth === 'ALL'
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <p className="text-xs font-bold whitespace-nowrap">All 2026</p>
            <p className="text-[11px] font-mono tabular-nums mt-0.5 opacity-90">
              {ytd.toFixed(1)} Cum
            </p>
          </button>
          {MONTHS.map((m, idx) => {
            const on = selectedMonth === idx;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMonth(idx)}
                className={`px-3 py-2 rounded-lg border text-left shrink-0 transition-colors ${
                  on
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-bold whitespace-nowrap">{m} '26</p>
                <p className="text-[11px] font-mono tabular-nums mt-0.5 opacity-90">
                  {monthlyTotals[idx].toFixed(1)} Cum
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Grade Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by Concrete Grade"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value as ConcreteGrade | 'ALL')}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
            >
              <option value="ALL">All Grades</option>
              {CONCRETE_GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onAddPour(selectedMonth === 'ALL' ? 11 : selectedMonth)}
              className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors"
            >
              + Pour Card
            </button>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Table
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {CONCRETE_GRADES.map((g) => (
            <div key={g} className="bg-slate-50 rounded-lg p-2.5 text-center border border-slate-200/80">
              <p className="text-[11px] font-medium text-slate-500">{g}</p>
              <p className="text-xs font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                {gradeSums[g].toFixed(1)}
              </p>
            </div>
          ))}
          <div className="bg-sky-50 rounded-lg p-2.5 text-center border border-sky-200">
            <p className="text-[11px] font-bold text-sky-800">Total</p>
            <p className="text-xs font-bold text-sky-900 font-mono tabular-nums mt-0.5">
              {periodTotal.toFixed(1)} Cum
            </p>
          </div>
        </div>
      </div>

      {/* Pour Cards List / Table */}
      {filteredCards.length > 0 ? (
        viewMode === 'table' ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">PC & Date</th>
                  <th className="py-2.5 px-3 font-semibold">Villa</th>
                  <th className="py-2.5 px-3 font-semibold">Structure</th>
                  <th className="py-2.5 px-3 font-semibold">Type / Grade</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Cum</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCards.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3">
                      <p className="font-bold text-slate-900 font-mono tabular-nums">PC #{c.pcNo}</p>
                      <p className="text-[11px] text-slate-500 font-mono tabular-nums">{c.date}</p>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{c.villa}</td>
                    <td className="py-2.5 px-3 text-slate-700">{c.structure}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {c.type} · {c.grade}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold font-mono tabular-nums text-slate-900">
                      {Number(c.qty).toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onToggleVerify(c)}
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded ${
                          c.verified
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{c.verified ? `Verified (${c.verifies})` : 'Verify'}</span>
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => onEditPour(c)}
                        className="text-sky-700 hover:underline font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePour(c.id)}
                        className="text-rose-600 hover:underline font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredCards.map((c) => (
              <article
                key={c.id}
                className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-800 font-bold text-xs font-mono tabular-nums flex items-center justify-center shrink-0">
                    #{c.pcNo}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {c.villa} · {c.structure}
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {c.date} · {c.type} · {c.grade} · {c.contractor}
                      {c.remarks ? ` · ${c.remarks}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 font-mono tabular-nums">
                    {Number(c.qty).toFixed(1)} Cum
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleVerify(c)}
                    title={c.verified ? 'Verified' : 'Mark Verified'}
                    className={`p-2 rounded-lg transition-colors ${
                      c.verified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500 hover:text-emerald-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit PC #${c.pcNo}`}
                    onClick={() => onEditPour(c)}
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete PC #${c.pcNo}`}
                    onClick={() => onDeletePour(c.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        monthsAbs.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <Layers className="w-8 h-8 text-slate-300 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-slate-800">No matching pour cards</p>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing filters or log a new concrete pour card.
              </p>
            </div>
          </div>
        )
      )}

      {/* Monthly Abstract Cards (Jan - Nov 2026) */}
      {monthsAbs.length > 0 && !q && gradeFilter === 'ALL' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {monthsAbs.map((idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-xs font-bold text-slate-900">{FULL_MONTHS[idx]} 2026 Abstract</p>
                <p className="text-xs text-slate-600 font-mono tabular-nums mt-0.5">
                  {monthlyTotals[idx].toFixed(1)} Cum
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEditAbstract(idx)}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onAddPour(idx)}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 transition-colors whitespace-nowrap"
                >
                  + Card
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
