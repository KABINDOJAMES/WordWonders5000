// src/audio/soundManager.js
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const SOUND_FILES = {
  water_pour:      require('../../assets/sounds/water_pour.wav'),
  ball_drop:       require('../../assets/sounds/ball_drop.wav'),
  bonus_accept:    require('../../assets/sounds/bonus_accept.wav'),
  word_found:      require('../../assets/sounds/word_found.wav'),
  level_win:       require('../../assets/sounds/level_win.wav'),
  milestone_burst: require('../../assets/sounds/milestone_burst.wav'),
  big_milestone:   require('../../assets/sounds/big_milestone.wav'),
  finale:          require('../../assets/sounds/finale.wav'),
};

let players = {};
let loaded = false;
let muted = false;
let initPromise = null;

export function setMuted(next) {
  muted = !!next;
}
export function isMuted() {
  return muted;
}

export function initSounds() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        interruptionMode: 'mixWithOthers',
        shouldPlayInBackground: false,
        shouldRouteThroughEarpiece: false,
      });
    } catch (e) {
      console.warn('[sound] setAudioModeAsync failed', e);
    }

    for (const [key, src] of Object.entries(SOUND_FILES)) {
      try {
        const player = createAudioPlayer(src);
        player.volume = 0.75;
        player.loop = false;
        players[key] = player;
      } catch (e) {
        console.warn(`[sound] failed to load ${key}`, e);
      }
    }

    // Warm-up: play once at volume 0 so the decoder finishes for every file.
    for (const key of Object.keys(players)) {
      try {
        const p = players[key];
        p.volume = 0;
        p.play();
        setTimeout(() => {
          try {
            p.seekTo(0);
            p.volume = 0.75;
          } catch {}
        }, 40);
      } catch {}
    }

    loaded = true;
    if (Object.keys(players).length === 0) {
      console.warn('[sound] no players loaded — check assets/sounds/*.wav exist');
    } else {
      console.log(`[sound] ready (${Object.keys(players).length} players)`);
    }
  })();

  return initPromise;
}

export async function playSound(name) {
  if (muted) return;
  if (!loaded) {
    try {
      await initSounds();
    } catch {}
  }
  const p = players[name];
  if (!p) {
    console.warn(`[sound] missing player for "${name}"`);
    return;
  }
  try {
    await p.seekTo(0);
    p.play();
  } catch (e) {
    console.warn(`[sound] play "${name}" failed`, e);
  }
}

/* --- Named wrappers --- */
export const playWaterPour      = () => playSound('water_pour');
export const playLetterTap      = () => playSound('ball_drop');
export const playBonusAccept    = () => playSound('bonus_accept');
export const playWordFound      = () => playSound('word_found');
export const playWin            = () => playSound('level_win');
export const playMilestoneBurst = () => playSound('milestone_burst');
export const playBigMilestone   = () => playSound('big_milestone');
export const playFinale         = () => playSound('finale');