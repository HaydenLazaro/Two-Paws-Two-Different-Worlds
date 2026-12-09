import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Lock,
  RotateCcw,
  Unlock,
  X,
} from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { CHAPTERS, EXPERT_PROFILES, FACT_CARDS } from '../data/chapters';

export interface ChapterMapDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChapterMapDrawer({ isOpen, onClose }: ChapterMapDrawerProps) {
  const {
    view,
    currentChapterId,
    unlockedChapters,
    collectedFacts,
    consultedExperts,
    jumpToChapter,
    unlockAllChapters,
    resetProgress,
  } = useStory();

  const [confirmReset, setConfirmReset] = useState(false);

  const highestUnlocked = Math.max(...unlockedChapters, 1);
  const allChaptersUnlocked = unlockedChapters.length >= CHAPTERS.length;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setConfirmReset(false);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleClose = () => {
    setConfirmReset(false);
    onClose();
  };

  const handleSelectChapter = (chapterId: number) => {
    jumpToChapter(chapterId);
    handleClose();
  };

  const handleConfirmReset = () => {
    resetProgress();
    setConfirmReset(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="chapter-map-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex justify-end bg-ink/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chapter-map-title"
        >
          <motion.aside
            key="chapter-map-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l-2 border-ink/20 bg-parchment shadow-2xl"
          >
            {/* Header */}
            <div className="border-b border-ink/15 bg-[#F5ECDC] px-5 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sepia text-parchment">
                    <Compass className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2
                      id="chapter-map-title"
                      className="font-serif text-lg font-bold text-ink"
                    >
                      Chapter Map
                    </h2>
                    <p className="text-xs text-ink/65">
                      Two Paws, Two Different Worlds
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close Chapter Map"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Progress Summary */}
              <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-ink/10 bg-parchment/80 px-2 py-1.5">
                  <p className="font-mono text-xs font-bold text-ink">
                    {unlockedChapters.length}/{CHAPTERS.length}
                  </p>
                  <p className="text-[10px] text-ink/65">Chapters</p>
                </div>
                <div className="rounded-lg border border-ink/10 bg-parchment/80 px-2 py-1.5">
                  <p className="font-mono text-xs font-bold text-teal-slate">
                    {collectedFacts.length}/{FACT_CARDS.length}
                  </p>
                  <p className="text-[10px] text-ink/65">Facts</p>
                </div>
                <div className="rounded-lg border border-ink/10 bg-parchment/80 px-2 py-1.5">
                  <p className="font-mono text-xs font-bold text-sepia">
                    {consultedExperts.length}/{EXPERT_PROFILES.length}
                  </p>
                  <p className="text-[10px] text-ink/65">Council</p>
                </div>
              </div>
            </div>

            {/* Chapter List */}
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {CHAPTERS.map((chapter) => {
                const isUnlocked = unlockedChapters.includes(chapter.id);
                const isCurrent =
                  view === 'story' && currentChapterId === chapter.id;
                const isCompleted =
                  view === 'ending' || chapter.id < highestUnlocked;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleSelectChapter(chapter.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                      isCurrent
                        ? 'cursor-pointer border-2 border-teal-slate bg-teal-slate/10 shadow-xs'
                        : isUnlocked
                          ? 'cursor-pointer border-ink/15 bg-white/75 hover:border-marigold hover:bg-white'
                          : 'cursor-not-allowed border-dashed border-ink/20 bg-[#F2E9D8]/60 opacity-65'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        isCurrent
                          ? 'bg-teal-slate text-parchment'
                          : isCompleted
                            ? 'bg-teal-slate/20 text-teal-slate'
                            : isUnlocked
                              ? 'bg-marigold/25 text-sepia'
                              : 'bg-ink/10 text-ink/45'
                      }`}
                    >
                      {isUnlocked ? (
                        isCompleted && !isCurrent ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          chapter.id
                        )
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-serif text-sm font-bold text-ink">
                          Chapter {chapter.id}: {chapter.title}
                        </p>
                        {isCurrent && (
                          <span className="shrink-0 rounded-full bg-teal-slate px-2 py-0.5 font-mono text-[10px] font-semibold text-parchment">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-ink/65">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Controls */}
            <div className="space-y-2 border-t border-ink/15 bg-[#F5ECDC] p-4">
              <button
                type="button"
                disabled={allChaptersUnlocked}
                onClick={unlockAllChapters}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-slate/40 bg-teal-slate/10 px-4 py-2 text-xs font-semibold text-teal-slate transition-colors hover:bg-teal-slate hover:text-parchment disabled:cursor-default disabled:opacity-50"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span>
                  {allChaptersUnlocked
                    ? 'All 9 Chapters Unlocked'
                    : 'Unlock All Chapters (Demo Mode)'}
                </span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink/20 bg-parchment px-4 py-2 text-xs font-semibold text-ink/75 transition-colors hover:border-red-700/40 hover:bg-red-50 hover:text-red-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Progress</span>
                </button>
              ) : (
                <div className="rounded-xl border border-red-800/30 bg-red-50/90 p-3 text-center">
                  <p className="text-xs font-semibold text-red-900">
                    Clear all saved progress, facts, and council visits?
                  </p>
                  <div className="mt-2.5 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="cursor-pointer rounded-lg border border-ink/20 bg-parchment px-3 py-1 text-xs font-semibold text-ink hover:bg-ink/5"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      className="cursor-pointer rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
                    >
                      Yes, Reset Everything
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
