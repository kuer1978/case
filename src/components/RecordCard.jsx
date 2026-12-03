import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  FlaskConical,
  Stethoscope,
  User,
  Building2,
  Droplets,
} from 'lucide-react';
import HighlightText from './HighlightText';
import {
  EVIDENCE_META,
  TEMPLATE_META,
  formatPages,
  isNegativeOrCautionaryCase,
} from '../utils/knowledgeConfig';

export default function RecordCard({ item, tokens, onSelect }) {
  const evMeta = EVIDENCE_META[item.evidence_type] || {
    label: item.evidence_type,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  const tplMeta = TEMPLATE_META[item.template_type] || {
    label: item.template_type,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const fields = item.fields || {};
  const hasFlags = Array.isArray(item.verification_flags) && item.verification_flags.length > 0;
  const isCautionary = item.template_type === 'clinical_case' && isNegativeOrCautionaryCase(item);
  const pagesText = formatPages(item.source);

  // Build concise context line tailored to record type
  let contextIcon = null;
  let contextLabel = '';
  let contextText = '';

  if (item.template_type === 'clinical_case') {
    contextIcon = <User className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />;
    contextLabel = fields.disease || '患者信息';
    contextText = [fields.patient_profile, fields.observation_period && `观察周期：${fields.observation_period}`]
      .filter(Boolean)
      .join(' · ');
  } else if (item.template_type === 'medical_research') {
    contextIcon = <FlaskConical className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />;
    contextLabel = fields.research_type || '研究概况';
    const inst = Array.isArray(fields.institutions) ? fields.institutions.slice(0, 2).join('、') : '';
    contextText = [inst, fields.sample_size && `样本：${fields.sample_size}`]
      .filter(Boolean)
      .join(' · ');
  } else if (item.template_type === 'academic_viewpoint') {
    contextIcon = <Stethoscope className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />;
    contextLabel = fields.author || '专家访谈';
    contextText = fields.author_affiliation || fields.academic_context || '';
  } else if (item.template_type === 'biological_mechanism') {
    contextIcon = <FlaskConical className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />;
    contextLabel = '机制主题';
    contextText = fields.biological_topic || '';
  } else if (item.template_type === 'corporate_research_participation') {
    contextIcon = <Building2 className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />;
    contextLabel = fields.organization_name || '历史参与主体';
    contextText = fields.organization_role || '';
  } else if (item.template_type === 'publication_background') {
    contextIcon = <BookOpen className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />;
    contextLabel = '出版信息';
    contextText = [fields.publisher, fields.isbn && `ISBN ${fields.isbn}`].filter(Boolean).join(' · ');
  }

  return (
    <article
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className="group bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-sky-300/80 transition-all duration-200 cursor-pointer flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-sky-500/40"
    >
      <div>
        {/* Top metadata badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border ${evMeta.badgeClass}`}
            >
              {evMeta.label}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-md border ${tplMeta.badgeClass}`}
            >
              {tplMeta.label}
            </span>
            {isCautionary && (
              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                含阴性/复发观察
              </span>
            )}
            {hasFlags && (
              <span
                title="包含原书文字/数据待核实提示，点击查看详情"
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[11px] font-medium rounded-md bg-amber-50 text-amber-700 border border-amber-200"
              >
                <AlertTriangle className="w-3 h-3" />
                核验注记
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] text-slate-400 group-hover:text-sky-600 transition-colors">
            {item.id}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-[17px] font-bold text-slate-900 group-hover:text-sky-700 transition-colors leading-snug mb-2.5">
          <HighlightText text={item.title} tokens={tokens} />
        </h3>

        {/* Structured Context Strip */}
        {(contextLabel || contextText) && (
          <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50/90 border border-slate-100 rounded-xl px-3 py-2 mb-3">
            {contextIcon}
            <div className="min-w-0 leading-relaxed line-clamp-2">
              {contextLabel && (
                <span className="font-semibold text-slate-800 mr-1.5">
                  <HighlightText text={contextLabel} tokens={tokens} />
                </span>
              )}
              {contextText && <HighlightText text={contextText} tokens={tokens} />}
            </div>
          </div>
        )}

        {/* Summary */}
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
          <HighlightText text={item.summary} tokens={tokens} />
        </p>
      </div>

      {/* Footer: tags + source pages */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        {/* Disease & Intervention pills */}
        <div className="flex flex-wrap gap-1.5">
          {(item.disease_categories || []).slice(0, 2).map((cat) => (
            <span
              key={cat}
              className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md"
            >
              {cat}
            </span>
          ))}
          {(item.intervention_tags || []).slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-0.5 text-[11px] px-2 py-0.5 bg-teal-50/80 text-teal-700 border border-teal-100 rounded-md"
            >
              <Droplets className="w-2.5 h-2.5" />
              {tag}
            </span>
          ))}
          {(item.intervention_tags || []).length > 3 && (
            <span className="text-[11px] px-1.5 py-0.5 text-slate-400">
              +{item.intervention_tags.length - 3}
            </span>
          )}
        </div>

        {/* Source & Action cue */}
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="truncate pr-2">
            {item.source?.chapter ? `${item.source.chapter}` : '原书记录'}
            {pagesText ? ` · ${pagesText}` : ''}
          </span>
          <span className="inline-flex items-center gap-0.5 text-sky-600 font-medium shrink-0 opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
            查看详情
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
