import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  Sparkles,
  Users,
} from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { EXPERT_PROFILES } from '../data/chapters';
import type { ExpertProfile } from '../types/story';
import { SmartImage } from './SmartImage';

export interface Chapter8CouncilHubProps {
  onOpenFact?: (factId: string) => void;
}

export function Chapter8CouncilHub({ onOpenFact }: Chapter8CouncilHubProps) {
  const { consultedExperts, consultExpert, nextBeat, collectFact } = useStory();
  const [selectedExpert, setSelectedExpert] = useState<ExpertProfile | null>(
    null,
  );

  const totalExperts = EXPERT_PROFILES.length;
  const consultedCount = EXPERT_PROFILES.filter((expert) =>
    consultedExperts.includes(expert.id),
  ).length;
  const allConsulted = consultedCount === totalExperts;
  const progressPercent = Math.round((consultedCount / totalExperts) * 100);

  const handleSelectExpert = (expert: ExpertProfile) => {
    consultExpert(expert.id);
    setSelectedExpert(expert);
  };

  const handleOpenSmartFact = () => {
    collectFact('smart-shelters-2025');
    onOpenFact?.('smart-shelters-2025');
  };

  return (
    <div className="flex h-full flex-col justify-between gap-3 py-1">
      {/* Council Header & Progress */}
      <div className="rounded-2xl border-2 border-ink/80 bg-parchment/95 px-4 py-3 shadow-md backdrop-blur-md sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-teal-slate" />
              <h2 className="font-display text-base font-bold tracking-[0.06em] text-ink sm:text-lg">
                Barangay Hall Council: Different Minds, One Goal
              </h2>
            </div>
            <p className="mt-0.5 font-body text-xs text-[#2B241F]/80 sm:text-sm">
              Word spread fast. By evening, six new friends arrived at the
              barangay hall, each one carrying a different skill. Click any
              specialist to hear their plan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onOpenFact && (
              <button
                type="button"
                onClick={handleOpenSmartFact}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink bg-marigold px-3 py-1 text-[11px] font-bold text-ink transition-colors hover:brightness-105"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Did You Know?</span>
              </button>
            )}
            <span className="rounded-full bg-teal-slate/15 px-3 py-1 font-ui text-xs font-bold text-teal-slate">
              {consultedCount}/{totalExperts} Disciplines Consulted
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-ink/10">
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="h-full rounded-full bg-teal-slate"
          />
        </div>
      </div>

      {/* Main Content: Either 6-Expert Grid OR Selected Expert Detail */}
      <div className="relative flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {selectedExpert ? (
            <motion.div
              key={selectedExpert.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.24 }}
              className="flex min-h-full flex-col justify-between rounded-2xl border-2 border-ink bg-parchment/95 p-4 shadow-lg backdrop-blur-md sm:p-6"
            >
              <div className="grid gap-4 sm:grid-cols-[160px_1fr] md:grid-cols-[200px_1fr]">
                {/* Portrait */}
                <div className="flex flex-col items-center">
                  <div className="h-36 w-36 overflow-hidden rounded-2xl border-2 border-teal-slate/40 bg-[#F3E9D6] p-1.5 sm:h-44 sm:w-44">
                    <SmartImage
                      src={selectedExpert.image}
                      alt={`${selectedExpert.name} — ${selectedExpert.discipline}`}
                      variant="character"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-slate px-2.5 py-0.5 text-[11px] font-semibold text-parchment">
                    <Check className="h-3 w-3" />
                    Consulted
                  </span>
                </div>

                {/* Speech & Takeaway */}
                <div className="flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold tracking-[0.06em] text-ink sm:text-xl">
                      {selectedExpert.name}
                    </h3>
                    <span className="rounded-full border border-teal-slate/30 bg-teal-slate/10 px-2.5 py-0.5 font-ui text-[11px] font-bold text-teal-slate">
                      {selectedExpert.discipline}
                    </span>
                  </div>

                  <blockquote className="mt-2.5 font-body text-xs leading-relaxed text-[#2B241F] sm:text-sm sm:leading-relaxed">
                    &ldquo;{selectedExpert.speech}&rdquo;
                  </blockquote>

                  <div className="mt-3 rounded-xl border border-marigold/60 bg-marigold/15 px-3.5 py-2.5">
                    <p className="flex items-center gap-1.5 font-ui text-[11px] font-bold tracking-wide text-sepia uppercase">
                      <Sparkles className="h-3.5 w-3.5" />
                      Key Takeaway
                    </p>
                    <p className="mt-1 font-body text-xs font-medium text-[#2B241F]">
                      {selectedExpert.keyTakeaway}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedExpert(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink/25 bg-parchment px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-ink/5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to All 6 Specialists</span>
                </button>

                <button
                  type="button"
                  onClick={nextBeat}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-ink bg-marigold px-4 py-1.5 text-xs font-bold text-ink shadow-sm transition-transform hover:scale-[1.02]"
                >
                  <span>Continue to Chapter 9</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="expert-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
            >
              {EXPERT_PROFILES.map((expert) => {
                const isConsulted = consultedExperts.includes(expert.id);

                return (
                  <motion.button
                    key={expert.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectExpert(expert)}
                    className={`group relative flex cursor-pointer flex-col items-center rounded-2xl border-2 p-3 text-center shadow-md backdrop-blur-md transition-colors sm:p-4 ${
                      isConsulted
                        ? 'border-teal-slate bg-parchment/95'
                        : 'border-ink/70 bg-parchment/90 hover:border-marigold hover:bg-parchment'
                    }`}
                  >
                    {isConsulted && (
                      <span
                        title="Consulted"
                        className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-teal-slate text-parchment shadow-xs"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}

                    <div className="h-20 w-20 overflow-hidden rounded-xl border border-ink/15 bg-[#F4ECDC] p-1 sm:h-24 sm:w-24">
                      <SmartImage
                        src={expert.image}
                        alt={`${expert.name} — ${expert.discipline}`}
                        variant="card"
                        className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>

                    <p className="mt-2 font-display text-xs font-bold tracking-[0.04em] text-ink sm:text-sm">
                      {expert.name}
                    </p>
                    <p className="mt-0.5 line-clamp-1 font-ui text-[10px] font-bold text-teal-slate sm:text-[11px]">
                      {expert.discipline}
                    </p>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Action Bar — Always Enabled */}
      {!selectedExpert && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/80 bg-parchment/95 px-4 py-2.5 shadow-md backdrop-blur-md">
          <p className="text-xs font-medium text-ink/75">
            {allConsulted
              ? 'All six perspectives heard! Ready to unite the community.'
              : 'Explore any specialist above, or continue whenever you are ready.'}
          </p>

          <button
            type="button"
            onClick={nextBeat}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink bg-marigold px-4 py-2 text-xs font-bold text-ink shadow-md transition-all hover:brightness-105 sm:text-sm"
          >
            <span>Continue to Chapter 9 &rarr;</span>
          </button>
        </div>
      )}
    </div>
  );
}
