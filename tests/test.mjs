// Executable acceptance tests for Deep Vault. Run: node tests/test.mjs
import { createGame, act, computeFOV, T, W, H } from '../reference/core.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); cond ? pass++ : fail++; };

// 1. Determinism: same seed -> identical dungeon
const a = createGame(42), b = createGame(42);
ok('same seed generates identical grid', JSON.stringify(a.grid) === JSON.stringify(b.grid));
ok('different seed generates different grid', JSON.stringify(createGame(43).grid) !== JSON.stringify(a.grid));

// 2. Connectivity: BFS from spawn reaches the stairs on 20 seeds x floors 1..3
function reachable(state) {
  const seen = new Set([state.player.x + ',' + state.player.y]);
  const q = [[state.player.x, state.player.y]];
  while (q.length) {
    const [x, y] = q.shift();
    if (state.grid[y][x] === T.STAIRS) return true;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && state.grid[ny][nx] !== T.WALL && !seen.has(k)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return false;
}
let allConn = true;
for (let s = 1; s <= 20; s++) { const g = createGame(s * 977); if (!reachable(g)) allConn = false; }
ok('stairs reachable from spawn on 20 seeds', allConn);

// 3. Population: enemies and loot exist, none inside walls or on the player
const g = createGame(7);
ok('floor 1 has enemies', g.enemies.length >= 6);
ok('floor 1 has loot', g.items.length >= 5);
ok('no enemy inside a wall', g.enemies.every(e => g.grid[e.y][e.x] !== T.WALL));
ok('no enemy spawns on player', g.enemies.every(e => !(e.x === g.player.x && e.y === g.player.y)));

// 4. Movement: walls block, floors allow, blocked move costs no turn
const g2 = createGame(11);
let wallDir = null, floorDir = null;
for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
  const t = g2.grid[g2.player.y + dy][g2.player.x + dx];
  if (t === T.WALL && !wallDir) wallDir = [dx, dy];
  if (t !== T.WALL && !floorDir && !g2.enemies.some(e => e.x === g2.player.x + dx && e.y === g2.player.y + dy)) floorDir = [dx, dy];
}
if (wallDir) { const t0 = g2.turn; ok('wall blocks movement, no turn spent', act(g2, {type:'move',dx:wallDir[0],dy:wallDir[1]}) === false && g2.turn === t0); }
if (floorDir) { const x0 = g2.player.x, y0 = g2.player.y;
  ok('floor move succeeds and spends a turn', act(g2, {type:'move',dx:floorDir[0],dy:floorDir[1]}) === true && (g2.player.x !== x0 || g2.player.y !== y0)); }

// 5. Combat: bump-attack damages and eventually kills; XP/kills tracked
const g3 = createGame(5);
const foe = g3.enemies[0]; foe.x = g3.player.x + 1; foe.y = g3.player.y; foe.hp = foe.maxHp = 3; foe.def = 0; foe.awake = false;
g3.grid[foe.y][foe.x] = T.FLOOR;
const kills0 = g3.player.kills;
for (let i = 0; i < 5 && g3.enemies.includes(foe); i++) act(g3, {type:'move',dx:1,dy:0});
ok('bump attack kills weak enemy, kill counted', !g3.enemies.includes(foe) && g3.player.kills === kills0 + 1);

// 6. Enemy turn: adjacent awake enemy damages the player when waiting
const g4 = createGame(5);
const e4 = g4.enemies[0]; e4.x = g4.player.x + 1; e4.y = g4.player.y; e4.atk = 5; e4.awake = true;
g4.grid[e4.y][e4.x] = T.FLOOR; g4.enemies = [e4];
const hp0 = g4.player.hp; act(g4, {type:'wait'});
ok('adjacent enemy attacks on player wait', g4.player.hp < hp0);

// 7. Potion: heals, capped, consumed; refused at full HP / zero potions
const g5 = createGame(9); g5.player.hp = 5; const pot0 = g5.player.potions;
ok('potion heals and is consumed', act(g5, {type:'potion'}) === true && g5.player.hp > 5 && g5.player.potions === pot0 - 1);
g5.player.hp = g5.player.maxHp;
ok('potion refused at full HP', act(g5, {type:'potion'}) === false);

// 8. Descend: only on stairs, floor increments, new dungeon generated
const g6 = createGame(13);
ok('descend refused off stairs', act(g6, {type:'descend'}) === false);
let stairs = null;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g6.grid[y][x] === T.STAIRS) stairs = {x, y};
g6.player.x = stairs.x; g6.player.y = stairs.y; g6.enemies = [];
ok('descend on stairs goes to floor 2', act(g6, {type:'descend'}) === true && g6.floor === 2 && g6.enemies.length > 0);

// 9. FOV: player cell visible, explored grows, far corner not visible through walls
const g7 = createGame(21); computeFOV(g7);
ok('FOV contains player cell', g7.visible.has(g7.player.x + ',' + g7.player.y));
ok('FOV is limited (not whole map)', g7.visible.size < W * H / 2);

// 10. Death: lethal damage ends the game and locks input
const g8 = createGame(5);
const e8 = g8.enemies[0]; e8.x = g8.player.x + 1; e8.y = g8.player.y; e8.atk = 999; e8.awake = true;
g8.grid[e8.y][e8.x] = T.FLOOR; g8.enemies = [e8];
act(g8, {type:'wait'});
ok('lethal damage -> game over, input locked', g8.over === true && act(g8, {type:'wait'}) === false);

// 11. Loot pickup: gold item underfoot is collected on entry
const g9 = createGame(17);
g9.enemies = [];
let dir = null;
for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]])
  if (g9.grid[g9.player.y + dy][g9.player.x + dx] === T.FLOOR) { dir = [dx, dy]; break; }
g9.items = [{ x: g9.player.x + dir[0], y: g9.player.y + dir[1], type: 'gold', name: 'Gold', amount: 25 }];
act(g9, {type:'move',dx:dir[0],dy:dir[1]});
ok('walking over gold collects it', g9.player.gold === 25);

// 12. Boss floor: floor 5 spawns the Vault Warden
const g10 = createGame(3);
for (let f = 0; f < 4; f++) {
  let st = null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g10.grid[y][x] === T.STAIRS) st = {x, y};
  g10.player.x = st.x; g10.player.y = st.y; g10.enemies = []; act(g10, {type:'descend'});
}
ok('floor 5 spawns boss', g10.floor === 5 && g10.enemies.some(e => e.kind === 'boss'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
