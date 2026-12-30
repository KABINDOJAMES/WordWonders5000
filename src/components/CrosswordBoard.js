import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';

export function CrosswordBoard({
  grid,
  foundWords,
  revealedCells,
  accent,
  tileStyle = 'classic',
  targetRevealMode = false,
  onSelectCell,
}) {
  const { width, height } = useWindowDimensions();
  const maxBoardW = width - 32;
  const maxBoardH = Math.min(height * 0.34, 300);

  const gap = 5;
  const cellSize = Math.floor(
    Math.min(
      (maxBoardW - gap * (grid.cols - 1)) / grid.cols,
      (maxBoardH - gap * (grid.rows - 1)) / grid.rows,
      50
    )
  );
  const fontSize = Math.max(15, Math.floor(cellSize * 0.52));

  const getTileRadius = () => {
    if (tileStyle === 'pill') return Math.floor(cellSize * 0.36);
    if (tileStyle === 'rounded') return 12;
    return 7;
  };

  const boardRows = [];
  for (let r = 0; r < grid.rows; r++) {
    const rowCells = [];
    for (let c = 0; c < grid.cols; c++) {
      const key = `${r},${c}`;
      const cell = grid.cells[key];
      if (!cell) {
        rowCells.push(
          <View key={key} style={{ width: cellSize, height: cellSize, marginRight: c < grid.cols - 1 ? gap : 0 }} />
        );
        continue;
      }

      const wordSolved = cell.wordIds.some((wid) => foundWords.includes(wid));
      const hintRevealed = revealedCells.includes(key);
      const isVisible = wordSolved || hintRevealed;
      const borderRadius = getTileRadius();

      const bgColor = wordSolved
        ? accent
        : hintRevealed
        ? 'rgba(255,255,255,0.92)'
        : tileStyle === 'glass'
        ? 'rgba(255,255,255,0.16)'
        : 'rgba(15,23,42,0.52)';

      const borderColor = targetRevealMode && !isVisible
        ? '#FDE047'
        : cell.isGenre && !wordSolved
        ? 'rgba(253, 224, 71, 0.55)'
        : 'rgba(255,255,255,0.28)';

      rowCells.push(
        <TouchableOpacity
          key={key}
          activeOpacity={targetRevealMode && !isVisible ? 0.65 : 1}
          onPress={() => targetRevealMode && !isVisible && onSelectCell(key)}
          style={[
            styles.cell,
            {
              width: cellSize,
              height: cellSize,
              borderRadius,
              marginRight: c < grid.cols - 1 ? gap : 0,
              backgroundColor: bgColor,
              borderColor,
              borderWidth: targetRevealMode && !isVisible ? 2 : 1.2,
            },
          ]}
        >
          {isVisible ? (
            <Text style={[styles.letter, { fontSize, color: wordSolved ? '#0F172A' : '#1E293B' }]}>
              {cell.letter}
            </Text>
          ) : targetRevealMode ? (
            <Text style={[styles.targetDot, { color: '#FDE047' }]}>?</Text>
          ) : null}
        </TouchableOpacity>
      );
    }
    boardRows.push(
      <View key={`r-${r}`} style={[styles.row, { marginBottom: r < grid.rows - 1 ? gap : 0 }]}>
        {rowCells}
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {targetRevealMode && (
        <Text style={styles.targetBanner}>Tap any locked tile to reveal it</Text>
      )}
      <View style={styles.board}>{boardRows}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  board: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  letter: {
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  targetDot: {
    fontSize: 16,
    fontWeight: '900',
  },
  targetBanner: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    backgroundColor: 'rgba(15,23,42,0.72)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
});