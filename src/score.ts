// The Erasmus application score, as the calls of universities in Turkey compute it: half of the grade out of 100, half
// of the language score, then the bonuses and penalties of the National Agency's framework. The amounts are those of
// the EBYÜ 2025 KA131 call. Schools differ slightly, so every result carries a reminder to check the school's call.

export type Programme = 'study' | 'traineeship';

interface ScoreItem {
  points: number;
  label: string;
  // Counts only for a traineeship application.
  traineeshipOnly?: boolean;
}

export const SCORE_ITEMS = {
  acceptance_letter: { points: 10, label: 'Traineeship: acceptance letter at application', traineeshipOnly: true },
  compulsory_traineeship: { points: 5, label: 'Traineeship: compulsory for the degree', traineeshipOnly: true },
  digital_traineeship: { points: 5, label: 'Traineeship: digital skills', traineeshipOnly: true },
  martyr_or_veteran_child: { points: 15, label: 'Child of a martyr or veteran' },
  disability: { points: 10, label: 'Documented disability' },
  protection_order: { points: 10, label: 'Protection order under law 2828 or 5395' },
  disaster_survivor: { points: 10, label: 'AFAD disaster aid, self or first degree relative' },
  applied_to_both: { points: -10, label: 'Applied to study and traineeship at once' },
  country_of_citizenship: { points: -10, label: 'Going to a country of citizenship' },
  no_show_without_waiver: { points: -10, label: 'Selected before, did not go and did not withdraw' },
  missed_meeting: { points: -5, label: 'Missed the Erasmus meeting without an excuse' },
  missed_language_exam: { points: -5, label: 'Registered for the language exam and missed it' },
} satisfies Record<string, ScoreItem>;

export type ScoreItemId = keyof typeof SCORE_ITEMS;
const PREVIOUS_MOBILITY = -10;

export interface ScoreInput {
  programme: Programme;
  // Out of 100. A grade out of 4 goes through `fromGpa4` first.
  grade: number;
  language: number;
  items: ScoreItemId[];
  previousMobilities: number;
}

export interface Score {
  total: number;
  academic: number;
  language: number;
  adjustments: { label: string; points: number }[];
}

const round = (value: number) => Math.round(value * 100) / 100;

// A proportional estimate. Most schools' own tables give a higher grade.
export const fromGpa4 = (gpa: number) => round((gpa / 4) * 100);

export function scoreOf({ programme, grade, language, items, previousMobilities }: ScoreInput): Score {
  const adjustments = [...new Set(items)]
    .map((id): ScoreItem => SCORE_ITEMS[id])
    .filter((item) => !item.traineeshipOnly || programme === 'traineeship')
    .map(({ label, points }) => ({ label, points }));
  if (previousMobilities > 0) {
    adjustments.push({
      label: `Earlier mobility of the same type × ${previousMobilities}`, points: PREVIOUS_MOBILITY * previousMobilities,
    });
  }
  const academic = round(grade / 2);
  const spoken = round(language / 2);
  const extra = adjustments.reduce((sum, { points }) => sum + points, 0);
  return { total: round(academic + spoken + extra), academic, language: spoken, adjustments };
}
