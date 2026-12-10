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
  AUDIO_TRACKS,
  getAudioTrackById,
  getDefaultTrackForStory,
  type AudioTrack,
  type TrackId,
  type TrackSelection,
} from '../data/audio';
import { useStory } from './StoryContext';

const AUDIO_STORAGE_KEY = 'gerphis_storyboard_audio_v1';
const CROSSFADE_MS = 400;
const AUDIO_READY_FALLBACK_MS = 2800;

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
  audioReady: boolean;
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
  const [audioReady, setAudioReady] = useState(false);
  const [hasUnlockedAudio, setHasUnlockedAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [unavailableTracks, setUnavailableTracks] = useState<TrackId[]>([]);

  const poolRef = useRef<Partial<Record<TrackId, HTMLAudioElement>>>({});
  const readyTracksRef = useRef<Set<TrackId>>(new Set());
  const activeTrackIdRef = useRef<TrackId | null>(null);
  const transitionIdRef = useRef(0);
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

  const silenceAllExcept = useCallback((keepId: TrackId | null) => {
    for (const track of AUDIO_TRACKS) {
      if (track.id === keepId) continue;
      const el = poolRef.current[track.id];
      if (el) {
        el.volume = 0;
        if (!el.paused) el.pause();
      }
    }
  }, []);

  // Preload all 4 dedicated looping HTMLAudioElement instances upfront
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const cleanups: Array<() => void> = [];
    const fallbackTimer = window.setTimeout(() => {
      setAudioReady(true);
    }, AUDIO_READY_FALLBACK_MS);

    for (const track of AUDIO_TRACKS) {
      const audio = new Audio();
      audio.src = track.src;
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;

      const markReady = () => {
        readyTracksRef.current.add(track.id);
        setUnavailableTracks((prev) => prev.filter((id) => id !== track.id));
        if (track.id === 'neighborhood') {
          setAudioReady(true);
        }
      };

      const handleError = () => {
        setUnavailableTracks((prev) =>
          prev.includes(track.id) ? prev : [...prev, track.id],
        );
        if (track.id === 'neighborhood') {
          setAudioReady(true);
        }
      };

      const handlePlay = () => {
        if (activeTrackIdRef.current === track.id) {
          setIsPlaying(true);
        }
      };

      const handlePause = () => {
        if (activeTrackIdRef.current === track.id) {
          setIsPlaying(false);
        }
      };

      audio.addEventListener('canplaythrough', markReady);
      audio.addEventListener('loadeddata', markReady);
      audio.addEventListener('error', handleError);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);

      poolRef.current[track.id] = audio;
      audio.load();

      cleanups.push(() => {
        audio.removeEventListener('canplaythrough', markReady);
        audio.removeEventListener('loadeddata', markReady);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.pause();
        audio.src = '';
      });
    }

    const readySet = readyTracksRef.current;

    return () => {
      window.clearTimeout(fallbackTimer);
      cancelFade();
      cleanups.forEach((fn) => fn());
      poolRef.current = {};
      readySet.clear();
    };
  }, [cancelFade]);

  const waitForTrackReady = useCallback(
    (trackId: TrackId): Promise<HTMLAudioElement | null> => {
      const el = poolRef.current[trackId];
      if (!el) return Promise.resolve(null);
      if (readyTracksRef.current.has(trackId) || el.readyState >= 2) {
        readyTracksRef.current.add(trackId);
        return Promise.resolve(el);
      }

      return new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          el.removeEventListener('canplaythrough', done);
          el.removeEventListener('loadeddata', done);
          el.removeEventListener('error', done);
          resolve(el);
        };
        const timer = window.setTimeout(done, 1200);
        el.addEventListener('canplaythrough', done, { once: true });
        el.addEventListener('loadeddata', done, { once: true });
        el.addEventListener('error', done, { once: true });
        el.load();
      });
    },
    [],
  );

  const crossfadeToTrack = useCallback(
    async (targetId: TrackId) => {
      const myTransition = ++transitionIdRef.current;
      const prevId = activeTrackIdRef.current;
      const prevEl = prevId ? poolRef.current[prevId] : undefined;

      // Ensure target track is buffered before fading out active track
      const nextEl = await waitForTrackReady(targetId);
      if (myTransition !== transitionIdRef.current || !nextEl) return;

      // Never allow stray background tracks to overlap
      silenceAllExcept(prevId === targetId ? targetId : prevId);

      const targetVol = isMutedRef.current ? 0 : volumeRef.current;

      if (prevId === targetId && !nextEl.paused) {
        nextEl.volume = targetVol;
        return;
      }

      cancelFade();
      activeTrackIdRef.current = targetId;
      nextEl.volume = 0;

      const playPromise = nextEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        try {
          await playPromise;
        } catch {
          if (myTransition === transitionIdRef.current) {
            setIsPlaying(false);
          }
          return;
        }
      }

      if (myTransition !== transitionIdRef.current) {
        nextEl.volume = 0;
        nextEl.pause();
        return;
      }

      setIsPlaying(true);

      const fromEl =
        prevEl && prevEl !== nextEl && !prevEl.paused ? prevEl : null;
      const startPrevVol = fromEl ? fromEl.volume : 0;
      const startTime = performance.now();

      const step = (now: number) => {
        if (myTransition !== transitionIdRef.current) return;
        const t = Math.min(1, (now - startTime) / CROSSFADE_MS);
        const desiredTargetVol = isMutedRef.current ? 0 : volumeRef.current;

        nextEl.volume = Math.min(1, Math.max(0, desiredTargetVol * t));
        if (fromEl) {
          fromEl.volume = Math.min(1, Math.max(0, startPrevVol * (1 - t)));
        }

        if (t < 1) {
          fadeFrameRef.current = window.requestAnimationFrame(step);
        } else {
          fadeFrameRef.current = null;
          if (fromEl) {
            fromEl.volume = 0;
            fromEl.pause();
          }
          silenceAllExcept(targetId);
        }
      };

      fadeFrameRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade, silenceAllExcept, waitForTrackReady],
  );

  // Switch track smoothly whenever resolvedTrackId changes after user interaction
  useEffect(() => {
    if (!hasUnlockedAudio) return;
    void crossfadeToTrack(activeTrack.id);
  }, [activeTrack.id, crossfadeToTrack, hasUnlockedAudio]);

  // Apply mute/volume changes immediately to active track
  useEffect(() => {
    const activeId = activeTrackIdRef.current;
    if (!activeId) return;
    const el = poolRef.current[activeId];
    if (!el) return;
    cancelFade();
    silenceAllExcept(activeId);
    el.volume = persisted.isMuted ? 0 : persisted.volume;
  }, [cancelFade, persisted.isMuted, persisted.volume, silenceAllExcept]);

  const unlockAudio = useCallback(() => {
    if (hasUnlockedRef.current) return;
    hasUnlockedRef.current = true;
    setHasUnlockedAudio(true);
    void crossfadeToTrack(activeTrack.id);
  }, [activeTrack.id, crossfadeToTrack]);

  // Start playback cleanly on first user interaction anywhere in the app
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
        isMuted: clamped === 0,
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
      audioReady,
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
      audioReady,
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
