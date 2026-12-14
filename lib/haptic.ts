// Tiny tap feedback on phones that support it (Android). Silent elsewhere.
export const haptic = (ms = 8) => {
  try { if (typeof navigator !== 'undefined' && 'vibrate' in navigator && window.matchMedia('(pointer: coarse)').matches) navigator.vibrate(ms); } catch { /* ignore */ }
};
