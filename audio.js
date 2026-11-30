/*
 * CHEMISTRY GALAXY QUEST - Web Audio sound engine
 * Created by Shady Shalaby  |  © 2026 Shady Shalaby – All Rights Reserved.
 *
 * All music and sound effects are generated live with the Web Audio API (original, no audio files needed).
 */
(function (root) {
  'use strict';
  const A = { ctx: null, master: null, musicGain: null, sfxGain: null, on: true, musicVol: 0.5, sfxVol: 0.8, timer: null, theme: 0, step: 0, next: 0, noiseBuf: null, lastStep: 0 };
  try { const s = JSON.parse(localStorage.getItem('cgq_audio') || 'null'); if (s) { A.on = s.on !== false; A.musicVol = s.musicVol ?? 0.5; A.sfxVol = s.sfxVol ?? 0.8; } } catch (e) { }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  A.save = () => { try { localStorage.setItem('cgq_audio', JSON.stringify({ on: A.on, musicVol: A.musicVol, sfxVol: A.sfxVol })); } catch (e) { } };
  A.init = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const C = root.AudioContext || root.webkitAudioContext; if (!C) return;
    A.ctx = new C(); A.master = A.ctx.createGain(); A.master.connect(A.ctx.destination);
    A.musicGain = A.ctx.createGain(); A.sfxGain = A.ctx.createGain(); A.musicGain.connect(A.master); A.sfxGain.connect(A.master);
    const len = A.ctx.sampleRate; A.noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate); const d = A.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A.apply();
  };
  A.apply = function () { if (!A.ctx) return; A.musicGain.gain.value = A.on ? A.musicVol * 0.55 : 0; A.sfxGain.gain.value = A.on ? A.sfxVol : 0; };
  A.setOn = b => { A.on = b; A.apply(); A.save(); };
  A.setMusicVol = v => { A.musicVol = v; A.apply(); A.save(); };
  A.setSfxVol = v => { A.sfxVol = v; A.apply(); A.save(); };

  function tone(f, dur, type, vol, when, slide, dest) {
    if (!A.ctx) return; const t = (when == null ? A.ctx.currentTime : when), o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(slide, 20), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + Math.min(0.015, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || A.sfxGain); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, freq, when, dest, q) {
    if (!A.ctx) return; const t = (when == null ? A.ctx.currentTime : when), s = A.ctx.createBufferSource(), f = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
    s.buffer = A.noiseBuf; f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 0.8;
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest || A.sfxGain); s.start(t); s.stop(t + dur + 0.05);
  }
  const seq = (notes, step, type, vol, base) => notes.forEach((n, i) => tone(mtof(n), step * 1.6, type || 'triangle', vol || 0.18, (base || A.ctx.currentTime) + i * step));

  const SFX = {
    click: () => tone(880, 0.07, 'square', 0.08),
    step: () => { const t = performance.now(); if (t - A.lastStep < 130) return; A.lastStep = t; noise(0.05, 0.06, 500 + Math.random() * 300, null, null, 1.2); },
    jump: () => tone(300, 0.2, 'square', 0.12, null, 720),
    doublejump: () => { tone(420, 0.22, 'square', 0.12, null, 980); tone(630, 0.18, 'triangle', 0.1, A.ctx && A.ctx.currentTime + 0.04, 1300); },
    land: () => { noise(0.11, 0.17, 220, null, null, 0.6); tone(110, 0.12, 'sine', 0.2, null, 60); },
    coin: () => { tone(988, 0.09, 'square', 0.1); tone(1319, 0.2, 'square', 0.1, A.ctx && A.ctx.currentTime + 0.07); },
    star: () => seq([76, 81, 85, 88], 0.06, 'triangle', 0.16),
    crystal: () => seq([84, 88, 91, 96], 0.05, 'sine', 0.18),
    heart: () => seq([72, 76, 79, 84, 88], 0.07, 'triangle', 0.18),
    mystery: () => { seq([72, 79, 76, 84, 91, 88, 96], 0.05, 'square', 0.1); },
    hit: () => { tone(260, 0.3, 'sawtooth', 0.16, null, 60); noise(0.2, 0.15, 900); },
    checkpoint: () => seq([67, 71, 74, 79], 0.09, 'triangle', 0.18),
    respawn: () => tone(200, 0.35, 'sine', 0.15, null, 700),
    correct: () => seq([72, 76, 79, 84, 88], 0.075, 'triangle', 0.2),
    wrong: () => { tone(330, 0.22, 'sine', 0.2); tone(262, 0.35, 'sine', 0.2, A.ctx && A.ctx.currentTime + 0.18); },
    tick: () => tone(1200, 0.04, 'square', 0.05),
    portal: () => { for (let i = 0; i < 14; i++) tone(200 + i * 70, 0.3, 'sine', 0.09, A.ctx.currentTime + i * 0.05, 300 + i * 120); noise(0.9, 0.08, 2000, null, null, 0.4); },
    bossIntro: () => { tone(70, 1.4, 'sawtooth', 0.18, null, 45); tone(105, 1.4, 'sawtooth', 0.1, null, 70); seq([57, 60, 64, 69, 72], 0.2, 'square', 0.09); noise(1.2, 0.12, 300, null, null, 0.5); },
    bossHit: () => { noise(0.25, 0.2, 700); tone(500, 0.3, 'sawtooth', 0.16, null, 100); },
    bossAttack: () => { tone(900, 0.5, 'sawtooth', 0.12, null, 120); noise(0.4, 0.12, 1500); },
    bossDefeat: () => { for (let i = 0; i < 6; i++) noise(0.5, 0.16, 300 + i * 200, A.ctx.currentTime + i * 0.12); seq([84, 79, 76, 72, 67, 60, 55], 0.12, 'sawtooth', 0.12); seq([72, 76, 79, 84, 88, 91, 96], 0.09, 'triangle', 0.2, A.ctx.currentTime + 0.9); },
    // ---- alien invasion sounds ----
    alienStep: () => { const t = performance.now(); if (t - (A.lastAStep || 0) < 190) return; A.lastAStep = t; tone(170 + Math.random() * 40, 0.07, 'square', 0.05, null, 110); },
    alienSee: () => { tone(520, 0.09, 'square', 0.1); tone(780, 0.14, 'square', 0.1, A.ctx.currentTime + 0.09); },
    alienCharge: () => { tone(220, 0.95, 'sawtooth', 0.07, null, 1100); tone(330, 0.95, 'sine', 0.09, null, 1650); },
    alienShot: () => { tone(1250, 0.28, 'square', 0.1, null, 260); noise(0.18, 0.1, 2400); tone(500, 0.2, 'triangle', 0.1, null, 120); },
    alienWarn: () => { seq([79, 72, 76], 0.1, 'triangle', 0.2); },
    shield: () => { tone(420, 0.45, 'sine', 0.16, null, 1250); tone(630, 0.4, 'triangle', 0.1, A.ctx.currentTime + 0.06, 1500); },
    alienGone: () => { tone(700, 0.35, 'square', 0.1, null, 90); noise(0.25, 0.1, 1800); seq([88, 84, 79], 0.06, 'triangle', 0.12); },
    levelComplete: () => { seq([67, 72, 76, 79, 84], 0.12, 'square', 0.12); seq([79, 84, 88, 91, 96, 100], 0.11, 'triangle', 0.18, A.ctx.currentTime + 0.7); }
  };
  A.sfx = function (name) { if (!A.ctx || !A.on || !SFX[name]) return; try { SFX[name](); } catch (e) { } };

  // ---------- music: bright, heroic adventure theme (major key, driving drums, soaring melody), a new key and tempo for each world ----------
  // melody notes are [startStep, semitones above the key's tonic, lengthInSteps]; 16 bars in total (A phrase, then B phrase)
  const MEL = [
    [[0, 7, 4], [4, 12, 2], [6, 11, 2], [8, 12, 4], [12, 16, 4]], [[0, 14, 4], [4, 12, 2], [6, 11, 2], [8, 7, 4], [12, 11, 4]],
    [[0, 12, 4], [4, 16, 2], [6, 14, 2], [8, 12, 4], [12, 9, 4]], [[0, 17, 4], [4, 16, 2], [6, 14, 2], [8, 12, 4], [12, 14, 4]],
    [[0, 16, 4], [4, 19, 4], [8, 16, 2], [10, 14, 2], [12, 12, 4]], [[0, 14, 4], [4, 19, 4], [8, 17, 2], [10, 16, 2], [12, 14, 4]],
    [[0, 12, 4], [4, 17, 4], [8, 16, 2], [10, 14, 2], [12, 12, 4]], [[0, 14, 2], [2, 16, 2], [4, 17, 2], [6, 19, 2], [8, 23, 6], [14, 19, 2]],
    [[0, 12, 4], [4, 16, 4], [8, 19, 4], [12, 16, 4]], [[0, 12, 4], [4, 16, 4], [8, 21, 4], [12, 19, 4]],
    [[0, 17, 4], [4, 21, 4], [8, 24, 4], [12, 21, 4]], [[0, 14, 4], [4, 19, 4], [8, 23, 6], [14, 24, 2]],
    [[0, 24, 6], [6, 23, 2], [8, 19, 4], [12, 24, 4]], [[0, 21, 6], [6, 19, 2], [8, 16, 4], [12, 19, 4]],
    [[0, 17, 2], [2, 19, 2], [4, 21, 4], [8, 24, 4], [12, 26, 4]], [[0, 26, 4], [4, 24, 2], [6, 23, 2], [8, 19, 4], [12, 23, 2], [14, 26, 2]]
  ];
  // chord per bar: [semitones above tonic, minor?]
  const CH = [[0, 0], [7, 0], [9, 1], [5, 0], [0, 0], [7, 0], [5, 0], [7, 0], [0, 0], [9, 1], [5, 0], [7, 0], [0, 0], [9, 1], [5, 0], [7, 0]];
  const THEMES = [
    { root: 48, bpm: 126, lo: 12, lead: 'triangle' }, { root: 50, bpm: 130, lo: 12, lead: 'square' }, { root: 53, bpm: 128, lo: 0, lead: 'triangle' },
    { root: 55, bpm: 132, lo: 0, lead: 'square' }, { root: 52, bpm: 136, lo: 12, lead: 'sawtooth' }, { root: 45, bpm: 138, lo: 12, lead: 'triangle' }
  ];
  function kick(when) { if (!A.ctx) return; const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.frequency.setValueAtTime(140, when); o.frequency.exponentialRampToValueAtTime(42, when + 0.12); g.gain.setValueAtTime(0.42, when); g.gain.exponentialRampToValueAtTime(0.001, when + 0.2); o.connect(g); g.connect(A.musicGain); o.start(when); o.stop(when + 0.25); }
  function scheduleStep(th, s, when) {
    const bar = Math.floor(s / 16) % 16, q = s % 16, dur = 60 / th.bpm / 4, out = A.musicIn || A.musicGain, ch = CH[bar], cr = th.root + ch[0], tri = ch[1] ? [0, 3, 7] : [0, 4, 7];
    // soaring lead
    MEL[bar].forEach(n => { if (n[0] === q) { const f = mtof(th.root + th.lo + n[1]), d = n[2] * dur * 0.93; tone(f, d, th.lead, th.lead === 'sawtooth' ? 0.04 : 0.09, when, null, out); tone(f, d, 'square', 0.022, when, null, out); } });
    // sparkling chord arpeggio (every 16th) and warm pad on each bar
    tone(mtof(cr + 24 + tri[[0, 1, 2, 1][q % 4]] + (q % 8 >= 4 ? 12 : 0)), dur * 1.6, 'triangle', 0.035, when, null, out);
    if (q === 0) tri.forEach(n => tone(mtof(cr + 12 + n), dur * 15, 'sine', 0.04, when, null, out));
    // driving bass (eighth notes, root / fifth / octave)
    if (q % 2 === 0) { const k = [0, 0, 7, 0, 0, 0, 7, 12][q / 2]; tone(mtof(cr - 12 + k), dur * 1.7, 'triangle', 0.24, when, null, A.musicGain); }
    // drums: four on the floor feel, snare on 2 and 4, hats, and a fill at the end of every 4th bar
    if (q === 0 || q === 8 || (q === 6 && bar % 2 === 1)) kick(when);
    if (q === 4 || q === 12) { noise(0.13, 0.13, 2200, when, A.musicGain, 0.7); tone(190, 0.08, 'triangle', 0.1, when, 120, A.musicGain); }
    if (q % 2 === 0) noise(0.03, q % 4 === 0 ? 0.05 : 0.035, 7500, when, A.musicGain, 1.6);
    if (bar % 4 === 3 && q >= 12) noise(0.07, 0.09, 2500, when, A.musicGain, 0.8);
  }
  A.startMusic = function (worldIndex) {
    A.stopMusic(); if (!A.ctx) return; A.theme = worldIndex || 0; A.step = 0; A.next = A.ctx.currentTime + 0.1;
    if (!A.musicIn) { // gentle echo for a spacious, uplifting sound
      const bus = A.ctx.createGain(), dl = A.ctx.createDelay(1), fb = A.ctx.createGain(), wet = A.ctx.createGain();
      dl.delayTime.value = 0.2; fb.gain.value = 0.28; wet.gain.value = 0.3; bus.connect(A.musicGain); bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(A.musicGain); A.musicIn = bus;
    }
    A.timer = setInterval(() => {
      if (!A.ctx || !A.on || A.ctx.state !== 'running') { if (A.ctx) A.next = Math.max(A.next, A.ctx.currentTime); return; }
      const th = THEMES[A.theme % THEMES.length], dur = 60 / th.bpm / 4;
      while (A.next < A.ctx.currentTime + 0.3) { scheduleStep(th, A.step, A.next); A.step++; A.next += dur; }
    }, 60);
  };
  A.stopMusic = function () { if (A.timer) clearInterval(A.timer); A.timer = null; };
  root.CGQ_Audio = A;
})(window);
