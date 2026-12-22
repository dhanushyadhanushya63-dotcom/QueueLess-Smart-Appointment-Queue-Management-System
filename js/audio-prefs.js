/**
 * QueueLess – Persisted Audio & Chime Preferences
 * Stores mute state, volume, and chime tone preset in localStorage
 * for the Service Provider Console and Waiting-Room TV Display.
 */

window.QLAudio = (function () {
  const PREFS_KEY = 'queueless_audio_prefs';
  const PRESETS = {
    classic: [587.33, 880],
    soft: [440, 554.37],
    bell: [659.25, 987.77, 1318.51]
  };

  function getPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return {
        muted: Boolean(saved.muted),
        volume: typeof saved.volume === 'number' ? Math.min(0.4, Math.max(0.02, saved.volume)) : 0.14,
        preset: PRESETS[saved.preset] ? saved.preset : 'classic'
      };
    } catch {
      return { muted: false, volume: 0.14, preset: 'classic' };
    }
  }

  function savePrefs(partial) {
    const next = Object.assign(getPrefs(), partial || {});
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    return next;
  }

  function toggleMute() {
    return savePrefs({ muted: !getPrefs().muted });
  }

  function playAlert() {
    const prefs = getPrefs();
    if (prefs.muted) return false;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      const ctx = new Ctx();
      PRESETS[prefs.preset].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.18;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(prefs.volume, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.52);
      });
      return true;
    } catch {
      return false;
    }
  }

  return { PRESETS, getPrefs, savePrefs, toggleMute, playAlert };
})();
