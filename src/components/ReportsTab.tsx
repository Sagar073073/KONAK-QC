import { ClipboardPaste, Download, ExternalLink } from 'lucide-react';
import konakLogo from '../assets/konak-logo.png';
import { MONTHS } from '../data/seed2026';
import { MaterialLot, NcrItem, PourCard, QcAggregates, QcEntry } from '../types/qc';
import { downloadCsv, monthIdx } from '../utils/qcHelpers';

interface ReportsTabProps {
  agg: QcAggregates;
  monthlyTotals: number[];
  qcEntries: QcEntry[];
  ncrs: NcrItem[];
  materials: MaterialLot[];
  pourCards: PourCard[];
  onOpenPasteModal: () => void;
  onToast: (msg: string) => void;
}

export function ReportsTab({
  agg,
  monthlyTotals,
  qcEntries,
  materials,
  pourCards,
  onOpenPasteModal,
  onToast,
}: ReportsTabProps) {
  const ytd = monthlyTotals.reduce((a, b) => a + b, 0);

  const handleExportMonthly = () => {
    const rows: (string | number)[][] = [
      ['Month', 'Checkings', 'CL Done', 'CL Raised', 'Rect Done', 'Rect Raised', 'Mat Pass', 'Mat Fail', 'Pour (Cum)'],
    ];
    MONTHS.forEach((m, i) => {
      const mQc = qcEntries.filter((q) => monthIdx(q.date) === i);
      const chk = mQc.reduce((a, b) => a + (Number(b.checkings) || 0), 0);
      const clD = mQc.reduce((a, b) => a + (Number(b.clDone) || 0), 0);
      const clR = mQc.reduce((a, b) => a + (Number(b.clRaised) || 0), 0);
      const rD = mQc.reduce((a, b) => a + (Number(b.rectDone) || 0), 0);
      const rR = mQc.reduce((a, b) => a + (Number(b.rectRaised) || 0), 0);
      const mP = materials.filter((x) => monthIdx(x.date) === i && x.result === 'PASS').length;
      const mF = materials.filter((x) => monthIdx(x.date) === i && x.result === 'FAIL').length;
      rows.push([`${m} 2026`, chk, clD, clR, rD, rR, mP, mF, monthlyTotals[i].toFixed(1)]);
    });
    downloadCsv('KONAK_QC_Monthly_Output_2026.csv', rows);
    onToast('Exported Monthly 2026 CSV');
  };

  const handleExportPours = () => {
    const rows: (string | number)[][] = [
      ['PC No', 'Date', 'Villa', 'Structure', 'Type', 'Grade', 'Qty (Cum)', 'Contractor', 'Verified'],
    ];
    pourCards.forEach((c) =>
      rows.push([
        c.pcNo,
        c.date,
        c.villa,
        c.structure,
        c.type,
        c.grade,
        c.qty,
        c.contractor,
        c.verified ? 'Yes' : 'No',
      ])
    );
    downloadCsv('KONAK_QC_Pour_Cards_2026.csv', rows);
    onToast('Exported Pour Cards CSV');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              2026 Month-by-Month Site QC Output Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Checkings, Checklists, Rectified, Material Received & Concrete Pouring
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportMonthly}
            className="text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Export Monthly CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-[11px] uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Month</th>
                <th className="py-2.5 px-3 text-right font-semibold">Checkings</th>
                <th className="py-2.5 px-3 text-right font-semibold">CL (D/R)</th>
                <th className="py-2.5 px-3 text-right font-semibold">Rect (D/R)</th>
                <th className="py-2.5 px-3 text-right font-semibold">Mat (P/F)</th>
                <th className="py-2.5 px-3 text-right font-semibold">Pour (Cum)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {MONTHS.map((m, i) => {
                const mQc = qcEntries.filter((q) => monthIdx(q.date) === i);
                const chk = mQc.reduce((a, b) => a + (Number(b.checkings) || 0), 0);
                const clD = mQc.reduce((a, b) => a + (Number(b.clDone) || 0), 0);
                const clR = mQc.reduce((a, b) => a + (Number(b.clRaised) || 0), 0);
                const rD = mQc.reduce((a, b) => a + (Number(b.rectDone) || 0), 0);
                const rR = mQc.reduce((a, b) => a + (Number(b.rectRaised) || 0), 0);
                const mP = materials.filter(
                  (x) => monthIdx(x.date) === i && x.result === 'PASS'
                ).length;
                const mF = materials.filter(
                  (x) => monthIdx(x.date) === i && x.result === 'FAIL'
                ).length;

                return (
                  <tr
                    key={m}
                    className={i === 11 ? 'bg-rose-50/50 font-semibold' : 'hover:bg-slate-50/70'}
                  >
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">{m} '26</td>
                    <td className="py-2.5 px-3 text-right">{chk}</td>
                    <td className="py-2.5 px-3 text-right">
                      {clD}/{clR}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {rD}/{rR}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {mP}P/{mF}F
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                      {monthlyTotals[i].toFixed(1)}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-slate-100 font-bold border-t-2 border-slate-300 text-slate-900">
                <td className="py-3 px-3 font-sans">YTD Total</td>
                <td className="py-3 px-3 text-right">{agg.checkings}</td>
                <td className="py-3 px-3 text-right">
                  {agg.clDone}/{agg.clRaised}
                </td>
                <td className="py-3 px-3 text-right">
                  {agg.rectDone}/{agg.rectRaised}
                </td>
                <td className="py-3 px-3 text-right">
                  {agg.matPass}P/{agg.matFail}F
                </td>
                <td className="py-3 px-3 text-right">{ytd.toFixed(1)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Google Sheets Sync & Original Site */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <img
            src={konakLogo}
            alt="KONAK QC"
            className="w-10 h-10 rounded-full border border-slate-200 object-cover shrink-0"
          />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Google Sheets Sync & Original Site</h3>
            <p className="text-xs text-slate-500">
              Export CSV reports, paste rows from Google Sheets, or open your original site
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://sites.google.com/view/konakqcankurahomes/full-page-embed"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Open Original Google Site</span>
          </a>
          <button
            type="button"
            onClick={handleExportPours}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-xs px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Pour Cards CSV</span>
          </button>
          <button
            type="button"
            onClick={onOpenPasteModal}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-xs px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-emerald-600" />
            <span>Paste from Sheet</span>
          </button>
        </div>
      </div>
    </div>
  );
}
