import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Newspaper,
} from 'lucide-react';
import type { SceneBeat } from '../types/story';

export interface DialogueBoxProps {
  beat: SceneBeat;
  beatIndex: number;
  totalBeats: number;
  canGoBack: boolean;
  isLastBeatOfStory: boolean;
  typewriterEnabled: boolean;
  isFactCollected?: boolean;
  isKeyboardDisabled?: boolean;
  onNext: () => void;
  onPrev: () => void;
  onOpenFact?: (factId: string) => void;
  onOpenArtifact?: (artifactId: 'act-2461') => void;
}

const CHAR_INTERVAL_MS = 18;

export function DialogueBox({
  beat,
  beatIndex,
  totalBeats,
  canGoBack,
  isLastBeatOfStory,
  typewriterEnabled,
  isFactCollected = false,
  isKeyboardDisabled = false,
  onNext,
  onPrev,
  onOpenFact,
  onOpenArtifact,
}: DialogueBoxProps) {
  const [typedState, setTypedState] = useState<{
    beatId: string;
    chars: number;
  }>({
    beatId: beat.id,
    chars: typewriterEnabled ? 0 : beat.text.length,
  });

  const visibleChars = !typewriterEnabled
    ? beat.text.length
    : typedState.beatId === beat.id
      ? typedState.chars
      : 0;

  const isTyping = typewriterEnabled && visibleChars < beat.text.length;
  const displayedText = beat.text.slice(0, visibleChars);

  useEffect(() => {
    if (!typewriterEnabled) return;
    if (visibleChars >= beat.text.length) return;

    const timer = window.setTimeout(() => {
      setTypedState({
        beatId: beat.id,
        chars: visibleChars + 1,
      });
    }, CHAR_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [beat.id, beat.text.length, typewriterEnabled, visibleChars]);

  const finishOrAdvance = useCallback(() => {
    if (isTyping) {
      setTypedState({
        beatId: beat.id,
        chars: beat.text.length,
      });
    } else {
      onNext();
    }
  }, [beat.id, beat.text.length, isTyping, onNext]);

  useEffect(() => {
    if (isKeyboardDisabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        event.key === ' ' ||
        event.key === 'Enter' ||
        event.key === 'ArrowRight'
      ) {
        if (target?.tagName === 'BUTTON' && event.key !== 'ArrowRight') {
          return;
        }
        event.preventDefault();
        finishOrAdvance();
      } else if (event.key === 'ArrowLeft') {
        if (canGoBack) {
          event.preventDefault();
          onPrev();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canGoBack, finishOrAdvance, isKeyboardDisabled, onPrev]);

  const handleBoxClick = () => {
    finishOrAdvance();
  };

  const stopAndRun =
    (fn: () => void) => (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      fn();
    };

  return (
    <div className="absolute inset-x-3 bottom-3 z-20 sm:inset-x-6 sm:bottom-5">
      <motion.div
        key={beat.id}
        initial={{ opacity: 0.85, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        onClick={handleBoxClick}
        role="button"
        tabIndex={0}
        aria-label={
          isTyping
            ? 'Finish revealing dialogue'
            : 'Advance to next story beat'
        }
        className="relative cursor-pointer rounded-2xl border-2 border-ink/85 bg-parchment/95 px-5 pt-5 pb-4 text-left shadow-[0_12px_32px_rgba(35,31,32,0.28)] backdrop-blur-md transition-colors hover:border-ink sm:px-7 sm:pt-6 sm:pb-4"
      >
        {/* Speaker Nameplate Pill */}
        {beat.speaker && (
          <div className="absolute -top-4 left-5 flex items-center gap-2 rounded-full border-2 border-ink bg-teal-slate px-4 py-1 shadow-sm sm:left-7">
            <span className="font-serif text-xs font-bold tracking-wide text-parchment sm:text-sm">
              {beat.speaker}
            </span>
          </div>
        )}

        {/* Action Badges Row (top-right edge) */}
        {(beat.artifactId || beat.factId) && (
          <div className="absolute -top-4 right-4 flex flex-wrap items-center justify-end gap-2 sm:right-6">
            {beat.artifactId && (
              <motion.button
                type="button"
                onClick={stopAndRun(() => onOpenArtifact?.(beat.artifactId!))}
                animate={{ scale: [1, 1.04, 1] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-ink bg-marigold px-3.5 py-1 text-xs font-bold text-ink shadow-md transition-transform hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-ink sm:text-xs"
              >
                <Newspaper className="h-3.5 w-3.5" />
                <span>Inspect 1915 Newspaper Clipping</span>
              </motion.button>
            )}

            {beat.factId && (
              <motion.button
                type="button"
                onClick={stopAndRun(() => onOpenFact?.(beat.factId!))}
                animate={isFactCollected ? undefined : { scale: [1, 1.05, 1] }}
                transition={
                  isFactCollected
                    ? undefined
                    : {
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1 text-xs font-bold shadow-md transition-all hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-ink ${
                  isFactCollected
                    ? 'bg-parchment text-sepia'
                    : 'bg-marigold text-ink'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>
                  {isFactCollected ? 'Did You Know? (Saved)' : 'Did You Know?'}
                </span>
              </motion.button>
            )}
          </div>
        )}

        {/* Dialogue / Narration Body */}
        <p
          className={`min-h-[3.75rem] text-sm leading-relaxed text-ink sm:min-h-[4.25rem] sm:text-base sm:leading-relaxed md:text-[1.0625rem] ${
            beat.speaker ? 'font-normal' : 'italic text-ink/90'
          }`}
        >
          {displayedText}
          {isTyping && (
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-ink/70 align-middle"
            />
          )}
        </p>

        {/* Bottom Controls Bar */}
        <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-2.5 text-xs text-ink/65">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span>
              {beatIndex + 1} / {totalBeats}
            </span>
            <span className="hidden text-ink/40 sm:inline">•</span>
            <span className="hidden sm:inline">
              {isTyping
                ? 'Click or press Space to finish'
                : 'Click or press Space to continue'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canGoBack}
              onClick={stopAndRun(onPrev)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-ink/20 bg-parchment px-2.5 py-1 font-medium text-ink transition-colors hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={stopAndRun(finishOrAdvance)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-ink bg-ink px-3 py-1 font-semibold text-parchment transition-colors hover:bg-teal-slate hover:border-teal-slate"
            >
              <span>
                {isTyping
                  ? 'Skip'
                  : isLastBeatOfStory
                    ? 'Finish Story'
                    : 'Next'}
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
