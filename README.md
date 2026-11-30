# CHEMISTRY GALAXY QUEST
**A 3D Ninja Space Adventure – Stage 7 & Stage 8 IGCSE-preparatory Chemistry**
Created by **Shady Shalaby** · © 2026 Shady Shalaby – All Rights Reserved.

## How to run
1. Unzip the folder and open **index.html** in Chrome, Edge, Firefox or Safari (desktop or phone).
2. The 3D engine (Three.js r160) is downloaded from a public CDN the first time, so you need an internet connection.
   **Offline / school network?** Download `three.module.js` (https://unpkg.com/three@0.160.0/build/three.module.js) into a `lib/` folder next to index.html and serve the folder with any local web server (for example `python3 -m http.server`, then open http://localhost:8000). The game tries `lib/` first.
3. Progress is saved automatically in the browser (localStorage); **Continue Adventure** resumes after a refresh.

## Controls
| Key | Action |
|---|---|
| ← / → (or A / D) | Run |
| Space (or ↑ / W) | Jump – press again in mid-air for a double jump |
| R | Restart from the latest checkpoint |
| Esc | Pause (sound and volume controls are in the pause menu and the HUD) |
| 1–4 or A–D | Answer a question from the keyboard |

Phones and tablets get on-screen ◀ ▶ and JUMP buttons.

## How a world works
1. **Explore** – jump across the 3D platforms, collect stars (+5), crystals (+10), coins (+5), hearts (restore 1 energy) and mystery boxes (random bonus). Avoid asteroids, electric orbs, spikes, moving energy barriers, patrol robots and crumbling platforms. Glowing checkpoints save your place.
2. **Checkpoint → boss arena** – reaching the final checkpoint takes you to Professor Shady's arena.
3. **Five questions** – the world's five questions are asked one at a time, each with its own timer. Each correct answer takes 20% off the boss's health (+10 points); a wrong answer costs 1 energy and shows the correct answer with an explanation. You can always continue.
4. **Portal** – the boss bonus (+20) is awarded, the next world unlocks on the adventure map, and the final results screen appears after world 6.

Locked worlds cannot be entered. Completed worlds can be replayed in practice mode (no points change).

## The question pool (fresh questions every play)
The game holds **180 questions written from your Year 7 chemistry notes** (30 per world) in **questions.js**.
- Every new adventure draws **5 random questions per world** (30 in total) with a mix of multiple choice, true/false and story problems.
- Questions used in earlier adventures are **never repeated** until a world's 30 questions are used up (that is 6 adventures); then the pool starts again.
- The questions in an adventure are saved with your progress, so refreshing the page keeps the same ones.
- The results table, review screen and CSV download show the 30 questions of that adventure in play order.
- The "already used" list is stored in the browser. Clearing the browser data starts it again.

| World | Topics from the notes |
|---|---|
| 1 Atom Galaxy | Atomic structure and its discovery (Thomson, Rutherford, Chadwick), atomic and mass number, symbols, groups |
| 2 Matter Planet | States of matter, particle theory, changes of state, physical and chemical properties and changes |
| 3 Chemical Nebula | Elements, compounds, mixtures, naming compounds and formulae, metals, non-metals, alloys |
| 4 Separation Station | Filtration, evaporation, crystallisation, distillation, chromatography, solutions, solubility, purity, apparatus, measuring |
| 5 Reaction Rift | Word equations, gas tests, reactions of metals, exothermic/endothermic, reactivity, rusting |
| 6 Cosmic Lab Finale | Acids, alkalis, pH, indicators, acid rain, neutralisation, lab safety and hazard signs, structure of the Earth |

### Editing or adding questions (for teachers)
Open **questions.js** in any text editor. Each question is one line:
```js
M(1, "Which particle has a positive charge?", "Proton", ["Electron", "Neutron", "Photon"], "Explanation shown after the answer.");   // multiple choice
S(2, "Marcus heats water and bubbles form at 100 °C. Which change is this?", "Boiling", ["Freezing", "Melting", "Condensation"], "Explanation…"); // story
T(3, "Helium exists as single atoms.", true, "Explanation…");                                                                          // true / false
```
The first number is the world (1–6). Write the **correct answer first** in M and S questions: the game mixes the order. Keep at least 12 questions per world, including at least 2 multiple choice, 1 true/false and 1 story question. `QUIZ_SETTINGS` at the top sets the seconds per question.

## Files
| File | Purpose |
|---|---|
| index.html / style.css | All 11 screens and the futuristic dashboard |
| game.js | Game logic: Three.js scene, platformer physics, hazards, boss and quiz flow, scoring, saving, results |
| levels.js | The six level layouts (floating islands, cosmic bridges, crystal caves) and physics constants |
| models.js | The built-in 3D-model ninjas (optional style) and a 3D fallback wizard, built from Three.js geometry |
| audio.js | Music and all sound effects, generated with the Web Audio API (no audio files needed) |
| questions.js | The editable pool of 180 questions |
| assets/ | Your artwork cut into backgrounds, character poses and game objects (transparent PNG / JPG) |
| assets.js | The same artwork embedded as data, so the game also works when opened straight from disk |
| assets/boss, assets_boss.js | Professor Shady artwork (three outfits + portrait) |
| build_assets.py / build_boss.py / test_levels.js | Tools: rebuild assets.js from your original images; check every jump is physically possible |

## Professor Shady (boss) and the characters
- **Boss art:** Professor Shady is drawn from your supplied wizard artwork, floating in a different 3D arena each world. The purple outfit appears in worlds 1–2 (Atom Galaxy), the blue-and-gold outfit in worlds 3–4 (Chemical Nebula) and the lava-armour outfit in worlds 5–6 (Reaction Rift). His portrait appears on the boss health bar and in the boss introduction. To change the art, replace the picture and run `python3 build_boss.py <path-to-image>` (it rewrites `assets/boss/` and `assets_boss.js`).
- **Realistic ninjas:** by default your ninja is shown with the realistic poses from your character sheets (idle, walk, run, jump, land, victory), standing in the real 3D world with the same physics, camera and shadows. The pause menu has a **Characters** button to switch to the built-in 3D-model ninjas instead.
- **Music:** each world has its own bright, heroic adventure theme (major key, 126–138 BPM, soaring melody, driving bass and drums), generated live with the Web Audio API.

## Credits
Game owner and creator: **Shady Shalaby**. Artwork supplied by the owner. Music and sound effects are original and generated in code.
© 2026 Shady Shalaby – All Rights Reserved.

## Difficulty progression
Each world is harder than the one before: longer routes, more hazards, faster hazards and new obstacle types.

| World | New obstacles introduced |
|---|---|
| 1 Atom Galaxy | crystal spikes, gentle jumps |
| 2 Matter Planet | hopping slimes, vanishing platforms, asteroids |
| 3 Chemical Nebula | falling meteors (red warning ring), energy barriers, electric orbs |
| 4 Separation Station | spinning orb bars, faster robots and barriers, longer level |
| 5 Reaction Rift | all of the above, denser, more meteors and vanishing platforms |
| 6 Cosmic Lab Finale | everything at once, 3-orb spinners, fastest timings, longest level |

Every jump on the main route is still checked by `node test_levels.js`, so the harder paths stay beatable.
Stomp slimes and robots from above; meteors show a warning ring first; vanishing platforms flicker before they disappear.

## Alien invasion
Uses the supplied alien sheet (`build_aliens.py` cuts it into `assets/aliens/*` and `assets_aliens.js`).
- **Green Space Patrol** – walks its platform, turns at the edges, pauses and looks around; some creep towards you when you come close. Jump on its head to zap it.
- **Laser Guardian** (blue-purple) – patrols, spots you (red "!"), turns, charges a colour-cycling energy circle with a flashing laser line, then fires one slow glowing shot you can jump over, sidestep, or hide from behind a higher platform. Limited to a few attacks at once; always a pause between shots.
- **Flying Robot** – hovers along a fixed route; touch hurts, stomp it to zap it.
- **Cosmic Boss Guard** – big, cannot be stomped, fires a large slow energy ball after a long warning; guards bonus stars and a heart (World 5 and 6).
- A hit costs 1 energy, shows "WATCH OUT! AN ALIEN CAUGHT YOU!", plays a warning sound and gives a short protective shield.
- Aliens move every frame (delta-time) even when you stand still; they freeze together with you on pause and question screens. The Sound button (menu, pause, HUD) controls all alien sounds.

| World | Aliens |
|---|---|
| 1 | 1 slow green patrol + a harmless blue guard beside crystals |
| 2 | 2 patrols, 1 flyer, 1 guardian (occasional shots) |
| 3 | 2 patrols, 2 flyers, 2 guardians |
| 4 | 3 patrols (narrow platforms), 2 flyers, 2 guardians |
| 5 | 3 patrols, 2 flyers, 2 guardians, 1 boss guard |
| 6 | 3 of every type, 3 boss guards |
