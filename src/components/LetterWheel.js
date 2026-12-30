import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, PanResponder, TouchableOpacity } from 'react-native';
import Svg, { Polyline, Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { playHaptic } from '../utils/haptics';

function computeNodes(letters, size, layout) {
  const count = letters.length;
  const cx = size / 2;
  const cy = size / 2;
  const baseR = size * 0.35;

  return letters.map((letter, idx) => {
    let x = cx;
    let y = cy;

    if (layout === 'oval') {
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
      x = cx + baseR * 1.1 * Math.cos(angle);
      y = cy + baseR * 0.9 * Math.sin(angle);
    } else if (layout === 'arc') {
      if (count >= 5 && idx === count - 1) {
        x = cx;
        y = cy + baseR * 0.32;
      } else {
        const ringCount = count >= 5 ? count - 1 : count;
        const startA = -Math.PI * 0.95;
        const endA = Math.PI * 0.05;
        const step = ringCount > 1 ? (endA - startA) / (ringCount - 1) : 0;
        const angle = startA + step * idx;
        x = cx + baseR * 1.05 * Math.cos(angle);
        y = cy + baseR * 0.95 * Math.sin(angle) + 12;
      }
    } else if (layout === 'polygon') {
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
      const rMod = idx % 2 === 0 ? 1.08 : 0.88;
      x = cx + baseR * rMod * Math.cos(angle);
      y = cy + baseR * rMod * Math.sin(angle);
    } else {
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
      x = cx + baseR * Math.cos(angle);
      y = cy + baseR * Math.sin(angle);
    }

    return { idx, letter, x, y };
  });
}

export function LetterWheel({
  letters,
  layout = 'circle',
  accent,
  hapticsEnabled = true,
  onPlaySound,
  onSubmitWord,
  onShuffle,
  statusFlash,
}) {
  const wheelSize = 258;
  const nodeSize = letters.length >= 8 ? 48 : letters.length >= 7 ? 52 : 58;
  const hitRadius = nodeSize * 0.62;

  const nodes = useMemo(
    () => computeNodes(letters, wheelSize, layout),
    [letters, layout]
  );

  const [selected, setSelected] = useState([]);
  const [pointer, setPointer] = useState(null);

  const wheelRef = useRef(null);
  const originRef = useRef({ x: 0, y: 0, measured: false });
  const isTouchingRef = useRef(false);
  const nodesRef = useRef(nodes);
  const hitRadiusRef = useRef(hitRadius);
  const selectedRef = useRef([]);
  const submitRef = useRef(onSubmitWord);
  const hapticsRef = useRef(hapticsEnabled);
  const soundRef = useRef(onPlaySound);

  nodesRef.current = nodes;
  hitRadiusRef.current = hitRadius;
  submitRef.current = onSubmitWord;
  hapticsRef.current = hapticsEnabled;
  soundRef.current = onPlaySound;

  useEffect(() => {
    isTouchingRef.current = false;
    selectedRef.current = [];
    setSelected([]);
    setPointer(null);
  }, [letters]);

  const findHitNode = (lx, ly) => {
    const list = nodesRef.current;
    const r = hitRadiusRef.current;
    const rSq = r * r;
    for (let i = 0; i < list.length; i++) {
      const dx = lx - list[i].x;
      const dy = ly - list[i].y;
      if (dx * dx + dy * dy <= rSq) {
        return i;
      }
    }
    return -1;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        isTouchingRef.current = true;
        const { pageX, pageY } = evt.nativeEvent;

        const applyStart = (ox, oy) => {
          if (!isTouchingRef.current) return;
          const lx = pageX - ox;
          const ly = pageY - oy;
          setPointer({ x: lx, y: ly });
          const hit = findHitNode(lx, ly);
          const prevFirst = selectedRef.current[0] ?? -1;

          if (hit >= 0) {
            selectedRef.current = [hit];
            setSelected([hit]);
            if (hit !== prevFirst) {
              playHaptic('tick', hapticsRef.current);
              soundRef.current?.('select', 1);
            }
          } else {
            selectedRef.current = [];
            setSelected([]);
          }
        };

        if (originRef.current.measured) {
          applyStart(originRef.current.x, originRef.current.y);
        }

        if (wheelRef.current?.measureInWindow) {
          wheelRef.current.measureInWindow((ox, oy) => {
            const moved =
              !originRef.current.measured ||
              Math.abs(ox - originRef.current.x) > 1 ||
              Math.abs(oy - originRef.current.y) > 1;
            originRef.current = { x: ox, y: oy, measured: true };
            if (moved && isTouchingRef.current && selectedRef.current.length <= 1) {
              applyStart(ox, oy);
            }
          });
        }
      },
      onPanResponderMove: (evt) => {
        if (!isTouchingRef.current) return;
        const { pageX, pageY } = evt.nativeEvent;
        const lx = pageX - originRef.current.x;
        const ly = pageY - originRef.current.y;
        setPointer({ x: lx, y: ly });

        const hit = findHitNode(lx, ly);
        if (hit < 0) return;

        const curr = selectedRef.current;
        if (curr.length === 0) {
          selectedRef.current = [hit];
          setSelected([hit]);
          playHaptic('tick', hapticsRef.current);
          soundRef.current?.('select', 1);
        } else if (curr.length >= 2 && curr[curr.length - 2] === hit) {
          // Backtrack removes last letter
          const trimmed = curr.slice(0, -1);
          selectedRef.current = trimmed;
          setSelected(trimmed);
          playHaptic('tick', hapticsRef.current);
          soundRef.current?.('deselect');
        } else if (!curr.includes(hit)) {
          const next = [...curr, hit];
          selectedRef.current = next;
          setSelected(next);
          playHaptic('tick', hapticsRef.current);
          soundRef.current?.('select', next.length);
        }
      },
      onPanResponderRelease: () => {
        isTouchingRef.current = false;
        const word = selectedRef.current
          .map((i) => nodesRef.current[i]?.letter || '')
          .join('');
        selectedRef.current = [];
        setSelected([]);
        setPointer(null);
        if (word.length >= 2 && submitRef.current) {
          submitRef.current(word);
        }
      },
      onPanResponderTerminate: () => {
        isTouchingRef.current = false;
        selectedRef.current = [];
        setSelected([]);
        setPointer(null);
      },
    })
  ).current;

  const previewWord = selected.map((i) => nodes[i]?.letter || '').join('');
  const polyPoints = selected
    .filter((i) => nodes[i])
    .map((i) => `${nodes[i].x},${nodes[i].y}`)
    .join(' ');
  const lastNode = selected.length > 0 ? nodes[selected[selected.length - 1]] : null;

  const pillBg =
    statusFlash === 'hit'
      ? '#22C55E'
      : statusFlash === 'bonus'
      ? '#F59E0B'
      : statusFlash === 'repeat'
      ? '#38BDF8'
      : statusFlash === 'miss'
      ? '#EF4444'
      : 'rgba(15,23,42,0.72)';

  const flashLabel =
    statusFlash === 'bonus'
      ? 'BONUS +15'
      : statusFlash === 'hit'
      ? 'NICE!'
      : statusFlash === 'repeat'
      ? 'FOUND'
      : statusFlash === 'miss'
      ? 'TRY AGAIN'
      : '';

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.previewPill,
          { backgroundColor: pillBg, opacity: previewWord || statusFlash ? 1 : 0 },
        ]}
      >
        <Text style={styles.previewText}>{previewWord || flashLabel}</Text>
      </View>

      <View
        ref={wheelRef}
        onLayout={() => {
          wheelRef.current?.measureInWindow((ox, oy) => {
            originRef.current = { x: ox, y: oy, measured: true };
          });
        }}
        style={[
          styles.wheelBase,
          { width: wheelSize, height: wheelSize, borderRadius: wheelSize / 2 },
        ]}
        {...panResponder.panHandlers}
      >
        <Svg
          width={wheelSize}
          height={wheelSize}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          {selected.length >= 2 && (
            <Polyline
              points={polyPoints}
              fill="none"
              stroke={accent}
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.72"
            />
          )}
          {lastNode && pointer && (
            <Line
              x1={lastNode.x}
              y1={lastNode.y}
              x2={pointer.x}
              y2={pointer.y}
              stroke={accent}
              strokeWidth="8"
              strokeLinecap="round"
              strokeOpacity="0.45"
            />
          )}
        </Svg>

        <TouchableOpacity
          style={styles.shuffleBtn}
          activeOpacity={0.7}
          onPress={() => {
            playHaptic('light', hapticsEnabled);
            onPlaySound?.('shuffle');
            onShuffle();
          }}
        >
          <Ionicons name="shuffle" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        {nodes.map((node) => {
          const isPicked = selected.includes(node.idx);
          return (
            <View
              key={`${node.idx}-${node.letter}`}
              pointerEvents="none"
              style={[
                styles.node,
                {
                  width: nodeSize,
                  height: nodeSize,
                  borderRadius: nodeSize / 2,
                  left: node.x - nodeSize / 2,
                  top: node.y - nodeSize / 2,
                  backgroundColor: isPicked ? accent : 'rgba(255,255,255,0.92)',
                  transform: [{ scale: isPicked ? 1.12 : 1 }],
                },
              ]}
            >
              <Text style={[styles.nodeLetter, { color: '#0F172A' }]}>
                {node.letter}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 6,
  },
  previewPill: {
    minWidth: 110,
    minHeight: 36,
    borderRadius: 18,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
    letterSpacing: 3,
  },
  wheelBase: {
    backgroundColor: 'rgba(15,23,42,0.44)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    position: 'relative',
  },
  shuffleBtn: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -21,
    marginTop: -21,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  node: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  nodeLetter: {
    fontSize: 22,
    fontWeight: '900',
  },
});