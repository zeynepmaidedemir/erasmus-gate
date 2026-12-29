// The split-flap departures board. Each character is a flap that turns through a few letters before it lands. Screen
// readers get the plain text, and a visitor who asks for less motion gets the letters at once.

import { useEffect, useState } from 'react';
import { guideUrl, LIMITS } from './desk.ts';
import type { Trip } from './desk.ts';
import type { Copy, Lang } from './copy.ts';

const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVYZ0123456789';
const TURN_MS = 45;

function Flap({ target, delay }: { target: string; delay: number }) {
  const [shown, setShown] = useState(' ');
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(target);
      return undefined;
    }
    const turns = delay + (target === ' ' ? 1 : 5);
    let turn = 0;
    const timer = setInterval(() => {
      turn += 1;
      if (turn >= turns) {
        setShown(target);
        clearInterval(timer);
      } else if (turn > delay) {
        setShown(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
      }
    }, TURN_MS);
    return () => clearInterval(timer);
  }, [target, delay]);
  return <span className="flap">{shown}</span>;
}

export function Flaps({ text, length, row = 0, lang }: { text: string; length: number; row?: number; lang: Lang }) {
  const letters = Array.from(text.toLocaleUpperCase(lang).padEnd(length)).slice(0, length);
  return (
    <span className="flaps">
      <span className="sr">{text}</span>
      <span aria-hidden="true">{letters.map((letter, index) => (
        <Flap key={index} target={letter} delay={row * 3 + Math.floor(index / 2)} />
      ))}</span>
    </span>
  );
}

export function Board({ trip, copy, lang }: { trip: Trip | null; copy: Copy; lang: Lang }) {
  const { columns } = copy;
  return (
    <table className="board">
      <thead>
        <tr><th>{columns.when}</th><th>{columns.step}</th><th>{columns.status}</th><th>{columns.guide}</th></tr>
      </thead>
      <tbody>
        {trip ? trip.rows.map((row, index) => (
          <tr key={index} data-status={row.status}>
            <td className="when"><Flaps text={row.when} length={LIMITS.when} row={index} lang={lang} /></td>
            <td className="step">
              <Flaps text={row.step} length={LIMITS.step} row={index} lang={lang} />
              <span className="note">{row.note}</span>
            </td>
            <td className="status"><span className="lamp" />{copy.status[row.status]}</td>
            <td className="source">
              <a href={guideUrl(row.guide)} target="_blank" rel="noreferrer" aria-label={`${copy.guide}: ${row.step}`}>
                {copy.guide} ↗
              </a>
            </td>
          </tr>
        )) : copy.emptyRows.map((text, index) => (
          <tr key={text}>
            <td className="when"><Flaps text="" length={LIMITS.when} lang={lang} /></td>
            <td className="step"><Flaps text={text} length={LIMITS.step} row={index} lang={lang} /></td>
            <td className="status" /><td className="source" />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
