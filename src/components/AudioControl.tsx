import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Music, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import { AUDIO_TRACKS, type TrackSelection } from '../data/audio';

export interface AudioControlProps {
  align?: 'left' | 'right';
}

export function AudioControl({ align = 'right' }: AudioControlProps) {
  const {
    isMuted,
    volume,
    selectedTrack,
    activeTrack,
    unavailableTracks,
    toggleMute,
    setVolume,
    setSelectedTrack,
    unlockAudio,
  } = useAudio();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (selection: TrackSelection) => {
    setSelectedTrack(selection);
  };

  const displayVolumePercent = isMuted ? 0 : Math.round(volume * 100);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Compact Pill */}
      <div className="inline-flex items-center rounded-full border border-ink/20 bg-parchment/90 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute soundtrack' : 'Mute soundtrack'}
          title={isMuted ? 'Unmute soundtrack' : 'Mute soundtrack'}
          className="inline-flex cursor-pointer items-center justify-center rounded-l-full py-1.5 pr-2 pl-3 text-ink transition-colors hover:text-teal-slate"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5 text-ink/55" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-teal-slate" />
          )}
        </button>

        <span aria-hidden="true" className="h-3.5 w-px bg-ink/15" />

        <button
          type="button"
          onClick={() => {
            unlockAudio();
            setIsOpen((prev) => !prev);
          }}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          title="Select soundtrack & volume"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-r-full py-1.5 pr-3 pl-2 text-xs font-semibold text-ink transition-colors hover:text-teal-slate"
        >
          <Music className="h-3.5 w-3.5 text-marigold" />
          <span className="hidden max-w-[115px] truncate md:inline">
            {selectedTrack === 'auto' ? activeTrack.title : activeTrack.title}
          </span>
        </button>
      </div>

      {/* Dropdown Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="audio-menu"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            role="menu"
            className={`absolute top-full z-50 mt-2 w-64 rounded-2xl border-2 border-ink/80 bg-parchment/98 p-3 text-left shadow-[0_18px_40px_rgba(35,31,32,0.3)] backdrop-blur-md ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="mb-2 flex items-center justify-between border-b border-ink/10 pb-2">
              <span className="font-display text-xs font-bold tracking-[0.06em] text-ink">
                Storybook Soundtrack
              </span>
              <span className="font-ui text-[10px] font-bold text-ink/55">
                {isMuted ? 'Muted' : `${displayVolumePercent}%`}
              </span>
            </div>

            {/* Auto Option */}
            <button
              type="button"
              role="menuitemradio"
              aria-checked={selectedTrack === 'auto'}
              onClick={() => handleSelect('auto')}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors ${
                selectedTrack === 'auto'
                  ? 'bg-teal-slate/15 text-ink'
                  : 'text-ink/80 hover:bg-ink/5'
              }`}
            >
              <div className="min-w-0 pr-2">
                <p className="flex items-center gap-1.5 text-xs font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-marigold" />
                  <span>Auto (Match Chapter)</span>
                </p>
                <p className="truncate font-ui text-[10px] text-ink/55">
                  Now: {activeTrack.title}
                </p>
              </div>
              {selectedTrack === 'auto' && (
                <Check className="h-3.5 w-3.5 shrink-0 text-teal-slate" />
              )}
            </button>

            <div className="my-2 h-px bg-ink/10" />

            {/* 4 Manual Track Options */}
            <div className="space-y-1">
              {AUDIO_TRACKS.map((track) => {
                const isSelected = selectedTrack === track.id;
                const isMissing = unavailableTracks.includes(track.id);

                return (
                  <button
                    key={track.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => handleSelect(track.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-teal-slate/15 text-ink'
                        : 'text-ink/80 hover:bg-ink/5'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-semibold">
                        {track.title}
                      </p>
                      <p className="font-ui text-[10px] text-ink/55">
                        {track.contextLabel}
                        {isMissing ? ' · Coming soon' : ''}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-teal-slate" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Volume Slider */}
            <div className="mt-3 border-t border-ink/10 pt-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-ink/75">
                <label htmlFor="ost-volume-slider">Volume</label>
                <span className="font-ui text-[10px] font-bold">
                  {displayVolumePercent}%
                </span>
              </div>
              <input
                id="ost-volume-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-ink/15 accent-teal-slate"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
