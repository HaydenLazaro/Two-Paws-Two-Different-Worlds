import { useEffect, useState } from 'react';
import { CHAPTERS, EXPERT_PROFILES } from '../data/chapters';

const decodedCache = new Set<string>();

function resolvePublicUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function preloadImage(relativePath: string): Promise<void> {
  const url = resolvePublicUrl(relativePath);
  if (decodedCache.has(url) || typeof window === 'undefined') {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const img = new Image();
    const finish = () => {
      decodedCache.add(url);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });
}

function collectChapterAssets(chapterId: number): string[] {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter) return [];

  const urls = new Set<string>();
  for (const beat of chapter.beats) {
    urls.add(beat.background);
    if (beat.leftCharacter?.image) urls.add(beat.leftCharacter.image);
    if (beat.rightCharacter?.image) urls.add(beat.rightCharacter.image);
    if (beat.leftCharacter?.walkFrames) {
      beat.leftCharacter.walkFrames.forEach((f) => urls.add(f));
    }
    if (beat.rightCharacter?.walkFrames) {
      beat.rightCharacter.walkFrames.forEach((f) => urls.add(f));
    }
  }

  if (chapterId === 8) {
    EXPERT_PROFILES.forEach((e) => urls.add(e.image));
  }
  if (chapterId === 9) {
    urls.add('images/backgrounds/ending-family-play.webp');
  }

  return Array.from(urls);
}

const INITIAL_CRITICAL_IMAGES = Array.from(
  new Set([
    'images/backgrounds/bg-neighborhood-sunny.webp',
    ...collectChapterAssets(1),
  ]),
);

const SAFETY_TIMEOUT_MS = 6000;

export function useInitialPreloader(audioReady: boolean): {
  progress: number;
  isReady: boolean;
} {
  const [imagesDone, setImagesDone] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  const totalImageCount = INITIAL_CRITICAL_IMAGES.length;

  useEffect(() => {
    let cancelled = false;
    let completed = 0;

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) setTimedOut(true);
    }, SAFETY_TIMEOUT_MS);

    INITIAL_CRITICAL_IMAGES.forEach((asset) => {
      preloadImage(asset).finally(() => {
        if (cancelled) return;
        completed += 1;
        setImagesDone(completed);
      });
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const totalSteps = totalImageCount + 1; // +1 for primary OST track readiness
  const completedSteps = imagesDone + (audioReady ? 1 : 0);
  const rawProgress = Math.round((completedSteps / totalSteps) * 100);
  const isReady = timedOut || (imagesDone >= totalImageCount && audioReady);

  return {
    progress: isReady ? 100 : Math.min(99, rawProgress),
    isReady,
  };
}

export function useChapterPreloader(currentChapterId: number): void {
  useEffect(() => {
    const assets = Array.from(
      new Set([
        ...collectChapterAssets(currentChapterId),
        ...collectChapterAssets(currentChapterId + 1),
      ]),
    );

    assets.forEach((asset) => {
      void preloadImage(asset);
    });
  }, [currentChapterId]);
}
