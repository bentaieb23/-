import { QuizQuestion } from '../types/legal';

export type QuestionProgressStatus = 'mastered' | 'review';
export type QuizProgressMap = Record<string, QuestionProgressStatus>;

export type QuizSectionFilter = 'all' | string;
export type QuizTypeFilter =
  | 'all'
  | 'أساسي'
  | 'متوسط'
  | 'فخ امتحاني'
  | 'review'
  | 'mastered'
  | 'unmarked';

export interface QuizSectionOption {
  id: string;
  label: string;
}

export const QUIZ_PROGRESS_STORAGE_KEY = 'hassan_madani_quiz_progress_v1';

/**
 * Canonical monograph sections corresponding to the existing quiz questions.
 * Keeps src/data/quiz.ts content untouched while enabling filtering by section.
 */
export const QUIZ_SECTIONS: QuizSectionOption[] = [
  { id: 'ch-1', label: 'مدخل نظرية الالتزام' },
  { id: 'ch-2', label: 'العقد وتقسيماته' },
  { id: 'ch-3', label: 'التراضي وعيوب الرضا' },
  { id: 'ch-4', label: 'الأهلية القانونية' },
  { id: 'ch-5', label: 'العوارض والموانع والحجر' },
  { id: 'ch-7', label: 'المحل والسبب والبطلان' },
];

export const QUESTION_SECTION_MAP: Record<string, string> = {
  'q-1': 'ch-1',
  'q-2': 'ch-2',
  'q-3': 'ch-4',
  'q-4': 'ch-3',
  'q-5': 'ch-3',
  'q-6': 'ch-2',
  'q-7': 'ch-2',
  'q-8': 'ch-3',
  'q-9': 'ch-7',
  'q-10': 'ch-7',
  'q-11': 'ch-5',
  'q-12': 'ch-3',
};

export function getQuestionSectionId(questionId: string): string {
  return QUESTION_SECTION_MAP[questionId] ?? 'other';
}

export function getSectionLabel(sectionId: string): string {
  return QUIZ_SECTIONS.find((s) => s.id === sectionId)?.label ?? 'عام';
}

export function getAvailableSections(questions: QuizQuestion[]): QuizSectionOption[] {
  const presentIds = new Set(questions.map((q) => getQuestionSectionId(q.id)));
  return QUIZ_SECTIONS.filter((section) => presentIds.has(section.id));
}

export function toggleQuestionStatus(
  progress: QuizProgressMap,
  questionId: string,
  targetStatus: QuestionProgressStatus,
): QuizProgressMap {
  const next: QuizProgressMap = { ...progress };
  if (next[questionId] === targetStatus) {
    delete next[questionId];
  } else {
    next[questionId] = targetStatus;
  }
  return next;
}

export function filterQuizQuestions(
  questions: QuizQuestion[],
  progress: QuizProgressMap,
  sectionFilter: QuizSectionFilter,
  typeFilter: QuizTypeFilter,
): QuizQuestion[] {
  return questions.filter((q) => {
    if (sectionFilter !== 'all' && getQuestionSectionId(q.id) !== sectionFilter) {
      return false;
    }

    if (typeFilter === 'all') {
      return true;
    }

    if (typeFilter === 'review') {
      return progress[q.id] === 'review';
    }

    if (typeFilter === 'mastered') {
      return progress[q.id] === 'mastered';
    }

    if (typeFilter === 'unmarked') {
      return progress[q.id] === undefined;
    }

    return q.difficulty === typeFilter;
  });
}

export interface QuizProgressStats {
  total: number;
  masteredCount: number;
  reviewCount: number;
  masteredPercent: number;
}

export function calculateQuizProgressStats(
  questions: QuizQuestion[],
  progress: QuizProgressMap,
): QuizProgressStats {
  const total = questions.length;
  let masteredCount = 0;
  let reviewCount = 0;

  for (const q of questions) {
    const status = progress[q.id];
    if (status === 'mastered') masteredCount += 1;
    else if (status === 'review') reviewCount += 1;
  }

  const masteredPercent = total === 0 ? 0 : Math.round((masteredCount / total) * 100);

  return {
    total,
    masteredCount,
    reviewCount,
    masteredPercent,
  };
}

export function parseQuizProgress(raw: string | null): QuizProgressMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const sanitized: QuizProgressMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === 'mastered' || value === 'review') {
        sanitized[key] = value;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function loadQuizProgress(): QuizProgressMap {
  try {
    return parseQuizProgress(window.localStorage.getItem(QUIZ_PROGRESS_STORAGE_KEY));
  } catch {
    return {};
  }
}

export function saveQuizProgress(progress: QuizProgressMap): void {
  try {
    window.localStorage.setItem(QUIZ_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}
