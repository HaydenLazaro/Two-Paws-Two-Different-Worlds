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
import { CHAPTERS } from '../data/chapters';
import type { AmbientEffect, VisualEffect } from '../types/story';
import { AudioControl } from './AudioControl';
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

const DUST_PARTICLES = [
  { id: 'd1', left: '12%', top: '22%', size: 4, delay: 0, duration: 7.5 },
  { id: 'd2', left: '26%', top: '48%', size: 3, delay: 1.2, duration: 8.8 },
  { id: 'd3', left: '41%', top: '18%', size: 5, delay: 0.6, duration: 9.2 },
  { id: 'd4', left: '58%', top: '36%', size: 3.5, delay: 2.1, duration: 7.9 },
  { id: 'd5', left: '72%', top: '26%', size: 4.5, delay: 0.9, duration: 8.4 },
  { id: 'd6', left: '84%', top: '52%', size: 3, delay: 1.7, duration: 9.5 },
  { id: 'd7', left: '34%', top: '62%', size: 3.5, delay: 2.8, duration: 8.1 },
  { id: 'd8', left: '66%', top: '58%', size: 4, delay: 0.4, duration: 7.2 },
];

const PETAL_PARTICLES = [
  { id: 'p1', left: '8%', delay: 0, duration: 8.5, size: 10, color: '#F5B841' },
  { id: 'p2', left: '22%', delay: 1.6, duration: 9.4, size: 8, color: '#E89D2C' },
  { id: 'p3', left: '38%', delay: 0.7, duration: 7.8, size: 11, color: '#F29CB1' },
  { id: 'p4', left: '54%', delay: 2.4, duration: 9.0, size: 9, color: '#F5B841' },
  { id: 'p5', left: '69%', delay: 1.1, duration: 8.2, size: 10, color: '#F6C667' },
  { id: 'p6', left: '82%', delay: 3.0, duration: 9.8, size: 8.5, color: '#E89D2C' },
  { id: 'p7', left: '92%', delay: 0.4, duration: 8.7, size: 9.5, color: '#F29CB1' },
];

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

function AmbientAtmosphere({ effect }: { effect: AmbientEffect }) {
  return (
    <AnimatePresence>
      {effect === 'sunbeams' && (
        <motion.div
          key="ambient-sunbeams"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] overflow-hidden"
        >
          <motion.div
            animate={{ opacity: [0.22, 0.38, 0.22], x: [-12, 10, -12] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-16 -left-16 h-[140%] w-[55%] -rotate-18"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,244,205,0.42) 35%, rgba(255,226,150,0.18) 65%, transparent 100%)',
            }}
          />
          <motion.div
            animate={{ opacity: [0.16, 0.3, 0.16], x: [8, -10, 8] }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1.5,
            }}
            className="absolute -top-16 left-[28%] h-[140%] w-[40%] -rotate-18"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,246,214,0.34) 45%, transparent 100%)',
            }}
          />
        </motion.div>
      )}

      {effect === 'sepia-grain' && (
        <motion.div
          key="ambient-sepia-grain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] overflow-hidden"
        >
          <motion.div
            animate={{ opacity: [0.16, 0.24, 0.14, 0.22] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 mix-blend-multiply"
            style={{
              backgroundImage:
                'repeating-radial-gradient(circle at 20% 30%, rgba(112,66,20,0.18) 0 1px, transparent 1px 6px), repeating-linear-gradient(0deg, rgba(112,66,20,0.06) 0 1px, transparent 1px 4px)',
            }}
          />
          {DUST_PARTICLES.slice(0, 5).map((p) => (
            <motion.span
              key={`sepia-${p.id}`}
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 0.55, 0],
                y: [0, -18, -36],
                x: [0, 10, -6],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-[#F3DFB9]"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
              }}
            />
          ))}
        </motion.div>
      )}

      {effect === 'dust-motes' && (
        <motion.div
          key="ambient-dust-motes"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] overflow-hidden"
        >
          {DUST_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              animate={{
                opacity: [0.05, 0.45, 0.12, 0.4, 0.05],
                y: [0, -24, -44],
                x: [0, 12, -8],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-[#E9E4D8]/80 blur-[0.5px]"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
              }}
            />
          ))}
        </motion.div>
      )}

      {effect === 'golden-petals' && (
        <motion.div
          key="ambient-golden-petals"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] overflow-hidden"
        >
          {PETAL_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ y: '-8%', x: 0, rotate: 0, opacity: 0 }}
              animate={{
                y: ['-6%', '106%'],
                x: [0, -28, 18, -36],
                rotate: [0, 110, 230, 360],
                opacity: [0, 0.85, 0.8, 0],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: 'linear',
              }}
              className="absolute top-0 rounded-tl-full rounded-br-full shadow-xs"
              style={{
                left: p.left,
                width: p.size,
                height: p.size * 0.65,
                backgroundColor: p.color,
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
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
    typewriterEnabled,
    nextBeat,
    prevBeat,
    toggleTypewriter,
    collectFact,
  } = useStory();

  const effect: VisualEffect = currentBeat.visualEffect ?? 'none';
  const ambientEffect: AmbientEffect = currentBeat.ambientEffect ?? 'none';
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
    <section
      aria-label={`Chapter ${currentChapter.id}: ${currentChapter.title}`}
      className="relative h-dvh w-screen overflow-hidden bg-[#1D1B1A]"
    >
      {/* Full-Bleed Crossfading Background Layer */}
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

      {/* Subtle Top & Bottom Legibility Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-28 bg-gradient-to-b from-ink/55 via-ink/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-52 bg-gradient-to-t from-ink/45 via-ink/15 to-transparent"
      />

      {/* Ambient Stage Atmosphere Layer */}
      <AmbientAtmosphere effect={ambientEffect} />

      {/* Top HUD Bar Anchored Over Top Edge */}
      <header className="absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
        {/* Chapter Title Pill */}
        <div className="flex items-center gap-2 rounded-full border border-ink/20 bg-parchment/90 px-3.5 py-1.5 font-ui shadow-sm backdrop-blur-md">
          <span className="rounded-full bg-teal-slate px-2 py-0.5 text-[11px] font-bold text-parchment">
            CH {currentChapter.id}
          </span>
          <span className="text-xs font-bold text-ink sm:text-sm">
            {currentChapter.title}
          </span>
        </div>

        {/* Utility Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <AudioControl align="right" />

          <button
            type="button"
            onClick={onOpenNotebook}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-parchment/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition-colors hover:border-marigold hover:bg-parchment"
            title="Open Field Notebook"
          >
            <BookOpen className="h-3.5 w-3.5 text-teal-slate" />
            <span>Field Notebook</span>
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
      <div className="pointer-events-none absolute inset-x-4 top-16 z-20 flex justify-center sm:top-20 sm:right-6 sm:left-auto sm:justify-end">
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
                  <p className="font-display text-xl leading-none font-bold tracking-[0.04em] text-ink sm:text-2xl">
                    {currentBeat.statCallout.value}
                  </p>
                  <p className="mt-1 font-ui text-xs leading-snug font-medium text-ink/80">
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
            action={currentBeat.action}
            beatId={currentBeat.id}
          />
          <CharacterSprite
            character={currentBeat.rightCharacter}
            position="right"
            action={currentBeat.action}
            beatId={currentBeat.id}
          />
        </>
      )}

      {/* Full-Screen Interactive Overlay (Chapter 8 Council Hub) */}
      {overlayContent && (
        <div className="absolute inset-x-0 top-16 bottom-4 z-20 mx-auto w-full max-w-5xl overflow-y-auto px-4 sm:top-20 sm:px-6">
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
          isKeyboardDisabled={isModalOpen}
          onNext={nextBeat}
          onPrev={prevBeat}
          onOpenFact={handleOpenFact}
          onOpenArtifact={onOpenArtifact}
        />
      )}
    </section>
  );
}
