import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@word_wonders_5000_v1';

export const DEFAULT_PROGRESS = {
  unlockedLevel: 1,
  currentLevel: 1,
  completedLevels: {}, // { [levelNum]: stars (1-3) }
  coins: 250,
  bonusWordsTotal: 0,
  streak: 0,
  settings: {
    haptics: true,
    sound: true,
    dimWallpaper: false,
  },
};

export async function loadProgress() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      settings: {
        ...DEFAULT_PROGRESS.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export async function saveProgress(progress) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage write errors
  }
}