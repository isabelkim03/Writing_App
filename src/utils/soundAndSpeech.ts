export function speakText(
  text: string,
  lang: 'en-US' | 'ko-KR' = 'en-US',
  soundEnabled = true,
  rate?: number
): void {
  if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  const clean = text.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
  if (!clean) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = lang;
    if (lang === 'en-US' && typeof window.speechSynthesis.getVoices === 'function') {
      const voices = window.speechSynthesis.getVoices();
      const enVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (enVoice) {
        utterance.voice = enVoice;
      }
    }
    utterance.rate = typeof rate === 'number' ? rate : lang === 'en-US' ? 0.88 : 0.95;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function speakBilingualMessages(
  items: Array<{ en: string; ko: string }>,
  soundEnabled = true
): void {
  if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  if (items.length === 0) return;

  try {
    window.speechSynthesis.cancel();
    for (const item of items) {
      const cleanEn = item.en.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
      const cleanKo = item.ko.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
      if (cleanEn) {
        const uEn = new SpeechSynthesisUtterance(cleanEn);
        uEn.lang = 'en-US';
        uEn.rate = 0.88;
        uEn.pitch = 1.05;
        window.speechSynthesis.speak(uEn);
      }
      if (cleanKo) {
        const uKo = new SpeechSynthesisUtterance(cleanKo);
        uKo.lang = 'ko-KR';
        uKo.rate = 0.95;
        uKo.pitch = 1.05;
        window.speechSynthesis.speak(uKo);
      }
    }
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function playTapSound(soundEnabled = true): void {
  if (!soundEnabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch {
    // Ignore audio context block
  }
}

export function playStickerCelebrationSound(soundEnabled = true): void {
  if (!soundEnabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.09;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Ignore audio context block
  }
}
