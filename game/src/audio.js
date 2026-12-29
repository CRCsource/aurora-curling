// Aurora Curling — all sound is synthesised with WebAudio: stone rumble,
// layered broom hiss, 3-layer granite clacks, score/steal chimes, and FGZ alerts.
// Zero audio files, zero network requests.
'use strict';
AC.Audio = (() => {
  let ctx = null, master = null, rumbleGain = null, rumbleFilter = null;
  let sweepGain = null, sweepFilter = null, muted = false;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);

      // Looping brown noise = stone-on-pebbled-ice rumble.
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.04 * w) / 1.04;
        d[i] = last * 3.2;
      }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      rumbleFilter = ctx.createBiquadFilter(); rumbleFilter.type = 'lowpass'; rumbleFilter.frequency.value = 320;
      rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0;
      src.connect(rumbleFilter).connect(rumbleGain).connect(master);
      src.start();

      // Looping high-pass filtered noise = continuous sweeping ice-hiss layer.
      const sbuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const sd = sbuf.getChannelData(0);
      for (let i = 0; i < len; i++) sd[i] = Math.random() * 2 - 1;
      const ssrc = ctx.createBufferSource(); ssrc.buffer = sbuf; ssrc.loop = true;
      sweepFilter = ctx.createBiquadFilter(); sweepFilter.type = 'bandpass'; sweepFilter.frequency.value = 2600; sweepFilter.Q.value = 0.85;
      sweepGain = ctx.createGain(); sweepGain.gain.value = 0;
      ssrc.connect(sweepFilter).connect(sweepGain).connect(master);
      ssrc.start();
    } catch (e) { return false; }
    return true;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure()) return;
    const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noiseBurst(dur, freq, vol, q, delay) {
    if (!ensure()) return;
    const len = Math.max(1, (ctx.sampleRate * dur) | 0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(master);
    src.start(ctx.currentTime + (delay || 0));
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.9; return muted; },
    get muted() { return muted; },
    setRumble(speed, sweeping) {
      if (!ctx || !rumbleGain) return;
      const t = ctx.currentTime;
      const v = AC.clamp(speed / 650, 0, 1);
      rumbleGain.gain.setTargetAtTime(v * 0.5 + (sweeping ? 0.08 : 0), t, 0.08);
      rumbleFilter.frequency.setTargetAtTime(240 + v * 900 + (sweeping ? 520 : 0), t, 0.08);
      if (sweepGain && sweepFilter) {
        sweepGain.gain.setTargetAtTime(sweeping ? 0.055 + v * 0.05 : 0, t, 0.06);
        sweepFilter.frequency.setTargetAtTime(2100 + v * 1400, t, 0.06);
      }
    },
    release() {
      tone(190, 0.16, 'triangle', 0.13, 88);
      noiseBurst(0.24, 680, 0.07, 0.65);
      noiseBurst(0.11, 1450, 0.05, 1.1, 0.04);
    },
    // 3-layer granite collision: harmonic stone pings + crisp crack + deep thump.
    clack(strength) {
      const s = AC.clamp(strength, 0, 1);
      tone(1380 + Math.random() * 480, 0.09, 'triangle', 0.05 + s * 0.22);
      tone(2720 + Math.random() * 680, 0.055, 'sine', 0.03 + s * 0.11);
      noiseBurst(0.045, 3600 + Math.random() * 600, 0.045 + s * 0.15, 2.2);
      if (s > 0.28) {
        tone(165, 0.13, 'sine', 0.08 + s * 0.14, 72);
      }
    },
    sweepTick() { noiseBurst(0.085, 1850 + Math.random() * 650, 0.042, 0.75); },
    ui() { tone(660, 0.075, 'sine', 0.08); },
    score(n) { [523, 659, 784, 1047].slice(0, 2 + Math.min(2, n)).forEach((f, i) => tone(f, 0.5, 'sine', 0.12, null, i * 0.11)); },
    steal() { [440, 554, 659, 880, 1108].forEach((f, i) => tone(f, 0.45, 'triangle', 0.11, null, i * 0.08)); },
    calledMade() { tone(659, 0.14, 'triangle', 0.11); tone(988, 0.28, 'sine', 0.13, null, 0.09); },
    fgzWarn() { tone(240, 0.18, 'sawtooth', 0.08, 195); tone(185, 0.28, 'sawtooth', 0.08, 150, 0.14); },
    slowMo() { tone(420, 0.34, 'sine', 0.09, 130); },
    measureTick() { tone(1080, 0.04, 'sine', 0.045); },
    blank() { tone(392, 0.4, 'sine', 0.1); tone(330, 0.55, 'sine', 0.1, null, 0.16); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.7, 'triangle', 0.13, null, i * 0.14)); },
  };
})();
