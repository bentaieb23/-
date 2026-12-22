import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quiz';
import {
  calculateQuizProgressStats,
  filterQuizQuestions,
  getAvailableSections,
  getQuestionSectionId,
  getSectionLabel,
  loadQuizProgress,
  QuestionProgressStatus,
  QuizProgressMap,
  QuizSectionFilter,
  QuizTypeFilter,
  saveQuizProgress,
  toggleQuestionStatus,
} from '../utils/quizProgress';

interface QuizViewProps {
  bestScore: number | null;
  onSaveScore: (score: number) => void;
}

export function QuizView({ bestScore, onSaveScore }: QuizViewProps) {
  const [sectionFilter, setSectionFilter] = useState<QuizSectionFilter>('all');
  const [typeFilter, setTypeFilter] = useState<QuizTypeFilter>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [progress, setProgress] = useState<QuizProgressMap>(() => loadQuizProgress());
  const [filtersVisible, setFiltersVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  const availableSections = useMemo(
    () => getAvailableSections(QUIZ_QUESTIONS),
    [],
  );

  const questionIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    QUIZ_QUESTIONS.forEach((q, idx) => map.set(q.id, idx + 1));
    return map;
  }, []);

  const questions = useMemo(
    () => filterQuizQuestions(QUIZ_QUESTIONS, progress, sectionFilter, typeFilter),
    [progress, sectionFilter, typeFilter],
  );

  const stats = useMemo(
    () => calculateQuizProgressStats(QUIZ_QUESTIONS, progress),
    [progress],
  );

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const isUnfiltered = sectionFilter === 'all' && typeFilter === 'all';

  useEffect(() => {
    saveQuizProgress(progress);
  }, [progress]);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY <= 72) {
        setFiltersVisible(true);
        lastScrollYRef.current = currentY;
        return;
      }

      if (Math.abs(delta) < 8) {
        return;
      }

      if (delta > 0) {
        setFiltersVisible(false);
      } else {
        setFiltersVisible(true);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleToggleStatus = (questionId: string, target: QuestionProgressStatus) => {
    setProgress((prev) => toggleQuestionStatus(prev, questionId, target));
  };

  const handleFinish = () => {
    setSubmitted(true);
    if (isUnfiltered) {
      const pct = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
      if (bestScore === null || pct > bestScore) {
        onSaveScore(pct);
      }
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const handleResetFilters = () => {
    setSectionFilter('all');
    setTypeFilter('all');
    setSubmitted(false);
    setFiltersVisible(true);
  };

  return (
    <div dir="rtl" className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10">
      {/* Compact Header */}
      <header className="pb-3.5 border-b border-[#E2DDD3] dark:border-[#2E2A24] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-editorial text-xl sm:text-2xl font-bold leading-tight text-[#1C1917] dark:text-[#F5F0E6]">
            الأسئلة النموذجية
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#78716C] dark:text-[#A8A29E] tabular-nums">
            <span>{QUIZ_QUESTIONS.length} سؤالاً مدقَّقًا</span>
            {bestScore !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#14532D] dark:text-[#86EFAC]">
                  أعلى نتيجة محفوظة: {bestScore}%
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#EBE6DF]/60 dark:hover:bg-[#292524] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>إعادة الاختبار</span>
        </button>
      </header>

      {/* Mastered Count & Progress Bar */}
      <section
        aria-label="تقدم إتقان الأسئلة"
        className="mt-3.5 pb-3 border-b border-[#E2DDD3]/70 dark:border-[#2E2A24]/70"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#1C1917] dark:text-[#EDE8DF] tabular-nums">
            الأسئلة المتقنة: {stats.masteredCount} من {stats.total}
          </span>
          <div className="flex items-center gap-2 tabular-nums">
            {stats.reviewCount > 0 && (
              <span className="text-[#92400E] dark:text-[#FCD34D]">
                أعدها لاحقاً: {stats.reviewCount}
              </span>
            )}
            <span className="font-semibold text-[#14532D] dark:text-[#86EFAC]">
              {stats.masteredPercent}%
            </span>
          </div>
        </div>
        <div
          role="progressbar"
          aria-label="نسبة الأسئلة المتقنة"
          aria-valuenow={stats.masteredPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1.5 h-2 w-full rounded-full bg-[#E2DDD3] dark:bg-[#2E2A24] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-[#14532D] dark:bg-[#4ADE80] transition-all duration-300 motion-reduce:transition-none"
            style={{ width: `${stats.masteredPercent}%` }}
          />
        </div>
      </section>

      {/* Sticky Collapsible Two-Dropdown Filter Bar */}
      <div
        data-testid="quiz-filter-bar"
        data-filters-visible={filtersVisible ? 'true' : 'false'}
        className={`no-print sticky top-16 z-30 py-2.5 bg-[#F7F4EE]/95 dark:bg-[#141311]/95 backdrop-blur-sm border-b border-[#E2DDD3] dark:border-[#2E2A24] transition-all duration-200 motion-reduce:transition-none focus-within:translate-y-0 focus-within:opacity-100 focus-within:pointer-events-auto ${
          filtersVisible
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="quiz-section-filter"
              className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]"
            >
              المقطع
            </label>
            <div className="relative">
              <select
                id="quiz-section-filter"
                value={sectionFilter}
                onChange={(e) => {
                  setSectionFilter(e.target.value);
                  setSubmitted(false);
                }}
                className="w-full appearance-none rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#EDE8DF] text-xs sm:text-sm py-2 ps-3 pe-9 text-start focus:outline-none focus:ring-2 focus:ring-[#14532D]/40 focus:border-[#14532D] cursor-pointer"
              >
                <option value="all">جميع المقاطع</option>
                {availableSections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[#78716C] dark:text-[#A8A29E] pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="quiz-type-filter"
              className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]"
            >
              النوع
            </label>
            <div className="relative">
              <select
                id="quiz-type-filter"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as QuizTypeFilter);
                  setSubmitted(false);
                }}
                className="w-full appearance-none rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#EDE8DF] text-xs sm:text-sm py-2 ps-3 pe-9 text-start focus:outline-none focus:ring-2 focus:ring-[#14532D]/40 focus:border-[#14532D] cursor-pointer"
              >
                <option value="all">الكل</option>
                <optgroup label="المستوى">
                  <option value="أساسي">أساسي</option>
                  <option value="متوسط">متوسط</option>
                  <option value="فخ امتحاني">فخ امتحاني</option>
                </optgroup>
                <optgroup label="حالة المراجعة">
                  <option value="review">أعده لاحقاً</option>
                  <option value="mastered">متقن</option>
                  <option value="unmarked">غير مصنّف</option>
                </optgroup>
              </select>
              <ChevronDown
                className="w-4 h-4 text-[#78716C] dark:text-[#A8A29E] pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A8A29E] tabular-nums">
          <span>
            المعروض: {questions.length} من {QUIZ_QUESTIONS.length} · أجبت عن {answeredCount} من {questions.length}
          </span>
          {!isUnfiltered && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[#14532D] dark:text-[#86EFAC] hover:underline font-medium cursor-pointer"
            >
              إلغاء التصفية
            </button>
          )}
        </div>
      </div>

      {/* Results Banner */}
      {submitted && questions.length > 0 && (
        <div className="mt-5 rounded-lg border border-[#14532D]/40 dark:border-[#86EFAC]/40 bg-[#FBF9F5] dark:bg-[#1A1815] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-1">نتيجة التقييم</div>
            <p className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F0E6] tabular-nums">
              {correctCount} إجابة صحيحة من أصل {questions.length} ({Math.round((correctCount / questions.length) * 100)}%)
            </p>
          </div>
          <p className="text-sm text-[#44403C] dark:text-[#D6D3D1] max-w-md">
            {correctCount === questions.length
              ? 'إتقان كامل لجميع النصوص والتصحيحات المنهجية.'
              : 'راجع التعليل القانوني أسفل كل سؤال غير صحيح لتثبيت السند التشريعي الدقيق.'}
          </p>
        </div>
      )}

      {/* Empty State */}
      {questions.length === 0 ? (
        <div className="mt-6 rounded-lg border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] px-5 py-10 text-center">
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
            لا توجد أسئلة مطابقة لخياري المقطع والنوع المحددين حالياً.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#14532D] text-[#FBF9F5] hover:bg-[#0F3F22] dark:bg-[#166534] dark:hover:bg-[#15803D] transition-colors cursor-pointer"
          >
            عرض جميع الأسئلة
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {questions.map((q) => {
            const originalNumber = questionIndexMap.get(q.id) ?? 0;
            const sectionLabel = getSectionLabel(getQuestionSectionId(q.id));
            const picked = answers[q.id];
            const hasPicked = picked !== undefined;
            const isCorrect = picked === q.correctIndex;
            const showFeedback = submitted || hasPicked;
            const status = progress[q.id];
            const isMastered = status === 'mastered';
            const isReview = status === 'review';

            const cardBorder = isMastered
              ? 'border-[#14532D]/45 dark:border-[#4ADE80]/40'
              : isReview
                ? 'border-[#B45309]/45 dark:border-[#FCD34D]/40'
                : 'border-[#D6CEBE] dark:border-[#3D3730]';

            return (
              <article
                key={q.id}
                data-question-id={q.id}
                data-progress-status={status ?? 'unmarked'}
                className={`rounded-lg border ${cardBorder} bg-[#FFFFFF] dark:bg-[#1C1A17] p-5 sm:p-6 transition-colors`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A8A29E] mb-2">
                  <span className="tabular-nums">
                    السؤال {originalNumber} · {sectionLabel} · {q.difficulty}
                  </span>
                  <span>{q.articleRef}</span>
                </div>

                <h2 className="font-editorial text-xl sm:text-2xl font-bold leading-snug text-[#1C1917] dark:text-[#F5F0E6] mb-4">
                  {q.question}
                </h2>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const chosen = picked === optIdx;
                    const rightOption = optIdx === q.correctIndex;

                    let style =
                      'border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FBF9F5] dark:bg-[#171512] text-[#292524] dark:text-[#E7E5E4] hover:border-[#14532D]/50';

                    if (showFeedback) {
                      if (rightOption) {
                        style =
                          'border-[#14532D] bg-[#14532D]/10 text-[#14532D] dark:border-[#86EFAC] dark:bg-[#86EFAC]/10 dark:text-[#BBF7D0] font-medium';
                      } else if (chosen && !rightOption) {
                        style =
                          'border-[#991B1B] bg-[#991B1B]/10 text-[#991B1B] dark:border-[#FCA5A5] dark:bg-[#FCA5A5]/10 dark:text-[#FECACA]';
                      }
                    } else if (chosen) {
                      style = 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelect(q.id, optIdx)}
                        disabled={submitted}
                        className={`w-full text-start px-4 py-3 text-sm leading-6 rounded-md border transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                      >
                        <span>{opt}</span>
                        {showFeedback && rightOption && (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
                        )}
                        {showFeedback && chosen && !rightOption && (
                          <XCircle className="w-4 h-4 shrink-0 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showFeedback && (
                  <div className="mt-4 pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24] text-sm leading-7 text-[#44403C] dark:text-[#D6D3D1]">
                    <strong
                      className={`font-semibold ${
                        isCorrect ? 'text-[#14532D] dark:text-[#86EFAC]' : 'text-[#78350F] dark:text-[#FCD34D]'
                      }`}
                    >
                      {isCorrect ? 'إجابة صحيحة — ' : 'التعليل القانوني — '}
                    </strong>
                    <span>{q.explanation}</span>
                  </div>
                )}

                {/* Per-question self-tracking actions */}
                <div className="mt-4 pt-3.5 border-t border-[#EBE6DF] dark:border-[#2E2A24] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={isMastered}
                    aria-label={`أتقنته - السؤال ${originalNumber}`}
                    onClick={() => handleToggleStatus(q.id, 'mastered')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      isMastered
                        ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5] dark:border-[#4ADE80]/50 dark:bg-[#166534] dark:text-[#ECFDF5]'
                        : 'border-[#D6CEBE] dark:border-[#3D3730] bg-[#FBF9F5] dark:bg-[#171512] text-[#44403C] dark:text-[#D6D3D1] hover:border-[#14532D] hover:text-[#14532D] dark:hover:border-[#86EFAC] dark:hover:text-[#86EFAC]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>أتقنته</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isReview}
                    aria-label={`أعده لاحقاً - السؤال ${originalNumber}`}
                    onClick={() => handleToggleStatus(q.id, 'review')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      isReview
                        ? 'border-[#78350F] bg-[#78350F] text-[#FEF3C7] dark:border-[#FCD34D]/50 dark:bg-[#92400E] dark:text-[#FEF3C7]'
                        : 'border-[#D6CEBE] dark:border-[#3D3730] bg-[#FBF9F5] dark:bg-[#171512] text-[#44403C] dark:text-[#D6D3D1] hover:border-[#78350F] hover:text-[#78350F] dark:hover:border-[#FCD34D] dark:hover:text-[#FCD34D]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>أعده لاحقاً</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!submitted && questions.length > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleFinish}
            className="px-6 py-2.5 text-sm font-medium rounded-md bg-[#14532D] text-[#FBF9F5] hover:bg-[#0F3F22] dark:bg-[#166534] dark:hover:bg-[#15803D] transition-colors cursor-pointer"
          >
            اعتماد النتيجة وحفظ أفضل علامة
          </button>
        </div>
      )}
    </div>
  );
}
