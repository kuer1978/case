import { useEffect } from 'react';
import { X, BookOpen, ShieldAlert, Scale, Info, Mail, Image as ImageIcon } from 'lucide-react';
import { EVIDENCE_META, CONTACT_EMAIL } from '../utils/knowledgeConfig';
import BookCoverGallery from './BookCoverGallery';

export default function AboutModal({ isOpen, onClose, totalCount }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const evidenceList = Object.entries(EVIDENCE_META).sort((a, b) => a[1].rank - b[1].rank);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="关于本书、证据分级与合规说明"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                关于本书（第1版）、证据分级与合规说明
              </h2>
              <p className="text-xs text-slate-500">
                《神奇的氢聊：临床实录》（第1版）全书 {totalCount} 条结构化知识索引
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 rounded-full transition-colors cursor-pointer"
            aria-label="关闭窗口"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 thin-scrollbar text-sm text-slate-600 leading-relaxed">
          {/* 1. Compliance Disclaimer */}
          <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
            <h3 className="font-bold text-amber-900 flex items-center gap-2 text-sm">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              重要医学科普与合规边界声明
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-amber-900/90 text-xs sm:text-sm">
              <li>
                <strong>非医疗诊疗建议：</strong>本站为公开出版物《神奇的氢聊：临床实录》的数字化检索与学习索引，所有内容仅供医学科普与学术查阅参考，<strong>不能替代执业医师的诊断、处方或正规临床治疗</strong>。
              </li>
              <li>
                <strong>区分证据强度：</strong>原书汇集了临床试验、队列观察、个案报告（含伴随常规药物治疗及未见改善的阴性案例）、基础细胞/动物实验及专家访谈观点。阅读时请务必查看每条记录的“证据层级”与“局限性”。
              </li>
              <li>
                <strong>历史供给与现售产品边界：</strong>原书前言及正文中记载的历史富氢水、温热浴或吸氢设备供给背景仅限原书所述历史语境，专家序言与学术出版<strong>不得自动解释为任何现售商业产品已获临床验证、专家认证或医疗功效证明</strong>。
              </li>
            </ul>
          </section>

          {/* 2. Book Cover & Back Cover Showcase */}
          <section className="space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-sky-600" />
              原书第1版封面与封底
            </h3>
            <BookCoverGallery />
          </section>

          {/* 3. Publication Facts */}
          <section className="space-y-2.5">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-600" />
              原书出版与数据溯源说明
            </h3>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <span className="text-slate-400 block text-xs">书名</span>
                <span className="font-medium text-slate-800">
                  《神奇的氢聊：临床实录》（MIRACULOUS THERAPY）
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">出版社与版次</span>
                <span className="font-medium text-slate-800">
                  上海科学技术出版社 · 2020年6月第1版第1次印刷
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">标准书号</span>
                <span className="font-mono text-slate-800">ISBN 978-7-5478-4884-5</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">主编 / 序 / 结语</span>
                <span className="font-medium text-slate-800">
                  骆肖群、赵超主编 · 闻玉梅院士作序 · 那彦群结语
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              数据溯源：本站依据《神奇的氢聊：临床实录》（2020年6月第1版）整理，共收录 115 条去重记录（HYD-K0001 至 HYD-K0115），保留原书第1版印刷页码及 178 段原文摘录；其中 28 条含“核验注记”记录如实保留了文字识别疑点、跨章数据差异或证据边界提示，供严谨研究者回查原书。
            </p>
          </section>

          {/* Contact & Inquiry */}
          <section className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-sky-600" />
                交流与咨询
              </h3>
              <p className="text-xs text-slate-600">
                如对本站内容有交流、勘误或相关咨询需求，欢迎发送邮件联系：
              </p>
            </div>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-sky-600 text-sky-700 hover:text-white border border-sky-300 rounded-xl text-xs font-semibold transition-colors shrink-0 self-start sm:self-center"
            >
              <Mail className="w-3.5 h-3.5" />
              {CONTACT_EMAIL}
            </a>
          </section>

          {/* 3. Evidence Hierarchy */}
          <section className="space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              本站证据层级阅读指引
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {evidenceList.map(([key, meta]) => (
                <div
                  key={key}
                  className="p-3 rounded-xl border border-slate-200/80 bg-white flex flex-col gap-1.5"
                >
                  <span
                    className={`self-start inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-md border ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">{meta.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-xl transition-colors cursor-pointer"
          >
            我已了解，继续检索
          </button>
        </div>
      </div>
    </div>
  );
}
