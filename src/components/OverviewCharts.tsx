import { useEffect, useRef, useState } from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { CONCRETE_GRADES, MONTHS } from '../data/seed2026';
import { PourCard, QcAggregates } from '../types/qc';

Chart.register(
  ArcElement,
  DoughnutController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

interface OverviewChartsProps {
  agg: QcAggregates;
  monthlyTotals: number[];
  pourCards: PourCard[];
  onOpenMatrix: () => void;
}

export function OverviewCharts({
  agg,
  monthlyTotals,
  pourCards,
  onOpenMatrix,
}: OverviewChartsProps) {
  const [pieMode, setPieMode] = useState<'qc' | 'grade'>('qc');
  const pieCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pieChartRef = useRef<Chart | null>(null);
  const barChartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = pieCanvasRef.current;
    if (!canvas) return;
    if (pieChartRef.current) {
      pieChartRef.current.destroy();
    }

    if (pieMode === 'qc') {
      const qcData = [
        agg.clDone,
        Math.max(0, agg.clRaised - agg.clDone),
        agg.rectDone,
        Math.max(0, agg.rectRaised - agg.rectDone),
        agg.matPass,
        agg.matFail,
      ];
      const hasAny = qcData.some((v) => v > 0);
      pieChartRef.current = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels: hasAny
            ? ['CL Done', 'CL Pending', 'Rectified', 'Pending Rect.', 'Mat. Pass', 'Mat. Fail']
            : ['Checkings (0)', 'Rectifications (0)', 'Materials (0)', `Pour Cards (${pourCards.length})`],
          datasets: [
            {
              data: hasAny ? qcData : [1, 1, 1, Math.max(1, pourCards.length)],
              backgroundColor: hasAny
                ? ['#16A34A', '#FB7185', '#7C3AED', '#D97706', '#0284C7', '#DC2626']
                : ['#E11D48', '#7C3AED', '#16A34A', '#0284C7'],
              borderColor: '#FFFFFF',
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '58%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 10, padding: 10, font: { size: 11, family: 'DM Sans' } },
            },
          },
        },
      });
    } else {
      const gVals = CONCRETE_GRADES.map((g) =>
        Number(
          pourCards
            .filter((c) => c.grade === g)
            .reduce((sum, c) => sum + (Number(c.qty) || 0), 0)
            .toFixed(1)
        )
      );
      pieChartRef.current = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels: CONCRETE_GRADES.map((g, i) => `${g} (${gVals[i]})`),
          datasets: [
            {
              data: gVals.some((v) => v > 0) ? gVals : [1, 0, 0, 0, 0],
              backgroundColor: ['#94A3B8', '#38BDF8', '#34D399', '#E11D48', '#7C3AED'],
              borderColor: '#FFFFFF',
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '58%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 10, padding: 10, font: { size: 11, family: 'DM Sans' } },
            },
          },
        },
      });
    }

    return () => {
      if (pieChartRef.current) {
        pieChartRef.current.destroy();
        pieChartRef.current = null;
      }
    };
  }, [pieMode, agg, pourCards]);

  useEffect(() => {
    const canvas = barCanvasRef.current;
    if (!canvas) return;
    if (barChartRef.current) {
      barChartRef.current.destroy();
    }

    barChartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: [...MONTHS],
        datasets: [
          {
            label: 'Concrete (Cum)',
            data: monthlyTotals,
            backgroundColor: MONTHS.map((_, i) => (i === 11 ? '#E11D48' : '#7C3AED')),
            borderRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#F1F5F9' },
            ticks: { font: { size: 11, family: 'JetBrains Mono' } },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, family: 'DM Sans' } },
          },
        },
      },
    });

    return () => {
      if (barChartRef.current) {
        barChartRef.current.destroy();
        barChartRef.current = null;
      }
    };
  }, [monthlyTotals]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Site QC Overview</h3>
            <p className="text-xs text-slate-500">
              {pieMode === 'qc'
                ? 'Checklists, Rectifications & Materials'
                : 'Concrete Grade Mix (Cum)'}
            </p>
          </div>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium shrink-0">
            <button
              type="button"
              onClick={() => setPieMode('qc')}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                pieMode === 'qc'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              QC Status
            </button>
            <button
              type="button"
              onClick={() => setPieMode('grade')}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                pieMode === 'grade'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Concrete
            </button>
          </div>
        </div>
        <div className="relative h-60">
          <canvas ref={pieCanvasRef} />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">2026 Monthly Output (Cum)</h3>
            <p className="text-xs text-slate-500">Jan – Dec Concrete & QC Progress</p>
          </div>
          <button
            type="button"
            onClick={onOpenMatrix}
            className="text-xs font-semibold text-purple-700 hover:underline whitespace-nowrap shrink-0"
          >
            View Matrix
          </button>
        </div>
        <div className="relative h-60">
          <canvas ref={barCanvasRef} />
        </div>
      </div>
    </div>
  );
}
