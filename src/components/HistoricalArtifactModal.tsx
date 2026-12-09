import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Newspaper, X } from 'lucide-react';
import { useStory } from '../context/StoryContext';

export interface HistoricalArtifactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HistoricalArtifactModal({
  isOpen,
  onClose,
}: HistoricalArtifactModalProps) {
  const { collectFact } = useStory();

  useEffect(() => {
    if (!isOpen) return;
    collectFact('act-2461');

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collectFact, isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="artifact-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="artifact-title"
        >
          <motion.article
            key="artifact-sheet"
            initial={{ opacity: 0, scale: 0.94, y: 16, rotate: -0.6 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-sepia/70 bg-[#F4E9D4] p-5 font-mono text-ink shadow-[0_24px_60px_rgba(35,31,32,0.55)] sm:p-8"
            style={{
              backgroundImage:
                'radial-gradient(rgba(112,66,20,0.07) 1px, transparent 0), linear-gradient(180deg, rgba(112,66,20,0.06) 0%, rgba(244,233,212,0) 18%, rgba(112,66,20,0.08) 100%)',
              backgroundSize: '18px 18px, 100% 100%',
            }}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close historical newspaper clipping"
              className="absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-sepia/40 bg-[#EAD9BA] text-sepia transition-colors hover:bg-sepia hover:text-parchment"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Masthead */}
            <div className="border-y-2 border-sepia/75 py-2.5 text-center">
              <div className="flex items-center justify-center gap-2 text-[11px] tracking-[0.22em] text-sepia uppercase">
                <Newspaper className="h-3.5 w-3.5" />
                <span>Philippine Archival Clipping</span>
              </div>
              <p className="mt-1 font-serif text-xl font-black tracking-wide text-ink uppercase sm:text-2xl">
                The Manila Public Health Gazette
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-sepia/40 pt-1.5 text-[11px] text-sepia">
                <span>MANILA, PHILIPPINE ISLANDS</span>
                <span className="font-semibold">FEBRUARY 4, 1915</span>
                <span>ACT NO. 2461</span>
              </div>
            </div>

            {/* Headline */}
            <div className="mt-5 text-center">
              <h2
                id="artifact-title"
                className="font-serif text-xl leading-tight font-bold text-ink sm:text-2xl"
              >
                Act No. 2461 Enacted to Curb Rabies Outbreaks
              </h2>
              <p className="mt-1.5 text-xs tracking-wide text-sepia uppercase">
                Health Authorities Authorized to Mandate Muzzling &amp; Restraint of Dogs
              </p>
            </div>

            {/* Newspaper Columns */}
            <div className="mt-5 grid gap-4 border-y border-sepia/35 py-4 text-xs leading-relaxed text-ink/90 sm:grid-cols-2 sm:text-[13px]">
              <p className="first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-3xl first-letter:leading-none first-letter:font-bold first-letter:text-sepia">
                During the American colonial administration, the Philippine
                Legislature passed Act No. 2461 on February 4, 1915, marking a
                formal legal step in regulating roaming dogs and containing
                serious outbreaks of rabies across municipalities.
              </p>
              <p>
                Under the statute, public health authorities were empowered to
                require all dog owners to muzzle or securely restrain their
                animals whenever a dangerous rabies outbreak was declared in a
                locality.
              </p>
            </div>

            {/* Statutory Penalties Box */}
            <div className="mt-5 rounded border border-dashed border-sepia/60 bg-[#EDE0C6]/80 p-4">
              <p className="text-[11px] font-semibold tracking-widest text-sepia uppercase">
                Key Provisions &amp; Penalties — Act No. 2461
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded border border-sepia/25 bg-[#F7EEDB] p-2.5 text-center">
                  <p className="font-serif text-lg font-bold text-sepia">
                    Feb 4, 1915
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink/80">
                    Date Enacted
                  </p>
                </div>
                <div className="rounded border border-sepia/25 bg-[#F7EEDB] p-2.5 text-center">
                  <p className="font-serif text-lg font-bold text-sepia">
                    Up to ₱200
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink/80">
                    Maximum Fine
                  </p>
                </div>
                <div className="rounded border border-sepia/25 bg-[#F7EEDB] p-2.5 text-center">
                  <p className="font-serif text-lg font-bold text-sepia">
                    Up to 6 Mos.
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink/80">
                    Imprisonment (or both)
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-ink/80">
                <span className="font-semibold text-sepia">Historical Context:</span>{' '}
                While Act No. 2461 moved policy beyond the 1800s colonial culling
                measures, it still relied primarily on restriction and penalties
                rather than preventive vaccination, spay/neuter, and animal welfare.
              </p>
            </div>

            {/* Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-slate">
                <CheckCircle2 className="h-4 w-4" />
                <span>Saved to Field Notebook</span>
              </span>

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-sepia bg-sepia px-4 py-1.5 font-sans text-xs font-semibold text-parchment transition-colors hover:bg-ink hover:border-ink"
              >
                Return to Story
              </button>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
