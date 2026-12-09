import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  RotateCcw,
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
    consultedExperts,
    jumpToChapter,
    resetProgress,
  } = useStory();

  const [confirmReset, setConfirmReset] = useState(false);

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
                      className="font-display text-lg font-bold tracking-[0.06em] text-ink"
                    >
                      Chapter Map
                    </h2>
                    <p className="text-xs text-ink/65">
                      Jump freely to any of the 9 chapters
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
              <div className="mt-3.5 grid grid-cols-3 gap-2 text-center font-ui">
                <div className="rounded-lg border border-ink/10 bg-parchment/80 px-2 py-1.5">
                  <p className="text-xs font-bold text-ink">
                    {CHAPTERS.length}/{CHAPTERS.length}
                  </p>
                  <p className="text-[10px] text-ink/65">Chapters Open</p>
                </div>
                <div className="rounded-lg border border-ink/10 bg-parchment/80 px-2 py-1.5">
                  <p className="text-xs font-bold text-teal-slate">
                    {FACT_CARDS.length}
                  </p>
                  <p className="text-[10px] text-ink/65">Field Notes</p>
                </div>
                <div className="rounded-lg border border-ink/10 bg-parchment/80 px-2 py-1.5">
                  <p className="text-xs font-bold text-sepia">
                    {consultedExperts.length}/{EXPERT_PROFILES.length}
                  </p>
                  <p className="text-[10px] text-ink/65">Council</p>
                </div>
              </div>
            </div>

            {/* Chapter List (All 9 Unlocked) */}
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {CHAPTERS.map((chapter) => {
                const isCurrent =
                  view === 'story' && currentChapterId === chapter.id;
                const isVisited =
                  view === 'ending' || chapter.id < currentChapterId;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => handleSelectChapter(chapter.id)}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                      isCurrent
                        ? 'border-2 border-teal-slate bg-teal-slate/10 shadow-xs'
                        : 'border-ink/15 bg-white/80 hover:border-marigold hover:bg-white'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-ui text-xs font-bold ${
                        isCurrent
                          ? 'bg-teal-slate text-parchment'
                          : isVisited
                            ? 'bg-teal-slate/20 text-teal-slate'
                            : 'bg-marigold/25 text-sepia'
                      }`}
                    >
                      {isVisited && !isCurrent ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        chapter.id
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold tracking-[0.03em] text-ink">
                          Chapter {chapter.id}: {chapter.title}
                        </p>
                        {isCurrent && (
                          <span className="shrink-0 rounded-full bg-teal-slate px-2 py-0.5 font-ui text-[10px] font-bold text-parchment">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 font-body text-xs text-[#2B241F]/70">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Controls */}
            <div className="border-t border-ink/15 bg-[#F5ECDC] p-4">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink/20 bg-parchment px-4 py-2 text-xs font-semibold text-ink/80 transition-colors hover:border-sepia hover:bg-white hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Story Position</span>
                </button>
              ) : (
                <div className="rounded-xl border border-sepia/30 bg-parchment p-3 text-center">
                  <p className="text-xs font-semibold text-ink">
                    Return to Chapter 1, Beat 1? (All chapters and facts stay unlocked.)
                  </p>
                  <div className="mt-2.5 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="cursor-pointer rounded-lg border border-ink/20 bg-white px-3 py-1 text-xs font-semibold text-ink hover:bg-ink/5"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      className="cursor-pointer rounded-lg bg-teal-slate px-3 py-1 text-xs font-semibold text-parchment hover:bg-ink"
                    >
                      Reset Position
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
