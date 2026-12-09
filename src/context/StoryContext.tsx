import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CHAPTERS } from '../data/chapters';
import type { Chapter, SceneBeat } from '../types/story';

export type StoryView = 'title' | 'story' | 'ending';

export interface StoryState {
  view: StoryView;
  currentChapterId: number;
  currentBeatIndex: number;
  unlockedChapters: number[];
  collectedFacts: string[];
  consultedExperts: string[];
  typewriterEnabled: boolean;
}

export interface StoryContextValue extends StoryState {
  currentChapter: Chapter;
  currentBeat: SceneBeat;
  hasSavedProgress: boolean;
  startStory: () => void;
  continueStory: () => void;
  goToTitle: () => void;
  nextBeat: () => void;
  prevBeat: () => void;
  jumpToChapter: (chapterId: number) => void;
  collectFact: (factId: string) => void;
  consultExpert: (expertId: string) => void;
  toggleTypewriter: () => void;
  unlockAllChapters: () => void;
  resetProgress: () => void;
}

const STORAGE_KEY = 'gerphis_storyboard_state_v1';

const DEFAULT_STATE: StoryState = {
  view: 'title',
  currentChapterId: 1,
  currentBeatIndex: 0,
  unlockedChapters: [1],
  collectedFacts: [],
  consultedExperts: [],
  typewriterEnabled: true,
};

function getChapterById(chapterId: number): Chapter {
  return CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
}

function loadInitialState(): StoryState {
  if (typeof window === 'undefined') {
    return DEFAULT_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;

    const parsed = JSON.parse(raw) as Partial<StoryState>;

    const validView: StoryView =
      parsed.view === 'title' ||
      parsed.view === 'story' ||
      parsed.view === 'ending'
        ? parsed.view
        : DEFAULT_STATE.view;

    const chapter = getChapterById(
      typeof parsed.currentChapterId === 'number'
        ? parsed.currentChapterId
        : DEFAULT_STATE.currentChapterId,
    );

    const maxBeatIndex = Math.max(0, chapter.beats.length - 1);
    const beatIndex =
      typeof parsed.currentBeatIndex === 'number'
        ? Math.min(Math.max(0, parsed.currentBeatIndex), maxBeatIndex)
        : 0;

    const unlockedChapters = Array.isArray(parsed.unlockedChapters)
      ? Array.from(
          new Set([
            1,
            ...parsed.unlockedChapters.filter(
              (id): id is number =>
                typeof id === 'number' && CHAPTERS.some((c) => c.id === id),
            ),
          ]),
        ).sort((a, b) => a - b)
      : [1];

    const collectedFacts = Array.isArray(parsed.collectedFacts)
      ? Array.from(
          new Set(
            parsed.collectedFacts.filter(
              (id): id is string => typeof id === 'string',
            ),
          ),
        )
      : [];

    const consultedExperts = Array.isArray(parsed.consultedExperts)
      ? Array.from(
          new Set(
            parsed.consultedExperts.filter(
              (id): id is string => typeof id === 'string',
            ),
          ),
        )
      : [];

    const typewriterEnabled =
      typeof parsed.typewriterEnabled === 'boolean'
        ? parsed.typewriterEnabled
        : DEFAULT_STATE.typewriterEnabled;

    return {
      view: validView,
      currentChapterId: chapter.id,
      currentBeatIndex: beatIndex,
      unlockedChapters,
      collectedFacts,
      consultedExperts,
      typewriterEnabled,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const StoryContext = createContext<StoryContextValue | null>(null);

export function StoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoryState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [state]);

  const startStory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      view: 'story',
      currentChapterId: 1,
      currentBeatIndex: 0,
      unlockedChapters: prev.unlockedChapters.includes(1)
        ? prev.unlockedChapters
        : [1, ...prev.unlockedChapters].sort((a, b) => a - b),
    }));
  }, []);

  const continueStory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      view: 'story',
    }));
  }, []);

  const goToTitle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      view: 'title',
    }));
  }, []);

  const nextBeat = useCallback(() => {
    setState((prev) => {
      const chapterIndex = CHAPTERS.findIndex(
        (c) => c.id === prev.currentChapterId,
      );
      const safeChapterIndex = chapterIndex === -1 ? 0 : chapterIndex;
      const chapter = CHAPTERS[safeChapterIndex];

      if (prev.currentBeatIndex < chapter.beats.length - 1) {
        return {
          ...prev,
          view: 'story',
          currentBeatIndex: prev.currentBeatIndex + 1,
        };
      }

      const nextChapter = CHAPTERS[safeChapterIndex + 1];
      if (nextChapter) {
        const unlockedChapters = prev.unlockedChapters.includes(nextChapter.id)
          ? prev.unlockedChapters
          : [...prev.unlockedChapters, nextChapter.id].sort((a, b) => a - b);

        return {
          ...prev,
          view: 'story',
          currentChapterId: nextChapter.id,
          currentBeatIndex: 0,
          unlockedChapters,
        };
      }

      return {
        ...prev,
        view: 'ending',
      };
    });
  }, []);

  const prevBeat = useCallback(() => {
    setState((prev) => {
      if (prev.view === 'ending') {
        const lastChapter = CHAPTERS[CHAPTERS.length - 1];
        return {
          ...prev,
          view: 'story',
          currentChapterId: lastChapter.id,
          currentBeatIndex: Math.max(0, lastChapter.beats.length - 1),
        };
      }

      if (prev.currentBeatIndex > 0) {
        return {
          ...prev,
          view: 'story',
          currentBeatIndex: prev.currentBeatIndex - 1,
        };
      }

      const chapterIndex = CHAPTERS.findIndex(
        (c) => c.id === prev.currentChapterId,
      );
      if (chapterIndex > 0) {
        const prevChapter = CHAPTERS[chapterIndex - 1];
        return {
          ...prev,
          view: 'story',
          currentChapterId: prevChapter.id,
          currentBeatIndex: Math.max(0, prevChapter.beats.length - 1),
        };
      }

      return prev;
    });
  }, []);

  const jumpToChapter = useCallback((chapterId: number) => {
    const target = CHAPTERS.find((c) => c.id === chapterId);
    if (!target) return;

    setState((prev) => ({
      ...prev,
      view: 'story',
      currentChapterId: target.id,
      currentBeatIndex: 0,
      unlockedChapters: prev.unlockedChapters.includes(target.id)
        ? prev.unlockedChapters
        : [...prev.unlockedChapters, target.id].sort((a, b) => a - b),
    }));
  }, []);

  const collectFact = useCallback((factId: string) => {
    setState((prev) => {
      if (prev.collectedFacts.includes(factId)) return prev;
      return {
        ...prev,
        collectedFacts: [...prev.collectedFacts, factId],
      };
    });
  }, []);

  const consultExpert = useCallback((expertId: string) => {
    setState((prev) => {
      if (prev.consultedExperts.includes(expertId)) return prev;
      return {
        ...prev,
        consultedExperts: [...prev.consultedExperts, expertId],
      };
    });
  }, []);

  const toggleTypewriter = useCallback(() => {
    setState((prev) => ({
      ...prev,
      typewriterEnabled: !prev.typewriterEnabled,
    }));
  }, []);

  const unlockAllChapters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      unlockedChapters: CHAPTERS.map((c) => c.id),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setState(DEFAULT_STATE);
  }, []);

  const value = useMemo<StoryContextValue>(() => {
    const currentChapter = getChapterById(state.currentChapterId);
    const currentBeat =
      currentChapter.beats[state.currentBeatIndex] ?? currentChapter.beats[0];
    const hasSavedProgress =
      state.currentChapterId > 1 ||
      state.currentBeatIndex > 0 ||
      state.unlockedChapters.length > 1 ||
      state.collectedFacts.length > 0 ||
      state.consultedExperts.length > 0;

    return {
      ...state,
      currentChapter,
      currentBeat,
      hasSavedProgress,
      startStory,
      continueStory,
      goToTitle,
      nextBeat,
      prevBeat,
      jumpToChapter,
      collectFact,
      consultExpert,
      toggleTypewriter,
      unlockAllChapters,
      resetProgress,
    };
  }, [
    state,
    startStory,
    continueStory,
    goToTitle,
    nextBeat,
    prevBeat,
    jumpToChapter,
    collectFact,
    consultExpert,
    toggleTypewriter,
    unlockAllChapters,
    resetProgress,
  ]);

  return (
    <StoryContext.Provider value={value}>{children}</StoryContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStory(): StoryContextValue {
  const ctx = useContext(StoryContext);
  if (!ctx) {
    throw new Error('useStory must be used within a StoryProvider');
  }
  return ctx;
}
