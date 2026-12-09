import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Map as MapIcon,
  TrendingUp,
  Type,
  Zap,
} from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { CHAPTERS, FACT_CARDS } from '../data/chapters';
import type { VisualEffect } from '../types/story';
import { CharacterSprite } from './CharacterSprite';
import { DialogueBox } from './DialogueBox';
import { SmartImage } from './SmartImage';

export interface StageViewportProps {
  onOpenNotebook?: () => void;
  onOpenChapterMap?: () => void;
  onOpenFact?: (factId: string) => void;
  onOpenArtifact?: (artifactId: 'act-2461') => void;
  isModalOpen?: boolean;
  /** Optional interactive stage overlay (e.g., Chapter 8 Council Hub) */
  overlayContent?: ReactNode;
  /** Hide default characters/dialogue when a full-stage interactive hub is active */
  hideDialogue?: boolean;
}

function getBackdropFilterClass(effect: VisualEffect = 'none'): string {
  switch (effect) {
    case 'sepia-flashback':
      return 'sepia-[0.72] contrast-[0.95] brightness-[0.94]';
    case 'somber-dim':
      return 'saturate-[0.5] contrast-[0.9] brightness-[0.82]';
    case 'golden-hour':
      return 'saturate-[1.15] brightness-[1.03]';
    case 'none':
    default:
      return '';
  }
}

export function StageViewport({
  onOpenNotebook,
  onOpenChapterMap,
  onOpenFact,
  onOpenArtifact,
  isModalOpen = false,
  overlayContent,
  hideDialogue = false,
}: StageViewportProps) {
  const {
    currentChapter,
    currentBeat,
    currentBeatIndex,
    collectedFacts,
    typewriterEnabled,
    nextBeat,
    prevBeat,
    toggleTypewriter,
    collectFact,
  } = useStory();

  const effect: VisualEffect = currentBeat.visualEffect ?? 'none';
  const canGoBack = currentChapter.id > 1 || currentBeatIndex > 0;
  const lastChapterId = CHAPTERS[CHAPTERS.length - 1].id;
  const isLastBeatOfStory =
    currentChapter.id === lastChapterId &&
    currentBeatIndex === currentChapter.beats.length - 1;

  const handleOpenFact = (factId: string) => {
    collectFact(factId);
    onOpenFact?.(factId);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-parchment px-3 py-4 sm:px-6 sm:py-8">
      <section
        aria-label={`Chapter ${currentChapter.id}: ${currentChapter.title}`}
        className="relative flex aspect-video min-h-[500px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-ink/20 bg-[#E8DEC8] shadow-[0_24px_64px_-16px_rgba(35,31,32,0.35),0_0_0_6px_rgba(253,248,240,0.9),0_0_0_8px_rgba(35,31,32,0.12)] sm:min-h-0 sm:rounded-3xl"
      >
        {/* Crossfading Background Layer */}
        <div
          className={`absolute inset-0 z-0 transition-all duration-700 ${getBackdropFilterClass(effect)}`}
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={currentBeat.background}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeInOut' }}
              className="absolute inset-0 h-full w-full"
            >
              <SmartImage
                src={currentBeat.background}
                alt={`Chapter ${currentChapter.id} scene: ${currentChapter.title}`}
                variant="background"
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Visual Effect Overlay Layers */}
        <AnimatePresence>
          {effect === 'sepia-flashback' && (
            <motion.div
              key="overlay-sepia"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(112, 66, 20, 0.08) 38%, rgba(72, 41, 12, 0.52) 100%)',
              }}
            />
          )}

          {effect === 'somber-dim' && (
            <motion.div
              key="overlay-somber"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(24, 30, 36, 0.08) 40%, rgba(20, 24, 30, 0.42) 100%)',
              }}
            />
          )}

          {effect === 'golden-hour' && (
            <motion.div
              key="overlay-golden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-tr from-marigold/30 via-amber-300/15 to-orange-100/20"
            />
          )}
        </AnimatePresence>

        {/* Subtle Top/Bottom Legibility Gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-24 bg-gradient-to-b from-ink/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-40 bg-gradient-to-t from-ink/35 to-transparent"
        />

        {/* Top HUD Bar */}
        <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
          {/* Chapter Title Pill */}
          <div className="flex items-center gap-2 rounded-full border border-ink/20 bg-parchment/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
            <span className="rounded-full bg-teal-slate px-2 py-0.5 font-mono text-[11px] font-semibold text-parchment">
              CH {currentChapter.id}
            </span>
            <span className="font-serif text-xs font-semibold text-ink sm:text-sm">
              {currentChapter.title}
            </span>
          </div>

          {/* Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenNotebook}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-parchment/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition-colors hover:border-marigold hover:bg-parchment"
              title="Open Field Notebook"
            >
              <BookOpen className="h-3.5 w-3.5 text-teal-slate" />
              <span>
                Facts: {collectedFacts.length}/{FACT_CARDS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTypewriter}
              aria-pressed={typewriterEnabled}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-parchment/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition-colors hover:border-teal-slate hover:bg-parchment"
              title={
                typewriterEnabled
                  ? 'Typewriter ON — click for instant text'
                  : 'Instant text — click to enable typewriter'
              }
            >
              {typewriterEnabled ? (
                <Type className="h-3.5 w-3.5 text-marigold" />
              ) : (
                <Zap className="h-3.5 w-3.5 text-teal-slate" />
              )}
              <span className="hidden sm:inline">
                {typewriterEnabled ? 'Typewriter' : 'Instant'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenChapterMap}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-parchment/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition-colors hover:border-teal-slate hover:bg-parchment"
              title="Open Chapter Map"
            >
              <MapIcon className="h-3.5 w-3.5 text-sepia" />
              <span className="hidden sm:inline">Chapters</span>
            </button>
          </div>
        </header>

        {/* Floating Animated Stat Callout Card (Ch 3–5) */}
        <div className="pointer-events-none absolute inset-x-4 top-16 z-20 flex justify-center sm:top-16 sm:justify-end sm:right-6 sm:left-auto">
          <AnimatePresence mode="wait">
            {currentBeat.statCallout && !hideDialogue && (
              <motion.aside
                key={`${currentBeat.id}-stat`}
                initial={{ opacity: 0, y: -14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto max-w-xs rounded-2xl border-2 border-marigold bg-parchment/95 px-4 py-3 shadow-[0_10px_28px_rgba(35,31,32,0.22)] backdrop-blur-md"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marigold/20 text-sepia">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-serif text-xl leading-none font-bold text-ink sm:text-2xl">
                      {currentBeat.statCallout.value}
                    </p>
                    <p className="mt-1 text-xs leading-snug font-medium text-ink/80">
                      {currentBeat.statCallout.label}
                    </p>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        {/* Character Sprites Layer */}
        {!hideDialogue && (
          <>
            <CharacterSprite
              character={currentBeat.leftCharacter}
              position="left"
            />
            <CharacterSprite
              character={currentBeat.rightCharacter}
              position="right"
            />
          </>
        )}

        {/* Optional Custom Interactive Stage Overlay (e.g., Council Hub) */}
        {overlayContent && (
          <div className="relative z-20 flex-1 overflow-y-auto px-4 py-3 sm:px-6">
            {overlayContent}
          </div>
        )}

        {/* Bottom Dialogue Box */}
        {!hideDialogue && (
          <DialogueBox
            beat={currentBeat}
            beatIndex={currentBeatIndex}
            totalBeats={currentChapter.beats.length}
            canGoBack={canGoBack}
            isLastBeatOfStory={isLastBeatOfStory}
            typewriterEnabled={typewriterEnabled}
            isFactCollected={
              currentBeat.factId
                ? collectedFacts.includes(currentBeat.factId)
                : false
            }
            isKeyboardDisabled={isModalOpen}
            onNext={nextBeat}
            onPrev={prevBeat}
            onOpenFact={handleOpenFact}
            onOpenArtifact={onOpenArtifact}
          />
        )}
      </section>
    </div>
  );
}
