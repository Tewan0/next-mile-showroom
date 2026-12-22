/**
 * Procedural Web Audio API Engine Synthesizer for NEXT MILE Beat 6.
 * Muted by default; only initializes AudioContext upon explicit user action.
 */

export class EngineSoundController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private mainOsc: OscillatorNode | null = null;
  private harmonicOsc: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private isEnabled = false;
  private isRunning = false;

  public get enabled(): boolean {
    return this.isEnabled;
  }

  private ensureContext(): boolean {
    if (typeof window === "undefined") return false;
    if (this.ctx) return true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;
    filter.Q.value = 3.2;

    // 3 oscillators simulate deep 6-cylinder firing order & exhaust harmonic
    const subOsc = ctx.createOscillator();
    subOsc.type = "sawtooth";
    subOsc.frequency.value = 41;

    const mainOsc = ctx.createOscillator();
    mainOsc.type = "triangle";
    mainOsc.frequency.value = 82;

    const harmonicOsc = ctx.createOscillator();
    harmonicOsc.type = "sawtooth";
    harmonicOsc.frequency.value = 123;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.42;

    const mainGain = ctx.createGain();
    mainGain.gain.value = 0.34;

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.16;

    // Subtle mechanical air intake / exhaust rumble noise
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 260;
    noiseFilter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.06;

    subOsc.connect(subGain).connect(filter);
    mainOsc.connect(mainGain).connect(filter);
    harmonicOsc.connect(harmGain).connect(filter);
    whiteNoise.connect(noiseFilter).connect(noiseGain).connect(filter);

    filter.connect(masterGain).connect(ctx.destination);

    subOsc.start();
    mainOsc.start();
    harmonicOsc.start();
    whiteNoise.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.subOsc = subOsc;
    this.mainOsc = mainOsc;
    this.harmonicOsc = harmonicOsc;
    this.filter = filter;
    this.noiseGain = noiseGain;
    this.isRunning = true;

    return true;
  }

  public async enableAndStart(initialRpm = 820): Promise<boolean> {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return false;
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    this.isEnabled = true;
    this.setRpm(initialRpm, true);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.18, now, 0.12);
    return true;
  }

  public triggerRevBurst(): void {
    if (!this.isEnabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.24, now, 0.08);
    this.masterGain.gain.setTargetAtTime(0.16, now + 0.9, 0.25);
  }

  public setRpm(rpm: number, active = true): void {
    if (
      !this.isEnabled ||
      !this.ctx ||
      !this.subOsc ||
      !this.mainOsc ||
      !this.harmonicOsc ||
      !this.filter ||
      !this.masterGain ||
      !this.noiseGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const clamped = Math.max(600, Math.min(7800, rpm));
    // 6-cylinder firing fundamental approx rpm / 20
    const baseHz = Math.max(28, clamped / 22);

    this.subOsc.frequency.setTargetAtTime(baseHz, now, 0.05);
    this.mainOsc.frequency.setTargetAtTime(baseHz * 2.0, now, 0.05);
    this.harmonicOsc.frequency.setTargetAtTime(baseHz * 3.01, now, 0.05);

    const cutoff = 160 + (clamped / 7500) * 1450;
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.06);

    const targetNoise = 0.04 + (clamped / 7500) * 0.14;
    this.noiseGain.gain.setTargetAtTime(targetNoise, now, 0.06);

    const targetGain = active ? 0.13 + (clamped / 7500) * 0.14 : 0.0001;
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.12);
  }

  public mute(): void {
    this.isEnabled = false;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
  }

  public dispose(): void {
    this.isEnabled = false;
    if (this.ctx && this.isRunning) {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.subOsc = null;
    this.mainOsc = null;
    this.harmonicOsc = null;
    this.filter = null;
    this.noiseGain = null;
    this.isRunning = false;
  }
}
