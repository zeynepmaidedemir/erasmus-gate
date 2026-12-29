import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createDesk } from './desk.ts';
import { playExample } from './example.ts';
import type { Guide } from './search.ts';

const guides = JSON.parse(readFileSync(new URL('./content/guides.json', import.meta.url), 'utf8')) as Guide[];
const VISA = 'erasmus-polonya-vizesi-d-tipi-ulusal-vize';
const newDesk = () => createDesk(async () => guides);
const row = (change = {}) => ({ when: 'JAN 2027', step: 'VISA APPOINTMENT', status: 'risk', guide: VISA,
  note: 'Look for a slot the day the letter arrives.', ...change });
const board = (change = {}) => ({ destination: 'LUBLIN', programme: 'study', rows: [row()], ...change });

test('the board refuses a row whose guide was not read, and takes it once it was', async () => {
  const desk = newDesk();
  await assert.rejects(desk.tools.callTool('write_board', board()), /was not read in this conversation/);
  assert.equal(desk.state().trip, null);
  await desk.tools.callTool('search_guides', { query: 'Polonya vizesi randevu' });
  await desk.tools.callTool('write_board', board());
  assert.equal(desk.state().trip?.rows[0].guide, VISA);
});

test('the board refuses a made up guide even after a search', async () => {
  const desk = newDesk();
  await desk.tools.callTool('search_guides', { query: 'vize' });
  await assert.rejects(desk.tools.callTool('write_board', board({ rows: [row({ guide: 'made-up' })] })), /made-up/);
});

test('a refused board leaves the one on the page in place', async () => {
  const desk = newDesk();
  await desk.tools.callTool('search_guides', { query: 'Polonya vizesi' });
  await desk.tools.callTool('write_board', board());
  await assert.rejects(desk.tools.callTool('write_board', board({ rows: [row({ step: 'X'.repeat(25) })] })), /24 at most/);
  assert.equal(desk.state().trip?.rows[0].step, 'VISA APPOINTMENT');
});

test('a new conversation forgets what the last one read', async () => {
  const desk = newDesk();
  await desk.tools.callTool('search_guides', { query: 'Polonya vizesi' });
  desk.clear();
  await assert.rejects(desk.tools.callTool('write_board', board()), /not read/);
});

test('the search finds the right guide for a student\'s words', async () => {
  const expected = {
    'Polonya vizesi randevu': VISA,
    'hibe ne zaman yatar': 'erasmus-hibesi-ne-kadar-ne-zaman-yatar',
    'yedek listede kaldım': 'erasmus-yedek-liste-hibesiz-erasmus',
    'learning agreement ders eşleştirme': 'learning-agreement-nedir-nasil-doldurulur-ders-eslestirme',
    'PESEL ilk hafta': 'polonyada-ilk-hafta-pesel-banka-telefon-hatti',
    'dil sınavı puan hesaplama': 'erasmus-puani-nasil-hesaplanir-dil-sinavi',
  };
  const desk = newDesk();
  for (const [query, slug] of Object.entries(expected)) {
    const found = JSON.parse(await desk.tools.callTool('search_guides', { query }) as string) as { slug: string }[];
    assert.ok(found.slice(0, 3).some((each) => each.slug === slug), `${query}: ${found.map((each) => each.slug)}`);
  }
});

test('the score matches the guide\'s own examples', async () => {
  const desk = newDesk();
  const total = async (args: object) => {
    await desk.tools.callTool('calculate_score', { programme: 'study', grade_scale: 100, ...args });
    return desk.state().score?.total;
  };
  assert.equal(await total({ grade: 80, language: 70 }), 75);
  // A traineeship with an acceptance letter (+10) and one earlier mobility (-10).
  assert.equal(await total({ programme: 'traineeship', grade: 82.96, language: 67, items: ['acceptance_letter'],
    previous_mobilities: 1 }), 74.98);
  // The letter's bonus does not count for a study period.
  assert.equal(await total({ grade: 80, language: 70, items: ['acceptance_letter'] }), 75);
  await assert.rejects(total({ grade: 3.2, grade_scale: 4, language: 140 }), /0 to 100/);
});

test('the example passes the desk\'s own checks in both languages', async () => {
  for (const lang of ['en', 'tr'] as const) {
    const desk = newDesk();
    await playExample(desk, lang);
    assert.equal(desk.state().trip?.rows.length, 6);
    assert.equal(desk.state().score?.total, 75);
  }
});
