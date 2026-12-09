import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  type TargetAndTransition,
  type Transition,
} from 'framer-motion';
import type { CharacterAction, CharacterSlot } from '../types/story';
import { SmartImage } from './SmartImage';

export interface CharacterSpriteProps {
  character?: CharacterSlot;
  position: 'left' | 'right';
  action?: CharacterAction;
  beatId?: string;
}

function getActionAnimation(
  action: CharacterAction | undefined,
  active: boolean,
  isLeft: boolean,
): { animate: TargetAndTransition; transition: Transition } {
  if (!active && action !== 'walk' && action !== 'limp') {
    return {
      animate: { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 },
      transition: { duration: 0.3 },
    };
  }

  const tiltDir = isLeft ? 1 : -1;

  switch (action) {
    case 'walk':
      // Grounded quadruped stride: smooth horizontal glide along ground plane + subtle step bob
      return {
        animate: {
          x: isLeft ? [-42, 0] : [42, 0],
          y: [0, -4, 0, -4, 0],
          rotate: [-0.8 * tiltDir, 0.8 * tiltDir, -0.8 * tiltDir, 0.6 * tiltDir, 0],
          scaleX: 1,
          scaleY: 1,
        },
        transition: {
          x: { duration: 1.5, ease: [0.22, 1, 0.36, 1] },
          y: { duration: 0.76, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 0.76, repeat: Infinity, ease: 'easeInOut' },
        },
      };

    case 'limp':
      // Slow asymmetric limping gait with gentle dip on the injured step
      return {
        animate: {
          x: isLeft ? [-34, -18, -12, 0] : [34, 18, 12, 0],
          y: [0, 4, 0, 5, 0],
          rotate: [0, -1.8 * tiltDir, -0.4 * tiltDir, -2.1 * tiltDir, 0],
          scaleX: 1,
          scaleY: [1, 0.975, 1, 0.97, 1],
        },
        transition: {
          x: { duration: 2.6, ease: 'easeInOut' },
          y: {
            duration: 1.3,
            times: [0, 0.32, 0.55, 0.82, 1],
            repeat: Infinity,
            ease: 'easeInOut',
          },
          rotate: {
            duration: 1.3,
            times: [0, 0.32, 0.55, 0.82, 1],
            repeat: Infinity,
            ease: 'easeInOut',
          },
          scaleY: {
            duration: 1.3,
            times: [0, 0.32, 0.55, 0.82, 1],
            repeat: Infinity,
            ease: 'easeInOut',
          },
        },
      };

    case 'wag':
      // Grounded lively tail-area micro-shift anchored firmly at the paws
      return {
        animate: {
          x: 0,
          y: [0, -2.5, 0, -2, 0],
          scaleX: [1, 1.015, 0.992, 1.014, 1],
          scaleY: [1, 1.008, 0.996, 1.006, 1],
          rotate: [0, 0.8 * tiltDir, -0.5 * tiltDir, 0.7 * tiltDir, 0],
        },
        transition: {
          duration: 1.25,
          repeat: Infinity,
          repeatDelay: 0.25,
          ease: 'easeInOut',
        },
      };

    case 'hop':
      return {
        animate: {
          x: 0,
          y: [0, -14, 0, -5, 0],
          scaleY: [1, 1.04, 0.97, 1.01, 1],
          scaleX: 1,
          rotate: 0,
        },
        transition: {
          duration: 0.62,
          ease: [0.22, 1, 0.36, 1],
        },
      };

    case 'droop':
      // Smooth subtle downward settle of upper body anchored at paws
      return {
        animate: {
          x: 0,
          y: [0, 6],
          scaleY: [1, 0.965],
          scaleX: 1,
          rotate: [0, -1.6 * tiltDir],
        },
        transition: {
          duration: 0.75,
          ease: 'easeOut',
        },
      };

    case 'perk-up':
      // Quick natural alert upward lift
      return {
        animate: {
          x: 0,
          y: [0, -7, -2],
          scaleY: [1, 1.03, 1.01],
          scaleX: 1,
          rotate: [0, 2.2 * tiltDir, 1 * tiltDir],
        },
        transition: {
          duration: 0.48,
          ease: [0.22, 1, 0.36, 1],
        },
      };

    case 'nod':
      return {
        animate: {
          x: 0,
          y: [0, -3.5, 0, -2, 0],
          scaleY: [1, 1.012, 1],
          scaleX: 1,
          rotate: [0, 0.8 * tiltDir, 0],
        },
        transition: {
          duration: 0.75,
          ease: 'easeInOut',
        },
      };

    default:
      // Subtle grounded breathing anchored at the paws
      return {
        animate: {
          x: 0,
          y: 0,
          scaleY: [1, 1.012, 1],
          scaleX: [1, 0.996, 1],
          rotate: 0,
        },
        transition: {
          duration: 3.6,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      };
  }
}

export function CharacterSprite({
  character,
  position,
  action,
  beatId,
}: CharacterSpriteProps) {
  const isLeft = position === 'left';
  const resolvedAction =
    character?.action ?? (character?.active ? action : undefined);

  const hasWalkFrames = Boolean(
    character?.walkFrames &&
      (resolvedAction === 'walk' || resolvedAction === 'limp'),
  );
  const [frameIndex, setFrameIndex] = useState<0 | 1>(0);

  // Swap cleanly between 2 stride frames when walkFrames are supplied
  useEffect(() => {
    if (!hasWalkFrames) return;

    let timer: number;
    if (resolvedAction === 'limp') {
      // Asymmetric ~650ms average timing (450ms / 850ms) for realistic limp
      const delay = frameIndex === 0 ? 450 : 850;
      timer = window.setTimeout(() => {
        setFrameIndex((prev) => (prev === 0 ? 1 : 0));
      }, delay);
    } else {
      // ~380ms rhythmic stride for walking
      timer = window.setTimeout(() => {
        setFrameIndex((prev) => (prev === 0 ? 1 : 0));
      }, 380);
    }

    return () => window.clearTimeout(timer);
  }, [frameIndex, hasWalkFrames, resolvedAction]);

  const activeImageSrc =
    hasWalkFrames && character?.walkFrames
      ? character.walkFrames[frameIndex]
      : character?.image ?? '';

  const actionMotion = getActionAnimation(
    resolvedAction,
    Boolean(character?.active),
    isLeft,
  );

  const motionKey =
    resolvedAction &&
    resolvedAction !== 'wag' &&
    resolvedAction !== 'walk' &&
    resolvedAction !== 'limp'
      ? `${beatId ?? 'beat'}-${resolvedAction}`
      : `${beatId ?? 'beat'}-${resolvedAction ?? 'idle'}`;

  return (
    <div
      className={`pointer-events-none absolute bottom-[155px] z-10 flex h-[44dvh] max-h-[500px] w-[42vw] max-w-[340px] items-end sm:bottom-[175px] sm:h-[52dvh] sm:w-[34vw] md:bottom-[182px] md:h-[56dvh] md:max-w-[380px] ${
        isLeft
          ? 'left-[2vw] justify-start sm:left-[6vw] lg:left-[11vw]'
          : 'right-[2vw] justify-end sm:right-[6vw] lg:right-[11vw]'
      }`}
    >
      <AnimatePresence mode="wait">
        {character && (
          <motion.div
            key={`${character.id}-${character.image}`}
            initial={{
              opacity: 0,
              x: isLeft ? -28 : 28,
              scale: 0.95,
            }}
            animate={{
              opacity: character.active ? 1 : 0.68,
              x: 0,
              scale: character.active ? 1.02 : 0.96,
              filter: character.active
                ? 'grayscale(0%) drop-shadow(0 14px 26px rgba(20,18,18,0.34))'
                : 'grayscale(35%) drop-shadow(0 6px 14px rgba(20,18,18,0.22))',
            }}
            exit={{
              opacity: 0,
              x: isLeft ? -18 : 18,
              scale: 0.95,
            }}
            transition={{
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: 'bottom center' }}
            className="flex h-full w-full items-end justify-center"
          >
            <motion.div
              key={motionKey}
              animate={actionMotion.animate}
              transition={actionMotion.transition}
              style={{ transformOrigin: 'bottom center' }}
              className="flex h-full w-full items-end justify-center"
            >
              <SmartImage
                src={activeImageSrc}
                alt={`${character.name} (${activeImageSrc.split('/').pop()?.replace(/\.[^.]+$/, '').replaceAll('-', ' ') ?? 'character sprite'})`}
                variant="character"
                className="max-h-full max-w-full object-contain object-bottom select-none"
                placeholderClassName="h-[72%] w-[86%] self-end"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
