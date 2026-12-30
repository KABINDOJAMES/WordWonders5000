import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, PanResponder, useWindowDimensions } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { playHaptic } from '../utils/haptics';

const FOUND_COLORS = [
  '#38BDF8',
  '#4ADE80',
  '#FBBF24',
  '#F472B6',
  '#A78BFA',
  '#FB923C',
  '#2DD4BF',
  '#F87171',
];

function getSnappedCells(start, curr, size) {
  const dr = curr.row - start.row;
  const dc = curr.col - start.col;
  if (dr === 0 && dc === 0) return [start];

  const absR = Math.abs(dr);
  const absC = Math.abs(dc);
  let stepR = 0;
  let stepC = 0;
  let steps = 0;

  if (absR > absC * 2) {
    stepR = dr > 0 ? 1 : -1;
    steps = absR;
  } else if (absC > absR * 2) {
    stepC = dc > 0 ? 1 : -1;
    steps = absC;
  } else {
    stepR = dr > 0 ? 1 : -1;
    stepC = dc > 0 ? 1 : -1;
    steps = Math.max(absR, absC);
  }

  const cells = [];
  for (let i = 0; i <= steps; i++) {
    const r = start.row + stepR * i;
    const c = start.col + stepC * i;
    if (r < 0 || c < 0 || r >= size || c >= size) break;
    cells.push({ row: r, col: c });
  }
  return cells;
}

export function WordSearchBoard({
  searchData,
  foundWords,
  hintCell,
  accent,
  hapticsEnabled = true,
  onPlaySound,
  onFindWord,
}) {
  const { width } = useWindowDimensions();
  const { gridSize, board, words } = searchData;
  const boardSize = Math.min(width - 32, 360);
  const cellSize = boardSize / gridSize;

  const [activePath, setActivePath] = useState([]);
  const gridRef = useRef(null);
  const originRef = useRef({ x: 0, y: 0, measured: false });
  const isTouchingRef = useRef(false);
  const startCellRef = useRef(null);
  const pathRef = useRef([]);
  const foundRef = useRef(foundWords);
  const wordsRef = useRef(words);
  const findCbRef = useRef(onFindWord);
  const hapticsRef = useRef(hapticsEnabled);
  const soundRef = useRef(onPlaySound);

  foundRef.current = foundWords;
  wordsRef.current = words;
  findCbRef.current = onFindWord;
  hapticsRef.current = hapticsEnabled;
  soundRef.current = onPlaySound;

  const toCell = (lx, ly) => {
    const col = Math.max(0, Math.min(gridSize - 1, Math.floor(lx / cellSize)));
    const row = Math.max(0, Math.min(gridSize - 1, Math.floor(ly / cellSize)));
    return { row, col };
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          isTouchingRef.current = true;
          const { pageX, pageY } = evt.nativeEvent;

          const applyStart = (ox, oy, notify) => {
            if (!isTouchingRef.current) return;
            const cell = toCell(pageX - ox, pageY - oy);
            startCellRef.current = cell;
            pathRef.current = [cell];
            setActivePath([cell]);
            if (notify) {
              playHaptic('tick', hapticsRef.current);
              soundRef.current?.('select', 1);
            }
          };

          if (originRef.current.measured) {
            applyStart(originRef.current.x, originRef.current.y, true);
          }

          if (gridRef.current?.measureInWindow) {
            gridRef.current.measureInWindow((ox, oy) => {
              const firstMeasure = !originRef.current.measured;
              const moved =
                firstMeasure ||
                Math.abs(ox - originRef.current.x) > 1 ||
                Math.abs(oy - originRef.current.y) > 1;
              originRef.current = { x: ox, y: oy, measured: true };
              if (moved && isTouchingRef.current && pathRef.current.length <= 1) {
                applyStart(ox, oy, firstMeasure);
              }
            });
          }
        },
        onPanResponderMove: (evt) => {
          if (!isTouchingRef.current || !startCellRef.current) return;
          const { pageX, pageY } = evt.nativeEvent;
          const curr = toCell(
            pageX - originRef.current.x,
            pageY - originRef.current.y
          );
          const snapped = getSnappedCells(startCellRef.current, curr, gridSize);
          const prevPath = pathRef.current;
          const prevLen = prevPath.length;
          const prevEnd = prevPath[prevLen - 1];
          const newEnd = snapped[snapped.length - 1];

          const changed =
            snapped.length !== prevLen ||
            prevEnd?.row !== newEnd?.row ||
            prevEnd?.col !== newEnd?.col;

          if (changed) {
            playHaptic('tick', hapticsRef.current);
            if (snapped.length < prevLen) {
              soundRef.current?.('deselect');
            } else {
              soundRef.current?.('select', snapped.length);
            }
            pathRef.current = snapped;
            setActivePath(snapped);
          }
        },
        onPanResponderRelease: () => {
          isTouchingRef.current = false;
          const path = pathRef.current;
          startCellRef.current = null;
          pathRef.current = [];
          setActivePath([]);

          if (path.length < 2) return;
          const str = path.map((p) => board[p.row][p.col]).join('');
          const rev = str.split('').reverse().join('');
          const hit = wordsRef.current.find(
            (w) =>
              !foundRef.current.includes(w.word) &&
              (w.word === str || w.word === rev)
          );
          if (hit) {
            findCbRef.current(hit.word);
          } else {
            playHaptic('error', hapticsRef.current);
            soundRef.current?.('wrong');
          }
        },
        onPanResponderTerminate: () => {
          isTouchingRef.current = false;
          startCellRef.current = null;
          pathRef.current = [];
          setActivePath([]);
        },
      }),
    [gridSize, cellSize, board]
  );

  const dragPreview = activePath.map((p) => board[p.row][p.col]).join('');

  const centerOf = (cell) => ({
    x: cell.col * cellSize + cellSize / 2,
    y: cell.row * cellSize + cellSize / 2,
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.chips}>
        {words.map((w, idx) => {
          const done = foundWords.includes(w.word);
          return (
            <View
              key={w.word}
              style={[
                styles.chip,
                done && {
                  backgroundColor: FOUND_COLORS[idx % FOUND_COLORS.length],
                  borderColor: 'transparent',
                },
              ]}
            >
              <Text style={[styles.chipText, done && styles.chipTextDone]}>
                {w.word}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={[styles.preview, { opacity: dragPreview ? 1 : 0 }]}>
        <Text style={styles.previewText}>{dragPreview || ' '}</Text>
      </View>

      <View
        ref={gridRef}
        onLayout={() => {
          gridRef.current?.measureInWindow((ox, oy) => {
            originRef.current = { x: ox, y: oy, measured: true };
          });
        }}
        style={[styles.grid, { width: boardSize, height: boardSize }]}
        {...panResponder.panHandlers}
      >
        <Svg
          width={boardSize}
          height={boardSize}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          {words.map((w, idx) => {
            if (!foundWords.includes(w.word)) return null;
            const s = centerOf(w.coords[0]);
            const e = centerOf(w.coords[w.coords.length - 1]);
            return (
              <Line
                key={`f-${w.word}`}
                x1={s.x}
                y1={s.y}
                x2={e.x}
                y2={e.y}
                stroke={FOUND_COLORS[idx % FOUND_COLORS.length]}
                strokeOpacity={0.5}
                strokeWidth={cellSize * 0.72}
                strokeLinecap="round"
              />
            );
          })}
          {hintCell && (
            <Circle
              cx={hintCell.col * cellSize + cellSize / 2}
              cy={hintCell.row * cellSize + cellSize / 2}
              r={cellSize * 0.42}
              stroke="#FDE047"
              strokeWidth="3"
              fill="rgba(253,224,71,0.22)"
            />
          )}
          {activePath.length === 1 && (
            <Circle
              cx={centerOf(activePath[0]).x}
              cy={centerOf(activePath[0]).y}
              r={cellSize * 0.36}
              fill={accent}
              fillOpacity={0.62}
            />
          )}
          {activePath.length >= 2 && (
            <Line
              x1={centerOf(activePath[0]).x}
              y1={centerOf(activePath[0]).y}
              x2={centerOf(activePath[activePath.length - 1]).x}
              y2={centerOf(activePath[activePath.length - 1]).y}
              stroke={accent}
              strokeOpacity={0.62}
              strokeWidth={cellSize * 0.72}
              strokeLinecap="round"
            />
          )}
        </Svg>

        {board.map((rowArr, r) => (
          <View key={`ws-r-${r}`} style={styles.row} pointerEvents="none">
            {rowArr.map((ch, c) => (
              <View
                key={`ws-c-${r}-${c}`}
                style={[styles.cell, { width: cellSize, height: cellSize }]}
              >
                <Text
                  style={[
                    styles.cellLetter,
                    { fontSize: Math.max(14, cellSize * 0.48) },
                  ]}
                >
                  {ch}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(15,23,42,0.52)',
  },
  chipText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.8,
  },
  chipTextDone: {
    color: '#0F172A',
    textDecorationLine: 'line-through',
  },
  preview: {
    backgroundColor: 'rgba(15,23,42,0.75)',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 14,
    marginBottom: 8,
  },
  previewText: {
    color: '#FDE047',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 2,
  },
  grid: {
    borderRadius: 18,
    backgroundColor: 'rgba(15,23,42,0.54)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellLetter: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});