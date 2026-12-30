import {
  TOTAL_LEVELS,
  THEMES,
  STARTER_TOPIC_IDS,
  FIRST_FULL_WAVE_ORDER,
  LIGHTING_MOODS,
  getWallpaperLabel,
  WORD_COUNT_RANGES,
  WHEEL_LETTER_CAPS,
  spellingSimilarity,
} from '../data/themesAndWords.js';
import { mulberry32 } from '../utils/seededRng.js';

export const MAX_LEVELS = TOTAL_LEVELS || 5000;
const HARD_WHEEL_CAP = 10;
const MAX_WORD_LENGTH = 15;

export const DIRECTIONS_META = {
  E: { dr: 0, dc: 1, label: '→ Left to Right' },
  S: { dr: 1, dc: 0, label: '↓ Top to Bottom' },
  SE: { dr: 1, dc: 1, label: '↘ Diagonal Down-Right' },
  NE: { dr: -1, dc: 1, label: '↗ Diagonal Up-Right' },
  W: { dr: 0, dc: -1, label: '← Right to Left' },
  N: { dr: -1, dc: 0, label: '↑ Bottom to Top' },
  SW: { dr: 1, dc: -1, label: '↙ Diagonal Down-Left' },
  NW: { dr: -1, dc: -1, label: '↖ Diagonal Up-Left' },
};

export const DIR_KEYS_BY_LEVEL = {
  starter: ['E', 'S'],
  easy: ['E', 'S', 'SE'],
  medium: ['E', 'S', 'SE', 'NE', 'W'],
  hard: ['E', 'S', 'SE', 'NE', 'W', 'N', 'SW', 'NW'],
};

const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t]));
const FALLBACK_ALPHABET = 'ETAOINSHRDLCUMWFGYPBVKJXQZ';

const themeWordSetCache = new Map();
const themeEntryCache = new Map();

function sanitizeWord(raw) {
  const clean = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
  return clean.length > MAX_WORD_LENGTH ? '' : clean;
}

function getLetterCounts(word) {
  const counts = new Uint8Array(26);
  for (let i = 0; i < word.length; i++) {
    const code = word.charCodeAt(i) - 65;
    if (code >= 0 && code < 26) counts[code]++;
  }
  return counts;
}

function extraLettersNeeded(wordCounts, currentCounts, maxAllowed = 99) {
  let extra = 0;
  for (let i = 0; i < 26; i++) {
    if (wordCounts[i] > currentCounts[i]) {
      extra += wordCounts[i] - currentCounts[i];
      if (extra > maxAllowed) return extra;
    }
  }
  return extra;
}

function uniqueLettersAdded(wordCounts, currentCounts) {
  let added = 0;
  for (let i = 0; i < 26; i++) {
    if (wordCounts[i] > 0 && currentCounts[i] === 0) added++;
  }
  return added;
}

function canSpellFromCounts(word, availableCounts) {
  const needed = new Uint8Array(26);
  for (let i = 0; i < word.length; i++) {
    const idx = word.charCodeAt(i) - 65;
    if (idx < 0 || idx >= 26) return false;
    needed[idx]++;
    if (needed[idx] > availableCounts[idx]) return false;
  }
  return true;
}

function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function levelSeedFor(levelNumber) {
  return ((levelNumber * 7919) ^ 0x9e3779b9) >>> 0;
}

function getThemeWordSet(theme) {
  if (themeWordSetCache.has(theme.id)) return themeWordSetCache.get(theme.id);
  const set = new Set();
  for (const w of theme.anchors || []) {
    const c = sanitizeWord(w);
    if (c.length >= 3 && c.length <= HARD_WHEEL_CAP) set.add(c);
  }
  for (const sub of theme.subtopics || []) {
    for (const tier of ['easy', 'medium', 'hard']) {
      for (const w of sub[tier] || []) {
        const c = sanitizeWord(w);
        if (c.length >= 3 && c.length <= HARD_WHEEL_CAP) set.add(c);
      }
    }
  }
  themeWordSetCache.set(theme.id, set);
  return set;
}

function getThemeWordEntries(theme) {
  if (themeEntryCache.has(theme.id)) return themeEntryCache.get(theme.id);
  const entries = [];
  const register = (raw, subtopicName, tier) => {
    const w = sanitizeWord(raw);
    if (w.length < 3 || w.length > HARD_WHEEL_CAP) return;
    entries.push({
      word: w,
      len: w.length,
      counts: getLetterCounts(w),
      subtopicName,
      tier,
    });
  };
  for (const sub of theme.subtopics || []) {
    for (const tier of ['easy', 'medium', 'hard']) {
      for (const raw of sub[tier] || []) register(raw, sub.name, tier);
    }
  }
  for (const raw of theme.anchors || []) register(raw, '__anchor__', 'medium');
  themeEntryCache.set(theme.id, entries);
  return entries;
}

// Return the set of words that belong strictly to the given subtopic.
function getSubtopicWordSet(subtopicObj) {
  const set = new Set();
  if (!subtopicObj) return set;
  for (const tier of ['easy', 'medium', 'hard']) {
    for (const raw of subtopicObj[tier] || []) {
      const c = sanitizeWord(raw);
      if (c.length >= 3) set.add(c);
    }
  }
  return set;
}

function getMultisetCounts(words) {
  const maxCounts = new Uint8Array(26);
  for (const word of words) {
    const local = getLetterCounts(word);
    for (let i = 0; i < 26; i++) {
      if (local[i] > maxCounts[i]) maxCounts[i] = local[i];
    }
  }
  return maxCounts;
}

function computeWheelLettersMultiset(words, rng) {
  const maxCounts = getMultisetCounts(words);
  const letters = [];
  for (let i = 0; i < 26; i++) {
    for (let k = 0; k < maxCounts[i]; k++) letters.push(String.fromCharCode(65 + i));
  }
  return shuffleWithRng(letters, rng);
}

function getDifficultySpec(levelNumber) {
  if (levelNumber <= 60) {
    return {
      id: 'beginner', label: 'Beginner', levelMax: 60,
      minWords: 2, targetWords: 4,
      minWheelLetters: 3, maxWheelLetters: 6,
      maxWordLen: 5, gridSize: 6, wordCount: 4,
      dirKeys: DIR_KEYS_BY_LEVEL.starter,
      tierOrder: ['easy', 'medium'],
    };
  }
  if (levelNumber <= 150) {
    return {
      id: 'easy', label: 'Easy', levelMax: 150,
      minWords: 2, targetWords: 4,
      minWheelLetters: 4, maxWheelLetters: 7,
      maxWordLen: 6, gridSize: 7, wordCount: 4,
      dirKeys: DIR_KEYS_BY_LEVEL.easy,
      tierOrder: ['easy', 'medium', 'hard'],
    };
  }
  if (levelNumber <= 500) {
    return {
      id: 'medium', label: 'Medium', levelMax: 500,
      minWords: 3, targetWords: 7,
      minWheelLetters: 5, maxWheelLetters: 8,
      maxWordLen: 7, gridSize: 8, wordCount: 7,
      dirKeys: DIR_KEYS_BY_LEVEL.medium,
      tierOrder: ['medium', 'easy', 'hard'],
    };
  }
  if (levelNumber <= 1500) {
    return {
      id: 'hard', label: 'Hard', levelMax: 1500,
      minWords: 4, targetWords: 8,
      minWheelLetters: 6, maxWheelLetters: 9,
      maxWordLen: 8, gridSize: 9, wordCount: 8,
      dirKeys: DIR_KEYS_BY_LEVEL.hard,
      tierOrder: ['medium', 'hard', 'easy'],
    };
  }
  if (levelNumber <= 3500) {
    return {
      id: 'expert', label: 'Expert', levelMax: 3500,
      minWords: 5, targetWords: 8,
      minWheelLetters: 6, maxWheelLetters: 10,
      maxWordLen: 9, gridSize: 10, wordCount: 8,
      dirKeys: DIR_KEYS_BY_LEVEL.hard,
      tierOrder: ['hard', 'medium', 'easy'],
    };
  }
  return {
    id: 'master', label: 'Master', levelMax: 5000,
    minWords: 6, targetWords: 9,
    minWheelLetters: 7, maxWheelLetters: 12,
    maxWordLen: 10, gridSize: 11, wordCount: 9,
    dirKeys: DIR_KEYS_BY_LEVEL.hard,
    tierOrder: ['hard', 'medium', 'easy'],
  };
}

function getOrderedTopicSequence() {
  const starter = Array.isArray(STARTER_TOPIC_IDS)
    ? STARTER_TOPIC_IDS.filter((id) => THEME_BY_ID[id])
    : [];
  const wave = Array.isArray(FIRST_FULL_WAVE_ORDER)
    ? FIRST_FULL_WAVE_ORDER.filter((id) => THEME_BY_ID[id])
    : [];
  const fallback = THEMES.map((t) => t.id);

  const fullCycle = [];
  const seen = new Set();
  for (const id of [...wave, ...fallback]) {
    if (!seen.has(id) && THEME_BY_ID[id]) {
      seen.add(id);
      fullCycle.push(id);
    }
  }
  return { starter, fullCycle: fullCycle.length > 0 ? fullCycle : fallback };
}

function signatureOf(words) {
  return [...words].sort().join('|');
}

function pickTargetWheelSize(spec, rng) {
  const capInfo = WHEEL_LETTER_CAPS[spec.id] || {};
  const min = spec.minWheelLetters ?? 3;
  const max = Math.min(
    capInfo.maxWheelLetters ?? spec.maxWheelLetters ?? 10,
    spec.maxWheelLetters ?? 10
  );
  if (max <= min) return min;
  return min + Math.floor(rng() * (max - min + 1));
}

function pickPredefinedWords(theme, subtopicObj, spec, rng, avoidSig = '') {
  const capInfo = WHEEL_LETTER_CAPS[spec.id] || {};
  const maxCap = capInfo.maxWheelLetters ?? spec.maxWheelLetters;

  const range = WORD_COUNT_RANGES[spec.id] || { min: spec.minWords, max: spec.targetWords };
  const targetWordCount = range.min + Math.floor(rng() * (range.max - range.min + 1));

  const targetWheelSize = pickTargetWheelSize(spec, rng);
  const specWithTarget = { ...spec, _targetWheelSize: targetWheelSize };

  const maxNewLettersPerWord =
    maxCap <= 5 ? 2 :
    maxCap <= 6 ? 3 :
    maxCap <= 7 ? 3 :
    maxCap <= 8 ? 4 :
    maxCap <= 9 ? 5 : 6;

  const isBeginnerTight = maxCap <= 5;
  const subName = subtopicObj?.name || '';
  const allRawEntries = getThemeWordEntries(theme);

  const tierRankMap = {};
  specWithTarget.tierOrder.forEach((tier, idx) => {
    tierRankMap[tier] = idx;
  });

  const bestByWord = new Map();
  for (const e of allRawEntries) {
    if (e.len > maxCap) continue;
    const inSub = e.subtopicName === subName;
    const tierRank = tierRankMap[e.tier] !== undefined ? tierRankMap[e.tier] : 3;
    const existing = bestByWord.get(e.word);
    if (
      !existing ||
      (inSub && !existing.inSub) ||
      (inSub === existing.inSub && tierRank < existing.tierRank)
    ) {
      bestByWord.set(e.word, {
        word: e.word,
        len: e.len,
        counts: e.counts,
        inSub,
        tierRank,
        withinMaxLen: e.len <= specWithTarget.maxWordLen,
      });
    }
  }

  const candidates = Array.from(bestByWord.values());
  if (candidates.length === 0) return ['WORD'];

  const subCandidates = candidates.filter((c) => c.inSub);

  const chooseBestNext = (pool, chosen, chosenSet, counts, currentTotal, maxExtraAllowed) => {
    const remainingCap = Math.min(maxCap - currentTotal, maxExtraAllowed);
    if (remainingCap < 0) return null;

    let best = null;
    let bestRank = -Infinity;

    for (const c of pool) {
      if (chosenSet.has(c.word)) continue;
      const extra = extraLettersNeeded(c.counts, counts, remainingCap);
      if (extra > remainingCap) continue;

      const newLetters = uniqueLettersAdded(c.counts, counts);
      if (newLetters > maxNewLettersPerWord) continue;

      const shared = c.len - extra;
      const lenPref = maxCap <= 5 ? -c.len * 2.5 : maxCap <= 6 ? -c.len * 1.5 : c.len * 0.4;

      let spellingBonus = 0;
      for (const w of chosen) {
        spellingBonus = Math.max(spellingBonus, spellingSimilarity(c.word, w.word));
      }

      const afterTotal = currentTotal + extra;
      const distToTarget = Math.abs(afterTotal - specWithTarget._targetWheelSize);

      const rank =
        (extra === 0 ? 120 : -extra * 30) +
        shared * 15 +
        spellingBonus * 90 +
        (c.withinMaxLen ? 16 : 0) +
        (3 - c.tierRank) * 10 +
        lenPref +
        -distToTarget * 25 +
        -newLetters * 20 +
        rng() * 0.8;

      if (rank > bestRank) {
        bestRank = rank;
        best = { c, extra };
      }
    }
    return best;
  };

  const evaluateSeeds = (seedPool) => {
    if (seedPool.length === 0) return null;

    const filteredSeeds = seedPool.filter((s) => s.len <= maxCap);
    const workingPool = filteredSeeds.length > 0 ? filteredSeeds : seedPool;

    let activeSeeds = workingPool;
    if (!isBeginnerTight && workingPool.length > 16) {
      const freq = new Uint16Array(26);
      for (const c of workingPool) {
        for (let i = 0; i < 26; i++) if (c.counts[i] > 0) freq[i]++;
      }
      activeSeeds = [...workingPool]
        .sort((a, b) => {
          let sa = 0, sb = 0;
          for (let i = 0; i < 26; i++) {
            if (a.counts[i] > 0) sa += freq[i];
            if (b.counts[i] > 0) sb += freq[i];
          }
          return sb - sa;
        })
        .slice(0, 16);
    }

    let bestResult = null;

    for (const seed of activeSeeds) {
      const chosen = [seed];
      const chosenSet = new Set([seed.word]);
      const counts = new Uint8Array(seed.counts);
      let total = seed.len;

      // Fill 1: subtopic only. Allow new letters up to the remaining wheel cap.
      while (chosen.length < targetWordCount) {
        const pick = chooseBestNext(subCandidates, chosen, chosenSet, counts, total, maxCap - total);
        if (!pick) break;
        for (let i = 0; i < 26; i++) if (pick.c.counts[i] > counts[i]) counts[i] = pick.c.counts[i];
        total += pick.extra;
        chosen.push(pick.c);
        chosenSet.add(pick.c.word);
      }

      // Fill 2: STILL subtopic only. Beyond min count, no new wheel letters
      // are allowed (keeps the family tight, never blows the cap).
      while (chosen.length < targetWordCount) {
        const needMore = chosen.length < range.min;
        const maxExtra = needMore ? maxCap - total : 0;
        const pick = chooseBestNext(subCandidates, chosen, chosenSet, counts, total, maxExtra);
        if (!pick) break;
        for (let i = 0; i < 26; i++) if (pick.c.counts[i] > counts[i]) counts[i] = pick.c.counts[i];
        total += pick.extra;
        chosen.push(pick.c);
        chosenSet.add(pick.c.word);
      }

      // Safety fallback: only if subtopic yielded fewer than 2 words.
      // Whole-theme pool, but ONLY zero-new-letter additions so the
      // cluster stays visually tight (word family preserved).
      if (chosen.length < 2) {
        while (chosen.length < 2) {
          const pick = chooseBestNext(candidates, chosen, chosenSet, counts, total, 0);
          if (!pick) break;
          for (let i = 0; i < 26; i++) if (pick.c.counts[i] > counts[i]) counts[i] = pick.c.counts[i];
          total += pick.extra;
          chosen.push(pick.c);
          chosenSet.add(pick.c.word);
        }
      }

      const words = chosen.map((x) => x.word);
      const wordCount = words.length;
      const sumLen = chosen.reduce((acc, x) => acc + x.len, 0);
      const subCount = chosen.filter((x) => x.inSub).length;
      const firstTierCount = chosen.filter((x) => x.tierRank === 0).length;
      const overlapRatio = sumLen / Math.max(total, 1);

      let spellingTotal = 0, spellingPairs = 0;
      for (let i = 0; i < words.length; i++) {
        for (let j = i + 1; j < words.length; j++) {
          spellingTotal += spellingSimilarity(words[i], words[j]);
          spellingPairs++;
        }
      }
      const avgSpelling = spellingPairs > 0 ? spellingTotal / spellingPairs : 0;

      const sig = signatureOf(words);

      let score = 0;
      if (wordCount < range.min) score -= 5000;
      if (wordCount === 1) score -= 10000;
      if (total < specWithTarget.minWheelLetters) score -= 300;
      if (avoidSig && sig === avoidSig) score -= 220;
      if (total > maxCap) score -= 900;

      const wheelDiff = Math.abs(total - specWithTarget._targetWheelSize);
      score -= wheelDiff * 140;

      score += wordCount * 160;
      score += subCount * 80;
      score += firstTierCount * 30;
      score += overlapRatio * 70;
      score += avgSpelling * 120;
      score += rng() * 5;

      if (!bestResult || score > bestResult.score) {
        bestResult = { words, wordCount, score };
      }
    }

    return bestResult;
  };

  // Only evaluate subtopic seeds. Fall back to whole-theme seeds only if
  // the subtopic had zero usable candidates.
  let best = evaluateSeeds(subCandidates);

  if (!best) {
    best = evaluateSeeds(candidates);
  }

  return best ? best.words : [candidates[0].word];
}

function buildThemedBoardLayout(words) {
  const keyOf = (r, c) => `${r},${c}`;

  const tryAnchorOrder = (orderedWords) => {
    const placed = [];
    const gridMap = new Map();
    const cellMeta = new Map();

    const canPlace = (word, row, col, dir, requireIntersect) => {
      const dr = dir === 'V' ? 1 : 0;
      const dc = dir === 'H' ? 1 : 0;

      if (gridMap.has(keyOf(row - dr, col - dc))) return { ok: false, intersections: 0 };
      if (gridMap.has(keyOf(row + dr * word.length, col + dc * word.length))) {
        return { ok: false, intersections: 0 };
      }

      let intersections = 0;
      for (let i = 0; i < word.length; i++) {
        const r = row + dr * i;
        const c = col + dc * i;
        const k = keyOf(r, c);
        const existing = gridMap.get(k);

        if (existing !== undefined) {
          if (existing !== word[i]) return { ok: false, intersections: 0 };
          const meta = cellMeta.get(k);
          if (meta && meta[dir]) return { ok: false, intersections: 0 };
          intersections++;
        } else if (dir === 'H') {
          if (gridMap.has(keyOf(r - 1, c)) || gridMap.has(keyOf(r + 1, c))) {
            return { ok: false, intersections: 0 };
          }
        } else {
          if (gridMap.has(keyOf(r, c - 1)) || gridMap.has(keyOf(r, c + 1))) {
            return { ok: false, intersections: 0 };
          }
        }
      }

      if (requireIntersect && intersections === 0) return { ok: false, intersections: 0 };
      return { ok: true, intersections };
    };

    const commit = (word, row, col, dir) => {
      const dr = dir === 'V' ? 1 : 0;
      const dc = dir === 'H' ? 1 : 0;
      const coords = [];
      for (let i = 0; i < word.length; i++) {
        const r = row + dr * i;
        const c = col + dc * i;
        const k = keyOf(r, c);
        gridMap.set(k, word[i]);
        const prev = cellMeta.get(k) || { H: false, V: false };
        prev[dir] = true;
        cellMeta.set(k, prev);
        coords.push({ row: r, col: c });
      }
      placed.push({ word, row, col, dir, coords });
    };

    commit(orderedWords[0], 0, 0, 'H');

    let pending = orderedWords.slice(1);
    let progressed = true;
    while (progressed && pending.length > 0) {
      progressed = false;
      const stillPending = [];

      for (const word of pending) {
        let bestOption = null;

        for (const anchor of placed) {
          const newDir = anchor.dir === 'H' ? 'V' : 'H';
          for (let ai = 0; ai < anchor.word.length; ai++) {
            const ch = anchor.word[ai];
            const ar = anchor.coords[ai].row;
            const ac = anchor.coords[ai].col;

            for (let wi = 0; wi < word.length; wi++) {
              if (word[wi] !== ch) continue;
              const sr = newDir === 'V' ? ar - wi : ar;
              const sc = newDir === 'H' ? ac - wi : ac;
              const check = canPlace(word, sr, sc, newDir, true);
              if (!check.ok) continue;

              let minR = sr;
              let maxR = sr + (newDir === 'V' ? word.length - 1 : 0);
              let minC = sc;
              let maxC = sc + (newDir === 'H' ? word.length - 1 : 0);
              for (const p of placed) {
                for (const pt of p.coords) {
                  if (pt.row < minR) minR = pt.row;
                  if (pt.row > maxR) maxR = pt.row;
                  if (pt.col < minC) minC = pt.col;
                  if (pt.col > maxC) maxC = pt.col;
                }
              }
              const rowsEst = maxR - minR + 1;
              const colsEst = maxC - minC + 1;
              if (rowsEst > 10 || colsEst > 10) continue;

              const score = check.intersections * 40 - rowsEst * colsEst;
              if (!bestOption || score > bestOption.score) {
                bestOption = { sr, sc, newDir, score };
              }
            }
          }
        }

        if (bestOption) {
          commit(word, bestOption.sr, bestOption.sc, bestOption.newDir);
          progressed = true;
        } else {
          stillPending.push(word);
        }
      }

      pending = stillPending;
    }

    let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;
    for (const p of placed) {
      for (const pt of p.coords) {
        if (pt.row < minR) minR = pt.row;
        if (pt.row > maxR) maxR = pt.row;
        if (pt.col < minC) minC = pt.col;
        if (pt.col > maxC) maxC = pt.col;
      }
    }

    const normPlaced = placed.map((p) => ({
      word: p.word,
      dir: p.dir,
      row: p.row - minR,
      col: p.col - minC,
      coords: p.coords.map((pt) => ({ row: pt.row - minR, col: pt.col - minC })),
    }));

    return {
      placed: normPlaced,
      unplaced: pending,
      rows: maxR - minR + 1,
      cols: maxC - minC + 1,
    };
  };

  const byLen = [...words].sort((a, b) => b.length - a.length);
  let best = null;
  for (let i = 0; i < Math.min(byLen.length, 6); i++) {
    const order = [byLen[i], ...byLen.slice(0, i), ...byLen.slice(i + 1)];
    const candidate = tryAnchorOrder(order);
    if (
      !best ||
      candidate.placed.length > best.placed.length ||
      (candidate.placed.length === best.placed.length &&
        candidate.rows * candidate.cols < best.rows * best.cols)
    ) {
      best = candidate;
    }
    if (best.unplaced.length === 0) break;
  }

  let finalAnswers = [...best.placed];
  let crossCols = best.cols;
  let crossRows = best.rows;

  if (best.unplaced.length > 0) {
    const remaining = [...best.unplaced].sort((a, b) => b.length - a.length);
    const maxLineWidth = Math.max(
      crossCols,
      remaining[0].length,
      Math.min(10, Math.max(8, remaining.reduce((acc, w) => Math.max(acc, w.length), 0)))
    );

    const bands = [];
    let curBand = [];
    let curLen = 0;

    for (const word of remaining) {
      const needed = curBand.length === 0 ? word.length : curLen + 1 + word.length;
      if (curBand.length > 0 && needed > maxLineWidth) {
        bands.push({ words: curBand, width: curLen });
        curBand = [word];
        curLen = word.length;
      } else {
        curBand.push(word);
        curLen = needed;
      }
    }
    if (curBand.length > 0) bands.push({ words: curBand, width: curLen });

    const totalCols = Math.max(crossCols, ...bands.map((b) => b.width));
    const crossOffset = Math.floor((totalCols - crossCols) / 2);

    finalAnswers = finalAnswers.map((a) => ({
      ...a,
      col: a.col + crossOffset,
      coords: a.coords.map((pt) => ({ row: pt.row, col: pt.col + crossOffset })),
    }));

    let nextRow = crossRows + 1;
    for (const band of bands) {
      let c = Math.floor((totalCols - band.width) / 2);
      for (const word of band.words) {
        const coords = [];
        for (let i = 0; i < word.length; i++) coords.push({ row: nextRow, col: c + i });
        finalAnswers.push({ word, dir: 'H', row: nextRow, col: c, coords });
        c += word.length + 1;
      }
      nextRow += 2;
    }

    crossRows = nextRow - 1;
    crossCols = totalCols;
  }

  const cellGrid = Array.from({ length: crossRows }, () => Array(crossCols).fill(null));
  for (const ans of finalAnswers) {
    for (let i = 0; i < ans.word.length; i++) {
      const { row, col } = ans.coords[i];
      cellGrid[row][col] = ans.word[i];
    }
  }

  return { rows: crossRows, cols: crossCols, cellGrid, answers: finalAnswers };
}

export function generateCrosswordData(theme, subtopicObj, rng, spec, forcedWords = null) {
  const words =
    Array.isArray(forcedWords) && forcedWords.length > 0
      ? forcedWords
      : pickPredefinedWords(theme, subtopicObj, spec, rng);

  const layout = buildThemedBoardLayout(words);
  const wheelCounts = getMultisetCounts(words);
  const wheelLetters = computeWheelLettersMultiset(words, rng);

  // Bonus words: only from the active subtopic (never sibling subtopics).
  const placedSet = new Set(words);
  const subtopicWordSet = getSubtopicWordSet(subtopicObj);
  const bonusWords = [];
  for (const candidate of subtopicWordSet) {
    if (placedSet.has(candidate)) continue;
    if (canSpellFromCounts(candidate, wheelCounts)) bonusWords.push(candidate);
  }

  return {
    masterWord: words.join(', '),
    wheelLetters,
    rows: layout.rows,
    cols: layout.cols,
    cellGrid: layout.cellGrid,
    answers: layout.answers,
    words: layout.answers.map((a) => a.word),
    bonusWords,
  };
}

function pickSubtopicWordsForSearch(theme, subtopicObj, spec, rng) {
  const picked = [];
  const seen = new Set();

  const tryAddList = (rawList) => {
    if (!Array.isArray(rawList)) return;
    const shuffled = shuffleWithRng(rawList.map(sanitizeWord), rng);
    for (const w of shuffled) {
      if (picked.length >= spec.wordCount) break;
      if (w.length < 3 || w.length > spec.gridSize || seen.has(w)) continue;
      seen.add(w);
      picked.push(w);
    }
  };

  // Stay strictly inside the active subtopic's three tiers.
  for (const tier of spec.tierOrder) {
    tryAddList(subtopicObj?.[tier]);
    if (picked.length >= spec.wordCount) return picked;
  }

  // Safety: only if subtopic yielded fewer than 3 words, allow theme anchors.
  if (picked.length < 3) {
    tryAddList(theme?.anchors);
  }
  return picked;
}

export function generateWordSearchBoard(words, gridSize, directionKeys, seedStr = '', rngInput = null) {
  const rng =
    rngInput ||
    mulberry32(
      String(seedStr || words.join(''))
        .split('')
        .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 2166136261)
    );

  const uniqueWords = Array.from(new Set(words.map(sanitizeWord)))
    .filter((w) => w.length >= 2 && w.length <= gridSize)
    .sort((a, b) => b.length - a.length);

  const allowedDirs = (Array.isArray(directionKeys) && directionKeys.length > 0
    ? directionKeys
    : DIR_KEYS_BY_LEVEL.easy
  ).filter((k) => Boolean(DIRECTIONS_META[k]));

  let bestBoard = null;
  let bestPlaced = [];

  for (let attempt = 0; attempt < 6; attempt++) {
    const board = Array.from({ length: gridSize }, () => Array(gridSize).fill(null));
    const placed = [];

    for (const word of uniqueWords) {
      let placedWord = false;
      const dirs = shuffleWithRng(allowedDirs, rng);

      for (let tries = 0; tries < 70 && !placedWord; tries++) {
        const dirKey = dirs[tries % dirs.length];
        const { dr, dc, label } = DIRECTIONS_META[dirKey];

        const minR = dr < 0 ? word.length - 1 : 0;
        const maxR = dr > 0 ? gridSize - word.length : gridSize - 1;
        const minC = dc < 0 ? word.length - 1 : 0;
        const maxC = dc > 0 ? gridSize - word.length : gridSize - 1;
        if (maxR < minR || maxC < minC) continue;

        const sr = minR + Math.floor(rng() * (maxR - minR + 1));
        const sc = minC + Math.floor(rng() * (maxC - minC + 1));

        let fits = true;
        for (let i = 0; i < word.length; i++) {
          const cell = board[sr + dr * i][sc + dc * i];
          if (cell !== null && cell !== word[i]) { fits = false; break; }
        }
        if (!fits) continue;

        const coords = [];
        for (let i = 0; i < word.length; i++) {
          const r = sr + dr * i;
          const c = sc + dc * i;
          board[r][c] = word[i];
          coords.push({ row: r, col: c });
        }
        placed.push({
          word, coords, directionKey: dirKey, directionLabel: label,
          startRow: sr + 1, startCol: sc + 1,
        });
        placedWord = true;
      }
    }

    if (placed.length > bestPlaced.length) {
      bestBoard = board;
      bestPlaced = placed;
      if (bestPlaced.length === uniqueWords.length) break;
    }
  }

  if (!bestBoard) {
    bestBoard = Array.from({ length: gridSize }, () => Array(gridSize).fill(null));
    bestPlaced = [];
  }

  if (bestPlaced.length < uniqueWords.length) {
    const placedSet = new Set(bestPlaced.map((p) => p.word));
    const fallbackDirs = Array.from(new Set([...allowedDirs, ...DIR_KEYS_BY_LEVEL.hard]));

    for (const word of uniqueWords) {
      if (placedSet.has(word)) continue;
      let done = false;
      for (const dirKey of fallbackDirs) {
        if (done) break;
        const { dr, dc, label } = DIRECTIONS_META[dirKey];
        for (let sr = 0; sr < gridSize && !done; sr++) {
          for (let sc = 0; sc < gridSize && !done; sc++) {
            const er = sr + dr * (word.length - 1);
            const ec = sc + dc * (word.length - 1);
            if (er < 0 || er >= gridSize || ec < 0 || ec >= gridSize) continue;
            let fits = true;
            for (let i = 0; i < word.length; i++) {
              const cell = bestBoard[sr + dr * i][sc + dc * i];
              if (cell !== null && cell !== word[i]) { fits = false; break; }
            }
            if (!fits) continue;
            const coords = [];
            for (let i = 0; i < word.length; i++) {
              const r = sr + dr * i;
              const c = sc + dc * i;
              bestBoard[r][c] = word[i];
              coords.push({ row: r, col: c });
            }
            bestPlaced.push({
              word, coords, directionKey: dirKey, directionLabel: label,
              startRow: sr + 1, startCol: sc + 1,
            });
            placedSet.add(word);
            done = true;
          }
        }
      }
    }
  }

  const letterPool = uniqueWords.join('') + FALLBACK_ALPHABET;
  const grid = bestBoard.map((row) =>
    row.map((cell) => (cell !== null ? cell : letterPool[Math.floor(rng() * letterPool.length)]))
  );

  const orderedWords = uniqueWords.filter((w) => bestPlaced.some((p) => p.word === w));

  return {
    gridSize,
    grid,
    words: orderedWords,
    placedWords: bestPlaced,
    directionKeys: allowedDirs,
  };
}

/* ------------------------------------------------------------------ *
 *  LAZY CATALOG — build one level on demand, cache it.
 * ------------------------------------------------------------------ */
let cachedFullCatalog = null;
const levelEntryCache = new Map();

function computeVisitIndex(topicId, levelNumber, starter, fullCycle) {
  if (levelNumber <= starter.length) return 0;

  const starterSet = new Set(starter);
  const posInCycle = (levelNumber - starter.length - 1) % fullCycle.length;
  const fullCyclesBefore = Math.floor((levelNumber - starter.length - 1) / fullCycle.length);

  let visits = fullCyclesBefore;
  if (starterSet.has(topicId)) visits += 1;

  for (let i = 0; i < posInCycle; i++) {
    if (fullCycle[i] === topicId) visits += 1;
  }
  return visits;
}

function buildLevelEntry(levelNumber) {
  if (levelEntryCache.has(levelNumber)) return levelEntryCache.get(levelNumber);

  const { starter, fullCycle } = getOrderedTopicSequence();

  let topicId;
  if (levelNumber <= starter.length) {
    topicId = starter[levelNumber - 1];
  } else {
    const idx = (levelNumber - starter.length - 1) % fullCycle.length;
    topicId = fullCycle[idx];
  }

  const theme = THEME_BY_ID[topicId] || THEMES[0];
  const visitIndex = computeVisitIndex(topicId, levelNumber, starter, fullCycle);

  const subtopics =
    Array.isArray(theme.subtopics) && theme.subtopics.length > 0
      ? theme.subtopics
      : [{ name: theme.name, easy: theme.anchors || [], medium: [], hard: [] }];
  const subtopic = subtopics[visitIndex % subtopics.length];

  const spec = getDifficultySpec(levelNumber);
  const seed = levelSeedFor(levelNumber);
  const rng = mulberry32(seed);
  const targetWords = pickPredefinedWords(theme, subtopic, spec, rng, '');

  const wheelCounts = getMultisetCounts(targetWords);
  let wheelSize = 0;
  for (let i = 0; i < 26; i++) wheelSize += wheelCounts[i];

  const moodPool =
    Array.isArray(LIGHTING_MOODS) && LIGHTING_MOODS.length > 0
      ? LIGHTING_MOODS
      : [{ id: 'day', label: 'Day', overlay: 'rgba(255,255,255,0.04)' }];
  const moodIndex = (levelNumber - 1) % moodPool.length;
  const palettes = [theme.palette, ...(theme.altPalettes || [])].filter(Boolean);
  const paletteIndex = visitIndex % Math.max(palettes.length, 1);

  const entry = {
    levelNumber,
    mode: 'wheel',
    topicId: theme.id,
    topicName: theme.name,
    subtopicName: subtopic.name,
    wallpaperLabel: getWallpaperLabel(theme.id, subtopic.name),
    difficultyId: spec.id,
    difficultyLabel: spec.label,
    wheelSize,
    wordCount: targetWords.length,
    targetWords,
    masterWord: targetWords.join(', '),
    moodIndex,
    moodId: moodPool[moodIndex].id || 'day',
    paletteIndex,
    isMilestone: levelNumber === 1 || levelNumber % 100 === 0 || levelNumber === MAX_LEVELS,
  };

  levelEntryCache.set(levelNumber, entry);
  return entry;
}

export function buildFullCatalog() {
  if (!cachedFullCatalog) {
    cachedFullCatalog = [];
    for (let i = 1; i <= MAX_LEVELS; i++) {
      cachedFullCatalog.push(buildLevelEntry(i));
    }
  }
  return cachedFullCatalog;
}

export function getFullCatalog() {
  return {
    get length() {
      return MAX_LEVELS;
    },
    at(index) {
      const n = Math.max(1, Math.min(MAX_LEVELS, index + 1));
      return buildLevelEntry(n);
    },
    [Symbol.iterator]: function* () {
      for (let i = 1; i <= MAX_LEVELS; i++) yield buildLevelEntry(i);
    },
  };
}

export function getLevelMeta(levelNumber) {
  const clamped = Math.max(1, Math.min(MAX_LEVELS, Number(levelNumber) || 1));
  const entry = buildLevelEntry(clamped);
  const theme = THEME_BY_ID[entry.topicId] || THEMES[0];
  const subtopic =
    (theme.subtopics || []).find((s) => s.name === entry.subtopicName) ||
    (theme.subtopics || [])[0] ||
    { name: theme.name, easy: theme.anchors || [], medium: [], hard: [] };
  const palettes = [theme.palette, ...(theme.altPalettes || [])].filter(Boolean);
  const colors = palettes[entry.paletteIndex % palettes.length] || ['#0F172A', '#1E293B', '#334155'];
  const moodPool =
    Array.isArray(LIGHTING_MOODS) && LIGHTING_MOODS.length > 0
      ? LIGHTING_MOODS
      : [{ id: 'day', label: 'Day', overlay: 'rgba(255,255,255,0.04)' }];
  const mood = moodPool[entry.moodIndex % moodPool.length];

  return { ...entry, theme, subtopic, colors, mood };
}

export function generateLevelPuzzle(levelNumber) {
  const meta = getLevelMeta(levelNumber);
  const spec = getDifficultySpec(meta.levelNumber);
  const seed = levelSeedFor(meta.levelNumber);
  const rng = mulberry32((seed ^ 0x5bd1e995) >>> 0);

  const crosswordData = generateCrosswordData(
    meta.theme,
    meta.subtopic,
    rng,
    spec,
    meta.targetWords
  );

  return {
    levelNumber: meta.levelNumber,
    seed,
    id: `lvl-${meta.levelNumber}`,
    isRandom: false,
    theme: meta.theme,
    subtopic: meta.subtopicName,
    wallpaperLabel: meta.wallpaperLabel,
    difficultyLabel: meta.difficultyLabel,
    mood: meta.mood,
    colors: meta.colors,
    mode: 'wheel',
    wheelSize: crosswordData.wheelLetters.length,
    words: crosswordData.words,
    isMilestone: meta.isMilestone,
    crosswordData,
    searchData: null,
  };
}

export function generateRandomPuzzle({
  themeId = 'any',
  mode = 'mixed',
  previousMode = null,
} = {}) {
  const seed = (Math.floor(Math.random() * 1e9) ^ Date.now()) >>> 0;
  const rng = mulberry32(seed);
  const theme =
    themeId === 'any'
      ? THEMES[Math.floor(rng() * THEMES.length)]
      : THEME_BY_ID[themeId] || THEMES[0];

  let chosenMode = mode;
  if (mode === 'mixed') {
    if (previousMode === 'wheel') chosenMode = 'search';
    else if (previousMode === 'search') chosenMode = 'wheel';
    else chosenMode = rng() < 0.5 ? 'wheel' : 'search';
  }

  const moodPool =
    Array.isArray(LIGHTING_MOODS) && LIGHTING_MOODS.length > 0
      ? LIGHTING_MOODS
      : [{ id: 'day', label: 'Day', overlay: 'rgba(255,255,255,0.04)' }];
  const mood = moodPool[Math.floor(rng() * moodPool.length)];
  const palettes = [theme.palette, ...(theme.altPalettes || [])].filter(Boolean);
  const colors = palettes[Math.floor(rng() * palettes.length)] || ['#0F172A', '#1E293B', '#334155'];
  const subtopicObj = theme.subtopics[Math.floor(rng() * theme.subtopics.length)];

  if (chosenMode === 'search') {
    const spec = {
      id: 'medium', label: 'Random', wordCount: 6, gridSize: 9,
      tierOrder: ['medium', 'easy', 'hard'],
      dirKeys: DIR_KEYS_BY_LEVEL.hard,
    };
    const words = pickSubtopicWordsForSearch(theme, subtopicObj, spec, rng);
    const searchData = generateWordSearchBoard(
      words, spec.gridSize, spec.dirKeys,
      `rnd-${seed}-${words.join('')}`, rng
    );

    return {
      levelNumber: null, seed, id: `rnd-s-${seed}`, isRandom: true,
      theme, subtopic: subtopicObj.name,
      wallpaperLabel: getWallpaperLabel(theme.id, subtopicObj.name),
      difficultyLabel: 'Random', mood, colors, mode: 'search',
      gridSize: spec.gridSize, words: searchData.words,
      directions: spec.dirKeys, isMilestone: false,
      searchData, crosswordData: null,
    };
  }

  const spec = {
    id: 'random', label: 'Random', levelMax: 500,
    minWords: 3, targetWords: 6,
    minWheelLetters: 5, maxWheelLetters: 8,
    maxWordLen: 7,
    tierOrder: ['easy', 'medium', 'hard'],
  };
  const crosswordData = generateCrosswordData(theme, subtopicObj, rng, spec);

  return {
    levelNumber: null, seed, id: `rnd-w-${seed}`, isRandom: true,
    theme, subtopic: subtopicObj.name,
    wallpaperLabel: getWallpaperLabel(theme.id, subtopicObj.name),
    difficultyLabel: 'Random', mood, colors, mode: 'wheel',
    wheelSize: crosswordData.wheelLetters.length,
    words: crosswordData.words, isMilestone: false,
    crosswordData, searchData: null,
  };
}