// Synthesized polyphonic Jingle Bells instrumental arrangement using Web Audio API
// Zero external MP3 dependencies — plays reliably in both AI Studio and Render

interface NoteStep {
  freq: number | null; // null = rest
  beats: number;
  bassFreq?: number;
  sleighBell?: boolean;
}

const NOTE_FREQ: Record<string, number> = {
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
};

// Key of G Major — Verse + Chorus of Jingle Bells (64 beats loop)
const JINGLE_BELLS_SCORE: NoteStep[] = [
  // "Dashing through the snow"
  { freq: NOTE_FREQ.D4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.A4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.G4, beats: 1 },
  { freq: NOTE_FREQ.D4, beats: 3, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.D4, beats: 0.5 },
  { freq: NOTE_FREQ.D4, beats: 0.5 },

  // "in a one-horse open sleigh"
  { freq: NOTE_FREQ.D4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.A4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.G4, beats: 1 },
  { freq: NOTE_FREQ.E4, beats: 4, bassFreq: NOTE_FREQ.C4, sleighBell: true },

  // "O'er the fields we go"
  { freq: NOTE_FREQ.E4, beats: 1, bassFreq: NOTE_FREQ.C4, sleighBell: true },
  { freq: NOTE_FREQ.C5, beats: 1 },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 1 },
  { freq: NOTE_FREQ.Fs4, beats: 4, bassFreq: NOTE_FREQ.D4, sleighBell: true },

  // "laughing all the way"
  { freq: NOTE_FREQ.D5, beats: 1, bassFreq: NOTE_FREQ.D4, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },
  { freq: NOTE_FREQ.C5, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 1 },
  { freq: NOTE_FREQ.B4, beats: 4, bassFreq: NOTE_FREQ.G3, sleighBell: true },

  // "Bells on bobtails ring"
  { freq: NOTE_FREQ.D4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.A4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.G4, beats: 1 },
  { freq: NOTE_FREQ.D4, beats: 4, bassFreq: NOTE_FREQ.G3, sleighBell: true },

  // "making spirits bright"
  { freq: NOTE_FREQ.D4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.A4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.G4, beats: 1 },
  { freq: NOTE_FREQ.E4, beats: 4, bassFreq: NOTE_FREQ.C4, sleighBell: true },

  // "What fun it is to ride and sing"
  { freq: NOTE_FREQ.E4, beats: 1, bassFreq: NOTE_FREQ.C4, sleighBell: true },
  { freq: NOTE_FREQ.C5, beats: 1 },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 1 },
  { freq: NOTE_FREQ.D5, beats: 1, bassFreq: NOTE_FREQ.D4, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },
  { freq: NOTE_FREQ.D5, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },

  // "a sleighing song tonight!"
  { freq: NOTE_FREQ.E5, beats: 1, bassFreq: NOTE_FREQ.D4, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },
  { freq: NOTE_FREQ.C5, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 1 },
  { freq: NOTE_FREQ.G4, beats: 4, bassFreq: NOTE_FREQ.G3, sleighBell: true },

  // CHORUS: "Jingle bells, jingle bells"
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 2, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 2, sleighBell: true },

  // "jingle all the way!"
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },
  { freq: NOTE_FREQ.G4, beats: 1.5, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 0.5 },
  { freq: NOTE_FREQ.B4, beats: 4, bassFreq: NOTE_FREQ.G3, sleighBell: true },

  // "Oh what fun it is to ride"
  { freq: NOTE_FREQ.C5, beats: 1, bassFreq: NOTE_FREQ.C4, sleighBell: true },
  { freq: NOTE_FREQ.C5, beats: 1 },
  { freq: NOTE_FREQ.C5, beats: 1.5, sleighBell: true },
  { freq: NOTE_FREQ.C5, beats: 0.5 },
  { freq: NOTE_FREQ.C5, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 0.5 },
  { freq: NOTE_FREQ.B4, beats: 0.5 },

  // "in a one-horse open sleigh, hey!"
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.A3, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 1 },
  { freq: NOTE_FREQ.A4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.A4, beats: 2, bassFreq: NOTE_FREQ.D4, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 2, sleighBell: true },

  // "Jingle bells, jingle bells"
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 2, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 2, sleighBell: true },

  // "jingle all the way!"
  { freq: NOTE_FREQ.B4, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },
  { freq: NOTE_FREQ.G4, beats: 1.5, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 0.5 },
  { freq: NOTE_FREQ.B4, beats: 4, bassFreq: NOTE_FREQ.G3, sleighBell: true },

  // "Oh what fun it is to ride"
  { freq: NOTE_FREQ.C5, beats: 1, bassFreq: NOTE_FREQ.C4, sleighBell: true },
  { freq: NOTE_FREQ.C5, beats: 1 },
  { freq: NOTE_FREQ.C5, beats: 1.5, sleighBell: true },
  { freq: NOTE_FREQ.C5, beats: 0.5 },
  { freq: NOTE_FREQ.C5, beats: 1, bassFreq: NOTE_FREQ.G3, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },
  { freq: NOTE_FREQ.B4, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.B4, beats: 1 },

  // "in a one-horse open sleigh!"
  { freq: NOTE_FREQ.D5, beats: 1, bassFreq: NOTE_FREQ.D4, sleighBell: true },
  { freq: NOTE_FREQ.D5, beats: 1 },
  { freq: NOTE_FREQ.C5, beats: 1, sleighBell: true },
  { freq: NOTE_FREQ.A4, beats: 1 },
  { freq: NOTE_FREQ.G4, beats: 4, bassFreq: NOTE_FREQ.G3, sleighBell: true },
];

class JingleBellsSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private stepIndex = 0;
  private playing = false;
  private readonly bpm = 122;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.16;
      this.masterGain.connect(this.ctx.destination);

      // Short high-frequency noise buffer for subtle sleigh-bell shimmer
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.08);
      const buffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.018));
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  private playChimeNote(freq: number, startTime: number, durationSec: number) {
    if (!this.ctx || !this.masterGain) return;

    // Warm celesta / music-box fundamental
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.linearRampToValueAtTime(0.32, startTime + 0.015);
    gain1.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(0.28, durationSec * 1.15));

    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc1.start(startTime);
    osc1.stop(startTime + Math.max(0.32, durationSec * 1.2));

    // Delicate octave bell shimmer
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(0.08, startTime + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.25);

    osc2.connect(gain2);
    gain2.connect(this.masterGain);
    osc2.start(startTime);
    osc2.stop(startTime + 0.28);
  }

  private playBassNote(freq: number, startTime: number, durationSec: number) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    const len = Math.max(0.55, durationSec);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.14, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + len);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + len + 0.05);
  }

  private playSleighBell(startTime: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6200, startTime);
    filter.Q.setValueAtTime(3.2, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.07, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.075);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(startTime);
    src.stop(startTime + 0.08);
  }

  private scheduleAhead = () => {
    if (!this.playing || !this.ctx) return;

    const lookaheadSec = 0.22;
    const secPerBeat = 60 / this.bpm;

    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      const step = JINGLE_BELLS_SCORE[this.stepIndex];
      const dur = step.beats * secPerBeat;

      if (step.freq !== null) {
        this.playChimeNote(step.freq, this.nextNoteTime, dur);
      }
      if (step.bassFreq) {
        this.playBassNote(step.bassFreq, this.nextNoteTime, Math.max(dur, secPerBeat * 1.8));
      }
      if (step.sleighBell) {
        this.playSleighBell(this.nextNoteTime);
      }

      this.nextNoteTime += dur;
      this.stepIndex = (this.stepIndex + 1) % JINGLE_BELLS_SCORE.length;
    }
  };

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (ctx.state !== 'running') {
      return false;
    }

    if (this.playing) return true;
    this.playing = true;
    this.nextNoteTime = ctx.currentTime + 0.06;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
    }
    this.schedulerId = window.setInterval(this.scheduleAhead, 60);
    this.scheduleAhead();
    return true;
  }

  public pause() {
    this.playing = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  public dispose() {
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
    }
  }
}

export const jingleBellsPlayer = new JingleBellsSynth();
