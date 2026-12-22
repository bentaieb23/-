import { useMemo, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import { AUDITED_ARTICLES } from '../data/articles';

interface ArticlesViewProps {
  onJumpToChapter: (chapterId: string) => void;
}

type ArticleFilter = 'all' | 'civil' | 'family' | 'penal' | 'corrected';

const FILTER_LABELS: { id: ArticleFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'civil', label: 'القانون المدني' },
  { id: 'family', label: 'قانون الأسرة' },
  { id: 'penal', label: 'قانون العقوبات' },
  { id: 'corrected', label: 'الأخطاء المصححة' },
];

export function ArticlesView({ onJumpToChapter }: ArticlesViewProps) {
  const [filter, setFilter] = useState<ArticleFilter>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDITED_ARTICLES.filter((entry) => {
      if (filter === 'corrected' && !entry.correctedNote) return false;
      if (filter !== 'all' && filter !== 'corrected' && entry.code !== filter) return false;
      if (!q) return true;
      return (
        entry.range.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        (entry.correctedNote?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [filter, query]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="pb-6 border-b border-[#E2DDD3] dark:border-[#2E2A24]">
        <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-2">
          <span>الفهرس التشريعي المُدقَّق</span>
          <span aria-hidden="true"> · </span>
          <span className="tabular-nums">{AUDITED_ARTICLES.length} بندًا مرجعيًا</span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F0E6]">
          جدول المواد الحاسمة المُدقَّق
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
          جميع النصوص التشريعية الأساسية من القانون المدني وقانون الأسرة وقانون العقوبات مع بيان التصحيحات العلمية المهمة.
        </p>
      </header>

      {/* Toolbar */}
      <div className="no-print mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#EBE6DF]/80 dark:bg-[#24211D]"
          role="tablist"
          aria-label="تصفية جدول المواد"
        >
          {FILTER_LABELS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#14532D] dark:text-[#86EFAC] shadow-xs'
                    : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-[#78716C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم المادة أو المضمون..."
            aria-label="البحث في جدول المواد"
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
      </div>

      {/* Table */}
      <div className="mt-6 overflow-x-auto rounded-lg border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17]">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-[#D6CEBE] dark:border-[#3D3730] bg-[#F4F0E8] dark:bg-[#24211D]">
              <th className="py-3.5 px-4 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6] whitespace-nowrap">
                المادة / النطاق
              </th>
              <th className="py-3.5 px-4 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6] whitespace-nowrap">
                المصدر
              </th>
              <th className="py-3.5 px-4 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6]">
                المضمون القانوني المحوري
              </th>
              <th className="no-print py-3.5 px-4 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6] whitespace-nowrap">
                إجراء
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBE6DF] dark:divide-[#2E2A24]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 px-4 text-center text-sm text-[#78716C] dark:text-[#A8A29E]">
                  لا توجد مواد مطابقة لمعايير البحث الحالية.
                </td>
              </tr>
            ) : (
              filtered.map((entry) => (
                <tr key={entry.id} className="align-top hover:bg-[#FBF9F5] dark:hover:bg-[#211E1A] transition-colors">
                  <td className="py-4 px-4 text-sm font-semibold text-[#14532D] dark:text-[#86EFAC] tabular-nums min-w-[180px]">
                    {entry.range}
                  </td>
                  <td className="py-4 px-4 text-xs text-[#78716C] dark:text-[#A8A29E] whitespace-nowrap">
                    {entry.codeLabel}
                  </td>
                  <td className="py-4 px-4 text-sm leading-7 text-[#292524] dark:text-[#E7E5E4]">
                    <p>{entry.summary}</p>
                    {entry.correctedNote && (
                      <p className="mt-2 text-xs leading-6 text-[#78350F] dark:text-[#FCD34D] bg-[#FEF9F2] dark:bg-[#231D16] border border-[#78350F]/25 dark:border-[#FCD34D]/25 rounded-sm px-3 py-1.5">
                        <strong>تصحيح منهجي:</strong> {entry.correctedNote}
                      </p>
                    )}
                    {entry.chapterIds.length > 0 && (
                      <div className="no-print mt-2 flex flex-wrap items-center gap-x-2 text-xs">
                        <span className="text-[#78716C] dark:text-[#A8A29E]">موضع الشرح:</span>
                        {entry.chapterIds.map((cid) => (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => onJumpToChapter(cid)}
                            className="text-[#14532D] dark:text-[#86EFAC] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                          >
                            المحور {cid.replace('ch-', '')}
                          </button>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="no-print py-4 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleCopy(entry.id, `${entry.range}: ${entry.summary}`)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border border-[#D6CEBE] dark:border-[#3D3730] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === entry.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
                          <span>نُسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
