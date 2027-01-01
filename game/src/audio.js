// Aurora Curling — all sound is synthesised with WebAudio: stone rumble,
// granite clacks, broom swishes and score chimes. No audio files.
'use strict';
AC.Audio = (() => {
  let ctx = null, master = null, rumbleGain = null, rumbleFilter = null, muted = false;
  let sweepGain = null, padStarted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
      // Looping filtered noise = stone-on-pebbled-ice rumble.
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 3.2; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      rumbleFilter = ctx.createBiquadFilter(); rumbleFilter.type = 'lowpass'; rumbleFilter.frequency.value = 320;
      rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0;
      src.connect(rumbleFilter).connect(rumbleGain).connect(master); src.start();
      const sweepSrc = ctx.createBufferSource(); sweepSrc.buffer = buf; sweepSrc.loop = true;
      sweepSrc.playbackRate.value = 1.7;
      const sweepFilter = ctx.createBiquadFilter();
      sweepFilter.type = 'bandpass'; sweepFilter.frequency.value = 2100; sweepFilter.Q.value = 0.6;
      sweepGain = ctx.createGain(); sweepGain.gain.value = 0;
      sweepSrc.connect(sweepFilter).connect(sweepGain).connect(master); sweepSrc.start();
      startArenaPad();
    } catch (e) { return false; }
    return true;
  }
  function startArenaPad() {
    if (padStarted || !ctx) return;
    padStarted = true;
    const padGain = ctx.createGain();
    padGain.gain.value = 0;
    padGain.gain.linearRampToValueAtTime(0.028, ctx.currentTime + 3.5);
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass'; padFilter.frequency.value = 720;
    padFilter.connect(padGain).connect(master);
    for (const [freq, detune] of [[110, 0], [164.8, 4], [220, -5], [329.6, 3]]) {
      const o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = freq; o.detune.value = detune;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + freq / 4000;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 2.2;
      lfo.connect(lfoGain).connect(o.detune);
      o.connect(padFilter);
      o.start(); lfo.start();
    }
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure()) return;
    const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noiseBurst(dur, freq, vol, q) {
    if (!ensure()) return;
    const len = Math.max(1, (ctx.sampleRate * dur) | 0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(master); src.start();
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.9; return muted; },
    get muted() { return muted; },
    // speed 0..650 -> rumble loudness/brightness; sweep adds a swish layer.
    setRumble(speed, sweeping) {
      if (!ctx || !rumbleGain) return;
      const t = ctx.currentTime;
      const v = AC.clamp(speed / 650, 0, 1);
      rumbleGain.gain.setTargetAtTime(v * 0.5 + (sweeping ? 0.06 : 0), t, 0.08);
      rumbleFilter.frequency.setTargetAtTime(240 + v * 900 + (sweeping ? 500 : 0), t, 0.08);
      if (sweepGain) sweepGain.gain.setTargetAtTime(sweeping && v > 0.02 ? 0.11 : 0, t, 0.06);
    },
    release() {
      tone(180, 0.18, 'triangle', 0.12, 90);
      noiseBurst(0.3, 650, 0.09, 0.6);
      noiseBurst(0.12, 1400, 0.06, 0.9);
    },
    clack(strength) {
      const s = AC.clamp(strength, 0, 1);
      tone(210 + s * 90, 0.16, 'sine', 0.06 + s * 0.2, 120);
      tone(1350 + Math.random() * 500, 0.09, 'triangle', 0.05 + s * 0.22);
      tone(2600 + Math.random() * 700, 0.05, 'sine', 0.03 + s * 0.1);
      noiseBurst(0.05, 3200, 0.04 + s * 0.14, 2);
    },
    sweepTick() { noiseBurst(0.09, 1700 + Math.random() * 600, 0.045, 0.7); },
    ui() { tone(660, 0.08, 'sine', 0.08); },
    score(n) { [523, 659, 784, 1047].slice(0, 2 + Math.min(2, n)).forEach((f, i) => tone(f, 0.5, 'sine', 0.12, null, i * 0.11)); },
    blank() { tone(392, 0.4, 'sine', 0.1); tone(330, 0.55, 'sine', 0.1, null, 0.16); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.7, 'triangle', 0.13, null, i * 0.14)); },
    // A called shot made: a short rising two-note confirmation.
    calledMade() { tone(784, 0.22, 'sine', 0.12); tone(1175, 0.34, 'sine', 0.12, null, 0.09); },
    // Free-guard-zone violation: a low double buzz, unmistakably a foul.
    fgzWarn() { tone(196, 0.28, 'square', 0.07); tone(185, 0.36, 'square', 0.07, null, 0.16); },
    medal() { [1047, 1319, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.08)); },
    replay() { noiseBurst(0.35, 700, 0.07, 0.6); tone(440, 0.3, 'sine', 0.05, 880); },
    cheer(big) {
      if (!ensure()) return;
      const dur = big ? 1.6 : 0.9;
      const len = Math.max(1, (ctx.sampleRate * dur) | 0);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.06 * w) / 1.06;
        const env = Math.sin(Math.PI * Math.min(1, i / len));
        d[i] = last * 2.6 * env * env;
      }
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.45;
      const g = ctx.createGain(); g.gain.value = big ? 0.5 : 0.32;
      src.connect(f).connect(g).connect(master); src.start();
      for (let i = 0; i < (big ? 7 : 4); i++)
        tone(700 + Math.random() * 700, 0.16, 'sine', 0.035, 1100 + Math.random() * 500, Math.random() * 0.35);
    },
  };
})();
