import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookMarked, CheckCircle2, Lightbulb, X } from 'lucide-react';
import { useStory } from '../context/StoryContext';
import { FACT_CARDS } from '../data/chapters';

export interface FactModalProps {
  factId: string | null;
  onClose: () => void;
}

export function FactModal({ factId, onClose }: FactModalProps) {
  const { collectFact } = useStory();
  const fact = factId ? FACT_CARDS.find((f) => f.id === factId) ?? null : null;

  useEffect(() => {
    if (!fact) return;
    collectFact(fact.id);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collectFact, fact, onClose]);

  return (
    <AnimatePresence>
      {fact && (
        <motion.div
          key="fact-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fact-modal-title"
        >
          <motion.div
            key={fact.id}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-ink bg-parchment shadow-[0_24px_60px_rgba(35,31,32,0.4)]"
          >
            {/* Accent Top Strip */}
            <div className="flex items-center justify-between border-b border-ink/15 bg-marigold/20 px-6 py-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-marigold text-ink">
                  <Lightbulb className="h-4 w-4" />
                </span>
                <span className="font-serif text-sm font-bold tracking-wide text-ink">
                  Did You Know?
                </span>
                <span className="rounded-full bg-ink/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sepia">
                  Ch. {fact.chapter}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close fact card"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              <div className="rounded-xl border border-marigold/50 bg-marigold/10 px-4 py-3 text-center">
                <p className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                  {fact.stat}
                </p>
              </div>

              <h3
                id="fact-modal-title"
                className="mt-4 font-serif text-lg font-bold text-ink sm:text-xl"
              >
                {fact.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-ink/85 sm:text-[15px]">
                {fact.body}
              </p>

              {/* Citation */}
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-ink/10 bg-[#F4ECDC] px-3.5 py-2.5 font-mono text-xs text-sepia">
                <BookMarked className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>Source: {fact.source}</span>
              </div>

              {/* Footer */}
              <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-slate">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Saved to Field Notebook</span>
                </span>

                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-parchment transition-colors hover:bg-teal-slate"
                >
                  Continue Reading
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
