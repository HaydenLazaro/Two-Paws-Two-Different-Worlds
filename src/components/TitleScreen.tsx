import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookMarked,
  BookOpen,
  Compass,
  Info,
  PawPrint,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { GROUP_9_MEMBERS, REFERENCES } from '../data/references';
import { AudioControl } from './AudioControl';
import { ReferenceEntry } from './ReferenceEntry';
import { SmartImage } from './SmartImage';

export interface TitleScreenProps {
  onOpenChapterMap: () => void;
}

export function TitleScreen({ onOpenChapterMap }: TitleScreenProps) {
  const {
    currentChapterId,
    hasSavedProgress,
    startStory,
    continueStory,
  } = useStory();
  const [showCredits, setShowCredits] = useState(false);

  useEffect(() => {
    if (!showCredits) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setShowCredits(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCredits]);

  return (
    <div className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-parchment px-4 py-6">
      {/* Full-Viewport Background Cover */}
      <div className="absolute inset-0 z-0">
        <SmartImage
          src="images/backgrounds/bg-neighborhood-sunny.webp"
          alt="Sunny Philippine neighborhood street cover illustration"
          variant="background"
          className="h-full w-full scale-105 object-cover"
        />
        {/* Soft Warm Storybook Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-parchment/75 via-parchment/65 to-ink/55 backdrop-blur-[2px]"
        />
      </div>

      {/* Top-Right Soundtrack Control */}
      <div className="absolute top-4 right-4 z-30 sm:top-6 sm:right-6">
        <AudioControl align="right" />
      </div>

      {/* Main Cover Card */}
      <motion.main
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-2xl rounded-3xl border-2 border-ink/80 bg-parchment/92 p-7 text-center shadow-[0_28px_72px_-16px_rgba(35,31,32,0.45)] backdrop-blur-md sm:p-11"
      >
        {/* Top Emblem Pill */}
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-sepia/30 bg-marigold/20 px-4 py-1.5 font-ui text-xs font-bold tracking-wider text-sepia uppercase">
          <PawPrint className="h-3.5 w-3.5" />
          <span>9-Chapter Interactive Storybook</span>
        </div>

        {/* Title */}
        <h1 className="mt-5 font-display text-3xl leading-[1.2] font-bold tracking-[0.06em] text-ink sm:text-5xl sm:tracking-[0.08em] md:text-[3.1rem] md:tracking-[0.1em]">
          Two Paws,
          <span className="block text-teal-slate">Two Different Worlds</span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-4 max-w-xl font-body text-sm leading-relaxed font-medium text-[#2B241F]/85 sm:text-base">
          An Interactive GERPHIS Storyboard on Stray Animals, Public Health, and
          Urban Sanitation
        </p>

        {/* Ornamental Divider */}
        <div className="mx-auto my-6 flex max-w-xs items-center gap-3 text-sepia/45">
          <span className="h-px flex-1 bg-sepia/30" />
          <BookOpen className="h-4 w-4 text-marigold" />
          <span className="h-px flex-1 bg-sepia/30" />
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
          {hasSavedProgress ? (
            <>
              <button
                type="button"
                onClick={continueStory}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink bg-marigold px-6 py-3 text-sm font-bold text-ink shadow-md transition-all hover:-translate-y-0.5 hover:brightness-105 sm:w-auto sm:text-base"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Continue Chapter {currentChapterId}</span>
              </button>

              <button
                type="button"
                onClick={startStory}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink/30 bg-parchment px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink/5 sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Start from Ch. 1</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startStory}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink bg-marigold px-7 py-3 text-sm font-bold text-ink shadow-md transition-all hover:-translate-y-0.5 hover:brightness-105 sm:w-auto sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start Story</span>
            </button>
          )}
        </div>

        {/* Utility Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onOpenChapterMap}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/25 bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-teal-slate hover:text-teal-slate sm:text-sm"
          >
            <Compass className="h-4 w-4 text-teal-slate" />
            <span>Chapter Select</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCredits(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/25 bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-sepia hover:text-sepia sm:text-sm"
          >
            <Info className="h-4 w-4 text-sepia" />
            <span>Sources &amp; Credits</span>
          </button>
        </div>

        {/* Keyboard Tip & Group 9 Credit */}
        <p className="mt-6 font-ui text-xs text-ink/60">
          Tip: Use Space, Enter, or Arrow keys to read through each chapter.
        </p>
        <p className="mt-2 font-ui text-[11px] font-bold tracking-[0.08em] text-sepia/75 uppercase">
          Presented by Group 9
        </p>
      </motion.main>

      {/* Sources & Credits Modal */}
      <AnimatePresence>
        {showCredits && (
          <motion.div
            key="credits-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCredits(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="credits-modal-title"
          >
            <motion.div
              key="credits-dialog"
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-parchment shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ink/15 bg-[#F5ECDC] px-6 py-4">
                <div className="flex items-center gap-2">
                  <BookMarked className="h-5 w-5 text-teal-slate" />
                  <h2
                    id="credits-modal-title"
                    className="font-display text-lg font-bold tracking-[0.06em] text-ink"
                  >
                    Sources &amp; Credits
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCredits(false)}
                  aria-label="Close Sources and Credits"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink/70 hover:bg-ink/10 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-6 text-left">
                <div>
                  <h3 className="font-display text-base font-bold tracking-[0.06em] text-ink">
                    About This Interactive Storyboard
                  </h3>
                  <p className="mt-1.5 font-body text-sm leading-relaxed text-[#2B241F]/85">
                    <em>Two Paws, Two Different Worlds</em> is a 9-chapter
                    GERPHIS (Readings in Philippine History) interactive
                    storybook exploring the historical roots, public health
                    impacts, urban sanitation challenges, animal welfare
                    realities, and interdisciplinary solutions to the stray
                    animal issue in the Philippines.
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold tracking-[0.06em] text-ink">
                    Created by Group 9
                  </h3>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {GROUP_9_MEMBERS.map((member) => (
                      <li
                        key={member}
                        className="rounded-lg border border-ink/10 bg-[#F7EFE0]/70 px-3 py-1.5 font-body text-xs font-medium text-[#2B241F]"
                      >
                        {member}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold tracking-[0.06em] text-ink">
                    Historical &amp; Research References ({REFERENCES.length})
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {REFERENCES.map((ref) => (
                      <ReferenceEntry key={ref.id} item={ref} />
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-end border-t border-ink/15 bg-[#F5ECDC] px-6 py-3">
                <button
                  type="button"
                  onClick={() => setShowCredits(false)}
                  className="cursor-pointer rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-parchment transition-colors hover:bg-teal-slate"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
