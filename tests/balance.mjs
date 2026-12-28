// Balance regression bot: greedy omniscient player (draws, allocates,
// uses skills/potions, clears rooms, descends). Not a human-skill model —
// it exists to catch economy/difficulty collapse (farming, 1-damage bosses).
// Run: node tests/balance.mjs [seed ...]   Env: MAX_FLOOR (default 10)
import { createGame, act, totalStats, T, W, H, actionState } from '../reference/core.js';

const MAX_FLOOR = +(process.env.MAX_FLOOR || 10);
const seeds = process.argv.slice(2).map(Number).filter(Boolean);
const ALLOC = ['atk', 'def', 'atk', 'hp', 'def', 'atk', 'crit', 'hp', 'atk', 'def', 'speed', 'hp'];

// Dijkstra next-step toward (tx,ty); traps cost extra, enemies block
// unless the target itself is an enemy cell (bump-attack).
function nextStep(state, tx, ty) {
  const p = state.player;
  if (p.x === tx && p.y === ty) return null;
  const prev = new Int32Array(W * H).fill(-2);
  const enemyCells = new Set(state.enemies.map(e => e.y * W + e.x));
  const start = p.y * W + p.x, goal = ty * W + tx;
  prev[start] = -1;
  const q = [start];
  for (let qi = 0; qi < q.length; qi++) {
    const cur = q[qi];
    if (cur === goal) break;
    const x = cur % W, y = (cur / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (state.grid[ny][nx] === T.WALL) continue;
      const ni = ny * W + nx;
      if (prev[ni] !== -2) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  if (prev[goal] === -2) return undefined;
  let cur = goal;
  while (prev[cur] !== start && prev[cur] !== -1) cur = prev[cur];
  if (prev[cur] === -1) return undefined;
  return [cur % W - p.x, ((cur / W) | 0) - p.y];
}

function run(seed) {
  const state = createGame(seed);
  const p = state.player;
  let allocIdx = 0, floorStart = null, bossFight = null;
  const ignoreUntil = new Map(); let lastProgressTurn = 0, lastPos = '';
  const ignored = (x, y) => (ignoreUntil.get(x + ',' + y) || 0) > state.turn;
  const rows = [];
  const manageBuild = () => {
    // Luck skill before a paid draw; free draw whenever available.
    const st = actionState(state);
    p.job.skills.forEach((sk, i) => {
      if (sk.kind === 'luck' && p.shards >= 10 && st.skills[i].enabled) act(state, { type: 'skill', index: i });
      if (sk.kind === 'freedraw' && actionState(state).skills[i].enabled) act(state, { type: 'skill', index: i });
    });
    while (p.shards >= 10 && act(state, { type: 'draw' })) { /* spend */ }
    while (p.skillPoints > 0) {
      let stat = ALLOC[allocIdx++ % ALLOC.length];
      if (totalStats(state).def < 2) stat = 'def';
      if (!act(state, { type: 'allocate', stat })) break;
    }
  };
  manageBuild();
  let guard = 0;
  while (!state.over && state.floor <= MAX_FLOOR && state.turn < (+(process.env.MAX_TURNS || 8000)) && guard++ < 30000) {
    if (!floorStart || floorStart.floor !== state.floor) {
      if (floorStart) rows.push({ ...floorStart, endTurn: state.turn, hp: p.hp, maxHp: p.maxHp,
        cards: p.cards.length, atk: totalStats(state).atk, def: totalStats(state).def, kills: p.kills });
      floorStart = { floor: state.floor, startTurn: state.turn, cards: p.cards.length,
        atk: totalStats(state).atk, def: totalStats(state).def, hp: p.hp, maxHp: p.maxHp };
      manageBuild();
    }
    const boss = state.enemies.find(e => e.kind === 'boss');
    if (boss && Math.abs(boss.x - p.x) + Math.abs(boss.y - p.y) <= 1 && !bossFight)
      bossFight = { floor: state.floor, startTurn: state.turn, startHp: p.hp, bossHp: boss.hp, bossAtk: boss.atk, def: totalStats(state).def };
    if (bossFight && !boss) {
      rows.push({ bossFight: true, ...bossFight, turns: state.turn - bossFight.startTurn, hpLost: bossFight.startHp - p.hp });
      bossFight = null;
    }
    // Survival first.
    if (p.hp <= p.maxHp * 0.35) {
      const healIdx = p.job.skills.findIndex(sk => sk.kind === 'heal');
      if (healIdx >= 0 && actionState(state).skills[healIdx].enabled) { act(state, { type: 'skill', index: healIdx }); continue; }
      if (p.potions > 0 && act(state, { type: 'potion' })) continue;
    }
    // Combat skills when they can hit.
    let usedSkill = false;
    p.job.skills.forEach((sk, i) => {
      if (usedSkill || !actionState(state).skills[i].enabled) return;
      const near = state.enemies.some(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 2);
      if ((sk.kind === 'blast' && near) || (sk.kind === 'snipe' && near) ||
          (sk.kind === 'buff' && state.enemies.some(e => e.awake && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 3))) {
        usedSkill = act(state, { type: 'skill', index: i });
      }
    });
    if (usedSkill) { manageBuild(); continue; }
    // Objectives: nearest enemy, then unvisited reward rooms / chests, then stairs.
    let target = null;
    const byDist = (a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y));
    const foes = state.enemies.filter(e => !ignored(e.x, e.y)).sort(byDist);
    const chest = state.items.filter(it => it.type === 'chest' && !ignored(it.x, it.y)).sort(byDist)[0];
    if (chest && Math.abs(chest.x - p.x) + Math.abs(chest.y - p.y) <= 1) { act(state, { type: 'openChest' }); manageBuild(); continue; }
    const rewardRoom = state.rooms
      .filter(r => !state.visitedRooms.includes(r.idx) && ['memory', 'treasure', 'rest', 'shop', 'event', 'elite'].includes(r.node))
      .map(r => ({ x: r.cx, y: r.cy })).filter(r => !ignored(r.x, r.y)).sort(byDist)[0];
    const gear = state.items.filter(it =>
      (it.type === 'weapon' && it.atk > p.weapon.atk) || (it.type === 'armor' && it.def > p.armor.def) ||
      (it.type === 'potion' && p.potions < 3)).filter(it => !ignored(it.x, it.y)).sort(byDist)[0];
    const floorTurns = state.turn - (floorStart ? floorStart.startTurn : 0);
    if (floorTurns > 700) target = null; // give up clearing, head for stairs
    else if (foes.length) target = foes[0];
    else if (gear) target = gear;
    else if (rewardRoom) target = rewardRoom;
    else if (chest) target = chest;
    if (state.grid[p.y][p.x] === T.STAIRS && !foes.length) { act(state, { type: 'descend' }); continue; }
    if (!target) {
      let stairs = null;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (state.grid[y][x] === T.STAIRS) stairs = { x, y };
      if (p.x === stairs.x && p.y === stairs.y) { act(state, { type: 'descend' }); continue; }
      target = stairs;
    }
    const posKey = p.x + ',' + p.y + ',' + p.kills + ',' + state.floor;
    if (posKey !== lastPos) { lastPos = posKey; lastProgressTurn = state.turn; }
    else if (state.turn - lastProgressTurn > 25) {
      ignoreUntil.set(target.x + ',' + target.y, state.turn + 300);
      lastProgressTurn = state.turn; continue;
    }
    if (process.env.TRACE && state.turn % 200 === 0) console.log('trace turn', state.turn, 'pos', p.x, p.y, 'target', target.x, target.y, 'foes', foes.length, 'nearest', foes[0] && [foes[0].x, foes[0].y, foes[0].awake], 'hp', p.hp, 'cd', p.cooldowns);
    const step = nextStep(state, target.x, target.y);
    if (!step) { ignoreUntil.set(target.x + ',' + target.y, state.turn + 300); act(state, { type: 'wait' }); continue; }
    const before = { floor: state.floor, kills: p.kills };
    if (!act(state, { type: 'move', dx: step[0], dy: step[1] })) act(state, { type: 'wait' });
    if (p.kills > before.kills || state.floor !== before.floor) manageBuild();
  }
  if (floorStart && state.floor <= MAX_FLOOR) rows.push({ ...floorStart, endTurn: state.turn, hp: p.hp, maxHp: p.maxHp,
    cards: p.cards.length, atk: totalStats(state).atk, def: totalStats(state).def, kills: p.kills });
  console.log('  end pos', p.x, p.y, 'enemies left', state.enemies.length, 'visited', state.visitedRooms.length + '/' + state.rooms.length);
  console.log(`\nseed ${seed} job ${p.job.name} -> floor ${state.floor} turn ${state.turn} ` +
    `${state.won ? 'WON' : state.over ? 'DIED' : 'alive'} hp ${p.hp}/${p.maxHp} atk ${totalStats(state).atk} ` +
    `def ${totalStats(state).def} crit ${totalStats(state).crit}% dodge ${totalStats(state).speed}% luck ${totalStats(state).luck} ` +
    `cards ${p.cards.length} kills ${p.kills} memory ${state.memory.length}/8`);
  for (const r of rows) {
    if (r.bossFight) console.log(`  BOSS floor ${r.floor}: atk ${r.bossAtk} vs def ${r.def}, fight ${r.turns} turns, hp lost ${r.hpLost}`);
    else console.log(`  floor ${r.floor}: turns ${r.endTurn - r.startTurn}, cards ${r.cards}, atk ${r.atk}, def ${r.def}, hp ${r.hp}/${r.maxHp}, kills ${r.kills}`);
  }
  return state;
}

for (const seed of (seeds.length ? seeds : [20261228, 7, 42])) run(seed);
