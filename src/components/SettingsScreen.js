// src/components/SettingsScreen.js
import React, { useEffect } from 'react';
import {
  Alert,
  BackHandler,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FALLBACK_PACKAGE = 'com.anotech.wordconnectpuzzle';
const PRIVACY_POLICY_URL = 'https://bk.anotechdigital.com/wordconnectpuzzle/privacy.html';
const TERMS_URL = 'https://bk.anotechdigital.com/wordconnectpuzzle/termsandservices.html';
const DEVELOPER_URL = 'https://anotechdigital.com/pricing';

export default function SettingsScreen({
  soundEnabled = true,
  vibrationEnabled = true,
  dimWallpaper = false,
  showWallpaperBadge = true,
  coins = 0,
  xp = 0,
  randomPlayed = 0,
  bonusJarWords = 0,
  highestLevel = 1,
  currentLevel = 1,
  completedCount = 0,
  trophyCount = 0,
  totalTrophies = 50,
  maxLevel = 5000,
  onToggleSound,
  onToggleVibration,
  onToggleDimWallpaper,
  onToggleWallpaperBadge,
  onRated,
  onJumpLevel,
  onResetStats,
  onBack,
}) {
  const insets = useSafeAreaInsets();
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const packageName = Constants.expoConfig?.android?.package ?? FALLBACK_PACKAGE;
  const playStoreUrl = `https://play.google.com/store/apps/details?id=${packageName}`;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack?.();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  const handleOpenLink = async (url) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Unable to Open Link', `Could not open ${url}`);
      }
    } catch {
      Alert.alert('Connection Error', 'Please check your internet connection and try again.');
    }
  };

  const handleRateUs = async () => {
    try {
      const marketUrl = `market://details?id=${packageName}`;
      const canOpen = await Linking.canOpenURL(marketUrl);
      await Linking.openURL(canOpen ? marketUrl : playStoreUrl);
      onRated?.();
    } catch {
      Alert.alert('Rate WordConnect Puzzle', 'Thank you for supporting WordConnect Puzzle!');
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I cleared ${completedCount}/${maxLevel} levels in WordConnect Puzzle! Can you beat Level ${highestLevel}?\n${playStoreUrl}`,
      });
    } catch {
      // Cancelled by user
    }
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset Progress & Statistics',
      'This clears all completed levels, unlocked progress, coins, XP, and Bonus Jar stats back to Level 1. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset Everything', style: 'destructive', onPress: onResetStats },
      ]
    );
  };

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={18} color="#F8FAFC" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>Settings</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(36, insets.bottom + 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Audio & Haptics (independent toggles) */}
        <Text style={styles.sectionHeader}>AUDIO & HAPTICS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowTextWrap}>
              <View style={styles.titleRow}>
                <Ionicons
                  name={soundEnabled ? 'volume-high-outline' : 'volume-mute-outline'}
                  size={18}
                  color="#38BDF8"
                />
                <Text style={styles.rowTitle}>Sound Effects</Text>
              </View>
              <Text style={styles.rowSub}>
                Letter taps, word chimes, bonus jar sounds, and win fanfare
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={onToggleSound}
              trackColor={{ false: '#334155', true: '#10B981' }}
              thumbColor="#F8FAFC"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowTextWrap}>
              <View style={styles.titleRow}>
                <Ionicons name="phone-portrait-outline" size={18} color="#FBBF24" />
                <Text style={styles.rowTitle}>Haptics & Vibration</Text>
              </View>
              <Text style={styles.rowSub}>
                Tactile drag ticks, hint pulses, and word clear vibrations
              </Text>
            </View>
            <Switch
              value={vibrationEnabled}
              onValueChange={onToggleVibration}
              trackColor={{ false: '#334155', true: '#10B981' }}
              thumbColor="#F8FAFC"
            />
          </View>
        </View>

        {/* Display Preferences */}
        <Text style={styles.sectionHeader}>DISPLAY</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowTextWrap}>
              <View style={styles.titleRow}>
                <Ionicons name="contrast-outline" size={18} color="#A78BFA" />
                <Text style={styles.rowTitle}>Dim Wallpaper</Text>
              </View>
              <Text style={styles.rowSub}>
                Darken themed backgrounds for stronger board contrast
              </Text>
            </View>
            <Switch
              value={dimWallpaper}
              onValueChange={onToggleDimWallpaper}
              trackColor={{ false: '#334155', true: '#FBBF24' }}
              thumbColor="#F8FAFC"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowTextWrap}>
              <View style={styles.titleRow}>
                <Ionicons name="image-outline" size={18} color="#34D399" />
                <Text style={styles.rowTitle}>Show Wallpaper Name</Text>
              </View>
              <Text style={styles.rowSub}>
                Display the scene label under the level number while playing
              </Text>
            </View>
            <Switch
              value={showWallpaperBadge}
              onValueChange={onToggleWallpaperBadge}
              trackColor={{ false: '#334155', true: '#FBBF24' }}
              thumbColor="#F8FAFC"
            />
          </View>
        </View>

        {/* Records & Stats */}
<Text style={styles.sectionHeader}>RECORDS</Text>
<View style={styles.card}>
  <View style={styles.statsHeader}>
    <View style={styles.titleRow}>
      <Ionicons name="stats-chart" size={18} color="#FBBF24" />
      <Text style={styles.rowTitle}>Lifetime Statistics</Text>
    </View>
  </View>

  <View style={styles.statGrid}>
    <View style={styles.statBox}>
      <Text
        style={[styles.statVal, styles.goldText]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {completedCount.toLocaleString()}
      </Text>
      <Text style={styles.statLbl}>Cleared</Text>
    </View>
    <View style={styles.statBox}>
      <Text
        style={styles.statVal}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {highestLevel.toLocaleString()}
      </Text>
      <Text style={styles.statLbl}>Unlocked</Text>
    </View>
    <View style={styles.statBox}>
      <Text
        style={styles.statVal}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {randomPlayed.toLocaleString()}
      </Text>
      <Text style={styles.statLbl}>Random</Text>
    </View>
  </View>

  <View style={styles.statGrid}>
    <View style={styles.statBox}>
      <Text
        style={styles.statVal}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {coins.toLocaleString()}
      </Text>
      <Text style={styles.statLbl}>Coins</Text>
    </View>
    <View style={styles.statBox}>
      <Text
        style={styles.statVal}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {xp.toLocaleString()}
      </Text>
      <Text style={styles.statLbl}>XP</Text>
    </View>
    <View style={styles.statBox}>
      <Text
        style={styles.statVal}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {bonusJarWords.toLocaleString()}
      </Text>
      <Text style={styles.statLbl}>Bonus Jar</Text>
    </View>
  </View>

  <View style={styles.divider} />

  <Pressable
    onPress={confirmReset}
    style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
  >
    <View style={styles.titleRow}>
      <Ionicons name="trash-outline" size={18} color="#FB7185" />
      <Text style={[styles.rowTitle, styles.dangerText]}>
        Reset Progress & Statistics
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color="#64748B" />
  </Pressable>
</View>
        {/* Dev-only quick jump helper (uncomment only for local debugging) */}
        {/* {__DEV__ && (
          <>
            <Text style={styles.sectionHeader}>DEV TOOLS (DEBUG ONLY)</Text>
            <View style={styles.card}>
              <Text style={styles.devSub}>
                Preview a level without unlocking skipped stages.
              </Text>
              <View style={styles.jumpGrid}>
                {[1, 10, 60, 150, 500, 1500, 3500, 5000].map((lvl) => (
                  <Pressable
                    key={lvl}
                    style={[
                      styles.jumpChip,
                      currentLevel === lvl && styles.jumpChipActive,
                    ]}
                    onPress={() => onJumpLevel?.(lvl)}
                  >
                    <Text
                      style={[
                        styles.jumpChipText,
                        currentLevel === lvl && styles.jumpChipTextActive,
                      ]}
                    >
                      {lvl}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )} */}

        {/* Support & Legal Links */}
        <Text style={styles.sectionHeader}>SUPPORT & LEGAL</Text>
        <View style={styles.card}>
          <Pressable
            onPress={() => void handleRateUs()}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <View style={styles.titleRow}>
              <Ionicons name="star" size={19} color="#FACC15" />
              <Text style={styles.rowTitle}>Rate Us</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => void handleShare()}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <View style={styles.titleRow}>
              <Ionicons name="share-social-outline" size={19} color="#38BDF8" />
              <Text style={styles.rowTitle}>Share App</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => void handleOpenLink(PRIVACY_POLICY_URL)}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <View style={styles.titleRow}>
              <Ionicons name="shield-checkmark-outline" size={19} color="#34D399" />
              <Text style={styles.rowTitle}>Privacy Policy</Text>
            </View>
            <Ionicons name="open-outline" size={17} color="#64748B" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => void handleOpenLink(TERMS_URL)}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          >
            <View style={styles.titleRow}>
              <Ionicons name="document-text-outline" size={19} color="#CBD5E1" />
              <Text style={styles.rowTitle}>Terms & Conditions</Text>
            </View>
            <Ionicons name="open-outline" size={17} color="#64748B" />
          </Pressable>
        </View>

        {/* About Developer Card */}
        <Text style={styles.sectionHeader}>ABOUT DEVELOPER - KABINDO4</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.aboutText}>Anotech Digital Solutions</Text>

          <TouchableOpacity onPress={() => void handleOpenLink(DEVELOPER_URL)}>
            <Text style={styles.aboutSubText}>anotechdigital.com</Text>
          </TouchableOpacity>

          <View style={styles.versionRow}>
            <Text style={styles.versionText}>Version {appVersion}</Text>
            <Text style={styles.buildText}>Ecosystem Build</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#020617',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 11,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  backText: {
    color: '#F8FAFC',
    fontWeight: '700',
    fontSize: 13,
    includeFontPadding: false,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
    includeFontPadding: false,
  },
  headerSpacer: {
    width: 68,
  },
  pressed: {
    opacity: 0.65,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sectionHeader: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 8,
    marginTop: 6,
    includeFontPadding: false,
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  rowTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    includeFontPadding: false,
  },
  rowSub: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 3,
    paddingLeft: 28,
    includeFontPadding: false,
  },
  goldText: {
    color: '#FBBF24',
  },
  dangerText: {
    color: '#FB7185',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  statsHeader: {
    paddingTop: 10,
    paddingBottom: 10,
  },
  statGrid: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#020617',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  statVal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    includeFontPadding: false,
  },
  statLbl: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    includeFontPadding: false,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  metaLabel: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
    includeFontPadding: false,
  },
  metaValue: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    includeFontPadding: false,
  },
  devSub: {
    color: '#94A3B8',
    fontSize: 11,
    paddingTop: 10,
    marginBottom: 8,
  },
  jumpGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 12,
  },
  jumpChip: {
    width: '22.4%',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
  },
  jumpChipActive: {
    backgroundColor: '#FBBF24',
    borderColor: '#FDE68A',
  },
  jumpChipText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '800',
    includeFontPadding: false,
  },
  jumpChipTextActive: {
    color: '#0F172A',
  },
  aboutCard: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F59E0B',
    marginBottom: 20,
  },
  aboutText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
    includeFontPadding: false,
  },
  aboutSubText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    textDecorationLine: 'underline',
    includeFontPadding: false,
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  versionText: {
    color: '#34D399',
    fontWeight: '800',
    fontSize: 12,
    includeFontPadding: false,
  },
  buildText: {
    color: '#FBBF24',
    fontWeight: '700',
    fontSize: 12,
    includeFontPadding: false,
  },
});