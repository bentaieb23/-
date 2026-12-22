import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { AUDIT_REPORT, METHODOLOGICAL_TRAP, MONOGRAPH_CHAPTERS } from '../data/monograph';
import { ChapterBlock, MonographChapter } from '../types/legal';
import { CapacitySimulator, NullityComparator } from './InteractiveTools';

interface MonographViewProps {
  completedChapters: string[];
  bookmarkedChapters: string[];
  onToggleComplete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onOpenArticle: (key: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  fontSize: 'base' | 'lg' | 'xl';
  onChangeFontSize: (size: 'base' | 'lg' | 'xl') => void;
  onJumpToCases: () => void;
  onJumpToQuiz: () => void;
}

const HERO_IMG_SRC = '/src/assets/images/hero_law_library_clean_1797785942287.jpg';

export function MonographView({
  completedChapters,
  bookmarkedChapters,
  onToggleComplete,
  onToggleBookmark,
  onOpenArticle,
  darkMode,
  onToggleDarkMode,
  fontSize,
  onChangeFontSize,
  onJumpToCases,
  onJumpToQuiz,
}: MonographViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const fontClass =
    fontSize === 'xl'
      ? 'text-[18px] leading-[1.95]'
      : fontSize === 'lg'
        ? 'text-[16.5px] leading-[1.9]'
        : 'text-[15.5px] leading-[1.85]';

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MONOGRAPH_CHAPTERS.filter((ch) => {
      if (onlyBookmarked && !bookmarkedChapters.includes(ch.id)) return false;
      if (!q) return true;
      const hay = JSON.stringify(ch).toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, onlyBookmarked, bookmarkedChapters]);

  const completionPct = Math.round((completedChapters.length / MONOGRAPH_CHAPTERS.length) * 100);

  const renderRefLinks = (refs?: string[]) => {
    if (!refs || refs.length === 0) return null;
    return (
      <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 mr-2 align-baseline">
        {refs.map((ref) => (
          <button
            key={ref}
            type="button"
            onClick={() => onOpenArticle(ref)}
            className="text-xs font-medium text-[#14532D] dark:text-[#86EFAC] underline underline-offset-4 decoration-[#14532D]/35 dark:decoration-[#86EFAC]/35 hover:decoration-[#14532D] dark:hover:decoration-[#86EFAC] transition-colors cursor-pointer whitespace-nowrap"
          >
            م {ref}
          </button>
        ))}
      </span>
    );
  };

  const renderBlock = (block: ChapterBlock, idx: number) => {
    switch (block.type) {
      case 'paragraph':
        return (
          <p key={idx} className={`${fontClass} text-[#292524] dark:text-[#E7E5E4]`}>
            {block.text}
            {renderRefLinks(block.refs)}
          </p>
        );

      case 'quote':
        return (
          <blockquote
            key={idx}
            className="my-5 py-4 px-5 border-y border-[#D6CEBE] dark:border-[#3D3730] bg-[#FBF9F5] dark:bg-[#1A1815]"
          >
            <p className="font-editorial text-xl sm:text-2xl leading-relaxed text-[#1C1917] dark:text-[#F5F0E6]">
              {block.text}
            </p>
            {block.refs && block.refs.length > 0 && (
              <footer className="mt-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                السند القانوني: {renderRefLinks(block.refs)}
              </footer>
            )}
          </blockquote>
        );

      case 'callout':
        return (
          <div
            key={idx}
            className="my-5 rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FBF9F5] dark:bg-[#1A1815] p-4 sm:p-5"
          >
            {block.heading && (
              <h4 className="text-sm font-semibold text-[#14532D] dark:text-[#86EFAC] mb-1.5">
                {block.heading}
              </h4>
            )}
            <p className={`${fontClass} text-[#292524] dark:text-[#E7E5E4]`}>
              {block.text}
              {renderRefLinks(block.refs)}
            </p>
          </div>
        );

      case 'bullets':
        return (
          <div key={idx} className="my-4">
            {block.heading && (
              <h4 className="text-sm font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2.5">
                {block.heading}
              </h4>
            )}
            <ul className="space-y-3 list-disc pr-5 marker:text-[#14532D] dark:marker:text-[#86EFAC]">
              {block.items?.map((item, i) => (
                <li key={i} className={`${fontClass} text-[#292524] dark:text-[#E7E5E4]`}>
                  {item.label && (
                    <strong className="font-semibold text-[#1C1917] dark:text-[#F5F0E6]">
                      {item.label}:{' '}
                    </strong>
                  )}
                  <span>{item.text}</span>
                  {renderRefLinks(item.refs)}
                </li>
              ))}
            </ul>
          </div>
        );

      case 'numbered':
        return (
          <div key={idx} className="my-4">
            {block.heading && (
              <h4 className="text-sm font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2.5">
                {block.heading}
              </h4>
            )}
            <ol className="space-y-4 list-decimal pr-5 marker:font-semibold marker:text-[#14532D] dark:marker:text-[#86EFAC] marker:tabular-nums">
              {block.items?.map((item, i) => (
                <li key={i} className={`${fontClass} text-[#292524] dark:text-[#E7E5E4]`}>
                  <div>
                    {item.label && (
                      <strong className="font-semibold text-[#1C1917] dark:text-[#F5F0E6]">
                        {item.label}:{' '}
                      </strong>
                    )}
                    <span>{item.text}</span>
                    {renderRefLinks(item.refs)}
                  </div>
                  {item.subItems && item.subItems.length > 0 && (
                    <ul className="mt-2.5 space-y-2 pr-4 border-t border-[#EBE6DF] dark:border-[#2E2A24] pt-2.5">
                      {item.subItems.map((sub, si) => (
                        <li key={si} className="text-[15px] leading-8 text-[#44403C] dark:text-[#D6D3D1]">
                          {sub.label && (
                            <strong className="font-semibold text-[#1C1917] dark:text-[#F5F0E6]">
                              {sub.label}:{' '}
                            </strong>
                          )}
                          <span>{sub.text}</span>
                          {renderRefLinks(sub.refs)}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        );

      case 'table':
        if (!block.table) return null;
        return (
          <figure key={idx} className="my-6 print-break-inside-avoid">
            <div className="overflow-x-auto rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17]">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#D6CEBE] dark:border-[#3D3730] bg-[#F4F0E8] dark:bg-[#24211D]">
                    {block.table.headers.map((header) => (
                      <th
                        key={header}
                        className="py-3 px-4 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6] whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE6DF] dark:divide-[#2E2A24]">
                  {block.table.rows.map((row, ri) => (
                    <tr key={ri} className="align-top hover:bg-[#FBF9F5] dark:hover:bg-[#211E1A] transition-colors">
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className={`py-3.5 px-4 text-sm leading-7 tabular-nums ${
                            ci === 0
                              ? 'font-semibold text-[#14532D] dark:text-[#86EFAC] min-w-[130px]'
                              : 'text-[#292524] dark:text-[#E7E5E4]'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
              <span>{block.table.caption}</span>
              <span>{renderRefLinks(block.refs)}</span>
            </figcaption>
          </figure>
        );

      case 'capacity-tool':
        return <CapacitySimulator key={idx} onOpenArticle={onOpenArticle} />;

      case 'nullity-tool':
        return <NullityComparator key={idx} onOpenArticle={onOpenArticle} />;

      default:
        return null;
    }
  };

  const scrollToChapter = (chapterId: string) => {
    const el = document.getElementById(chapterId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      {/* Editorial Hero Section */}
      <section className="no-print border-b border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FBF9F5] dark:bg-[#171512]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-3">
                <span>التشريع الجزائري</span>
                <span aria-hidden="true"> · </span>
                <span>مراجعة علمية وتدقيق منهجي</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">المواد 53 – 159 ق.م</span>
              </div>
              <h1 className="font-editorial text-4xl sm:text-5xl font-bold leading-[1.22] text-[#1C1917] dark:text-[#F5F0E6]">
                النظرية العامة للالتزام والعقد
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-8 text-[#57534E] dark:text-[#A8A29E] max-w-xl">
                المرجع الجامعي المنقّح لملخص «حسان-مدني» وفق أحكام القانون المدني الجزائري والتشريعات المكملة له، مع
                التطبيقات العملية بالمنهجية السداسية وجدول المواد المدقّق.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToChapter('ch-1')}
                  className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#14532D] text-[#FBF9F5] hover:bg-[#0F3F22] dark:bg-[#166534] dark:hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ابدأ القراءة من المحور الأول
                </button>
                <button
                  type="button"
                  onClick={onJumpToCases}
                  className="px-5 py-2.5 text-sm font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] text-[#1C1917] dark:text-[#EDE8DF] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تصفح القضايا المحلولة
                </button>
                <button
                  type="button"
                  onClick={onJumpToQuiz}
                  className="px-4 py-2.5 text-sm font-medium text-[#14532D] dark:text-[#86EFAC] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  اختبر معلوماتك
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-lg overflow-hidden border border-[#E2DDD3] dark:border-[#2E2A24] min-h-[240px] lg:min-h-[320px] bg-[#1C1917]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMG_SRC}
                  alt="كتاب قانون مدني جلدي أخضر بجانب ميزان العدالة النحاسي في مكتبة جامعية"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#14532D] to-[#1C1917] text-[#FBF9F5]">
                  <span className="font-editorial text-4xl font-bold">حسان-مدني</span>
                  <span className="mt-2 text-sm text-[#EDE8DF]/80">النظرية العامة للالتزام والعقد</span>
                </div>
              )}
              <div className="hero-mask-fade absolute inset-0 pointer-events-none" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-[#FBF9F5]">
                <p className="font-editorial text-lg sm:text-xl leading-snug">
                  «العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين، أو للأسباب التي يقررها القانون»
                </p>
                <p className="mt-1 text-xs text-[#E7E5E4]/85">المادة 106 من القانون المدني الجزائري</p>
              </div>
            </div>
          </div>

          {/* Flat 4-column summary strip below hero */}
          <dl className="mt-8 pt-6 border-t border-[#E2DDD3] dark:border-[#2E2A24] grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">المحاور المنهجية</dt>
              <dd className="mt-1 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F0E6] tabular-nums">
                7 محاور
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">القضايا العملية</dt>
              <dd className="mt-1 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F0E6] tabular-nums">
                3 بالمنهجية السداسية
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">التعديلات والتصحيحات</dt>
              <dd className="mt-1 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F0E6] tabular-nums">
                6 أخطاء مُصحَّحة
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#78716C] dark:text-[#A8A29E]">تقدمك في القراءة</dt>
              <dd className="mt-1 font-editorial text-2xl font-bold text-[#14532D] dark:text-[#86EFAC] tabular-nums">
                {completionPct}%
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Print-only Header */}
      <div className="hidden print-only mb-8 pb-4 border-b border-black">
        <h1 className="font-editorial text-3xl font-bold">
          حسان-مدني — المرجع الجامعي المنقّح في النظرية العامة للالتزام والعقد
        </h1>
        <p className="text-sm mt-1">وفق أحكام القانون المدني الجزائري والتشريعات المكملة له</p>
      </div>

      {/* Reading Workspace Toolbar (below fold/hero, keeping TopBar strictly 3-zone) */}
      <div className="no-print border-b border-[#E2DDD3] dark:border-[#2E2A24] bg-[#F7F4EE] dark:bg-[#141311]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              className="w-4 h-4 text-[#78716C] dark:text-[#A8A29E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث داخل المحاور أو المواد (مثال: 467، الترشيد، الإكراه)..."
              aria-label="البحث داخل المرجع"
              className="w-full pr-9 pl-8 py-2 text-sm rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#EDE8DF] placeholder:text-[#78716C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] dark:hover:text-[#EDE8DF] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyBookmarked
                  ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5] dark:border-[#166534] dark:bg-[#166534]'
                  : 'border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>المحفوظات ({bookmarkedChapters.length})</span>
            </button>

            <div className="inline-flex items-center rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] p-0.5">
              {(['base', 'lg', 'xl'] as const).map((sz, i) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeFontSize(sz)}
                  aria-label={i === 0 ? 'خط عادي' : i === 1 ? 'خط متوسط' : 'خط كبير'}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    fontSize === sz
                      ? 'bg-[#EBE6DF] dark:bg-[#2E2A24] text-[#1C1917] dark:text-[#F5F0E6]'
                      : 'text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
                  }`}
                >
                  {i === 0 ? 'أ-' : i === 1 ? 'أ' : 'أ+'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{darkMode ? 'نهاري' : 'ليلي'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Reading Canvas */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Chapter Index Sidebar */}
          <aside className="no-print lg:col-span-3 lg:sticky lg:top-24">
            <div className="pb-3 mb-3 border-b border-[#E2DDD3] dark:border-[#2E2A24] flex items-center justify-between">
              <h2 className="font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F0E6]">
                فهرس المحاور
              </h2>
              <span className="text-xs text-[#78716C] dark:text-[#A8A29E] tabular-nums">
                {completedChapters.length}/{MONOGRAPH_CHAPTERS.length} مكتمل
              </span>
            </div>

            <div className="h-1 w-full bg-[#E2DDD3] dark:bg-[#2E2A24] rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-[#14532D] dark:bg-[#86EFAC] transition-all duration-200"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <nav aria-label="فهرس المحاور" className="space-y-1">
              {MONOGRAPH_CHAPTERS.map((ch: MonographChapter) => {
                const isDone = completedChapters.includes(ch.id);
                const isSaved = bookmarkedChapters.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-2 py-2 px-2 rounded-md hover:bg-[#EBE6DF]/55 dark:hover:bg-[#24211D] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToChapter(ch.id)}
                      className="flex-1 text-right text-sm text-[#292524] dark:text-[#E7E5E4] hover:text-[#14532D] dark:hover:text-[#86EFAC] transition-colors cursor-pointer"
                    >
                      <span className="font-mono-ref text-xs text-[#78716C] dark:text-[#A8A29E] ml-2">
                        {ch.number}
                      </span>
                      <span>{ch.shortTitle}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      {isSaved && (
                        <Bookmark className="w-3.5 h-3.5 text-[#78350F] dark:text-[#FCD34D] fill-current" aria-label="محفوظ" />
                      )}
                      {isDone && (
                        <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#86EFAC]" aria-label="مكتمل" />
                      )}
                    </div>
                  </div>
                );
              })}
            </nav>

            <p className="mt-6 pt-4 border-t border-[#E2DDD3] dark:border-[#2E2A24] text-xs leading-6 text-[#78716C] dark:text-[#A8A29E]">
              انقر على أي رقم مادة داخل النص (مثل <span className="text-[#14532D] dark:text-[#86EFAC]">م 467 مكرر</span>)
              لعرض مضمونها المُدقَّق فورًا.
            </p>
          </aside>

          {/* Primary Monograph Reading Column */}
          <main className="lg:col-span-9 space-y-12">
            {/* Collapsible Methodological Audit Report */}
            <section className="rounded-lg border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FBF9F5] dark:bg-[#1A1815] overflow-hidden print-break-inside-avoid">
              <button
                type="button"
                onClick={() => setAuditOpen((prev) => !prev)}
                aria-expanded={auditOpen}
                className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-[#F4F0E8]/70 dark:hover:bg-[#24211D] transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-0.5">
                    أولاً: بيان ما حُذف وما صُحّح
                  </div>
                  <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-[#F5F0E6]">
                    تقرير التدقيق المنهجي للنسخة المنقّحة
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-[#86EFAC] whitespace-nowrap shrink-0">
                  <span>{auditOpen ? 'إخفاء التقرير' : 'عرض التقرير'}</span>
                  {auditOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {auditOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#E2DDD3] dark:border-[#2E2A24] space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-[#78350F] dark:text-[#FCD34D] mb-3">
                      ما حُذف لكونه عائقًا وخارجًا عن نطاق القانون المدني
                    </h3>
                    <div className="space-y-3">
                      {AUDIT_REPORT.filter((a) => a.category === 'deleted').map((item) => (
                        <div key={item.id} className="pb-3 border-b border-[#EBE6DF] dark:border-[#2E2A24] last:border-b-0">
                          <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6] mb-1">
                            {item.title}
                          </h4>
                          <p className="text-sm leading-7 text-[#44403C] dark:text-[#D6D3D1]">{item.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#14532D] dark:text-[#86EFAC] mb-3">
                      أهم الأخطاء العلمية والتشريعية التي صُحّحت
                    </h3>
                    <div className="space-y-3">
                      {AUDIT_REPORT.filter((a) => a.category === 'corrected').map((item) => (
                        <div key={item.id} className="pb-3 border-b border-[#EBE6DF] dark:border-[#2E2A24] last:border-b-0">
                          <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F0E6] mb-1">
                            {item.title}
                          </h4>
                          <p className="text-sm leading-7 text-[#44403C] dark:text-[#D6D3D1]">
                            {item.description}
                            {renderRefLinks(item.articleRefs)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Empty State */}
            {filteredChapters.length === 0 ? (
              <div className="rounded-lg border border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FBF9F5] dark:bg-[#1A1815] p-10 text-center">
                <p className="font-editorial text-xl text-[#1C1917] dark:text-[#F5F0E6] mb-2">
                  لم يُعثر على محاور مطابقة
                </p>
                <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mb-4">
                  جرّب كلمة بحث أخرى أو أعِد عرض جميع المحاور.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setOnlyBookmarked(false);
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-md bg-[#14532D] text-[#FBF9F5] cursor-pointer"
                >
                  عرض جميع المحاور
                </button>
              </div>
            ) : (
              filteredChapters.map((chapter) => {
                const isDone = completedChapters.includes(chapter.id);
                const isSaved = bookmarkedChapters.includes(chapter.id);

                return (
                  <article
                    key={chapter.id}
                    id={chapter.id}
                    className="scroll-mt-24 pt-2 pb-10 border-b border-[#E2DDD3] dark:border-[#2E2A24] last:border-b-0"
                  >
                    <header className="mb-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                        <div className="text-xs text-[#78716C] dark:text-[#A8A29E]">
                          <span className="font-mono-ref">المحور {chapter.number}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{chapter.articleRange}</span>
                        </div>

                        <div className="no-print flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(chapter.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSaved
                                ? 'border-[#78350F]/40 bg-[#78350F]/10 text-[#78350F] dark:text-[#FCD34D] dark:border-[#FCD34D]/30'
                                : 'border-[#D6CEBE] dark:border-[#3D3730] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                            <span>{isSaved ? 'محفوظ' : 'حفظ'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleComplete(chapter.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isDone
                                ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5] dark:border-[#166534] dark:bg-[#166534]'
                                : 'border-[#D6CEBE] dark:border-[#3D3730] text-[#57534E] dark:text-[#A8A29E] hover:border-[#14532D] hover:text-[#14532D] dark:hover:text-[#86EFAC]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isDone ? 'مكتمل' : 'تحديد كمقروء'}</span>
                          </button>
                        </div>
                      </div>

                      <h2 className="font-editorial text-3xl sm:text-[34px] font-bold leading-[1.3] text-[#1C1917] dark:text-[#F5F0E6]">
                        {chapter.title}
                      </h2>
                      <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
                        {chapter.subtitle}
                      </p>
                    </header>

                    <div className="space-y-8">
                      {chapter.subsections.map((sub) => (
                        <section key={sub.id} className="space-y-3">
                          <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#14532D] dark:text-[#86EFAC] pt-2">
                            {sub.title}
                          </h3>
                          <div className="space-y-3">
                            {sub.blocks.map((block, bIdx) => renderBlock(block, bIdx))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </article>
                );
              })
            )}

            {/* Concluding Methodological Trap Alert */}
            <aside className="rounded-lg border border-[#78350F]/35 dark:border-[#FCD34D]/30 bg-[#FEF9F2] dark:bg-[#231D16] p-5 sm:p-6 print-break-inside-avoid">
              <div className="flex items-center gap-2 text-[#78350F] dark:text-[#FCD34D] mb-2">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="font-editorial text-xl font-bold">{METHODOLOGICAL_TRAP.title}</h3>
              </div>
              <p className={`${fontClass} text-[#292524] dark:text-[#E7E5E4]`}>
                {METHODOLOGICAL_TRAP.content}
                {renderRefLinks(METHODOLOGICAL_TRAP.refs)}
              </p>
            </aside>
          </main>
        </div>
      </div>
    </div>
  );
}
