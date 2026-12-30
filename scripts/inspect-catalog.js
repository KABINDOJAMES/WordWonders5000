import { getFullCatalog } from '../src/engine/puzzleGenerator.js';

const LIMIT = Number(process.argv[2]) || 1000;
const all = getFullCatalog();
const c = all.slice(0, LIMIT);

/* ------------------------------------------------------------------ *
 *  1. Per-level listing
 * ------------------------------------------------------------------ */
c.forEach((x) =>
  console.log(
    `L${x.levelNumber} ${x.topicName} - ${x.subtopicName} | wheel:${x.wheelSize} | count:${x.wordCount} | ${x.targetWords.join(', ')}`
  )
);

/* ------------------------------------------------------------------ *
 *  2. Per-difficulty summary
 * ------------------------------------------------------------------ */
const byDiff = {};
for (const x of c) {
  const d = x.difficultyId;
  (byDiff[d] ||= { w: [], n: [], topics: new Set(), subs: new Set() });
  byDiff[d].w.push(x.wheelSize);
  byDiff[d].n.push(x.wordCount);
  byDiff[d].topics.add(x.topicId);
  byDiff[d].subs.add(`${x.topicId}:${x.subtopicName}`);
}

const avg = (arr) => arr.reduce((a, b) => a + b, 0) / Math.max(arr.length, 1);
const pct = (arr, p) => {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((s.length - 1) * p))];
};

console.log(`\n=== Per-difficulty summary (L1-${LIMIT}) ===`);
for (const [diff, s] of Object.entries(byDiff)) {
  console.log(
    `${diff.toUpperCase().padEnd(8)} | levels:${String(s.w.length).padStart(4)}` +
    ` | wheel min/avg/max:${Math.min(...s.w)}/${avg(s.w).toFixed(2)}/${Math.max(...s.w)}` +
    ` | word-count min/avg/max:${Math.min(...s.n)}/${avg(s.n).toFixed(2)}/${Math.max(...s.n)}` +
    ` | p10/p50/p90 wheel:${pct(s.w, 0.1)}/${pct(s.w, 0.5)}/${pct(s.w, 0.9)}` +
    ` | topics:${s.topics.size} subs:${s.subs.size}`
  );
}

/* ------------------------------------------------------------------ *
 *  3. Distributions (overall)
 * ------------------------------------------------------------------ */
const countDist = {};
const wheelDist = {};
for (const x of c) {
  countDist[x.wordCount] = (countDist[x.wordCount] || 0) + 1;
  wheelDist[x.wheelSize] = (wheelDist[x.wheelSize] || 0) + 1;
}
console.log(`\nWord-count distribution (L1-${LIMIT}):`, countDist);
console.log(`Wheel-size distribution (L1-${LIMIT}):`, wheelDist);

/* ------------------------------------------------------------------ *
 *  4. Per-difficulty distributions
 * ------------------------------------------------------------------ */
console.log(`\n=== Per-difficulty distributions (L1-${LIMIT}) ===`);
for (const [diff, s] of Object.entries(byDiff)) {
  const cd = {};
  const wd = {};
  for (const n of s.n) cd[n] = (cd[n] || 0) + 1;
  for (const w of s.w) wd[w] = (wd[w] || 0) + 1;
  console.log(`${diff.toUpperCase().padEnd(8)} word-count:`, cd);
  console.log(`${diff.toUpperCase().padEnd(8)} wheel-size:`, wd);
}

/* ------------------------------------------------------------------ *
 *  5. Sanity checks — caps, min words, duplicate clusters
 * ------------------------------------------------------------------ */
const overCap = c.filter((x) => {
  const caps = { beginner: 5, easy: 6, medium: 7, hard: 8, expert: 9, master: 10 };
  return x.wheelSize > (caps[x.difficultyId] ?? 10);
});
console.log(`\nOver-cap wheels (should be 0): ${overCap.length}`);
if (overCap.length) overCap.slice(0, 20).forEach((x) =>
  console.log(`  L${x.levelNumber} ${x.difficultyId} wheel:${x.wheelSize} words:${x.targetWords.join(',')}`)
);

const tooFew = c.filter((x) => {
  const mins = { beginner: 2, easy: 2, medium: 3, hard: 4, expert: 5, master: 6 };
  return x.wordCount < (mins[x.difficultyId] ?? 1);
});
console.log(`Under-min words (should be 0): ${tooFew.length}`);
if (tooFew.length) tooFew.slice(0, 20).forEach((x) =>
  console.log(`  L${x.levelNumber} ${x.difficultyId} count:${x.wordCount} words:${x.targetWords.join(',')}`)
);

/* ------------------------------------------------------------------ *
 *  6. Consecutive-level variation check (beginner band)
 * ------------------------------------------------------------------ */
const beginner = c.filter((x) => x.difficultyId === 'beginner');
let switches = 0;
for (let i = 1; i < beginner.length; i++) {
  if (beginner[i].wheelSize !== beginner[i - 1].wheelSize) switches++;
}
console.log(
  `\nBeginner wheel-size transitions: ${switches}/${Math.max(beginner.length - 1, 1)}` +
  ` (${((switches / Math.max(beginner.length - 1, 1)) * 100).toFixed(1)}%)`
);

/* ------------------------------------------------------------------ *
 *  7. Full catalog (L1-5000) sanity
 * ------------------------------------------------------------------ */
console.log(`\nFull catalog (L1-${all.length}) wheel max:`, Math.max(...all.map((x) => x.wheelSize)));
console.log(
  'Full catalog word-count min/max:',
  Math.min(...all.map((x) => x.wordCount)),
  '/',
  Math.max(...all.map((x) => x.wordCount))
);

/* ------------------------------------------------------------------ *
 *  8. Per-topic coverage across the slice
 * ------------------------------------------------------------------ */
const perTopic = {};
for (const x of c) {
  perTopic[x.topicId] = (perTopic[x.topicId] || 0) + 1;
}
console.log('\nTopic coverage (levels in slice):');
Object.entries(perTopic)
  .sort((a, b) => b[1] - a[1])
  .forEach(([id, n]) => console.log(`  ${id.padEnd(12)} ${n}`));