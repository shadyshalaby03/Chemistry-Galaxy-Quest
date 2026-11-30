/*
 * CHEMISTRY GALAXY QUEST - procedural 3D character models
 * Created by Shady Shalaby  |  © 2026 Shady Shalaby – All Rights Reserved.
 *
 * The six ninjas and Professor Shady are built from real Three.js geometry (toon-shaded, outlined)
 * and animated with idle / walk / run / jump / fall / land / victory poses.
 * Colours and costume details follow the supplied character sheets.
 */
(function (root) {
  'use strict';

  const NINJAS = {
    orange:    { name: 'Orange Ninja',        role: 'Main hero · Boy',       skin: 0xf4c9a0, hair: 0xf6d046, style: 'spiky',  suit: 0xd9631a, armor: 0x2b3a67, trim: 0xb8c2d6, belt: 0x5a3a24, eye: 0x4aa3ff, band: 0x2b3a67 },
    shadow:    { name: 'Shadow Ninja',        role: 'Boy',                   skin: 0xf0c49b, hair: 0x15151c, style: 'messy',  suit: 0x1d3563, armor: 0x8fa3b8, trim: 0x3de0ff, belt: 0x20263a, eye: 0x2a2a30, band: 0x20263a, glow: 0x3de0ff },
    lightning: { name: 'Lightning Ninja',     role: 'Boy',                   skin: 0xf2c59c, hair: 0x7a4a2a, style: 'swept',  suit: 0x1f4fa8, armor: 0x1b3a80, trim: 0xffd21f, belt: 0xffd21f, eye: 0x6b4a2a, band: 0x1b3a80, bolts: true },
    pink:      { name: 'Pink Science Ninja',  role: 'Girl',                  skin: 0xe9b995, hair: 0xe8559a, style: 'spiky',  suit: 0xb02a7a, armor: 0xf4dce8, trim: 0xff7ac8, belt: 0x3a2a38, eye: 0x7a3a2a, band: 0xc9ccd6, potion: true },
    cosmic:    { name: 'Cosmic Ninja',        role: 'Girl',                  skin: 0xe2b08c, hair: 0x4b2b8a, style: 'long',   suit: 0x6b3fb0, armor: 0x35c9bd, trim: 0x2fd0c0, belt: 0x2a2250, eye: 0x4a2a2a, band: 0x2fd0c0, glow: 0xb48cff },
    crystal:   { name: 'Crystal Ninja',       role: 'Girl',                  skin: 0xe2b490, hair: 0x1d3f8f, style: 'pony',   suit: 0x1f4fa8, armor: 0xb8c4d6, trim: 0x8fe8ff, belt: 0x20304a, eye: 0x3a2a2a, band: 0x8fe8ff, ice: true }
  };

  let GRAD = null;
  function gradient(T) {
    if (GRAD) return GRAD;
    const d = new Uint8Array([70, 150, 215, 255]);
    GRAD = new T.DataTexture(d, 4, 1, T.RedFormat); GRAD.minFilter = GRAD.magFilter = T.NearestFilter; GRAD.needsUpdate = true; return GRAD;
  }
  function toon(T, color, emissive, ei) {
    return new T.MeshToonMaterial({ color, gradientMap: gradient(T), emissive: emissive || 0x000000, emissiveIntensity: ei == null ? 1 : ei });
  }
  function glowMat(T, color, op) { return new T.MeshBasicMaterial({ color, transparent: true, opacity: op == null ? 0.9 : op, blending: T.AdditiveBlending, depthWrite: false }); }

  function makeNinja(T, key) {
    const S = NINJAS[key] || NINJAS.orange;
    const OUT = new T.MeshBasicMaterial({ color: 0x0b0b16, side: T.BackSide });
    const M = (geo, mat, outline, k) => { const m = new T.Mesh(geo, mat); m.castShadow = true; if (outline) { const o = new T.Mesh(geo, OUT); o.scale.setScalar(1 + (k || 0.06)); m.add(o); } return m; };
    const mSkin = toon(T, S.skin), mHair = toon(T, S.hair), mSuit = toon(T, S.suit), mArmor = toon(T, S.armor), mTrim = toon(T, S.trim, S.glow || 0x000000, S.glow ? 0.9 : 0),
      mBelt = toon(T, S.belt), mShoe = toon(T, new T.Color(S.suit).multiplyScalar(0.55).getHex()), mBand = toon(T, S.band), mWhite = toon(T, 0xffffff), mEye = toon(T, S.eye), mDark = toon(T, 0x14141c);

    const root = new T.Group(), rig = new T.Group(), body = new T.Group(); root.add(rig); rig.add(body); root.scale.setScalar(0.8);

    // legs
    const mkLeg = (s) => {
      const p = new T.Group(); p.position.set(s * 0.19, 0.74, 0);
      const up = M(new T.CylinderGeometry(0.145, 0.125, 0.56, 12), mSuit, true); up.position.y = -0.28; p.add(up);
      const knee = M(new T.SphereGeometry(0.15, 10, 8), mArmor, false); knee.position.set(0, -0.3, 0.05); knee.scale.set(1, 0.9, 0.8); p.add(knee);
      const shoe = M(new T.BoxGeometry(0.27, 0.19, 0.45), mShoe, true); shoe.position.set(0, -0.64, 0.07); p.add(shoe);
      const sole = M(new T.BoxGeometry(0.28, 0.05, 0.47), mTrim, false); sole.position.set(0, -0.72, 0.07); p.add(sole);
      body.add(p); return p;
    };
    const legL = mkLeg(-1), legR = mkLeg(1);
    // torso
    const torso = new T.Group(); torso.position.y = 0; body.add(torso);
    const chest = M(new T.BoxGeometry(0.66, 0.62, 0.4), mSuit, true); chest.position.y = 1.12; torso.add(chest);
    const plate = M(new T.BoxGeometry(0.7, 0.34, 0.44), mArmor, true); plate.position.set(0, 1.2, 0.01); torso.add(plate);
    const gem = M(new T.SphereGeometry(0.07, 10, 8), mTrim, false); gem.position.set(0, 1.2, 0.235); torso.add(gem);
    const belt = M(new T.BoxGeometry(0.69, 0.11, 0.43), mBelt, true); belt.position.y = 0.87; torso.add(belt);
    const buckle = M(new T.BoxGeometry(0.14, 0.1, 0.05), mTrim, false); buckle.position.set(0, 0.87, 0.23); torso.add(buckle);
    // arms
    const mkArm = (s) => {
      const p = new T.Group(); p.position.set(s * 0.43, 1.37, 0);
      const pad = M(new T.SphereGeometry(0.17, 10, 8), mArmor, true); pad.position.y = 0.03; p.add(pad);
      const up = M(new T.CylinderGeometry(0.115, 0.1, 0.5, 10), mSuit, true); up.position.y = -0.26; p.add(up);
      const brace = M(new T.CylinderGeometry(0.135, 0.125, 0.22, 10), mArmor, true); brace.position.y = -0.4; p.add(brace);
      const hand = M(new T.SphereGeometry(0.125, 10, 8), S.glow ? mTrim : mSkin, true); hand.position.y = -0.58; p.add(hand);
      if (S.glow) { const g = new T.Mesh(new T.SphereGeometry(0.22, 12, 10), glowMat(T, S.glow, 0.45)); g.position.y = -0.58; p.add(g); }
      body.add(p); return p;
    };
    const armL = mkArm(-1), armR = mkArm(1);
    if (S.bolts) [-1, 1].forEach(s => { const c = new T.Mesh(new T.ConeGeometry(0.1, 0.5, 4), toon(T, 0xffd21f, 0xffb800, 0.8)); c.position.set(s * 0.46, 1.72, -0.12); c.rotation.z = -s * 0.55; c.castShadow = true; body.add(c); });
    if (S.ice) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const c = new T.Mesh(new T.ConeGeometry(0.07, 0.34, 5), toon(T, 0x8fe8ff, 0x3ac8ff, 0.8)); c.position.set(s * (0.5 + k * 0.03), 1.6 + k * 0.1, 0); c.rotation.z = -s * (0.5 + k * 0.5); body.add(c); } });
    if (S.potion) { const b = M(new T.SphereGeometry(0.1, 10, 8), toon(T, 0xff7ac8, 0xff3ea8, 0.7), true); b.position.set(-0.3, 0.8, 0.23); body.add(b); const ck = M(new T.CylinderGeometry(0.035, 0.04, 0.07, 8), toon(T, 0xb07a4a), false); ck.position.set(-0.3, 0.92, 0.23); body.add(ck); }
    if (S.glow && key === 'shadow') { const g = M(new T.SphereGeometry(0.1, 10, 8), mTrim, false); g.position.set(0, 1.2, 0.24); torso.add(g); }

    // head
    const head = new T.Group(); head.position.y = 1.86; body.add(head);
    const skull = M(new T.SphereGeometry(0.44, 24, 18), mSkin, true, 0.05); skull.scale.set(1, 0.96, 0.98); head.add(skull);
    [-1, 1].forEach(s => {
      const w = M(new T.SphereGeometry(0.095, 12, 10), mWhite, false); w.position.set(s * 0.165, 0.0, 0.375); w.scale.set(1, 1.25, 0.5); head.add(w);
      const pu = M(new T.SphereGeometry(0.058, 10, 8), mEye, false); pu.position.set(s * 0.165, -0.005, 0.41); pu.scale.set(1, 1.2, 0.5); head.add(pu);
      const pk = new T.Mesh(new T.SphereGeometry(0.02, 6, 6), mWhite); pk.position.set(s * 0.165 + 0.02, 0.025, 0.435); head.add(pk);
      const br = M(new T.BoxGeometry(0.17, 0.03, 0.04), mHair, false); br.position.set(s * 0.165, 0.14, 0.395); br.rotation.z = -s * 0.18; head.add(br);
      const ear = M(new T.SphereGeometry(0.08, 8, 8), mSkin, false); ear.position.set(s * 0.43, -0.02, 0); head.add(ear);
    });
    const mouth = new T.Mesh(new T.TorusGeometry(0.075, 0.014, 6, 14, Math.PI), mDark); mouth.position.set(0, -0.17, 0.41); mouth.rotation.z = Math.PI; head.add(mouth);
    const nose = new T.Mesh(new T.SphereGeometry(0.03, 6, 6), mSkin); nose.position.set(0, -0.07, 0.44); head.add(nose);
    const band = M(new T.CylinderGeometry(0.46, 0.46, 0.13, 24, 1, true), mBand, false); band.material.side = T.DoubleSide; band.position.y = 0.2; head.add(band);
    const bandPlate = M(new T.BoxGeometry(0.3, 0.12, 0.04), toon(T, 0xc8d0e0), true); bandPlate.position.set(0, 0.2, 0.455); head.add(bandPlate);
    const capGeo = new T.SphereGeometry(0.465, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.46);
    const cap = M(capGeo, mHair, true, 0.04); cap.position.y = 0.12; cap.rotation.x = -0.12; head.add(cap);
    const spike = (x, y, z, rx, rz, len, r) => { const c = M(new T.ConeGeometry(r || 0.11, len || 0.34, 6), mHair, true, 0.08); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); head.add(c); return c; };
    if (S.style === 'spiky' || S.style === 'messy') {
      const n = S.style === 'spiky' ? 8 : 9;
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; const rad = 0.3; spike(Math.cos(a) * rad, 0.5 + (k % 2) * 0.04, Math.sin(a) * rad * 0.85 - 0.02, Math.sin(a) * 0.5, -Math.cos(a) * 0.5, 0.36 + (k % 3) * 0.05); }
      spike(0, 0.62, 0.05, 0.1, 0, 0.4, 0.13);
      [-1, 1].forEach(s => spike(s * 0.4, 0.28, 0.05, 0, -s * 0.75, 0.3, 0.09));
    } else if (S.style === 'swept') {
      for (let k = 0; k < 6; k++) spike(-0.28 + k * 0.11, 0.55, 0.12 - Math.abs(k - 2.5) * 0.03, 0.9, -0.15 + k * 0.05, 0.36, 0.1);
      spike(0.0, 0.62, -0.15, -0.3, 0, 0.34, 0.12);
    } else if (S.style === 'long') {
      const back = M(new T.CapsuleGeometry(0.3, 0.95, 6, 12), mHair, true, 0.05); back.position.set(0, -0.45, -0.28); back.scale.set(1.15, 1, 0.55); head.add(back);
      [-1, 1].forEach(s => { const side = M(new T.CapsuleGeometry(0.07, 0.62, 4, 8), mHair, false); side.position.set(s * 0.42, -0.2, 0.08); head.add(side); });
      spike(0, 0.55, 0, 0, 0, 0.18, 0.2);
    } else if (S.style === 'pony') {
      const tie = M(new T.TorusGeometry(0.07, 0.025, 6, 10), mTrim, false); tie.position.set(0, 0.34, -0.42); tie.rotation.x = 0.8; head.add(tie);
      const pony = M(new T.CapsuleGeometry(0.13, 0.62, 6, 10), mHair, true, 0.06); pony.position.set(0, 0.1, -0.68); pony.rotation.x = -0.95; head.add(pony);
      spike(0, 0.55, 0.0, 0, 0, 0.16, 0.18);
    }

    // soft ground shadow blob
    const blob = new T.Mesh(new T.CircleGeometry(0.5, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; blob.scale.set(1, 0.7, 1); root.add(blob);

    // ---- pose engine ----
    const cur = { lL: 0, lR: 0, aLx: 0, aRx: 0, aLz: 0.12, aRz: -0.12, bob: 0, lean: 0, sx: 1, sy: 1, hy: 0, hx: 0 };
    const A = { phase: 0, yaw: 0.5, landT: 0 };
    function update(state, dt, c) {
      // c: { dir (+1/-1), speed (0..1) }
      A.phase += dt * (state === 'walk' ? 8 + c.speed * 4 : state === 'run' ? 13 : 0);
      const t = c.time, T0 = {};
      let lL = 0, lR = 0, aLx = 0, aRx = 0, aLz = 0.12, aRz = -0.12, bob = 0, lean = 0, sx = 1, sy = 1, hx = 0;
      if (state === 'idle') { bob = Math.sin(t * 2.2) * 0.02; aLz = 0.14 + Math.sin(t * 2.2) * 0.03; aRz = -aLz; sy = 1 + Math.sin(t * 2.2) * 0.012; hx = Math.sin(t * 1.1) * 0.05; }
      else if (state === 'walk' || state === 'run') {
        const amp = state === 'run' ? 1.0 : 0.65, s = Math.sin(A.phase);
        lL = s * amp; lR = -s * amp; aLx = -s * amp * 1.1; aRx = s * amp * 1.1; bob = Math.abs(Math.cos(A.phase)) * (state === 'run' ? 0.1 : 0.05);
        lean = state === 'run' ? 0.22 : 0.08; aLz = 0.1; aRz = -0.1; if (state === 'run') { aLx -= 0.3; aRx -= 0.3; }
      } else if (state === 'jump') { lL = -0.9; lR = 0.35; aLx = -2.6; aRx = -0.6; aLz = 0.35; aRz = -0.25; lean = 0.1; sy = 1.08; sx = 0.94; }
      else if (state === 'double') { lL = -1.2; lR = -1.0; aLx = -2.8; aRx = -2.8; aLz = 0.5; aRz = -0.5; lean = 0.3; sy = 0.95; sx = 1.04; }
      else if (state === 'fall') { lL = 0.35; lR = -0.25; aLx = -0.3; aRx = -0.3; aLz = 1.25; aRz = -1.25; sy = 1.05; sx = 0.97; }
      else if (state === 'land') { lL = -0.6; lR = -0.6; aLx = -0.5; aRx = -0.5; aLz = 0.7; aRz = -0.7; sy = 0.82; sx = 1.12; bob = -0.12; lean = 0.2; }
      else if (state === 'victory') { aRx = -3.0 + Math.sin(t * 9) * 0.35; aRz = -0.2; aLz = 0.5; bob = Math.abs(Math.sin(t * 5)) * 0.18; hx = Math.sin(t * 5) * 0.1; }
      const k = Math.min(1, dt * (state === 'land' ? 30 : 16));
      for (const [key, v] of [['lL', lL], ['lR', lR], ['aLx', aLx], ['aRx', aRx], ['aLz', aLz], ['aRz', aRz], ['bob', bob], ['lean', lean], ['sx', sx], ['sy', sy], ['hx', hx]]) cur[key] += (v - cur[key]) * k;
      legL.rotation.x = cur.lL; legR.rotation.x = cur.lR; armL.rotation.x = cur.aLx; armR.rotation.x = cur.aRx; armL.rotation.z = cur.aLz; armR.rotation.z = cur.aRz;
      body.position.y = cur.bob; body.rotation.x = cur.lean; head.rotation.x = cur.hx - cur.lean * 0.5; rig.scale.set(cur.sx, cur.sy, cur.sx);
      // facing: three-quarter view when standing, closer to profile when moving
      const target = c.dir * (state === 'idle' || state === 'victory' ? 0.6 : 1.2); A.yaw += (target - A.yaw) * Math.min(1, dt * 12); rig.rotation.y = A.yaw;
      blob.visible = c.grounded;
    }
    return { root, rig, update, spec: S, key };
  }

  // ---------------- Professor Shady, the Science Wizard ----------------
  function labelTexture(T, text, color) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 10, 64, 64, 62); grd.addColorStop(0, 'rgba(255,255,255,0.25)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    g.lineWidth = 6; g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 14; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 46px Orbitron, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function makeShady(T, faceTexture) {
    const OUT = new T.MeshBasicMaterial({ color: 0x0b0b16, side: T.BackSide });
    const M = (geo, mat, outline, k) => { const m = new T.Mesh(geo, mat); m.castShadow = true; if (outline) { const o = new T.Mesh(geo, OUT); o.scale.setScalar(1 + (k || 0.05)); m.add(o); } return m; };
    const mCoat = toon(T, 0xf4f7ff), mCoat2 = toon(T, 0xcdd8f0), mSkin = toon(T, 0xe5b48f), mHair = toon(T, 0x3a2a22), mBeard = toon(T, 0x3a2a22), mGlass = toon(T, 0x1a1a24), mTrim = toon(T, 0x45d8ff, 0x1fb8ff, 0.9);
    const root = new T.Group(), rig = new T.Group(); root.add(rig);
    const coat = M(new T.CylinderGeometry(0.46, 0.82, 1.65, 24), mCoat, true); coat.position.y = 0.95; rig.add(coat);
    const hem = M(new T.TorusGeometry(0.79, 0.04, 8, 32), mTrim, false); hem.rotation.x = Math.PI / 2; hem.position.y = 0.15; rig.add(hem);
    const collar = M(new T.TorusGeometry(0.42, 0.07, 8, 24), mTrim, false); collar.rotation.x = Math.PI / 2; collar.position.y = 1.76; rig.add(collar);
    const lapL = M(new T.BoxGeometry(0.2, 1.0, 0.05), mCoat2, true); lapL.position.set(-0.12, 1.25, 0.43); lapL.rotation.z = -0.12; rig.add(lapL);
    const lapR = M(new T.BoxGeometry(0.2, 1.0, 0.05), mCoat2, true); lapR.position.set(0.12, 1.25, 0.43); lapR.rotation.z = 0.12; rig.add(lapR);
    const emblem = new T.Mesh(new T.RingGeometry(0.09, 0.13, 20), new T.MeshBasicMaterial({ color: 0x45d8ff, side: T.DoubleSide })); emblem.position.set(0, 1.45, 0.47); rig.add(emblem);
    // head
    const head = new T.Group(); head.position.y = 2.2; rig.add(head);
    const skull = M(new T.SphereGeometry(0.5, 24, 18), mSkin, true); head.add(skull);
    const hair = M(new T.SphereGeometry(0.53, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.43), mHair, true, 0.04); hair.position.y = 0.1; hair.rotation.x = -0.18; head.add(hair);
    const beard = M(new T.SphereGeometry(0.46, 20, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mBeard, true, 0.04); beard.position.set(0, -0.02, 0.06); beard.scale.set(1.0, 1.05, 1.02); head.add(beard);
    const stache = M(new T.TorusGeometry(0.15, 0.05, 6, 14, Math.PI), mBeard, false); stache.position.set(0, -0.12, 0.45); stache.rotation.z = Math.PI; head.add(stache);
    [-1, 1].forEach(s => {
      const eye = M(new T.SphereGeometry(0.07, 10, 8), toon(T, 0xffffff), false); eye.position.set(s * 0.18, 0.07, 0.42); eye.scale.set(1, 1.1, 0.5); head.add(eye);
      const pup = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), mGlass); pup.position.set(s * 0.18, 0.07, 0.455); head.add(pup);
      const lens = new T.Mesh(new T.TorusGeometry(0.16, 0.022, 8, 24), mGlass); lens.position.set(s * 0.19, 0.07, 0.45); head.add(lens);
      const glass = new T.Mesh(new T.CircleGeometry(0.155, 20), new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.18 })); glass.position.set(s * 0.19, 0.07, 0.452); head.add(glass);
      const brow = M(new T.BoxGeometry(0.2, 0.04, 0.05), mHair, false); brow.position.set(s * 0.19, 0.27, 0.44); brow.rotation.z = -s * 0.25; head.add(brow);
      const ear = M(new T.SphereGeometry(0.09, 8, 8), mSkin, false); ear.position.set(s * 0.5, 0, 0); head.add(ear);
    });
    const bridge = new T.Mesh(new T.BoxGeometry(0.08, 0.02, 0.02), mGlass); bridge.position.set(0, 0.09, 0.465); head.add(bridge);
    const nose = new T.Mesh(new T.SphereGeometry(0.06, 8, 8), mSkin); nose.position.set(0, -0.03, 0.5); head.add(nose);
    let facePlane = null;
    if (faceTexture) { facePlane = new T.Mesh(new T.PlaneGeometry(1.25, 1.25), new T.MeshBasicMaterial({ map: faceTexture, transparent: true, depthWrite: false })); facePlane.position.set(0, 0.02, 0.56); head.add(facePlane); }
    // arms
    const armL = new T.Group(); armL.position.set(-0.55, 1.7, 0); rig.add(armL);
    const sleeveL = M(new T.CylinderGeometry(0.14, 0.17, 0.85, 10), mCoat, true); sleeveL.position.y = -0.42; armL.add(sleeveL);
    const handL = M(new T.SphereGeometry(0.14, 10, 8), mSkin, true); handL.position.y = -0.9; armL.add(handL);
    const armR = new T.Group(); armR.position.set(0.55, 1.7, 0); rig.add(armR);
    const sleeveR = M(new T.CylinderGeometry(0.14, 0.17, 0.85, 10), mCoat, true); sleeveR.position.y = -0.42; armR.add(sleeveR);
    const handR = M(new T.SphereGeometry(0.14, 10, 8), mSkin, true); handR.position.y = -0.9; armR.add(handR);
    // staff + glowing orb
    const staff = new T.Group(); staff.position.set(0.0, -0.9, 0.1); armR.add(staff);
    const pole = M(new T.CylinderGeometry(0.045, 0.05, 2.7, 8), toon(T, 0x6a4a2a), true); pole.position.y = 0.6; staff.add(pole);
    const ring = new T.Mesh(new T.TorusGeometry(0.2, 0.035, 8, 20), mTrim); ring.position.y = 2.0; ring.rotation.x = Math.PI / 2; staff.add(ring);
    const orb = new T.Mesh(new T.SphereGeometry(0.17, 16, 12), new T.MeshBasicMaterial({ color: 0x7fe6ff })); orb.position.y = 2.0; staff.add(orb);
    const orbGlow = new T.Mesh(new T.SphereGeometry(0.4, 16, 12), glowMat(T, 0x45d8ff, 0.35)); orbGlow.position.y = 2.0; staff.add(orbGlow);
    // floating chemical symbols
    const labels = ['H', 'O', 'Na', 'Cl', 'Fe', 'pH', 'C', 'Au'], cols = ['#45d8ff', '#7dff8a', '#ffd34d', '#ff7ac8', '#b48cff', '#ff9a4d', '#45ffd0', '#ffd34d'];
    const symbols = labels.map((l, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: labelTexture(T, l, cols[i]), transparent: true, depthWrite: false })); s.scale.set(0.8, 0.8, 1); rig.add(s); return s; });

    function update(t, o) {
      o = o || {};
      const hover = Math.sin(t * 1.6) * 0.12 + (o.rise || 0);
      rig.position.y = 0.9 + hover; rig.rotation.y = -1.05 + (o.spin || 0);
      let armRx = -0.2 + Math.sin(t * 1.3) * 0.05, armLx = 0.15, hs = 1;
      if (o.attack) { armRx = -2.6 + Math.sin(t * 20) * 0.1; armLx = -1.6; hs = 1 + Math.sin(t * 24) * 0.06; orbGlow.scale.setScalar(1.7 + Math.sin(t * 30) * 0.3); }
      else if (o.hurt) { armRx = 0.6; armLx = 0.6; head.rotation.x = -0.25; hs = 0.94; orbGlow.scale.setScalar(0.5); }
      else { head.rotation.x = Math.sin(t * 1.1) * 0.04; orbGlow.scale.setScalar(1 + Math.sin(t * 4) * 0.12); }
      armR.rotation.x += (armRx - armR.rotation.x) * 0.18; armL.rotation.x += (armLx - armL.rotation.x) * 0.18; armR.rotation.z = -0.15; armL.rotation.z = 0.15;
      rig.scale.setScalar(hs * (o.scale == null ? 1 : o.scale));
      symbols.forEach((s, i) => { const a = t * 0.9 + i * Math.PI * 2 / symbols.length, r = 1.55 + (o.attack ? 0.4 : 0); s.position.set(Math.cos(a) * r, 1.8 + Math.sin(t * 1.7 + i) * 0.35, Math.sin(a) * r * 0.6); s.material.opacity = o.fade == null ? 1 : o.fade; });
      return orb;
    }
    root.traverse(o => { if (o.material && o.material.transparent === false && o.material.opacity != null) o.material.userData = {}; });
    return { root, rig, update, head, orb, staff, symbols, hasFace: !!faceTexture };
  }

  root.CGQ_Models = { NINJAS, makeNinja, makeShady, toon, glowMat };
})(window);
