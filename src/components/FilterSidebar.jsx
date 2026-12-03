import {
  Activity,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Check,
} from 'lucide-react';
import {
  DISEASE_CATEGORIES,
  EVIDENCE_META,
  INTERVENTION_ORDER,
} from '../utils/knowledgeConfig';

export default function FilterSidebar({
  selectedCategory,
  onSelectCategory,
  selectedInterventions,
  onToggleIntervention,
  selectedEvidenceTypes,
  onToggleEvidenceType,
  onlyFlagged,
  onToggleFlagged,
  categoryCounts,
  interventionCounts,
  evidenceCounts,
  totalInActiveModule,
  hasActiveFilters,
  onResetFilters,
}) {
  const orderedEvidenceTypes = Object.entries(EVIDENCE_META)
    .sort((a, b) => a[1].rank - b[1].rank)
    .map(([key]) => key);

  return (
    <div className="space-y-6 pb-8">
      {/* Reset header if active filters */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          重置全部筛选条件
        </button>
      )}

      {/* 1. 系统与疾病分类 */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-sky-600" />
          系统与疾病领域
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onSelectCategory('全部')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                selectedCategory === '全部'
                  ? 'bg-sky-50 text-sky-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>全部领域</span>
              <span
                className={`text-xs px-1.5 py-0.5 rounded-md ${
                  selectedCategory === '全部'
                    ? 'bg-sky-100 text-sky-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {totalInActiveModule}
              </span>
            </button>
          </li>
          {DISEASE_CATEGORIES.map((category) => {
            const count = categoryCounts[category] || 0;
            const active = selectedCategory === category;
            return (
              <li key={category}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(active ? '全部' : category)}
                  disabled={count === 0 && !active}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? 'bg-sky-50 text-sky-700 font-semibold cursor-pointer'
                      : count === 0
                        ? 'text-slate-300 cursor-not-allowed'
                        : 'text-slate-600 hover:bg-slate-100 cursor-pointer'
                  }`}
                >
                  <span className="truncate pr-2">{category}</span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-md shrink-0 ${
                      active
                        ? 'bg-sky-100 text-sky-700'
                        : count === 0
                          ? 'text-slate-300'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 2. 氢疗干预方式 */}
      <section className="pt-5 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-teal-600" />
            氢疗干预方式
          </h3>
          {selectedInterventions.length > 0 && (
            <span className="text-[11px] text-teal-600 font-medium">
              已选 {selectedInterventions.length}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {INTERVENTION_ORDER.map((tag) => {
            const count = interventionCounts[tag] || 0;
            const active = selectedInterventions.includes(tag);
            if (count === 0 && !active) return null;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onToggleIntervention(tag)}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  active
                    ? 'bg-teal-600 border-teal-600 text-white font-medium shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-teal-300 hover:text-teal-700'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
                <span>{tag}</span>
                <span
                  className={`text-[10px] ${
                    active ? 'text-teal-100' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. 证据层级筛选 */}
      <section className="pt-5 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            证据层级筛选
          </h3>
          {selectedEvidenceTypes.length > 0 && (
            <span className="text-[11px] text-indigo-600 font-medium">
              已选 {selectedEvidenceTypes.length}
            </span>
          )}
        </div>
        <div className="space-y-1">
          {orderedEvidenceTypes.map((evKey) => {
            const count = evidenceCounts[evKey] || 0;
            const active = selectedEvidenceTypes.includes(evKey);
            if (count === 0 && !active) return null;
            const meta = EVIDENCE_META[evKey];
            return (
              <button
                key={evKey}
                type="button"
                onClick={() => onToggleEvidenceType(evKey)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200'
                    : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      active ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  />
                  {meta.label}
                </span>
                <span className="text-[11px] text-slate-400">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. 质量核验提示筛选 */}
      <section className="pt-5 border-t border-slate-100">
        <button
          type="button"
          onClick={onToggleFlagged}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
            onlyFlagged
              ? 'bg-amber-50 border-amber-300 text-amber-800 font-medium'
              : 'bg-slate-50/80 border-slate-200 text-slate-600 hover:border-amber-300'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            仅看含核验/疑点标注项
          </span>
          <span
            className={`w-4 h-4 rounded flex items-center justify-center border ${
              onlyFlagged
                ? 'bg-amber-500 border-amber-500 text-white'
                : 'bg-white border-slate-300'
            }`}
          >
            {onlyFlagged && <Check className="w-3 h-3" />}
          </span>
        </button>
      </section>
    </div>
  );
}
