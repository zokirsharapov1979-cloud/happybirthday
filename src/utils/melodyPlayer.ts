// Gentle Web Audio music-box rendition of "Happy Birthday"

interface NoteStep {
  freq: number;
  beats: number;
}

const MELODY: NoteStep[] = [
  {freq: 261.63, beats: 0.75}, // C4 - Hap-
  {freq: 261.63, beats: 0.25}, // C4 - py
  {freq: 293.66, beats: 1.0},  // D4 - birth-
  {freq: 261.63, beats: 1.0},  // C4 - day
  {freq: 349.23, beats: 1.0},  // F4 - to
  {freq: 329.63, beats: 2.0},  // E4 - you

  {freq: 261.63, beats: 0.75}, // C4
  {freq: 261.63, beats: 0.25}, // C4
  {freq: 293.66, beats: 1.0},  // D4
  {freq: 261.63, beats: 1.0},  // C4
  {freq: 392.00, beats: 1.0},  // G4
  {freq: 349.23, beats: 2.0},  // F4

  {freq: 261.63, beats: 0.75}, // C4
  {freq: 261.63, beats: 0.25}, // C4
  {freq: 523.25, beats: 1.0},  // C5
  {freq: 440.00, beats: 1.0},  // A4
  {freq: 349.23, beats: 1.0},  // F4
  {freq: 329.63, beats: 1.0},  // E4
  {freq: 293.66, beats: 1.6},  // D4

  {freq: 466.16, beats: 0.75}, // Bb4
  {freq: 466.16, beats: 0.25}, // Bb4
  {freq: 440.00, beats: 1.0},  // A4
  {freq: 349.23, beats: 1.0},  // F4
  {freq: 392.00, beats: 1.0},  // G4
  {freq: 349.23, beats: 2.4},  // F4
];

class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public start(onComplete: () => void): void {
    this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) {
      onComplete();
      return;
    }

    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.playing = true;

    const beatSeconds = 0.44;
    let cursor = ctx.currentTime + 0.08;

    for (const step of MELODY) {
      const duration = step.beats * beatSeconds;
      this.scheduleChime(ctx, step.freq, cursor, duration * 1.35);
      cursor += duration;
    }

    const totalMs = Math.ceil((cursor - ctx.currentTime + 0.35) * 1000);
    this.timer = window.setTimeout(() => {
      if (this.playing) {
        this.stop();
        onComplete();
      }
    }, totalMs);
  }

  private scheduleChime(ctx: AudioContext, freq: number, startTime: number, duration: number): void {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.11, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    overtoneGain.gain.setValueAtTime(0.0001, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.025, startTime + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.65);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }
}

export const melodyPlayer = new MusicBoxPlayer();
