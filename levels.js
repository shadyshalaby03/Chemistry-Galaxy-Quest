/*
 * CHEMISTRY GALAXY QUEST - World & level generator
 * Created by Shady Shalaby  |  © 2026 Shady Shalaby – All Rights Reserved.
 *
 * Builds the six platform worlds from three exploration systems
 * (floating islands, cosmic bridges, crystal caves).
 * Every jump on the main route is checked with the same jump physics the game uses,
 * so a level can never contain an impossible gap (see test_levels.js).
 */
(function (root) {
  'use strict';

  // ---- player jump physics (shared by the game and by the level validator) ----
  const PHYS = { G: 34, JV: 13.5, DJV: 12, VMAX: 7.5, EDGE: 0.3, PLAYER_H: 1.7 };

  function simJump(a, b, t2, sf) {
    const dt = 1 / 240; let x = a.x1 + 0.1, y = a.top, vx = PHYS.VMAX * 0.9 * sf, vy = PHYS.JV, t = 0, used = 1;
    while (t < 3) {
      vy -= PHYS.G * dt; if (vy < -22) vy = -22;
      const py = y; x += vx * dt; y += vy * dt; t += dt;
      if (t2 != null && used === 1 && t >= t2) { vy = PHYS.DJV; used = 2; }
      if (vy <= 0 && py >= b.top - 1e-6 && y <= b.top && x >= b.x0 - PHYS.EDGE && x <= b.x1 + PHYS.EDGE) return true;
      if (y < Math.min(a.top, b.top) - 10) return false;
    }
    return false;
  }
  /** 1 = single jump is enough, 2 = needs the double jump, 0 = impossible */
  function canReach(a, b) {
    if (b.x1 + PHYS.EDGE < a.x1 + 0.1 && b.top <= a.top) return 1;            // overlapping / below: just walk or drop
    if (b.x0 - PHYS.EDGE <= a.x1 + 0.1 && b.top <= a.top + 2.0) return 1;
    const SF = [1, 0.85, 0.7, 0.55, 0.4];             // the player can steer in the air, so slower approach speeds count too
    for (const sf of SF) if (simJump(a, b, null, sf)) return 1;
    for (const sf of SF) for (let t2 = 0.04; t2 < 0.95; t2 += 0.03) if (simJump(a, b, t2, sf)) return 2;
    return 0;
  }

  // ---- world definitions ----
  const WORLDS = [
    { id: 1, key: 'atom',    name: 'Atom Galaxy',        short: 'Atom Galaxy',     bg: 'atom',    env: 'Atom Galaxy',
      paths: ['islands'],                    segs: [['islands', 4, 0.15], ['islands', 5, 0.3], ['islands', 5, 0.45]],
      fog: 0x1b1d5c, stone: 0x3a4575, glow: 0x5fd0ff, accent: 0xb06bff, light: 0xbfd6ff, attack: { name: 'Electron Storm', color: 0x55c8ff },
      guardian: 'Guardian of the Atom Core', stolen: 'the Atomic Energy' },
    { id: 2, key: 'matter',  name: 'Matter Planet',      short: 'Matter Planet',   bg: 'islands', env: 'Atom Galaxy',
      paths: ['islands', 'bridges'],         segs: [['islands', 4, 0.35], ['bridges', 3, 0.35], ['islands', 5, 0.55]],
      fog: 0x2b1830, stone: 0x4a4a55, glow: 0xffa850, accent: 0x7dff8a, light: 0xffd9b0, attack: { name: 'Steam Blast', color: 0xcfefff },
      guardian: 'Guardian of the Three States', stolen: 'the State Crystal' },
    { id: 3, key: 'nebula',  name: 'Chemical Nebula',    short: 'Chemical Nebula', bg: 'nebula',  env: 'Chemical Nebula',
      paths: ['bridges', 'caves'],           segs: [['bridges', 3, 0.4], ['caves', 3, 0.5], ['bridges', 3, 0.6]],
      fog: 0x2a1450, stone: 0x37405a, glow: 0x45ffd0, accent: 0x9d5cff, light: 0xc9fff0, attack: { name: 'Toxic Bubbles', color: 0x6dff7a },
      guardian: 'Guardian of the Reaction Lab', stolen: 'the Reaction Flask' },
    { id: 4, key: 'station', name: 'Separation Station', short: 'Separation Stn.', bg: 'bridges', env: 'Chemical Nebula',
      paths: ['bridges', 'islands'],         segs: [['bridges', 4, 0.5], ['bridges', 3, 0.65], ['islands', 4, 0.6]],
      fog: 0x14194a, stone: 0x434a60, glow: 0xb066ff, accent: 0x45e8ff, light: 0xd2d8ff, attack: { name: 'Magnet Vortex', color: 0xc07bff },
      guardian: 'Guardian of the Filter', stolen: 'the Pure Water Core' },
    { id: 5, key: 'rift',    name: 'Reaction Rift',      short: 'Reaction Rift',   bg: 'rift',    env: 'Reaction Rift',
      paths: ['islands', 'caves'],           segs: [['islands', 4, 0.6], ['caves', 3, 0.7], ['islands', 5, 0.8]],
      fog: 0x3b0f08, stone: 0x2e2528, glow: 0xff7a2a, accent: 0xff3fa4, light: 0xffc79a, attack: { name: 'Meteor Fire', color: 0xff7a2a },
      guardian: 'Guardian of the Mass Furnace', stolen: 'the Conservation Stone' },
    { id: 6, key: 'finale',  name: 'Cosmic Lab Finale',  short: 'Cosmic Lab',      bg: 'cave',    env: 'Reaction Rift',
      paths: ['caves', 'bridges', 'islands'], segs: [['caves', 3, 0.7], ['bridges', 3, 0.8], ['islands', 4, 0.9], ['caves', 2, 0.95]],
      fog: 0x071a2e, stone: 0x30384f, glow: 0x45d8ff, accent: 0xffc040, light: 0xb8e6ff, attack: { name: 'Cosmic Rainbow Beam', color: 0xffd34d },
      guardian: 'Guardian of the Cosmic Lab', stolen: 'the Master Formula' }
  ];

  function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function buildLevel(worldIndex) {
    const W = WORLDS[worldIndex], R = rng(7919 * (worldIndex + 3));
    const rr = (a, b) => a + R() * (b - a);
    const pick = (arr) => arr[Math.floor(R() * arr.length)];
    const L = { world: W, platforms: [], hazards: [], items: [], checkpoints: [], props: [], links: [], pathsUsed: {}, aliens: [] };
    let pid = 0, iid = 0, cid = 0;
    const pr = ['beaker', 'flask_purple', 'microscope', 'atom_model', 'molecule', 'tube_rack', 'book', 'element_au', 'potion_blue', 'potion_glow'];

    function plat(o) {
      const p = Object.assign({ id: 'p' + (pid++), thick: 0.7, kind: 'island', main: true }, o);
      p.x1 = p.x0 + p.w; p.base0 = p.x0; p.baseTop = p.top; p.cx = (p.x0 + p.x1) / 2;
      L.platforms.push(p); return p;
    }
    function item(type, x, y) { const i = { id: 'i' + (iid++), type, x, y }; L.items.push(i); return i; }
    function hazard(h) { h.id = 'h' + L.hazards.length; L.hazards.push(h); return h; }
    function prop(type, x, y, s) { L.props.push({ type, x, y, s: s || 1.0 }); }
    function link(a, b, allowDouble) {
      const r = canReach(a, b);
      L.links.push({ a: a.id, b: b.id, r, allowDouble: !!allowDouble });
      return r;
    }
    /** place the next main-route platform and shrink the gap until the jump is feasible */
    function next(prev, w, dy, gap, kind, o) {
      o = o || {};
      let top = prev.top + dy, g = gap, tries = 0;
      for (;;) {
        const probe = { x0: prev.x1 + g, x1: prev.x1 + g + w, top };
        const r = canReach(prev, probe);
        if (r === 1 || (r === 2 && o.allowDouble)) break;
        if (g > 1.3) g -= 0.2; else if (top > prev.top + 0.2) top -= 0.2; else break;
        if (++tries > 80) break;
      }
      const p = plat(Object.assign({ x0: prev.x1 + g, w, top, kind: kind || 'island' }, o.plat || {}));
      link(prev, p, o.allowDouble);
      return p;
    }
    function coinRow(p, n, y) { const gap = Math.min(1.3, (p.w - 1.6) / Math.max(n - 1, 1)); const sx = p.cx - gap * (n - 1) / 2; for (let k = 0; k < n; k++) item('coin', sx + k * gap, p.top + (y || 1.1)); }
    function arcOver(a, b, type) {
      const x0 = a.x1, x1 = b.x0, n = 3; const top = Math.max(a.top, b.top) + 2.4;
      for (let k = 1; k <= n; k++) { const t = k / (n + 1); const x = x0 + (x1 - x0) * t; const y = a.top + (b.top - a.top) * t + Math.sin(t * Math.PI) * 2.0 + 1.0; item(type || 'coin', x, Math.min(y, top)); }
    }
    function decorate(p, diff, opts) {
      opts = opts || {};
      if (p.w < 3.6 || p.kind === 'crystal' && p.w < 3) { if (R() < 0.35) item('coin', p.cx, p.top + 1.1); return; }
      const r = R();
      if (p.w >= 6.2 && r < 0.32 * diff + 0.05 && !opts.noHazard) {          // crystal spikes in the middle - jump over them
        hazard({ type: 'spike', x: p.cx + rr(-0.5, 0.5), y: p.top, w: 1.3, h: 0.95, sprite: pick(['spikes_purple', 'spikes_red']) });
        item('coin', p.cx - 2.0, p.top + 1.2); item('coin', p.cx + 0.0, p.top + 3.0); item('coin', p.cx + 2.0, p.top + 1.2);
      } else if (p.w >= 6.8 && r < 0.62 * diff + 0.06 && !opts.noHazard) {   // patrolling robot
        hazard({ type: 'robot', x: p.cx, y: p.top, min: p.x0 + 1.0, max: p.x1 - 1.0, speed: 1.6 + diff * 1.2, dir: 1, r: 0.62, plat: p.id });
        coinRow(p, 3, 2.4);
      } else coinRow(p, Math.min(5, Math.floor(p.w / 1.3)), 1.1);
      if (R() < 0.35 && p.w >= 4.5) item('crystal', p.x0 + p.w * 0.25, p.top + 1.3);
    }
    function addCheckpoint(p) { L.checkpoints.push({ id: 'c' + (cid++), x: p.cx, y: p.top, plat: p.id }); }
    function restStop(prev, withMystery) {
      const p = next(prev, 7, 0, 3.0, 'stone');
      addCheckpoint(p);
      prop(pick(pr), p.x0 + 1.2, p.top, 1); prop(pick(pr), p.x1 - 1.4, p.top, 1);
      item('star', p.cx + 2.3, p.top + 1.4); item('coin', p.cx - 1.5, p.top + 1.1);
      if (withMystery) item('mystery', p.cx + 0.0, p.top + 1.6);
      return p;
    }

    // ---------- path 1: floating islands ----------
    function islandsSeg(prev, n, diff, wi) {
      L.pathsUsed.islands = true;
      let p = prev;
      for (let i = 0; i < n; i++) {
        const r = R();
        if (r < 0.26) {                                          // small stepping stones
          const k = 3 + Math.floor(R() * 2); let q = p;
          for (let s = 0; s < k; s++) {
            q = next(q, rr(1.7, 2.1), (s % 2 ? -1 : 1) * rr(0.2, 0.7), rr(2.2, 2.9 + diff * 0.4), 'stone', { plat: { thick: 0.5, stepping: true } });
            if (s === 1) item(R() < 0.5 ? 'star' : 'crystal', q.cx, q.top + 1.3);
          }
          p = q;
        } else if (r < 0.42 && diff > 0.3) {                      // long jump (needs the double jump)
          const q = next(p, rr(4.5, 6), rr(-0.4, 0.8), 6.4, 'island', { allowDouble: true });
          arcOver(p, q, 'coin'); item('star', (p.x1 + q.x0) / 2, Math.max(p.top, q.top) + 3.8);
          decorate(q, diff * 0.6, { noHazard: true }); p = q;
        } else if (r < 0.54 && diff > 0.35) {                     // unstable platform
          const q = next(p, rr(3.2, 4.2), rr(-0.5, 0.8), rr(2.4, 3.2), 'unstable', { plat: { thick: 0.5 } });
          item('coin', q.cx, q.top + 1.1); p = q;
        } else {                                                  // regular floating island, different heights
          const q = next(p, rr(4.2, 7.4) - diff * 0.4, rr(-1.2, 1.7), rr(2.4, 3.9), 'island');
          decorate(q, diff); p = q;
          if (R() < 0.25) item('star', q.cx + rr(-1, 1), q.top + 4.4);       // hidden high star
        }
        if (diff > 0.5 && R() < 0.3 + wi * 0.06) hazard({ type: 'asteroid', x: p.x0 - 1.7, y: p.top + 2.7, ax: 0, ay: 1.1, speed: rr(0.9, 1.5), phase: R() * 6, r: 0.75, sprite: pick(['asteroid_dark', 'asteroid_ring', 'rock']) });
      }
      return p;
    }

    // ---------- path 2: cosmic bridges ----------
    function bridgesSeg(prev, n, diff, wi) {
      L.pathsUsed.bridges = true;
      let p = prev;
      for (let i = 0; i < n; i++) {
        const r = R();
        if (r < 0.3) {                                            // fork: upper stone route (stars) / lower bridge
          const lower = next(p, rr(9, 12), 0, 3.0, 'bridge', { plat: { thick: 0.35 } });
          const merge = next(lower, 6, 0, 3.0, 'stone');
          // upper alternative route built only from reachable steps
          let u = { x0: p.x1 + 2.6, x1: p.x1 + 4.6, top: p.top + 1.9 };
          const u1 = plat({ x0: p.x1 + 2.6, w: 2.0, top: p.top + 1.9, kind: 'stone', thick: 0.4, main: false });
          link(p, u1);
          const u2 = plat({ x0: u1.x1 + 2.6, w: 2.0, top: u1.top + 1.5, kind: 'crystal', thick: 0.4, main: false }); link(u1, u2);
          const u3 = plat({ x0: u2.x1 + 2.6, w: 2.0, top: u2.top, kind: 'crystal', thick: 0.4, main: false }); link(u2, u3);
          const u4 = plat({ x0: u3.x1 + 2.6, w: 2.0, top: u3.top - 0.2, kind: 'crystal', thick: 0.4, main: false }); link(u3, u4);
          [u1, u2, u3, u4].forEach((q, k) => item(k === 1 ? 'crystal' : 'star', q.cx, q.top + 1.2));
          link(u4, merge);
          coinRow(lower, 4, 1.1); p = merge;
          if (merge.w > 5 && R() < 0.5) item('heart', merge.cx, merge.top + 1.4);
        } else if (r < 0.5) {                                     // energy barrier gate on a narrow walkway
          const w = next(p, rr(11, 14), rr(-0.2, 0.6), 3.0, 'bridge', { plat: { thick: 0.3 } });
          hazard({ type: 'barrier', x: w.cx, y: w.top, h: 4.2, period: 3.6 - diff * 0.5, on: 1.5, phase: R() * 3 });
          item('coin', w.x0 + 2.0, w.top + 1.1); item('coin', w.x1 - 2.0, w.top + 1.1); item('star', w.cx, w.top + 5.4);
          p = w;
        } else if (r < 0.72) {                                    // moving platform crossing
          const amp = rr(2.0, 2.8) + diff * 0.3, wmp = 3.2;
          const x0c = p.x1 + 3.2 + amp;
          const mp = plat({ x0: x0c, w: wmp, top: p.top, kind: 'moving', thick: 0.45, move: { axis: 'x', amp, speed: 0.75 + diff * 0.3, phase: R() * 6 } });
          const bx0 = x0c + wmp + amp + 3.2;
          const nb = plat({ x0: bx0, w: rr(6, 9), top: p.top, kind: 'bridge', thick: 0.35 });
          link(p, { x0: mp.x0 - amp, x1: mp.x1 - amp, top: mp.top }); link({ x0: mp.x0 + amp, x1: mp.x1 + amp, top: mp.top }, nb);
          L.links.push({ a: p.id, b: mp.id, r: 1, moving: true });
          item('coin', mp.cx, mp.top + 1.5); coinRow(nb, 3, 1.1);
          p = nb;
        } else {                                                  // stairs up then a long straight walkway (hazard: robot / asteroid)
          let q = p;
          for (let s = 0; s < 3; s++) q = next(q, 2.3, 0.9, 0.6 + s * 0.2, 'bridge', { plat: { thick: 0.3 } });
          q = next(q, rr(9, 12), 0, 3.0, 'bridge', { plat: { thick: 0.3 } });
          if (R() < 0.7 * diff + 0.2) hazard({ type: 'robot', x: q.cx, y: q.top, min: q.x0 + 1.2, max: q.x1 - 1.2, speed: 1.7 + diff, dir: 1, r: 0.62, plat: q.id });
          else hazard({ type: 'orb', x: q.cx, y: q.top + 1.5, ay: 0.9, ax: 2.5, speed: 1.2, phase: R() * 6, r: 0.55 });
          item('crystal', q.x0 + 2.5, q.top + 1.3); p = q;
        }
        if (R() < 0.25 + diff * 0.25) hazard({ type: 'asteroid', x: p.x0 + p.w * 0.5, y: p.top + 4.2, ax: 3.5, ay: 0.6, speed: 0.8, phase: R() * 6, r: 0.8, sprite: pick(['asteroid_dark', 'asteroid_ring', 'rock']) });
      }
      return p;
    }

    // ---------- path 3: crystal caves ----------
    function cavesSeg(prev, n, diff, wi) {
      L.pathsUsed.caves = true;
      let p = prev;
      for (let i = 0; i < n; i++) {
        const r = R();
        if (r < 0.5 || i === 0 && p.w < 5) {                      // hidden reward area below the route + crystal bridge pads
          const A = p.w >= 5 ? p : next(p, 6, 0, 3.0, 'stone');
          const P1 = next(A, 2.4, 0.0, 3.3, 'crystal', { plat: { thick: 0.45 } });
          const P2 = next(P1, 2.4, 0.8, 3.3, 'crystal', { plat: { thick: 0.45 } });
          const C = next(P2, 5.2, 0, 3.3, 'stone');
          const al = plat({ x0: A.x1 + 0.3, w: 5.0, top: A.top - 4.4, kind: 'stone', thick: 0.8, main: false });
          const E = plat({ x0: al.x1 + 2.2, w: 2.4, top: al.top + 2.1, kind: 'crystal', thick: 0.45, main: false });
          const E2 = plat({ x0: E.x1 + 2.2, w: 2.4, top: E.top + 2.1, kind: 'crystal', thick: 0.45, main: false });
          link(al, E); link(E, E2); link(E2, C);
          L.links.push({ a: A.id, b: al.id, r: 1, drop: true });
          prop('chest', al.cx, al.top, 1.2); item('mystery', al.cx - 1.4, al.top + 1.3);
          item('crystal', al.x0 + 0.8, al.top + 1.2); item('crystal', al.x1 - 0.8, al.top + 1.2); item('heart', al.cx + 1.4, al.top + 1.3);
          item('star', E.cx, E.top + 1.2);
          item('crystal', P1.cx, P1.top + 1.2); item('coin', P2.cx, P2.top + 1.2);
          decorate(C, diff * 0.8); p = C;
        } else if (r < 0.8) {                                     // suspended crystal pads with electric orbs
          let q = p;
          for (let s = 0; s < 4; s++) {
            q = next(q, rr(2.2, 2.7), [0.9, -0.8, 1.2, -0.5][s], rr(2.6, 3.2 + diff * 0.3), 'crystal', { plat: { thick: 0.45 } });
            if (s === 1 || s === 2) hazard({ type: 'orb', x: q.x0 - 1.5, y: q.top + 1.8, ay: 1.4, ax: 0, speed: 1.3 + diff * 0.4, phase: s, r: 0.55 });
            item(s % 2 ? 'coin' : 'crystal', q.cx, q.top + 1.3);
          }
          p = next(q, 5.5, 0, 3.2, 'stone'); decorate(p, diff);
        } else {                                                  // challenging jumps between suspended ledges
          const a = next(p, 4.0, 1.2, 3.8 + diff * 0.6, 'island', { allowDouble: diff > 0.8 });
          const b = next(a, 3.2, 1.4, 3.6, 'island'); const c = next(b, 6, -2.4, 3.8, 'stone');
          item('star', a.cx, a.top + 4.2); item('crystal', b.cx, b.top + 1.3); decorate(c, diff); p = c;
        }
      }
      return p;
    }

    // ---------- assemble the world ----------
    const start = plat({ x0: -7, w: 13, top: 0, kind: 'stone' });
    L.startX = 0; L.startY = 0;
    prop('beaker', -4.5, 0, 1.1); prop('atom_model', 3.5, 0, 1.2);
    L.checkpoints.push({ id: 'c' + (cid++), x: 0, y: 0, plat: start.id });
    let cur = start;
    W.segs.forEach((s, k) => {
      const cnt = s[1] + (worldIndex >= 3 ? 1 : 0) + (worldIndex >= 5 ? 1 : 0);   // later worlds are longer
      cur = (s[0] === 'islands' ? islandsSeg : s[0] === 'bridges' ? bridgesSeg : cavesSeg)(cur, cnt, s[2], worldIndex);
      cur = restStop(cur, k % 2 === 0);
    });
    // ---------- difficulty ramp: new obstacle types unlock world by world ----------
    //  W1 spikes+asteroids | W2 +hopping slimes, vanishing platforms | W3 +falling meteors
    //  W4 +spinning orb bars, faster everything | W5 more of all | W6 everything, densest, fastest
    (function obstaclePass() {
      const wi = worldIndex, cpPlat = {}; L.checkpoints.forEach(c => cpPlat[c.plat] = 1);
      const busy = p => L.hazards.some(h => h.x > p.x0 - 0.5 && h.x < p.x1 + 0.5 && Math.abs(h.y - p.top) < 0.2) || cpPlat[p.id] || p.kind === 'stone' && p.w >= 7;
      const spd = 1 + wi * 0.1;
      L.hazards.forEach(h => { if (h.type === 'robot') h.speed *= spd; if (h.type === 'barrier') h.period = Math.max(2.4, h.period - wi * 0.15); });
      // ---- alien invasion: patrolling aliens, laser guardians, flying robots and cosmic boss guards ----
      //            W1 W2 W3 W4 W5 W6      (every attack has a visible warning, every route stays beatable)
      const AQ = { green: [1, 2, 2, 3, 3, 3], guardian: [1, 1, 2, 2, 3, 3], flyer: [0, 1, 2, 2, 2, 3], boss: [0, 0, 0, 0, 1, 3] };
      L.aliens = [];
      const spread = (pool, n, minW, late) => {
        const c = pool.filter(p => !p.used && p.w >= minW).sort((a, b) => a.x0 - b.x0); if (late) c.splice(0, Math.floor(c.length * 0.55));
        const out = []; for (let i = 0; i < n && c.length; i++) { const k = Math.min(c.length - 1, Math.floor((i + 0.3 + R() * 0.5) / n * c.length)); out.push(c.splice(k, 1)[0]); }
        return out;
      };
      const apool = () => L.platforms.filter(p => p.main && (p.kind === 'island' || p.kind === 'bridge' || p.kind === 'stone') && !p.stepping && !busy(p) && p.id !== 'p0');
      const mk = (o) => { o.id = 'a' + L.aliens.length; L.aliens.push(o); return o; };
      const gSpeed = [0.9, 1.2, 1.4, 1.6, 1.8, 2.0], gMinW = [6, 6, 5.4, 4.4, 5, 5];
      spread(apool(), AQ.green[wi], gMinW[wi]).forEach((p, i) => { p.used = true;
        mk({ kind: 'green', plat: p.id, x: p.cx, y: p.top, min: p.x0 + 0.9, max: p.x1 - 0.9, speed: gSpeed[wi] * rr(0.9, 1.1), detect: 5.5, approach: wi >= 2 && i % 2 === 0, h: 1.55 });
        if (p.w > 5) item('coin', p.cx, p.top + 2.6); });
      spread(apool(), AQ.guardian[wi], 5.6, wi === 4).forEach((p, i) => { p.used = true;
        const half = Math.min(2.2, p.w / 2 - 1.3);
        mk({ kind: 'guardian', plat: p.id, x: p.cx, y: p.top, min: p.cx - half, max: p.cx + half, speed: 0.9, shoots: wi >= 1, range: 11 + wi * 0.5, cool: [5, 4.4, 3.8, 3.4, 3.0, 2.7][wi], warn: [1.3, 1.25, 1.15, 1.05, 1.0, 0.95][wi], pspeed: [5, 5.2, 5.6, 6, 6.4, 6.8][wi], color: [0x35e8ff, 0xb35cff, 0x6dff7a][(wi + i) % 3], h: 1.75 });
        if (wi === 0 || wi === 2) { item('crystal', p.x0 + 1.0, p.top + 1.3); item('crystal', p.x1 - 1.0, p.top + 1.3); } });
      spread(apool(), AQ.flyer[wi], 4, false).forEach((p, i) => {
        mk({ kind: 'flyer', plat: p.id, x: p.cx, y: p.top + 3.1, ax: 2.8 + wi * 0.25 + rr(0, 0.8), ay: 0.9 + wi * 0.06, speed: 0.85 + wi * 0.1 + i * 0.07, phase: R() * 6, h: 1.25 }); });
      spread(apool(), AQ.boss[wi], 6.0, true).forEach((p, i) => { p.used = true;
        mk({ kind: 'bossguard', plat: p.id, x: p.cx, y: p.top, min: p.x0 + Math.min(2.4, p.w / 2 - 0.9), max: p.x1 - Math.min(2.4, p.w / 2 - 0.9), speed: 0.95, range: 12, cool: wi >= 5 ? 4.2 : 4.8, warn: 1.5, pspeed: 4.6, color: 0xff3fd0, h: 3.0 });
        item('star', p.x0 + 1.0, p.top + 1.3); item('star', p.x1 - 1.0, p.top + 1.3); item('heart', p.cx, p.top + 4.6); });

      const Q = { slime: [0, 2, 2, 3, 3, 4], meteor: [0, 0, 3, 3, 6, 6], spinner: [0, 0, 0, 2, 3, 4], vanish: [0, 2, 3, 3, 6, 6] };
      const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
      const free = () => shuffle(L.platforms.filter(p => p.main && (p.kind === 'island' || p.kind === 'bridge' || p.kind === 'stone') && !p.stepping && !busy(p) && !p.used));
      const take = (pool, minW, n, fn) => { for (const p of pool) { if (n <= 0) break; if (p.used || p.w < minW) continue; p.used = true; fn(p); n--; } };
      take(free(), 5.4, Q.slime[wi], p => hazard({ type: 'slime', x: p.cx, y: p.top, min: p.x0 + 1.0, max: p.x1 - 1.0, speed: 1.4 + wi * 0.25, dir: 1, hop: 0.9 + wi * 0.08, r: 0.6, plat: p.id }));
      take(free(), 6, Q.spinner[wi], p => hazard({ type: 'spinner', x: p.cx, y: p.top + 2.3, len: 1.35 + wi * 0.05, speed: (R() < 0.5 ? 1 : -1) * (1.5 + wi * 0.25), phase: R() * 6, r: 0.5, n: wi >= 5 ? 3 : 2 }));
      take(free(), 4.6, Q.meteor[wi], p => hazard({ type: 'meteor', x: p.cx + rr(-1, 1), y: p.top, period: Math.max(2.4, 4.2 - wi * 0.3), phase: R() * 4, r: 0.6 }));
      if (wi === 0) take(free(), 6.2, 2, p => hazard({ type: 'spike', x: p.cx, y: p.top, w: 1.3, h: 0.95, sprite: 'spikes_purple' }));
      // vanishing platforms replace some plain islands (same positions, so jump distances are unchanged)
      take(shuffle(L.platforms.filter(p => p.main && p.kind === 'island' && p.w <= 6.2 && !busy(p) && !p.used && !L.hazards.some(h => h.x > p.x0 - 0.5 && h.x < p.x1 + 0.5 && Math.abs(h.y - p.top) < 0.2))), 0, Q.vanish[wi], p => { p.kind = 'vanish'; p.period = Math.max(3.2, 4.6 - wi * 0.25); p.on = p.period * 0.62; p.phase = R() * p.period; });

    })();

    // the boss arena
    const arena = next(cur, 26, 0, 3.4, 'arena', { plat: { thick: 1.2 } });
    L.arena = { id: arena.id, x0: arena.x0, x1: arena.x1, top: arena.top, cx: arena.cx, trigger: arena.x0 + 4.5 };
    item('heart', arena.x0 + 2.0, arena.top + 1.3);
    L.minX = -7.5; L.maxX = arena.x1 - 0.8;
    L.deathY = Math.min.apply(null, L.platforms.map(p => p.top)) - 12;
    L.length = arena.x1;
    return L;
  }

  /** returns a list of problems (empty = every link is feasible) */
  function validateLevel(L) {
    const bad = [], byId = {}; L.platforms.forEach(p => byId[p.id] = p);
    L.links.forEach(l => {
      if (l.moving || l.drop) return;
      if (l.r === 0) bad.push('impossible jump ' + l.a + '->' + l.b);
      if (l.r === 2 && !l.allowDouble) bad.push('unexpected double-jump gap ' + l.a + '->' + l.b);
    });
    // no two main platforms may overlap at the same height
    const mains = L.platforms.filter(p => p.main && p.kind !== 'moving');
    for (let i = 0; i < mains.length; i++) for (let j = i + 1; j < mains.length; j++) {
      const a = mains[i], b = mains[j];
      if (a.x0 < b.x1 && b.x0 < a.x1 && Math.abs(a.top - b.top) < 1.0) bad.push('overlap ' + a.id + '/' + b.id);
    }
    return bad;
  }

  const API = { PHYS, WORLDS, buildLevel, validateLevel, canReach, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CGQ_Levels = API;
})(typeof window !== 'undefined' ? window : globalThis);
