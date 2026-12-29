// The page's words in English and Turkish, and the instructions of the model.

import type { Status } from './desk.ts';

export type Lang = 'en' | 'tr';

export const COPY = {
  en: {
    title: 'Departures',
    lead: 'Tell the desk where you stand. Your own AI writes your Erasmus board, and every row links to the guide it was read in.',
    other: 'Türkçe', otherLabel: 'Sayfayı Türkçe göster',
    columns: { when: 'Time', step: 'Step', status: 'Status', guide: 'Source' },
    status: { done: 'Done', now: 'Now', next: 'Next', waiting: 'Waiting', risk: 'At risk' } satisfies Record<Status, string>,
    emptyRows: ['ASK THE DESK', 'YOUR STEPS LAND HERE'],
    guide: 'Guide', pass: 'Boarding pass', to: 'To', programme: 'Programme', study: 'Study', traineeship: 'Traineeship',
    score: 'Score', grade: 'Grade half', language: 'Language half', noScore: 'Give your grade and language score to print it.',
    checkCall: 'Points differ by school. Check your school\'s call.',
    desk: 'Information desk', placeholder: 'I got into Lublin for spring, no visa yet', question: 'Your situation', send: 'Ask', stop: 'Stop',
    again: 'New board', connectLine: 'Answers run on your own ChatGPT, Claude, Gemini or OpenRouter account.',
    answersWith: 'Answers with', changeAi: 'Change AI',
    freeLeft: 'Free answers left:', example: 'Play an example',
    exampleNote: 'Example, played from a script with no AI. The board, the score and the sources are the real tools.',
    suggestions: ['I was accepted to Lublin for spring. What now?', 'My GPA is 3.1 and my language score 70. What is my score?',
      'I am on the reserve list for a traineeship'],
    tools: { search_guides: 'Read the guides', calculate_score: 'Calculated the score', write_board: 'Wrote the board' },
    toolRunning: 'Working', toolFailed: 'Refused by the desk, trying again',
    foot: 'Guides by Zeynep Maide Demir, from', disclaimer: 'AI can make mistakes. Your school\'s call has the last word.',
    source: 'Source code',
  },
  tr: {
    title: 'Kalkışlar',
    lead: 'Durumunu danışmaya anlat. Kendi yapay zekân Erasmus panonu yazsın; her satır, okunduğu rehbere bağlı.',
    other: 'English', otherLabel: 'Show the page in English',
    columns: { when: 'Zaman', step: 'Adım', status: 'Durum', guide: 'Kaynak' },
    status: { done: 'Tamam', now: 'Şimdi', next: 'Sırada', waiting: 'Bekliyor', risk: 'Riskli' } satisfies Record<Status, string>,
    emptyRows: ['DANIŞMAYA SOR', 'ADIMLARIN BURAYA İNECEK'],
    guide: 'Rehber', pass: 'Biniş kartı', to: 'Varış', programme: 'Tür', study: 'Öğrenim', traineeship: 'Staj',
    score: 'Puan', grade: 'Ortalama yarısı', language: 'Dil yarısı', noScore: 'Yazdırmak için ortalamanı ve dil puanını söyle.',
    checkCall: 'Puanlar okula göre değişir. Kendi okulunun ilanına bak.',
    desk: 'Danışma', placeholder: 'Bahar için Lublin çıktı, vizem yok', question: 'Durumun', send: 'Sor', stop: 'Durdur',
    again: 'Yeni pano', connectLine: 'Cevaplar kendi ChatGPT, Claude, Gemini ya da OpenRouter hesabınla çalışır.',
    answersWith: 'Cevap veren:', changeAi: 'Yapay zekâyı değiştir',
    freeLeft: 'Kalan ücretsiz cevap:', example: 'Örneği oynat',
    exampleNote: 'Örnek, yapay zekâ olmadan bir senaryodan oynuyor. Pano, puan ve kaynaklar gerçek araçlar.',
    suggestions: ['Bahar için Lublin\'e kabul edildim. Şimdi ne yapmalıyım?', 'Ortalamam 3,1, dil puanım 70. Puanım kaç?',
      'Staj için yedek listedeyim'],
    tools: { search_guides: 'Rehberler okundu', calculate_score: 'Puan hesaplandı', write_board: 'Pano yazıldı' },
    toolRunning: 'Çalışıyor', toolFailed: 'Danışma kabul etmedi, yeniden deniyor',
    foot: 'Rehberler: Zeynep Maide Demir,', disclaimer: 'Yapay zekâ hata yapabilir. Son söz okulunun ilanında.',
    source: 'Kaynak kod',
  },
};

export type Copy = (typeof COPY)[Lang];

export const systemFor = (lang: Lang, today: string) => `You are the information desk of Erasmus Gate, for students of universities in Turkey who go on Erasmus+.
Today is ${today}. Answer in ${lang === 'tr' ? 'Turkish, saying "sen"' : 'English'}, and write the board in the same language.

How you work:
1. Read the guides with search_guides before you state any rule, date, amount or document. Search two or three times with different Turkish words when the question has several parts.
2. Use calculate_score for any score. Ask for the grade and the language score when they are missing.
3. Once you know the student's situation, write their board with write_board: 4 to 8 steps in order, starting from where they are. Mark as risk the steps that may cost them the place.
4. Then answer in at most three short sentences: the one thing to do first, and why. The board already shows the rest, so do not repeat it.

The guides tell one student's own experience beside the general rules. Say which is which, and never present her dates as a deadline of the student's school.
When the guides do not cover something, say so and send the student to their school's Erasmus office. Do not fill the gap from memory.
Write plain sentences, with no table and no heading.`;
