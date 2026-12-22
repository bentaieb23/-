import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Search, X } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';

interface GlossaryViewProps {
  onOpenArticle: (key: string) => void;
  onJumpToChapter: (chapterId: string) => void;
}

export function GlossaryView({ onOpenArticle, onJumpToChapter }: GlossaryViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'flashcards'>('list');
  const [query, setQuery] = useState('');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (t) =>
        t.arabic.toLowerCase().includes(q) ||
        t.french.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q),
    );
  }, [query]);

  const currentCard = GLOSSARY_TERMS[cardIndex % GLOSSARY_TERMS.length];

  const handleNext = () => {
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % GLOSSARY_TERMS.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setCardIndex((prev) => (prev - 1 + GLOSSARY_TERMS.length) % GLOSSARY_TERMS.length);
  };

  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="pb-6 border-b border-[#E2DDD3] dark:border-[#2E2A24] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-2">
            <span>مسرد المصطلحات ثنائي اللغة</span>
            <span aria-hidden="true"> · </span>
            <span>عربي / فرنسي</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F0E6]">
            المسرد المنهجي للمصطلحات
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
            المصطلحات المحورية في نظرية الالتزام والعقد مع مقابلاتها الفرنسية الدقيقة وإحالاتها النصية.
          </p>
        </div>

        <div
          className="no-print inline-flex items-center gap-1 p-1 rounded-md bg-[#EBE6DF]/80 dark:bg-[#24211D] shrink-0 self-start sm:self-auto"
          role="tablist"
          aria-label="طريقة عرض المسرد"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#14532D] dark:text-[#86EFAC] shadow-xs'
                : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
            }`}
          >
            قائمة المصطلحات
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'flashcards'}
            onClick={() => setViewMode('flashcards')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'flashcards'
                ? 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#14532D] dark:text-[#86EFAC] shadow-xs'
                : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
            }`}
          >
            بطاقات المراجعة
          </button>
        </div>
      </header>

      {viewMode === 'list' ? (
        <>
          <div className="no-print mt-6 relative max-w-md">
            <Search
              className="w-4 h-4 text-[#78716C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالعربية أو الفرنسية..."
              aria-label="البحث في مسرد المصطلحات"
              className="w-full pr-9 pl-8 py-2 text-sm rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#EDE8DF] placeholder:text-[#78716C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.length === 0 ? (
              <p className="col-span-full py-10 text-center text-sm text-[#78716C] dark:text-[#A8A29E]">
                لا توجد مصطلحات مطابقة لبحثك.
              </p>
            ) : (
              filtered.map((term) => (
                <article
                  key={term.id}
                  className="rounded-lg border border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FFFFFF] dark:bg-[#1C1A17] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#EBE6DF] dark:border-[#2E2A24]">
                      <h2 className="font-editorial text-2xl font-bold text-[#14532D] dark:text-[#86EFAC]">
                        {term.arabic}
                      </h2>
                      <span dir="ltr" className="font-mono-ref text-xs text-[#78716C] dark:text-[#A8A29E]">
                        {term.french}
                      </span>
                    </div>
                    <p className="mt-3 text-[15px] leading-8 text-[#292524] dark:text-[#E7E5E4]">
                      {term.definition}
                    </p>
                  </div>

                  <div className="no-print mt-4 pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {term.relatedArticles.map((ref) => (
                        <button
                          key={ref}
                          type="button"
                          onClick={() => onOpenArticle(ref)}
                          className="text-[#14532D] dark:text-[#86EFAC] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                        >
                          م {ref}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToChapter(term.chapterId)}
                      className="text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF] cursor-pointer whitespace-nowrap"
                    >
                      عرض المحور ←
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="mt-10 max-w-xl mx-auto">
          <div className="text-center text-xs text-[#78716C] dark:text-[#A8A29E] mb-4 tabular-nums">
            البطاقة {cardIndex + 1} من {GLOSSARY_TERMS.length} · انقر على البطاقة لقلبها
          </div>

          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="w-full flip-perspective cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-xl"
            aria-label={flipped ? 'إظهار المصطلح' : 'إظهار التعريف'}
          >
            <div className={`relative w-full h-72 flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
              {/* Front */}
              <div className="flip-face absolute inset-0 rounded-xl border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] p-8 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-3">المصطلح القانوني</span>
                <span className="font-editorial text-4xl font-bold text-[#14532D] dark:text-[#86EFAC]">
                  {currentCard.arabic}
                </span>
                <span dir="ltr" className="mt-3 font-mono-ref text-sm text-[#57534E] dark:text-[#A8A29E]">
                  {currentCard.french}
                </span>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs text-[#78716C] dark:text-[#A8A29E]">
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>اضغط لإظهار التعريف</span>
                </span>
              </div>

              {/* Back */}
              <div className="flip-face flip-face-back absolute inset-0 rounded-xl border border-[#14532D] dark:border-[#86EFAC]/50 bg-[#FBF9F5] dark:bg-[#1A1815] p-8 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-[#14532D] dark:text-[#86EFAC] mb-3">{currentCard.arabic}</span>
                <p className="font-editorial text-2xl leading-relaxed text-[#1C1917] dark:text-[#F5F0E6]">
                  {currentCard.definition}
                </p>
                <span className="mt-6 text-xs text-[#78716C] dark:text-[#A8A29E]">
                  المواد: {currentCard.relatedArticles.map((a) => `م ${a}`).join(' · ')}
                </span>
              </div>
            </div>
          </button>

          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#EDE8DF] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] cursor-pointer whitespace-nowrap"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
              <span>السابق</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md bg-[#14532D] text-[#FBF9F5] hover:bg-[#0F3F22] cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>قلب البطاقة</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#EDE8DF] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] cursor-pointer whitespace-nowrap"
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
