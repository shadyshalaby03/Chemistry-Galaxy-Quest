// Validates every world: all jumps on every route must be physically possible. Run: node test_levels.js
const API = require('./levels.js');
let fail = 0;
API.WORLDS.forEach((w, i) => {
  const L = API.buildLevel(i), bad = API.validateLevel(L);
  const dbl = L.links.filter(l => l.r === 2).length;
  console.log(`World ${i + 1} ${w.name.padEnd(20)} platforms:${String(L.platforms.length).padStart(3)} hazards:${String(L.hazards.length).padStart(2)} items:${String(L.items.length).padStart(3)} checkpoints:${L.checkpoints.length} length:${L.length.toFixed(0)} double-jump links:${dbl}`,
    bad.length ? '\n   PROBLEMS: ' + bad.join('; ') : 'OK');
  fail += bad.length;
});
process.exit(fail ? 1 : 0);
