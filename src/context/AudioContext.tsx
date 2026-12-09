import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  getAudioTrackById,
  getDefaultTrackForStory,
  type AudioTrack,
  type TrackId,
  type TrackSelection,
} from '../data/audio';
import { useStory } from './StoryContext';

const AUDIO_STORAGE_KEY = 'gerphis_storyboard_audio_v1';
const CROSSFADE_HALF_MS = 200; // 200ms fade out + 200ms fade in = 400ms smooth crossfade

interface PersistedAudioState {
  isMuted: boolean;
  volume: number;
  selectedTrack: TrackSelection;
}

export interface AudioContextValue {
  isMuted: boolean;
  volume: number;
  selectedTrack: TrackSelection;
  activeTrack: AudioTrack;
  isPlaying: boolean;
  hasUnlockedAudio: boolean;
  unavailableTracks: TrackId[];
  toggleMute: () => void;
  setVolume: (nextVolume: number) => void;
  setSelectedTrack: (selection: TrackSelection) => void;
  unlockAudio: () => void;
}

const DEFAULT_AUDIO_STATE: PersistedAudioState = {
  isMuted: false,
  volume: 0.4,
  selectedTrack: 'auto',
};

function isValidSelection(value: unknown): value is TrackSelection {
  return (
    value === 'auto' ||
    value === 'neighborhood' ||
    value === 'history' ||
    value === 'somber' ||
    value === 'hope'
  );
}

function loadInitialAudioState(): PersistedAudioState {
  if (typeof window === 'undefined') return DEFAULT_AUDIO_STATE;
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return DEFAULT_AUDIO_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedAudioState>;
    const isMuted =
      typeof parsed.isMuted === 'boolean'
        ? parsed.isMuted
        : DEFAULT_AUDIO_STATE.isMuted;
    const volume =
      typeof parsed.volume === 'number' && !Number.isNaN(parsed.volume)
        ? Math.min(1, Math.max(0, parsed.volume))
        : DEFAULT_AUDIO_STATE.volume;
    const selectedTrack = isValidSelection(parsed.selectedTrack)
      ? parsed.selectedTrack
      : DEFAULT_AUDIO_STATE.selectedTrack;
    return { isMuted, volume, selectedTrack };
  } catch {
    return DEFAULT_AUDIO_STATE;
  }
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const { view, currentChapterId } = useStory();
  const [persisted, setPersisted] = useState<PersistedAudioState>(
    loadInitialAudioState,
  );
  const [hasUnlockedAudio, setHasUnlockedAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [unavailableTracks, setUnavailableTracks] = useState<TrackId[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrackIdRef = useRef<TrackId | null>(null);
  const fadeFrameRef = useRef<number | null>(null);
  const volumeRef = useRef(persisted.volume);
  const isMutedRef = useRef(persisted.isMuted);
  const hasUnlockedRef = useRef(hasUnlockedAudio);

  useEffect(() => {
    volumeRef.current = persisted.volume;
  }, [persisted.volume]);

  useEffect(() => {
    isMutedRef.current = persisted.isMuted;
  }, [persisted.isMuted]);

  useEffect(() => {
    hasUnlockedRef.current = hasUnlockedAudio;
  }, [hasUnlockedAudio]);

  // Persist audio preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage errors
    }
  }, [persisted]);

  const resolvedTrackId: TrackId =
    persisted.selectedTrack === 'auto'
      ? getDefaultTrackForStory(view, currentChapterId)
      : persisted.selectedTrack;

  const activeTrack = useMemo(
    () => getAudioTrackById(resolvedTrackId),
    [resolvedTrackId],
  );

  const cancelFade = useCallback(() => {
    if (fadeFrameRef.current !== null) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const animateVolume = useCallback(
    (
      audio: HTMLAudioElement,
      from: number,
      to: number,
      durationMs: number,
      onComplete?: () => void,
    ) => {
      cancelFade();
      const start = performance.now();
      const safeFrom = Math.min(1, Math.max(0, from));
      const safeTo = Math.min(1, Math.max(0, to));

      if (durationMs <= 0 || Math.abs(safeFrom - safeTo) < 0.002) {
        audio.volume = safeTo;
        onComplete?.();
        return;
      }

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        audio.volume = Math.min(
          1,
          Math.max(0, safeFrom + (safeTo - safeFrom) * progress),
        );
        if (progress < 1) {
          fadeFrameRef.current = window.requestAnimationFrame(step);
        } else {
          fadeFrameRef.current = null;
          onComplete?.();
        }
      };

      fadeFrameRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade],
  );

  // Initialize single looping HTMLAudioElement
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      const failedId = currentTrackIdRef.current;
      setIsPlaying(false);
      if (failedId) {
        setUnavailableTracks((prev) =>
          prev.includes(failedId) ? prev : [...prev, failedId],
        );
      }
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    audioRef.current = audio;

    return () => {
      cancelFade();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [cancelFade]);

  const startTrackWithFadeIn = useCallback(
    (track: AudioTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      currentTrackIdRef.current = track.id;
      audio.src = track.src;
      audio.load();
      audio.volume = 0;

      const targetVol = isMutedRef.current ? 0 : volumeRef.current;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setUnavailableTracks((prev) =>
              prev.filter((id) => id !== track.id),
            );
            animateVolume(audio, 0, targetVol, CROSSFADE_HALF_MS);
          })
          .catch(() => {
            // Gracefully ignore autoplay or missing-file rejections
            setIsPlaying(false);
          });
      }
    },
    [animateVolume],
  );

  // Crossfade whenever the resolved track changes (after user unlock)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hasUnlockedAudio) return;

    if (currentTrackIdRef.current === activeTrack.id && !audio.paused) {
      return;
    }

    if (!audio.paused && currentTrackIdRef.current !== null) {
      animateVolume(audio, audio.volume, 0, CROSSFADE_HALF_MS, () => {
        audio.pause();
        startTrackWithFadeIn(activeTrack);
      });
    } else {
      startTrackWithFadeIn(activeTrack);
    }
  }, [activeTrack, animateVolume, hasUnlockedAudio, startTrackWithFadeIn]);

  // Apply mute / volume changes immediately on active audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelFade();
    audio.volume = persisted.isMuted ? 0 : persisted.volume;
  }, [cancelFade, persisted.isMuted, persisted.volume]);

  const unlockAudio = useCallback(() => {
    if (hasUnlockedRef.current) return;
    hasUnlockedRef.current = true;
    setHasUnlockedAudio(true);

    const audio = audioRef.current;
    if (!audio) return;
    if (currentTrackIdRef.current !== activeTrack.id || audio.paused) {
      startTrackWithFadeIn(activeTrack);
    }
  }, [activeTrack, startTrackWithFadeIn]);

  // Cleanly unlock playback on the user's first click/interaction anywhere in the app
  useEffect(() => {
    if (hasUnlockedAudio) return;

    const handleFirstInteraction = () => {
      unlockAudio();
    };

    window.addEventListener('pointerdown', handleFirstInteraction, {
      once: true,
      passive: true,
    });
    window.addEventListener('keydown', handleFirstInteraction, {
      once: true,
    });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [hasUnlockedAudio, unlockAudio]);

  const toggleMute = useCallback(() => {
    unlockAudio();
    setPersisted((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, [unlockAudio]);

  const setVolume = useCallback(
    (nextVolume: number) => {
      unlockAudio();
      const clamped = Math.min(1, Math.max(0, nextVolume));
      setPersisted((prev) => ({
        ...prev,
        volume: clamped,
        isMuted: clamped === 0 ? true : false,
      }));
    },
    [unlockAudio],
  );

  const setSelectedTrack = useCallback(
    (selection: TrackSelection) => {
      unlockAudio();
      setPersisted((prev) => ({ ...prev, selectedTrack: selection }));
    },
    [unlockAudio],
  );

  const value = useMemo<AudioContextValue>(
    () => ({
      isMuted: persisted.isMuted,
      volume: persisted.volume,
      selectedTrack: persisted.selectedTrack,
      activeTrack,
      isPlaying,
      hasUnlockedAudio,
      unavailableTracks,
      toggleMute,
      setVolume,
      setSelectedTrack,
      unlockAudio,
    }),
    [
      persisted.isMuted,
      persisted.volume,
      persisted.selectedTrack,
      activeTrack,
      isPlaying,
      hasUnlockedAudio,
      unavailableTracks,
      toggleMute,
      setVolume,
      setSelectedTrack,
      unlockAudio,
    ],
  );

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return ctx;
}
