import { useEffect, useState } from 'react';
import { ArticleDrawer } from './components/ArticleDrawer';
import { ArticlesView } from './components/ArticlesView';
import { CasesView } from './components/CasesView';
import { GlossaryView } from './components/GlossaryView';
import { MonographView } from './components/MonographView';
import { QuizView } from './components/QuizView';
import { TopBar } from './components/TopBar';
import { AppSection } from './types/legal';

const STORAGE_KEYS = {
  completed: 'hassan_madani_completed_v1',
  bookmarks: 'hassan_madani_bookmarks_v1',
  dark: 'hassan_madani_dark_v1',
  fontSize: 'hassan_madani_font_v1',
  bestScore: 'hassan_madani_best_score_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('monograph');
  const [drawerArticle, setDrawerArticle] = useState<string | null>(null);

  const [completedChapters, setCompletedChapters] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.completed, []),
  );
  const [bookmarkedChapters, setBookmarkedChapters] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.bookmarks, []),
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readJson<boolean>(STORAGE_KEYS.dark, false),
  );
  const [fontSize, setFontSize] = useState<'base' | 'lg' | 'xl'>(() =>
    readJson<'base' | 'lg' | 'xl'>(STORAGE_KEYS.fontSize, 'base'),
  );
  const [bestScore, setBestScore] = useState<number | null>(() =>
    readJson<number | null>(STORAGE_KEYS.bestScore, null),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.dark, JSON.stringify(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedChapters));
    } catch {
      // ignore
    }
  }, [completedChapters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedChapters));
    } catch {
      // ignore
    }
  }, [bookmarkedChapters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.fontSize, JSON.stringify(fontSize));
    } catch {
      // ignore
    }
  }, [fontSize]);

  useEffect(() => {
    if (bestScore === null) return;
    try {
      localStorage.setItem(STORAGE_KEYS.bestScore, JSON.stringify(bestScore));
    } catch {
      // ignore
    }
  }, [bestScore]);

  const toggleComplete = (id: string) => {
    setCompletedChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const jumpToChapter = (chapterId: string) => {
    setActiveSection('monograph');
    setTimeout(() => {
      const el = document.getElementById(chapterId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1C1917] dark:bg-[#141311] dark:text-[#EDE8DF] transition-colors">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onPrint={handlePrint}
      />

      <div className="flex-1">
        {activeSection === 'monograph' && (
          <MonographView
            completedChapters={completedChapters}
            bookmarkedChapters={bookmarkedChapters}
            onToggleComplete={toggleComplete}
            onToggleBookmark={toggleBookmark}
            onOpenArticle={setDrawerArticle}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            fontSize={fontSize}
            onChangeFontSize={setFontSize}
            onJumpToCases={() => {
              setActiveSection('cases');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onJumpToQuiz={() => {
              setActiveSection('quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeSection === 'cases' && (
          <CasesView onOpenArticle={setDrawerArticle} />
        )}

        {activeSection === 'articles' && (
          <ArticlesView onJumpToChapter={jumpToChapter} />
        )}

        {activeSection === 'glossary' && (
          <GlossaryView
            onOpenArticle={setDrawerArticle}
            onJumpToChapter={jumpToChapter}
          />
        )}

        {activeSection === 'quiz' && (
          <QuizView
            bestScore={bestScore}
            onSaveScore={(score) => setBestScore(score)}
          />
        )}
      </div>

      <footer className="no-print border-t border-[#E2DDD3] dark:border-[#2E2A24] bg-[#FBF9F5] dark:bg-[#171512]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#78716C] dark:text-[#A8A29E]">
          <span>حسان-مدني · المرجع الجامعي المنقّح في النظرية العامة للالتزام والعقد</span>
          <span>التشريع الجزائري: القانون المدني · قانون الأسرة · قانون العقوبات</span>
        </div>
      </footer>

      <ArticleDrawer
        articleKey={drawerArticle}
        onClose={() => setDrawerArticle(null)}
        onGoToTable={() => {
          setActiveSection('articles');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
