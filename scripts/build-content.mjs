// Writes src/content/guides.json: the published Erasmus guides of erasmusrotasi.com, split at their headings into the
// passages the search tool reads. The source is the site's public CMS dataset, so no key is needed.
// Run it again when the guides change: npm run content

import { mkdir, writeFile } from 'node:fs/promises';

const API = 'https://t794hzs1.api.sanity.io/v2025-01-01/data/query/production';
const QUERY = `*[_type == "article" && defined(slug.current) && !(_id in path("drafts.**"))]
  | order(slug.current asc) { title, "slug": slug.current, excerpt, body }`;
const MAX_PASSAGE = 1400;

// Fields that hold structure or addresses, never words a reader sees.
const SKIP = new Set(['_key', '_type', '_ref', '_id', 'asset', 'markDefs', 'style', 'listItem', 'level', 'marks',
  'href', 'url', 'slug', 'image', 'images', 'icon', 'tool', 'tone', 'variant', 'hotspot', 'crop']);

function words(node) {
  if (typeof node === 'string') {
    return [node.trim()];
  }
  if (Array.isArray(node)) {
    return node.flatMap(words);
  }
  if (node?._type === 'block') {
    return [(node.children ?? []).map((child) => child.text ?? '').join('').trim()];
  }
  if (node && typeof node === 'object') {
    // A table's row reads as one line.
    if (Array.isArray(node.cells)) {
      return [node.cells.flatMap(words).join(' | ')];
    }
    return Object.entries(node).filter(([key]) => !SKIP.has(key)).flatMap(([, value]) => words(value));
  }
  return [];
}

function passages({ title, excerpt, body }) {
  const found = [{ heading: title, text: excerpt ?? '' }];
  for (const block of body ?? []) {
    const text = words(block).filter(Boolean).join('\n');
    if (!text) {
      continue;
    }
    if (block._type === 'block' && /^h[23]$/.test(block.style ?? '')) {
      found.push({ heading: text, text: '' });
      continue;
    }
    const last = found.at(-1);
    if (last.text && last.text.length + text.length > MAX_PASSAGE) {
      found.push({ heading: last.heading, text });
    } else {
      last.text = [last.text, text].filter(Boolean).join('\n');
    }
  }
  return found.filter((passage) => passage.text);
}

const response = await fetch(`${API}?query=${encodeURIComponent(QUERY)}`);
if (!response.ok) {
  throw new Error(`The CMS answered ${response.status}`);
}
const { result } = await response.json();
const guides = result.map((guide) => ({ slug: guide.slug, title: guide.title, passages: passages(guide) }));
await mkdir('src/content', { recursive: true });
await writeFile('src/content/guides.json', `${JSON.stringify(guides, null, 1)}\n`);
console.log(`${guides.length} guides, ${guides.reduce((sum, guide) => sum + guide.passages.length, 0)} passages`);
