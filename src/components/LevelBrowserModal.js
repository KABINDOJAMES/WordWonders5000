import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  THEMES,
  STARTER_TOPIC_IDS,
  FIRST_FULL_WAVE_ORDER,
} from '../data/themesAndWords.js';
import { MAX_LEVELS } from '../engine/puzzleGenerator.js';

const ROW_HEIGHT = 82; // 74 row height + 8 marginBottom (fixes scrollToIndex drift)

const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t]));

function getOrderedSequence() {
  const starter = Array.isArray(STARTER_TOPIC_IDS)
    ? STARTER_TOPIC_IDS.filter((id) => THEME_BY_ID[id])
    : [];
  const wave = Array.isArray(FIRST_FULL_WAVE_ORDER)
    ? FIRST_FULL_WAVE_ORDER.filter((id) => THEME_BY_ID[id])
    : [];
  const fallback = THEMES.map((t) => t.id);
  const seen = new Set();
  const fullCycle = [];
  for (const id of [...wave, ...fallback]) {
    if (!seen.has(id) && THEME_BY_ID[id]) {
      seen.add(id);
      fullCycle.push(id);
    }
  }
  return { starter, fullCycle: fullCycle.length ? fullCycle : fallback };
}

const { starter: STARTER_SEQ, fullCycle: FULL_CYCLE } = getOrderedSequence();

function topicIdForLevel(levelNumber) {
  if (levelNumber <= STARTER_SEQ.length) return STARTER_SEQ[levelNumber - 1];
  const idx = (levelNumber - STARTER_SEQ.length - 1) % FULL_CYCLE.length;
  return FULL_CYCLE[idx];
}

function difficultyBandFor(levelNumber) {
  if (levelNumber <= 60) return { id: 'beginner', label: 'Beginner' };
  if (levelNumber <= 150) return { id: 'easy', label: 'Easy' };
  if (levelNumber <= 500) return { id: 'medium', label: 'Medium' };
  if (levelNumber <= 1500) return { id: 'hard', label: 'Hard' };
  if (levelNumber <= 3500) return { id: 'expert', label: 'Expert' };
  return { id: 'master', label: 'Master' };
}

function rowForLevel(levelNumber) {
  const topicId = topicIdForLevel(levelNumber);
  const theme = THEME_BY_ID[topicId] || THEMES[0];
  const band = difficultyBandFor(levelNumber);
  return {
    levelNumber,
    topicId: theme.id,
    topicName: theme.name,
    accent: theme.accent,
    difficultyId: band.id,
    difficultyLabel: band.label,
    isMilestone:
      levelNumber === 1 || levelNumber % 100 === 0 || levelNumber === MAX_LEVELS,
  };
}

export function LevelBrowserModal({
  visible,
  currentLevel = 1,
  highestUnlocked = 1,
  unlockAll = false,
  completedLevels = {},
  onClose,
  onSelectLevel,
}) {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [jumpText, setJumpText] = useState('');
  const [lockNotice, setLockNotice] = useState('');
  const listRef = useRef(null);
  const lockTimerRef = useRef(null);

  useEffect(() => {
    if (!visible) {
      setLockNotice('');
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
    }
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, [visible]);

  const showLockedNotice = useCallback(
    (levelNumber) => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      setLockNotice(
        `Level ${levelNumber} is locked · Clear Level ${highestUnlocked} first`
      );
      lockTimerRef.current = setTimeout(() => {
        setLockNotice('');
        lockTimerRef.current = null;
      }, 2200);
    },
    [highestUnlocked]
  );

  const allRows = useMemo(() => {
    const out = new Array(MAX_LEVELS);
    for (let n = 1; n <= MAX_LEVELS; n++) out[n - 1] = rowForLevel(n);
    return out;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q && topicFilter === 'all') return allRows;

    return allRows.filter((item) => {
      if (topicFilter !== 'all' && item.topicId !== topicFilter) return false;
      if (!q) return true;
      return (
        String(item.levelNumber).includes(q) ||
        item.topicName.toLowerCase().includes(q) ||
        item.difficultyLabel.toLowerCase().includes(q)
      );
    });
  }, [allRows, search, topicFilter]);

  const isUnlocked = useCallback(
    (levelNumber) => {
      if (unlockAll) return true;
      return levelNumber <= highestUnlocked;
    },
    [unlockAll, highestUnlocked]
  );

  const handleJump = useCallback(() => {
    const n = parseInt(jumpText, 10);
    if (!Number.isFinite(n) || n < 1 || n > MAX_LEVELS) return;
    setSearch('');
    setTopicFilter('all');
    setTimeout(() => {
      listRef.current?.scrollToIndex({
        index: n - 1,
        animated: true,
        viewPosition: 0.2,
      });
    }, 60);
  }, [jumpText]);

  const getItemLayout = useCallback(
    (_, index) => ({
      length: ROW_HEIGHT,
      offset: ROW_HEIGHT * index,
      index,
    }),
    []
  );

  const renderItem = useCallback(
    ({ item }) => {
      const done = Boolean(completedLevels?.[item.levelNumber]);
      const unlocked = isUnlocked(item.levelNumber);
      const isCurrent = item.levelNumber === currentLevel;

      return (
        <TouchableOpacity
          style={[
            styles.row,
            isCurrent && styles.rowCurrent,
            !unlocked && styles.rowLocked,
          ]}
          activeOpacity={unlocked ? 0.78 : 1}
          accessibilityState={{ disabled: !unlocked }}
          onPress={() => {
            if (!unlocked) {
              showLockedNotice(item.levelNumber);
              return;
            }
            onSelectLevel(item.levelNumber);
          }}
        >
          <View
            style={[
              styles.levelBadge,
              done && styles.levelBadgeDone,
              item.isMilestone && !done && unlocked && styles.levelBadgeMilestone,
              !unlocked && styles.levelBadgeLocked,
            ]}
          >
            {!unlocked ? (
              <Ionicons name="lock-closed" size={16} color="#64748B" />
            ) : item.isMilestone ? (
              <Ionicons
                name="trophy"
                size={14}
                color={done ? '#064E3B' : '#FBBF24'}
              />
            ) : (
              <Text style={[styles.levelNum, done && styles.levelNumDone]}>
                {item.levelNumber}
              </Text>
            )}
          </View>

          <View style={styles.rowBody}>
            <View style={styles.rowTop}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {item.topicName}
              </Text>
              <Text
                style={[
                  styles.diffPill,
                  unlocked && { borderColor: item.accent || '#FBBF24' },
                ]}
              >
                {item.difficultyLabel}
              </Text>
            </View>
            <Text style={styles.rowMeta} numberOfLines={1}>
              {done
                ? `✓ Cleared · Level ${item.levelNumber}`
                : unlocked
                ? `Level ${item.levelNumber} · Tap to play`
                : `Level ${item.levelNumber}`}
            </Text>
          </View>

          <View style={styles.rowRight}>
            {done ? (
              <Ionicons name="checkmark-circle" size={20} color="#34D399" />
            ) : unlocked ? (
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            ) : (
              <Ionicons name="lock-closed" size={16} color="#475569" />
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [
      completedLevels,
      currentLevel,
      highestUnlocked,
      isUnlocked,
      onSelectLevel,
      showLockedNotice,
    ]
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>5,000 Levels</Text>
            <Text style={styles.subHeading}>
              {filtered.length.toLocaleString()} shown · unlocked{' '}
              {unlockAll ? 'all' : `up to #${highestUnlocked}`}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color="#F8FAFC" />
          </TouchableOpacity>
        </View>

        <View style={styles.controlsRow}>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={16} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search theme or level..."
              placeholderTextColor="#64748B"
              returnKeyType="search"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color="#64748B" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.jumpRow}>
          <TextInput
            style={styles.jumpInput}
            value={jumpText}
            onChangeText={setJumpText}
            placeholder="Jump to 1–5000"
            placeholderTextColor="#64748B"
            keyboardType="number-pad"
            onSubmitEditing={handleJump}
          />
          <TouchableOpacity style={styles.jumpBtn} onPress={handleJump}>
            <Text style={styles.jumpBtnText}>Go</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => {
              const idx = Math.max(
                0,
                Math.min(MAX_LEVELS - 1, currentLevel - 1)
              );
              setSearch('');
              setTopicFilter('all');
              setTimeout(() => {
                listRef.current?.scrollToIndex({
                  index: idx,
                  animated: true,
                  viewPosition: 0.3,
                });
              }, 60);
            }}
          >
            <Text style={styles.quickBtnText}>Current #{currentLevel}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterBar}
            contentContainerStyle={styles.filterContent}
          >
            <TouchableOpacity
              style={[styles.chip, topicFilter === 'all' && styles.chipActive]}
              onPress={() => setTopicFilter('all')}
            >
              <Text
                style={[
                  styles.chipText,
                  topicFilter === 'all' && styles.chipTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {THEMES.map((t) => {
              const active = topicFilter === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setTopicFilter(t.id)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {t.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <FlatList
          ref={listRef}
          style={styles.list}
          data={filtered}
          keyExtractor={(item) => String(item.levelNumber)}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          initialNumToRender={14}
          maxToRenderPerBatch={18}
          windowSize={9}
          contentContainerStyle={styles.listContent}
          onScrollToIndexFailed={() => {}}
        />

        {lockNotice ? (
          <View style={styles.lockToastWrap} pointerEvents="none">
            <View style={styles.lockToast}>
              <Ionicons name="lock-closed" size={14} color="#FBBF24" />
              <Text style={styles.lockToastText}>{lockNotice}</Text>
            </View>
          </View>
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  heading: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
    includeFontPadding: false,
  },
  subHeading: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
    includeFontPadding: false,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  controlsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    paddingVertical: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  jumpRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  jumpInput: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: '#F8FAFC',
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  jumpBtn: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#FBBF24',
    justifyContent: 'center',
    alignItems: 'center',
  },
  jumpBtnText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
    includeFontPadding: false,
  },
  quickBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickBtnText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
    includeFontPadding: false,
  },
  filterWrap: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filterBar: {
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: 'stretch',
    marginBottom: 8,
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    minHeight: 34,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: '#F8FAFC',
    borderColor: '#F8FAFC',
  },
  chipText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
    includeFontPadding: false,
  },
  chipTextActive: {
    color: '#0F172A',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 24,
  },
  row: {
    height: 74,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 12,
  },
  rowCurrent: {
    borderColor: '#FBBF24',
    backgroundColor: 'rgba(251,191,36,0.08)',
  },
  rowLocked: {
    opacity: 0.48,
  },
  levelBadge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBadgeDone: {
    backgroundColor: '#34D399',
  },
  levelBadgeMilestone: {
    backgroundColor: 'rgba(251,191,36,0.2)',
    borderWidth: 1,
    borderColor: '#FBBF24',
  },
  levelBadgeLocked: {
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(100,116,139,0.28)',
  },
  levelNum: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    includeFontPadding: false,
  },
  levelNumDone: {
    color: '#064E3B',
  },
  rowBody: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  rowTitle: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    includeFontPadding: false,
  },
  diffPill: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    includeFontPadding: false,
  },
  rowMeta: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 4,
    includeFontPadding: false,
  },
  rowRight: {
    width: 24,
    alignItems: 'flex-end',
  },
  lockToastWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    alignItems: 'center',
  },
  lockToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(15,23,42,0.96)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.55)',
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  lockToastText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
    includeFontPadding: false,
  },
});