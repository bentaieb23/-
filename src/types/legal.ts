export type AppSection = 'monograph' | 'cases' | 'articles' | 'glossary' | 'quiz';

export type CodeSource = 'civil' | 'family' | 'penal';

export interface ArticleEntry {
  id: string;
  range: string;
  code: CodeSource;
  codeLabel: string;
  summary: string;
  chapterIds: string[];
  correctedNote?: string;
}

export interface AuditItem {
  id: string;
  title: string;
  category: 'deleted' | 'corrected';
  description: string;
  articleRefs: string[];
}

export interface TextBullet {
  label?: string;
  text: string;
  refs?: string[];
  subItems?: { label?: string; text: string; refs?: string[] }[];
}

export interface ComparisonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ChapterBlock {
  type: 'paragraph' | 'bullets' | 'numbered' | 'table' | 'quote' | 'callout' | 'capacity-tool' | 'nullity-tool';
  heading?: string;
  text?: string;
  items?: TextBullet[];
  table?: ComparisonTable;
  refs?: string[];
  tone?: 'info' | 'warning';
}

export interface ChapterSubsection {
  id: string;
  title: string;
  blocks: ChapterBlock[];
}

export interface MonographChapter {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  articleRange: string;
  subsections: ChapterSubsection[];
}

export interface CaseStep {
  key: 'facts' | 'issue' | 'qualification' | 'rules' | 'application' | 'conclusion';
  number: number;
  label: string;
  content: string;
  subSections?: { title: string; text: string }[];
  hint: string;
  refs?: string[];
}

export interface PracticalCase {
  id: string;
  number: string;
  title: string;
  topic: string;
  articleRefs: string[];
  steps: CaseStep[];
}

export interface GlossaryTerm {
  id: string;
  arabic: string;
  french: string;
  definition: string;
  relatedArticles: string[];
  chapterId: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  articleRef: string;
  difficulty: 'أساسي' | 'متوسط' | 'فخ امتحاني';
}
