import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Scale } from 'lucide-react';

interface InteractiveToolsProps {
  onOpenArticle: (key: string) => void;
}

type ConditionOption = 'none' | 'insanity' | 'prodigality' | 'dual_disability' | 'penal_interdiction';

export function CapacitySimulator({ onOpenArticle }: InteractiveToolsProps) {
  const [age, setAge] = useState(17);
  const [emancipated, setEmancipated] = useState(false);
  const [condition, setCondition] = useState<ConditionOption>('none');
  const [interdicted, setInterdicted] = useState(true);

  const isMinor = age >= 13 && age < 19;
  const isChild = age < 13;

  const getAnalysis = () => {
    if (condition === 'insanity') {
      return {
        status: 'عديم الأهلية (مجنون / معتوه)',
        basis: ['42', '85 ق.أ', '101-108 ق.أ'],
        tone: 'danger' as const,
        summary: interdicted
          ? 'بعد صدور حكم الحجر: جميع تصرفاته باطلة بطلانًا مطلقًا لانعدام التمييز وفق المادة 42 ق.م (مع ملاحظة صياغة م 85 أسرة التي وصفتها بغير النافذة).'
          : 'قبل صدور حكم الحجر: لا تبطل تصرفاته إلا إذا كانت أسباب الحجر ظاهرة وفاشية وقت صدورها (المادة 107 ق.أ).',
        acts: [
          { type: 'النافعة نفعًا محضًا', verdict: 'باطلة مطلقًا (بعد الحجر)', ok: false },
          { type: 'الضارة ضررًا محضًا', verdict: 'باطلة مطلقًا (بعد الحجر)', ok: false },
          { type: 'الدائرة بين النفع والضرر', verdict: 'باطلة مطلقًا (بعد الحجر)', ok: false },
        ],
      };
    }

    if (condition === 'penal_interdiction') {
      return {
        status: 'مانع قانوني (الحجر القانوني)',
        basis: ['9 ق.ع'],
        tone: 'warning' as const,
        summary:
          'عقوبة تكميلية وجوبية عند الحكم بعقوبة جنائية سالبة للحرية: يظل الشخص كامل الإدراك والعقل، لكنه يُمنع من مباشرة حقوقه المالية بنفسه أثناء تنفيذ العقوبة الأصلية وتُدار أمواله عبر قيم.',
        acts: [
          { type: 'التصرف المالي الشخصي المباشر', verdict: 'ممنوع أثناء العقوبة', ok: false },
          { type: 'إدارة الأموال عبر القيم', verdict: 'صحيحة وفق قواعد الحجر', ok: true },
          { type: 'الإدراك والأهلية العقلية', verdict: 'كاملة وغير منقوصة', ok: true },
        ],
      };
    }

    if (condition === 'dual_disability') {
      return {
        status: 'مانع طبيعي / مادي (المساعدة القضائية)',
        basis: ['80'],
        tone: 'warning' as const,
        summary:
          'اجتماع عاهتين من ثلاث مع تعذر التعبير عن الإرادة: لا يُحجر عليه، بل تعيّن له المحكمة مساعدًا قضائيًا يعاونه. كل تصرف يصدره منفردًا بعد تسجيل قرار المساعدة يكون قابلاً للإبطال.',
        acts: [
          { type: 'التصرف المنفرد بعد تسجيل القرار', verdict: 'قابل للإبطال (م 80 ق.م)', ok: false },
          { type: 'التصرف بمعاونة المساعد القضائي', verdict: 'صحيح ونافذ', ok: true },
          { type: 'الوضع العقلي', verdict: 'كامل الإدراك (لا حجر)', ok: true },
        ],
      };
    }

    if (isChild) {
      return {
        status: 'صبي غير مميز (عديم الأهلية)',
        basis: ['42', '44'],
        tone: 'danger' as const,
        summary: 'دون سن 13 سنة: جميع تصرفاته المالية باطلة بطلانًا مطلقًا ولا تلحقها الإجازة، وينوب عنه وليه أو وصيه.',
        acts: [
          { type: 'النافعة نفعًا محضًا', verdict: 'باطلة بطلانًا مطلقًا', ok: false },
          { type: 'الضارة ضررًا محضًا', verdict: 'باطلة بطلانًا مطلقًا', ok: false },
          { type: 'الدائرة بين النفع والضرر', verdict: 'باطلة بطلانًا مطلقًا', ok: false },
        ],
      };
    }

    if (condition === 'prodigality') {
      return {
        status: 'ناقص الأهلية (السفيه / ذو الغفلة)',
        basis: ['43', '101-108 ق.أ'],
        tone: 'warning' as const,
        summary: interdicted
          ? 'يُلحق السفيه وذو الغفلة بالصبي المميز بعد الحكم بالحجر وشهره؛ تظل تصرفاته النافعة صحيحة والضارة باطلة والدائرة موقوفة/قابلة للإبطال.'
          : 'قبل صدور حكم الحجر: لا تبطل التصرفات إلا إذا كانت أسباب الحجر ظاهرة وفاشية وقت صدورها (المادة 107 ق.أ).',
        acts: [
          { type: 'النافعة نفعًا محضًا', verdict: 'صحيحة ونافذة', ok: true },
          { type: 'الضارة ضررًا محضًا', verdict: 'باطلة بطلانًا مطلقًا', ok: false },
          { type: 'الدائرة بين النفع والضرر', verdict: 'موقوفة / قابلة للإبطال', ok: false },
        ],
      };
    }

    if (isMinor) {
      return {
        status: emancipated ? 'صبي مميز مرشّد جزئيًا' : 'صبي مميز (ناقص الأهلية)',
        basis: ['43', '83 ق.أ', '84 ق.أ', '99', '101', '103'],
        tone: 'warning' as const,
        summary: emancipated
          ? 'في حال حصوله على إذن القاضي بالترشيد الجزئي (م 84 ق.أ)، تصح تصرفاته في حدود الإذن الممنوح له (كالتجارة مثلاً)، ويبقى خاضعًا لنقص الأهلية خارج تلك الحدود.'
          : 'من 13 إلى أقل من 19 سنة: تصرفاته الدائرة موقوفة على إجازة الولي (م 83 ق.أ) وقابلة للإبطال لمصلحته (م 99 و101 ق.م). وعند الإبطال لا يرد إلا ما عاد عليه من منفعة (م 103/2 ق.م).',
        acts: [
          { type: 'النافعة نفعًا محضًا (كقبول هبة غير مشروطة)', verdict: 'صحيحة ونافذة', ok: true },
          { type: 'الضارة ضررًا محضًا (كالتبرع)', verdict: 'باطلة بطلانًا مطلقًا', ok: false },
          {
            type: 'الدائرة بين النفع والضرر',
            verdict: emancipated ? 'صحيحة في حدود الترشيد' : 'موقوفة / قابلة للإبطال',
            ok: emancipated,
          },
        ],
      };
    }

    return {
      status: 'بالغ راشد (كامل الأهلية)',
      basis: ['40'],
      tone: 'success' as const,
      summary: 'أتم 19 سنة كاملة متمتعًا بقواه العقلية ودون عارض أو مانع قانوني: جميع تصرفاته المالية صحيحة ونافذة.',
      acts: [
        { type: 'النافعة نفعًا محضًا', verdict: 'صحيحة ونافذة', ok: true },
        { type: 'الضارة ضررًا محضًا', verdict: 'صحيحة ونافذة', ok: true },
        { type: 'الدائرة بين النفع والضرر', verdict: 'صحيحة ونافذة', ok: true },
      ],
    };
  };

  const result = getAnalysis();

  return (
    <div className="my-6 rounded-lg border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1E1C18] p-5 sm:p-6 print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EBE6DF] dark:border-[#2E2A24]">
        <div className="flex items-center gap-2 text-[#14532D] dark:text-[#86EFAC]">
          <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h4 className="font-editorial text-lg font-bold">محاكي فحص الأهلية القانونية</h4>
        </div>
        <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">أداة تفاعلية · التشريع الجزائري</span>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="age-slider" className="text-sm font-medium text-[#1C1917] dark:text-[#EDE8DF]">
                العمر
              </label>
              <span className="text-sm font-semibold tabular-nums text-[#14532D] dark:text-[#86EFAC]">
                {age} سنة
              </span>
            </div>
            <input
              id="age-slider"
              type="range"
              min={5}
              max={30}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full accent-[#14532D] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#78716C] dark:text-[#A8A29E] mt-1 tabular-nums">
              <span>5</span>
              <span>13 (التمييز)</span>
              <span>19 (الرشد)</span>
              <span>30</span>
            </div>
          </div>

          <div>
            <label htmlFor="condition-select" className="block text-sm font-medium text-[#1C1917] dark:text-[#EDE8DF] mb-2">
              الحالة / العارض أو المانع
            </label>
            <select
              id="condition-select"
              value={condition}
              onChange={(e) => setCondition(e.target.value as ConditionOption)}
              className="w-full rounded-md border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FBF9F5] dark:bg-[#171512] px-3 py-2 text-sm text-[#1C1917] dark:text-[#EDE8DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
            >
              <option value="none">لا يوجد عارض أو مانع</option>
              <option value="insanity">عارض: الجنون أو العته (م 42 ق.م)</option>
              <option value="prodigality">عارض: السفه أو الغفلة (م 43 ق.م)</option>
              <option value="dual_disability">مانع طبيعي: العاهتان المزدوجة (م 80 ق.م)</option>
              <option value="penal_interdiction">مانع قانوني: الحجر القانوني الجنائي (م 9 ق.ع)</option>
            </select>
          </div>

          {isMinor && condition === 'none' && (
            <label className="flex items-center gap-2.5 text-sm text-[#1C1917] dark:text-[#EDE8DF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={emancipated}
                onChange={(e) => setEmancipated(e.target.checked)}
                className="w-4 h-4 accent-[#14532D] rounded"
              />
              <span>إذن القاضي بالترشيد الجزئي (المادة 84 ق.أ)</span>
            </label>
          )}

          {(condition === 'insanity' || condition === 'prodigality') && (
            <label className="flex items-center gap-2.5 text-sm text-[#1C1917] dark:text-[#EDE8DF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={interdicted}
                onChange={(e) => setInterdicted(e.target.checked)}
                className="w-4 h-4 accent-[#14532D] rounded"
              />
              <span>التصرف بعد صدور حكم الحجر القضائي وشهره (م 107 ق.أ)</span>
            </label>
          )}
        </div>

        {/* Live Analysis Output */}
        <div className="lg:col-span-7 bg-[#F7F4EE] dark:bg-[#171512] rounded-md p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              {result.tone === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-[#14532D] dark:text-[#86EFAC] shrink-0" aria-hidden="true" />
              )}
              {result.tone === 'warning' && (
                <Info className="w-4 h-4 text-[#78350F] dark:text-[#FCD34D] shrink-0" aria-hidden="true" />
              )}
              {result.tone === 'danger' && (
                <AlertTriangle className="w-4 h-4 text-[#991B1B] dark:text-[#FCA5A5] shrink-0" aria-hidden="true" />
              )}
              <span className="font-semibold text-base text-[#1C1917] dark:text-[#EDE8DF]">{result.status}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {result.basis.map((ref) => (
                <button
                  key={ref}
                  type="button"
                  onClick={() => onOpenArticle(ref)}
                  className="text-xs font-medium underline underline-offset-4 decoration-[#14532D]/40 dark:decoration-[#86EFAC]/40 text-[#14532D] dark:text-[#86EFAC] hover:decoration-[#14532D] cursor-pointer whitespace-nowrap"
                >
                  م {ref}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm leading-7 text-[#44403C] dark:text-[#D6D3D1] mb-4">{result.summary}</p>

          <div className="divide-y divide-[#E2DDD3] dark:divide-[#2E2A24] border-t border-[#E2DDD3] dark:border-[#2E2A24]">
            {result.acts.map((act) => (
              <div key={act.type} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-[#44403C] dark:text-[#D6D3D1]">{act.type}</span>
                <span
                  className={`font-semibold ${
                    act.ok
                      ? 'text-[#14532D] dark:text-[#86EFAC]'
                      : 'text-[#78350F] dark:text-[#FCD34D]'
                  }`}
                >
                  {act.ok ? '✓ ' : '△ '}
                  {act.verdict}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

type DissolutionType = 'absolute' | 'relative' | 'rescission' | 'ipso_jure';

const DISSOLUTION_DATA: Record<
  DissolutionType,
  {
    label: string;
    title: string;
    article: string;
    timing: string;
    cause: string;
    who: string;
    limitation: string;
    ratification: string;
    effect: string;
  }
> = {
  absolute: {
    label: 'بطلان مطلق',
    title: 'البطلان المطلق (Nullité absolue)',
    article: '102',
    timing: 'خلل في تكوين العقد وقت إبرامه',
    cause: 'تخلف ركن (تراضٍ، محل، سبب، شكلية انعقاد) أو عدم مشروعية المحل أو السبب.',
    who: 'لكل ذي مصلحة، وللمحكمة أن تقضي به من تلقاء نفسها.',
    limitation: '15 سنة للدعوى، ولا يسقط الدفع بالبطلان بالتقادم أبدًا متى بقي العقد غير منفذ.',
    ratification: 'لا تلحقه الإجازة إطلاقًا.',
    effect: 'زوال العقد بأثر رجعي وإعادة المتعاقدين إلى الحالة السابقة (مع استثناء العقود الزمنية ومتسبب عدم المشروعية م 103/3).',
  },
  relative: {
    label: 'بطلان نسبي',
    title: 'البطلان النسبي / القابلية للإبطال',
    article: '99',
    timing: 'خلل في صحة التراضي وقت إبرامه',
    cause: 'عيب من عيوب الرضا (غلط، تدليس، إكراه، استغلال) أو نقص الأهلية.',
    who: 'يقتصر على من تقرر الإبطال لمصلحته فقط دون الطرف الآخر ودون القاضي.',
    limitation: '5 سنوات من الزوال/الكشف (حد أقصى 10 سنوات)، وسنة واحدة فقط من تاريخ العقد في الاستغلال (م 90/2).',
    ratification: 'تزيله الإجازة الصريحة أو الضمنية وتستند لتاريخ العقد (م 100).',
    effect: 'زوال العقد بأثر رجعي؛ ولا يرد ناقص الأهلية إلا ما عاد عليه من منفعة (م 103/2).',
  },
  rescission: {
    label: 'الفسخ',
    title: 'الفسخ القضائي أو الاتفاقي',
    article: '119',
    timing: 'بعد إبرام عقد نشأ صحيحًا (أثناء التنفيذ)',
    cause: 'إخلال أحد الطرفين بتنفيذ التزامه في العقود الملزمة للجانبين.',
    who: 'الدائن بعد إعذار المدين (قضائي م 119) أو إعمالاً للشرط الصريح (اتفاقي م 120).',
    limitation: 'يخضع لتقادم الحق في الفسخ وفق القواعد العامة.',
    ratification: 'يمكن التنازل عن طلبه والمطالبة بالتنفيذ العيني.',
    effect: 'حل العقد بأثر رجعي في الفورية؛ ولا يسري بأثر رجعي على الماضي المستوفى في العقود الزمنية.',
  },
  ipso_jure: {
    label: 'الانفساخ',
    title: 'الانفساخ بحكم القانون',
    article: '121',
    timing: 'بعد إبرام عقد نشأ صحيحًا (قبل التنفيذ)',
    cause: 'استحالة تنفيذ الالتزام بسبب أجنبي لا يد للمدين فيه (قوة قاهرة).',
    who: 'يقع بحكم القانون تلقائيًا دون حاجة لحكم منشئ.',
    limitation: 'يتقرر متى ثبتت الاستحالة المطلقة بالسبب الأجنبي.',
    ratification: 'لا محل للإجازة لاستحالة التنفيذ المطلقة.',
    effect: 'انقضاء الالتزام وتحمل المدين تبعة الهلاك في الملزمة للجانبين (والبائع قبل التسليم م 369 ما لم يُعذر المشتري).',
  },
};

export function NullityComparator({ onOpenArticle }: InteractiveToolsProps) {
  const [selected, setSelected] = useState<DissolutionType>('absolute');
  const item = DISSOLUTION_DATA[selected];

  return (
    <div className="my-6 rounded-lg border border-[#D6CEBE] dark:border-[#3D3730] bg-[#FFFFFF] dark:bg-[#1E1C18] p-5 sm:p-6 print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EBE6DF] dark:border-[#2E2A24]">
        <h4 className="font-editorial text-lg font-bold text-[#14532D] dark:text-[#86EFAC]">
          التمييز التفاعلي بين جزاءات العقد
        </h4>
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F7F4EE] dark:bg-[#171512] rounded-md"
          role="tablist"
          aria-label="أنواع جزاءات العقد"
        >
          {(Object.keys(DISSOLUTION_DATA) as DissolutionType[]).map((key) => {
            const active = selected === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#14532D] text-[#FBF9F5] dark:bg-[#166534]'
                    : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EDE8DF]'
                }`}
              >
                {DISSOLUTION_DATA[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h5 className="font-editorial text-xl font-bold text-[#1C1917] dark:text-[#EDE8DF]">{item.title}</h5>
          <button
            type="button"
            onClick={() => onOpenArticle(item.article)}
            className="text-xs font-medium underline underline-offset-4 text-[#14532D] dark:text-[#86EFAC] cursor-pointer whitespace-nowrap"
          >
            السند الأساسي: المادة {item.article} ق.م
          </button>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          <div className="pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">وقت قيام السبب</dt>
            <dd className="text-sm leading-7 text-[#1C1917] dark:text-[#EDE8DF]">{item.timing}</dd>
          </div>
          <div className="pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">السبب المنشئ</dt>
            <dd className="text-sm leading-7 text-[#1C1917] dark:text-[#EDE8DF]">{item.cause}</dd>
          </div>
          <div className="pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">صاحب الحق في التمسك</dt>
            <dd className="text-sm leading-7 text-[#1C1917] dark:text-[#EDE8DF]">{item.who}</dd>
          </div>
          <div className="pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">التقادم والدفع</dt>
            <dd className="text-sm leading-7 text-[#1C1917] dark:text-[#EDE8DF] tabular-nums">{item.limitation}</dd>
          </div>
          <div className="pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">الإجازة والتصحيح</dt>
            <dd className="text-sm leading-7 text-[#1C1917] dark:text-[#EDE8DF]">{item.ratification}</dd>
          </div>
          <div className="pt-3 border-t border-[#EBE6DF] dark:border-[#2E2A24]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-1">الأثر القانوني</dt>
            <dd className="text-sm leading-7 text-[#1C1917] dark:text-[#EDE8DF]">{item.effect}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
