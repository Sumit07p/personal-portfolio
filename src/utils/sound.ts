/**
 * Zero-asset tactile audio synthesizer using the Web Audio API.
 * Muted by default and unlocked cleanly on first user interaction.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next && !this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (next && this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public isEnabled() {
    return this.enabled;
  }

  public playTone(frequency: number, duration = 0.08, gainPeak = 0.035, type: OscillatorType = 'sine') {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.92, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  public tick() {
    this.playTone(540, 0.045, 0.022, 'triangle');
  }

  public chime() {
    this.playTone(660, 0.14, 0.03, 'sine');
    setTimeout(() => this.playTone(880, 0.18, 0.02, 'sine'), 55);
  }

  public pulse() {
    this.playTone(220, 0.16, 0.03, 'sine');
  }
}

export const sound = new SoundEngine();
