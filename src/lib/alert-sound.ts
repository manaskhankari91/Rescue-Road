/**
 * Tiny WebAudio chime for incoming helper requests.
 * Deliberately optional: no notification permissions, no audio files, and it
 * silently does nothing when the browser blocks or lacks AudioContext.
 */
let context: AudioContext | null = null;

export function playRequestAlert() {
  if (typeof window === "undefined") return;
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    context ??= new Ctor();
    if (context.state === "suspended") void context.resume();

    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    gain.connect(context.destination);

    [880, 1174].forEach((frequency, index) => {
      const osc = context!.createOscillator();
      osc.type = "sine";
      osc.frequency.value = frequency;
      osc.connect(gain);
      osc.start(now + index * 0.14);
      osc.stop(now + index * 0.14 + 0.22);
    });
  } catch {
    // Audio is a nice-to-have for the demo — never break the UI over it.
  }
}
