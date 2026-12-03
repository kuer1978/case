// Taxonomy, metadata, evidence-tier labels, and search utilities for 《神奇的氢聊：临床实录》

export const MODULE_TABS = [
  { key: 'all', label: '全部知识', shortLabel: '全部', types: null },
  { key: 'clinical_case', label: '临床案例与自述', shortLabel: '临床案例', types: ['clinical_case'] },
  { key: 'medical_research', label: '医学研究与试验', shortLabel: '医学研究', types: ['medical_research'] },
  { key: 'academic_viewpoint', label: '专家访谈观点', shortLabel: '专家观点', types: ['academic_viewpoint'] },
  { key: 'biological_mechanism', label: '基础机制原理', shortLabel: '作用机制', types: ['biological_mechanism'] },
  {
    key: 'background',
    label: '出版与科研供给',
    shortLabel: '出版背景',
    types: ['publication_background', 'corporate_research_participation'],
  },
];

export const TEMPLATE_META = {
  clinical_case: {
    label: '临床案例',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  medical_research: {
    label: '医学研究',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  academic_viewpoint: {
    label: '专家观点',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  biological_mechanism: {
    label: '基础机制',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  corporate_research_participation: {
    label: '科研供给背景',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  publication_background: {
    label: '出版信息',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const EVIDENCE_META = {
  clinical_trial: {
    label: '临床试验',
    rank: 1,
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    desc: '设有对照或随机分组的人体临床研究，证据强度相对较高，但仍需结合样本量与研究局限解读。',
  },
  clinical_observation: {
    label: '临床观察',
    rank: 2,
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    desc: '临床科室对一定数量患者开展的队列或阶段性观察，可提示趋势，但常含伴随常规治疗或无盲法对照。',
  },
  case_report: {
    label: '病例报告',
    rank: 3,
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    desc: '单个或少数患者的临床诊疗经过记录，用于呈现真实临床现象（含阴性病例），不可直接推论普遍疗效。',
  },
  patient_self_report: {
    label: '患者自述',
    rank: 4,
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    desc: '患者本人或家属视角的亲身体验叙述，主观感受成分较高，仅供体验参考。',
  },
  basic_medical_science: {
    label: '基础医学',
    rank: 5,
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200',
    desc: '围绕分子理化性质、细胞实验及信号通路的机制研究，用于理解生物学原理。',
  },
  animal_experiment: {
    label: '动物实验',
    rank: 6,
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    desc: '基于小鼠、大鼠、斑马鱼等动物模型的实验结果，与人体临床效果之间存在转化差异。',
  },
  expert_opinion: {
    label: '专家观点',
    rank: 7,
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    desc: '临床与科研专家在原书访谈或序言中的学术见解与研究展望，不构成对具体商品的医疗认证。',
  },
  author_medical_explanation: {
    label: '作者机制探讨',
    rank: 8,
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    desc: '编者结合临床现象提出的推测性生物学机制解释，仍有待进一步实验验证。',
  },
  corporate_participation_fact: {
    label: '历史供给事实',
    rank: 9,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    desc: '原书记载的历史实验材料/设备供给记录，仅限原书语境，不等同于现售型号的临床验证。',
  },
  publication_fact: {
    label: '出版与学术背景',
    rank: 10,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    desc: '原书出版信息、编委构成与学术专业委员会背景事实。',
  },
};

export const DISEASE_CATEGORIES = [
  '皮肤与自身免疫系统',
  '内分泌与代谢系统',
  '神经与精神系统',
  '肿瘤与术后康复',
  '呼吸系统疾病',
  '口腔与眼科疾病',
  '其他综合与亚健康',
];

export const INTERVENTION_ORDER = [
  '饮用富氢水',
  '富氢水泡浴',
  '吸氢气',
  '富氢水湿敷',
  '富氢水含漱',
  '注射富氢生理盐水',
  '富氢生理盐水滴眼液',
  '富氢生理盐水鼻腔灌洗',
  '富氢UW保存液',
];

export const QUICK_SEARCHES = [
  '银屑病',
  '特应性皮炎',
  '脂肪肝',
  '脑梗死',
  '肿瘤',
  '帕金森',
  '黄褐斑',
  '阴性病例',
  '骆肖群',
  '抗氧化',
];

export function flattenValue(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return String(val);
  }
  if (Array.isArray(val)) {
    return val.map(flattenValue).filter(Boolean).join(' ');
  }
  if (typeof val === 'object') {
    return Object.values(val).map(flattenValue).filter(Boolean).join(' ');
  }
  return '';
}

export function buildSearchIndex(items) {
  const index = new Map();
  for (const item of items) {
    const parts = [
      item.id,
      item.title,
      item.summary,
      ...(item.keywords || []),
      ...(item.disease_categories || []),
      ...(item.intervention_tags || []),
      EVIDENCE_META[item.evidence_type]?.label || '',
      TEMPLATE_META[item.template_type]?.label || '',
      flattenValue(item.fields),
      flattenValue(item.source),
      ...(item.evidence_excerpts || []).map((e) => e.text || ''),
      ...(item.verification_flags || []),
    ];
    index.set(item.id, parts.join(' ').toLowerCase());
  }
  return index;
}

export const CONTACT_EMAIL = 'yiqingquan@likeh2.com';

export function formatPages(source) {
  if (!source) return '';
  if (Array.isArray(source.printed_pages) && source.printed_pages.length > 0) {
    const pages = source.printed_pages;
    return pages.length === 1
      ? `第1版 印刷页 ${pages[0]}`
      : `第1版 印刷页 ${pages[0]}–${pages[pages.length - 1]}`;
  }
  return '';
}

export function formatFlagText(flag) {
  if (!flag) return '';
  return String(flag)
    .replace(/PDF\s*第\s*\d+(?:[~\-–]\d+)?\s*页（印刷页([^）]+)）/g, '第1版印刷页 $1 ')
    .replace(/第\s*\d+\s*页（印刷页([^）]+)）/g, '第1版印刷页 $1 ')
    .replace(/（PDF\s*121~122页）/g, '（第1版印刷页 111–112）')
    .replace(/（?PDF[^）]*页）?/gi, '');
}

export function isNegativeOrCautionaryCase(item) {
  const text = `${item.title || ''} ${item.summary || ''} ${(item.keywords || []).join(' ')}`;
  return text.includes('阴性') || text.includes('未见明显改善') || text.includes('复发');
}
