/* Ton: Funk und Geräusche, alles live erzeugt, keine Dateien. */
const A = (() => {
  let ctx, master, music, noise, silent, on = false, step = 0, next = 0, mode = 'title', heat = 0, song = 0, vol = { m: 1, s: 1 }, last = {}, meter, duck;
  const N = m => 440 * Math.pow(2, (m - 69) / 12), gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  /* iPhone: ohne Mediensitzung verschluckt der Stummschalter den Ton */
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
    if (!silent) { const n = 4000, b = new Uint8Array(44 + n), d = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44); silent = new Audio('data:audio/wav;base64,' + btoa(String.fromCharCode(...b))); silent.loop = true; silent.setAttribute('playsinline', ''); }
    if (silent.paused) { const p = silent.play(); p && p.catch(() => { }); } if (ctx && ctx.state !== 'running') { const p = ctx.resume(); p && p.catch(() => { }); }
  }
  function init() {
    unlock(); if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)(); unlock();
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .1; lim.connect(ctx.destination); meter = ctx.createAnalyser(); lim.connect(meter);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(gain(1.5, lim)); master = gain(vol.s, comp); music = ctx.createBiquadFilter(); music.type = 'lowpass'; music.frequency.value = 16000; duck = gain(.55 * vol.m, comp); music.connect(duck);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; on = true; next = ctx.currentTime + .1; setInterval(sched, 60);
  }
  function tone(f, f2, d, v, o = {}) { const t = o.t || ctx.currentTime, g = gain(0, o.to || master), q = ctx.createOscillator(); q.type = o.w || 'square'; q.frequency.setValueAtTime(f, t); if (f2 !== f) q.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0008, t + d); let x = q; if (o.lp) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; q.connect(l); x = l; } x.connect(g); q.start(t); q.stop(t + d + .03); }
  function hiss(f, f2, d, v, o = {}) { const t = o.t || ctx.currentTime, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = gain(0, o.to || master); s.buffer = noise; l.type = o.ft || 'bandpass'; l.Q.value = o.q || 1; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(l); l.connect(g); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
  const lim = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return true; last[k] = n; return false; };
  /* ---- Musik: hüpfender Funk, je Welt eigene Tonart ---- */
  const SONG = [
    { bpm: 112, r: [48, 53, 45, 55], q: [0, 4, 7, 11], me: [76, 0, 79, 76, 0, 74, 72, 0, 77, 0, 81, 77, 0, 76, 74, 0, 72, 0, 76, 79, 0, 81, 79, 0, 74, 0, 79, 83, 0, 81, 79, 0] },
    { bpm: 118, r: [50, 55, 48, 57], q: [0, 3, 7, 10], me: [74, 74, 0, 77, 0, 79, 0, 81, 79, 0, 77, 0, 74, 0, 72, 0, 76, 0, 79, 0, 76, 72, 0, 74, 76, 0, 0, 81, 0, 79, 76, 0] },
    { bpm: 104, r: [53, 50, 55, 48], q: [0, 4, 7, 9], me: [81, 0, 0, 77, 0, 0, 79, 0, 77, 0, 0, 74, 0, 0, 77, 0, 79, 0, 0, 83, 0, 0, 81, 0, 79, 0, 76, 0, 72, 0, 74, 0] },
    { bpm: 100, r: [45, 41, 50, 40], q: [0, 3, 7, 10], me: [69, 0, 72, 0, 76, 75, 0, 72, 69, 0, 72, 0, 77, 76, 0, 72, 74, 0, 77, 0, 81, 80, 0, 77, 76, 0, 80, 0, 83, 0, 80, 0] },
    { bpm: 122, r: [52, 48, 55, 50], q: [0, 3, 7, 10], me: [88, 83, 79, 83, 86, 83, 79, 76, 84, 79, 76, 79, 83, 79, 76, 72, 86, 83, 79, 83, 86, 0, 83, 0, 81, 78, 74, 78, 81, 0, 78, 0] }];
  function sched() {
    if (!on || ctx.state !== 'running') { if (ctx) next = Math.max(next, ctx.currentTime + .05); return; } if (next < ctx.currentTime - .3) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .2) {
      const M = SONG[song], boss = mode === 'boss', d = 60 / (M.bpm * (boss ? 1.2 : 1) * (heat > 1 ? 1.12 : 1)) / 4, s = step % 16, bar = (step / 16 | 0) % 4, R = M.r[bar], t = next + (s % 2 ? d * .16 : 0), to = music, play = mode !== 'title';
      if (play && (s === 0 || s === 8 || s === 10 || (boss && s % 4 === 0))) { tone(140, 40, .2, .85, { t, to, w: 'sine' }); hiss(2500, 800, .015, .2, { t, to }); }
      if (s === 4 || s === 12) { hiss(1700, 1200, .12, play ? .34 : .14, { t, to, q: .7 }); hiss(3400, 2600, .06, play ? .16 : .08, { t: t + .012, to }); } if (s % 2 === 0) hiss(9500, 8800, s % 4 === 2 ? .07 : .03, .09, { t, to, ft: 'highpass' });
      const B = [0, -1, 0, 12, -1, 0, 7, -1, 0, -1, 10, 12, -1, 7, 0, -1][s]; if (B >= 0) { const f = N(R - 12 + B); tone(f, f, d * 1.5, .3, { t, to, w: 'sawtooth', lp: 700 }); tone(f * 2, f * 2, d, .08, { t, to, w: 'triangle' }); }
      if (s === 3 || s === 6 || s === 11 || s === 14) for (const q of M.q) tone(N(R + 12 + q), N(R + 12 + q), d * 1.1, .05, { t, to, w: 'square', lp: 2200 });
      if (s % 2 === 0 && (boss || !play || (step / 128 | 0) % 2 === 0 || heat > 1)) { const n = M.me[(step / 2 | 0) % 32]; if (n) { tone(N(n), N(n), d * 1.9, .11, { t, to, w: boss ? 'sawtooth' : 'triangle', lp: 3200 }); tone(N(n + 12), N(n + 12), d * .7, .025, { t, to }); } }
      if (boss && s % 4 === 2) tone(N(R), N(R - 1), d * 1.6, .16, { t, to, w: 'sawtooth', lp: 900 }); next += d; step++;
    }
  }
  const at = d => ctx.currentTime + d;
  const S = {
    ui() { tone(520, 780, .07, .16, { w: 'triangle' }); },
    gulp(r, c) { if (lim('g', 38)) return; const f = clamp(620 / (.6 + r * 1.5), 85, 760) * Math.pow(1.045, Math.min(c, 16)); tone(f, f * 1.9, .1, .42, { w: 'sine' }); tone(f * 2, f * 3.4, .06, .07, { w: 'triangle' }); if (r > .7) { hiss(900, 200, .16, .3); tone(110, 48, .22, .5, { w: 'sine' }); } },
    crash() { if (lim('r', 120)) return; hiss(1500, 90, .5, .55, { ft: 'lowpass' }); tone(95, 34, .4, .6, { w: 'sine' }); for (let i = 0; i < 4; i++) hiss(2600, 1300, .05, .16, { t: at(.05 + rnd() * .3) }); },
    grow() { [0, 4, 7, 12, 16].forEach((n, i) => tone(N(64 + n), N(66 + n), .2, .14, { t: at(i * .045), w: 'triangle' })); tone(70, 140, .35, .4, { w: 'sine' }); }, no() { if (lim('n', 350)) return; tone(170, 130, .12, .14, { w: 'square', lp: 700 }); },
    burp() { const o = { w: 'sawtooth', lp: 620 }; for (let i = 0; i < 9; i++) tone(92 + rnd() * 26 - i * 3, 74, .06, .4, { ...o, t: at(i * .045) }); }, suck() { hiss(300, 3800, 1.1, .5, { q: 2.5 }); tone(80, 420, 1, .2, { w: 'sawtooth', lp: 1200 }); },
    boom() { hiss(1400, 60, .5, .75, { ft: 'lowpass' }); tone(120, 32, .4, .65, { w: 'sine' }); }, ouch() { tone(480, 150, .3, .3, { w: 'sawtooth', lp: 1400 }); }, stomp() { tone(85, 28, .35, .85, { w: 'sine' }); hiss(500, 60, .3, .6, { ft: 'lowpass' }); }, warn() { for (let i = 0; i < 3; i++) { tone(196, 185, .4, .28, { t: at(i * .45), w: 'sawtooth', lp: 1500 }); tone(277, 262, .4, .2, { t: at(i * .45), w: 'sawtooth', lp: 1500 }); } },
    tick() { tone(1150, 1050, .035, .16); }, coin() { if (lim('c', 50)) return; tone(N(88), N(88), .07, .1); tone(N(93), N(93), .2, .1, { t: at(.06) }); }, goal() { [72, 79, 84].forEach((n, i) => tone(N(n), N(n), .28, .15, { t: at(i * .07) })); }, power() { [60, 67, 72, 76, 84].forEach((n, i) => tone(N(n), N(n), .3, .13, { t: at(i * .05) })); },
    win() { [60, 64, 67, 72, 67, 72, 76, 84].forEach((n, i) => { for (const q of [0, 4, 7]) tone(N(n + q), N(n + q), .38, .08, { t: at(i * .12) }); }); }, lose() { [67, 64, 60, 55, 48].forEach((n, i) => tone(N(n), N(n) * .97, .45, .2, { t: at(i * .19), w: 'sawtooth', lp: 1500 })); },
  };
  const out = { init, get ready() { return on; }, mode(m, h = 0, w = song) { mode = m; heat = h; song = w; }, muffle(b) { if (on) music.frequency.setTargetAtTime(b ? 420 : 16000, ctx.currentTime, .08); }, volume(m, s) { vol = { m, s }; if (on) { duck.gain.value = .55 * m; master.gain.value = s; } }, pause(b) { if (!on) return; if (b) { ctx.suspend(); silent.pause(); } else unlock(); }, peak() { if (!on) return 0; const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); return m; } };
  for (const k in S) out[k] = (...a) => { if (on && ctx.state === 'running') S[k](...a); }; return out;
})();
