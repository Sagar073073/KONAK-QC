import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Bell,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  Home,
  Layers,
  LogOut,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import konakLogo from './assets/konak-logo.png';
import { CheckingsTab } from './components/CheckingsTab';
import { MaterialsTab } from './components/MaterialsTab';
import { OverviewTab } from './components/OverviewTab';
import { PourCardsTab } from './components/PourCardsTab';
import { ActiveModal, QcModals } from './components/QcModals';
import { ReportsTab } from './components/ReportsTab';
import { VillasTab } from './components/VillasTab';
import { DEFAULT_MONTHLY_ABSTRACT } from './data/seed2026';
import { auth, googleProvider } from './lib/firebase';
import {
  addWorkspaceMember,
  createCubeTest,
  createMaterialLot,
  createNcrItem,
  createPourCard,
  createQcEntry,
  createTbtMeeting,
  fetchAllWorkspaceData,
  fetchWorkspaceMembers,
  importPourCardsBatch,
  removeCubeTest,
  removeMaterialLot,
  removeNcrItem,
  removePourCard,
  removeQcEntry,
  removeTbtMeeting,
  removeWorkspaceMember,
  toggleVerifyPourCard,
  transitionNcrStatus,
  updateMonthlyAbstract,
  updatePourCardDetails,
} from './lib/qcService';
import {
  CubeTest,
  MaterialLot,
  NavTab,
  NcrItem,
  NcrStatus,
  PourCard,
  QcEntry,
  QcSubTab,
  TbtMeeting,
  WorkspaceMember,
} from './types/qc';
import { getMonthlyCumArray, getQcAggregates } from './utils/qcHelpers';

const TAB_TITLES: Record<NavTab, string> = {
  home: 'Overview',
  qc: 'Checkings & QC',
  materials: 'Materials',
  feed: 'Pour Cards',
  villas: 'Villas (1–64)',
  output: '2026 Reports',
};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');

  const [workspaceId, setWorkspaceId] = useState<string>('');
  const [ownerId, setOwnerId] = useState<string>('');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [monthlyAbstract, setMonthlyAbstract] = useState<number[]>([...DEFAULT_MONTHLY_ABSTRACT]);
  const [pourCards, setPourCards] = useState<PourCard[]>([]);
  const [qcEntries, setQcEntries] = useState<QcEntry[]>([]);
  const [ncrs, setNcrs] = useState<NcrItem[]>([]);
  const [materials, setMaterials] = useState<MaterialLot[]>([]);
  const [tbts, setTbts] = useState<TbtMeeting[]>([]);
  const [cubes, setCubes] = useState<CubeTest[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [qcSubTab, setQcSubTab] = useState<QcSubTab>('checkings');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<ActiveModal>(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        const savedWs = localStorage.getItem(`konak_ws_${u.uid}`);
        setWorkspaceId(savedWs || u.uid);
      } else {
        setWorkspaceId('');
        setPourCards([]);
        setQcEntries([]);
        setNcrs([]);
        setMaterials([]);
        setTbts([]);
        setCubes([]);
        setMembers([]);
      }
    });
    return unsub;
  }, []);

  const loadWorkspace = useCallback(
    async (targetWsId: string, uid: string) => {
      setLoadingData(true);
      setDataError('');
      try {
        const bundle = await fetchAllWorkspaceData(targetWsId, uid);
        setOwnerId(bundle.workspace.ownerId);
        setMonthlyAbstract(bundle.workspace.monthlyAbstract);
        setPourCards(bundle.pourCards);
        setQcEntries(bundle.qcEntries);
        setNcrs(bundle.ncrs);
        setMaterials(bundle.materials);
        setTbts(bundle.tbts);
        setCubes(bundle.cubes);
        if (bundle.workspace.ownerId === uid) {
          const mList = await fetchWorkspaceMembers(targetWsId);
          setMembers(mList);
        } else {
          setMembers([]);
        }
      } catch (err) {
        setDataError(err instanceof Error ? err.message : 'Unable to load workspace.');
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  useEffect(() => {
    if (authReady && user && workspaceId) {
      loadWorkspace(workspaceId, user.uid);
    }
  }, [authReady, user, workspaceId, loadWorkspace]);

  const monthlyTotals = useMemo(
    () => getMonthlyCumArray(monthlyAbstract, pourCards),
    [monthlyAbstract, pourCards]
  );

  const agg = useMemo(
    () => getQcAggregates(qcEntries, ncrs, materials),
    [qcEntries, ncrs, materials]
  );

  const nextPcNo = useMemo(
    () => pourCards.reduce((max, c) => Math.max(max, c.pcNo || 0), 0) + 1,
    [pourCards]
  );

  const openRectCount = Math.max(0, agg.rectRaised - agg.rectDone);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleNavigate = (tab: NavTab, qcSub?: QcSubTab) => {
    setActiveTab(tab);
    if (qcSub) setQcSubTab(qcSub);
  };

  const handleSwitchWorkspace = async (targetWs: string) => {
    if (!user) return;
    localStorage.setItem(`konak_ws_${user.uid}`, targetWs);
    setWorkspaceId(targetWs);
    showToast('Switched workspace');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-sm space-y-3 animate-pulse">
          <div className="h-5 bg-slate-200 rounded w-1/2" />
          <div className="h-3 bg-slate-100 rounded w-3/4" />
          <div className="h-10 bg-slate-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-700 via-indigo-600 to-sky-600 p-6 text-white flex items-center gap-4">
            <img
              src={konakLogo}
              alt="KONAK QC App"
              className="w-14 h-14 rounded-xl bg-white ring-2 ring-white/30 object-cover shrink-0"
            />
            <div>
              <h1 className="text-xl font-bold tracking-tight">KONAK QC App</h1>
              <p className="text-xs text-white/90 mt-0.5">
                M/S Ankura Homes · Phase 1 · 64 Villas · Sangareddy · M25 · Fe500
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">
                Site Quality Control & Concrete Pour Register
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sign in with your Google account to sync Checkings, Checklists, Raised & Rectified
                NCRs, Inward Material Lots, 2026 Concrete Pour Cards, 64 Villa Folders, TBT Talks,
                and IS 456 Cube Tests across devices.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <div>· 64 Phase 1 Villa Folders</div>
              <div>· 10 IS-Spec Material Folders</div>
              <div>· 39 Dec 2026 Baseline Pours</div>
              <div>· CSV Export & Sheet Import</div>
            </div>

            {authError && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Overview', icon: Home },
    { id: 'qc', label: 'Checkings & QC', icon: ClipboardCheck },
    { id: 'materials', label: 'Materials', icon: PackageCheck },
    { id: 'feed', label: 'Pour Cards', icon: Layers },
    { id: 'villas', label: 'Villas (1–64)', icon: Building2 },
    { id: 'output', label: '2026 Reports', icon: FileSpreadsheet },
  ];

  const mobileNavItems = navItems.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2.5">
          <img
            src={konakLogo}
            alt="KONAK QC App"
            className="w-9 h-9 rounded-full border border-purple-200 object-cover shrink-0"
          />
          <div className="min-w-0">
            <span className="block text-sm font-extrabold tracking-tight text-slate-900 truncate">
              KONAK QC App
            </span>
            <span className="block text-[11px] text-slate-500 truncate">
              M/S Ankura Homes · Phase 1
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-purple-50 text-purple-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <button
            type="button"
            onClick={() => setModal({ type: 'team' })}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Users className="w-4 h-4 text-purple-700 shrink-0" />
            <span className="truncate">Team & Workspace</span>
          </button>
          <div className="px-3 py-1.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user.displayName || 'QC Engineer'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              onClick={handleSignOut}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
            {/* Mobile Brand + Desktop Breadcrumb */}
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={konakLogo}
                alt="KONAK QC"
                className="w-8 h-8 rounded-full border border-purple-200 object-cover lg:hidden shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 lg:hidden truncate">
                  KONAK QC App
                </p>
                <p className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
                  <span>Phase 1 · 64 Villas</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-semibold text-slate-900">{TAB_TITLES[activeTab]}</span>
                </p>
              </div>
            </div>

            {/* Search Input */}
            <div className="flex-1 max-w-md flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus-within:border-purple-600 focus-within:bg-white transition-colors">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search checking, material, V-54, TBT..."
                className="flex-1 text-xs bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none min-w-0"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Refresh workspace"
                onClick={() => user && workspaceId && loadWorkspace(workspaceId, user.uid)}
                className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                aria-label="Open Rectifications"
                onClick={() => handleNavigate('qc', 'rect')}
                className="relative p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {openRectCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold font-mono flex items-center justify-center">
                    {openRectCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setModal({ type: 'actionSheet' })}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log QC</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="max-w-6xl w-full mx-auto px-4 pt-5 flex-1">
          {dataError && (
            <div className="mb-4 bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between gap-3">
              <p className="text-xs text-rose-800 font-medium">{dataError}</p>
              <button
                type="button"
                onClick={() => user && workspaceId && loadWorkspace(workspaceId, user.uid)}
                className="text-xs font-semibold text-rose-700 underline shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {loadingData && pourCards.length === 0 ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-36 bg-white border border-slate-200 rounded-xl" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-24 bg-white border border-slate-200 rounded-xl" />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="h-64 bg-white border border-slate-200 rounded-xl" />
                <div className="h-64 bg-white border border-slate-200 rounded-xl" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'home' && (
                <OverviewTab
                  agg={agg}
                  monthlyTotals={monthlyTotals}
                  pourCards={pourCards}
                  onNavigate={handleNavigate}
                  onOpenQcModal={() => setModal({ type: 'qc' })}
                  onOpenMatModal={() => setModal({ type: 'mat' })}
                  onOpenNcrModal={() => setModal({ type: 'ncr' })}
                />
              )}

              {activeTab === 'qc' && (
                <CheckingsTab
                  subTab={qcSubTab}
                  onSubTabChange={setQcSubTab}
                  agg={agg}
                  qcEntries={qcEntries}
                  ncrs={ncrs}
                  tbts={tbts}
                  cubes={cubes}
                  search={search}
                  onOpenQcModal={() => setModal({ type: 'qc' })}
                  onOpenNcrModal={() => setModal({ type: 'ncr' })}
                  onOpenTbtModal={() => setModal({ type: 'tbt' })}
                  onOpenCubeModal={() => setModal({ type: 'cube' })}
                  onUpdateNcrStatus={async (id: string, nextStatus: NcrStatus) => {
                    await transitionNcrStatus(workspaceId, id, nextStatus);
                    setNcrs((prev) =>
                      prev.map((n) => (n.id === id ? { ...n, status: nextStatus } : n))
                    );
                    showToast(`Marked as ${nextStatus}`);
                  }}
                  onDeleteQc={async (id) => {
                    await removeQcEntry(workspaceId, id);
                    setQcEntries((prev) => prev.filter((x) => x.id !== id));
                    showToast('Checking entry removed');
                  }}
                  onDeleteNcr={async (id) => {
                    await removeNcrItem(workspaceId, id);
                    setNcrs((prev) => prev.filter((x) => x.id !== id));
                    showToast('Issue removed');
                  }}
                  onDeleteTbt={async (id) => {
                    await removeTbtMeeting(workspaceId, id);
                    setTbts((prev) => prev.filter((x) => x.id !== id));
                    showToast('TBT log removed');
                  }}
                  onDeleteCube={async (id) => {
                    await removeCubeTest(workspaceId, id);
                    setCubes((prev) => prev.filter((x) => x.id !== id));
                    showToast('Cube test removed');
                  }}
                />
              )}

              {activeTab === 'materials' && (
                <MaterialsTab
                  materials={materials}
                  search={search}
                  onOpenMatModal={(folder) => setModal({ type: 'mat', folder })}
                  onDeleteMaterial={async (id) => {
                    await removeMaterialLot(workspaceId, id);
                    setMaterials((prev) => prev.filter((x) => x.id !== id));
                    showToast('Material lot removed');
                  }}
                />
              )}

              {activeTab === 'feed' && (
                <PourCardsTab
                  pourCards={pourCards}
                  monthlyAbstract={monthlyAbstract}
                  monthlyTotals={monthlyTotals}
                  search={search}
                  onAddPour={(monthOverride) => setModal({ type: 'pour', monthOverride })}
                  onEditPour={(card) => setModal({ type: 'pour', card })}
                  onToggleVerify={async (card) => {
                    const res = await toggleVerifyPourCard(workspaceId, card);
                    setPourCards((prev) =>
                      prev.map((c) => (c.id === card.id ? { ...c, ...res } : c))
                    );
                    showToast(res.verified ? `Verified PC #${card.pcNo}` : `Unverified PC #${card.pcNo}`);
                  }}
                  onDeletePour={async (id) => {
                    await removePourCard(workspaceId, id);
                    setPourCards((prev) => prev.filter((c) => c.id !== id));
                    showToast('Pour card deleted');
                  }}
                  onEditAbstract={(monthIdx) => setModal({ type: 'abstract', monthIdx })}
                />
              )}

              {activeTab === 'villas' && (
                <VillasTab
                  qcEntries={qcEntries}
                  pourCards={pourCards}
                  ncrs={ncrs}
                  onAddCheckingForVilla={(villaNum) => setModal({ type: 'qc', villaNum })}
                  onAddPourForVilla={(villaCode) => setModal({ type: 'pour', prefillVilla: villaCode })}
                />
              )}

              {activeTab === 'output' && (
                <ReportsTab
                  agg={agg}
                  monthlyTotals={monthlyTotals}
                  qcEntries={qcEntries}
                  ncrs={ncrs}
                  materials={materials}
                  pourCards={pourCards}
                  onOpenPasteModal={() => setModal({ type: 'paste' })}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200">
        <div className="grid grid-cols-5 h-14 items-center">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const on = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                  on ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-[64px]">
                  {item.id === 'home'
                    ? 'Home'
                    : item.id === 'qc'
                    ? 'Checkings'
                    : item.id === 'villas'
                    ? 'Villas'
                    : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <QcModals
        modal={modal}
        onClose={() => setModal(null)}
        onSwitchModal={(next) => setModal(next)}
        nextPcNo={nextPcNo}
        monthlyAbstract={monthlyAbstract}
        workspaceId={workspaceId}
        currentUid={user.uid}
        isOwner={ownerId === user.uid}
        members={members}
        onSaveQc={async (data) => {
          const created = await createQcEntry(workspaceId, data);
          setQcEntries((prev) => [created, ...prev]);
          handleNavigate('qc', 'checkings');
          showToast('Checking & Checklist saved');
        }}
        onSaveMat={async (data) => {
          const created = await createMaterialLot(workspaceId, data);
          setMaterials((prev) => [created, ...prev]);
          handleNavigate('materials');
          showToast('Material Received saved');
        }}
        onSavePour={async (data, editId) => {
          if (editId) {
            await updatePourCardDetails(workspaceId, editId, data);
            setPourCards((prev) =>
              prev.map((c) => (c.id === editId ? { ...c, ...data } : c))
            );
            showToast(`Updated PC #${data.pcNo}`);
          } else {
            const created = await createPourCard(workspaceId, data);
            setPourCards((prev) => [created, ...prev]);
            showToast(`Saved PC #${data.pcNo}`);
          }
        }}
        onSaveNcr={async (data) => {
          const created = await createNcrItem(workspaceId, data);
          setNcrs((prev) => [created, ...prev]);
          handleNavigate('qc', 'rect');
          showToast('Issue saved');
        }}
        onSaveTbt={async (data) => {
          const created = await createTbtMeeting(workspaceId, data);
          setTbts((prev) => [created, ...prev]);
          handleNavigate('qc', 'tbt');
          showToast('TBT Meeting saved');
        }}
        onSaveCube={async (data) => {
          const created = await createCubeTest(workspaceId, data);
          setCubes((prev) => [created, ...prev]);
          handleNavigate('qc', 'cubes');
          showToast('Cube test saved');
        }}
        onSaveAbstract={async (idx, cumValue) => {
          const next = [...monthlyAbstract];
          next[idx] = cumValue;
          const saved = await updateMonthlyAbstract(workspaceId, next);
          setMonthlyAbstract(saved);
          showToast('Monthly total updated');
        }}
        onImportPastedRows={async (rows) => {
          const created = await importPourCardsBatch(workspaceId, rows);
          setPourCards((prev) => [...created, ...prev]);
          handleNavigate('feed');
          showToast(`Imported ${created.length} pour card(s)`);
        }}
        onAddMember={async (uid, name, role) => {
          const created = await addWorkspaceMember(workspaceId, uid, name, role);
          setMembers((prev) => [...prev.filter((m) => m.uid !== uid), created]);
          showToast('Engineer authorized');
        }}
        onRemoveMember={async (uid) => {
          await removeWorkspaceMember(workspaceId, uid);
          setMembers((prev) => prev.filter((m) => m.uid !== uid));
          showToast('Engineer access removed');
        }}
        onSwitchWorkspace={handleSwitchWorkspace}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
