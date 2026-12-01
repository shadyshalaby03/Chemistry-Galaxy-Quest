/*
 * CHEMISTRY GALAXY QUEST – main game
 * A 3D Ninja Space Adventure · Stage 7 & 8 Chemistry
 * Created by Shady Shalaby  |  © 2026 Shady Shalaby – All Rights Reserved.
 *
 * Real Three.js 3D: geometry, lights, shadows, perspective camera, custom collision physics, particles.
 * Your supplied artwork is used for the world backdrops, the character-selection sprites,
 * and the collectibles / hazards / props that live inside the 3D world.
 */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const LV = window.CGQ_Levels, MODELS = window.CGQ_Models, AUD = window.CGQ_Audio, ASSETS = window.ASSETS || { bg: {}, obj: {}, char: {} }, PH = LV.PHYS;
  const SAVE_KEY = 'cgq_save_v2', SEEN_KEY = 'cgq_seen_v1';
  const POOL = window.QUESTION_POOL || [];
  const QUESTIONS = [];        // the 30 questions of the CURRENT adventure (5 per world), drawn from POOL by pickPlan()
  const QS = Object.assign({ secondsPerQuestion: 45, shuffleOptions: true }, window.QUIZ_SETTINGS || {});
  const CHAR_KEYS = Object.keys(MODELS.NINJAS);
  const TYPE_LABEL = { mcq: 'Multiple choice', tf: 'True or false', story: 'Story problem' };
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const FLOOR = [null, 0xff5a1a, 0x35f0d0, 0xff5a1a, 0xff4a10, 0x3ad8ff];
  const MOSS = [0x3f8f5a, 0x5b8a3a, 0x2fa88a, 0x4a6a8a, 0x3a2a2a, 0x2a6a7a];
  const SPR = { star: ['star', 1.15], crystal: ['crystal_blue', 1.25], coin: ['coin_atom', 0.95], heart: ['heart', 1.25], mystery: ['mystery', 1.35] };
  const WORLD_COUNT = LV.WORLDS.length;
  let T = null;                                              // THREE namespace (loaded from CDN)

  // ------------------------------------------------------------------ state & saving
  let S = null, mode = 'loading', curWorld = 0, practice = false;
  // ---- question selection: 5 fresh questions per world every adventure, never repeating until a world's pool is used up
  const rnd = n => Math.floor(Math.random() * n);
  const shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function loadSeen() { try { const a = JSON.parse(localStorage.getItem(SEEN_KEY)); if (Array.isArray(a)) return new Set(a); } catch (e) { } return new Set(); }
  function saveSeen(set) { try { localStorage.setItem(SEEN_KEY, JSON.stringify([...set])); } catch (e) { } }
  function drawWorld(w, seen) {
    const pool = POOL.filter(q => q.world === w); let chosen = [], fresh = pool.filter(q => !seen.has(q.key));
    if (fresh.length < 5) { chosen = fresh.slice(); pool.forEach(q => seen.delete(q.key)); fresh = pool.filter(q => chosen.indexOf(q) < 0); }   // use up the leftovers, then start the pool again
    // the 5th (wildcard) slot goes to whichever type has spare questions, so later adventures still get a full mix
    const need = { mcq: 2, tf: 1, story: 1 }, left = Math.ceil(fresh.length / 5), spare = [];
    ['mcq', 'tf', 'story'].forEach(t => { const n = fresh.filter(q => q.type === t).length - left * need[t]; for (let i = 0; i < n; i++) spare.push(t); });
    let slots = shuffled(['mcq', 'mcq', 'tf', 'story', spare.length ? spare[rnd(spare.length)] : ['mcq', 'tf', 'story'][rnd(3)]]);                                                      // every world: multiple choice + true/false + story
    chosen.forEach(q => { const k = slots.indexOf(q.type); if (k >= 0) slots.splice(k, 1); });
    while (chosen.length < 5) {
      const t = slots.length ? slots.shift() : null, left = fresh.filter(q => chosen.indexOf(q) < 0);
      const cand = (t && left.filter(q => q.type === t).length) ? left.filter(q => q.type === t) : left;
      if (!cand.length) break; chosen.push(cand[rnd(cand.length)]);
    }
    chosen.forEach(q => seen.add(q.key)); return shuffled(chosen).map(q => q.key);
  }
  function pickPlan() { const seen = loadSeen(), plan = []; for (let w = 1; w <= WORLD_COUNT; w++) plan.push(...drawWorld(w, seen)); saveSeen(seen); return plan; }
  function buildQuestions(plan) {           // fill QUESTIONS (ids 1-30 in play order) from the plan of pool keys
    QUESTIONS.length = 0;
    plan.forEach((key, i) => { const q = POOL.find(x => x.key === key); if (q) QUESTIONS.push(Object.assign({}, q, { id: i + 1, poolKey: key })); });
  }
  const planOK = p => Array.isArray(p) && p.length === WORLD_COUNT * 5 && p.every((k, i) => { const q = POOL.find(x => x.key === k); return q && q.world === Math.floor(i / 5) + 1; });
  const freshState = (name, charKey) => { const plan = pickPlan(); buildQuestions(plan); return { plan: plan, v: 2, name: name || 'Chemistry Ninja', charKey: charKey || 'orange', worldIdx: 0, completed: Array(WORLD_COUNT).fill(false), answers: {}, bonus: 0, stars: 0, crystals: 0, coins: 0, energy: 5, totalTime: 0, collected: {} }; };
  function save() { if (!S) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 2 && planOK(s.plan) && MODELS.NINJAS[s.charKey] && Array.isArray(s.completed)) return s; } catch (e) { } return null; }
  function stats() { let c = 0, i = 0; for (const id in S.answers) S.answers[id].correct ? c++ : i++; return { correct: c, incorrect: i, answered: c + i, points: c * 10 + S.bonus }; }
  const fmtTime = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ------------------------------------------------------------------ three.js globals
  let renderer, scene, camera, clock, bgMesh, bgTex = null, hemi, sun, playerLight, levelGroup = null, L = null, W = null;
  const TEX = { bg: {}, obj: {}, glow: null, char: {}, boss: {}, alien: {} }, ASPECT = {};
  const POSES = ['idle', 'walk', 'run', 'jump', 'land', 'victory'];
  let charStyle = 'art'; try { charStyle = localStorage.getItem('cgq_style') === 'model' ? 'model' : 'art'; } catch (e) { }
  let ninja = null, shady = null, shadyTex = null;
  const P = { x: 0, y: 0, vx: 0, vy: 0, face: 1, grounded: true, ground: null, jumpsUsed: 0, coyote: 0, coyoteOK: false, jumpBuf: 0, invul: 0, landT: 0, resp: { x: 0, y: 0, plat: null }, hurtT: 0, shieldT: 0 };
  const inp = { left: false, right: false, jump: false };
  let tw = 0, camShake = 0, camX = 0, camY = 3, camZ = 16, bossActive = false, bossAnim = null, bossHurt = 0, bossAttackT = 0, bossDefeated = false, portalOn = false, hudTimer = 0, saveTimer = 0, ambTimer = 0;
  const bossGoal = { x: 0 };

  async function loadThree() {
    const urls = ['./lib/three.module.js', 'https://unpkg.com/three@0.160.0/build/three.module.js', 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'];
    for (const u of urls) { try { return await import(u); } catch (e) { console.warn('three.js failed from', u, e); } }
    throw new Error('three.js could not be loaded');
  }
  function setLoad(p, txt) { $('#loadfill').style.width = p + '%'; if (txt) $('#loadtext').textContent = txt; }
  function fatal(msg) { $('#webgl-error-text').textContent = msg; $('#webgl-error').classList.remove('hidden'); }

  function loadTex(uri, srgb) {
    return new Promise((res, rej) => { new T.TextureLoader().load(uri, t => { if (srgb !== false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, rej); });
  }
  function makeGlowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function ringTexture(c1, c2) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.clearRect(0, 0, 512, 512); g.translate(256, 256);
    const css = n => '#' + new T.Color(n).getHexString();
    [[240, 5, c1], [212, 3, c2], [170, 8, c1], [120, 4, c2], [70, 6, c1], [25, 10, c2]].forEach(([r, w, col]) => { g.strokeStyle = css(col); g.lineWidth = w; g.shadowColor = css(col); g.shadowBlur = 16; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
    g.lineWidth = 3; g.shadowBlur = 10; for (let k = 0; k < 12; k++) { g.strokeStyle = css(c2); g.beginPath(); g.moveTo(Math.cos(k * Math.PI / 6) * 70, Math.sin(k * Math.PI / 6) * 70); g.lineTo(Math.cos(k * Math.PI / 6) * 212, Math.sin(k * Math.PI / 6) * 212); g.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function lavaTexture(hex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'), col = '#' + new T.Color(hex).getHexString();
    g.fillStyle = '#120608'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) { g.fillStyle = col; g.globalAlpha = 0.25 + Math.random() * 0.6; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 8 + Math.random() * 40, 3 + Math.random() * 12, Math.random() * 3, 0, 7); g.fill(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(30, 8); t.colorSpace = T.SRGBColorSpace; return t;
  }

  // ------------------------------------------------------------------ boot
  async function boot() {
    document.body.classList.toggle('touch', ('ontouchstart' in window) || navigator.maxTouchPoints > 0);
    setLoad(6, 'Loading the 3D engine…');
    try { T = await loadThree(); } catch (e) { fatal('The 3D engine (Three.js) could not be downloaded. Please check your internet connection and reload the page. (Three.js is loaded from a public CDN.)'); return; }
    setLoad(25, 'Building the galaxy…');
    try {
      renderer = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
    } catch (e) { fatal('Your browser could not start WebGL. Please use an up-to-date Chrome, Edge, Firefox or Safari with hardware acceleration turned on.'); return; }
    const touch = document.body.classList.contains('touch');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 1.75));
    renderer.shadowMap.enabled = !touch; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); camera = new T.PerspectiveCamera(50, 1, 0.1, 500); scene.add(camera); clock = new T.Clock();
    hemi = new T.HemisphereLight(0xbfd6ff, 0x2a1a40, 1.1); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 1.5); sun.castShadow = !touch; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.0006;
    scene.add(sun); scene.add(sun.target);
    playerLight = new T.PointLight(0xffffff, 18, 14, 1.6); scene.add(playerLight);
    TEX.glow = makeGlowTexture();
    // background plane glued to the camera
    bgMesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ depthTest: false, depthWrite: false, fog: false, toneMapped: false })); bgMesh.renderOrder = -1000; bgMesh.position.z = -240; bgMesh.frustumCulled = false; camera.add(bgMesh);
    initParticles();
    // textures from the supplied artwork
    const bgKeys = Object.keys(ASSETS.bg), objKeys = Object.keys(ASSETS.obj); let done = 0; const total = bgKeys.length + objKeys.length;
    const tick = () => setLoad(30 + Math.round(60 * (++done) / total), 'Loading artwork… ' + done + '/' + total);
    await Promise.all([
      ...bgKeys.map(k => loadTex(ASSETS.bg[k]).then(t => { TEX.bg[k] = t; tick(); })),
      ...objKeys.map(k => loadTex(ASSETS.obj[k]).then(t => { TEX.obj[k] = t; ASPECT[k] = t.image.width / t.image.height; tick(); }))
    ]);
    // realistic character poses (from the supplied character sheets) and the Professor Shady boss art
    await Promise.all([
      ...CHAR_KEYS.flatMap(k => POSES.filter(p => ASSETS.char[k] && ASSETS.char[k][p]).map(p => loadTex(ASSETS.char[k][p]).then(t => { (TEX.char[k] = TEX.char[k] || {})[p] = t; }).catch(() => { }))),
      ...['purple', 'gold', 'lava'].filter(n => ASSETS.boss && ASSETS.boss[n]).map(n => loadTex(ASSETS.boss[n]).then(t => { TEX.boss[n] = t; }).catch(() => { }))
    ]);
    if (window.ALIEN_ASSETS) await Promise.all(Object.keys(ALIEN_ASSETS).flatMap(k => Object.keys(ALIEN_ASSETS[k]).map(v => loadTex(ALIEN_ASSETS[k][v]).then(t => { (TEX.alien[k] = TEX.alien[k] || {})[v] = t; }).catch(() => { }))));
    if (ASSETS.boss && ASSETS.boss.icon) { const bb = $('#bossbar span'); if (bb) bb.innerHTML = bossIconHTML() + ' PROFESSOR SHADY'; }
    if (ASSETS.shadyFace) { try { shadyTex = await loadTex(ASSETS.shadyFace); } catch (e) { } }
    setLoad(94, 'Creating the ninjas…');
    resize(); window.addEventListener('resize', resize);
    bindUI(); setLoad(100, 'Ready!');
    const sv = loadSave(); S = null;
    buildWorld(0, true);
    setTimeout(() => { showScreen('menu'); }, 350);
    clock.start(); renderer.setAnimationLoop(frame);
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const dist = 240, vh = 2 * dist * Math.tan(camera.fov * Math.PI / 360); bgMesh.scale.set(vh * camera.aspect, vh, 1); bgMesh.userData.aspect = camera.aspect;
    if (partMat) partMat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
    applyBackgroundCrop(0);
  }
  /** show a screen-shaped window of the painting; "u" slides it sideways for parallax */
  function applyBackgroundCrop(u) {
    if (!bgTex) return; const imgA = bgTex.image.width / bgTex.image.height, scrA = camera.aspect;
    let rh = 0.88, rw = rh * scrA / imgA; if (rw > 1) { rw = 1; rh = imgA / scrA; }
    bgTex.repeat.set(rw, rh); bgTex.offset.set((1 - rw) * clamp(u, 0, 1), (1 - rh) * 0.35);
  }
  function setBackground(key) { bgTex = TEX.bg[key]; bgTex.wrapS = bgTex.wrapT = T.ClampToEdgeWrapping; bgMesh.material.map = bgTex; bgMesh.material.needsUpdate = true; applyBackgroundCrop(0); }

  // ------------------------------------------------------------------ particles (custom shader, additive)
  let partMat, partGeo, partPoints; const NP = 900, PV = [];
  function initParticles() {
    partGeo = new T.BufferGeometry(); const pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), siz = new Float32Array(NP), alp = new Float32Array(NP);
    partGeo.setAttribute('position', new T.BufferAttribute(pos, 3)); partGeo.setAttribute('aColor', new T.BufferAttribute(col, 3)); partGeo.setAttribute('aSize', new T.BufferAttribute(siz, 1)); partGeo.setAttribute('aAlpha', new T.BufferAttribute(alp, 1));
    partMat = new T.ShaderMaterial({
      uniforms: { uScale: { value: 700 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute float aSize; attribute float aAlpha; attribute vec3 aColor; uniform float uScale; varying float vA; varying vec3 vC; void main(){ vA=aAlpha; vC=aColor; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=aSize*uScale/max(-mv.z,0.1); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float r=length(gl_PointCoord-0.5); if(r>0.5) discard; gl_FragColor=vec4(vC, smoothstep(0.5,0.0,r)*vA); }'
    });
    partPoints = new T.Points(partGeo, partMat); partPoints.frustumCulled = false; partPoints.renderOrder = 10; scene.add(partPoints);
    for (let i = 0; i < NP; i++) PV.push({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, g: 0, s: 0.2 });
  }
  let pIdx = 0;
  function burst(x, y, z, n, o) {
    o = o || {}; const c = new T.Color(o.color == null ? 0xffffff : o.color), col = partGeo.attributes.aColor.array, pos = partGeo.attributes.position.array;
    for (let k = 0; k < n; k++) {
      const i = pIdx++ % NP, p = PV[i], a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI, sp = (o.speed || 4) * (0.35 + Math.random() * 0.8);
      p.vx = Math.cos(a) * Math.cos(b) * sp; p.vy = Math.sin(b) * sp + (o.up || 0); p.vz = Math.sin(a) * Math.cos(b) * sp * 0.5; p.g = o.grav == null ? 3 : o.grav; p.max = p.life = (o.life || 0.9) * (0.6 + Math.random() * 0.6); p.s = (o.size || 0.28) * (0.6 + Math.random() * 0.8);
      pos[i * 3] = x + (Math.random() - 0.5) * (o.spread || 0.2); pos[i * 3 + 1] = y + (Math.random() - 0.5) * (o.spread || 0.2); pos[i * 3 + 2] = z;
      const j = 0.85 + Math.random() * 0.3; col[i * 3] = Math.min(1, c.r * j); col[i * 3 + 1] = Math.min(1, c.g * j); col[i * 3 + 2] = Math.min(1, c.b * j);
    }
  }
  function updateParticles(dt) {
    const pos = partGeo.attributes.position.array, siz = partGeo.attributes.aSize.array, alp = partGeo.attributes.aAlpha.array;
    for (let i = 0; i < NP; i++) {
      const p = PV[i]; if (p.life <= 0) { if (siz[i] !== 0) { siz[i] = 0; alp[i] = 0; } continue; }
      p.life -= dt; p.vy -= p.g * dt; pos[i * 3] += p.vx * dt; pos[i * 3 + 1] += p.vy * dt; pos[i * 3 + 2] += p.vz * dt;
      const k = Math.max(p.life / p.max, 0); siz[i] = p.s * (0.4 + 0.6 * k); alp[i] = Math.min(1, k * 1.6);
    }
    partGeo.attributes.position.needsUpdate = partGeo.attributes.aSize.needsUpdate = partGeo.attributes.aAlpha.needsUpdate = partGeo.attributes.aColor.needsUpdate = true;
  }

  // ------------------------------------------------------------------ sprite helpers
  function makeSprite(name, h, o) {
    o = o || {}; const tex = TEX.obj[name], asp = ASPECT[name] || 1;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: o.color == null ? 0xffffff : o.color, opacity: o.opacity == null ? 1 : o.opacity }));
    s.scale.set(h * asp, h, 1); s.center.set(0.5, o.bottom ? 0 : 0.5); s.userData = { h, asp }; return s;
  }
  function glowSprite(color, size, op) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: TEX.glow, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: op == null ? 0.7 : op })); s.scale.set(size, size, 1); return s;
  }

  // ------------------------------------------------------------------ world construction
  const DEP = 4.4;
  function disposeGroup(g) {
    g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
    scene.remove(g);
  }
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  function makePlatformMesh(p, idx) {
    const g = new T.Group(), th = p.thick, stoneC = new T.Color(W.stone), h = hash(p.id) % 100 / 100;
    const mStone = new T.MeshStandardMaterial({ color: stoneC.clone().multiplyScalar(0.9 + h * 0.3), roughness: 0.9, flatShading: true });
    const mDark = new T.MeshStandardMaterial({ color: stoneC.clone().multiplyScalar(0.55), roughness: 0.95, flatShading: true });
    const mGlow = new T.MeshBasicMaterial({ color: W.glow });
    const mAcc = new T.MeshBasicMaterial({ color: W.accent });
    const add = (m, x, y, z, cast) => { m.position.set(x, y, z); if (cast !== false) { m.castShadow = true; m.receiveShadow = true; } g.add(m); return m; };
    const hanging = (rad, len) => { const c = new T.Mesh(new T.ConeGeometry(rad, len, 6 + (hash(p.id) % 3)), mDark); c.rotation.x = Math.PI; c.scale.z = 0.8; return add(c, 0, -th - len / 2 + 0.1, 0); };
    const crystals = (n, x0, x1, z, col, hh) => { for (let k = 0; k < n; k++) { const c = new T.Mesh(new T.ConeGeometry(0.16 + Math.random() * 0.12, (hh || 0.9) * (0.6 + Math.random() * 0.8), 5), new T.MeshBasicMaterial({ color: col })); c.position.set(x0 + (x1 - x0) * (k + 0.5) / n + (Math.random() - 0.5) * 0.3, (hh || 0.9) * 0.4, z + (Math.random() - 0.5) * 0.5); c.rotation.z = (Math.random() - 0.5) * 0.5; g.add(c); } };
    switch (p.kind) {
      case 'island': case 'unstable': {
        const unst = p.kind === 'unstable';
        add(new T.Mesh(new T.BoxGeometry(p.w, th, DEP), unst ? new T.MeshStandardMaterial({ color: 0x5a4a44, roughness: 1, flatShading: true }) : mStone), 0, -th / 2, 0);
        add(new T.Mesh(new T.BoxGeometry(p.w + 0.08, 0.12, DEP + 0.08), new T.MeshStandardMaterial({ color: unst ? 0x7a3a22 : MOSS[idx], roughness: 1, emissive: unst ? 0xff5a1a : 0x000000, emissiveIntensity: unst ? 0.5 : 0 })), 0, 0.01, 0);
        add(new T.Mesh(new T.BoxGeometry(p.w, 0.07, 0.07), unst ? new T.MeshBasicMaterial({ color: 0xff7a2a }) : mGlow), 0, -0.12, DEP / 2 + 0.04, false);
        hanging(Math.min(p.w * 0.46, 3.4), 1.5 + p.w * 0.28);
        if (!unst && p.w > 4.4) crystals(2 + (hash(p.id) % 2), p.x0 - p.cx + 0.5, p.x1 - p.cx - 0.5, -DEP / 2 + 0.35, W.accent, 0.9);
        break;
      }
      case 'stone': {
        add(new T.Mesh(new T.BoxGeometry(p.w, th, DEP), mStone), 0, -th / 2, 0);
        add(new T.Mesh(new T.BoxGeometry(p.w + 0.08, 0.1, DEP + 0.08), new T.MeshStandardMaterial({ color: stoneC.clone().multiplyScalar(1.5), roughness: 0.6, metalness: 0.2 })), 0, 0.01, 0);
        [-1, 1].forEach(s => add(new T.Mesh(new T.BoxGeometry(p.w - 0.3, 0.06, 0.06), mGlow), 0, 0.07, s * (DEP / 2 - 0.15), false));
        add(new T.Mesh(new T.BoxGeometry(p.w, 0.06, 0.06), mGlow), 0, -0.14, DEP / 2 + 0.04, false);
        if (p.w > 2.6) hanging(Math.min(p.w * 0.42, 3.0), 1.1 + p.w * 0.22);
        break;
      }
      case 'bridge': {
        const dd = DEP * 0.55, mMetal = new T.MeshStandardMaterial({ color: 0x4d5573, roughness: 0.45, metalness: 0.6 });
        add(new T.Mesh(new T.BoxGeometry(p.w, th, dd), mMetal), 0, -th / 2, 0);
        [-1, 1].forEach(s => { add(new T.Mesh(new T.BoxGeometry(p.w, 0.06, 0.07), mGlow), 0, 0.0, s * dd / 2, false); for (let x = -p.w / 2 + 0.4; x <= p.w / 2 - 0.3; x += 3.2) { const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.75, 6), mMetal); add(post, x, 0.38, s * dd / 2); add(new T.Mesh(new T.SphereGeometry(0.09, 8, 6), mGlow), x, 0.78, s * dd / 2, false); } });
        add(new T.Mesh(new T.BoxGeometry(p.w * 0.92, 0.14, 0.5), mMetal), 0, -th - 0.25, 0);
        for (let x = -p.w / 2 + 1.5; x < p.w / 2 - 0.5; x += 5) add(new T.Mesh(new T.BoxGeometry(0.22, 2.2 + (hash(p.id + x) % 5) * 0.4, 0.22), mMetal), x, -th - 1.3, 0);
        break;
      }
      case 'vanish': case 'crystal': {
        const m = new T.Mesh(new T.CylinderGeometry(p.w / 2, p.w / 2 * 0.9, th, 6), new T.MeshStandardMaterial({ color: 0x8fe8ff, emissive: 0x2ab8ff, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88, flatShading: true }));
        m.scale.z = 1.35; add(m, 0, -th / 2, 0);
        const c = new T.Mesh(new T.ConeGeometry(p.w * 0.4, 1.3, 6), new T.MeshStandardMaterial({ color: 0x6fd8ff, emissive: 0x1a90e8, emissiveIntensity: 0.6, flatShading: true, transparent: true, opacity: 0.85 })); c.rotation.x = Math.PI; add(c, 0, -th - 0.55, 0);
        add(new T.Mesh(new T.TorusGeometry(p.w * 0.42, 0.04, 6, 6), mGlow), 0, 0.03, 0, false).rotation.x = Math.PI / 2;
        break;
      }
      case 'moving': {
        const m = new T.Mesh(new T.CylinderGeometry(p.w / 2, p.w / 2 * 0.92, th, 6), new T.MeshStandardMaterial({ color: 0x3a3f55, roughness: 0.4, metalness: 0.7 })); m.scale.z = 1.35; add(m, 0, -th / 2, 0);
        const r = new T.Mesh(new T.TorusGeometry(p.w * 0.38, 0.06, 6, 6), new T.MeshBasicMaterial({ color: 0xffa030 })); r.rotation.x = Math.PI / 2; add(r, 0, 0.04, 0, false);
        add(new T.Mesh(new T.CylinderGeometry(0.35, 0.5, 0.35, 8), mDark), 0, -th - 0.15, 0);
        break;
      }
      case 'arena': {
        const m = new T.Mesh(new T.CylinderGeometry(p.w / 2, p.w / 2 * 0.95, th, 64), new T.MeshStandardMaterial({ color: stoneC.clone().multiplyScalar(0.8), roughness: 0.7, metalness: 0.3, flatShading: true })); m.scale.z = 0.42; add(m, 0, -th / 2, 0);
        const ring = new T.Mesh(new T.CircleGeometry(p.w / 2 * 0.985, 64), new T.MeshBasicMaterial({ map: ringTexture(W.glow, W.accent), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.scale.y = 0.42; ring.position.y = 0.03; g.add(ring); g.userData.ring = ring;
        const cone = new T.Mesh(new T.ConeGeometry(p.w * 0.46, 7, 10), mDark); cone.rotation.x = Math.PI; cone.scale.z = 0.5; add(cone, 0, -th - 3.4, 0);
        [-1, 1].forEach(s => { for (let k = 0; k < 2; k++) { const px = s * (p.w / 2 - 1.2 - k * 1.6); const pil = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 2.4 + k, 8), mStone); add(pil, px, 1.2 + k * 0.5, -DEP * 0.7); add(new T.Mesh(new T.SphereGeometry(0.28, 10, 8), mAcc), px, 2.6 + k, -DEP * 0.7, false); } });
        break;
      }
    }
    g.position.set(p.cx, p.top, 0); return g;
  }

  function buildWorld(idx, preview) {
    if (levelGroup) disposeGroup(levelGroup);
    L = LV.buildLevel(idx); W = L.world; curWorld = idx;
    levelGroup = new T.Group(); scene.add(levelGroup); scene.fog = new T.Fog(W.fog, 45, 170);
    setBackground(W.bg);
    hemi.color.set(W.light); hemi.groundColor.set(new T.Color(W.fog).multiplyScalar(2.2)); sun.color.set(0xffffff); playerLight.color.set(W.glow);
    // platforms
    L.platforms.forEach(p => { p.solid = true; p.curTop = p.top; p.prevTop = p.top; p.dx = 0; p.dy = 0; p.state = 'idle'; p.timer = 0; p.mesh = makePlatformMesh(p, idx); levelGroup.add(p.mesh); });
    // scenery: floor of lava / glowing liquid, floating rocks, atoms
    const floorCol = FLOOR[idx];
    if (floorCol) {
      const fl = new T.Mesh(new T.PlaneGeometry(900, 160), new T.MeshBasicMaterial({ map: lavaTexture(floorCol), color: 0xffffff, fog: false })); fl.rotation.x = -Math.PI / 2; fl.position.set(L.length / 2, L.deathY + 7, -30); levelGroup.add(fl);
      const glowPlane = new T.Mesh(new T.PlaneGeometry(900, 40), new T.MeshBasicMaterial({ color: floorCol, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false })); glowPlane.rotation.x = -Math.PI / 2; glowPlane.position.set(L.length / 2, L.deathY + 8, -5); levelGroup.add(glowPlane);
    }
    L.rocks = []; const rockMat = new T.MeshStandardMaterial({ color: new T.Color(W.stone).multiplyScalar(0.8), roughness: 1, flatShading: true });
    for (let i = 0; i < 46; i++) {
      const r = 0.6 + Math.random() * 3.2, m = new T.Mesh(new T.IcosahedronGeometry(r, 0), rockMat); const depth = -(8 + Math.random() * 45);
      m.position.set(-20 + Math.random() * (L.length + 60), L.deathY + 10 + Math.random() * 38, depth); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); m.userData.spin = (Math.random() - 0.5) * 0.4; levelGroup.add(m); L.rocks.push(m);
      if (Math.random() < 0.25) { const gl = new T.Mesh(new T.IcosahedronGeometry(r * 0.35, 0), new T.MeshBasicMaterial({ color: Math.random() < 0.5 ? W.glow : W.accent })); gl.position.set(0.3 * r, 0.4 * r, r * 0.6); m.add(gl); }
    }
    if (idx <= 1 || idx === 5) for (let i = 0; i < 7; i++) {                 // floating atom models in the distance
      const a = new T.Group(); const nuc = new T.Mesh(new T.SphereGeometry(0.6, 12, 10), new T.MeshBasicMaterial({ color: 0xffb84a })); a.add(nuc);
      for (let k = 0; k < 3; k++) { const o = new T.Mesh(new T.TorusGeometry(2.2, 0.06, 6, 40), new T.MeshBasicMaterial({ color: k === 0 ? 0x5fd0ff : k === 1 ? 0xb06bff : 0x7dff8a })); o.rotation.set(k * 1.05, k * 0.6, 0); a.add(o); const e = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); e.userData.orbit = { r: 2.2, k }; a.add(e); }
      a.position.set(Math.random() * L.length, L.deathY + 16 + Math.random() * 30, -(15 + Math.random() * 25)); a.userData.atom = true; levelGroup.add(a); L.rocks.push(a);
    }
    // collectibles
    const got = (S && !practice && S.collected[idx]) || [];
    L.items.forEach(it => {
      if (got.indexOf(it.id) >= 0) { it.taken = true; return; }
      const d = SPR[it.type]; it.spr = makeSprite(d[0], d[1]); it.spr.position.set(it.x, it.y, 0.4); levelGroup.add(it.spr);
      const col = it.type === 'star' ? 0xffd34d : it.type === 'crystal' ? 0x59c8ff : it.type === 'heart' ? 0xff5a7a : it.type === 'coin' ? 0xffc040 : 0xb48cff;
      it.gl = glowSprite(col, d[1] * 2.1, 0.55); it.gl.position.set(it.x, it.y, 0.3); levelGroup.add(it.gl); it.ph = Math.random() * 6;
    });
    // props: chemistry objects, chests
    L.props.forEach(pr => { if (!TEX.obj[pr.type]) return; const s = makeSprite(pr.type, (pr.type === 'chest' ? 1.2 : 1.05) * pr.s, { bottom: true }); s.position.set(pr.x, pr.y, -1.3); levelGroup.add(s); });
    // hazards
    L.hazards.forEach(h => {
      if (h.type === 'spike') { h.spr = makeSprite(h.sprite, 1.5, { bottom: true }); h.spr.position.set(h.x, h.y - 0.05, 0.3); levelGroup.add(h.spr); }
      else if (h.type === 'robot') { h.spr = makeSprite('robot', 1.5, { bottom: true }); h.spr.position.set(h.x, h.y, 0.3); levelGroup.add(h.spr); h.dead = false; }
      else if (h.type === 'slime') { h.spr = makeSprite('slime', 1.5, { bottom: true }); h.spr.position.set(h.x, h.y, 0.3); levelGroup.add(h.spr); h.dead = false; h.ph = Math.random() * 6; }
      else if (h.type === 'meteor') {
        h.spr = makeSprite('asteroid_dark', 1.7); h.spr.visible = false; levelGroup.add(h.spr); h.gl = glowSprite(0xff7a2a, 4.2, 0.7); h.gl.visible = false; levelGroup.add(h.gl);
        h.mark = new T.Mesh(new T.RingGeometry(0.5, 0.75, 20), new T.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); h.mark.rotation.x = -Math.PI / 2; h.mark.position.set(h.x, h.y + 0.1, 0.3); levelGroup.add(h.mark);
      }
      else if (h.type === 'spinner') {
        h.orbs = []; for (let k = 0; k < h.n; k++) { const sp = makeSprite('orb_electric', 1.15), g = glowSprite(0xff9a45, 2.6, 0.5); levelGroup.add(sp); levelGroup.add(g); h.orbs.push({ sp, g }); }
        h.hub = new T.Mesh(new T.SphereGeometry(0.28, 12, 10), new T.MeshStandardMaterial({ color: 0x555a78, metalness: 0.7, roughness: 0.4 })); h.hub.position.set(h.x, h.y, 0.3); levelGroup.add(h.hub);
      }
      else if (h.type === 'orb') { h.spr = makeSprite('orb_electric', 1.4); levelGroup.add(h.spr); h.gl = glowSprite(0x7fe6ff, 3.2, 0.5); levelGroup.add(h.gl); }
      else if (h.type === 'asteroid') { h.spr = makeSprite(h.sprite, 1.9 * h.r / 0.8); levelGroup.add(h.spr); }
      else if (h.type === 'barrier') {
        const grp = new T.Group(); const panel = new T.Mesh(new T.BoxGeometry(0.12, h.h, 3.0), new T.MeshBasicMaterial({ color: 0xff3fa4, transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false })); panel.position.y = h.h / 2; grp.add(panel);
        [-1, 1].forEach(s => { const post = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, h.h + 0.3, 8), new T.MeshStandardMaterial({ color: 0x555a78, metalness: 0.7, roughness: 0.4 })); post.position.set(0, h.h / 2, s * 1.55); grp.add(post); const o = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), new T.MeshBasicMaterial({ color: 0xff3fa4 })); o.position.set(0, h.h + 0.25, s * 1.55); grp.add(o); });
        grp.position.set(h.x, h.y, 0); h.panel = panel; h.grp = grp; levelGroup.add(grp);
      }
    });
    buildAliens();
    // checkpoints
    L.checkpoints.forEach(c => {
      c.spr = makeSprite('flag', 2.6, { bottom: true, color: 0x8a90b0 }); c.spr.position.set(c.x, c.y - 0.05, 0.1); levelGroup.add(c.spr);
      c.ring = new T.Mesh(new T.TorusGeometry(0.8, 0.06, 8, 24), new T.MeshBasicMaterial({ color: 0x6a7090 })); c.ring.rotation.x = Math.PI / 2; c.ring.position.set(c.x, c.y + 0.08, 0.1); levelGroup.add(c.ring); c.active = false;
    });
    L.checkpoints[0].active = true; activateCheckpointVisual(L.checkpoints[0], true);
    // boss arena: Professor Shady + portal
    const A = L.arena; bossGoal.x = A.x1 - 7;
    if (shady) { shady.root.parent && shady.root.parent.remove(shady.root); }
    shady = makeBossSprite(idx); shady.root.scale.setScalar(shady.art ? 1.05 : 1.15); shady.root.position.set(bossGoal.x, A.top, -0.4); levelGroup.add(shady.root);
    const bossLight = new T.PointLight(W.attack.color, 22, 16, 1.5); bossLight.position.set(0, 3.2, 1.5); shady.root.add(bossLight); shady.light = bossLight;
    shady.orb.material.color.set(W.attack.color);
    bossActive = false; bossDefeated = false; bossAnim = null; shady.root.visible = true; portalOn = false;
    const portal = makeSprite('portal', 3.4, { opacity: 0.35, color: 0x888899 }); portal.position.set(A.x1 - 1.5, A.top + 1.9, -0.8); levelGroup.add(portal); L.portal = portal;
    L.portalGlow = glowSprite(0x7a8cff, 7, 0); L.portalGlow.position.copy(portal.position); levelGroup.add(L.portalGlow);
    prePlayer(idx);
    if (!preview) { setHUDVisible(true); }
  }

  // ------------------------------------------------------------------ ALIEN INVASION (patrolling aliens, laser guardians, flying robots, cosmic boss guards)
  // Real Three.js objects (sprites cut from the supplied alien sheet + glow, shadow, charge, telegraph and projectile meshes),
  // updated every frame with delta time, independent of the player. Paused with the player during questions / pause screens.
  const AL = { list: [], proj: [], shield: null, impact: null, bang: null, budget: 0, tip: false, impactT: 0, impactCol: 0x35e8ff };
  const ALIEN_GLOW = { green: [0x9dff3a, 0.64, 1.5], guardian: [0x35e8ff, 0.52, 1.6], flyer: [0x35e8ff, 0.0, 2.4], bossguard: [0xff3fd0, 0.6, 3.2] };
  const PCOL = [0x35e8ff, 0xb35cff, 0x6dff7a];
  const arand = (a, b) => a + Math.random() * (b - a);
  function alienTex(kind, view) { const t = TEX.alien && TEX.alien[kind]; return t && (t[view] || t.front); }
  function setAlienFrame(a, view) {
    if (a.view === view) return; const t = alienTex(a.kind, view); if (!t) return; a.view = view;
    a.spr.material.map = t; a.asp = t.image.width / t.image.height;
  }
  function makeBangTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#ff3a4f'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 32, 36);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function buildAliens() {
    AL.list = []; AL.proj = []; AL.budget = 0;
    if (!TEX.alien || !TEX.alien.green) return;
    if (!AL.bang) AL.bang = makeBangTexture();
    (L.aliens || []).forEach(d => {
      const a = Object.assign({}, d), g = ALIEN_GLOW[a.kind], fly = a.kind === 'flyer';
      a.dir = Math.random() < 0.5 ? 1 : -1; a.flip = a.dir; a.state = 'patrol'; a.t = Math.random() * 5; a.pause = Math.random() * 1.2; a.nextPause = arand(3, 7); a.turn = 0; a.walkT = Math.random() * 6;
      a.dead = false; a.fade = 0; a.alert = false; a.cd = arand(1.2, 2.6); a.ph = Math.random() * 6; a.view = ''; a.asp = 0.6; a.look = 0; a.hop = 0; a.vx = 0; a.px = a.x;
      a.plat = platById(d.plat); a.lo = Math.max(d.min === undefined ? -1e9 : d.min, a.plat ? a.plat.x0 + 0.5 : -1e9); a.hi = Math.min(d.max === undefined ? 1e9 : d.max, a.plat ? a.plat.x1 - 0.5 : 1e9); a.spr = new T.Sprite(new T.SpriteMaterial({ map: alienTex(a.kind, 'front'), transparent: true, depthWrite: false })); a.spr.center.set(0.5, fly ? 0.5 : 0); a.spr.renderOrder = 3; levelGroup.add(a.spr);
      a.glow = glowSprite(g[0], g[2], 0.5); a.glow.renderOrder = 4; levelGroup.add(a.glow);
      a.shadow = new T.Mesh(new T.CircleGeometry(0.75, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })); a.shadow.rotation.x = -Math.PI / 2; a.shadow.scale.z = 0.5; levelGroup.add(a.shadow);
      a.bangS = new T.Sprite(new T.SpriteMaterial({ map: AL.bang, transparent: true, depthTest: false, depthWrite: false })); a.bangS.scale.set(0.8, 0.8, 1); a.bangS.visible = false; a.bangS.renderOrder = 8; levelGroup.add(a.bangS);
      if (a.kind === 'guardian' || a.kind === 'bossguard') {
        a.charge = glowSprite(0xffffff, 1, 0); a.charge.visible = false; a.charge.renderOrder = 5; levelGroup.add(a.charge);
        a.tele = new T.Mesh(new T.PlaneGeometry(1, a.kind === 'bossguard' ? 0.5 : 0.22), new T.MeshBasicMaterial({ color: a.color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); a.tele.visible = false; levelGroup.add(a.tele);
      }
      setAlienFrame(a, 'front'); AL.list.push(a);
    });
    for (let i = 0; i < 6; i++) {                                                   // projectile pool (re-used, never grows)
      const grp = new T.Group(), halo = glowSprite(0xffffff, 2.0, 0.7), core = glowSprite(0xffffff, 0.8, 1); grp.add(halo); grp.add(core); grp.visible = false; levelGroup.add(grp);
      AL.proj.push({ g: grp, halo, core, on: false, x: 0, y: 0, dir: 1, speed: 6, dist: 0, max: 16, r: 0.36, trail: 0, col: 0x35e8ff, ph: 0 });
    }
    if (!AL.shield) {                                                              // player protection bubble + impact flash (created once)
      AL.shield = new T.Mesh(new T.SphereGeometry(1.25, 20, 14), new T.MeshBasicMaterial({ color: 0x6fe8ff, transparent: true, opacity: 0.0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); AL.shield.visible = false; scene.add(AL.shield);
      AL.impact = glowSprite(0xffffff, 3, 0); AL.impact.visible = false; scene.add(AL.impact);
    }
  }
  function alienMuzzle(a) { return a.kind === 'bossguard' ? { x: a.x + a.dir * 1.5, y: a.y + 0.75 } : { x: a.x + a.dir * 0.85, y: a.y + a.h * 0.5 }; }
  function fireProjectile(a) {
    const p = AL.proj.find(q => !q.on); if (!p) return; const m = alienMuzzle(a), big = a.kind === 'bossguard';
    p.on = true; p.x = m.x; p.y = m.y; p.dir = a.dir; p.speed = a.pspeed; p.dist = 0; p.max = (a.range || 11) + 5; p.r = big ? 0.62 : 0.36; p.trail = 0; p.col = a.color; p.ph = Math.random() * 6;
    p.halo.material.color.set(a.color); p.halo.scale.set(big ? 3.4 : 2.0, big ? 3.4 : 2.0, 1); p.core.scale.set(big ? 1.4 : 0.8, big ? 1.4 : 0.8, 1); p.core.material.color.set(0xffffff);
    p.g.position.set(p.x, p.y, 0.5); p.g.visible = true; AUD.sfx('alienShot'); burst(m.x, m.y, 0.5, 14, { color: a.color, speed: 4, life: 0.5, grav: 0 });
  }
  function killProjectile(p, puff) { p.on = false; p.g.visible = false; if (puff) burst(p.x, p.y, 0.5, 12, { color: p.col, speed: 3.5, life: 0.5, grav: 0.5 }); }
  function alienHurt(dir, col) {
    if (P.invul > 0 || mode !== 'play') return false;
    toast('WATCH OUT! AN ALIEN CAUGHT YOU!', 1900); hurt(dir); AUD.sfx('alienWarn'); AUD.sfx('shield');
    P.shieldT = 1.7; AL.impactT = 0.5; AL.impactCol = col || 0x35e8ff; burst(P.x, P.y + 1, 0.6, 26, { color: col || 0x35e8ff, speed: 5, life: 0.8, grav: 0.5 }); return true;
  }
  function stompAlien(a) {
    a.dead = true; a.fade = 0; P.vy = 11; P.jumpsUsed = 1; AUD.sfx('alienGone'); addBonus(10); toast('👾 Alien zapped! +10', 1200);
    burst(a.x, a.y + a.h * 0.5, 0.5, 30, { color: ALIEN_GLOW[a.kind][0], speed: 6, life: 0.9 });
  }
  function startTurn(a, d) { a.dir = d; a.turn = 0.26; if (Math.random() < 0.4) a.pause = arand(0.5, 1.3); }
  function alienWalk(a, dt, speed) {
    if (a.turn > 0) { a.turn -= dt; setAlienFrame(a, 'front'); return false; }
    if (a.pause > 0) { a.pause -= dt; setAlienFrame(a, a.look > 0 ? 'back' : 'front'); if (a.look > 0) a.look -= dt; return false; }
    a.nextPause -= dt; if (a.nextPause <= 0) { a.nextPause = arand(3.5, 8); a.pause = arand(0.6, 1.3); if (a.kind !== 'green' || Math.random() < 0.5) a.look = a.pause * 0.6; else a.hop = 0.45; return false; }
    a.x += a.dir * speed * dt; const lo = a.lo, hi = a.hi;   // never leaves its platform
    if (a.x >= hi) { a.x = hi; startTurn(a, -1); } else if (a.x <= lo) { a.x = lo; startTurn(a, 1); }
    a.walkT += dt * (2.2 + speed * 2.6); setAlienFrame(a, Math.floor(a.walkT) % 2 ? 'walk' : 'side'); return true;
  }
  function updateAliens(dt) {
    const play = mode === 'play', px = P.x, pcy = P.y + 0.85; let busyN = 0;
    for (const a of AL.list) if (!a.dead && (a.state === 'alert' || a.state === 'charge')) busyN++;
    for (const p of AL.proj) if (p.on) busyN++; AL.budget = busyN;
    for (const a of AL.list) {
      if (a.dead) {                                                               // disappearance animation
        if (a.fade < 1) { a.fade += dt / 0.45; const k = Math.max(0, 1 - a.fade); a.spr.scale.set(a.h * a.asp * a.flip * k, a.h * k, 1); a.spr.material.rotation += dt * 14; a.glow.material.opacity = 0.5 * k; if (a.fade >= 1) { a.spr.visible = a.glow.visible = a.shadow.visible = a.bangS.visible = false; if (a.charge) a.charge.visible = a.tele.visible = false; } }
        continue;
      }
      a.t += dt; const dx = px - a.x, adx = Math.abs(dx);
      const fly = a.kind === 'flyer', gun = a.kind === 'guardian' || a.kind === 'bossguard';
      let moving = false, sy = 1, sx = 1, bob = 0;
      if (fly) {
        if (a.x0c === undefined) a.x0c = a.x; const ox = a.x0c + Math.sin(a.t * a.speed + a.phase) * a.ax, oy = a.y + Math.sin(a.t * a.speed * 1.7 + a.phase) * a.ay;
        if (!a.init) { a.init = 1; a.px = ox; } a.vx = (ox - a.px) / Math.max(dt, 1e-4); a.px = ox; a.cx = ox; a.cy = oy; if (Math.abs(a.vx) > 0.4) a.dir = a.vx > 0 ? 1 : -1;
        const near = play && adx < 6 && Math.abs(P.y - a.y) < 4.5; if (near !== a.alert) { a.alert = near; if (near && adx < 14) AUD.sfx('alienSee'); }
        setAlienFrame(a, Math.abs(a.vx) > 1.1 ? 'walk' : 'front'); sy = 1 + Math.sin(a.t * 14) * 0.035; sx = 1 - Math.sin(a.t * 14) * 0.03; a.spr.material.rotation = -a.vx * 0.018;
        a.spr.position.set(ox, oy, 0.3); a.glow.position.set(ox + a.dir * 0.25, oy + 0.12, 0.4); a.glow.material.opacity = 0.35 + Math.sin(a.t * 6) * 0.15 + (a.alert ? 0.3 : 0);
        const onPlat = a.plat && ox > a.plat.x0 && ox < a.plat.x1; a.shadow.visible = !!onPlat; if (onPlat) { a.shadow.position.set(ox, a.plat.curTop + 0.04, 0.2); const hh = clamp(1 - (oy - a.plat.curTop) / 7, 0.3, 1); a.shadow.scale.set(hh, 0.5 * hh, 1); }
        a.bangS.visible = a.alert; a.bangS.position.set(ox, oy + a.h * 0.9, 0.6);
        a.spr.scale.set(a.h * a.asp * a.dir * sx, a.h * sy, 1);
        if (play) { const ddx = px - ox, ddy = pcy - oy; if (Math.abs(ddx) < 0.85 && Math.abs(ddy) < 0.95) { if (P.vy < -1 && P.y > oy + 0.1) stompAlien(a); else alienHurt(Math.sign(-ddx) || 1, 0x35e8ff); } }
        continue;
      }
      // ---- walking aliens ----
      const sees = play && adx < (gun ? a.range : a.detect) && Math.abs(P.y - a.y) < (gun ? 3.2 : 2.4);
      if (a.kind === 'green') {
        if (sees !== a.alert) { a.alert = sees; if (sees && adx < 14) AUD.sfx('alienSee'); }
        let sp = a.speed; if (a.alert) { if (a.approach) { if (a.turn <= 0 && a.pause <= 0) a.dir = dx > 0 ? 1 : -1; sp = a.speed * 0.75; } else sp = a.speed * 1.3; }
        if (a.alert && a.approach && (adx < 1.0 || (dx > 0 && a.x >= a.hi - 0.05) || (dx < 0 && a.x <= a.lo + 0.05))) { setAlienFrame(a, 'front'); a.dir = dx > 0 ? 1 : -1; moving = false; } else moving = alienWalk(a, dt, sp);
      } else {
        // guardians & boss guards: patrol, notice, turn, charge (with warning), fire, recover
        if (a.state === 'patrol') {
          moving = alienWalk(a, dt, a.speed); a.cd -= dt;
          if (a.shoots === false) { if (sees !== a.alert) { a.alert = sees; if (sees && adx < 14) AUD.sfx('alienSee'); } }
          else if (sees && a.cd <= 0 && AL.budget < 3 && a.turn <= 0) { a.state = 'alert'; a.stateT = 0; a.dir = dx > 0 ? 1 : -1; a.alert = true; AL.budget++; if (adx < 16) AUD.sfx('alienSee'); }
          if (a.shoots !== false && !sees && a.alert) a.alert = false;
        } else if (a.state === 'alert') {
          a.stateT += dt; setAlienFrame(a, 'front'); if (a.stateT > 0.4) { a.state = 'charge'; a.stateT = 0; if (adx < 18) AUD.sfx('alienCharge'); }
        } else if (a.state === 'charge') {
          a.stateT += dt; setAlienFrame(a, 'walk'); const k = Math.min(a.stateT / a.warn, 1);
          if (a.stateT >= a.warn) { a.state = 'recover'; a.stateT = 0; fireProjectile(a); a.hop = 0; a.recoil = 0.25; a.alert = false; }
        } else if (a.state === 'recover') {
          a.stateT += dt; setAlienFrame(a, 'walk'); if (a.stateT > 0.55) { a.state = 'patrol'; a.cd = a.cool * arand(0.9, 1.15); }
        }
        // charge visuals: growing, colour-cycling energy circle at the muzzle + flashing laser telegraph + bright "!" warning
        const charging = a.state === 'charge', m = alienMuzzle(a);
        if (charging) {
          const k = Math.min(a.stateT / a.warn, 1), c = Math.floor(a.stateT * 7) % 3; a.charge.material.color.set(PCOL[c]); a.charge.visible = true;
          a.charge.scale.setScalar((a.kind === 'bossguard' ? 0.8 : 0.4) + k * (a.kind === 'bossguard' ? 2.6 : 1.5)); a.charge.material.opacity = 0.5 + k * 0.5; a.charge.position.set(m.x, m.y, 0.6);
          const len = a.range, flash = Math.sin(a.stateT * (10 + k * 22)) > 0 ? 0.55 : 0.15; a.tele.visible = true; a.tele.scale.set(len, 1, 1); a.tele.position.set(m.x + a.dir * len / 2, m.y, 0.2); a.tele.material.opacity = flash * (0.3 + k * 0.7);
          if (Math.random() < dt * 40) burst(m.x + (Math.random() - 0.5) * 1.6, m.y + (Math.random() - 0.5) * 1.6, 0.5, 1, { color: PCOL[c], speed: 0.3, life: 0.35, grav: 0, size: 0.18, spread: 0.1 });
        } else { a.charge.visible = false; a.tele.visible = false; }
        const flashB = a.state === 'alert' || charging;
        if (a.alert || flashB) a.bangS.visible = a.state === 'charge' ? Math.sin(a.stateT * 22) > -0.4 : true; else a.bangS.visible = false;
        if (a.recoil > 0) a.recoil -= dt;
        if (a.kind === 'bossguard' && Math.random() < dt * 6) burst(a.x + (Math.random() - 0.5) * 2.4, a.y + Math.random() * 3, 0.5, 1, { color: PCOL[Math.floor(Math.random() * 3)], speed: 0.5, life: 0.8, grav: -0.3, size: 0.22 });
      }
      if (a.kind === 'green') { a.bangS.visible = a.alert; }
      // ---- pose + placement (feet stay on the platform) ----
      const walking = moving; a.flip += (a.dir - a.flip) * Math.min(1, dt * 14);
      if (walking) { bob = Math.abs(Math.sin(a.walkT * Math.PI)) * 0.07; sy = 1 + Math.sin(a.walkT * Math.PI * 2) * 0.025; if (adx < 12 && Math.floor(a.walkT) !== a.lastStep) { a.lastStep = Math.floor(a.walkT); AUD.sfx('alienStep'); } }
      else { sy = 1 + Math.sin(a.t * 3 + a.ph) * 0.02; }                           // idle breathing
      if (a.hop > 0) { a.hop -= dt; bob += Math.sin((1 - a.hop / 0.45) * Math.PI) * 0.45; }
      if (a.recoil > 0) { sx = 1 - a.recoil * 0.3; }
      if (a.state === 'charge') { sy *= 1 - Math.min(a.stateT / a.warn, 1) * 0.04; sx *= 1 + Math.sin(a.stateT * 40) * 0.02; }
      const ground = a.plat ? a.plat.curTop : a.y; a.y = ground;
      a.spr.position.set(a.x, ground + bob, 0.3); a.spr.scale.set(a.h * a.asp * Math.sign(a.flip || 1) * Math.max(0.15, Math.abs(a.flip)) * sx, a.h * sy, 1);
      a.shadow.position.set(a.x, ground + 0.04, 0.2); a.shadow.scale.set(a.h / 1.55 * (1 - bob), 0.5 * a.h / 1.55 * (1 - bob), 1);
      const g = ALIEN_GLOW[a.kind]; a.glow.position.set(a.x + Math.sign(a.dir) * 0.05, ground + a.h * g[1] + bob, 0.4); a.glow.material.opacity = 0.32 + Math.sin(a.t * 5 + a.ph) * 0.14 + (a.alert ? 0.3 : 0) + (a.state === 'charge' ? 0.3 : 0);
      a.bangS.position.set(a.x, ground + a.h + 0.55 + Math.sin(a.t * 10) * 0.05, 0.6);
      // ---- touching the alien: stomp small ones from above, otherwise a small penalty ----
      if (play) {
        const hw = a.kind === 'bossguard' ? 0.95 : 0.5, ddx = px - a.x;
        if (Math.abs(ddx) < hw + 0.2 && P.y < ground + a.h * 0.85 && P.y + 1.5 > ground) {
          if (a.kind !== 'bossguard' && P.vy < -1 && P.y > ground + a.h * 0.6) stompAlien(a); else alienHurt(Math.sign(-ddx) || 1, ALIEN_GLOW[a.kind][0]);
        }
      }
    }
    // ---- projectiles ----
    for (const p of AL.proj) {
      if (!p.on) continue; const st = p.speed * dt; p.x += p.dir * st; p.dist += st; p.ph += dt * 18;
      p.g.position.set(p.x, p.y, 0.5); const k = 1 + Math.sin(p.ph) * 0.12; p.core.scale.setScalar((p.r > 0.5 ? 1.4 : 0.8) * k); p.halo.material.opacity = 0.55 + Math.sin(p.ph * 0.7) * 0.2;
      p.trail -= dt; if (p.trail <= 0) { p.trail = 0.035; burst(p.x - p.dir * 0.3, p.y, 0.5, 1, { color: p.col, speed: 0.5, life: 0.4, grav: 0, size: p.r > 0.5 ? 0.35 : 0.22, spread: 0.15 }); }
      if (p.dist > p.max) { killProjectile(p, true); continue; }
      let blocked = false; for (const pl of L.platforms) { if (pl.solid && p.x > pl.x0 && p.x < pl.x1 && p.y < pl.curTop && p.y > pl.curTop - pl.thick - 0.3) { blocked = true; break; } }
      if (blocked) { killProjectile(p, true); continue; }
      if (play) { const ddx = px - p.x, ddy = (pcy - p.y) * 0.85, rr2 = p.r + 0.38; if (ddx * ddx + ddy * ddy < rr2 * rr2 && P.invul <= 0) { alienHurt(p.dir > 0 ? -1 : 1, p.col); killProjectile(p, true); } }
    }
    // ---- player shield + impact flash ----
    if (P.shieldT > 0 && play) { P.shieldT -= dt; const f = clamp(P.shieldT / 1.7, 0, 1); AL.shield.visible = true; AL.shield.position.set(P.x, P.y + 0.9, 0.2); AL.shield.scale.setScalar(1 + Math.sin(tw * 16) * 0.04 + (1 - f) * 0.1); AL.shield.material.opacity = Math.min(0.32, f * 0.5) * (0.8 + Math.sin(tw * 22) * 0.2); }
    else if (AL.shield) AL.shield.visible = false;
    if (AL.impactT > 0 && AL.impact) { AL.impactT -= dt; AL.impact.visible = AL.impactT > 0; AL.impact.material.color.set(AL.impactCol); AL.impact.position.set(P.x, P.y + 1, 0.8); const f = clamp(AL.impactT / 0.5, 0, 1); AL.impact.scale.setScalar(2.2 + (1 - f) * 2.5); AL.impact.material.opacity = f * 0.9; }
    // one-time hint
    if (!AL.tip && play && AL.list.length && AL.list.some(a => !a.dead && Math.abs(a.x - px) < 20)) { AL.tip = true; let seen = false; try { seen = localStorage.getItem('cgq_alientip') === '1'; localStorage.setItem('cgq_alientip', '1'); } catch (e) { } if (!seen) toast('👾 Aliens! Jump on small ones to zap them. When a red ! appears, dodge the laser by jumping or moving away.', 4200); }
  }

  function activateCheckpointVisual(c, quiet) {
    c.active = true; c.spr.material.color.set(0xffffff); c.ring.material.color.set(0x3dff8f);
    if (!quiet) { burst(c.x, c.y + 1.2, 0.5, 26, { color: 0x3dff8f, speed: 5, life: 1, up: 2 }); }
  }

  const bossIconHTML = big => ASSETS.boss && ASSETS.boss.icon ? '<img class="bossicon' + (big ? ' big' : '') + '" alt="" src="' + ASSETS.boss.icon + '">' : '🧙';
  /** Player drawn from the realistic character-sheet poses, standing in the real 3D scene (camera, physics, shadows). */
  function makeArtNinja(key) {
    const root = new T.Group(), set = TEX.char[key], idleImg = set.idle.image, k = 1.95 / idleImg.height;
    const mat = new T.MeshBasicMaterial({ map: set.idle, transparent: true, side: T.DoubleSide, alphaTest: 0.04 });
    const body = new T.Mesh(new T.PlaneGeometry(1, 1), mat); body.position.z = 0.25; root.add(body);
    const sh = new T.Mesh(new T.CircleGeometry(0.5, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.04, 0.2); sh.scale.set(1.1, 0.5, 1); root.add(sh);
    let cur = '', dirS = 1;
    function update(st, dt, o) {
      const pose = st === 'double' || st === 'fall' ? 'jump' : (st === 'victory' ? (set.victory ? 'victory' : 'jump') : st), tex = set[pose] || set.idle;
      if (cur !== pose) { cur = pose; mat.map = tex; }
      const img = tex.image, w = img.width * k, h = img.height * k, moving = (st === 'walk' || st === 'run');
      dirS += ((o.dir >= 0 ? 1 : -1) - dirS) * Math.min(1, dt * 22);
      const sp = o.speed || 0, ph = o.time * (st === 'run' ? 17 : 12), bob = moving ? Math.abs(Math.sin(ph)) * 0.09 * Math.max(0.5, sp) : (st === 'idle' ? Math.sin(o.time * 2.2) * 0.015 : (st === 'victory' ? Math.abs(Math.sin(o.time * 6)) * 0.12 : 0));
      const squash = st === 'land' ? 0.94 : (moving ? 1 + Math.sin(ph * 2) * 0.025 : 1);
      body.scale.set(w * dirS * (2 - squash), h * squash, 1); body.position.y = h * squash / 2 + bob;
      body.rotation.z = moving ? -Math.sign(dirS) * 0.05 * sp : 0; sh.visible = !!o.grounded; sh.scale.x = 1.1 - bob * 2;
    }
    return { root, update, spec: null, key, art: true };
  }
  /** Professor Shady boss: your supplied wizard artwork (a different outfit per environment) floating in the 3D arena. */
  function makeBossSprite(idx) {
    const name = ['purple', 'purple', 'gold', 'gold', 'lava', 'lava'][idx], tex = TEX.boss[name];
    if (!tex) { const m = MODELS.makeShady(T, shadyTex); m.art = false; return m; }
    const root = new T.Group(), H = 4.5, Wd = H * tex.image.width / tex.image.height;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, alphaTest: 0.04 });
    const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), mat); mesh.scale.set(Wd, H, 1); mesh.position.y = H / 2 + 0.3; root.add(mesh);
    const aura = glowSprite(W.attack.color, 8.5, 0.55); aura.position.set(0, H * 0.55, -0.4); root.add(aura);
    const sparks = []; for (let i = 0; i < 5; i++) { const s = glowSprite(i % 2 ? W.glow : W.attack.color, 0.9, 0.9); root.add(s); sparks.push(s); }
    const orb = new T.Mesh(new T.SphereGeometry(0.02, 4, 4), new T.MeshBasicMaterial({ color: W.attack.color })); orb.position.set(0, H * 0.62, 0.6); orb.visible = false; root.add(orb);
    function update(t, o) {
      o = o || {}; const hover = Math.sin(t * 1.6) * 0.14 + (o.rise || 0), sc = (o.scale == null ? 1 : o.scale) * (o.attack ? 1 + Math.sin(t * 24) * 0.035 : (o.hurt ? 0.95 : 1));
      mesh.scale.set(Wd * sc, H * sc, 1); mesh.position.y = (H / 2 + 0.3) * sc + hover; mesh.position.x = o.attack ? Math.sin(t * 40) * 0.06 : (o.hurt ? Math.sin(t * 50) * 0.1 : 0);
      mesh.rotation.z = o.spin ? o.spin * 0.25 : (o.attack ? Math.sin(t * 30) * 0.03 : Math.sin(t * 1.1) * 0.015);
      mat.color.set(o.hurt ? 0xff8a8a : 0xffffff); mat.opacity = o.fade == null ? 1 : o.fade;
      aura.material.opacity = (o.fade == null ? 1 : o.fade) * (o.attack ? 0.95 : 0.5 + Math.sin(t * 2) * 0.08); aura.scale.setScalar((o.attack ? 10.5 : 8.5) * sc); aura.position.y = H * 0.55 * sc + hover;
      sparks.forEach((s, i) => { const a = t * 0.9 + i * Math.PI * 2 / sparks.length, r = (2.4 + (o.attack ? 0.7 : 0)) * sc; s.position.set(Math.cos(a) * r, (H * 0.55 + Math.sin(t * 1.7 + i) * 0.6) * sc + hover, Math.sin(a) * r * 0.4 + 0.3); s.material.opacity = (o.fade == null ? 1 : o.fade) * (0.6 + Math.sin(t * 5 + i) * 0.3); });
    }
    return { root, update, orb, art: true };
  }
  function makePlayerModel() { const key = S ? S.charKey : 'orange'; return charStyle === 'art' && TEX.char[key] && TEX.char[key].idle ? makeArtNinja(key) : MODELS.makeNinja(T, key); }
  function setStyleLabel() { const e = $('#btn-style'); if (e) e.textContent = charStyle === 'art' ? '🎨 Characters: Realistic art' : '🧊 Characters: 3D model'; }
  function toggleStyle() { charStyle = charStyle === 'art' ? 'model' : 'art'; try { localStorage.setItem('cgq_style', charStyle); } catch (e) { } setStyleLabel(); if (ninja) { ninja.root.parent && ninja.root.parent.remove(ninja.root); } ninja = makePlayerModel(); scene.add(ninja.root); }
  function prePlayer(idx) {
    if (ninja) { ninja.root.parent && ninja.root.parent.remove(ninja.root); }
    ninja = makePlayerModel(); scene.add(ninja.root);
    const cp = L.checkpoints[0]; P.resp = { x: cp.x, y: cp.y, plat: cp.plat }; respawn(true);
    camX = P.x; camY = P.y + 3.4; camZ = 16;
  }
  function platById(id) { return L.platforms.find(p => p.id === id); }
  function respawn(silent) {
    const p = platById(P.resp.plat); P.x = P.resp.x; P.y = p ? p.curTop : P.resp.y; P.vx = P.vy = 0; P.grounded = true; P.ground = p; P.jumpsUsed = 0; P.invul = silent ? 0 : 1.2; P.landT = 0;
    if (!silent) { AUD.sfx('respawn'); burst(P.x, P.y + 1, 0.5, 24, { color: W.glow, speed: 5, life: 0.9 }); flash(W.glow, 0.35); }
  }

  // ------------------------------------------------------------------ gameplay
  function flash(color, op) { const f = $('#flash'); f.style.background = '#' + new T.Color(color).getHexString(); f.style.opacity = op == null ? 0.4 : op; setTimeout(() => { f.style.opacity = 0; }, 130); }
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), ms || 2200); }
  function banner(title, sub, ms) { const b = $('#banner'); b.innerHTML = esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : ''); b.classList.add('show'); clearTimeout(banner.h); banner.h = setTimeout(() => b.classList.remove('show'), ms || 3200); }

  function addBonus(pts, kind) {
    if (practice) return; S.bonus += pts; if (kind === 'star') S.stars++; if (kind === 'crystal') S.crystals++; if (kind === 'coin') S.coins++; saveSoon();
  }
  let saveDirty = false; function saveSoon() { saveDirty = true; }
  function setEnergy(v) { S.energy = clamp(v, 0, 5); }
  function hurt(dir) {
    if (P.invul > 0 || mode !== 'play') return; P.invul = 1.6; P.hurtT = 0.4; setEnergy(S.energy - 1); AUD.sfx('hit'); camShake = 0.5; flash(0xff2d55, 0.45);
    burst(P.x, P.y + 1, 0.5, 22, { color: 0xff4d6a, speed: 6, life: 0.7 }); P.vx = -dir * 7; P.vy = 8; P.grounded = false; P.ground = null; P.jumpsUsed = 1;
    if (S.energy <= 0) { toast('⚡ Energy recharged at the checkpoint!', 2600); setEnergy(3); respawn(); }
    updateHUD();
  }
  function collect(it) {
    it.taken = true; it.spr.visible = false; it.gl.visible = false; const x = it.x, y = it.y; let msg = null;
    if (it.type === 'star') { addBonus(5, 'star'); AUD.sfx('star'); burst(x, y, 0.5, 18, { color: 0xffd34d, speed: 5 }); msg = '⭐ +5'; }
    else if (it.type === 'crystal') { addBonus(10, 'crystal'); AUD.sfx('crystal'); burst(x, y, 0.5, 22, { color: 0x59c8ff, speed: 5 }); msg = '💎 +10'; }
    else if (it.type === 'coin') { addBonus(5, 'coin'); AUD.sfx('coin'); burst(x, y, 0.5, 12, { color: 0xffc040, speed: 4 }); }
    else if (it.type === 'heart') { setEnergy(S.energy + 1); AUD.sfx('heart'); burst(x, y, 0.5, 20, { color: 0xff5a7a, speed: 4, up: 2 }); msg = '❤️ Energy restored!'; }
    else if (it.type === 'mystery') {
      AUD.sfx('mystery'); burst(x, y, 0.5, 40, { color: 0xb48cff, speed: 7 }); const r = Math.random();
      if (r < 0.3) { addBonus(10); msg = '🎁 Mystery box: +10 points!'; }
      else if (r < 0.55) { addBonus(20); msg = '🎁 Mystery box: +20 points!'; }
      else if (r < 0.75) { setEnergy(S.energy + 1); msg = '🎁 Mystery box: +1 energy!'; }
      else if (r < 0.92) { if (!practice) { S.stars += 3; S.bonus += 15; } msg = '🎁 Star shower: +15 points (3 stars)!'; }
      else { addBonus(30); msg = '🎁 Crystal jackpot: +30 points!'; }
    }
    if (!practice) { (S.collected[curWorld] = S.collected[curWorld] || []).push(it.id); saveSoon(); }
    if (msg) toast(msg, 1600); updateHUD();
  }

  function updateMovers(dt) {
    for (const p of L.platforms) {
      p.dx = 0; p.dy = 0; p.prevTop = p.curTop;
      if (p.kind === 'moving') {
        const m = p.move, off = Math.sin(tw * m.speed + m.phase) * m.amp;
        if (m.axis === 'x') { const nx = p.base0 + off; p.dx = nx - p.x0; p.x0 = nx; p.x1 = nx + p.w; p.cx = nx + p.w / 2; } else { const nt = p.baseTop + off; p.dy = nt - p.curTop; p.curTop = nt; }
        p.mesh.position.set(p.cx, p.curTop, 0);
      } else if (p.kind === 'vanish') {
        const t = (tw + p.phase) % p.period, solid = t < p.on, warn = solid && t > p.on - 0.8;
        if (solid !== p.solid) { p.solid = solid; if (!solid) burst(p.cx, p.curTop, 0.5, 14, { color: 0x8fe8ff, speed: 3 }); }
        p.mesh.visible = solid ? (!warn || Math.sin(tw * 28) > -0.3) : (t > p.period - 0.5 && Math.sin(tw * 18) > 0.4);
      } else if (p.kind === 'unstable') {
        if (p.state === 'idle') {
          if (mode === 'play' && P.grounded && P.ground === p) {
            p.timer += dt; p.mesh.position.x = p.cx + Math.sin(tw * 60) * 0.05 * Math.min(1, p.timer * 2);
            if (p.timer > 0.65) { p.state = 'fall'; p.solid = false; p.fv = 0; p.rt = 0; AUD.sfx('land'); burst(p.cx, p.curTop, 0.5, 20, { color: 0xc89060, speed: 4 }); }
          } else { p.timer = Math.max(0, p.timer - dt * 0.6); p.mesh.position.x = p.cx; }
        } else if (p.state === 'fall') {
          p.fv += 30 * dt; p.curTop -= p.fv * dt; p.rt += dt; p.mesh.position.y = p.curTop; if (p.rt > 3.2) { p.state = 'idle'; p.solid = true; p.curTop = p.top; p.timer = 0; p.mesh.position.set(p.cx, p.top, 0); burst(p.cx, p.top + 0.3, 0.5, 14, { color: 0x8fe8ff, speed: 3 }); }
        }
      }
      if (P.grounded && P.ground === p && mode === 'play') { P.x += p.dx; P.y = p.curTop; }
    }
  }

  function stepPlayer(dt) {
    const dirIn = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), target = dirIn * PH.VMAX;
    if (P.hurtT > 0) P.hurtT -= dt;
    if (P.hurtT <= 0.2) P.vx = approach(P.vx, target, (P.grounded ? (dirIn ? 62 : 75) : 30) * dt);
    if (dirIn && P.hurtT <= 0) P.face = dirIn;
    P.jumpBuf -= dt; P.coyote -= dt; if (P.invul > 0) P.invul -= dt; if (P.landT > 0) P.landT -= dt;
    // jumping
    if (P.jumpBuf > 0) {
      if (P.grounded) { P.vy = PH.JV; P.grounded = false; P.ground = null; P.jumpsUsed = 1; P.coyoteOK = false; P.jumpBuf = 0; AUD.sfx('jump'); burst(P.x, P.y + 0.1, 0.5, 6, { color: 0xffffff, speed: 2, grav: 0, size: 0.2 }); }
      else if (P.coyote > 0 && P.coyoteOK) { P.vy = PH.JV; P.coyoteOK = false; P.jumpsUsed = 1; P.jumpBuf = 0; AUD.sfx('jump'); }
      else if (P.jumpsUsed < 2) { P.vy = PH.DJV; P.jumpsUsed = 2; P.jumpBuf = 0; AUD.sfx('doublejump'); burst(P.x, P.y + 0.6, 0.5, 16, { color: W.glow, speed: 4, grav: 1 }); }
    }
    const prevY = P.y;
    if (P.grounded) {
      P.vy = 0; P.x += P.vx * dt; const g = P.ground;
      if (!g || !g.solid || P.x < g.x0 - PH.EDGE || P.x > g.x1 + PH.EDGE) { P.grounded = false; P.ground = null; P.coyote = 0.1; P.coyoteOK = true; P.jumpsUsed = 1; }
      else P.y = g.curTop;
    }
    if (!P.grounded) {
      P.vy = Math.max(P.vy - PH.G * dt, -24); P.x += P.vx * dt; P.y += P.vy * dt;
      if (P.vy <= 0) {
        let best = null;
        for (const p of L.platforms) { if (!p.solid) continue; if (P.x >= p.x0 - PH.EDGE && P.x <= p.x1 + PH.EDGE && prevY >= p.prevTop - 0.08 && P.y <= p.curTop + 1e-4 && (!best || p.curTop > best.curTop)) best = p; }
        if (best) { const impact = -P.vy; P.y = best.curTop; P.vy = 0; P.grounded = true; P.ground = best; P.jumpsUsed = 0; P.coyoteOK = false; if (impact > 7) { P.landT = 0.16; AUD.sfx('land'); burst(P.x, P.y + 0.05, 0.5, 9, { color: 0xdde6ff, speed: 3, grav: 1, size: 0.22 }); } }
      }
    }
    P.x = clamp(P.x, L.minX, L.maxX);
    if (P.y < L.deathY) { respawn(); }
    if (Math.abs(P.vx) > 3 && P.grounded) AUD.sfx('step');
  }

  function updateHazards(dt) {
    const px = P.x, py = P.y + 0.85;
    for (const h of L.hazards) {
      if (h.type === 'robot') {
        if (h.dead) continue; h.x += h.dir * h.speed * dt; if (h.x > h.max) { h.x = h.max; h.dir = -1; } if (h.x < h.min) { h.x = h.min; h.dir = 1; }
        h.spr.position.set(h.x, h.y, 0.3); h.spr.scale.x = Math.abs(h.spr.scale.x) * (h.dir > 0 ? 1 : -1); h.spr.position.y = h.y + Math.abs(Math.sin(tw * 9)) * 0.05;
        if (mode === 'play') { const dx = px - h.x, dy = py - (h.y + 0.7); if (Math.abs(dx) < 0.95 && Math.abs(dy) < 1.15) { if (P.vy < -1 && P.y > h.y + 0.75) { h.dead = true; h.spr.visible = false; P.vy = 11; P.jumpsUsed = 1; burst(h.x, h.y + 0.7, 0.5, 24, { color: 0xffc040, speed: 6 }); AUD.sfx('coin'); } else hurt(Math.sign(dx) * -1 || 1); } }
      } else if (h.type === 'slime') {
        if (h.dead) continue; h.x += h.dir * h.speed * dt; if (h.x > h.max) { h.x = h.max; h.dir = -1; } if (h.x < h.min) { h.x = h.min; h.dir = 1; }
        const hop = Math.abs(Math.sin(tw * 3.2 + h.ph)) * h.hop, sq = 1 + (hop < 0.12 ? 0.12 : 0);
        h.spr.position.set(h.x, h.y + hop, 0.3); h.spr.scale.x = Math.abs(h.spr.scale.x) * (h.dir > 0 ? 1 : -1);
        if (mode === 'play') { const dx = px - h.x, dy = py - (h.y + hop + 0.6); if (Math.abs(dx) < 0.85 && Math.abs(dy) < 1.05) { if (P.vy < -1 && P.y > h.y + hop + 0.6) { h.dead = true; h.spr.visible = false; P.vy = 11; P.jumpsUsed = 1; burst(h.x, h.y + 0.6, 0.5, 24, { color: 0x7dff8a, speed: 6 }); AUD.sfx('coin'); } else hurt(Math.sign(-dx) || 1); } }
      } else if (h.type === 'meteor') {
        const t = (tw + h.phase) % h.period, WARN = 1.0, FALL = 0.4, H = 11;
        h.mark.material.opacity = t < WARN ? 0.25 + 0.45 * Math.abs(Math.sin(tw * 14)) : 0; h.mark.scale.setScalar(t < WARN ? 1.25 - 0.25 * (t / WARN) : 1);
        const falling = t >= WARN && t < WARN + FALL; h.spr.visible = h.gl.visible = falling;
        if (falling) { const k = (t - WARN) / FALL, my = h.y + 0.8 + H * (1 - k * k); h.spr.position.set(h.x, my, 0.3); h.gl.position.set(h.x, my, 0.2); h.spr.material.rotation = tw * 6; h.cy = my;
          if (mode === 'play') { const dx = px - h.x, dy = py - my; if (dx * dx + dy * dy < (h.r + 0.45) * (h.r + 0.45)) hurt(Math.sign(-dx) || 1); } }
        if (!h.hit && t >= WARN + FALL) { h.hit = true; burst(h.x, h.y + 0.3, 0.5, 26, { color: 0xff7a2a, speed: 6, life: 0.7 }); camShake = Math.max(camShake, 0.08); if (Math.abs(P.x - h.x) < 14) AUD.sfx('land'); if (mode === 'play' && Math.abs(P.x - h.x) < 1.0 && P.y < h.y + 0.8) hurt(P.x < h.x ? 1 : -1); }
        if (t < WARN) h.hit = false;
      } else if (h.type === 'spinner') {
        for (let k = 0; k < h.n; k++) {
          const a = tw * h.speed + h.phase + k * Math.PI * 2 / h.n, ox = h.x + Math.cos(a) * h.len, oy = h.y + Math.sin(a) * h.len, o = h.orbs[k];
          o.sp.position.set(ox, oy, 0.3); o.g.position.set(ox, oy, 0.2); o.g.material.opacity = 0.35 + Math.sin(tw * 14 + k) * 0.2;
          if (mode === 'play') { const dx = px - ox, dy = py - oy; if (dx * dx + dy * dy * 0.7 < (h.r + 0.42) * (h.r + 0.42)) hurt(Math.sign(-dx) || 1); }
        }
      } else if (h.type === 'orb') {
        const ox = h.x + Math.sin(tw * h.speed + h.phase) * (h.ax || 0), oy = h.y + Math.sin(tw * h.speed * 1.3 + h.phase) * h.ay; h.cx = ox; h.cy = oy; h.spr.position.set(ox, oy, 0.3); h.gl.position.set(ox, oy, 0.2); h.gl.material.opacity = 0.35 + Math.sin(tw * 14 + h.phase) * 0.2;
        if (mode === 'play') { const dx = px - ox, dy = py - oy; if (dx * dx + dy * dy * 0.7 < (h.r + 0.42) * (h.r + 0.42)) hurt(Math.sign(-dx) || 1); }
      } else if (h.type === 'asteroid') {
        const ox = h.x + Math.sin(tw * h.speed + h.phase) * (h.ax || 0), oy = h.y + Math.sin(tw * h.speed * 1.2 + h.phase) * h.ay; h.cx = ox; h.cy = oy; h.spr.position.set(ox, oy, 0.3); h.spr.material.rotation = tw * 0.5 * (h.phase > 3 ? 1 : -1);
        if (mode === 'play') { const dx = px - ox, dy = py - oy; if (dx * dx + dy * dy < (h.r * 0.85 + 0.42) * (h.r * 0.85 + 0.42)) hurt(Math.sign(-dx) || 1); }
      } else if (h.type === 'spike') {
        if (mode === 'play' && Math.abs(P.x - h.x) < h.w / 2 - 0.1 + 0.25 && P.y < h.y + h.h && P.y + 1.4 > h.y) hurt(P.x < h.x ? 1 : -1);
      } else if (h.type === 'barrier') {
        const t = (tw + h.phase) % h.period, on = t < h.on, warn = !on && t > h.period - 0.55; h.active = on;
        h.panel.material.opacity = on ? 0.62 + Math.sin(tw * 30) * 0.12 : warn ? (Math.sin(tw * 40) > 0 ? 0.3 : 0.05) : 0.06; h.panel.material.color.set(on ? 0xff3fa4 : 0x45e8ff);
        if (mode === 'play' && on && Math.abs(P.x - h.x) < 0.5 && P.y < h.y + h.h && P.y + 1.5 > h.y) hurt(P.x < h.x ? 1 : -1);
      }
    }
    if (mode !== 'play') return;
    for (const it of L.items) {
      if (it.taken) continue; it.spr.position.y = it.y + Math.sin(tw * 3 + it.ph) * 0.12; it.gl.position.y = it.spr.position.y;
      const k = 1 + Math.sin(tw * 5 + it.ph) * 0.06, d = SPR[it.type]; it.spr.scale.set(d[1] * (ASPECT[d[0]] || 1) * k, d[1] * k, 1); it.gl.material.opacity = 0.45 + Math.sin(tw * 4 + it.ph) * 0.2;
      const dx = px - it.x, dy = py - it.y; if (dx * dx + dy * dy < 1.0) collect(it);
    }
    for (const c of L.checkpoints) { if (!c.active && P.x > c.x - 0.3 && P.grounded) { activateCheckpointVisual(c); P.resp = { x: c.x, y: c.y, plat: c.plat }; AUD.sfx('checkpoint'); toast('✔ Checkpoint reached', 1400); } }
    if (!bossActive && P.x > L.arena.trigger && P.grounded && P.ground && P.ground.id === L.arena.id) startBoss();
  }

  // ------------------------------------------------------------------ animation of the world (runs in every non-paused mode)
  function updateWorldVisuals(dt) {
    for (const r of L.rocks) { if (r.userData.atom) { r.rotation.y += dt * 0.5; r.children.forEach(c => { if (c.userData.orbit) { const o = c.userData.orbit, a = tw * (1.4 + o.k * 0.6) + o.k * 2; c.position.set(Math.cos(a) * o.r, Math.sin(a) * o.r * 0.55, Math.sin(a) * o.r * 0.4); } }); } else { r.rotation.x += r.userData.spin * dt; r.rotation.y += r.userData.spin * dt * 0.7; } }
    for (const c of L.checkpoints) { if (c.active) { c.ring.rotation.z += dt * 2; c.ring.scale.setScalar(1 + Math.sin(tw * 4) * 0.08); } }
    if (L.arena && levelGroup) { const am = platById(L.arena.id); if (am && am.mesh.userData.ring) am.mesh.userData.ring.rotation.z += dt * 0.15; }
    if (L.portal) { if (portalOn) { L.portal.material.rotation += dt * 1.6; L.portal.material.opacity = 1; L.portal.material.color.set(0xffffff); L.portalGlow.material.opacity = 0.7 + Math.sin(tw * 5) * 0.2; } else { L.portal.material.opacity = 0.35; } }
    // professor Shady
    if (shady) {
      const t = tw; let o = { attack: bossAttackT > 0, hurt: bossHurt > 0 };
      if (bossAnim) { const a = bossAnim; a.t += dt; if (a.type === 'defeat') { o = { hurt: true, rise: a.t * 1.6, spin: a.t * 5, scale: Math.max(0.01, 1 - a.t / 3.4), fade: Math.max(0, 1 - a.t / 2.6) }; if (Math.random() < 0.5) burst(shady.root.position.x + (Math.random() - 0.5) * 3, shady.root.position.y + 1 + Math.random() * 3 + a.t, 0.5, 16, { color: [W.attack.color, 0xffd34d, 0xffffff, 0xff7ac8][Math.floor(Math.random() * 4)], speed: 7, life: 1.1 }); if (a.t > 3.4) { shady.root.visible = false; bossAnim = null; } } else if (a.type === 'retreat') { o = { hurt: true, rise: a.t * 0.7, scale: Math.max(0.01, 1 - a.t / 2.2), fade: Math.max(0, 1 - a.t / 2) }; if (a.t > 2.2) { shady.root.visible = false; bossAnim = null; } } }
      shady.update(t, o); if (bossHurt > 0) bossHurt -= dt; if (bossAttackT > 0) bossAttackT -= dt;
      shady.light.intensity = 18 + Math.sin(t * 3) * 4 + (bossAttackT > 0 ? 25 : 0);
    }
    ambTimer -= dt; if (ambTimer <= 0) { ambTimer = 0.12; burst(camera.position.x + (Math.random() - 0.5) * 30, camera.position.y + (Math.random() - 0.4) * 14, -2 - Math.random() * 6, 1, { color: Math.random() < 0.5 ? W.glow : W.accent, speed: 0.4, life: 4, size: 0.14, grav: -0.05, spread: 0.1 }); }
  }

  function playerAnimState() {
    if (mode === 'complete') return 'victory'; if (mode !== 'play' && mode !== 'bossintro' && mode !== 'quiz') return 'idle';
    if (!P.grounded) return P.vy > 0.5 ? (P.jumpsUsed >= 2 ? 'double' : 'jump') : 'fall';
    if (P.landT > 0) return 'land'; const a = Math.abs(P.vx); return a > 5.4 ? 'run' : a > 0.7 ? 'walk' : 'idle';
  }

  function updateCamera(dt) {
    const asp = camera.aspect; let tx, ty, tz = 15.5 * Math.max(1, 1.55 / asp), look = 1.0;
    if (mode === 'bossintro' || mode === 'quiz' || mode === 'complete') {
      const A = L.arena, narrow = window.innerWidth < 800; tx = (P.x + bossGoal.x) / 2 + (narrow ? 0 : -6.5); ty = A.top + (narrow ? 1.0 : 3.3); tz = narrow ? 31 : 26 * Math.max(1, 1.4 / asp); look = narrow ? -4.2 : 0.6;
    } else if (mode === 'play') {
      tx = P.x + P.face * 2.6; ty = (P.grounded ? P.y : (P.ground ? P.ground.curTop : camY - 3.4)) * 0.8 + P.y * 0.2 + 3.4;
    } else { tx = P.x + 5 + Math.sin(tw * 0.2) * 3; ty = P.y + 3.6; }
    const kx = Math.min(1, dt * (mode === 'play' ? 3.6 : 1.6)), ky = Math.min(1, dt * 2.4);
    camX += (tx - camX) * kx; camY += (ty - camY) * ky; camZ += (tz - camZ) * Math.min(1, dt * 1.6);
    camShake = Math.max(0, camShake - dt * 1.6); const sh = camShake * 0.35;
    camera.position.set(camX + (Math.random() - 0.5) * sh, camY + (Math.random() - 0.5) * sh, camZ); camera.lookAt(camX, camY - 1.4 + look - 1.0 + (mode === 'play' ? 0 : 0), 0);
    applyBackgroundCrop(L.length > 0 ? (camX + 10) / (L.length + 20) : 0);
    bgTex.offset.y = (1 - bgTex.repeat.y) * clamp(0.5 - (camY - 4) / 60, 0, 1);
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (mode === 'paused' || mode === 'loading' || !L) { renderer.render(scene, camera); return; }
    tw += dt;
    if (S && (mode === 'play' || mode === 'bossintro' || mode === 'quiz' || mode === 'complete')) { S.totalTime += dt; hudTimer -= dt; saveTimer += dt; if (hudTimer <= 0) { hudTimer = 0.25; updateHUD(true); } if (saveTimer > 6 && saveDirty) { saveTimer = 0; saveDirty = false; save(); } }
    updateMovers(dt);
    if (mode === 'play') { stepPlayer(dt); }
    else if (mode === 'bossintro') { const tx = bossGoal.x - 8.5; if (Math.abs(P.x - tx) > 0.15) { const d = Math.sign(tx - P.x); P.vx = approach(P.vx, d * 6, 60 * dt); P.face = d; P.x += P.vx * dt; if (P.grounded) P.y = P.ground ? P.ground.curTop : P.y; if (P.x > tx && d > 0 || P.x < tx && d < 0) P.x = tx; AUD.sfx('step'); } else { P.vx = 0; P.face = 1; if (!bossAnim && !bossAnim_shown) showBossIntro(); } }
    else { P.vx = approach(P.vx, 0, 60 * dt); }
    updateHazards(dt);
    if (mode !== 'quiz' && mode !== 'bossintro' && mode !== 'complete') updateAliens(dt); else if (AL.shield) AL.shield.visible = false;
    if (mode === 'quiz' && !Q.answered) tickQuestion(dt);
    updateWorldVisuals(dt);
    // player model
    if (ninja) {
      ninja.root.position.set(P.x, P.y, 0); const st = playerAnimState(); ninja.update(st, dt, { dir: P.face, speed: Math.abs(P.vx) / PH.VMAX, time: tw, grounded: P.grounded });
      ninja.root.visible = P.invul > 0 && mode === 'play' ? Math.sin(tw * 40) > -0.3 : true;
      playerLight.position.set(P.x, P.y + 2.2, 3); sun.position.set(P.x + 7, P.y + 14, 11); sun.target.position.set(P.x, P.y, 0); sun.target.updateMatrixWorld();
    }
    updateParticles(dt); updateCamera(dt);
    renderer.render(scene, camera);
  }

  // ------------------------------------------------------------------ boss battle + chemistry questions
  let Q = { list: [], i: 0, correct: 0, elapsed: 0, answered: false, cur: null, order: [], limit: 45, worldCorrect: 0, worldPts: 0 }, bossAnim_shown = false;
  function startBoss() {
    bossActive = true; bossAnim_shown = false; mode = 'bossintro'; inp.left = inp.right = inp.jump = false; AUD.sfx('bossIntro'); camShake = 0.6;
    $('#touch').style.display = 'none'; banner('PROFESSOR SHADY', W.guardian, 2600); burst(bossGoal.x, L.arena.top + 3, 0.5, 60, { color: W.attack.color, speed: 9, life: 1.3 });
  }
  function showBossIntro() {
    bossAnim_shown = true;
    modal('<h2>' + bossIconHTML(true) + ' Professor Shady</h2><p style="font-size:17px;line-height:1.5;margin:6px 0 4px">“Welcome, Chemistry Ninja! Are you ready to prove your scientific knowledge?”</p><p style="color:var(--muted);font-size:13px">' + esc(W.guardian) + ' has taken ' + esc(W.stolen) + '. Answer <b>5 chemistry questions</b> – each correct answer weakens the Science Wizard by 20%.</p>',
      [{ label: "⚡ I'm ready!", cls: 'gold', fn: () => { closeModal(); startQuestions(); } }]);
  }
  function startQuestions() {
    Q.list = QUESTIONS.filter(q => q.world === curWorld + 1); Q.i = -1; Q.worldCorrect = 0; Q.worldPts = 0; Q.correct = 0;
    if (!practice) Q.list.forEach(q => { if (S.answers[q.id] && S.answers[q.id].correct) Q.correct++; });
    $('#bossbar').classList.remove('hidden'); setBossHP(); $('#quiz').classList.remove('hidden'); mode = 'quiz'; nextQuestion();
  }
  const bossHP = () => Math.max(0, 100 - Q.correct * 20);
  function setBossHP() { const v = bossHP() + '%'; $('#bossfill').style.width = v; $('#q-bossfill').style.width = v; $('#bosspct').textContent = v; }
  function nextQuestion() {
    let i = Q.i + 1; if (!practice) while (i < Q.list.length && S.answers[Q.list[i].id]) i++;
    if (i >= Q.list.length) { finishBoss(); return; } Q.i = i; showQuestion();
  }
  function showQuestion() {
    const q = Q.list[Q.i]; Q.cur = q; Q.answered = false; Q.elapsed = 0; Q.limit = QS.secondsPerQuestion;
    Q.order = q.options.map((_, i) => i); if (QS.shuffleOptions && q.type !== 'tf') shuffle(Q.order);
    $('#q-world').textContent = 'World ' + (curWorld + 1) + ' · ' + W.name; $('#q-num').textContent = 'Question ' + (Q.i + 1) + '/5'; $('#q-type').textContent = TYPE_LABEL[q.type] || 'Question';
    $('#q-pips').innerHTML = Q.list.map((x, k) => { const a = !practice && S.answers[x.id]; return '<i class="' + (k === Q.i ? 'now' : a ? (a.correct ? 'ok' : 'bad') : (k < Q.i ? (Q.pipRes && Q.pipRes[k] ? 'ok' : 'bad') : '')) + '"></i>'; }).join('');
    $('#q-text').textContent = q.q; const box = $('#q-options'); box.innerHTML = '';
    Q.order.forEach((oi, slot) => { const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = '<span class="k">' + (q.type === 'tf' ? (oi === 0 ? '✔' : '✖') : LETTERS[slot]) + '</span><span>' + esc(q.options[oi]) + '</span>'; b.onclick = () => { AUD.init(); answerQuestion(slot); }; box.appendChild(b); });
    const fb = $('#q-feedback'); fb.classList.add('hidden'); fb.innerHTML = ''; $('.holo').scrollTop = 0; setTimerUI(); $('.ring').classList.remove('low');
  }
  function setTimerUI() { const left = Math.max(0, Q.limit - Q.elapsed); $('#timer-num').textContent = Math.ceil(left); $('#timer-arc').style.strokeDashoffset = (106.8 * (1 - left / Q.limit)).toFixed(1); $('.ring').classList.toggle('low', left <= 10); }
  let lastTickSec = -1;
  function tickQuestion(dt) {
    Q.elapsed += dt; setTimerUI(); const left = Math.ceil(Q.limit - Q.elapsed); if (left <= 5 && left !== lastTickSec && left > 0) { lastTickSec = left; AUD.sfx('tick'); }
    if (Q.elapsed >= Q.limit) answerQuestion(-1);
  }
  function answerQuestion(slot) {
    if (Q.answered) return; Q.answered = true; const q = Q.cur, sel = slot < 0 ? -1 : Q.order[slot], ok = sel === q.answer, time = Math.round(Math.min(Q.elapsed, Q.limit) * 10) / 10;
    Q.pipRes = Q.pipRes || []; Q.pipRes[Q.i] = ok;
    if (!practice) { S.answers[q.id] = { sel, selText: sel >= 0 ? q.options[sel] : null, correct: ok, time, timeout: slot < 0, world: curWorld }; }
    $$('.opt').forEach((b, k) => { b.disabled = true; if (Q.order[k] === q.answer) b.classList.add('right'); else if (k === slot) b.classList.add('wrong'); });
    const fb = $('#q-feedback'); fb.classList.remove('hidden'); fb.className = ok ? 'good' : 'bad';
    const last = Q.list.every((x, k) => k <= Q.i || (!practice && S.answers[x.id])) && true;
    const isLast = (() => { let j = Q.i + 1; if (!practice) while (j < Q.list.length && S.answers[Q.list[j].id]) j++; return j >= Q.list.length; })();
    if (ok) {
      Q.correct++; Q.worldCorrect++; Q.worldPts += 10; AUD.sfx('correct'); AUD.sfx('bossHit'); bossHurt = 1.0; flash(0x3dff8f, 0.25); burst(shady.root.position.x, shady.root.position.y + 3, 0.5, 40, { color: W.attack.color, speed: 7 }); burst(P.x, P.y + 1, 0.5, 30, { color: 0x3dff8f, speed: 5, up: 2 });
      fb.innerHTML = '<h4>EXCELLENT! SCIENCE MASTER!</h4><p>' + esc(q.explanation) + '</p><p><b>' + (practice ? 'Practice mode – no points.' : '+10 points') + '</b> · Professor Shady loses 20% of his power!</p>';
    } else {
      if (!practice || true) setEnergy(S.energy - 1); AUD.sfx('wrong'); AUD.sfx('bossAttack'); bossAttackT = 1.2; camShake = 0.6; flash(0xff2d55, 0.3); fireBossAttack();
      fb.innerHTML = '<h4>NOT QUITE! KEEP LEARNING!</h4>' + (slot < 0 ? '<p><b>⏱ Time’s up!</b></p>' : '') + '<p>The correct answer is: <b>' + esc(q.options[q.answer]) + '</b></p><p>' + esc(q.explanation) + '</p><p><b>−1 energy</b> – you’ve got this, keep going!</p>';
    }
    const nb = document.createElement('button'); nb.className = 'btn gold'; nb.style.cssText = 'display:block;width:100%;margin:10px 0 2px'; nb.textContent = isLast ? 'Face the final result ▶' : 'Next question ▶';
    nb.onclick = () => { AUD.init(); AUD.sfx('click'); nextQuestion(); }; fb.appendChild(nb); setBossHP(); updateHUD(); save(); $('.holo').scrollTop = 9999;
  }
  function fireBossAttack() {
    const o = shady.orb.getWorldPosition(new T.Vector3()), tx = P.x, ty = P.y + 1.0, col = W.attack.color, n = 26;
    for (let k = 0; k < n; k++) setTimeout(() => { const t = k / n; burst(o.x + (tx - o.x) * t, o.y + (ty - o.y) * t + Math.sin(t * Math.PI) * 1.2, 0.8, 5, { color: col, speed: 1.5, life: 0.6, size: 0.4, grav: 0 }); if (k === n - 1) { burst(tx, ty, 0.6, 50, { color: col, speed: 8, life: 0.8 }); camShake = 0.7; } }, k * 22);
  }
  function finishBoss() {
    $('#quiz').classList.add('hidden'); const perfect = bossHP() === 0; mode = 'complete'; AUD.sfx(perfect ? 'bossDefeat' : 'levelComplete'); camShake = 0.5;
    bossAnim = { type: perfect ? 'defeat' : 'retreat', t: 0 }; if (!perfect) toast('Professor Shady retreats… impressed by your effort!', 2600);
    flash(0xffffff, 0.5); portalOn = true; AUD.sfx('portal'); bossDefeated = true;
    setTimeout(showWorldComplete, perfect ? 3200 : 2400);
  }
  function showWorldComplete() {
    let wc = 0, wp = 0; QUESTIONS.filter(q => q.world === curWorld + 1).forEach(q => { const a = S.answers[q.id]; if (a && a.correct) { wc++; wp += 10; } });
    const first = !practice && !S.completed[curWorld], last = curWorld === WORLD_COUNT - 1;
    if (first) { S.completed[curWorld] = true; S.bonus += 20; if (curWorld === S.worldIdx) S.worldIdx = Math.min(curWorld + 1, WORLD_COUNT - 1); save(); }
    $('#bossbar').classList.add('hidden'); renderMap(); updateHUD();
    const allDone = S.completed.every(Boolean);
    modal('<h2>🌟 World ' + (curWorld + 1) + ' Complete!</h2><p style="color:var(--gold);font-family:var(--disp)">' + esc(W.name) + ' restored</p><div class="stat-rows"><div><span>Questions correct</span><b>' + wc + ' / 5</b></div><div><span>Question points</span><b>' + wp + '</b></div><div><span>Boss completion bonus</span><b>' + (first ? '+20' : practice ? 'practice' : '+20') + '</b></div><div><span>Total score</span><b>' + stats().points + '</b></div></div>' + (allDone ? '<p>All six worlds are restored!</p>' : ''),
      [{ label: allDone ? '🏆 See my results' : (practice ? '↩ Back to my adventure' : 'Enter the portal ▶'), cls: 'gold', fn: () => { closeModal(); AUD.sfx('portal'); if (allDone && !practice) showResults(); else if (practice) startWorld(S.worldIdx); else startWorld(S.worldIdx); } }]);
    if (last && !practice) AUD.sfx('levelComplete');
  }

  // ------------------------------------------------------------------ UI helpers
  function showScreen(name) {
    $$('.screen').forEach(s => s.classList.remove('active')); const el = $('#screen-' + name); if (el) el.classList.add('active');
    mode = name; if (name === 'menu') { const sv = loadSave(); $('#btn-rename').style.display = sv ? '' : 'none'; $('#welcome').textContent = sv ? 'Welcome back, ' + sv.name + '!' : ''; $('#btn-continue').style.display = sv ? '' : 'none'; if (sv) $('#btn-continue').textContent = '▶ Continue · World ' + (sv.completed.every(Boolean) ? 6 : sv.worldIdx + 1) + ' · ' + sv.name; }
    setHUDVisible(false); $('#quiz').classList.add('hidden');
    if (name === 'select') startCardAnim(); else stopCardAnim();
    if (name === 'menu' || name === 'select' || name === 'help') { document.body.classList.add('no-game'); }
    if (name === 'results' || name === 'review') { document.body.classList.add('no-game'); }
  }
  function setHUDVisible(v) { $('#hud').classList.toggle('hidden', !v); if (v) { $$('.screen').forEach(s => s.classList.remove('active')); document.body.classList.remove('no-game'); } }
  function modal(html, buttons) {
    const b = $('#modal-body'); b.innerHTML = html; (buttons || []).forEach(x => { const btn = document.createElement('button'); btn.className = 'btn ' + (x.cls || ''); btn.textContent = x.label; btn.onclick = () => { AUD.init(); AUD.sfx('click'); x.fn && x.fn(); }; b.appendChild(btn); });
    const c = document.createElement('p'); c.className = 'copy'; c.innerHTML = '© 2026 Shady Shalaby – All Rights Reserved.'; b.appendChild(c); $('#modal').classList.remove('hidden');
  }
  function closeModal() { $('#modal').classList.add('hidden'); }
  function setSoundLabels() { const t = AUD.on ? '🔊 Sound: ON' : '🔇 Sound: OFF'; $('#btn-sound-menu').textContent = t; $('#btn-sound-pause').textContent = t; $('#btn-sound-hud').textContent = AUD.on ? '🔊' : '🔇'; $('#vol-music').value = AUD.musicVol; $('#vol-sfx').value = AUD.sfxVol; }
  function toggleSound() { AUD.init(); AUD.setOn(!AUD.on); setSoundLabels(); if (AUD.on) AUD.sfx('click'); }

  function renderMap() {
    const m = $('#map'); m.innerHTML = ''; if (!S) return;
    LV.WORLDS.forEach((w, i) => {
      if (i) { const l = document.createElement('div'); l.className = 'link' + (S.completed[i - 1] ? ' done' : ''); m.appendChild(l); }
      const st = S.completed[i] ? 'done' : (i === S.worldIdx ? 'cur' : 'lock'), n = document.createElement('button'); n.className = 'node ' + st; n.title = w.name + (st === 'lock' ? ' (locked)' : '');
      n.innerHTML = '<span class="dot">' + (st === 'done' ? '✔' : st === 'lock' ? '🔒' : (i + 1)) + '</span><span class="lbl">' + esc(w.short) + '</span>'; n.onclick = () => mapClick(i); m.appendChild(n);
    });
  }
  function mapClick(i) {
    AUD.init();
    if (i > S.worldIdx || (i > 0 && !S.completed[i - 1] && i !== S.worldIdx)) { AUD.sfx('wrong'); toast('🔒 ' + LV.WORLDS[i].name + ' is locked – finish the earlier worlds first!', 2400); return; }
    if (i === curWorld && !practice) { toast('You are exploring ' + LV.WORLDS[i].name + ' right now!', 1800); return; }
    if (mode !== 'play') return;
    const prac = S.completed[i];
    mode = 'paused'; modal('<h2>Travel to ' + esc(LV.WORLDS[i].name) + '?</h2><p style="color:var(--muted)">' + (prac ? 'You have already completed this world. You can revisit it in <b>practice mode</b> (no points are added).' : 'Your exploration of the current world will restart from the beginning.') + '</p>', [
      { label: 'Travel ▶', cls: 'gold', fn: () => { closeModal(); startWorld(i); } }, { label: 'Stay here', cls: 'ghost', fn: () => { closeModal(); mode = 'play'; } }]);
  }
  function updateHUD() {
    if (!S) return; const st = stats(), N = MODELS.NINJAS[S.charKey];
    $('#hud-name').textContent = S.name; $('#hud-char').textContent = N.name; $('#hud-world').textContent = (curWorld + 1) + '/' + WORLD_COUNT + ' · ' + LV.WORLDS[curWorld].name + (practice ? ' (practice)' : '');
    $('#hud-q').textContent = st.answered + '/30'; $('#hud-score').textContent = st.points; $('#hud-stars').textContent = '⭐ ' + S.stars; $('#hud-time').textContent = fmtTime(S.totalTime);
    let e = ''; for (let i = 0; i < 5; i++) e += '<span class="pipE' + (i < S.energy ? '' : ' off') + '"></span>'; $('#hud-energy').innerHTML = e;
    const head = ASSETS.char[S.charKey] && ASSETS.char[S.charKey].head; if (head && $('#hud-head').getAttribute('src') !== head) $('#hud-head').src = head;
  }

  // ------------------------------------------------------------------ flow: new / continue / world start
  function startWorld(idx, fromMenu) {
    AUD.init(); closeModal(); $('#quiz').classList.add('hidden'); $('#bossbar').classList.add('hidden'); $('#pause').classList.add('hidden');
    practice = !!(S.completed[idx] && idx !== S.worldIdx) || (S.completed[idx] && S.completed.every(Boolean));
    if (S.completed[idx] && !practice) practice = false;
    if (S.energy < 3) S.energy = 3;
    buildWorld(idx); renderMap(); updateHUD(); mode = 'play'; Q.pipRes = []; inp.left = inp.right = inp.jump = false; $('#touch').style.display = '';
    AUD.startMusic(idx); banner('WORLD ' + (idx + 1) + ' · ' + W.name.toUpperCase(), W.guardian + ' has stolen ' + W.stolen + '!', 3800); save();
  }
  function newAdventure() {
    const go = () => { showScreen('select'); const sv = loadSave(); $('#player-name').value = sv ? sv.name : ''; $('#name-hint').textContent = 'Your name appears on your score and certificate.'; $('#name-hint').classList.remove('err'); setTimeout(() => { try { $('#player-name').focus(); } catch (e) { } }, 60); selectChar(sv ? sv.charKey : 'orange'); };
    if (loadSave()) { modal('<h2>Start a new adventure?</h2><p style="color:var(--muted)">Your saved progress will be replaced.</p>', [{ label: 'Yes, start new', cls: 'gold', fn: () => { closeModal(); go(); } }, { label: 'Cancel', cls: 'ghost', fn: closeModal }]); } else go();
  }
  let selChar = 'orange';
  function selectChar(k) {
    selChar = k; AUD.sfx('click'); $$('.char-card').forEach(c => c.classList.toggle('sel', c.dataset.k === k)); const N = MODELS.NINJAS[k];
    $('#char-detail').innerHTML = '<b>' + esc(N.name) + '</b> · ' + esc(N.role) + (k === 'orange' ? ' · the main playable hero' : '') + '. You keep this ninja for the whole adventure.';
  }
  let cardTimer = null;
  function startCardAnim() {
    stopCardAnim(); const poses = ['idle', 'walk', 'run', 'jump', 'land', 'victory']; let n = 0;
    cardTimer = setInterval(() => { n++; $$('.char-card').forEach(c => { if (!(c.classList.contains('sel') || c.matches(':hover'))) return; const set = ASSETS.char[c.dataset.k]; let p = poses[n % poses.length]; if (!set[p]) p = p === 'victory' ? 'face_smile' : 'idle'; if (set[p]) c.querySelector('img').src = set[p]; }); }, 450);
  }
  function stopCardAnim() { if (cardTimer) clearInterval(cardTimer); cardTimer = null; }
  function buildSelect() {
    const g = $('#char-grid'); g.innerHTML = '';
    CHAR_KEYS.forEach(k => { const N = MODELS.NINJAS[k], d = document.createElement('div'); d.className = 'char-card'; d.dataset.k = k; d.innerHTML = '<div class="sprite"><img alt="' + esc(N.name) + '" src="' + (ASSETS.char[k] ? ASSETS.char[k].idle : '') + '"></div><b>' + esc(N.name) + '</b><small>' + esc(N.role) + '</small>'; d.onclick = () => selectChar(k); g.appendChild(d); });
  }
  function startAdventure() {
    AUD.init(); const name = ($('#player-name').value || '').trim().replace(/\s+/g, ' ');
    if (!name) { const i = $('#player-name'), hn = $('#name-hint'); hn.textContent = 'Please type your name first 🙂'; hn.classList.add('err'); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); i.focus(); return; }
    S = freshState(name, selChar); save(); startWorld(0);
  }
  function continueAdventure() {
    AUD.init(); const sv = loadSave(); if (!sv) { newAdventure(); return; } S = sv; buildQuestions(S.plan); if (S.completed.every(Boolean)) { showResults(); return; } startWorld(S.worldIdx);
  }

  // ------------------------------------------------------------------ pause
  function pauseGame() { if (mode !== 'play') return; mode = 'paused'; $('#pause').classList.remove('hidden'); setSoundLabels(); save(); }
  function resumeGame() { if (mode !== 'paused') return; mode = 'play'; $('#pause').classList.add('hidden'); clock.getDelta(); }
  function restartCheckpoint() { if (mode === 'play' || mode === 'paused') { if (mode === 'paused') resumeGame(); respawn(); } }

  // ------------------------------------------------------------------ results, review, download
  function perfMsg(acc) { return acc >= 90 ? 'Chemistry Legend!' : acc >= 75 ? 'Excellent Science Ninja!' : acc >= 60 ? 'Great Scientific Explorer!' : 'Keep Exploring and Learning!'; }
  function showResults() {
    closeModal(); $('#pause').classList.add('hidden'); AUD.stopMusic(); showScreen('results'); mode = 'results';
    const st = stats(), acc = Math.round(st.correct / 30 * 100), N = MODELS.NINJAS[S.charKey], done = S.completed.filter(Boolean).length;
    window.CGQ_score = { name: S.name, points: st.points, correct: st.correct, acc: acc, worlds: done };
    $('#res-head').src = (ASSETS.boss && (ASSETS.boss.purple || ASSETS.boss.gold)) || ''; $('#res-msg').textContent = '🎉 Congratulations, future scientist ' + S.name + '!'; $('#res-big').textContent = st.points + ' pts'; $('#res-perf').textContent = perfMsg(acc);
    const cards = [['PLAYER', S.name + ' · ' + N.name], ['TOTAL SCORE', st.points], ['CORRECT ANSWERS', st.correct + ' / 30'], ['INCORRECT ANSWERS', st.incorrect + ' / 30'], ['ACCURACY', acc + '%'], ['BONUS POINTS', S.bonus], ['TOTAL TIME', fmtTime(S.totalTime)], ['WORLDS COMPLETED', done + '/6']];
    $('#res-grid').innerHTML = cards.map(c => '<div class="rcard"><small>' + c[0] + '</small><b>' + esc(c[1]) + '</b></div>').join('');
    let rows = '<tr><th>Question</th><th>World</th><th>Result</th><th>Time</th></tr>';
    QUESTIONS.forEach(q => { const a = S.answers[q.id]; rows += '<tr><td>Q' + q.id + '</td><td>' + q.world + '</td>' + (a ? '<td class="' + (a.correct ? 'ok' : 'no') + '">' + (a.correct ? 'Correct' : 'Incorrect') + '</td><td>' + a.time.toFixed(1) + ' s</td>' : '<td>—</td><td>—</td>') + '</tr>'; });
    $('#res-table').innerHTML = rows;
    const cf = $('#confetti'); cf.innerHTML = ''; for (let i = 0; i < 60; i++) { const e = document.createElement('i'); e.style.left = Math.random() * 100 + '%'; e.style.background = ['#ffcf3f', '#3fb8ff', '#a05bff', '#35f0d0', '#ff5a7a'][i % 5]; e.style.animationDuration = 3 + Math.random() * 4 + 's'; e.style.animationDelay = Math.random() * 4 + 's'; cf.appendChild(e); }
    AUD.sfx('levelComplete');
  }
  function showReview() {
    showScreen('review'); mode = 'review';
    $('#review-list').innerHTML = QUESTIONS.map(q => { const a = S.answers[q.id], ok = a && a.correct; return '<div class="rv ' + (ok ? '' : 'no') + '"><h5>Q' + q.id + ' · World ' + q.world + ' · ' + (TYPE_LABEL[q.type] || '') + '</h5><p><b>' + esc(q.q) + '</b></p><p>Your answer: <span class="' + (ok ? 'good' : 'bad') + '">' + (a ? esc(a.selText || '(no answer – time ran out)') : '—') + '</span></p>' + (ok ? '' : '<p>Correct answer: <span class="good">' + esc(q.options[q.answer]) + '</span></p>') + '<p>' + esc(q.explanation) + '</p></div>'; }).join('');
    $('#screen-review').scrollTop = 0;
  }
  function downloadResults() {
    const st = stats(), N = MODELS.NINJAS[S.charKey], q = v => '"' + String(v).replace(/"/g, '""') + '"';
    let csv = 'Chemistry Galaxy Quest - Results\nCreated by Shady Shalaby,© 2026 Shady Shalaby – All Rights Reserved.\n\n';
    csv += 'Player,' + q(S.name) + '\nCharacter,' + q(N.name) + '\nTotal score,' + st.points + '\nCorrect answers,' + st.correct + '/30\nIncorrect answers,' + st.incorrect + '/30\nAccuracy,' + Math.round(st.correct / 30 * 100) + '%\nBonus points,' + S.bonus + '\nTotal time,' + fmtTime(S.totalTime) + '\nWorlds completed,' + S.completed.filter(Boolean).length + '/6\nDate,' + new Date().toLocaleString() + '\n\n';
    csv += 'Question,World,Result,Time (seconds),Your answer,Correct answer\n';
    QUESTIONS.forEach(x => { const a = S.answers[x.id]; csv += 'Q' + x.id + ',' + x.world + ',' + (a ? (a.correct ? 'Correct' : 'Incorrect') : '') + ',' + (a ? a.time.toFixed(1) : '') + ',' + q(a ? (a.selText || '(time out)') : '') + ',' + q(x.options[x.answer]) + '\n'; });
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'Chemistry-Galaxy-Quest-Results-' + S.name.replace(/[^\w-]+/g, '_') + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
  }
  function backToMenu() { AUD.stopMusic(); closeModal(); $('#pause').classList.add('hidden'); $('#bossbar').classList.add('hidden'); save(); S = null; buildWorld(0, true); showScreen('menu'); }

  // ------------------------------------------------------------------ input & UI binding
  function bindUI() {
    const on = (sel, fn) => { const e = $(sel); if (e) e.addEventListener('click', ev => { AUD.init(); AUD.sfx('click'); fn(ev); }); };
    buildSelect(); setSoundLabels(); setStyleLabel();
    const openRename = () => { const sv = loadSave(); $('#rename-input').value = sv ? sv.name : ''; $('#namebox').classList.remove('hidden'); setTimeout(() => $('#rename-input').focus(), 60); };
    const saveRename = () => { const nm = $('#rename-input').value.trim().replace(/\s+/g, ' '); if (!nm) { $('#rename-input').classList.remove('shake'); void $('#rename-input').offsetWidth; $('#rename-input').classList.add('shake'); return; }
      try { const sv = JSON.parse(localStorage.getItem(SAVE_KEY)); if (sv) { sv.name = nm; localStorage.setItem(SAVE_KEY, JSON.stringify(sv)); } } catch (e) { }
      if (S) S.name = nm; $('#namebox').classList.add('hidden'); $('#welcome').textContent = 'Welcome back, ' + nm + '!'; };
    on('#btn-rename', openRename); on('#rename-save', saveRename); on('#rename-cancel', () => $('#namebox').classList.add('hidden'));
    $('#rename-input').addEventListener('keydown', e => { if (e.key === 'Enter') saveRename(); });
    $('#player-name').addEventListener('keydown', e => { if (e.key === 'Enter') startAdventure(); });
    on('#btn-continue', continueAdventure); on('#btn-new', newAdventure); on('#btn-help', () => showScreen('help')); on('#btn-help-back', () => showScreen('menu'));
    on('#btn-select-back', () => showScreen('menu')); on('#btn-select-go', startAdventure);
    on('#btn-style', toggleStyle); on('#btn-sound-menu', toggleSound); on('#btn-sound-pause', toggleSound); on('#btn-sound-hud', toggleSound);
    on('#btn-pause', pauseGame); on('#btn-resume', resumeGame); on('#btn-restart-cp', restartCheckpoint); on('#btn-quit', backToMenu);
    on('#btn-again', () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } const nm = S ? S.name : '', ck = S ? S.charKey : 'orange'; S = null; buildWorld(0, true); showScreen('select'); $('#player-name').value = nm; selectChar(ck); });
    on('#btn-review', showReview); on('#btn-download', downloadResults); on('#btn-results-menu', backToMenu); on('#btn-review-back', () => { showScreen('results'); mode = 'results'; });
    $('#vol-music').addEventListener('input', e => { AUD.init(); AUD.setMusicVol(+e.target.value); }); $('#vol-sfx').addEventListener('input', e => { AUD.init(); AUD.setSfxVol(+e.target.value); });
    window.addEventListener('keydown', e => {
      const k = e.key; if (e.target && e.target.tagName === 'INPUT') return; AUD.init();
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { inp.left = true; if (mode === 'play') e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { inp.right = true; if (mode === 'play') e.preventDefault(); }
      else if (k === ' ' || k === 'Spacebar' || k === 'ArrowUp' || k === 'w' || k === 'W') { if (mode === 'play' || mode === 'quiz') e.preventDefault(); if (!e.repeat && !inp.jump) { inp.jump = true; P.jumpBuf = 0.13; } }
      else if (k === 'r' || k === 'R') { if (mode === 'play') restartCheckpoint(); }
      else if (k === 'Escape') { if (mode === 'play') pauseGame(); else if (mode === 'paused') resumeGame(); }
      else if (mode === 'quiz' && !Q.answered) { const n = '1234'.indexOf(k) >= 0 && k !== '' ? +k - 1 : 'abcd'.indexOf(k.toLowerCase()); if (n >= 0 && n < Q.order.length && k.length === 1) answerQuestion(n); }
      else if (mode === 'quiz' && Q.answered && (k === 'Enter')) { const b = $('#q-feedback .btn'); if (b) b.click(); }
    });
    window.addEventListener('keyup', e => {
      const k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') inp.left = false; else if (k === 'ArrowRight' || k === 'd' || k === 'D') inp.right = false;
      else if (k === ' ' || k === 'Spacebar' || k === 'ArrowUp' || k === 'w' || k === 'W') { inp.jump = false; if (P.vy > 5 && !P.grounded) P.vy *= 0.5; }
    });
    window.addEventListener('blur', () => { inp.left = inp.right = inp.jump = false; if (mode === 'play') pauseGame(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pauseGame(); });
    const hold = (id, key) => { const b = $(id); if (!b) return; const dn = e => { e.preventDefault(); AUD.init(); b.classList.add('down'); if (key === 'jump') { if (!inp.jump) P.jumpBuf = 0.13; inp.jump = true; } else inp[key] = true; }; const up = e => { e.preventDefault(); b.classList.remove('down'); if (key === 'jump') { inp.jump = false; if (P.vy > 5 && !P.grounded) P.vy *= 0.5; } else inp[key] = false; }; b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); b.addEventListener('contextmenu', e => e.preventDefault()); };
    hold('#t-left', 'left'); hold('#t-right', 'right'); hold('#t-jump', 'jump');
    window.addEventListener('beforeunload', save);
    document.addEventListener('contextmenu', e => { if (mode === 'play') e.preventDefault(); });
    $$('.copy').forEach(() => { });
  }

  boot().catch(err => { console.error(err); fatal('Something went wrong while starting the game: ' + (err && err.message ? err.message : err)); });
  window.CGQ_debug = { get state() { return S; }, get level() { return L; }, P, AL, pickPlan, get questions() { return QUESTIONS; } };
})();
