import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  type TargetAndTransition,
  type Transition,
} from 'framer-motion';
import type {
  CharacterAction,
  CharacterReaction,
  CharacterSlot,
} from '../types/story';
import { SmartImage } from './SmartImage';

export interface CharacterSpriteProps {
  character?: CharacterSlot;
  position: 'left' | 'right';
  action?: CharacterAction;
  reaction?: CharacterReaction;
  beatId?: string;
}

function getActionAnimation(
  action: CharacterAction | undefined,
  showSurprised: boolean,
  showSad: boolean,
  active: boolean,
  isLeft: boolean,
): { animate: TargetAndTransition; transition: Transition } {
  const tiltDir = isLeft ? 1 : -1;

  // Brief alert body jolt when surprised
  if (showSurprised) {
    return {
      animate: {
        x: 0,
        y: [0, -11, 0, -4, 0],
        scaleY: [1, 1.035, 0.985, 1.01, 1],
        scaleX: 1,
        rotate: [0, 2.2 * tiltDir, -1 * tiltDir, 0],
      },
      transition: {
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
      },
    };
  }

  // Slow, heavy downward settle / exhale for sad emotional beats
  if (showSad && active) {
    return {
      animate: {
        x: 0,
        y: [0, 5, 7, 5],
        scaleY: [1, 0.984, 0.968, 0.982],
        scaleX: 1,
        rotate: [0, -1.1 * tiltDir, -1.6 * tiltDir, -1.1 * tiltDir],
      },
      transition: {
        duration: 3.4,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    };
  }

  if (!active && action !== 'walk' && action !== 'limp') {
    return {
      animate: { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 },
      transition: { duration: 0.3 },
    };
  }

  switch (action) {
    case 'walk':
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

function SurprisedEmblem({
  isLeft,
  beatId,
}: {
  isLeft: boolean;
  beatId: string;
}) {
  return (
    <motion.div
      key={`surprised-${beatId}`}
      initial={{ opacity: 0, scale: 0, y: 12, rotate: -10 }}
      animate={{
        opacity: [0, 1, 1, 1, 0],
        scale: [0, 1.32, 0.98, 1.04, 0.92],
        y: [12, -10, -4, -6, -12],
        rotate: [-10, 7, -3, 2, 0],
      }}
      transition={{
        duration: 1.9,
        times: [0, 0.14, 0.24, 0.8, 1],
        ease: 'easeOut',
      }}
      aria-hidden="true"
      className={`pointer-events-none absolute top-[3%] z-20 select-none sm:top-[4%] ${
        isLeft ? 'right-[6%] sm:right-[10%]' : 'left-[6%] sm:left-[10%]'
      }`}
    >
      <svg
        width="54"
        height="68"
        viewBox="0 0 54 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-12 w-10 drop-shadow-[0_4px_10px_rgba(35,31,32,0.38)] sm:h-16 sm:w-12"
      >
        <path
          d="M8 14L2 8M46 14L52 8M27 3V9"
          stroke="#FDF8F0"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M8 14L2 8M46 14L52 8M27 3V9"
          stroke="#E89D2C"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M21 15C21 12.2 23.6 10 27 10C30.4 10 33 12.2 33 15L30.5 41.5C30.3 43.3 28.8 44.5 27 44.5C25.2 44.5 23.7 43.3 23.5 41.5L21 15Z"
          fill="#C93B2B"
          stroke="#FDF8F0"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M21 15C21 12.2 23.6 10 27 10C30.4 10 33 12.2 33 15L30.5 41.5C30.3 43.3 28.8 44.5 27 44.5C25.2 44.5 23.7 43.3 23.5 41.5L21 15Z"
          fill="#C93B2B"
          stroke="#231F20"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle
          cx="27"
          cy="56"
          r="5.5"
          fill="#E89D2C"
          stroke="#FDF8F0"
          strokeWidth="4.5"
        />
        <circle
          cx="27"
          cy="56"
          r="5.5"
          fill="#C93B2B"
          stroke="#231F20"
          strokeWidth="2.2"
        />
      </svg>
    </motion.div>
  );
}

function SadAtmosphereEffect({
  isLeft,
  beatId,
}: {
  isLeft: boolean;
  beatId: string;
}) {
  return (
    <>
      {/* Gentle cool slate-blue aura behind upper silhouette */}
      <motion.div
        key={`sad-aura-${beatId}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.35, 0.58, 0.35] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[4%] top-[4%] bottom-[26%] -z-10 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(92, 122, 148, 0.36) 0%, rgba(72, 98, 122, 0.14) 55%, transparent 78%)',
        }}
      />

      {/* Subtle hand-drawn muted slate-blue vertical gloom lines near upper head */}
      <motion.div
        key={`sad-lines-${beatId}`}
        initial={{ opacity: 0, y: -6 }}
        animate={{
          opacity: [0, 0.72, 0.62, 0.72],
          y: [-4, 6, 4, 8],
        }}
        transition={{
          opacity: { duration: 1.2, ease: 'easeOut' },
          y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
        }}
        aria-hidden="true"
        className={`pointer-events-none absolute top-[5%] z-20 select-none sm:top-[6%] ${
          isLeft ? 'right-[8%] sm:right-[12%]' : 'left-[8%] sm:left-[12%]'
        }`}
      >
        <svg
          width="52"
          height="64"
          viewBox="0 0 52 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-12 w-10 drop-shadow-[0_1px_3px_rgba(35,31,32,0.22)] sm:h-14 sm:w-12"
        >
          <defs>
            <linearGradient id={`gloom-${beatId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5C7A94" stopOpacity="0.82" />
              <stop offset="70%" stopColor="#4A657D" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#4A657D" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* 4 delicate hand-drawn tapered vertical gloom strokes */}
          <path
            d="M10 8C9.6 18 10.2 30 9.8 42"
            stroke={`url(#gloom-${beatId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M21 4C20.5 18 21.4 36 20.8 54"
            stroke={`url(#gloom-${beatId})`}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M33 10C32.7 22 33.3 36 32.8 48"
            stroke={`url(#gloom-${beatId})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M43 15C42.6 24 43.1 33 42.8 41"
            stroke={`url(#gloom-${beatId})`}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </>
  );
}

export function CharacterSprite({
  character,
  position,
  action,
  reaction,
  beatId,
}: CharacterSpriteProps) {
  const isLeft = position === 'left';
  const isSadSprite = Boolean(character?.image.includes('bantay-sad'));

  const resolvedAction =
    character?.action ?? (character?.active ? action : undefined);
  const resolvedReaction =
    character?.reaction ?? (character?.active ? reaction : undefined);

  // Safeguard: NEVER show '!' surprised marker when the sprite is bantay-sad.png
  const showSurprised = resolvedReaction === 'surprised' && !isSadSprite;
  const showSad =
    resolvedReaction === 'sad' || (isSadSprite && Boolean(character?.active));

  const hasWalkFrames = Boolean(
    character?.walkFrames &&
      (resolvedAction === 'walk' || resolvedAction === 'limp'),
  );
  const [frameIndex, setFrameIndex] = useState<0 | 1>(0);

  useEffect(() => {
    if (!hasWalkFrames) return;

    let timer: number;
    if (resolvedAction === 'limp') {
      const delay = frameIndex === 0 ? 450 : 850;
      timer = window.setTimeout(() => {
        setFrameIndex((prev) => (prev === 0 ? 1 : 0));
      }, delay);
    } else {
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
    showSurprised,
    showSad,
    Boolean(character?.active),
    isLeft,
  );

  const motionKey = `${beatId ?? 'beat'}-${showSurprised ? 'surprised' : showSad ? 'sad' : resolvedAction ?? 'idle'}`;

  const isRestingLow = character?.placement === 'resting-low';

  return (
    <div
      className={
        isRestingLow
          ? 'pointer-events-none absolute bottom-[120px] left-[22%] z-10 flex h-[32dvh] max-h-[340px] w-[52vw] max-w-[380px] -translate-x-1/4 items-end justify-center sm:bottom-[140px] sm:left-[30%] sm:h-[36dvh] md:bottom-[152px] md:left-[32%]'
          : `pointer-events-none absolute bottom-[155px] z-10 flex h-[44dvh] max-h-[500px] w-[42vw] max-w-[340px] items-end sm:bottom-[175px] sm:h-[52dvh] sm:w-[34vw] md:bottom-[182px] md:h-[56dvh] md:max-w-[380px] ${
              isLeft
                ? 'left-[2vw] justify-start sm:left-[6vw] lg:left-[11vw]'
                : 'right-[2vw] justify-end sm:right-[6vw] lg:right-[11vw]'
            }`
      }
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
              opacity: 1,
              x: 0,
              scale: character.active ? 1.02 : 0.96,
              filter: character.active
                ? 'brightness(1) saturate(1) drop-shadow(0 14px 26px rgba(20,18,18,0.34))'
                : 'brightness(0.76) saturate(0.72) drop-shadow(0 6px 14px rgba(20,18,18,0.22))',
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
            className="relative flex h-full w-full items-end justify-center"
          >
            {showSurprised && (
              <SurprisedEmblem
                isLeft={isLeft}
                beatId={beatId ?? character.id}
              />
            )}

            {showSad && (
              <SadAtmosphereEffect
                isLeft={isLeft}
                beatId={beatId ?? character.id}
              />
            )}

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
