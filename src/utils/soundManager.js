// src/utils/soundManager.js
import { useEffect, useRef, useCallback } from 'react';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';

function trigger(player, volume = 0.85) {
  if (!player) return;
  try {
    player.volume = volume;
    Promise.resolve(player.seekTo(0))
      .then(() => player.play())
      .catch(() => {});
  } catch {
    // Ignore playback errors on rapid gesture spam or unsupported environments
  }
}

export function useGameSounds(enabled = true) {
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  // Explicit top-level hooks for React Rules of Hooks
  const s1 = useAudioPlayer(require('../../assets/sounds/select_1.wav'));
  const s2 = useAudioPlayer(require('../../assets/sounds/select_2.wav'));
  const s3 = useAudioPlayer(require('../../assets/sounds/select_3.wav'));
  const s4 = useAudioPlayer(require('../../assets/sounds/select_4.wav'));
  const s5 = useAudioPlayer(require('../../assets/sounds/select_5.wav'));
  const s6 = useAudioPlayer(require('../../assets/sounds/select_6.wav'));

  const deselect = useAudioPlayer(require('../../assets/sounds/deselect.wav'));
  const wordHit = useAudioPlayer(require('../../assets/sounds/word_hit.wav'));
  const bonusWord = useAudioPlayer(require('../../assets/sounds/bonus_word.wav'));
  const wrong = useAudioPlayer(require('../../assets/sounds/wrong.wav'));
  const shuffle = useAudioPlayer(require('../../assets/sounds/shuffle.wav'));
  const hint = useAudioPlayer(require('../../assets/sounds/hint.wav'));
  const stageUnlock = useAudioPlayer(require('../../assets/sounds/stage_unlock.wav'));
  const win = useAudioPlayer(require('../../assets/sounds/win.wav'));
  const milestone = useAudioPlayer(require('../../assets/sounds/milestone.wav'));

  const playersRef = useRef({});
  playersRef.current = {
    selectNotes: [s1, s2, s3, s4, s5, s6],
    deselect,
    word_hit: wordHit,
    bonus_word: bonusWord,
    wrong,
    shuffle,
    hint,
    stage_unlock: stageUnlock,
    win,
    milestone,
  };

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
    }).catch(() => {});
  }, []);

  const play = useCallback((name, stepIndex = 1) => {
    if (!enabledRef.current) return;
    const p = playersRef.current;

    if (name === 'select') {
      const idx = Math.max(0, Math.min(p.selectNotes.length - 1, stepIndex - 1));
      trigger(p.selectNotes[idx], 0.65);
      return;
    }

    const volumes = {
      deselect: 0.45,
      word_hit: 0.85,
      bonus_word: 0.82,
      wrong: 0.6,
      shuffle: 0.72,
      hint: 0.78,
      stage_unlock: 0.85,
      win: 0.9,
      milestone: 0.95,
    };

    trigger(p[name], volumes[name] ?? 0.8);
  }, []);

  return { play };
}