import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  Info,
  ShieldAlert,
  ArrowUpDown,
  Sparkles,
  Mail,
  BookOpen,
} from 'lucide-react';
import knowledgeData from './data/knowledgeBase.json';
import bookCoverImg from './assets/book-cover.jpg';
import FilterSidebar from './components/FilterSidebar';
import RecordCard from './components/RecordCard';
import DetailModal from './components/DetailModal';
import AboutModal from './components/AboutModal';
import {
  MODULE_TABS,
  EVIDENCE_META,
  DISEASE_CATEGORIES,
  INTERVENTION_ORDER,
  QUICK_SEARCHES,
  CONTACT_EMAIL,
  buildSearchIndex,
} from './utils/knowledgeConfig';

const ALL_ITEMS = knowledgeData.knowledge_items || [];
const SEARCH_INDEX = buildSearchIndex(ALL_ITEMS);
const ITEM_BY_ID = new Map(ALL_ITEMS.map((item) => [item.id, item]));

export default function App() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [selectedInterventions, setSelectedInterventions] = useState([]);
  const [selectedEvidenceTypes, setSelectedEvidenceTypes] = useState([]);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [sortBy, setSortBy] = useState('book_order'); // 'book_order' | 'evidence_rank'
  const [selectedItem, setSelectedItem] = useState(() => {
    const hash = window.location.hash.replace('#', '').trim();
    return hash && ITEM_BY_ID.has(hash) ? ITEM_BY_ID.get(hash) : null;
  });
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Sync URL hash for shareable deep links (#HYD-K0071)
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (hash && ITEM_BY_ID.has(hash)) {
        setSelectedItem(ITEM_BY_ID.get(hash));
      } else if (!hash) {
        setSelectedItem(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectItem = useCallback((item) => {
    setSelectedItem(item);
    if (item) {
      window.history.replaceState(null, '', `#${item.id}`);
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const searchTokens = useMemo(() => {
    return searchTerm
      .trim()
      .split(/\s+/)
      .filter((t) => t.length > 0);
  }, [searchTerm]);

  // Helper to check if an item matches search tokens
  const matchesSearch = useCallback(
    (item) => {
      if (searchTokens.length === 0) return true;
      const haystack = SEARCH_INDEX.get(item.id) || '';
      return searchTokens.every((tok) => haystack.includes(tok.toLowerCase()));
    },
    [searchTokens]
  );

  // 1. Items matching active search + non-module filters (for tab badge counts)
  const itemsForTabCounts = useMemo(() => {
    return ALL_ITEMS.filter((item) => {
      if (!matchesSearch(item)) return false;
      if (selectedCategory !== '全部' && !(item.disease_categories || []).includes(selectedCategory)) {
        return false;
      }
      if (
        selectedInterventions.length > 0 &&
        !selectedInterventions.every((t) => (item.intervention_tags || []).includes(t))
      ) {
        return false;
      }
      if (
        selectedEvidenceTypes.length > 0 &&
        !selectedEvidenceTypes.includes(item.evidence_type)
      ) {
        return false;
      }
      if (onlyFlagged && (!item.verification_flags || item.verification_flags.length === 0)) {
        return false;
      }
      return true;
    });
  }, [matchesSearch, selectedCategory, selectedInterventions, selectedEvidenceTypes, onlyFlagged]);

  const tabCounts = useMemo(() => {
    const counts = {};
    for (const tab of MODULE_TABS) {
      counts[tab.key] = tab.types
        ? itemsForTabCounts.filter((i) => tab.types.includes(i.template_type)).length
        : itemsForTabCounts.length;
    }
    return counts;
  }, [itemsForTabCounts]);

  // 2. Items inside the currently selected module + search (for sidebar facet counts)
  const activeTabObj = MODULE_TABS.find((t) => t.key === activeTab) || MODULE_TABS[0];

  const itemsInActiveModuleAndSearch = useMemo(() => {
    return ALL_ITEMS.filter((item) => {
      if (activeTabObj.types && !activeTabObj.types.includes(item.template_type)) return false;
      return matchesSearch(item);
    });
  }, [activeTabObj, matchesSearch]);

  const facetCounts = useMemo(() => {
    const categoryCounts = Object.fromEntries(DISEASE_CATEGORIES.map((c) => [c, 0]));
    const interventionCounts = Object.fromEntries(INTERVENTION_ORDER.map((t) => [t, 0]));
    const evidenceCounts = Object.fromEntries(Object.keys(EVIDENCE_META).map((e) => [e, 0]));

    for (const item of itemsInActiveModuleAndSearch) {
      for (const c of item.disease_categories || []) {
        if (c in categoryCounts) categoryCounts[c] += 1;
      }
      for (const t of item.intervention_tags || []) {
        if (t in interventionCounts) interventionCounts[t] += 1;
      }
      if (item.evidence_type in evidenceCounts) {
        evidenceCounts[item.evidence_type] += 1;
      }
    }
    return { categoryCounts, interventionCounts, evidenceCounts };
  }, [itemsInActiveModuleAndSearch]);

  // 3. Final filtered and sorted list
  const filteredItems = useMemo(() => {
    const list = itemsForTabCounts.filter((item) => {
      if (activeTabObj.types && !activeTabObj.types.includes(item.template_type)) return false;
      return true;
    });

    if (sortBy === 'evidence_rank') {
      return [...list].sort((a, b) => {
        const ra = EVIDENCE_META[a.evidence_type]?.rank ?? 99;
        const rb = EVIDENCE_META[b.evidence_type]?.rank ?? 99;
        if (ra !== rb) return ra - rb;
        return a.id.localeCompare(b.id);
      });
    }
    return list;
  }, [itemsForTabCounts, activeTabObj, sortBy]);

  const activeFilterCount =
    (selectedCategory !== '全部' ? 1 : 0) +
    selectedInterventions.length +
    selectedEvidenceTypes.length +
    (onlyFlagged ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || searchTerm.trim().length > 0;

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('全部');
    setSelectedInterventions([]);
    setSelectedEvidenceTypes([]);
    setOnlyFlagged(false);
  };

  const toggleIntervention = (tag) => {
    setSelectedInterventions((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleEvidenceType = (ev) => {
    setSelectedEvidenceTypes((prev) =>
      prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev]
    );
  };

  const handleSearchFromModal = (keyword) => {
    handleSelectItem(null);
    setActiveTab('all');
    setSelectedCategory('全部');
    setSelectedInterventions([]);
    setSelectedEvidenceTypes([]);
    setOnlyFlagged(false);
    setSearchTerm(keyword);
  };

  // Prev / Next navigation inside modal based on current filtered list
  const selectedIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return filteredItems.findIndex((i) => i.id === selectedItem.id);
  }, [filteredItems, selectedItem]);

  const sidebarProps = {
    selectedCategory,
    onSelectCategory: (cat) => {
      setSelectedCategory(cat);
      setMobileFilterOpen(false);
    },
    selectedInterventions,
    onToggleIntervention: toggleIntervention,
    selectedEvidenceTypes,
    onToggleEvidenceType: toggleEvidenceType,
    onlyFlagged,
    onToggleFlagged: () => setOnlyFlagged((v) => !v),
    categoryCounts: facetCounts.categoryCounts,
    interventionCounts: facetCounts.interventionCounts,
    evidenceCounts: facetCounts.evidenceCounts,
    totalInActiveModule: itemsInActiveModuleAndSearch.length,
    hasActiveFilters: activeFilterCount > 0,
    onResetFilters: () => {
      setSelectedCategory('全部');
      setSelectedInterventions([]);
      setSelectedEvidenceTypes([]);
      setOnlyFlagged(false);
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Top sticky header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          {/* Primary row: Brand + Search + Utility */}
          <div className="py-3.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-3">
            {/* Brand */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                title="查看《神奇的氢聊：临床实录》（第1版）封面、封底与出版信息"
                className="relative group shrink-0 rounded-lg overflow-hidden bg-slate-900 p-0.5 shadow-xs ring-1 ring-slate-200 hover:ring-sky-400 transition-all cursor-pointer"
              >
                <img
                  src={bookCoverImg}
                  alt="《神奇的氢聊：临床实录》（第1版）封面"
                  className="w-9 h-11 object-contain group-hover:scale-105 transition-transform"
                />
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none">
                    神奇的氢聊：临床实录
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-600 text-white">
                    第1版
                  </span>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                    全书 {ALL_ITEMS.length} 条
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  第1版（2020）氢医学结构化案例、研究与专家观点查询库
                </p>
              </div>
            </div>

            {/* Search bar */}
            <div className="order-3 md:order-2 w-full md:flex-1 md:max-w-xl">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="多词空格组合检索：疾病、症状、专家、机构、编号(HYD-K...)..."
                  className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-500/25 focus:border-sky-500 transition-all"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/70 cursor-pointer"
                    aria-label="清空搜索"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-sky-600" />
                <span>筛选</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold bg-sky-600 text-white rounded-full">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                title={`交流与咨询：${CONTACT_EMAIL}`}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 rounded-xl transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{CONTACT_EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100/80 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
              >
                <Info className="w-4 h-4 text-sky-600" />
                <span className="hidden sm:inline">关于本书与声明</span>
                <span className="sm:hidden">说明</span>
              </button>
            </div>
          </div>

          {/* Module Tabs row */}
          <nav
            aria-label="知识板块导航"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px pt-1"
          >
            {MODULE_TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              const count = tabCounts[tab.key] ?? 0;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-sky-100 text-sky-700 font-semibold'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Compliance & Scientific Notice Strip */}
      <div className="bg-amber-50/80 border-b border-amber-200/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900/90">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>科普与学术检索提示：</strong>
              本站基于《神奇的氢聊：临床实录》（2020年6月第1版）整理，区分临床研究、个案、基础实验与专家观点，仅供学习参考，不构成医疗诊断或商业产品功效认证。
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="text-amber-800 hover:text-amber-950 font-semibold underline underline-offset-2 shrink-0 cursor-pointer"
          >
            查看证据分级说明
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto thin-scrollbar bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
          {/* Compact Book Edition Card */}
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="w-full mb-5 p-3 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-left flex items-center gap-3 border border-slate-700/80 hover:border-sky-400/70 transition-all group cursor-pointer shadow-xs"
          >
            <img
              src={bookCoverImg}
              alt="《神奇的氢聊：临床实录》（第1版）封面"
              className="w-14 h-[74px] object-contain shrink-0 drop-shadow-md group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white leading-snug">
                神奇的氢聊：临床实录
              </div>
              <div className="mt-1 inline-flex items-center px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 text-[10px] font-medium border border-sky-400/30">
                2020年6月 第1版
              </div>
              <div className="mt-1.5 text-[10px] text-slate-300 truncate">
                ISBN 978-7-5478-4884-5
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-sky-300 group-hover:text-sky-200 font-medium">
                <BookOpen className="w-3 h-3" />
                查看封面/封底与说明
              </div>
            </div>
          </button>

          <FilterSidebar {...sidebarProps} />
        </aside>

        {/* Results Column */}
        <main className="flex-1 min-w-0">
          {/* Quick search suggestions */}
          <div className="mb-4 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs text-slate-400 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-sky-500" />
              热搜直达：
            </span>
            {QUICK_SEARCHES.map((kw) => {
              const active = searchTerm.trim() === kw;
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setSearchTerm(active ? '' : kw)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 border-sky-600 text-white font-medium'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-sky-700'
                  }`}
                >
                  {kw}
                </button>
              );
            })}
          </div>

          {/* Result summary & Sort toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-2xs">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>{activeTabObj.label}</span>
                {selectedCategory !== '全部' && (
                  <span className="text-xs font-medium px-2 py-0.5 bg-sky-50 text-sky-700 rounded-md">
                    {selectedCategory}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                共匹配 <strong className="text-slate-800">{filteredItems.length}</strong> 条原书记录
                {filteredItems.length !== ALL_ITEMS.length && `（全库共 ${ALL_ITEMS.length} 条）`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <select
                  aria-label="排序方式"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-slate-700 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="book_order">按原书知识编号排序</option>
                  <option value="evidence_rank">按证据层级优先排序</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">当前筛选：</span>
              {searchTerm.trim() && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg">
                  关键词：{searchTerm.trim()}
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="hover:text-amber-950 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedCategory !== '全部' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg">
                  领域：{selectedCategory}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('全部')}
                    className="hover:text-sky-900 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedInterventions.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-teal-50 text-teal-700 border border-teal-200 rounded-lg"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => toggleIntervention(tag)}
                    className="hover:text-teal-900 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {selectedEvidenceTypes.map((ev) => (
                <span
                  key={ev}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg"
                >
                  {EVIDENCE_META[ev]?.label || ev}
                  <button
                    type="button"
                    onClick={() => toggleEvidenceType(ev)}
                    className="hover:text-indigo-900 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {onlyFlagged && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg">
                  仅看核验注记项
                  <button
                    type="button"
                    onClick={() => setOnlyFlagged(false)}
                    className="hover:text-amber-950 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-slate-500 hover:text-sky-700 underline underline-offset-2 ml-1 cursor-pointer"
              >
                全部清空
              </button>
            </div>
          )}

          {/* Cards Grid or Empty State */}
          {filteredItems.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl py-16 px-6 text-center">
              <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-700">未找到符合条件的原书记录</p>
              <p className="text-xs text-slate-500 mt-1.5">
                建议减少交叉筛选条件，或切换到“全部知识”板块重试。
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  resetFilters();
                }}
                className="mt-4 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                重置并查看全部 {ALL_ITEMS.length} 条记录
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">
              {filteredItems.map((item) => (
                <RecordCard
                  key={item.id}
                  item={item}
                  tokens={searchTokens}
                  onSelect={handleSelectItem}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="text-center md:text-left">
            数据来源：《神奇的氢聊：临床实录》（第1版，上海科学技术出版社，2020年6月，ISBN 978-7-5478-4884-5）结构化文献索引（共 {ALL_ITEMS.length} 条）
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 shrink-0">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-800 font-medium"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>交流与咨询：{CONTACT_EMAIL}</span>
            </a>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="text-slate-400">仅供科普与学术查阅 · 非医疗建议</span>
          </div>
        </div>
      </footer>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">多维筛选</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                aria-label="关闭筛选"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 thin-scrollbar">
              <FilterSidebar {...sidebarProps} />
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                查看 {filteredItems.length} 条匹配结果
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Detail Modal */}
      <DetailModal
        item={selectedItem}
        tokens={searchTokens}
        onClose={() => handleSelectItem(null)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filteredItems.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) handleSelectItem(filteredItems[selectedIndex - 1]);
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredItems.length - 1) {
            handleSelectItem(filteredItems[selectedIndex + 1]);
          }
        }}
        onSearchTag={handleSearchFromModal}
      />

      {/* About & Evidence Guide Modal */}
      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        totalCount={ALL_ITEMS.length}
      />
    </div>
  );
}
