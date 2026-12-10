import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  BookMarked,
  BookOpen,
  ChevronDown,
  Compass,
  Home,
  PawPrint,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { EXPERT_PROFILES } from '../data/chapters';
import { REFERENCES } from '../data/references';
import { AudioControl } from './AudioControl';
import { SmartImage } from './SmartImage';

export interface EndingSummaryScreenProps {
  onOpenNotebook: () => void;
  onOpenChapterMap: () => void;
}

const GOLDEN_MOTES = [
  { id: 'm1', left: '14%', top: '24%', size: 6, delay: 0.2, duration: 7.4 },
  { id: 'm2', left: '30%', top: '38%', size: 5, delay: 1.4, duration: 8.6 },
  { id: 'm3', left: '48%', top: '20%', size: 7, delay: 0.6, duration: 9.0 },
  { id: 'm4', left: '66%', top: '32%', size: 5, delay: 2.0, duration: 7.8 },
  { id: 'm5', left: '82%', top: '28%', size: 6, delay: 0.9, duration: 8.2 },
  { id: 'm6', left: '24%', top: '56%', size: 4, delay: 1.8, duration: 7.2 },
  { id: 'm7', left: '74%', top: '52%', size: 5, delay: 0.4, duration: 8.8 },
];

const JOURNEY_STEPS = [
  {
    era: 'Ch. 1–2 · Roots & History',
    summary:
      'Bantay meets Muning and learns from Lolo Pusa how centuries of colonial culling and 1915 Act No. 2461 focused on removal rather than prevention.',
  },
  {
    era: 'Ch. 3–6 · Scale, Health & Welfare',
    summary:
      'From 41% pet homelessness and 426 rabies deaths to playground Toxocara exposure and overcrowded pounds, stray suffering impacts every community.',
  },
  {
    era: 'Ch. 7–9 · Action & Hope',
    summary:
      'Building on local progress like Marinduque and Kapon for All Pets, six disciplines unite to create a humane, sustainable neighborhood for all.',
  },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function EndingSummaryScreen({
  onOpenNotebook,
  onOpenChapterMap,
}: EndingSummaryScreenProps) {
  const { startStory, goToTitle } = useStory();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const recapSectionRef = useRef<HTMLDivElement | null>(null);
  const autoScrollAnimRef = useRef<number | null>(null);
  const userCancelledRef = useRef(false);

  const cancelAutoScroll = useCallback(() => {
    userCancelledRef.current = true;
    if (autoScrollAnimRef.current !== null) {
      window.cancelAnimationFrame(autoScrollAnimRef.current);
      autoScrollAnimRef.current = null;
    }
  }, []);

  const smoothScrollToRecap = useCallback(
    (durationMs = 2200) => {
      const container = scrollContainerRef.current;
      const targetEl = recapSectionRef.current;
      if (!container || !targetEl) return;

      const startY = container.scrollTop;
      const targetY = targetEl.offsetTop;
      const distance = targetY - startY;
      if (Math.abs(distance) < 4) return;

      const startTime = performance.now();

      const step = (now: number) => {
        if (userCancelledRef.current) {
          autoScrollAnimRef.current = null;
          return;
        }
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        container.scrollTop = startY + distance * easeInOutCubic(t);

        if (t < 1) {
          autoScrollAnimRef.current = window.requestAnimationFrame(step);
        } else {
          autoScrollAnimRef.current = null;
        }
      };

      autoScrollAnimRef.current = window.requestAnimationFrame(step);
    },
    [],
  );

  // After a 3.5s emotional beat on Stage 1, gently glide down to Stage 2
  useEffect(() => {
    userCancelledRef.current = false;
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleUserInterrupt = () => {
      cancelAutoScroll();
    };

    const handleKeyInterrupt = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === ' '
      ) {
        cancelAutoScroll();
      }
    };

    container.addEventListener('wheel', handleUserInterrupt, { passive: true });
    container.addEventListener('touchstart', handleUserInterrupt, {
      passive: true,
    });
    container.addEventListener('pointerdown', handleUserInterrupt, {
      passive: true,
    });
    window.addEventListener('keydown', handleKeyInterrupt);

    const timer = window.setTimeout(() => {
      if (!userCancelledRef.current) {
        smoothScrollToRecap(2200);
      }
    }, 3500);

    return () => {
      window.clearTimeout(timer);
      cancelAutoScroll();
      container.removeEventListener('wheel', handleUserInterrupt);
      container.removeEventListener('touchstart', handleUserInterrupt);
      container.removeEventListener('pointerdown', handleUserInterrupt);
      window.removeEventListener('keydown', handleKeyInterrupt);
    };
  }, [cancelAutoScroll, smoothScrollToRecap]);

  const handleManualScrollClick = () => {
    cancelAutoScroll();
    userCancelledRef.current = false;
    smoothScrollToRecap(950);
  };

  return (
    <div
      ref={scrollContainerRef}
      className="relative h-dvh w-screen overflow-x-hidden overflow-y-auto bg-parchment"
    >
      {/* Persistent Top-Right Audio Control */}
      <div className="fixed top-4 right-4 z-30 sm:top-6 sm:right-6">
        <AudioControl align="right" />
      </div>

      {/* STAGE 1 — Full-Screen Cinematic Finale Scene */}
      <section
        aria-label="Finale illustration: Bantay and Muning playing with their family at sunset"
        className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-[#261B14]"
      >
        {/* Slow Ken Burns Zoom on Finale Artwork */}
        <motion.div
          initial={{ scale: 1.0 }}
          animate={{ scale: 1.07 }}
          transition={{ duration: 18, ease: 'easeOut' }}
          className="absolute inset-0 z-0"
        >
          <SmartImage
            src="images/backgrounds/ending-family-play.webp"
            alt="Golden-hour finale: Bantay and Muning playing joyfully on the front lawn as their Filipino family watches"
            variant="background"
            className="h-full w-full object-cover object-center"
          />
        </motion.div>

        {/* Gentle Top Sky Contrast Scrim & Seamless Bottom Blend into Parchment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-56 bg-gradient-to-b from-ink/50 via-ink/20 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-parchment via-parchment/35 to-transparent"
        />

        {/* Drifting Golden Light Motes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
        >
          {GOLDEN_MOTES.map((m) => (
            <motion.span
              key={m.id}
              animate={{
                opacity: [0.1, 0.85, 0.25, 0.75, 0.1],
                y: [0, -34, -64],
                x: [0, 14, -10],
              }}
              transition={{
                duration: m.duration,
                repeat: Infinity,
                delay: m.delay,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-[#FFE7A3] blur-[1px]"
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
              }}
            />
          ))}
        </div>

        {/* Top Sky Closing Banner — leaves Bantay, Muning & family completely unobstructed */}
        <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-16 text-center sm:pt-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-parchment/35 bg-ink/42 px-5 py-3.5 shadow-xl backdrop-blur-md sm:px-7 sm:py-4"
          >
            <div className="mx-auto mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-marigold/25 px-3 py-0.5 font-ui text-[10px] font-bold tracking-widest text-[#FFE7A3] uppercase sm:text-[11px]">
              <PawPrint className="h-3 w-3" />
              <span>Fin · Chapter 9</span>
            </div>
            <h1 className="font-display text-lg leading-snug font-bold tracking-[0.06em] text-parchment drop-shadow-sm sm:text-2xl sm:tracking-[0.09em]">
              Two paws. One shared home.{' '}
              <span className="text-[#FFD782]">A kinder tomorrow.</span>
            </h1>
          </motion.div>
        </div>

        {/* Subtle Bottom-Edge Scroll Cue */}
        <div className="relative z-10 pb-4">
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 4, 0] }}
            transition={{
              opacity: { delay: 1.2, duration: 0.7 },
              y: { delay: 1.6, duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            onClick={handleManualScrollClick}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/20 bg-parchment/90 px-4 py-1.5 font-ui text-[11px] font-bold text-ink shadow-md backdrop-blur-md transition-colors hover:bg-marigold sm:text-xs"
          >
            <span>Scroll for Story Recap &amp; References</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </section>

      {/* STAGE 2 — Story Complete Section (Recap & References) */}
      <div
        ref={recapSectionRef}
        className="relative z-10 w-full bg-gradient-to-b from-parchment via-[#FAF3E6] to-parchment px-4 pt-12 pb-16 sm:px-6 sm:pt-16"
      >
        <main className="mx-auto max-w-5xl space-y-6">
          {/* Story Complete Header & Journey Recap */}
          <section className="rounded-3xl border-2 border-ink/80 bg-parchment/95 p-6 text-center shadow-[0_20px_54px_-16px_rgba(35,31,32,0.2)] sm:p-9">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-marigold bg-marigold/20 px-4 py-1 font-ui text-xs font-bold tracking-wider text-sepia uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Story Complete</span>
            </div>

            <h2 className="mt-4 font-display text-3xl font-bold tracking-[0.06em] text-ink sm:text-4xl sm:tracking-[0.09em]">
              Two Paws, Two Different Worlds
            </h2>

            <p className="mx-auto mt-3 max-w-2xl font-body text-sm leading-relaxed text-[#2B241F]/85 sm:text-base">
              When history informs empathy, and every discipline works
              together—government, organizations, students, pet owners, and
              communities—every animal can have a safe, healthy place to belong.
            </p>

            {/* 3-Part Journey Recap */}
            <div className="mt-7 grid gap-3.5 text-left sm:grid-cols-3">
              {JOURNEY_STEPS.map((step) => (
                <div
                  key={step.era}
                  className="rounded-2xl border border-ink/15 bg-white/80 p-4"
                >
                  <p className="font-ui text-[11px] font-bold tracking-wide text-teal-slate uppercase">
                    {step.era}
                  </p>
                  <p className="mt-1.5 font-body text-xs leading-relaxed text-[#2B241F]/85">
                    {step.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6 Interdisciplinary Solutions Recap */}
          <section className="rounded-3xl border-2 border-ink/80 bg-parchment/95 p-6 shadow-lg sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold tracking-[0.06em] text-ink sm:text-2xl sm:tracking-[0.08em]">
                  Interdisciplinary Solutions Recap
                </h2>
                <p className="mt-1 font-body text-xs text-[#2B241F]/75 sm:text-sm">
                  Six disciplines working together from Chapter 8 to shift from
                  reactive impounding to lasting prevention.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNotebook}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-ink/20 bg-white/85 px-3.5 py-2 font-ui text-xs font-bold text-ink transition-colors hover:border-teal-slate hover:text-teal-slate"
              >
                <BookOpen className="h-3.5 w-3.5 text-teal-slate" />
                <span>Open Field Notebook</span>
              </button>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {EXPERT_PROFILES.map((expert) => (
                <article
                  key={expert.id}
                  className="flex flex-col rounded-2xl border border-ink/15 bg-white/85 p-4 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-ink/15 bg-[#F4ECDC] p-1">
                      <SmartImage
                        src={expert.image}
                        alt={`${expert.name} — ${expert.discipline}`}
                        variant="card"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-ui text-[11px] font-bold text-teal-slate">
                        {expert.discipline}
                      </p>
                      <h3 className="truncate font-display text-sm font-bold tracking-[0.04em] text-ink">
                        {expert.name}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 font-body text-xs leading-relaxed text-[#2B241F]/85">
                    {expert.keyTakeaway}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Complete References & Action Buttons */}
          <section className="rounded-3xl border-2 border-ink/80 bg-parchment/95 p-6 shadow-lg sm:p-8">
            <div className="flex items-center gap-2">
              <BookMarked className="h-5 w-5 text-sepia" />
              <h2 className="font-display text-xl font-bold tracking-[0.06em] text-ink sm:text-2xl sm:tracking-[0.08em]">
                References &amp; Data Citations
              </h2>
            </div>

            <ul className="mt-4 space-y-2.5">
              {REFERENCES.map((ref) => (
                <li
                  key={ref.id}
                  className="rounded-xl border border-ink/10 bg-[#F7EFE0]/85 px-4 py-3 font-mono text-xs leading-relaxed text-ink/85"
                >
                  {ref.citation}
                </li>
              ))}
            </ul>

            {/* Footer Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-ink/15 pt-6 font-ui">
              <button
                type="button"
                onClick={startStory}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink bg-marigold px-6 py-3 text-sm font-bold text-ink shadow-md transition-all hover:-translate-y-0.5 hover:brightness-105"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Replay Story</span>
              </button>

              <button
                type="button"
                onClick={onOpenChapterMap}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-teal-slate/40 bg-teal-slate/10 px-5 py-3 text-sm font-bold text-teal-slate transition-colors hover:bg-teal-slate hover:text-parchment"
              >
                <Compass className="h-4 w-4" />
                <span>Jump to Chapter Map</span>
              </button>

              <button
                type="button"
                onClick={goToTitle}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink/25 bg-white/85 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink/5"
              >
                <Home className="h-4 w-4" />
                <span>Return to Title</span>
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
