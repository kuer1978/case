import { useState, useEffect } from 'react';
import { ZoomIn, X } from 'lucide-react';
import bookCoverImg from '../assets/book-cover.jpg';
import bookBackImg from '../assets/book-back.jpg';

const COVERS = [
  {
    key: 'front',
    src: bookCoverImg,
    label: '原书第1版 · 封面',
    alt: '《神奇的氢聊：临床实录》（第1版）书籍封面',
  },
  {
    key: 'back',
    src: bookBackImg,
    label: '原书第1版 · 封底（含 ISBN 978-7-5478-4884-5）',
    alt: '《神奇的氢聊：临床实录》（第1版）书籍封底',
  },
];

export default function BookCoverGallery() {
  const [zoomed, setZoomed] = useState(null);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setZoomed(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [zoomed]);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {COVERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setZoomed(item)}
            className="group text-left bg-slate-900/95 border border-slate-800 rounded-2xl p-4 flex flex-col items-center gap-3 hover:border-sky-400/70 transition-all cursor-pointer shadow-xs hover:shadow-md"
          >
            <div className="relative w-full h-60 sm:h-64 flex items-center justify-center overflow-hidden rounded-xl bg-slate-950/50">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="max-h-full max-w-full object-contain drop-shadow-lg group-hover:scale-[1.03] transition-transform duration-200"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/80 text-slate-100 text-[11px] backdrop-blur-xs opacity-90 group-hover:bg-sky-600 transition-colors">
                <ZoomIn className="w-3 h-3" />
                点击放大
              </span>
            </div>
            <span className="text-xs font-medium text-slate-200 text-center">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Lightbox Zoom View */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.label}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8 bg-slate-950/85 backdrop-blur-sm"
          onClick={() => setZoomed(null)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[90vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label="关闭大图预览"
              className="self-end p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={zoomed.src}
              alt={zoomed.alt}
              className="max-h-[78vh] max-w-full object-contain rounded-xl shadow-2xl"
            />
            <div className="flex items-center gap-3 text-xs text-slate-200">
              <span>{zoomed.label}</span>
              <button
                type="button"
                onClick={() =>
                  setZoomed(COVERS.find((c) => c.key !== zoomed.key) || null)
                }
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-sky-200 transition-colors cursor-pointer"
              >
                切换查看{zoomed.key === 'front' ? '封底' : '封面'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
