// Original synthesized cues. Nothing is fetched, and autoplay failure is harmless.
export class AudioCues {
  constructor(progress) {
    this.progress = progress;
    this.context = null;
    this.master = null;
    this.last = { collect: 0, shot: 0, leak: 0 };
  }
  // Must be called from a user gesture (click / key / touch) to satisfy autoplay rules.
  enable() {
    try {
      const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Ctx) return;
      if (!this.context) {
        this.context = new Ctx({ latencyHint: "interactive" });
        this.master = this.context.createGain();
        this.master.gain.value = 0.55;
        this.master.connect(this.context.destination);
      }
      if (this.context.state !== "running") this.context.resume().catch(() => {});
    } catch {
      /* Silent fallback for restricted school browsers. */
    }
  }
  get ready() {
    return Boolean(
      this.context && this.master && this.context.state === "running",
    );
  }
  tone({ freq, to, type = "sine", dur = 0.25, gain = 0.16, delay = 0 }) {
    const ctx = this.context;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (to && to !== freq)
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), at + dur);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(gain, at + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(amp);
    amp.connect(this.master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };
  }
  play(type) {
    if (this.progress.mute || !this.ready) return;
    const now = this.context.currentTime;
    switch (type) {
      case "collect":
        if (now - this.last.collect < 0.06) return;
        this.last.collect = now;
        this.tone({ freq: 880, to: 1320, type: "triangle", dur: 0.14, gain: 0.13 });
        break;
      case "build":
        this.tone({ freq: 392, to: 523, type: "triangle", dur: 0.16, gain: 0.16 });
        this.tone({ freq: 587, type: "sine", dur: 0.22, gain: 0.1, delay: 0.08 });
        break;
      case "shot":
        if (now - this.last.shot < 0.06) return;
        this.last.shot = now;
        this.tone({ freq: 1300, to: 720, type: "square", dur: 0.05, gain: 0.035 });
        break;
      case "leak":
        if (now - this.last.leak < 0.08) return;
        this.last.leak = now;
        this.tone({ freq: 190, to: 85, type: "sawtooth", dur: 0.32, gain: 0.17 });
        break;
      case "disable":
        this.tone({ freq: 320, to: 130, type: "square", dur: 0.3, gain: 0.11 });
        break;
      case "boss":
        this.tone({ freq: 110, to: 66, type: "sawtooth", dur: 0.95, gain: 0.22 });
        this.tone({ freq: 165, to: 104, type: "triangle", dur: 0.95, gain: 0.09, delay: 0.05 });
        break;
      case "wave":
        [523, 659, 784].forEach((f, i) =>
          this.tone({ freq: f, type: "triangle", dur: 0.3, gain: 0.13, delay: i * 0.09 }),
        );
        break;
      case "win":
        [523, 659, 784, 1047].forEach((f, i) =>
          this.tone({ freq: f, type: "sine", dur: 0.7, gain: 0.12, delay: i * 0.13 }),
        );
        break;
      default:
        break;
    }
  }
}
