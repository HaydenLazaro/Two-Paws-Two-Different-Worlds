import { useState, type ImgHTMLAttributes } from 'react';
import { BookImage, UserRound } from 'lucide-react';

export interface SmartImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  variant?: 'background' | 'character' | 'card';
  placeholderClassName?: string;
}

function resolveAssetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function SmartImage({
  src,
  alt,
  className = '',
  placeholderClassName = '',
  variant = 'card',
  ...imgProps
}: SmartImageProps) {
  const cleanPath = src.replace(/^\/+/, '');
  const resolvedSrc = resolveAssetUrl(cleanPath);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasError = failedSrc === resolvedSrc;

  if (hasError) {
    if (variant === 'background') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#EDE2CE] via-[#F7EFE1] to-[#E2D2B8] p-6 text-center text-ink/80 ${placeholderClassName}`}
        >
          <div className="max-w-md rounded-2xl border border-dashed border-sepia/40 bg-parchment/85 px-6 py-4 shadow-sm backdrop-blur-xs">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-sepia/10 text-sepia">
              <BookImage className="h-5 w-5" />
            </div>
            <p className="font-display text-base font-semibold tracking-[0.04em] text-ink">
              {alt}
            </p>
            <p className="mt-1 font-mono text-xs text-sepia/80 break-all">
              Missing: {cleanPath}
            </p>
          </div>
        </div>
      );
    }

    if (variant === 'character') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex h-full w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sepia/45 bg-parchment/90 px-4 py-5 text-center shadow-md backdrop-blur-xs ${placeholderClassName}`}
        >
          <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-full bg-teal-slate/15 text-teal-slate">
            <UserRound className="h-6 w-6" />
          </div>
          <p className="font-display text-sm font-semibold tracking-[0.04em] text-ink sm:text-base">
            {alt}
          </p>
          <p className="mt-1.5 font-mono text-[11px] leading-snug text-sepia/85 break-all">
            Missing: {cleanPath}
          </p>
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-sepia/40 bg-parchment/90 p-4 text-center ${placeholderClassName}`}
      >
        <BookImage className="mb-2 h-5 w-5 text-sepia/70" />
        <p className="font-display text-sm font-medium tracking-[0.04em] text-ink">{alt}</p>
        <p className="mt-1 font-mono text-[11px] text-sepia/80 break-all">
          Missing: {cleanPath}
        </p>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      draggable={false}
      onError={() => setFailedSrc(resolvedSrc)}
      className={className}
      {...imgProps}
    />
  );
}
