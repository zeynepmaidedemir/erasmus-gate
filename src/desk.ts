// The control desk: the tools the visitor's model works the departures board with, and the state the page draws from
// them. The model never writes to the page itself. The desk checks every call, and it enforces the one rule the board
// stands on: a row names the guide it comes from, and that guide must have been read in this conversation. A model
// that makes up a step, or a source, gets an error that tells it what to read first.

import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { createSearch } from './search.ts';
import type { Guide } from './search.ts';
import { fromGpa4, SCORE_ITEMS, scoreOf } from './score.ts';
import type { Programme, Score, ScoreItemId } from './score.ts';

export const STATUSES = ['done', 'now', 'next', 'waiting', 'risk'] as const;
export type Status = (typeof STATUSES)[number];

export interface Row { when: string; step: string; status: Status; guide: string; note: string }
export interface Trip { destination: string; programme: Programme; rows: Row[] }
export interface DeskState { trip: Trip | null; score: Score | null; read: string[] }

export const LIMITS = { rows: 8, when: 10, step: 24, destination: 14, note: 160 };
const SITE = 'https://erasmusrotasi.com/erasmus/';
const EMPTY: DeskState = { trip: null, score: null, read: [] };
export const guideUrl = (slug: string) => `${SITE}${slug}`;

const text = (description: string, maxLength?: number) => ({ type: 'string', description, ...(maxLength && { maxLength }) });
const PROGRAMME = { type: 'string', enum: ['study', 'traineeship'] };

const TOOLS: ToolDefinition[] = [
  {
    name: 'search_guides',
    title: 'Read the guides',
    description: 'Search the Erasmus guides of erasmusrotasi.com. They are in Turkish, so search with Turkish words. '
      + 'Returns passages with the slug of their guide. Call it before answering and before writing the board.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object', properties: { query: text('Turkish search words, such as "vize randevusu"') }, required: ['query'],
    },
  },
  {
    name: 'calculate_score',
    title: 'Calculate the score',
    description: 'Calculate the Erasmus application score and print it on the boarding pass. Never calculate it '
      + 'yourself. Ask for the grade and the language score when the student did not give them.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        programme: PROGRAMME,
        grade: { type: 'number', description: 'The grade, on the scale of grade_scale' },
        grade_scale: { type: 'integer', enum: [4, 100] },
        language: { type: 'number', description: 'The language score, out of 100' },
        items: { type: 'array', items: { type: 'string', enum: Object.keys(SCORE_ITEMS) } },
        previous_mobilities: { type: 'integer', minimum: 0, description: 'Earlier mobilities of the same type' },
      },
      required: ['programme', 'grade', 'grade_scale', 'language'],
    },
  },
  {
    name: 'write_board',
    title: 'Write the departures board',
    description: `Replace the whole departures board with the student's steps, in order, ${LIMITS.rows} rows at most. `
      + 'Each row names the guide it comes from, which search_guides must have returned in this conversation.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        destination: text('City or country, or "?" when open', LIMITS.destination),
        programme: PROGRAMME,
        rows: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              when: text('When, such as "MAR 2027" or "TODAY"', LIMITS.when),
              step: text('The step, in a few words', LIMITS.step),
              status: { type: 'string', enum: [...STATUSES], description: 'risk: may cost the student the place' },
              guide: text('The slug of the guide this row comes from'),
              note: text('One sentence: what to do, from that guide', LIMITS.note),
            },
            required: ['when', 'step', 'status', 'guide', 'note'],
          },
        },
      },
      required: ['destination', 'programme', 'rows'],
    },
  },
];

// A refusal the model reads and can act on.
class Refused extends Error {}
const refuse = (message: string): never => { throw new Refused(message); };

const isProgramme = (value: unknown): value is Programme => value === 'study' || value === 'traineeship';

function words(value: unknown, name: string, max: number): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return refuse(`${name} is missing.`);
  }
  return trimmed.length > max ? refuse(`${name} has ${trimmed.length} characters. Use ${max} at most.`) : trimmed;
}

function within(value: unknown, name: string, max: number): number {
  const number = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof number === 'number' && number >= 0 && number <= max
    ? number
    : refuse(`${name} must be a number from 0 to ${max}.`);
}

function readScore(args: Record<string, unknown>) {
  const programme = isProgramme(args.programme) ? args.programme : refuse('programme must be study or traineeship.');
  const scale = Number(args.grade_scale);
  if (scale !== 4 && scale !== 100) {
    refuse('grade_scale must be 4 or 100.');
  }
  const grade = within(args.grade, 'grade', scale);
  const items = Array.isArray(args.items) ? args.items : [];
  const unknown = items.filter((item) => !Object.hasOwn(SCORE_ITEMS, String(item)));
  if (unknown.length > 0) {
    refuse(`Unknown items: ${unknown.join(', ')}. Use: ${Object.keys(SCORE_ITEMS).join(', ')}.`);
  }
  const score = scoreOf({
    programme, grade: scale === 4 ? fromGpa4(grade) : grade, language: within(args.language, 'language', 100),
    items: items as ScoreItemId[], previousMobilities: Math.floor(within(args.previous_mobilities ?? 0, 'previous_mobilities', 20)),
  });
  return { score, estimated: scale === 4 };
}

function readTrip(args: Record<string, unknown>, read: string[]): Trip {
  const programme = isProgramme(args.programme) ? args.programme : refuse('programme must be study or traineeship.');
  const given = Array.isArray(args.rows) ? args.rows as Record<string, unknown>[] : [];
  if (given.length === 0 || given.length > LIMITS.rows) {
    refuse(`rows must hold 1 to ${LIMITS.rows} steps.`);
  }
  const rows = given.map((row, index): Row => {
    const name = (field: string) => `rows[${index}].${field}`;
    const guide = words(row?.guide, name('guide'), 200);
    if (!read.includes(guide)) {
      refuse(`${name('guide')}: "${guide}" was not read in this conversation, so the board refuses the row. `
        + `Find it with search_guides first. Read so far: ${read.join(', ') || 'none'}.`);
    }
    const status = STATUSES.find((each) => each === row.status) ?? refuse(`${name('status')} must be ${STATUSES.join(', ')}.`);
    return {
      when: words(row.when, name('when'), LIMITS.when), step: words(row.step, name('step'), LIMITS.step), status, guide,
      note: words(row.note, name('note'), LIMITS.note),
    };
  });
  return { destination: words(args.destination, 'destination', LIMITS.destination), programme, rows };
}

export function createDesk(loadGuides: () => Promise<Guide[]>) {
  let state = EMPTY;
  let search: Promise<ReturnType<typeof createSearch>> | null = null;
  const listeners = new Set<() => void>();
  const update = (change: Partial<DeskState>) => {
    state = { ...state, ...change };
    listeners.forEach((listener) => listener());
  };

  async function run(name: string, args: Record<string, unknown>): Promise<unknown> {
    if (name === 'search_guides') {
      search ??= loadGuides().then(createSearch);
      search.catch(() => { search = null; });
      const found = (await search)(words(args.query, 'query', 200));
      update({ read: [...new Set([...state.read, ...found.map(({ slug }) => slug)])] });
      return found.length > 0
        ? found.map((passage) => ({ ...passage, url: guideUrl(passage.slug) }))
        : 'No guide matches. Try other Turkish words, or tell the student the guides do not cover it.';
    }
    if (name === 'calculate_score') {
      const { score, estimated } = readScore(args);
      update({ score });
      return { ...score, reminder: `${estimated ? 'The grade out of 100 is a proportional estimate; schools have their own '
        + 'conversion table. ' : ''}Points can differ by school: the student should check their school's call.` };
    }
    if (name === 'write_board') {
      const trip = readTrip(args, state.read);
      update({ trip });
      return `The board shows ${trip.rows.length} rows.`;
    }
    return refuse(`Unknown tool ${name}.`);
  }

  const tools: ToolSource = {
    listTools: async () => TOOLS,
    // The SDK gives the model an exception's message as a "Tool error: " result.
    callTool: async (name, args) => {
      const result = await run(name, args);
      return typeof result === 'string' ? result : JSON.stringify(result);
    },
  };
  return {
    tools,
    state: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    clear: () => update(EMPTY),
  };
}

export type Desk = ReturnType<typeof createDesk>;
