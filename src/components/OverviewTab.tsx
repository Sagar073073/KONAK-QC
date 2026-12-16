import { useState } from 'react';
import {
  Building2,
  ChevronRight,
  ClipboardCheck,
  Layers,
  PackageCheck,
  Users,
  Wrench,
} from 'lucide-react';
import konakLogo from '../assets/konak-logo.png';
import { NavTab, PourCard, QcAggregates, QcSubTab } from '../types/qc';
import { OverviewCharts } from './OverviewCharts';

interface OverviewTabProps {
  agg: QcAggregates;
  monthlyTotals: number[];
  pourCards: PourCard[];
  onNavigate: (tab: NavTab, qcSub?: QcSubTab) => void;
  onOpenQcModal: () => void;
  onOpenMatModal: () => void;
  onOpenNcrModal: () => void;
}

export function OverviewTab({
  agg,
  monthlyTotals,
  pourCards,
  onNavigate,
  onOpenQcModal,
  onOpenMatModal,
  onOpenNcrModal,
}: OverviewTabProps) {
  const [heroSlide, setHeroSlide] = useState(0);
  const ytd = monthlyTotals.reduce((a, b) => a + b, 0);

  const slides = [
    {
      gradient: 'from-purple-700 via-indigo-600 to-sky-600',
      kicker: 'KONAK QC App · Complete Site Control',
      title: 'Checkings, Checklists & Materials',
      sub: `${agg.checkings} Checkings · ${agg.clDone}/${agg.clRaised} CL · ${agg.rectDone}/${agg.rectRaised} Rectified · ${agg.matTotal} Material Lots`,
      cta: 'Log QC Entry',
      action: onOpenQcModal,
    },
    {
      gradient: 'from-rose-600 via-pink-600 to-purple-600',
      kicker: 'Raised & Rectified Tracker',
      title: `${agg.rectDone} / ${agg.rectRaised} Rectified (${agg.rectPct}%)`,
      sub: 'Track open rectifications, site snags, NCRs, and contractor debit notes across 64 Villas',
      cta: 'Open Rectifications',
      action: () => onNavigate('qc', 'rect'),
    },
    {
      gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
      kicker: 'Materials & 2026 Concrete',
      title: `${agg.matTotal} Material Lots · ${ytd.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Cum`,
      sub: `10 IS-Spec Material Folders (${agg.matPass} Pass / ${agg.matFail} Fail) & All 12 Months 2026 Pour Cards`,
      cta: 'Log Material Recv.',
      action: onOpenMatModal,
    },
  ];

  const activeSlide = slides[heroSlide];

  const quickLaunch = [
    {
      label: 'Checkings & CL',
      icon: ClipboardCheck,
      tone: 'bg-rose-600 text-white',
      onClick: () => onNavigate('qc', 'checkings'),
    },
    {
      label: 'Rectified & Snags',
      icon: Wrench,
      tone: 'bg-purple-600 text-white',
      onClick: () => onNavigate('qc', 'rect'),
    },
    {
      label: 'Materials Recv.',
      icon: PackageCheck,
      tone: 'bg-emerald-600 text-white',
      onClick: () => onNavigate('materials'),
    },
    {
      label: 'Pour Cards',
      icon: Layers,
      tone: 'bg-sky-600 text-white',
      onClick: () => onNavigate('feed'),
    },
    {
      label: 'Villas (64)',
      icon: Building2,
      tone: 'bg-amber-600 text-white',
      onClick: () => onNavigate('villas'),
    },
    {
      label: 'TBT & Cubes',
      icon: Users,
      tone: 'bg-slate-900 text-amber-400',
      onClick: () => onNavigate('qc', 'tbt'),
    },
  ];

  const pillars = [
    {
      kicker: 'Checkings & CL',
      val: `${agg.clDone} / ${agg.clRaised}`,
      sub: `${agg.checkings} Checkings · ${agg.clPct}% Done`,
      tone: 'border-rose-200 hover:border-rose-400',
      accent: 'text-rose-600',
      onClick: () => onNavigate('qc', 'checkings'),
    },
    {
      kicker: 'Raised & Rectified',
      val: `${agg.rectDone} / ${agg.rectRaised}`,
      sub: `${agg.rectPct}% Rectified · ${Math.max(0, agg.rectRaised - agg.rectDone)} Pending`,
      tone: 'border-purple-200 hover:border-purple-400',
      accent: 'text-purple-700',
      onClick: () => onNavigate('qc', 'rect'),
    },
    {
      kicker: 'Material Received',
      val: `${agg.matTotal} Lots`,
      sub: `${agg.matPass} Pass · ${agg.matFail} Fail (${agg.matPct}%)`,
      tone: 'border-emerald-200 hover:border-emerald-400',
      accent: 'text-emerald-700',
      onClick: () => onNavigate('materials'),
    },
    {
      kicker: 'Concrete Pouring',
      val: `${ytd.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Cum`,
      sub: `Dec ${monthlyTotals[11].toFixed(1)} · ${pourCards.length} Pour Cards`,
      tone: 'border-sky-200 hover:border-sky-400',
      accent: 'text-sky-700',
      onClick: () => onNavigate('feed'),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Quick-Launch Module Strip */}
      <div className="flex items-start justify-between gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {quickLaunch.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="flex flex-col items-center gap-1.5 shrink-0 w-20 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 rounded-xl p-1"
            >
              <div
                className={`w-12 h-12 rounded-xl ${item.tone} flex items-center justify-center transition-transform duration-150 group-hover:scale-105`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-slate-700 leading-tight text-center">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Featured Carousel Banner */}
      <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
        <div className={`bg-gradient-to-r ${activeSlide.gradient} p-5 text-white transition-colors duration-200`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-white/85">{activeSlide.kicker}</p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
                {activeSlide.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 max-w-2xl">{activeSlide.sub}</p>
            </div>
            <img
              src={konakLogo}
              alt="KONAK QC Emblem"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl ring-2 ring-white/30 object-cover shrink-0 bg-white"
            />
          </div>
        </div>
        <div className="bg-white px-5 py-3 flex items-center justify-between gap-3 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-wider text-slate-700">
              M/S Ankura Homes · Phase 1 · 64 Villas
            </span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setHeroSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    heroSlide === idx ? 'w-5 bg-slate-900' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={activeSlide.action}
            className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{activeSlide.cta}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Core Site QC Aspects */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Core Site QC Aspects</h3>
          <button
            type="button"
            onClick={() => onNavigate('output')}
            className="text-xs font-semibold text-rose-600 hover:underline whitespace-nowrap shrink-0"
          >
            Full 2026 Report
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {pillars.map((p) => (
            <button
              key={p.kicker}
              type="button"
              onClick={p.onClick}
              className={`bg-white border ${p.tone} rounded-xl p-4 text-left transition-colors flex flex-col justify-between min-h-[104px]`}
            >
              <span className={`text-xs font-semibold ${p.accent}`}>{p.kicker}</span>
              <div className="mt-2">
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums">{p.val}</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">{p.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Quick Action Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={onOpenQcModal}
          className="bg-white border border-slate-200 hover:border-rose-300 rounded-xl px-4 py-3 text-left transition-colors"
        >
          <p className="text-xs font-bold text-rose-600">+ Checking / Checklist</p>
          <p className="text-xs text-slate-500 mt-0.5">Log villa stage inspection</p>
        </button>
        <button
          type="button"
          onClick={onOpenNcrModal}
          className="bg-white border border-slate-200 hover:border-purple-300 rounded-xl px-4 py-3 text-left transition-colors"
        >
          <p className="text-xs font-bold text-purple-700">+ Raised / Rectified</p>
          <p className="text-xs text-slate-500 mt-0.5">Log Snag, NCR, or Debit Note</p>
        </button>
        <button
          type="button"
          onClick={onOpenMatModal}
          className="bg-white border border-slate-200 hover:border-emerald-300 rounded-xl px-4 py-3 text-left transition-colors"
        >
          <p className="text-xs font-bold text-emerald-700">+ Material Received</p>
          <p className="text-xs text-slate-500 mt-0.5">Record challan Pass / Fail</p>
        </button>
      </div>

      {/* Charts */}
      <OverviewCharts
        agg={agg}
        monthlyTotals={monthlyTotals}
        pourCards={pourCards}
        onOpenMatrix={() => onNavigate('output')}
      />
    </div>
  );
}
