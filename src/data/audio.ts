import type { StoryView } from '../context/StoryContext';

export type TrackId = 'neighborhood' | 'history' | 'somber' | 'hope';
export type TrackSelection = 'auto' | TrackId;

export interface AudioTrack {
  id: TrackId;
  title: string;
  contextLabel: string;
  src: string;
}

function resolveAudioUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'neighborhood',
    title: 'Afternoon Walk',
    contextLabel: 'Title & Ch. 1',
    src: resolveAudioUrl('audio/ost-neighborhood.mp3'),
  },
  {
    id: 'history',
    title: 'Echoes Under the Tree',
    contextLabel: 'Ch. 2',
    src: resolveAudioUrl('audio/ost-history.mp3'),
  },
  {
    id: 'somber',
    title: 'Quiet Streets',
    contextLabel: 'Ch. 3–6',
    src: resolveAudioUrl('audio/ost-somber.mp3'),
  },
  {
    id: 'hope',
    title: 'A Better Tomorrow',
    contextLabel: 'Ch. 7–9 & Ending',
    src: resolveAudioUrl('audio/ost-hope.mp3'),
  },
];

export function getAudioTrackById(id: TrackId): AudioTrack {
  return AUDIO_TRACKS.find((t) => t.id === id) ?? AUDIO_TRACKS[0];
}

export function getDefaultTrackForStory(
  view: StoryView,
  chapterId: number,
): TrackId {
  if (view === 'title') return 'neighborhood';
  if (view === 'ending') return 'hope';
  if (chapterId <= 1) return 'neighborhood';
  if (chapterId === 2) return 'history';
  if (chapterId <= 6) return 'somber';
  return 'hope';
}
