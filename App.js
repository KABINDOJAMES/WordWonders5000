import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Modal,
  Alert,
  StatusBar,
  Vibration,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import Svg, { Polyline } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

import { ThemeWallpaper } from './src/components/ThemeWallpaper';
import { LevelBrowserModal } from './src/components/LevelBrowserModal';
import SettingsScreen from './src/components/SettingsScreen';
import {
  MAX_LEVELS,
  getLevelMeta,
  generateLevelPuzzle,
  generateRandomPuzzle,
} from './src/engine/puzzleGenerator';
import { getWordDefinition } from './src/data/wordDefinitions';
import { WinModal } from './src/components/WinAndRandomModals';
import {
  initSounds,
  setMuted,
  playLetterTap,
  playWordFound,
  playBonusAccept,
  playWin,
  playMilestoneBurst,
  playBigMilestone,
  playFinale,
} from './src/audio/soundManager';

const STORAGE_KEY = '@word_wonders_5000_progress_v4';
const RATE_STORAGE_KEY = '@word_wonders_rate_state_v1';
const FALLBACK_PACKAGE = 'com.anotech.wordwonders';
const HINT_COST = 25;
const DEFINITION_HIDE_MS = 5000;

const DAY_MS = 24 * 60 * 60 * 1000;
// 2 days, 2 weeks (14), 1 month (30), 2 months (60), 3 months (90), then every 30 days
const RATE_MILESTONES_DAYS = [2, 14, 30, 60, 90];

const FOUND_COLORS = [
  'rgba(52, 211, 153, 0.42)',
  'rgba(56, 189, 248, 0.42)',
  'rgba(251, 191, 36, 0.44)',
  'rgba(167, 139, 250, 0.44)',
  'rgba(251, 113, 133, 0.42)',
  'rgba(251, 146, 60, 0.42)',
  'rgba(45, 212, 191, 0.42)',
  'rgba(192, 132, 252, 0.42)',
];

const DEFAULT_PROGRESS = {
  currentLevel: 1,
  highestUnlocked: 1,
  completedLevels: {},
  coins: 250,
  xp: 0,
  randomPlayed: 0,
  bonusJarWords: 0,
  settings: {
    dimWallpaper: false,
    soundEnabled: true,
    vibrationEnabled: true,
    showWallpaperBadge: true,
    unlockAll: false,
  },
};

const DEFAULT_RATE_STATE = {
  installedAt: 0,
  lastPromptStage: -1,
  hasRated: false,
  neverAsk: false,
};

function getConsecutiveUnlocked(completedLevels = {}) {
  let n = 1;
  while (n < MAX_LEVELS && completedLevels[n]) {
    n += 1;
  }
  return n;
}

function getCurrentRateStage(elapsedDays) {
  if (elapsedDays < RATE_MILESTONES_DAYS[0]) return -1;
  if (elapsedDays >= 90) {
    const extraMonths = Math.floor((elapsedDays - 90) / 30);
    return RATE_MILESTONES_DAYS.length - 1 + extraMonths;
  }
  let stage = -1;
  for (let i = 0; i < RATE_MILESTONES_DAYS.length; i++) {
    if (elapsedDays >= RATE_MILESTONES_DAYS[i]) stage = i;
  }
  return stage;
}

function buzz(enabled, duration = 18) {
  if (!enabled) return;
  try {
    Vibration.vibrate(duration);
  } catch {}
}

function milestoneKindFor(levelNumber) {
  if (levelNumber === 5000) return 'finale';
  if (levelNumber % 100 === 0) return 'big';
  if (levelNumber % 10 === 0) return 'burst';
  return null;
}

function getLineCells(start, end, gridSize) {
  if (!start || !end) return [];
  const drRaw = end.row - start.row;
  const dcRaw = end.col - start.col;
  if (drRaw === 0 && dcRaw === 0) return [start];

  const angle = Math.atan2(drRaw, dcRaw);
  const octant = Math.round(angle / (Math.PI / 4));
  const dirMap = {
    0: [0, 1],
    1: [1, 1],
    2: [1, 0],
    3: [1, -1],
    4: [0, -1],
    '-4': [0, -1],
    '-3': [-1, -1],
    '-2': [-1, 0],
    '-1': [-1, 1],
  };
  const [dr, dc] = dirMap[octant] || [0, 1];
  const steps = Math.max(Math.abs(drRaw), Math.abs(dcRaw));
  const cells = [];

  for (let i = 0; i <= steps; i++) {
    const r = start.row + dr * i;
    const c = start.col + dc * i;
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) break;
    cells.push({ row: r, col: c });
  }
  return cells;
}

/* ---------------------------------------------------------------- *
-  Rate Us Modal
- ---------------------------------------------------------------- */
function RateUsModal({
  visible,
  clearedCount,
  onRateNow,
  onLater,
  onNeverAsk,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onLater}
    >
      <View style={styles.rateBackdrop}>
        <View style={styles.rateCard}>
          <TouchableOpacity
            style={styles.rateCloseBtn}
            onPress={onLater}
            hitSlop={10}
          >
            <Ionicons name="close" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <View style={styles.rateStarsRow}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Ionicons key={i} name="star" size={28} color="#FBBF24" />
            ))}
          </View>

          <Text style={styles.rateTitle}>Enjoying Word Wonders?</Text>
          <Text style={styles.rateBody}>
            {clearedCount > 0
              ? `You have cleared ${clearedCount.toLocaleString()} level${
                  clearedCount === 1 ? '' : 's'
                }! `
              : ''}
            A quick rating on Google Play helps us keep improving puzzles and adding more word fun.
          </Text>

          <TouchableOpacity
            style={styles.ratePrimaryBtn}
            onPress={onRateNow}
            activeOpacity={0.85}
          >
            <Ionicons name="star" size={18} color="#0F172A" />
            <Text style={styles.ratePrimaryText}>Rate Now</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rateSecondaryBtn}
            onPress={onLater}
            activeOpacity={0.78}
          >
            <Text style={styles.rateSecondaryText}>Remind Me Later</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rateNeverBtn}
            onPress={onNeverAsk}
            activeOpacity={0.7}
          >
            <Text style={styles.rateNeverText}>No, thanks</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

/* ---------------------------------------------------------------- *
-  Definition Panel — floating, no background, capped to 2 lines
- ---------------------------------------------------------------- */
function DefinitionPanel({ word, accent = '#FBBF24' }) {
  if (!word) return null;
  const def = getWordDefinition(word) || 'A themed word.';

  return (
    <View style={styles.definitionFloat} pointerEvents="none">
      <Text style={[styles.definitionWord, { color: accent }]} numberOfLines={1}>
        {word}
      </Text>
      <Text style={styles.definitionText} numberOfLines={2}>
        {def}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- *
-  WheelPlayArea
- ---------------------------------------------------------------- */
function WheelPlayArea({
  puzzle,
  foundWords,
  revealedKeys,
  bonusFound,
  shuffleToken,
  haptics,
  onWordFound,
  onBonusWord,
}) {
  const { width, height } = useWindowDimensions();
  const cw = puzzle.crosswordData;

  const [wheelLetters, setWheelLetters] = useState(cw?.wheelLetters || []);
  const [activeIndices, setActiveIndices] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [infoWord, setInfoWord] = useState('');

  const wheelRef = useRef(null);
  const originRef = useRef({ x: 0, y: 0, ready: false });
  const startLocalRef = useRef({ x: 0, y: 0 });
  const startPageRef = useRef({ x: 0, y: 0 });
  const activeIndicesRef = useRef([]);
  const wheelLettersRef = useRef(wheelLetters);
  const foundRef = useRef(new Set(foundWords));
  const bonusRef = useRef(new Set(bonusFound));
  const cwRef = useRef(cw);
  const onWordFoundRef = useRef(onWordFound);
  const onBonusWordRef = useRef(onBonusWord);
  const feedbackTimerRef = useRef(null);
  const infoTimerRef = useRef(null);

  wheelLettersRef.current = wheelLetters;
  foundRef.current = new Set(foundWords);
  bonusRef.current = new Set(bonusFound);
  cwRef.current = cw;
  onWordFoundRef.current = onWordFound;
  onBonusWordRef.current = onBonusWord;

  const showInfoWord = useCallback((w) => {
    setInfoWord(w);
    if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    infoTimerRef.current = setTimeout(() => {
      setInfoWord('');
      infoTimerRef.current = null;
    }, DEFINITION_HIDE_MS);
  }, []);

  useEffect(() => {
    setWheelLetters(cw?.wheelLetters || []);
    setActiveIndices([]);
    activeIndicesRef.current = [];
    setFeedback('');
    setInfoWord('');
    if (infoTimerRef.current) {
      clearTimeout(infoTimerRef.current);
      infoTimerRef.current = null;
    }
  }, [puzzle.id, cw]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (shuffleToken === 0) return;
    setWheelLetters((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    activeIndicesRef.current = [];
    setActiveIndices([]);
  }, [shuffleToken]);

  const letterCount = Math.max(wheelLetters.length, 3);
  const wheelSize = Math.min(width - 28, Math.floor(height * 0.30), 280);
  const half = wheelSize / 2 - 10;
  const sinVal = Math.sin(Math.PI / letterCount);
  const k = 0.85 * sinVal;
  const maxNonOverlapTile = Math.floor((2 * half * k) / (1 + k));
  const tileSize = Math.max(32, Math.min(52, maxNonOverlapTile));
  const wheelRadius = Math.max(40, half - tileSize / 2);
  const center = wheelSize / 2;
  const chord = 2 * wheelRadius * sinVal;
  const hitRadius = Math.min(tileSize * 0.62, chord * 0.48);

  const positions = useMemo(() => {
    const n = wheelLetters.length || 1;
    return wheelLetters.map((_, i) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      return {
        x: center + wheelRadius * Math.cos(angle),
        y: center + wheelRadius * Math.sin(angle),
      };
    });
  }, [wheelLetters, center, wheelRadius]);

  const positionsRef = useRef(positions);
  positionsRef.current = positions;
  const hitRadiusRef = useRef(hitRadius);
  hitRadiusRef.current = hitRadius;

  const measureWheel = useCallback(() => {
    if (!wheelRef.current) return;
    wheelRef.current.measureInWindow((x, y) => {
      if (typeof x === 'number' && typeof y === 'number') {
        originRef.current = { x, y, ready: true };
      }
    });
  }, []);

  const hitTileAt = useCallback((rx, ry) => {
    const r = hitRadiusRef.current;
    const rSq = r * r;
    let bestIdx = -1;
    let bestDistSq = rSq;
    for (let i = 0; i < positionsRef.current.length; i++) {
      const p = positionsRef.current[i];
      const dx = rx - p.x;
      const dy = ry - p.y;
      const dSq = dx * dx + dy * dy;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    return bestIdx;
  }, []);

  const showTempFeedback = useCallback((msg) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(msg);
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback('');
    }, 1150);
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const rx = typeof locationX === 'number' ? locationX : pageX - originRef.current.x;
          const ry = typeof locationY === 'number' ? locationY : pageY - originRef.current.y;
          startLocalRef.current = { x: rx, y: ry };
          startPageRef.current = { x: pageX, y: pageY };

          const idx = hitTileAt(rx, ry);
          if (idx >= 0) {
            activeIndicesRef.current = [idx];
            setActiveIndices([idx]);
            buzz(haptics, 10);
            playLetterTap();
          }
        },
        onPanResponderMove: (evt) => {
          const { pageX, pageY } = evt.nativeEvent;
          const rx = startLocalRef.current.x + (pageX - startPageRef.current.x);
          const ry = startLocalRef.current.y + (pageY - startPageRef.current.y);
          const idx = hitTileAt(rx, ry);
          if (idx < 0) return;

          const cur = activeIndicesRef.current;
          if (cur.length >= 2 && cur[cur.length - 2] === idx) {
            const next = cur.slice(0, -1);
            activeIndicesRef.current = next;
            setActiveIndices(next);
            return;
          }
          if (!cur.includes(idx)) {
            const next = [...cur, idx];
            activeIndicesRef.current = next;
            setActiveIndices(next);
            buzz(haptics, 8);
            playLetterTap();
          }
        },
        onPanResponderRelease: () => {
          const cur = activeIndicesRef.current;
          const spelled = cur.map((i) => wheelLettersRef.current[i] || '').join('');
          activeIndicesRef.current = [];
          setActiveIndices([]);

          if (spelled.length < 3) return;
          const data = cwRef.current;
          if (!data) return;

          if (data.words.includes(spelled)) {
            showInfoWord(spelled);
            if (foundRef.current.has(spelled)) {
              showTempFeedback('Already found');
            } else {
              buzz(haptics, 24);
              playWordFound();
              onWordFoundRef.current(spelled);
              showTempFeedback(`+${spelled.length * 4} coins`);
            }
          } else if (data.bonusWords.includes(spelled)) {
            showInfoWord(spelled);
            if (bonusRef.current.has(spelled)) {
              showTempFeedback('Already in Bonus Jar');
            } else {
              buzz(haptics, 16);
              playBonusAccept();
              onBonusWordRef.current(spelled);
              showTempFeedback('Theme bonus saved!');
            }
          } else {
            showTempFeedback('Not in this topic');
          }
        },
        onPanResponderTerminate: () => {
          activeIndicesRef.current = [];
          setActiveIndices([]);
        },
      }),
    [haptics, hitTileAt, showTempFeedback, showInfoWord]
  );

  if (!cw) return null;

  const solvedCoordSet = new Set();
  cw.answers.forEach((a) => {
    if (foundWords.includes(a.word)) {
      a.coords.forEach((c) => solvedCoordSet.add(`${c.row},${c.col}`));
    }
  });

  const blankRowFlags = cw.cellGrid.map((row) => row.every((cell) => !cell));
  const visualRows = blankRowFlags.reduce((sum, isBlank) => sum + (isBlank ? 0.35 : 1), 0);
  const maxGridW = Math.min(width - 28, 410);
  const maxGridH = Math.min(height * 0.28, 240);
  const gap = cw.cols >= 9 || cw.rows >= 9 ? 3 : 4;
  const cellSize = Math.floor(
    Math.min(
      (maxGridW - gap * Math.max(cw.cols - 1, 0)) / Math.max(cw.cols, 1),
      (maxGridH - gap * Math.max(cw.rows - 1, 0)) / Math.max(visualRows, 1),
      44
    )
  );
  const spacerHeight = Math.max(8, Math.floor(cellSize * 0.35));

  const activeWord = activeIndices.map((i) => wheelLetters[i] || '').join('');
  const polyPoints = activeIndices
    .map((i) => `${positions[i]?.x || 0},${positions[i]?.y || 0}`)
    .join(' ');
  const accent = puzzle.theme.accent || '#FBBF24';

  return (
    <View style={styles.cwInner}>
      <View style={styles.cwGridWrap}>
        {cw.cellGrid.map((row, r) => {
          if (blankRowFlags[r]) {
            return <View key={`cw-gap-${r}`} style={{ height: spacerHeight }} />;
          }
          return (
            <View key={`cw-r-${r}`} style={{ flexDirection: 'row', gap, marginBottom: gap }}>
              {row.map((letter, c) => {
                const key = `${r},${c}`;
                if (!letter) {
                  return <View key={key} style={{ width: cellSize, height: cellSize }} />;
                }
                const solved = solvedCoordSet.has(key);
                const hinted = revealedKeys.includes(key);
                return (
                  <View
                    key={key}
                    style={[
                      styles.cwCell,
                      { width: cellSize, height: cellSize },
                      solved && { backgroundColor: accent, borderColor: '#FFFFFF' },
                      hinted && !solved && styles.cwCellHinted,
                    ]}
                  >
                    {(solved || hinted) && (
                      <Text
                        style={[
                          styles.cwCellText,
                          { fontSize: Math.max(12, Math.floor(cellSize * 0.52)) },
                          solved && { color: '#0F172A' },
                        ]}
                      >
                        {letter}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>

      <View style={styles.previewSlot}>
        {activeWord.length > 0 ? (
          <View style={[styles.previewPill, { backgroundColor: accent }]}>
            <Text style={styles.previewText}>{activeWord}</Text>
          </View>
        ) : feedback ? (
          <View style={styles.feedbackPill}>
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        ) : (
          <View style={styles.topicBadgePill}>
            <Ionicons name="compass-outline" size={14} color={accent} />
            <Text style={styles.topicBadgeText} numberOfLines={1}>
              {puzzle.theme.name} • {puzzle.subtopic}  ·  {foundWords.length}/{puzzle.words.length}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.definitionSlot}>
        <DefinitionPanel word={infoWord} accent={accent} />
      </View>

      <View
        ref={wheelRef}
        onLayout={measureWheel}
        style={[
          styles.wheelOuter,
          { width: wheelSize, height: wheelSize, borderRadius: wheelSize / 2 },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width={wheelSize} height={wheelSize} style={StyleSheet.absoluteFill}>
            {activeIndices.length >= 2 && (
              <Polyline
                points={polyPoints}
                fill="none"
                stroke={accent}
                strokeWidth={Math.max(5, Math.floor(tileSize * 0.14))}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.9"
              />
            )}
          </Svg>

          {wheelLetters.map((letter, i) => {
            const p = positions[i];
            const selected = activeIndices.includes(i);
            return (
              <View
                key={`wl-${i}`}
                style={[
                  styles.wheelTile,
                  {
                    width: tileSize,
                    height: tileSize,
                    borderRadius: tileSize / 2,
                    left: p.x - tileSize / 2,
                    top: p.y - tileSize / 2,
                  },
                  selected && {
                    backgroundColor: accent,
                    borderColor: '#FFFFFF',
                    transform: [{ scale: 1.09 }],
                  },
                ]}
              >
                <Text
                  style={[
                    styles.wheelTileText,
                    { fontSize: Math.max(15, Math.floor(tileSize * 0.45)) },
                    selected && { color: '#0F172A' },
                  ]}
                >
                  {letter}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- *
-  WordSearchPlayArea
- ---------------------------------------------------------------- */
function WordSearchPlayArea({
  puzzle,
  foundWords,
  hintCellKey,
  hintWord,
  haptics,
  onWordFound,
}) {
  const { width, height } = useWindowDimensions();
  const gridSize = puzzle.gridSize;
  const boardPx = Math.floor(Math.min(width - 28, height * 0.45, 400));
  const cellPx = boardPx / gridSize;

  const [dragCells, setDragCells] = useState([]);
  const [previewWord, setPreviewWord] = useState('');
  const [infoWord, setInfoWord] = useState('');

  const boardRef = useRef(null);
  const originRef = useRef({ x: 0, y: 0, ready: false });
  const startLocalRef = useRef({ x: 0, y: 0 });
  const startPageRef = useRef({ x: 0, y: 0 });
  const startCellRef = useRef(null);
  const dragCellsRef = useRef([]);
  const foundSetRef = useRef(new Set(foundWords));
  const puzzleRef = useRef(puzzle);
  const onWordFoundRef = useRef(onWordFound);
  const infoTimerRef = useRef(null);

  foundSetRef.current = new Set(foundWords);
  puzzleRef.current = puzzle;
  onWordFoundRef.current = onWordFound;

  const showInfoWord = useCallback((w) => {
    setInfoWord(w);
    if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    infoTimerRef.current = setTimeout(() => {
      setInfoWord('');
      infoTimerRef.current = null;
    }, DEFINITION_HIDE_MS);
  }, []);

  const measureBoard = useCallback(() => {
    if (!boardRef.current) return;
    boardRef.current.measureInWindow((x, y) => {
      if (typeof x === 'number' && typeof y === 'number') {
        originRef.current = { x, y, ready: true };
      }
    });
  }, []);

  useEffect(() => {
    setDragCells([]);
    setPreviewWord('');
    setInfoWord('');
    startCellRef.current = null;
    dragCellsRef.current = [];
    if (infoTimerRef.current) {
      clearTimeout(infoTimerRef.current);
      infoTimerRef.current = null;
    }
  }, [puzzle.id]);

  useEffect(() => {
    return () => {
      if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    };
  }, []);

  const cellFromLocal = useCallback(
    (rx, ry) => {
      const col = Math.max(0, Math.min(gridSize - 1, Math.floor(rx / cellPx)));
      const row = Math.max(0, Math.min(gridSize - 1, Math.floor(ry / cellPx)));
      return { row, col };
    },
    [cellPx, gridSize]
  );

  const cellHighlights = useMemo(() => {
    const map = {};
    const placed = puzzle.searchData?.placedWords || [];
    placed.forEach((p, idx) => {
      if (!foundWords.includes(p.word)) return;
      const col = FOUND_COLORS[idx % FOUND_COLORS.length];
      p.coords.forEach(({ row, col: c }) => {
        map[`${row},${c}`] = col;
      });
    });
    return map;
  }, [puzzle, foundWords]);

  const activeKeySet = useMemo(() => {
    const s = new Set();
    dragCells.forEach((pt) => s.add(`${pt.row},${pt.col}`));
    return s;
  }, [dragCells]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const rx = typeof locationX === 'number' ? locationX : pageX - originRef.current.x;
          const ry = typeof locationY === 'number' ? locationY : pageY - originRef.current.y;
          startLocalRef.current = { x: rx, y: ry };
          startPageRef.current = { x: pageX, y: pageY };

          const start = cellFromLocal(rx, ry);
          startCellRef.current = start;
          dragCellsRef.current = [start];
          setDragCells([start]);
          const grid = puzzleRef.current.searchData?.grid || [];
          setPreviewWord(grid[start.row]?.[start.col] || '');
          buzz(haptics, 8);
          playLetterTap();
        },
        onPanResponderMove: (evt) => {
          const start = startCellRef.current;
          if (!start) return;
          const { pageX, pageY } = evt.nativeEvent;
          const rx = startLocalRef.current.x + (pageX - startPageRef.current.x);
          const ry = startLocalRef.current.y + (pageY - startPageRef.current.y);
          const end = cellFromLocal(rx, ry);
          const line = getLineCells(start, end, puzzleRef.current.gridSize);
          dragCellsRef.current = line;
          setDragCells(line);
          const grid = puzzleRef.current.searchData?.grid || [];
          setPreviewWord(line.map((pt) => grid[pt.row]?.[pt.col] || '').join(''));
        },
        onPanResponderRelease: () => {
          const line = dragCellsRef.current;
          const grid = puzzleRef.current.searchData?.grid || [];
          const fwd = line.map((pt) => grid[pt.row]?.[pt.col] || '').join('');
          const rev = fwd.split('').reverse().join('');
          const targets = puzzleRef.current.words || [];
          const matched = targets.find(
            (w) => !foundSetRef.current.has(w) && (w === fwd || w === rev)
          );
          if (matched) {
            buzz(haptics, 22);
            playWordFound();
            showInfoWord(matched);
            onWordFoundRef.current(matched);
          }
          startCellRef.current = null;
          dragCellsRef.current = [];
          setDragCells([]);
          setPreviewWord('');
        },
        onPanResponderTerminate: () => {
          startCellRef.current = null;
          dragCellsRef.current = [];
          setDragCells([]);
          setPreviewWord('');
        },
      }),
    [cellFromLocal, haptics, showInfoWord]
  );

  const fontSize = Math.max(12, Math.min(22, Math.floor(cellPx * 0.48)));
  const accent = puzzle.theme.accent || '#FBBF24';

  return (
    <View style={styles.playInner}>
      <View style={styles.wordBank}>
        {puzzle.words.map((word) => {
          const found = foundWords.includes(word);
          const isHinted = !found && hintWord === word;
          return (
            <TouchableOpacity
              key={word}
              onPress={() => showInfoWord(word)}
              style={[
                styles.wordChip,
                found && styles.wordChipFound,
                isHinted && styles.wordChipHinted,
              ]}
            >
              {found && <Ionicons name="checkmark" size={12} color="#34D399" />}
              <Text style={[styles.wordChipText, found && styles.wordChipTextFound]}>
                {word}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.previewSlot}>
        {previewWord.length > 0 ? (
          <View style={[styles.previewPill, { backgroundColor: accent }]}>
            <Text style={styles.previewText}>{previewWord}</Text>
          </View>
        ) : (
          <View style={styles.topicBadgePill}>
            <Ionicons name="compass-outline" size={14} color={accent} />
            <Text style={styles.topicBadgeText} numberOfLines={1}>
              {puzzle.theme.name} • {puzzle.subtopic}  ·  {foundWords.length}/{puzzle.words.length}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.definitionSlot}>
        <DefinitionPanel word={infoWord} accent={accent} />
      </View>

      <View
        ref={boardRef}
        onLayout={measureBoard}
        style={[styles.gridCard, { width: boardPx, height: boardPx }]}
        {...panResponder.panHandlers}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {(puzzle.searchData?.grid || []).map((row, rIdx) => (
            <View key={`r-${rIdx}`} style={{ flexDirection: 'row', height: cellPx }}>
              {row.map((letter, cIdx) => {
                const key = `${rIdx},${cIdx}`;
                const isSelected = activeKeySet.has(key);
                const foundBg = cellHighlights[key];
                const isHintCell = hintCellKey === key;

                return (
                  <View
                    key={key}
                    style={[
                      styles.gridCell,
                      { width: cellPx, height: cellPx },
                      foundBg && { backgroundColor: foundBg, borderRadius: cellPx * 0.25 },
                      isHintCell && !foundBg && styles.hintCell,
                      isSelected && { backgroundColor: accent, borderRadius: cellPx * 0.28 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.cellLetter,
                        { fontSize },
                        isSelected && styles.cellLetterSelected,
                      ]}
                    >
                      {letter}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- *
-  MainApp
- ---------------------------------------------------------------- */
function MainApp() {
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [rateState, setRateState] = useState(DEFAULT_RATE_STATE);
  const [loaded, setLoaded] = useState(false);

  const [screen, setScreen] = useState('home'); // 'home' | 'play' | 'settings'
  const [puzzle, setPuzzle] = useState(null);
  const [foundWords, setFoundWords] = useState([]);
  const [revealedKeys, setRevealedKeys] = useState([]);
  const [bonusFound, setBonusFound] = useState([]);
  const [hintCellKey, setHintCellKey] = useState(null);
  const [hintWord, setHintWord] = useState(null);
  const [shuffleToken, setShuffleToken] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [showWin, setShowWin] = useState(false);
  const [lastReward, setLastReward] = useState({ coins: 25, xp: 20 });
  const [showLevels, setShowLevels] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);

  const [lastRandomOpts, setLastRandomOpts] = useState({
    themeId: 'any',
    mode: 'mixed',
  });
  const lastRandomModeRef = useRef(null);
  const winTriggeredRef = useRef(false);

  // Load saved game progress (with migration) + Rate Us state
  useEffect(() => {
    (async () => {
      let initialSound = DEFAULT_PROGRESS.settings.soundEnabled;

      try {
        const [rawProgress, rawRate] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(RATE_STORAGE_KEY),
        ]);

        if (rawProgress) {
          const parsed = JSON.parse(rawProgress);
          const completedLevels = parsed.completedLevels || {};
          const strictUnlocked = getConsecutiveUnlocked(completedLevels);
          const savedSettings = parsed.settings || {};
          const legacyCombined =
            typeof savedSettings.haptics === 'boolean'
              ? savedSettings.haptics
              : true;

          const soundEnabled =
            typeof savedSettings.soundEnabled === 'boolean'
              ? savedSettings.soundEnabled
              : legacyCombined;
          const vibrationEnabled =
            typeof savedSettings.vibrationEnabled === 'boolean'
              ? savedSettings.vibrationEnabled
              : legacyCombined;

          const merged = {
            ...DEFAULT_PROGRESS,
            ...parsed,
            completedLevels,
            highestUnlocked: strictUnlocked,
            currentLevel: Math.min(
              Math.max(1, parsed.currentLevel || 1),
              strictUnlocked
            ),
            settings: {
              dimWallpaper: Boolean(savedSettings.dimWallpaper),
              showWallpaperBadge:
                typeof savedSettings.showWallpaperBadge === 'boolean'
                  ? savedSettings.showWallpaperBadge
                  : true,
              soundEnabled,
              vibrationEnabled,
              unlockAll: false,
            },
          };

          initialSound = merged.settings.soundEnabled;
          setProgress(merged);
          AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged)).catch(() => {});
        }

        if (rawRate) {
          const parsedRate = JSON.parse(rawRate);
          const nextRate = {
            ...DEFAULT_RATE_STATE,
            ...parsedRate,
            installedAt:
              typeof parsedRate.installedAt === 'number' && parsedRate.installedAt > 0
                ? parsedRate.installedAt
                : Date.now(),
          };
          setRateState(nextRate);
          if (!parsedRate.installedAt) {
            AsyncStorage.setItem(RATE_STORAGE_KEY, JSON.stringify(nextRate)).catch(() => {});
          }
        } else {
          const freshRate = {
            ...DEFAULT_RATE_STATE,
            installedAt: Date.now(),
          };
          setRateState(freshRate);
          AsyncStorage.setItem(RATE_STORAGE_KEY, JSON.stringify(freshRate)).catch(() => {});
        }
      } catch {}

      setMuted(!initialSound);
      setLoaded(true);
      initSounds()
        .then(() => setMuted(!initialSound))
        .catch(() => {});
    })();
  }, []);

  const persist = useCallback((next) => {
    setProgress(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const updateRateState = useCallback((updater) => {
    setRateState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      AsyncStorage.setItem(RATE_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  // Trigger Rate Us modal on Home at 2d, 14d, 30d, 60d, 90d, 120d, 150d...
  useEffect(() => {
    if (!loaded || screen !== 'home' || showLevels || showWin || showRateModal) {
      return;
    }
    if (rateState.hasRated || rateState.neverAsk || !rateState.installedAt) {
      return;
    }

    const elapsedDays = (Date.now() - rateState.installedAt) / DAY_MS;
    const currentStage = getCurrentRateStage(elapsedDays);
    if (currentStage <= rateState.lastPromptStage) return;

    const timer = setTimeout(() => {
      setShowRateModal(true);
    }, 1200);

    return () => clearTimeout(timer);
  }, [loaded, screen, showLevels, showWin, showRateModal, rateState]);

  const markRated = useCallback(() => {
    setShowRateModal(false);
    updateRateState((prev) => ({
      ...prev,
      hasRated: true,
    }));
  }, [updateRateState]);

  const handleRateNow = useCallback(async () => {
    const packageName = Constants.expoConfig?.android?.package ?? FALLBACK_PACKAGE;
    const marketUrl = `market://details?id=${packageName}`;
    const playStoreUrl = `https://play.google.com/store/apps/details?id=${packageName}`;
    markRated();
    try {
      const canOpen = await Linking.canOpenURL(marketUrl);
      await Linking.openURL(canOpen ? marketUrl : playStoreUrl);
    } catch {
      Alert.alert('Rate Word Wonders', 'Thank you for supporting Word Wonders!');
    }
  }, [markRated]);

  const handleRateLater = useCallback(() => {
    setShowRateModal(false);
    updateRateState((prev) => {
      const elapsedDays = (Date.now() - prev.installedAt) / DAY_MS;
      const stage = getCurrentRateStage(elapsedDays);
      return {
        ...prev,
        lastPromptStage: Math.max(prev.lastPromptStage, stage),
      };
    });
  }, [updateRateState]);

  const handleRateNever = useCallback(() => {
    setShowRateModal(false);
    updateRateState((prev) => ({
      ...prev,
      neverAsk: true,
    }));
  }, [updateRateState]);

  useEffect(() => {
    if (screen !== 'play' || showWin || !puzzle) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [screen, showWin, puzzle]);

  const homeMeta = useMemo(
    () => getLevelMeta(progress.currentLevel || 1),
    [progress.currentLevel]
  );

  const startPuzzle = useCallback((built) => {
    winTriggeredRef.current = false;
    setPuzzle(built);
    setFoundWords([]);
    setRevealedKeys([]);
    setBonusFound([]);
    setHintCellKey(null);
    setHintWord(null);
    setShuffleToken(0);
    setElapsedSec(0);
    setShowWin(false);
    setShowLevels(false);
    setShowRateModal(false);
    setScreen('play');
  }, []);

  const launchLevel = useCallback(
    (levelNumber, { fromWin = false } = {}) => {
      const clamped = Math.max(1, Math.min(MAX_LEVELS, levelNumber));
      const allowedMax = Math.max(1, progress.highestUnlocked || 1);

      if (!fromWin && clamped > allowedMax) {
        Alert.alert(
          'Level Locked',
          `Clear Level ${allowedMax} first to unlock Level ${clamped}.`
        );
        return;
      }

      startPuzzle(generateLevelPuzzle(clamped));
    },
    [progress.highestUnlocked, startPuzzle]
  );

  const launchRandom = useCallback(
    (opts) => {
      const chosen = opts || lastRandomOpts;
      setLastRandomOpts(chosen);
      const built = generateRandomPuzzle({
        ...chosen,
        previousMode: lastRandomModeRef.current,
      });
      lastRandomModeRef.current = built.mode;
      startPuzzle(built);
    },
    [lastRandomOpts, startPuzzle]
  );

  const finishPuzzle = useCallback((activePuzzle, bonusCountNow) => {
    if (!activePuzzle || winTriggeredRef.current) return;
    winTriggeredRef.current = true;

    const isWheel = activePuzzle.mode === 'wheel';
    const isRandom = activePuzzle.isRandom;
    const baseCoins = isWheel ? 30 : 25;
    const milestoneBonus =
      !isRandom && activePuzzle.levelNumber % 100 === 0 ? 150 : 0;
    const totalCoins = baseCoins + milestoneBonus + bonusCountNow * 5;
    const xpGain = isWheel ? 25 : 20;

    setLastReward({ coins: totalCoins, xp: xpGain });

    const milestone = !isRandom ? milestoneKindFor(activePuzzle.levelNumber) : null;
    if (milestone === 'finale') playFinale();
    else if (milestone === 'big') playBigMilestone();
    else if (milestone === 'burst') playMilestoneBurst();
    else playWin();

    setProgress((prev) => {
      const completedLevels = { ...(prev.completedLevels || {}) };
      let nextCurrent = prev.currentLevel;
      let nextUnlocked = prev.highestUnlocked;

      if (!isRandom && activePuzzle.levelNumber) {
        completedLevels[activePuzzle.levelNumber] = true;
        nextUnlocked = getConsecutiveUnlocked(completedLevels);
        nextCurrent = Math.min(
          MAX_LEVELS,
          Math.max(prev.currentLevel, activePuzzle.levelNumber + 1),
          nextUnlocked
        );
      }

      const next = {
        ...prev,
        currentLevel: nextCurrent,
        highestUnlocked: nextUnlocked,
        completedLevels,
        coins: prev.coins + totalCoins,
        xp: prev.xp + xpGain,
        randomPlayed: prev.randomPlayed + (isRandom ? 1 : 0),
      };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

    setTimeout(() => setShowWin(true), 360);
  }, []);

  const handleWordFound = useCallback(
    (word) => {
      if (!puzzle) return;
      setFoundWords((prev) => {
        if (prev.includes(word)) return prev;
        const next = [...prev, word];
        setHintCellKey(null);
        setHintWord(null);
        if (next.length >= puzzle.words.length) {
          finishPuzzle(puzzle, bonusFound.length);
        }
        return next;
      });
    },
    [bonusFound.length, finishPuzzle, puzzle]
  );

  const handleBonusWord = useCallback((word) => {
    setBonusFound((prev) => {
      if (prev.includes(word)) return prev;
      const next = [...prev, word];
      setProgress((cur) => {
        const jarCount = (cur.bonusJarWords || 0) + 1;
        const award = jarCount % 5 === 0 ? 50 : 0;
        const updated = {
          ...cur,
          bonusJarWords: jarCount,
          coins: cur.coins + award,
        };
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
        return updated;
      });
      return next;
    });
  }, []);

  const handleHint = useCallback(() => {
    if (!puzzle) return;
    if (progress.coins < HINT_COST) {
      Alert.alert(
        'Not enough coins',
        `Hints cost ${HINT_COST} coins. Clear a level to earn more!`
      );
      return;
    }

    if (puzzle.mode === 'wheel') {
      const cw = puzzle.crosswordData;
      const target = cw?.answers.find((a) => !foundWords.includes(a.word));
      if (!target) return;
      const hiddenCoord = target.coords.find(
        (c) => !revealedKeys.includes(`${c.row},${c.col}`)
      );
      if (!hiddenCoord) return;
      const key = `${hiddenCoord.row},${hiddenCoord.col}`;
      setRevealedKeys((prev) => [...prev, key]);
      persist({ ...progress, coins: progress.coins - HINT_COST });
      buzz(progress.settings.vibrationEnabled, 15);
      return;
    }

    const placed = puzzle.searchData?.placedWords || [];
    const target = placed.find((p) => !foundWords.includes(p.word));
    if (!target || !target.coords?.[0]) return;
    const first = target.coords[0];
    setHintCellKey(`${first.row},${first.col}`);
    setHintWord(target.word);
    persist({ ...progress, coins: progress.coins - HINT_COST });
    buzz(progress.settings.vibrationEnabled, 15);
  }, [foundWords, persist, progress, puzzle, revealedKeys]);

  const handleBonusJarPress = useCallback(() => {
    const remaining = 5 - ((progress.bonusJarWords || 0) % 5);
    Alert.alert(
      'Bonus Jar',
      `Theme bonus words this round: ${bonusFound.length}${
        bonusFound.length > 0 ? ` (${bonusFound.join(', ')})` : ''
      }\n\nTotal saved: ${progress.bonusJarWords || 0}\n${remaining} more bonus word${
        remaining === 1 ? '' : 's'
      } until +50 coins!`
    );
  }, [bonusFound, progress.bonusJarWords]);

  const toggleSetting = useCallback((key) => {
    setProgress((prev) => {
      const nextSettings = {
        ...prev.settings,
        [key]: !prev.settings[key],
      };
      const next = { ...prev, settings: nextSettings };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      if (key === 'soundEnabled') {
        setMuted(!nextSettings.soundEnabled);
      }
      return next;
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    persist(DEFAULT_PROGRESS);
    setMuted(!DEFAULT_PROGRESS.settings.soundEnabled);
    setScreen('home');
  }, [persist]);

  const clearedCount = Object.keys(progress.completedLevels || {}).length;

  const homeWordOfLevel = useMemo(() => {
    const words = homeMeta.targetWords || [];
    if (words.length === 0) return null;
    const w = words[0];
    return {
      word: w,
      definition: getWordDefinition(w) || 'A themed word.',
    };
  }, [homeMeta]);

  if (!loaded) {
    return (
      <View
        style={[
          styles.flex,
          { backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <Text style={{ color: '#F8FAFC', fontSize: 16, fontWeight: '700' }}>
          Loading Word Wonders...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {screen === 'home' ? (
        <View style={styles.flex}>
          <ThemeWallpaper
            themeId={homeMeta.theme.id}
            subtopic={homeMeta.subtopicName}
            colors={homeMeta.colors}
            accent={homeMeta.theme.accent}
            mood={homeMeta.mood}
            levelSeed={homeMeta.levelNumber}
            dim={progress.settings.dimWallpaper}
          />

          <SafeAreaView style={styles.safeHome} edges={['top', 'bottom']}>
            <View style={styles.homeTopBar}>
              <View style={styles.coinBadge}>
                <Ionicons name="sparkles" size={14} color="#FBBF24" />
                <Text style={styles.coinText}>{progress.coins}</Text>
              </View>
              <View style={styles.coinBadge}>
                <Ionicons name="trophy" size={14} color="#34D399" />
                <Text style={styles.coinText}>{clearedCount}/5,000</Text>
              </View>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => {
                  setShowRateModal(false);
                  setScreen('settings');
                }}
              >
                <Ionicons name="settings-outline" size={20} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            <View style={styles.homeHero}>
              <Text style={styles.brandTag}>5,000 THEMED WORD WHEEL LEVELS</Text>
              <Text style={styles.homeTitle}>Word Connect</Text>
              <View style={styles.themePreviewBadge}>
                <Ionicons
                  name="image-outline"
                  size={14}
                  color={homeMeta.theme.accent || '#FBBF24'}
                />
                <Text style={styles.themePreviewText}>
                  Next: {homeMeta.theme.name} • {homeMeta.wallpaperLabel}
                </Text>
              </View>

              {homeWordOfLevel && (
                <View style={styles.homeDefinitionStrip}>
                  <Text style={styles.homeDefinitionLabel}>Word of the level</Text>
                  <Text style={styles.homeDefinitionExample}>
                    <Text style={{ color: homeMeta.theme.accent || '#FBBF24', fontWeight: '900' }}>
                      {homeWordOfLevel.word}
                    </Text>
                    {' — '}
                    {homeWordOfLevel.definition}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.homeActions}>
              <TouchableOpacity
                style={[
                  styles.playHeroBtn,
                  { backgroundColor: homeMeta.theme.accent || '#FBBF24' },
                ]}
                onPress={() => launchLevel(progress.currentLevel)}
                activeOpacity={0.86}
              >
                <Ionicons name="play" size={22} color="#0F172A" />
                <View>
                  <Text style={styles.playHeroTitle}>Play Level {progress.currentLevel}</Text>
                  <Text style={styles.playHeroSub}>
                    {homeMeta.subtopicName} • {homeMeta.wordCount} words • {homeMeta.wheelSize} letters
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.homeTileRow}>
                <TouchableOpacity
                  style={styles.homeTile}
                  onPress={() => launchRandom({ themeId: 'any', mode: 'mixed' })}
                  activeOpacity={0.84}
                >
                  <Ionicons name="shuffle" size={24} color="#38BDF8" />
                  <Text style={styles.homeTileTitle}>Random Mode</Text>
                  <Text style={styles.homeTileSub}>Wheel + Word Search</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.homeTile}
                  onPress={() => {
                    setShowRateModal(false);
                    setShowLevels(true);
                  }}
                  activeOpacity={0.84}
                >
                  <Ionicons name="trophy-outline" size={24} color="#34D399" />
                  <Text style={styles.homeTileTitle}>{clearedCount} / 5,000</Text>
                  <Text style={styles.homeTileSub}>Browse levels</Text>
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </View>
      ) : screen === 'settings' ? (
        <SettingsScreen
          soundEnabled={progress.settings.soundEnabled}
          vibrationEnabled={progress.settings.vibrationEnabled}
          dimWallpaper={progress.settings.dimWallpaper}
          showWallpaperBadge={progress.settings.showWallpaperBadge}
          coins={progress.coins}
          xp={progress.xp}
          randomPlayed={progress.randomPlayed}
          bonusJarWords={progress.bonusJarWords || 0}
          highestLevel={progress.highestUnlocked}
          currentLevel={progress.currentLevel}
          completedCount={clearedCount}
          maxLevel={MAX_LEVELS}
          onToggleSound={() => toggleSetting('soundEnabled')}
          onToggleVibration={() => toggleSetting('vibrationEnabled')}
          onToggleDimWallpaper={() => toggleSetting('dimWallpaper')}
          onToggleWallpaperBadge={() => toggleSetting('showWallpaperBadge')}
          onRated={markRated}
          onResetStats={handleResetProgress}
          onBack={() => setScreen('home')}
        />
      ) : (
        <View style={styles.flex}>
          <ThemeWallpaper
            themeId={puzzle.theme.id}
            subtopic={puzzle.subtopic}
            colors={puzzle.colors}
            accent={puzzle.theme.accent}
            mood={puzzle.mood}
            levelSeed={puzzle.levelNumber || puzzle.seed || 77}
            dim={progress.settings.dimWallpaper}
          />

          <SafeAreaView style={styles.safePlay} edges={['top', 'bottom']}>
            <View style={styles.playHeader}>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={() => setScreen('home')}
              >
                <Ionicons name="chevron-back" size={22} color="#F8FAFC" />
              </TouchableOpacity>

              <View style={styles.headerPill}>
                <Text style={styles.playBadge} numberOfLines={1}>
                  {puzzle.isRandom
                    ? puzzle.mode === 'wheel'
                      ? 'RANDOM WHEEL'
                      : 'RANDOM WORD SEARCH'
                    : `LEVEL ${puzzle.levelNumber} • ${puzzle.difficultyLabel.toUpperCase()}`}
                </Text>
                {progress.settings.showWallpaperBadge && (
                  <Text style={styles.playSub} numberOfLines={1}>
                    {puzzle.wallpaperLabel}
                  </Text>
                )}
              </View>

              <View style={styles.coinBadge}>
                <Ionicons name="sparkles" size={13} color="#FBBF24" />
                <Text style={styles.coinText}>{progress.coins}</Text>
              </View>
            </View>

            <View style={styles.boardHost}>
              {puzzle.mode === 'wheel' ? (
                <WheelPlayArea
                  puzzle={puzzle}
                  foundWords={foundWords}
                  revealedKeys={revealedKeys}
                  bonusFound={bonusFound}
                  shuffleToken={shuffleToken}
                  haptics={progress.settings.vibrationEnabled}
                  onWordFound={handleWordFound}
                  onBonusWord={handleBonusWord}
                />
              ) : (
                <WordSearchPlayArea
                  puzzle={puzzle}
                  foundWords={foundWords}
                  hintCellKey={hintCellKey}
                  hintWord={hintWord}
                  haptics={progress.settings.vibrationEnabled}
                  onWordFound={handleWordFound}
                />
              )}
            </View>

            <View style={styles.toolbar}>
              <TouchableOpacity style={styles.toolBtn} onPress={handleHint}>
                <Ionicons name="bulb-outline" size={20} color="#FBBF24" />
                <Text style={styles.toolLabel}>Hint ({HINT_COST})</Text>
              </TouchableOpacity>

              {puzzle.mode === 'wheel' && (
                <>
                  <TouchableOpacity
                    style={styles.toolBtn}
                    onPress={() => setShuffleToken((n) => n + 1)}
                  >
                    <Ionicons name="shuffle" size={20} color="#38BDF8" />
                    <Text style={styles.toolLabel}>Shuffle</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.toolBtn} onPress={handleBonusJarPress}>
                    <Ionicons name="gift-outline" size={20} color="#34D399" />
                    <Text style={styles.toolLabel}>Jar ({bonusFound.length})</Text>
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                style={styles.toolBtn}
                onPress={() =>
                  puzzle.isRandom ? launchRandom(lastRandomOpts) : launchLevel(puzzle.levelNumber)
                }
              >
                <Ionicons name="refresh" size={20} color="#E2E8F0" />
                <Text style={styles.toolLabel}>
                  {puzzle.isRandom ? 'New Mix' : 'Restart'}
                </Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      )}

      <WinModal
        visible={showWin}
        puzzle={puzzle}
        reward={lastReward}
        elapsedSec={elapsedSec}
        bonusCount={bonusFound.length}
        onNext={() => {
          if (puzzle?.isRandom) launchRandom(lastRandomOpts);
          else if (puzzle?.levelNumber >= MAX_LEVELS) {
            launchRandom({ themeId: 'any', mode: 'mixed' });
          } else {
            launchLevel(puzzle.levelNumber + 1, { fromWin: true });
          }
        }}
        onReplay={() =>
          puzzle?.isRandom ? startPuzzle(puzzle) : launchLevel(puzzle.levelNumber)
        }
        onChangeRandom={() => {
          setShowWin(false);
          launchRandom({ themeId: 'any', mode: 'mixed' });
        }}
        onHome={() => {
          setShowWin(false);
          setScreen('home');
        }}
      />

      <LevelBrowserModal
        visible={showLevels}
        currentLevel={progress.currentLevel}
        highestUnlocked={progress.highestUnlocked}
        unlockAll={false}
        completedLevels={progress.completedLevels}
        onClose={() => setShowLevels(false)}
        onSelectLevel={launchLevel}
      />

      <RateUsModal
        visible={showRateModal}
        clearedCount={clearedCount}
        onRateNow={handleRateNow}
        onLater={handleRateLater}
        onNeverAsk={handleRateNever}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeHome: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  homeTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(2,6,23,0.68)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  coinText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(2,6,23,0.68)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeHero: {
    alignItems: 'center',
    marginTop: 20,
  },
  brandTag: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
    backgroundColor: 'rgba(2,6,23,0.52)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  homeTitle: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '900',
    marginTop: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  themePreviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: 'rgba(2,6,23,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  themePreviewText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  homeDefinitionStrip: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(2,6,23,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    maxWidth: '92%',
  },
  homeDefinitionLabel: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 3,
    textTransform: 'uppercase',
  },
  homeDefinitionExample: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  homeActions: {
    gap: 12,
    marginBottom: 14,
  },
  playHeroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  playHeroTitle: {
    color: '#0F172A',
    fontSize: 19,
    fontWeight: '900',
  },
  playHeroSub: {
    color: 'rgba(15,23,42,0.82)',
    fontSize: 12,
    fontWeight: '700',
  },
  homeTileRow: {
    flexDirection: 'row',
    gap: 12,
  },
  homeTile: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.64)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    gap: 6,
  },
  homeTileTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  homeTileSub: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
  },
  safePlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  playHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 6,
  },
  headerPill: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(2,6,23,0.68)',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  playBadge: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  playSub: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  boardHost: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playInner: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordBank: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 7,
    marginBottom: 10,
    paddingHorizontal: 6,
  },
  wordChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(2,6,23,0.68)',
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  wordChipFound: {
    backgroundColor: 'rgba(6,78,59,0.78)',
    borderColor: 'rgba(52,211,153,0.55)',
  },
  wordChipHinted: {
    borderColor: '#FBBF24',
    backgroundColor: 'rgba(251,191,36,0.22)',
  },
  wordChipText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  wordChipTextFound: {
    color: '#A7F3D0',
    textDecorationLine: 'line-through',
  },
  previewSlot: {
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  previewPill: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 99,
  },
  previewText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  feedbackPill: {
    backgroundColor: 'rgba(2,6,23,0.76)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(252,211,77,0.45)',
  },
  feedbackText: {
    color: '#FCD34D',
    fontSize: 13,
    fontWeight: '800',
  },
  topicBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(2,6,23,0.74)',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    maxWidth: '94%',
  },
  topicBadgeText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  gridCard: {
    backgroundColor: 'rgba(2,6,23,0.66)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  gridCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintCell: {
    backgroundColor: 'rgba(251,191,36,0.34)',
    borderWidth: 1.5,
    borderColor: '#FBBF24',
    borderRadius: 10,
  },
  cellLetter: {
    color: '#F8FAFC',
    fontWeight: '800',
  },
  cellLetterSelected: {
    color: '#0F172A',
  },
  cwInner: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 4,
  },
  cwGridWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  cwCell: {
    backgroundColor: 'rgba(2,6,23,0.66)',
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cwCellHinted: {
    borderColor: '#FBBF24',
    backgroundColor: 'rgba(251,191,36,0.24)',
  },
  cwCellText: {
    color: '#F8FAFC',
    fontWeight: '900',
  },
  wheelOuter: {
    backgroundColor: 'rgba(2,6,23,0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  wheelTile: {
    position: 'absolute',
    backgroundColor: 'rgba(248,250,252,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelTileText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  /* ---- Reserved definition slot (fixed height, never collapses) ---- */
  definitionSlot: {
    width: '100%',
    maxWidth: 410,
    alignSelf: 'center',
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  definitionFloat: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  definitionWord: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  definitionText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  toolbar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(2,6,23,0.72)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 9,
    paddingHorizontal: 6,
    justifyContent: 'space-around',
    marginTop: 6,
  },
  toolBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 58,
  },
  toolLabel: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
  },

  /* ---- Rate Us Modal ---- */
  rateBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  rateCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#0F172A',
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  rateCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateStarsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  rateTitle: {
    color: '#F8FAFC',
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  rateBody: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  ratePrimaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FBBF24',
    paddingVertical: 14,
    borderRadius: 14,
  },
  ratePrimaryText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '900',
    includeFontPadding: false,
  },
  rateSecondaryBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  rateSecondaryText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
    includeFontPadding: false,
  },
  rateNeverBtn: {
    paddingVertical: 10,
    marginTop: 2,
  },
  rateNeverText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
    includeFontPadding: false,
  },
});