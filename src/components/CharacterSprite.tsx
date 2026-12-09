import { AnimatePresence, motion } from 'framer-motion';
import type { CharacterSlot } from '../types/story';
import { SmartImage } from './SmartImage';

export interface CharacterSpriteProps {
  character?: CharacterSlot;
  position: 'left' | 'right';
}

export function CharacterSprite({ character, position }: CharacterSpriteProps) {
  const isLeft = position === 'left';

  return (
    <div
      className={`pointer-events-none absolute bottom-[25%] z-10 flex h-[54%] w-[34%] max-w-[280px] items-end sm:bottom-[23%] sm:h-[58%] sm:w-[30%] ${
        isLeft
          ? 'left-[4%] justify-start sm:left-[6%]'
          : 'right-[4%] justify-end sm:right-[6%]'
      }`}
    >
      <AnimatePresence mode="wait">
        {character && (
          <motion.div
            key={`${character.id}-${character.image}`}
            initial={{
              opacity: 0,
              x: isLeft ? -24 : 24,
              scale: 0.94,
            }}
            animate={{
              opacity: character.active ? 1 : 0.65,
              x: 0,
              scale: character.active ? 1.03 : 0.97,
              filter: character.active
                ? 'grayscale(0%) drop-shadow(0 12px 24px rgba(35,31,32,0.28))'
                : 'grayscale(35%) drop-shadow(0 6px 14px rgba(35,31,32,0.18))',
            }}
            exit={{
              opacity: 0,
              x: isLeft ? -16 : 16,
              scale: 0.94,
            }}
            transition={{
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex h-full w-full items-end justify-center origin-bottom"
          >
            <motion.div
              animate={
                character.active
                  ? { y: [0, -4, 0] }
                  : { y: 0 }
              }
              transition={
                character.active
                  ? {
                      duration: 3.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
                  : { duration: 0.3 }
              }
              className="flex h-full w-full items-end justify-center"
            >
              <SmartImage
                src={character.image}
                alt={`${character.name} (${character.image.split('/').pop()?.replace(/\.[^.]+$/, '').replaceAll('-', ' ') ?? 'character sprite'})`}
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
