import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, PawPrint } from 'lucide-react';

export interface LoadingScreenProps {
  isVisible: boolean;
  progress: number;
}

export function LoadingScreen({ isVisible, progress }: LoadingScreenProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="storybook-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-parchment px-6 text-center text-ink"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 40%, rgba(232, 157, 44, 0.14) 0%, rgba(253, 248, 240, 0.96) 65%)',
          }}
          role="status"
          aria-live="polite"
          aria-label="Loading storybook scenes and soundtrack"
        >
          {/* Gentle Animated Emblem */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex h-18 w-18 items-center justify-center rounded-2xl border-2 border-ink/25 bg-white/80 shadow-md"
          >
            <BookOpen className="h-8 w-8 text-teal-slate" />
            <span className="absolute -right-2 -bottom-2 flex h-7 w-7 items-center justify-center rounded-full border border-ink/25 bg-marigold text-ink shadow-xs">
              <PawPrint className="h-3.5 w-3.5" />
            </span>
          </motion.div>

          {/* Storybook Title */}
          <h1 className="mt-6 font-display text-2xl font-bold tracking-[0.08em] text-ink sm:text-3xl sm:tracking-[0.1em]">
            Two Paws, Two Different Worlds
          </h1>

          <p className="mt-2 font-body text-xs italic text-[#2B241F]/70 sm:text-sm">
            Opening the storybook &amp; tuning the soundtrack&hellip;
          </p>

          {/* Subtle Progress Bar */}
          <div className="mt-6 w-full max-w-xs">
            <div className="h-2 w-full overflow-hidden rounded-full border border-ink/15 bg-ink/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(8, progress)}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-teal-slate via-teal-slate to-marigold"
              />
            </div>
            <p className="mt-2 font-ui text-[11px] font-bold tracking-wider text-sepia/75">
              {progress}%
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
