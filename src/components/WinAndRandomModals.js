import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEMES } from '../data/themesAndWords.js';
import { MAX_LEVELS } from '../engine/puzzleGenerator.js';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function WinModal({
  visible,
  puzzle,
  reward,
  elapsedSec,
  bonusCount = 0,
  onNext,
  onReplay,
  onHome,
  onChangeRandom,
}) {
  if (!visible || !puzzle) return null;

  const isWheel = puzzle.mode === 'wheel';
  const isFinalLevel = !puzzle.isRandom && puzzle.levelNumber >= MAX_LEVELS;
  const coins = typeof reward === 'number' ? reward : reward?.coins || 25;
  const xp = typeof reward === 'object' ? reward?.xp || 20 : 20;
  const isMilestone = Boolean(!puzzle.isRandom && puzzle.levelNumber % 100 === 0);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View
            style={[
              styles.iconHalo,
              {
                backgroundColor: isMilestone
                  ? 'rgba(251,191,36,0.2)'
                  : 'rgba(52,211,153,0.18)',
              },
            ]}
          >
            <Ionicons
              name={isFinalLevel || isMilestone ? 'trophy' : 'checkmark-circle'}
              size={44}
              color={isMilestone || isFinalLevel ? '#FBBF24' : '#34D399'}
            />
          </View>

          <Text style={styles.title}>
            {isFinalLevel
              ? 'All 5,000 Complete!'
              : isMilestone
              ? `Milestone Level ${puzzle.levelNumber}!`
              : puzzle.isRandom
              ? isWheel
                ? 'Word Wheel Cleared!'
                : 'Word Search Cleared!'
              : `Level ${puzzle.levelNumber} Cleared!`}
          </Text>

          <Text style={styles.subtitle}>
            {puzzle.theme.name} • {puzzle.subtopic}
          </Text>

          <View style={styles.wallpaperPill}>
            <Ionicons name="image-outline" size={13} color="#CBD5E1" />
            <Text style={styles.wallpaperPillText}>{puzzle.wallpaperLabel}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{formatTime(elapsedSec)}</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>+{coins}</Text>
              <Text style={styles.statLabel}>Coins</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>+{xp}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </View>
            {isWheel && (
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{bonusCount}</Text>
                <Text style={styles.statLabel}>Bonus</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: puzzle.theme.accent || '#FBBF24' }]}
            onPress={onNext}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>
              {puzzle.isRandom
                ? 'Next Random Mix'
                : isFinalLevel
                ? 'Play Random Mix'
                : `Level ${puzzle.levelNumber + 1}`}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#0F172A" />
          </TouchableOpacity>

          <View style={styles.secondaryRow}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={onReplay} activeOpacity={0.8}>
              <Ionicons name="refresh" size={16} color="#E2E8F0" />
              <Text style={styles.secondaryBtnText}>Replay</Text>
            </TouchableOpacity>

            {puzzle.isRandom && onChangeRandom ? (
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={onChangeRandom}
                activeOpacity={0.8}
              >
                <Ionicons name="options-outline" size={16} color="#E2E8F0" />
                <Text style={styles.secondaryBtnText}>Options</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.secondaryBtn} onPress={onHome} activeOpacity={0.8}>
              <Ionicons name="home-outline" size={16} color="#E2E8F0" />
              <Text style={styles.secondaryBtnText}>Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function RandomModal({
  visible,
  initialThemeId = 'any',
  initialMode = 'mixed',
  onClose,
  onStart,
}) {
  const [selectedTheme, setSelectedTheme] = useState(initialThemeId);
  const [selectedMode, setSelectedMode] = useState(initialMode || 'mixed');

  useEffect(() => {
    if (visible) {
      setSelectedTheme(initialThemeId || 'any');
      setSelectedMode(initialMode || 'mixed');
    }
  }, [visible, initialThemeId, initialMode]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, styles.randomCard]}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.randomTitle}>Random Mix</Text>
              <Text style={styles.randomSubtitle}>
                Levels 1–5,000 stay Word Wheel • Random blends Wheel + Word Search
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#CBD5E1" />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionLabel}>Game Mode</Text>
          <View style={styles.modeList}>
            {[
              { id: 'mixed', label: 'Mixed (Wheel + Word Search)', icon: 'shuffle' },
              { id: 'wheel', label: 'Word Wheel (WoW)', icon: 'radio-button-on-outline' },
              { id: 'search', label: 'Word Search Grid', icon: 'grid-outline' },
            ].map((m) => {
              const active = selectedMode === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[styles.modeBtn, active && styles.modeBtnActive]}
                  onPress={() => setSelectedMode(m.id)}
                  activeOpacity={0.82}
                >
                  <Ionicons name={m.icon} size={18} color={active ? '#0F172A' : '#CBD5E1'} />
                  <Text style={[styles.modeBtnText, active && styles.modeBtnTextActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Theme Wallpaper</Text>
          <ScrollView
            style={styles.themeScroll}
            contentContainerStyle={styles.themeChips}
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              style={[styles.themeChip, selectedTheme === 'any' && styles.themeChipActive]}
              onPress={() => setSelectedTheme('any')}
            >
              <Text
                style={[
                  styles.themeChipText,
                  selectedTheme === 'any' && styles.themeChipTextActive,
                ]}
              >
                All Themes
              </Text>
            </TouchableOpacity>

            {THEMES.map((t) => {
              const active = selectedTheme === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.themeChip, active && styles.themeChipActive]}
                  onPress={() => setSelectedTheme(t.id)}
                >
                  <View style={[styles.colorDot, { backgroundColor: t.accent || '#FBBF24' }]} />
                  <Text
                    style={[styles.themeChipText, active && styles.themeChipTextActive]}
                  >
                    {t.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => onStart({ themeId: selectedTheme, mode: selectedMode })}
            activeOpacity={0.85}
          >
            <Ionicons name="play" size={18} color="#0F172A" />
            <Text style={styles.primaryBtnText}>Start Random Game</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
  },
  randomCard: {
    alignItems: 'stretch',
    maxHeight: '88%',
  },
  iconHalo: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  wallpaperPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  wallpaperPillText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    marginTop: 18,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statValue: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '800',
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  primaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FBBF24',
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryBtnText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    marginTop: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  secondaryBtnText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  randomTitle: {
    color: '#F8FAFC',
    fontSize: 21,
    fontWeight: '800',
  },
  randomSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  sectionLabel: {
    color: '#94A3B8',
  },
  closeBtn: {
    padding: 4,
  },
  sectionLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 8,
    marginTop: 8,
  },
  modeList: {
    gap: 8,
    marginBottom: 12,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  modeBtnActive: {
    backgroundColor: '#FBBF24',
    borderColor: '#FBBF24',
  },
  modeBtnText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
  },
  modeBtnTextActive: {
    color: '#0F172A',
  },
  themeScroll: {
    maxHeight: 200,
    marginBottom: 14,
  },
  themeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 6,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  themeChipActive: {
    backgroundColor: '#F8FAFC',
    borderColor: '#F8FAFC',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  themeChipText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  themeChipTextActive: {
    color: '#0F172A',
  },
});