import { useState } from 'react';
import { Eye, EyeOff, Lightbulb, RotateCcw } from 'lucide-react';
import { PRACTICAL_CASES } from '../data/cases';

interface CasesViewProps {
  onOpenArticle: (key: string) => void;
}

export function CasesView({ onOpenArticle }: CasesViewProps) {
  const [selectedCaseId, setSelectedCaseId] = useState(PRACTICAL_CASES[0].id);
  const [mode, setMode] = useState<'read' | 'practice'>('read');
  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [studentNotes, setStudentNotes] = useState<Record<string, string>>({});

  const activeCase = PRACTICAL_CASES.find((c) => c.id === selectedCaseId) ?? PRACTICAL_CASES[0];

  const isStepRevealed = (stepKey: string) => {
    if (mode === 'read') return true;
    return Boolean(revealedSteps[`${activeCase.id}-${stepKey}`]);
  };

  const toggleReveal = (stepKey: string) => {
    const id = `${activeCase.id}-${stepKey}`;
    setRevealedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleHint = (stepKey: string) => {
    const id = `${activeCase.id}-${stepKey}`;
    setShownHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const revealAllForCase = () => {
    const next: Record<string, boolean> = { ...revealedSteps };
    activeCase.steps.forEach((st) => {
      next[`${activeCase.id}-${st.key}`] = true;
    });
    setRevealedSteps(next);
  };

  const resetCasePractice = () => {
    const next: Record<string, boolean> = { ...revealedSteps };
    activeCase.steps.forEach((st) => {
      delete next[`${activeCase.id}-${st.key}`];
    });
    setRevealedSteps(next);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="pb-6 border-b border-[#E2DDD3] dark:border-[#2E2A24] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-2">
            <span>التطبيقات العملية</span>
            <span aria-hidden="true"> · </span>
            <span>المنهجية السداسية الصارمة</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] dark:text-[#F5F0E6]">
            القضايا العملية المحلولة
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
            ثلاث قضايا نموذجية محلولة وفق المنهجية السداسية: الوقائع، الإشكالية، التكييف، القواعد، التطبيق، والنتيجة.
          </p>
        </div>

        {/* Mode toggle */}
        <div
          className="no-print inline-flex items-center gap-1 p-1 rounded-md bg-[#EBE6DF]/80 dark:bg-[#24211D] shrink-0 self-start md:self-auto"
          role="tablist"
          aria-label="وضع دراسة القضايا"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'read'}
            onClick={() => setMode('read')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'read'
                ? 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#14532D] dark:text-[#86EFAC] shadow-xs'
                : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
            }`}
          >
            وضع القراءة الكاملة
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'practice'}
            onClick={() => setMode('practice')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'practice'
                ? 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#14532D] dark:text-[#86EFAC] shadow-xs'
                : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
            }`}
          >
            وضع التدريب التفاعلي
          </button>
        </div>
      </header>

      {/* Case Selector Tabs */}
      <div className="no-print mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        {PRACTICAL_CASES.map((item) => {
          const active = item.id === activeCase.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedCaseId(item.id)}
              className={`text-right p-4 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'border-[#14532D] bg-[#FFFFFF] dark:bg-[#1C1A17] dark:border-[#86EFAC]'
                  : 'border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FBF9F5] dark:bg-[#171512] hover:bg-[#FFFFFF] dark:hover:bg-[#1C1A17]'
              }`}
            >
              <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-1">{item.number}</div>
              <div
                className={`font-editorial text-lg font-bold leading-snug ${
                  active ? 'text-[#14532D] dark:text-[#86EFAC]' : 'text-[#1C1917] dark:text-[#F5F0E6]'
                }`}
              >
                {item.title}
              </div>
              <div className="mt-1.5 text-xs text-[#78716C] dark:text-[#A8A29E]">{item.topic}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Case Content */}
      <article className="mt-8 rounded-lg border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1C1A17] p-6 sm:p-8">
        <div className="pb-5 border-b border-[#EBE6DF] dark:border-[#2E2A24] flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs text-[#78716C] dark:text-[#A8A29E] mb-1">{activeCase.number}</div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F5F0E6]">
              {activeCase.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="text-[#78716C] dark:text-[#A8A29E]">المواد ذات الصلة:</span>
              {activeCase.articleRefs.map((ref) => (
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
          </div>

          {mode === 'practice' && (
            <div className="no-print flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={revealAllForCase}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] text-[#1C1917] dark:text-[#EDE8DF] hover:bg-[#F7F4EE] dark:hover:bg-[#292524] cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إظهار الحل كاملاً</span>
              </button>
              <button
                type="button"
                onClick={resetCasePractice}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3D3730] text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F7F4EE] dark:hover:bg-[#292524] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إخفاء وإعادة</span>
              </button>
            </div>
          )}
        </div>

        {/* 6 Steps */}
        <ol className="mt-6 divide-y divide-[#EBE6DF] dark:divide-[#2E2A24]">
          {activeCase.steps.map((step) => {
            const revealed = step.key === 'facts' || isStepRevealed(step.key);
            const hintOpen = Boolean(shownHints[`${activeCase.id}-${step.key}`]);
            const noteKey = `${activeCase.id}-${step.key}`;

            return (
              <li key={step.key} className="py-5 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono-ref text-xs font-medium text-[#14532D] dark:text-[#86EFAC]">
                      0{step.number}
                    </span>
                    <h3 className="font-editorial text-xl font-bold text-[#1C1917] dark:text-[#F5F0E6]">
                      {step.label}
                    </h3>
                  </div>

                  {mode === 'practice' && step.key !== 'facts' && (
                    <div className="no-print flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleHint(step.key)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border border-[#D6CEBE] dark:border-[#3D3730] text-[#78350F] dark:text-[#FCD34D] hover:bg-[#FEF9F2] dark:hover:bg-[#231D16] cursor-pointer whitespace-nowrap"
                      >
                        <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{hintOpen ? 'إخفاء التلميح' : 'تلميح منهجي'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReveal(step.key)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-md bg-[#14532D] text-[#FBF9F5] hover:bg-[#0F3F22] dark:bg-[#166534] cursor-pointer whitespace-nowrap"
                      >
                        {revealed ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{revealed ? 'إخفاء الإجابة' : 'كشف الإجابة النموذجية'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {mode === 'practice' && step.key !== 'facts' && (
                  <div className="no-print mb-3 space-y-2">
                    {hintOpen && (
                      <p className="text-xs leading-6 text-[#78350F] dark:text-[#FCD34D] bg-[#FEF9F2] dark:bg-[#231D16] border border-[#78350F]/25 dark:border-[#FCD34D]/25 rounded-md px-3.5 py-2">
                        {step.hint}
                      </p>
                    )}
                    <textarea
                      rows={2}
                      value={studentNotes[noteKey] || ''}
                      onChange={(e) => setStudentNotes((prev) => ({ ...prev, [noteKey]: e.target.value }))}
                      placeholder="اكتب مسودتك لهذه الخطوة قبل كشف الإجابة النموذجية..."
                      aria-label={`مسودة ${step.label}`}
                      className="w-full rounded-md border border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FBF9F5] dark:bg-[#171512] px-3.5 py-2 text-sm text-[#1C1917] dark:text-[#EDE8DF] placeholder:text-[#78716C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                    />
                  </div>
                )}

                {revealed ? (
                  <div className="space-y-3">
                    {step.content && (
                      <p className="text-[15.5px] leading-8 text-[#292524] dark:text-[#E7E5E4]">
                        {step.content}
                      </p>
                    )}
                    {step.subSections && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        {step.subSections.map((sub) => (
                          <div
                            key={sub.title}
                            className="rounded-md bg-[#F7F4EE] dark:bg-[#171512] border border-[#EBE6DF] dark:border-[#2E2A24] p-4"
                          >
                            <h4 className="text-sm font-semibold text-[#14532D] dark:text-[#86EFAC] mb-1.5">
                              {sub.title}
                            </h4>
                            <p className="text-sm leading-7 text-[#292524] dark:text-[#E7E5E4]">{sub.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {step.refs && step.refs.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs pt-1">
                        <span className="text-[#78716C] dark:text-[#A8A29E]">إحالات نصية:</span>
                        {step.refs.map((ref) => (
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
                    )}
                  </div>
                ) : (
                  <p className="text-sm italic text-[#78716C] dark:text-[#A8A29E]">
                    الإجابة النموذجية مخفية للتدريب الذاتي. استخدم زر «كشف الإجابة النموذجية» لمقارنة إجابتك.
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </article>
    </div>
  );
}
