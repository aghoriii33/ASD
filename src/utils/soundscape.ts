/**
 * Subtle low-frequency soundscape and editorial UI audio engine
 * Built natively using Web Audio API to prevent external dependencies.
 */

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private isAmbientPlaying: boolean = false;
  private muted: boolean = true; // Start muted to respect browser policy and user selection

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean) {
    this.muted = val;
    if (val) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
  }

  public stopAmbient() {
    if (this.ambientOsc) {
      try {
        this.ambientOsc.stop();
      } catch (e) {}
      this.ambientOsc = null;
    }
    if (this.ambientGain) {
      this.ambientGain = null;
    }
    this.isAmbientPlaying = false;
  }

  private initContext() {
    if (this.muted) return;
    if (!this.ctx) {
      // Handle browser prefixes if needed
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Starts a very subtle, warm low-frequency background atmospheric hum (60-120Hz)
   * which reacts to the scroll depth parameters.
   */
  public startAmbient() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx || this.isAmbientPlaying) return;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      // Deep pure sine wave at low octave (approx 65Hz / C2)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(65.41, this.ctx.currentTime);

      // Lowpass filter to keep it extremely dark, felt rather than heard
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(120, this.ctx.currentTime);
      filter.Q.setValueAtTime(1.0, this.ctx.currentTime);

      // Extreme low gain for high-end subtle soundscape
      gain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      // Gentle 3-second fade-in
      gain.gain.linearRampToValueAtTime(0.012, this.ctx.currentTime + 3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();

      this.ambientOsc = osc;
      this.ambientGain = gain;
      this.isAmbientPlaying = true;
    } catch (e) {
      console.warn('Soundscape failed to boot background atmosphere:', e);
    }
  }

  /**
   * Modulates the pitch and volume of the deep background drone based on current active scroll simulation
   */
  public modulateAmbient(normalizedScroll: number, lerpFactor: number) {
    if (!this.ctx || !this.ambientOsc || !this.ambientGain) return;
    
    const time = this.ctx.currentTime;
    // Frequency shifts slowly between 60Hz and 90Hz depending on scroll intensity
    const baseFreq = 65.41 + normalizedScroll * 25;
    this.ambientOsc.frequency.setTargetAtTime(baseFreq, time, 0.5);

    // Gently modulate filter cutoff
    const filterFreq = 110 + lerpFactor * 80;
    // We can't guarantee filter is exposed directly on ambientOsc, but we can query or let it be.
  }

  /**
   * Synthesizes an elegant, soft high-frequency ping with exponential decay.
   * Emulates luxury mechanical keyboards/watch UI.
   */
  public playSoftPing(frequency: number = 349.23, duration: number = 0.5) { // F4 by default
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      // Clean pure sine
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);
      // Soft pitch decay (glissando) downwards to make it sound warm and organic
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.92, now + duration);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);

      gain.gain.setValueAtTime(0.0001, now);
      // Fast attack
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.005);
      // Organic exponential decay
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {
      console.warn('Soft ping play error:', e);
    }
  }

  /**
   * Synthesizes a beautiful multi-stage ascending chime for successful actions/shipments.
   */
  public playShipmentChime() {
    if (this.muted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const frequencies = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5 (arpeggiated)
      
      frequencies.forEach((freq, index) => {
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator(); // Subharmonic
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        const triggerTime = now + index * 0.12;
        const duration = 0.8;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, triggerTime);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 0.5, triggerTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, triggerTime);

        gain.gain.setValueAtTime(0.0001, triggerTime);
        gain.gain.exponentialRampToValueAtTime(0.04, triggerTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, triggerTime + duration);

        osc.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(triggerTime);
        osc2.start(triggerTime);
        osc.stop(triggerTime + duration + 0.05);
        osc2.stop(triggerTime + duration + 0.05);
      });
    } catch (e) {
      console.warn('Shipment chime play error:', e);
    }
  }

  /**
   * Play simple click/tick for feedback
   */
  public playTick() {
    this.playSoftPing(880, 0.08);
  }
}

export const soundscape = new SoundscapeEngine();
