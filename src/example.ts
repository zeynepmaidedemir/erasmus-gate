// The example a visitor can play without an AI account. It calls the desk's real tools with written arguments, so the
// board's checks, the search and the score all run. Only the model is missing, and the page says so.

import type { Desk, Row } from './desk.ts';
import type { Lang } from './copy.ts';

const LETTER = 'erasmus-kabul-mektubu-ne-zaman-gelir-nomination';
const AGREEMENT = 'learning-agreement-nedir-nasil-doldurulur-ders-eslestirme';
const VISA = 'erasmus-polonya-vizesi-d-tipi-ulusal-vize';
const GRANT = 'erasmus-hibe-sozlesmesi-nedir-nasil-doldurulur';
const WEEK = 'polonyada-ilk-hafta-pesel-banka-telefon-hatti';

const SEARCHES = ['kabul mektubu nomination', 'learning agreement', 'Polonya vizesi randevu', 'hibe sözleşmesi',
  'Polonya ilk hafta PESEL'];

const ROWS: Record<Lang, Row[]> = {
  en: [
    { when: 'DONE', step: 'NOMINATION', status: 'done', guide: LETTER, note: 'Your coordinator nominated you to the host school.' },
    { when: 'TODAY', step: 'LEARNING AGREEMENT', status: 'now', guide: AGREEMENT, note: 'Match about 30 ECTS and collect the three signatures.' },
    { when: 'WEEKS 1-5', step: 'ACCEPTANCE LETTER', status: 'waiting', guide: LETTER, note: 'The host school sends it. The visa waits for it.' },
    { when: 'SAME DAY', step: 'VISA APPOINTMENT', status: 'risk', guide: VISA, note: 'Look for a slot the day the letter arrives. Slots run out.' },
    { when: 'THEN', step: 'GRANT AGREEMENT', status: 'next', guide: GRANT, note: 'Sign it with your Erasmus office before you leave.' },
    { when: 'WEEK 1', step: 'PESEL, BANK, SIM', status: 'next', guide: WEEK, note: 'Register in Poland in the order the guide gives.' },
  ],
  tr: [
    { when: 'TAMAM', step: 'NOMINATION', status: 'done', guide: LETTER, note: 'Koordinatörün seni karşı okula aday gösterdi.' },
    { when: 'BUGÜN', step: 'LEARNING AGREEMENT', status: 'now', guide: AGREEMENT, note: '30 AKTS civarı ders eşleştir, üç imzayı topla.' },
    { when: '1-5 HAFTA', step: 'KABUL MEKTUBU', status: 'waiting', guide: LETTER, note: 'Karşı okul gönderiyor. Vize bunu bekliyor.' },
    { when: 'AYNI GÜN', step: 'VİZE RANDEVUSU', status: 'risk', guide: VISA, note: 'Mektup geldiği gün randevu ara. Yer kalmayabiliyor.' },
    { when: 'SONRA', step: 'HİBE SÖZLEŞMESİ', status: 'next', guide: GRANT, note: 'Gitmeden önce Erasmus ofisiyle imzala.' },
    { when: '1. HAFTA', step: 'PESEL, BANKA, HAT', status: 'next', guide: WEEK, note: 'İşleri rehberdeki sırayla yap.' },
  ],
};

export async function playExample(desk: Desk, lang: Lang): Promise<void> {
  desk.clear();
  for (const query of SEARCHES) {
    await desk.tools.callTool('search_guides', { query });
  }
  await desk.tools.callTool('calculate_score', { programme: 'study', grade: 80, grade_scale: 100, language: 70 });
  await desk.tools.callTool('write_board', { destination: 'LUBLIN', programme: 'study', rows: ROWS[lang] });
}
