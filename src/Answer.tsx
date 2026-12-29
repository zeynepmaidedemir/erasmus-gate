// An answer's Markdown, as far as the desk writes it: paragraphs, lists, bold and links. A link is drawn only where the
// SDK's guard allows its address, so an address the model made up stays text.

import type { ReactNode } from 'react';

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

function inline(text: string, linkAllowed: (url: string) => boolean): ReactNode[] {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const match of text.matchAll(INLINE)) {
    parts.push(text.slice(from, match.index));
    const [whole, bold, label, url] = match;
    if (bold) {
      parts.push(<strong key={match.index}>{bold}</strong>);
    } else {
      parts.push(linkAllowed(url) ? <a key={match.index} href={url} target="_blank" rel="noreferrer">{label}</a> : label);
    }
    from = match.index + whole.length;
  }
  return [...parts, text.slice(from)];
}

export function Answer({ text, linkAllowed }: { text: string; linkAllowed: (url: string) => boolean }) {
  return text.split(/\n+/).filter((line) => line.trim()).map((line, index) => {
    const item = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(line);
    return <p key={index} className={item ? 'item' : undefined}>{inline(item ? item[1] : line, linkAllowed)}</p>;
  });
}
