import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { LandingPage, WorkspaceViewId } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { DashboardView } from './components/DashboardView';
import { FormulaVaultView } from './components/FormulaVaultView';
import { DistributionLab } from './components/DistributionLab';
import { CltSimulator } from './components/CltSimulator';
import { DistributionTable } from './components/DistributionTable';
import { QuizSection, QuizTabMode } from './components/QuizSection';
import { ThemeMode } from './components/ThemeToggle';
import ClickSpark from './components/bits/ClickSpark';
import { CHAPTERS, ChapterId } from './data/chapters';
import { FORMULAS } from './data/formulas';
import { QUIZ_QUESTIONS } from './data/questions';
import { DistributionKey } from './lib/math';
import { useStudyState } from './lib/storage';

const THEME_STORAGE_KEY = 'zhiji_problab_theme';

export function App() {
  const {
    state,
    setExamDate,
    toggleFormulaMastered,
    answerQuestion,
    toggleBookmark,
    setMistakeNote,
    setAutoCollectMistakes,
    resetQuizAnswers,
    clearSingleAnswer,
  } = useStudyState();

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [mode, setMode] = useState<'landing' | 'workspace'>('landing');
  const [activeView, setActiveView] = useState<WorkspaceViewId>('dashboard');
  const [selectedFormulaChapter, setSelectedFormulaChapter] = useState<ChapterId | 'all'>('all');
  const [activeDist, setActiveDist] = useState<DistributionKey>('normal');
  const [quizTab, setQuizTab] = useState<QuizTabMode>('practice');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0A0F17' : '#F3F6F6');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch { /* ignore */ }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const daysRemaining = useMemo(() => {
    const target = new Date(`${state.examDate}T00:00:00`);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }, [state.examDate]);

  const stats = useMemo(() => {
    const masteredSet = new Set(state.masteredFormulas);
    const bookmarkedSet = new Set(state.bookmarkedQuestions);
    const formulaStatsByChapter = {} as Record<ChapterId, { mastered: number; total: number }>;
    const quizStatsByChapter = {} as Record<ChapterId, { correct: number; total: number }>;
    CHAPTERS.forEach((ch) => {
      formulaStatsByChapter[ch.id] = { mastered: 0, total: 0 };
      quizStatsByChapter[ch.id] = { correct: 0, total: 0 };
    });
    FORMULAS.forEach((f) => {
      formulaStatsByChapter[f.chapterId].total += 1;
      if (masteredSet.has(f.id)) formulaStatsByChapter[f.chapterId].mastered += 1;
    });
    let correctQuizCount = 0;
    let answeredQuizCount = 0;
    let mistakeCount = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      quizStatsByChapter[q.chapterId].total += 1;
      const ans = state.quizAnswers[q.id];
      if (ans) {
        answeredQuizCount += 1;
        if (ans === q.correctKey) {
          correctQuizCount += 1;
          quizStatsByChapter[q.chapterId].correct += 1;
        }
      }
      if (bookmarkedSet.has(q.id) || (ans && ans !== q.correctKey)) mistakeCount += 1;
    });
    const totalItems = FORMULAS.length + QUIZ_QUESTIONS.length;
    const totalMasteryPercent = totalItems > 0 ? Math.round(((state.masteredFormulas.length + correctQuizCount) / totalItems) * 100) : 0;
    return { formulaStatsByChapter, quizStatsByChapter, correctQuizCount, answeredQuizCount, mistakeCount, totalMasteryPercent };
  }, [state.masteredFormulas, state.quizAnswers, state.bookmarkedQuestions]);

  const enterWorkspace = (view: WorkspaceViewId, openMistakes = false, chapterId?: ChapterId) => {
    setActiveView(view);
    if (chapterId) setSelectedFormulaChapter(chapterId);
    if (view === 'quiz') setQuizTab(openMistakes ? 'mistakes' : 'practice');
    setMode('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const selectWorkspaceView = (view: WorkspaceViewId, openMistakes = false) => {
    setActiveView(view);
    if (view === 'quiz' && openMistakes) setQuizTab('mistakes');
    else if (view === 'quiz' && !openMistakes) setQuizTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sparkPalette =
    theme === 'dark'
      ? ['#4FD1B2', '#5AC8F5', '#9CA2FF', '#F28FB3']
      : ['#217865', '#2279A3', '#595FB8', '#B44D73'];

  return (
    <MotionConfig reducedMotion="user">
      <ClickSpark
        sparkColor={sparkPalette}
        sparkSize={10}
        sparkRadius={28}
        sparkCount={10}
        duration={480}
        shape="star"
        ring
        glow={0.35}
        className="relative min-h-screen w-full"
      >
        {/* Luminous Botanical Prism Backdrop + Faint Coordinate Field */}
        <div className="math-field-bg" aria-hidden="true" />
        <div className="aurora-orb aurora-orb-1" aria-hidden="true" />
        <div className="aurora-orb aurora-orb-2" aria-hidden="true" />
        <div className="aurora-orb aurora-orb-3" aria-hidden="true" />
        <div className="aurora-orb aurora-orb-4" aria-hidden="true" />

        {mode === 'landing' ? (
          <div key="landing" className="relative z-10">
            <LandingPage
              theme={theme}
              onToggleTheme={toggleTheme}
              onEnterWorkspace={enterWorkspace}
              daysRemaining={daysRemaining}
              totalMasteryPercent={stats.totalMasteryPercent}
              mistakeCount={stats.mistakeCount}
            />
          </div>
        ) : (
          <div key="workspace" className="relative z-10">
            <WorkspaceShell
              activeView={activeView}
              onSelectView={selectWorkspaceView}
              onBackToLanding={() => {
                setMode('landing');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              theme={theme}
              onToggleTheme={toggleTheme}
              daysRemaining={daysRemaining}
              examDate={state.examDate}
              onUpdateExamDate={setExamDate}
              mistakeCount={stats.mistakeCount}
              totalMasteryPercent={stats.totalMasteryPercent}
            >
              {activeView === 'dashboard' && (
                <DashboardView
                  totalMasteryPercent={stats.totalMasteryPercent}
                  masteredFormulaCount={state.masteredFormulas.length}
                  totalFormulaCount={FORMULAS.length}
                  correctQuizCount={stats.correctQuizCount}
                  answeredQuizCount={stats.answeredQuizCount}
                  totalQuizCount={QUIZ_QUESTIONS.length}
                  mistakeCount={stats.mistakeCount}
                  daysRemaining={daysRemaining}
                  examDate={state.examDate}
                  formulaStatsByChapter={stats.formulaStatsByChapter}
                  quizStatsByChapter={stats.quizStatsByChapter}
                  onSelectChapter={(ch) => {
                    setSelectedFormulaChapter(ch);
                    selectWorkspaceView('formulas');
                  }}
                  onNavigateView={selectWorkspaceView}
                />
              )}
              {activeView === 'formulas' && (
                <FormulaVaultView
                  selectedChapter={selectedFormulaChapter}
                  onChangeChapter={setSelectedFormulaChapter}
                  masteredFormulas={state.masteredFormulas}
                  onToggleMastered={toggleFormulaMastered}
                />
              )}
              {activeView === 'explorer' && (
                <DistributionLab
                  activeDist={activeDist}
                  onChangeDist={setActiveDist}
                />
              )}
              {activeView === 'clt' && <CltSimulator />}
              {activeView === 'matrix' && (
                <DistributionTable
                  onOpenInLab={(key) => {
                    setActiveDist(key);
                    selectWorkspaceView('explorer');
                  }}
                />
              )}
              {activeView === 'quiz' && (
                <QuizSection
                  activeTab={quizTab}
                  onChangeTab={setQuizTab}
                  quizAnswers={state.quizAnswers}
                  bookmarkedQuestions={state.bookmarkedQuestions}
                  mistakeNotes={state.mistakeNotes}
                  autoCollectMistakes={state.autoCollectMistakes}
                  onAnswer={answerQuestion}
                  onToggleBookmark={toggleBookmark}
                  onUpdateNote={setMistakeNote}
                  onToggleAutoCollect={setAutoCollectMistakes}
                  onResetAnswers={resetQuizAnswers}
                  onClearSingleAnswer={clearSingleAnswer}
                />
              )}
            </WorkspaceShell>
          </div>
        )}
      </ClickSpark>
    </MotionConfig>
  );
}

export default App;
