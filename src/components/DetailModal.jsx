import { useEffect, useState } from 'react';
import {
  X,
  User,
  Stethoscope,
  FlaskConical,
  Thermometer,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Quote,
  Check,
  Link2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldAlert,
  Building2,
  FileText,
  Sparkles,
  Tag,
  Mail,
} from 'lucide-react';
import HighlightText from './HighlightText';
import BookCoverGallery from './BookCoverGallery';
import {
  EVIDENCE_META,
  TEMPLATE_META,
  CONTACT_EMAIL,
  formatPages,
  formatFlagText,
} from '../utils/knowledgeConfig';

function SectionBlock({ icon, title, accentClass = 'bg-slate-50 border-slate-200/80', children }) {
  if (!children) return null;
  return (
    <section>
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-2">
        {icon}
        <span>{title}</span>
      </h3>
      <div className={`p-4 rounded-xl border text-sm text-slate-700 leading-relaxed ${accentClass}`}>
        {children}
      </div>
    </section>
  );
}

function ListItems({ items, tokens }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((entry, idx) => (
        <li key={idx}>
          {typeof entry === 'string' ? (
            <HighlightText text={entry} tokens={tokens} />
          ) : (
            <span>{JSON.stringify(entry)}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function KeyValueGrid({ pairs, tokens }) {
  const valid = pairs.filter(([, val]) => {
    if (val === null || val === undefined) return false;
    if (typeof val === 'string') return val.trim().length > 0;
    if (Array.isArray(val)) return val.length > 0;
    return true;
  });
  if (valid.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {valid.map(([label, val]) => (
        <div
          key={label}
          className="bg-slate-50/90 border border-slate-200/70 rounded-xl px-3.5 py-2.5"
        >
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">{label}</div>
          <div className="text-sm text-slate-800 leading-snug">
            {Array.isArray(val) ? (
              <HighlightText text={val.join('、')} tokens={tokens} />
            ) : (
              <HighlightText text={String(val)} tokens={tokens} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DetailModal({
  item,
  tokens,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  onSearchTag,
}) {
  const [copiedLinkId, setCopiedLinkId] = useState(null);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!item) return null;

  const copiedLink = copiedLinkId === item.id;

  const evMeta = EVIDENCE_META[item.evidence_type] || {
    label: item.evidence_type,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    desc: '',
  };
  const tplMeta = TEMPLATE_META[item.template_type] || {
    label: item.template_type,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  const f = item.fields || {};
  const src = item.source || {};
  const pagesText = formatPages(src);
  const excerpts = item.evidence_excerpts || [];
  const flags = item.verification_flags || [];

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#${item.id}`;
      await navigator.clipboard.writeText(url);
      setCopiedLinkId(item.id);
      setTimeout(() => setCopiedLinkId((curr) => (curr === item.id ? null : curr)), 2000);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col border border-slate-200">
        {/* Sticky header */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-100 bg-slate-50/90">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border ${evMeta.badgeClass}`}
                >
                  {evMeta.label}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md border ${tplMeta.badgeClass}`}
                >
                  {tplMeta.label}
                </span>
                <span className="font-mono text-xs px-2 py-0.5 bg-white border border-slate-200 text-slate-500 rounded-md">
                  {item.id}
                </span>
                {(item.disease_categories || []).map((cat) => (
                  <span
                    key={cat}
                    className="text-xs px-2 py-0.5 bg-sky-50 text-sky-700 rounded-md"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                <HighlightText text={item.title} tokens={tokens} />
              </h2>

              {/* Book provenance bar */}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                  《{src.book_title || '神奇的氢聊：临床实录'}》（第1版）
                </span>
                {src.chapter && <span>{src.chapter}</span>}
                {src.section && <span>· {src.section}</span>}
                {pagesText && (
                  <span className="font-mono text-[11px] bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded">
                    {pagesText}
                  </span>
                )}
              </div>
              {src.author && (
                <div className="mt-1 text-xs text-slate-500">
                  作者 / 临床记录：<span className="text-slate-700 font-medium">{src.author}</span>
                </div>
              )}
            </div>

            {/* Top right action buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                title="上一条（←）"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                title="下一条（→）"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="关闭（Esc）"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Utility action strip */}
          <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-slate-500 leading-snug max-w-xl">
              <span className="font-semibold text-slate-600">证据性质提示：</span>
              {evMeta.desc}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">链接已复制</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span>分享直达链接</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 thin-scrollbar">
          {/* Verification flags alert if present */}
          {flags.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                原书整理与数据核验注记（透明提示）
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs text-amber-900/90 leading-relaxed">
                {flags.map((flag, idx) => (
                  <li key={idx}>
                    <HighlightText text={formatFlagText(flag)} tokens={tokens} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Core Summary */}
          <SectionBlock
            icon={<FileText className="w-4 h-4 text-sky-600" />}
            title="核心摘要"
            accentClass="bg-sky-50/50 border-sky-100"
          >
            <HighlightText text={item.summary} tokens={tokens} />
          </SectionBlock>

          {/* ========== TEMPLATE 1: CLINICAL CASE ========== */}
          {item.template_type === 'clinical_case' && (
            <>
              <KeyValueGrid
                tokens={tokens}
                pairs={[
                  ['涉及疾病 / 主题', f.disease],
                  ['患者画像', f.patient_profile],
                  ['观察周期', f.observation_period],
                  ['随访情况', f.follow_up],
                ]}
              />

              {(f.medical_history || f.symptoms) && (
                <SectionBlock
                  icon={<User className="w-4 h-4 text-indigo-600" />}
                  title="既往病史与临床症状"
                  accentClass="bg-indigo-50/40 border-indigo-100"
                >
                  <div className="space-y-2.5">
                    {f.medical_history && (
                      <div>
                        <span className="font-semibold text-slate-800">既往病史：</span>
                        <HighlightText text={f.medical_history} tokens={tokens} />
                      </div>
                    )}
                    {f.symptoms && (
                      <div>
                        <span className="font-semibold text-slate-800">主要症状：</span>
                        <HighlightText text={f.symptoms} tokens={tokens} />
                      </div>
                    )}
                  </div>
                </SectionBlock>
              )}

              {((f.previous_treatments && f.previous_treatments.length > 0) ||
                (f.concurrent_treatments && f.concurrent_treatments.length > 0)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {f.previous_treatments?.length > 0 && (
                    <SectionBlock
                      icon={<Clock className="w-4 h-4 text-slate-500" />}
                      title="既往治疗经过"
                      accentClass="bg-slate-50 border-slate-200/80"
                    >
                      <ListItems items={f.previous_treatments} tokens={tokens} />
                    </SectionBlock>
                  )}
                  {f.concurrent_treatments?.length > 0 && (
                    <SectionBlock
                      icon={<Stethoscope className="w-4 h-4 text-blue-600" />}
                      title="同期联合常规治疗"
                      accentClass="bg-blue-50/40 border-blue-100"
                    >
                      <ListItems items={f.concurrent_treatments} tokens={tokens} />
                    </SectionBlock>
                  )}
                </div>
              )}

              {(f.hydrogen_intervention || f.intervention_parameters) && (
                <SectionBlock
                  icon={<Thermometer className="w-4 h-4 text-amber-600" />}
                  title="氢疗干预方案与理化参数"
                  accentClass="bg-amber-50/50 border-amber-100"
                >
                  <div className="space-y-2">
                    {f.hydrogen_intervention && (
                      <div>
                        <span className="font-semibold text-slate-800">干预方式：</span>
                        <HighlightText text={f.hydrogen_intervention} tokens={tokens} />
                      </div>
                    )}
                    {f.intervention_parameters && (
                      <div>
                        <span className="font-semibold text-slate-800">参数与频次：</span>
                        <HighlightText text={f.intervention_parameters} tokens={tokens} />
                      </div>
                    )}
                  </div>
                </SectionBlock>
              )}

              {f.observed_outcomes && (
                <SectionBlock
                  icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  title="观察到的临床结局"
                  accentClass="bg-emerald-50/50 border-emerald-100"
                >
                  <HighlightText text={f.observed_outcomes} tokens={tokens} />
                  {f.adverse_events && (
                    <div className="mt-3 pt-3 border-t border-emerald-200/60 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">不良反应 / 伴随现象记录：</span>
                      <HighlightText text={f.adverse_events} tokens={tokens} />
                    </div>
                  )}
                </SectionBlock>
              )}

              {(f.author_commentary || (f.proposed_mechanisms && f.proposed_mechanisms.length > 0)) && (
                <SectionBlock
                  icon={<Sparkles className="w-4 h-4 text-violet-600" />}
                  title="临床专家点评与推测机制"
                  accentClass="bg-violet-50/40 border-violet-100"
                >
                  <div className="space-y-3">
                    {f.author_commentary && (
                      <p>
                        <HighlightText text={f.author_commentary} tokens={tokens} />
                      </p>
                    )}
                    {f.proposed_mechanisms?.length > 0 && (
                      <div>
                        <div className="font-semibold text-slate-800 mb-1 text-xs">推测生物学机制：</div>
                        <ListItems items={f.proposed_mechanisms} tokens={tokens} />
                      </div>
                    )}
                  </div>
                </SectionBlock>
              )}
            </>
          )}

          {/* ========== TEMPLATE 2: MEDICAL RESEARCH ========== */}
          {item.template_type === 'medical_research' && (
            <>
              <KeyValueGrid
                tokens={tokens}
                pairs={[
                  ['研究类型', f.research_type],
                  ['研究设计', f.study_design],
                  ['研究机构', f.institutions],
                  ['主要研究者', f.researchers],
                  ['研究周期', f.research_period],
                  ['样本量', f.sample_size],
                  ['研究对象 / 模型', f.study_population],
                  ['对照组设置', f.comparator],
                ]}
              />

              {f.research_background && (
                <SectionBlock
                  icon={<FileText className="w-4 h-4 text-slate-600" />}
                  title="研究背景"
                >
                  <HighlightText text={f.research_background} tokens={tokens} />
                </SectionBlock>
              )}

              {f.intervention && (
                <SectionBlock
                  icon={<Thermometer className="w-4 h-4 text-amber-600" />}
                  title="干预方案"
                  accentClass="bg-amber-50/50 border-amber-100"
                >
                  <HighlightText text={f.intervention} tokens={tokens} />
                </SectionBlock>
              )}

              {f.outcome_measures?.length > 0 && (
                <SectionBlock
                  icon={<FlaskConical className="w-4 h-4 text-teal-600" />}
                  title="主要观察指标"
                  accentClass="bg-teal-50/40 border-teal-100"
                >
                  <ListItems items={f.outcome_measures} tokens={tokens} />
                </SectionBlock>
              )}

              {f.results && (
                <SectionBlock
                  icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  title="主要研究结果"
                  accentClass="bg-emerald-50/50 border-emerald-100"
                >
                  <HighlightText text={f.results} tokens={tokens} />
                  {f.adverse_events && (
                    <div className="mt-3 pt-3 border-t border-emerald-200/60 text-xs">
                      <span className="font-semibold text-slate-900">安全性 / 不良事件：</span>
                      <HighlightText text={f.adverse_events} tokens={tokens} />
                    </div>
                  )}
                </SectionBlock>
              )}
            </>
          )}

          {/* ========== TEMPLATE 3: ACADEMIC VIEWPOINT ========== */}
          {item.template_type === 'academic_viewpoint' && (
            <>
              <KeyValueGrid
                tokens={tokens}
                pairs={[
                  ['受访专家 / 作者', f.author],
                  ['单位与职务', f.author_affiliation],
                ]}
              />
              {f.core_viewpoint && (
                <SectionBlock
                  icon={<Stethoscope className="w-4 h-4 text-indigo-600" />}
                  title="核心医学观点"
                  accentClass="bg-indigo-50/50 border-indigo-100"
                >
                  <HighlightText text={f.core_viewpoint} tokens={tokens} />
                </SectionBlock>
              )}
              {f.academic_context && (
                <SectionBlock
                  icon={<BookOpen className="w-4 h-4 text-slate-600" />}
                  title="学术语境与临床背景"
                >
                  <HighlightText text={f.academic_context} tokens={tokens} />
                </SectionBlock>
              )}
              {f.research_outlook && (
                <SectionBlock
                  icon={<Sparkles className="w-4 h-4 text-sky-600" />}
                  title="研究展望与建议"
                  accentClass="bg-sky-50/40 border-sky-100"
                >
                  <HighlightText text={f.research_outlook} tokens={tokens} />
                </SectionBlock>
              )}
            </>
          )}

          {/* ========== TEMPLATE 4: BIOLOGICAL MECHANISM ========== */}
          {item.template_type === 'biological_mechanism' && (
            <>
              <KeyValueGrid
                tokens={tokens}
                pairs={[
                  ['生物学机制主题', f.biological_topic],
                  ['相关疾病与场景', f.related_conditions],
                ]}
              />
              {f.mechanism_description && (
                <SectionBlock
                  icon={<FlaskConical className="w-4 h-4 text-violet-600" />}
                  title="作用机制阐述"
                  accentClass="bg-violet-50/50 border-violet-100"
                >
                  <HighlightText text={f.mechanism_description} tokens={tokens} />
                </SectionBlock>
              )}
              {f.evidence_basis && (
                <SectionBlock
                  icon={<CheckCircle2 className="w-4 h-4 text-teal-600" />}
                  title="机制证据基础"
                  accentClass="bg-teal-50/40 border-teal-100"
                >
                  <HighlightText text={f.evidence_basis} tokens={tokens} />
                </SectionBlock>
              )}
            </>
          )}

          {/* ========== TEMPLATE 5: CORPORATE PARTICIPATION ========== */}
          {item.template_type === 'corporate_research_participation' && (
            <>
              <KeyValueGrid
                tokens={tokens}
                pairs={[
                  ['原书记载主体', f.organization_name],
                  ['参与角色', f.organization_role],
                  ['相关研究范围', f.related_research],
                  ['合作机构', f.collaborating_institutions],
                  ['原书记载供给产品', f.supplied_products],
                  ['原书记载设备描述', f.supplied_equipment],
                ]}
              />
              {f.participation_description && (
                <SectionBlock
                  icon={<Building2 className="w-4 h-4 text-slate-600" />}
                  title="历史参与说明"
                >
                  <HighlightText text={f.participation_description} tokens={tokens} />
                </SectionBlock>
              )}
              {f.technical_parameters && Object.keys(f.technical_parameters).length > 0 && (
                <SectionBlock
                  icon={<Thermometer className="w-4 h-4 text-sky-600" />}
                  title="原书记载理化参数（仅限原书历史语境）"
                  accentClass="bg-sky-50/40 border-sky-100"
                >
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {Object.entries(f.technical_parameters).map(([k, v]) => (
                      <div key={k} className="bg-white/80 rounded-lg px-3 py-2 border border-sky-100">
                        <dt className="text-slate-400 font-mono">{k}</dt>
                        <dd className="text-slate-800 font-medium mt-0.5">{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                </SectionBlock>
              )}
              {f.source_statement && (
                <SectionBlock
                  icon={<Quote className="w-4 h-4 text-slate-500" />}
                  title="原书说明原文"
                >
                  <HighlightText text={f.source_statement} tokens={tokens} />
                </SectionBlock>
              )}
            </>
          )}

          {/* ========== TEMPLATE 6: PUBLICATION BACKGROUND ========== */}
          {item.template_type === 'publication_background' && (
            <>
              {item.id === 'HYD-K0001' && (
                <section>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-2.5">
                    <BookOpen className="w-4 h-4 text-sky-600" />
                    <span>原书第1版封面与封底</span>
                  </h3>
                  <BookCoverGallery />
                </section>
              )}
              <KeyValueGrid
                tokens={tokens}
                pairs={[
                  ['书名', f.publication_title],
                  ['出版社', f.publisher],
                  ['出版日期与版次', f.publication_date],
                  ['ISBN', f.isbn],
                  ['主编', f.editors?.chief_editors],
                  ['副主编', f.editors?.associate_editors],
                ]}
              />
              {f.academic_background && (
                <SectionBlock
                  icon={<BookOpen className="w-4 h-4 text-sky-600" />}
                  title="学术定位与出版背景"
                  accentClass="bg-sky-50/40 border-sky-100"
                >
                  <HighlightText text={f.academic_background} tokens={tokens} />
                </SectionBlock>
              )}
              {f.contributors?.length > 0 && (
                <SectionBlock
                  icon={<User className="w-4 h-4 text-indigo-600" />}
                  title="特邀序言与结语作者"
                  accentClass="bg-indigo-50/40 border-indigo-100"
                >
                  <div className="space-y-2">
                    {f.contributors.map((c, idx) => (
                      <div key={idx} className="text-sm">
                        <span className="font-semibold text-slate-900">{c.name}</span>
                        {c.role && <span className="text-indigo-700 mx-1.5">（{c.role}）</span>}
                        {c.affiliation && <span className="text-slate-600">{c.affiliation}</span>}
                      </div>
                    ))}
                  </div>
                </SectionBlock>
              )}
              {f.editors?.editorial_board?.length > 0 && (
                <SectionBlock
                  icon={<Stethoscope className="w-4 h-4 text-slate-600" />}
                  title={`参编临床与科研专家名单（共 ${f.editors.editorial_board.length} 位编委）`}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {f.editors.editorial_board.map((name) => (
                      <span
                        key={name}
                        className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-xs text-slate-700"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </SectionBlock>
              )}
              {f.publication_facts?.length > 0 && (
                <SectionBlock
                  icon={<FileText className="w-4 h-4 text-slate-600" />}
                  title="出版事实与全书结构"
                >
                  <ListItems items={f.publication_facts} tokens={tokens} />
                </SectionBlock>
              )}
            </>
          )}

          {/* References if present */}
          {((f.references && f.references.length > 0) || (src.references && src.references.length > 0)) && (
            <SectionBlock
              icon={<BookOpen className="w-4 h-4 text-slate-500" />}
              title="原书提及参考文献"
            >
              <ListItems
                items={[...(f.references || []), ...(src.references || [])]}
                tokens={tokens}
              />
            </SectionBlock>
          )}

          {/* Limitations (always emphasized for scientific rigor) */}
          {f.limitations && (
            <SectionBlock
              icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}
              title="证据局限性与阅读边界"
              accentClass="bg-rose-50/40 border-rose-100 text-rose-950/90"
            >
              <HighlightText text={f.limitations} tokens={tokens} />
            </SectionBlock>
          )}

          {/* Verbatim Book Excerpts */}
          {excerpts.length > 0 && (
            <section>
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-2">
                <Quote className="w-4 h-4 text-slate-500" />
                <span>原书第1版原文摘录（共 {excerpts.length} 段）</span>
              </h3>
              <div className="space-y-2.5">
                {excerpts.map((ex, idx) => (
                  <blockquote
                    key={idx}
                    className="bg-slate-50 border-l-4 border-sky-400 rounded-r-xl p-4 text-xs sm:text-sm text-slate-600 leading-relaxed"
                  >
                    <p className="italic">
                      “<HighlightText text={ex.text} tokens={tokens} />”
                    </p>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          {/* Clickable Keywords & Intervention Tags */}
          <section className="pt-4 border-t border-slate-100 space-y-3">
            {item.intervention_tags?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-slate-400 mr-1">干预方式：</span>
                {item.intervention_tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSearchTag(tag)}
                    className="text-xs px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 rounded-full transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
            {item.keywords?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-slate-400 mr-1 inline-flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  关键词：
                </span>
                {item.keywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onSearchTag(kw)}
                    className="text-xs px-2.5 py-1 bg-slate-100 hover:bg-sky-100 hover:text-sky-700 text-slate-600 rounded-full transition-colors cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Compliance Footer */}
        <div className="px-5 sm:px-7 py-3 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            免责声明：本条源自《神奇的氢聊：临床实录》（第1版）学术与科普文献索引，不构成医疗诊断或治疗建议，亦非任何商业产品的功效证明。
          </span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center gap-1 text-sky-700 hover:text-sky-800 font-medium shrink-0"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>交流咨询：{CONTACT_EMAIL}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
