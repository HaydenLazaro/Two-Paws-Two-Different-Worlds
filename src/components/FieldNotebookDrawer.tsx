import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookMarked, BookOpen, X } from 'lucide-react';
import { FACT_CARDS } from '../data/chapters';

export interface FieldNotebookDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FieldNotebookDrawer({
  isOpen,
  onClose,
}: FieldNotebookDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="notebook-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-ink/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notebook-drawer-title"
        >
          <motion.aside
            key="notebook-panel"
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
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-slate text-parchment">
                    <BookOpen className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2
                      id="notebook-drawer-title"
                      className="font-display text-lg font-bold tracking-[0.06em] text-ink"
                    >
                      Field Notebook
                    </h2>
                    <p className="text-xs text-ink/65">
                      Historical records, public health data &amp; citations
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Field Notebook"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Always-Open Reference Guide */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {FACT_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="rounded-xl border border-ink/20 bg-white/85 p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-marigold/25 px-2.5 py-0.5 font-ui text-[11px] font-bold text-sepia">
                      Chapter {card.chapter}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold tracking-[0.05em] text-ink">
                    {card.title}
                  </h3>

                  <p className="mt-1 font-display text-sm font-bold tracking-[0.04em] text-teal-slate">
                    {card.stat}
                  </p>

                  <p className="mt-2 font-body text-xs leading-relaxed text-[#2B241F]">
                    {card.body}
                  </p>

                  <div className="mt-3 flex items-start gap-1.5 border-t border-ink/10 pt-2.5 font-mono text-[11px] text-sepia">
                    <BookMarked className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{card.source}</span>
                  </div>
                </article>
              ))}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
