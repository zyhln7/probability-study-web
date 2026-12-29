import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'zhiji_problab_state_v1';

export interface StudyState {
  examDate: string; // YYYY-MM-DD
  masteredFormulas: string[];
  quizAnswers: Record<string, string>; // questionId -> optionKey ('A'|'B'|'C'|'D')
  bookmarkedQuestions: string[]; // manual bookmarks / 待复习收藏
  mistakeNotes: Record<string, string>; // questionId -> user reflection note
  autoCollectMistakes: boolean;
}

export function getDefaultExamDate(): string {
  const now = new Date();
  now.setDate(now.getDate() + 14);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DEFAULT_STATE: StudyState = {
  examDate: getDefaultExamDate(),
  masteredFormulas: [],
  quizAnswers: {},
  bookmarkedQuestions: [],
  mistakeNotes: {},
  autoCollectMistakes: true,
};

function readInitialState(): StudyState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    return {
      examDate:
        typeof parsed.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.examDate)
          ? parsed.examDate
          : getDefaultExamDate(),
      masteredFormulas: Array.isArray(parsed.masteredFormulas)
        ? parsed.masteredFormulas
        : [],
      quizAnswers:
        parsed.quizAnswers && typeof parsed.quizAnswers === 'object'
          ? parsed.quizAnswers
          : {},
      bookmarkedQuestions: Array.isArray(parsed.bookmarkedQuestions)
        ? parsed.bookmarkedQuestions
        : [],
      mistakeNotes:
        parsed.mistakeNotes && typeof parsed.mistakeNotes === 'object'
          ? parsed.mistakeNotes
          : {},
      autoCollectMistakes:
        typeof parsed.autoCollectMistakes === 'boolean'
          ? parsed.autoCollectMistakes
          : true,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStudyState() {
  const [state, setState] = useState<StudyState>(readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [state]);

  const setExamDate = useCallback((examDate: string) => {
    setState((prev) => ({ ...prev, examDate }));
  }, []);

  const toggleFormulaMastered = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.masteredFormulas.includes(id);
      return {
        ...prev,
        masteredFormulas: exists
          ? prev.masteredFormulas.filter((item) => item !== id)
          : [...prev.masteredFormulas, id],
      };
    });
  }, []);

  const answerQuestion = useCallback(
    (questionId: string, optionKey: string, isCorrect: boolean) => {
      setState((prev) => {
        const shouldAutoBookmark = !isCorrect && prev.autoCollectMistakes;
        const alreadyBookmarked = prev.bookmarkedQuestions.includes(questionId);
        return {
          ...prev,
          quizAnswers: { ...prev.quizAnswers, [questionId]: optionKey },
          bookmarkedQuestions:
            shouldAutoBookmark && !alreadyBookmarked
              ? [...prev.bookmarkedQuestions, questionId]
              : prev.bookmarkedQuestions,
        };
      });
    },
    []
  );

  const toggleBookmark = useCallback((questionId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedQuestions.includes(questionId);
      return {
        ...prev,
        bookmarkedQuestions: exists
          ? prev.bookmarkedQuestions.filter((item) => item !== questionId)
          : [...prev.bookmarkedQuestions, questionId],
      };
    });
  }, []);

  const setMistakeNote = useCallback((questionId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      mistakeNotes: { ...prev.mistakeNotes, [questionId]: note },
    }));
  }, []);

  const setAutoCollectMistakes = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, autoCollectMistakes: value }));
  }, []);

  const resetQuizAnswers = useCallback(() => {
    setState((prev) => ({ ...prev, quizAnswers: {} }));
  }, []);

  const clearSingleAnswer = useCallback((questionId: string) => {
    setState((prev) => {
      const next = { ...prev.quizAnswers };
      delete next[questionId];
      return { ...prev, quizAnswers: next };
    });
  }, []);

  return {
    state,
    setExamDate,
    toggleFormulaMastered,
    answerQuestion,
    toggleBookmark,
    setMistakeNote,
    setAutoCollectMistakes,
    resetQuizAnswers,
    clearSingleAnswer,
  };
}
