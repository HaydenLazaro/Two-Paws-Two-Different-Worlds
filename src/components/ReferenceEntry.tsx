import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import type { ReferenceItem } from '../data/references';

function renderItalicizedCitation(text: string): ReactNode[] {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function ReferenceEntry({ item }: { item: ReferenceItem }) {
  return (
    <li className="rounded-xl border border-ink/10 bg-[#F7EFE0]/85 px-4 py-3 text-left transition-colors hover:border-teal-slate/35">
      <p className="pl-5 -indent-5 font-body text-xs leading-relaxed text-[#2B241F]/90 sm:text-[13px]">
        {renderItalicizedCitation(item.citation)}
        {item.url && (
          <>
            {' '}
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-baseline gap-1 font-mono text-[11px] break-all text-teal-slate underline decoration-teal-slate/40 underline-offset-2 transition-colors hover:text-sepia hover:decoration-sepia"
            >
              <span>{item.url}</span>
              <ExternalLink className="inline h-3 w-3 shrink-0 translate-y-[1px]" />
            </a>
          </>
        )}
      </p>
    </li>
  );
}
