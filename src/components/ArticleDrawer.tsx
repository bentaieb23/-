import { useEffect } from 'react';
import { BookOpen, Copy, Check, X } from 'lucide-react';
import { useState } from 'react';
import { ARTICLE_SHORT_LOOKUP } from '../data/articles';

interface ArticleDrawerProps {
  articleKey: string | null;
  onClose: () => void;
  onGoToTable: () => void;
}

export function ArticleDrawer({ articleKey, onClose, onGoToTable }: ArticleDrawerProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!articleKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [articleKey, onClose]);

  if (!articleKey) return null;

  const entry = ARTICLE_SHORT_LOOKUP[articleKey];
  if (!entry) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(`${entry.title}: ${entry.detail}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FBF9F5] dark:bg-[#1C1A17] border-r border-[#E2DDD3] dark:border-[#2E2A24] shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2DDD3] dark:border-[#2E2A24]">
            <div>
              <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-1">
                <span>النص المرجعي المُدقَّق</span>
                <span aria-hidden="true"> · </span>
                <span>{entry.code}</span>
              </div>
              <h3
                id="article-drawer-title"
                className="font-editorial text-2xl font-bold text-[#14532D] dark:text-[#86EFAC]"
              >
                {entry.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق النافذة"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#57534E] dark:text-[#A8A29E] hover:bg-[#EBE6DF] dark:hover:bg-[#292524] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-6">
            <p className="text-base leading-8 text-[#1C1917] dark:text-[#EDE8DF]">
              {entry.detail}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E2DDD3] dark:border-[#2E2A24] flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] text-[#1C1917] dark:text-[#EDE8DF] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#86EFAC]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToTable();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-[#14532D] text-[#FBF9F5] hover:bg-[#0F3F22] dark:bg-[#166534] dark:hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>فتح جدول المواد الكامل</span>
            </button>
          </div>
        </div>

        <p className="mt-8 text-xs text-[#78716C] dark:text-[#A8A29E] leading-relaxed">
          مستند إلى المراجعة العلمية المنقّحة لأحكام القانون المدني الجزائري والتشريعات المكملة له (قانون الأسرة وقانون العقوبات).
        </p>
      </div>
    </div>
  );
}
