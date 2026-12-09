import { motion } from 'framer-motion';
import {
  Award,
  BookMarked,
  BookOpen,
  Home,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { EXPERT_PROFILES, FACT_CARDS } from '../data/chapters';
import { REFERENCES } from '../data/references';
import { AudioControl } from './AudioControl';
import { SmartImage } from './SmartImage';

export interface EndingSummaryScreenProps {
  onOpenNotebook: () => void;
}

export function EndingSummaryScreen({
  onOpenNotebook,
}: EndingSummaryScreenProps) {
  const { startStory, goToTitle } = useStory();
  const totalFacts = FACT_CARDS.length;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-parchment">
      {/* Golden-Hour Sunset Background */}
      <div className="absolute inset-0 z-0">
        <SmartImage
          src="images/backgrounds/bg-sunset-better.webp"
          alt="Neighborhood at sunset — a better tomorrow"
          variant="background"
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-marigold/30 via-parchment/85 to-parchment/95 backdrop-blur-[2px]"
        />
      </div>

      {/* Top-Right Soundtrack Control */}
      <div className="absolute top-4 right-4 z-30 sm:top-6 sm:right-6">
        <AudioControl align="right" />
      </div>

      {/* Internally Scrollable Summary Container */}
      <div className="relative z-10 h-full w-full overflow-y-auto px-4 pt-16 pb-10 sm:px-6 sm:pt-18 sm:pb-12">
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-5xl space-y-6"
      >
        {/* Hero Banner */}
        <section className="rounded-3xl border-2 border-ink/80 bg-parchment/95 p-6 text-center shadow-[0_24px_60px_-16px_rgba(35,31,32,0.35)] backdrop-blur-md sm:p-9">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-marigold bg-marigold/20 px-4 py-1 font-ui text-xs font-bold tracking-wider text-sepia uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Story Complete · Chapter 9</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-[0.06em] text-ink sm:text-4xl sm:tracking-[0.08em] md:text-5xl md:tracking-[0.1em]">
            Two Paws, One Shared World
          </h1>

          <p className="mx-auto mt-3 max-w-2xl font-body text-sm leading-relaxed text-[#2B241F]/85 sm:text-base">
            When history informs empathy, and every discipline works together—
            government, organizations, students, pet owners, and communities—
            every animal can have a safe, healthy place to belong.
          </p>

          {/* Field Notebook Reference Pill */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-teal-slate/40 bg-teal-slate/10 px-5 py-2.5">
              <Award className="h-5 w-5 text-teal-slate" />
              <div className="text-left">
                <p className="font-ui text-[11px] font-bold tracking-wide text-teal-slate uppercase">
                  Field Notebook
                </p>
                <p className="font-display text-lg font-bold tracking-[0.04em] text-ink">
                  {totalFacts} Research Facts &amp; Citations
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenNotebook}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-ink/25 bg-white/85 px-4 py-3 text-xs font-semibold text-ink transition-colors hover:border-teal-slate hover:text-teal-slate sm:text-sm"
            >
              <BookOpen className="h-4 w-4 text-teal-slate" />
              <span>Review Field Notebook</span>
            </button>
          </div>
        </section>

        {/* 6-Card Interdisciplinary Solutions Recap */}
        <section className="rounded-3xl border-2 border-ink/80 bg-parchment/95 p-6 shadow-xl backdrop-blur-md sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold tracking-[0.06em] text-ink sm:text-2xl sm:tracking-[0.08em]">
                Interdisciplinary Solutions Recap
              </h2>
              <p className="mt-1 font-body text-xs text-[#2B241F]/75 sm:text-sm">
                How six disciplines unite to solve the stray animal crisis from
                prevention to policy.
              </p>
            </div>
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

        {/* Complete References List */}
        <section className="rounded-3xl border-2 border-ink/80 bg-parchment/95 p-6 shadow-xl backdrop-blur-md sm:p-8">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-sepia" />
            <h2 className="font-display text-xl font-bold tracking-[0.06em] text-ink sm:text-2xl sm:tracking-[0.08em]">
              References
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

          {/* Action Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-ink/15 pt-6">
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
              onClick={goToTitle}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink/25 bg-white/85 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink/5"
            >
              <Home className="h-4 w-4" />
              <span>Back to Title</span>
            </button>
          </div>
        </section>
      </motion.main>
      </div>
    </div>
  );
}
