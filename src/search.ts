// Full text search over the guides, in the browser. Turkish is agglutinative ("vize", "vizesi", "vizeye"), so words are
// folded to plain letters and compared by their first letters. Passages are ranked with BM25, headings counting more.

export interface Passage { heading: string; text: string }
export interface Guide { slug: string; title: string; passages: Passage[] }
export interface Found { slug: string; title: string; heading: string; text: string }

const STEM = 5;
const HEADING_WEIGHT = 3;
const K = 1.4;
const B = 0.6;
const STOP = new Set(['icin', 'nasil', 'nedir', 'erasm', 'olara', 'kadar', 'hangi', 'gibi', 'daha', 'veya', 'the', 'and',
  'for', 'how', 'what']);

export function stems(text: string): string[] {
  return text.toLocaleLowerCase('tr').replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/).filter((word) => word.length > 1).map((word) => word.slice(0, STEM))
    .filter((word) => !STOP.has(word));
}

export function createSearch(guides: Guide[]) {
  const documents = guides.flatMap(({ slug, title, passages }) => passages.map((passage) => {
    const counts = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const stem of stems(text)) {
        counts.set(stem, (counts.get(stem) ?? 0) + weight);
      }
    };
    add(`${title} ${passage.heading}`, HEADING_WEIGHT);
    add(passage.text, 1);
    const length = [...counts.values()].reduce((sum, count) => sum + count, 0);
    return { found: { slug, title, ...passage } satisfies Found, counts, length };
  }));
  const average = documents.reduce((sum, { length }) => sum + length, 0) / Math.max(documents.length, 1);
  const frequency = new Map<string, number>();
  for (const { counts } of documents) {
    for (const stem of counts.keys()) {
      frequency.set(stem, (frequency.get(stem) ?? 0) + 1);
    }
  }

  return (query: string, limit = 5): Found[] => {
    const asked = [...new Set(stems(query))];
    return documents
      .map(({ found, counts, length }) => ({
        found,
        rank: asked.reduce((sum, stem) => {
          const count = counts.get(stem);
          if (!count) {
            return sum;
          }
          const inDocuments = frequency.get(stem)!;
          const rarity = Math.log(1 + (documents.length - inDocuments + 0.5) / (inDocuments + 0.5));
          return sum + rarity * (count * (K + 1)) / (count + K * (1 - B + B * length / average));
        }, 0),
      }))
      .filter(({ rank }) => rank > 0)
      .sort((left, right) => right.rank - left.rank)
      .slice(0, limit)
      .map(({ found }) => found);
  };
}
