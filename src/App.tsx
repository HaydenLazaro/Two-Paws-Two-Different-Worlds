import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { Chapter8CouncilHub } from './components/Chapter8CouncilHub';
import { ChapterMapDrawer } from './components/ChapterMapDrawer';
import { EndingSummaryScreen } from './components/EndingSummaryScreen';
import { FactModal } from './components/FactModal';
import { FieldNotebookDrawer } from './components/FieldNotebookDrawer';
import { HistoricalArtifactModal } from './components/HistoricalArtifactModal';
import { StageViewport } from './components/StageViewport';
import { TitleScreen } from './components/TitleScreen';
import { AudioProvider } from './context/AudioContext';
import { StoryProvider, useStory } from './context/StoryContext';

function StoryboardShell() {
  const { view, currentChapter, currentBeat, currentChapterId } = useStory();

  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isChapterMapOpen, setIsChapterMapOpen] = useState(false);
  const [activeFactId, setActiveFactId] = useState<string | null>(null);
  const [isArtifactOpen, setIsArtifactOpen] = useState(false);

  // Chapter transition title card state
  const [shownChapterBannerId, setShownChapterBannerId] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (view !== 'story') return;

    const showTimer = window.setTimeout(() => {
      setShownChapterBannerId(currentChapterId);
    }, 0);

    const hideTimer = window.setTimeout(() => {
      setShownChapterBannerId(null);
    }, 1850);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [currentChapterId, view]);

  const isAnyModalOpen =
    isNotebookOpen ||
    isChapterMapOpen ||
    activeFactId !== null ||
    isArtifactOpen ||
    shownChapterBannerId !== null;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-ink text-ink">
      <AnimatePresence mode="wait">
        {view === 'title' && (
          <motion.div
            key="view-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <TitleScreen onOpenChapterMap={() => setIsChapterMapOpen(true)} />
          </motion.div>
        )}

        {view === 'story' && (
          <motion.div
            key="view-story"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative"
          >
            <StageViewport
              onOpenNotebook={() => setIsNotebookOpen(true)}
              onOpenChapterMap={() => setIsChapterMapOpen(true)}
              onOpenFact={(factId) => setActiveFactId(factId)}
              onOpenArtifact={() => setIsArtifactOpen(true)}
              isModalOpen={isAnyModalOpen}
              hideDialogue={Boolean(currentBeat.isCouncilHub)}
              overlayContent={
                currentBeat.isCouncilHub ? (
                  <Chapter8CouncilHub
                    onOpenFact={(factId) => setActiveFactId(factId)}
                  />
                ) : undefined
              }
            />

            {/* Chapter Transition Title Card */}
            <AnimatePresence>
              {shownChapterBannerId === currentChapter.id && (
                <motion.div
                  key={`chapter-card-${currentChapter.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setShownChapterBannerId(null)}
                  className="fixed inset-0 z-40 flex cursor-pointer items-center justify-center bg-ink/60 p-4 backdrop-blur-xs"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-lg rounded-3xl border-2 border-ink bg-parchment/95 px-8 py-7 text-center shadow-2xl"
                  >
                    <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-teal-slate px-3.5 py-1 font-ui text-xs font-bold tracking-wider text-parchment uppercase">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Chapter {currentChapter.id} of 9</span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-bold tracking-[0.06em] text-ink sm:text-3xl sm:tracking-[0.1em]">
                      {currentChapter.title}
                    </h2>
                    <p className="mt-2 font-body text-sm italic text-[#2B241F]/80">
                      {currentChapter.subtitle}
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {view === 'ending' && (
          <motion.div
            key="view-ending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <EndingSummaryScreen
              onOpenNotebook={() => setIsNotebookOpen(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Interactive Modals & Drawers */}
      <HistoricalArtifactModal
        isOpen={isArtifactOpen}
        onClose={() => setIsArtifactOpen(false)}
      />

      <FactModal
        factId={activeFactId}
        onClose={() => setActiveFactId(null)}
      />

      <FieldNotebookDrawer
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
      />

      <ChapterMapDrawer
        isOpen={isChapterMapOpen}
        onClose={() => setIsChapterMapOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <StoryProvider>
      <AudioProvider>
        <StoryboardShell />
      </AudioProvider>
    </StoryProvider>
  );
}
