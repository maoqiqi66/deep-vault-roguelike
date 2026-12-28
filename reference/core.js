// Deep Vault — deterministic roguelike core. No DOM, no dependencies.
// Shared by the browser build (main.js) and the Node test suite (tests/test.mjs).

export const W = 48, H = 32;
export const T = { WALL: 0, FLOOR: 1, STAIRS: 2, TRAP: 3 };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const key = (x, y) => x + ',' + y;

const ENEMY_TYPES = [
  { kind: 'rat',    name: 'Cave Rat',    glyph: 'r', hp: 6,  atk: 2, def: 0, xp: 4,  speed: 1, ranged: 0, minFloor: 1 },
  { kind: 'goblin', name: 'Goblin',      glyph: 'g', hp: 10, atk: 3, def: 0, xp: 7,  speed: 1, ranged: 0, minFloor: 1 },
  { kind: 'skeleton',name:'Skeleton',    glyph: 's', hp: 14, atk: 4, def: 1, xp: 11, speed: 1, ranged: 0, minFloor: 2 },
  { kind: 'archer', name: 'Dark Archer', glyph: 'a', hp: 11, atk: 4, def: 0, xp: 13, speed: 1, ranged: 5, minFloor: 3 },
  { kind: 'orc',    name: 'Orc Brute',   glyph: 'o', hp: 24, atk: 6, def: 2, xp: 20, speed: 1, ranged: 0, minFloor: 3 },
  { kind: 'wraith', name: 'Wraith',      glyph: 'W', hp: 18, atk: 7, def: 1, xp: 28, speed: 1, ranged: 0, minFloor: 5 },
];
const WEAPONS = [
  { name: 'Rusty Dagger', atk: 2 }, { name: 'Short Sword', atk: 4 },
  { name: 'War Axe', atk: 6 }, { name: 'Runed Blade', atk: 8 },
  { name: 'Dragonslayer', atk: 11 },
];
const ARMORS = [
  { name: 'Cloth Garb', def: 0 }, { name: 'Leather Armor', def: 1 },
  { name: 'Chain Mail', def: 2 }, { name: 'Plate Armor', def: 3 },
  { name: 'Dragonscale', def: 5 },
];

function genFloor(rng, floor) {
  const grid = Array.from({ length: H }, () => Array(W).fill(T.WALL));
  const rooms = [];
  let tries = 0;
  while (rooms.length < 11 && tries++ < 300) {
    const w = 5 + Math.floor(rng() * 7), h = 4 + Math.floor(rng() * 5);
    const x = 1 + Math.floor(rng() * (W - w - 2)), y = 1 + Math.floor(rng() * (H - h - 2));
    if (rooms.some(r => x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y)) continue;
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) });
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = T.FLOOR;
  }
  if (rooms.length < 2) { // degenerate-seed fallback: fixed second room
    const r={x:W-9,y:H-8,w:7,h:6,cx:W-6,cy:H-5}; rooms.push(r);
    for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)grid[j][i]=T.FLOOR;
  }
  // Connect room centres in a chain with L corridors (guarantees connectivity).
  const order = [...rooms].sort((a, b) => a.cx - b.cx);
  for (let i = 1; i < order.length; i++) {
    let { cx: x, cy: y } = order[i - 1]; const { cx: tx, cy: ty } = order[i];
    while (x !== tx) { grid[y][x] = T.FLOOR; x += Math.sign(tx - x); }
    while (y !== ty) { grid[y][x] = T.FLOOR; y += Math.sign(ty - y); }
    grid[y][x] = T.FLOOR;
  }
  const start = order[0], far = order[order.length - 1];
  grid[far.cy][far.cx] = T.STAIRS;
  // Traps sprinkled on floors away from spawn.
  let traps = 0, trapTries = 0;
  while (traps < 4 + floor && trapTries++ < 1000) {
    const x = 1 + Math.floor(rng() * (W - 2)), y = 1 + Math.floor(rng() * (H - 2));
    if (grid[y][x] === T.FLOOR && Math.abs(x - start.cx) + Math.abs(y - start.cy) > 6) { grid[y][x] = T.TRAP; traps++; }
  }
  return { grid, rooms, start: { x: start.cx, y: start.cy }, stairs: { x: far.cx, y: far.cy } };
}

function freeCells(state) {
  const taken = new Set([key(state.player.x, state.player.y), ...state.enemies.map(e => key(e.x, e.y))]);
  const cells = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (state.grid[y][x] === T.FLOOR && !taken.has(key(x, y)) &&
        Math.abs(x - state.player.x) + Math.abs(y - state.player.y) > 5) cells.push({ x, y });
  return cells;
}

function populate(state) {
  const rng = state.rng, floor = state.floor;
  const cells = freeCells(state);
  const pick = () => cells.length ? cells.splice(Math.floor(rng() * cells.length), 1)[0] : null;
  const pool = ENEMY_TYPES.filter(e => e.minFloor <= floor);
  const n = Math.min(6 + floor * 2, 18);
  for (let i = 0; i < n && cells.length; i++) {
    const base = pool[Math.floor(rng() * pool.length)], c = pick();
    const scale = 1 + (floor - 1) * 0.18;
    state.enemies.push({ ...base, x: c.x, y: c.y, maxHp: Math.round(base.hp * scale),
      hp: Math.round(base.hp * scale), atk: base.atk + Math.floor((floor - 1) / 2), awake: false });
  }
  if (floor % 5 === 0 && cells.length) { // Boss every 5th floor guards the stairs room area
    const c = pick();
    state.enemies.push({ kind: 'boss', name: 'Vault Warden', glyph: 'B', x: c.x, y: c.y,
      maxHp: 70 + floor * 8, hp: 70 + floor * 8, atk: 8 + floor, def: 3, xp: 120, ranged: 0, awake: false });
  }
  const loot = [];
  for (let i = 0; i < 3 && cells.length; i++) loot.push({ ...pick(), type: 'potion', name: 'Healing Potion' });
  for (let i = 0; i < 4 && cells.length; i++) loot.push({ ...pick(), type: 'gold', name: 'Gold', amount: 5 + Math.floor(rng() * 20) * floor });
  const wi = Math.min(WEAPONS.length - 1, Math.floor(rng() * (1 + floor)));
  if (cells.length) loot.push({ ...pick(), type: 'weapon', ...WEAPONS[wi] });
  const ai = Math.min(ARMORS.length - 1, Math.floor(rng() * (1 + floor)));
  if (cells.length) loot.push({ ...pick(), type: 'armor', ...ARMORS[ai] });
  state.items = loot;
}

export function createGame(seed = 12345) {
  const rng = mulberry32(seed);
  const state = {
    seed, rng, floor: 1, turn: 0, over: false, won: false, log: [],
    player: { x: 0, y: 0, hp: 30, maxHp: 30, level: 1, xp: 0, gold: 0, potions: 2,
              weapon: WEAPONS[0], armor: ARMORS[0], kills: 0 },
    enemies: [], items: [], grid: null, explored: new Set(), visible: new Set(),
  };
  enterFloor(state, 1);
  log(state, 'You descend into the Deep Vault. Find the stairs (>) and go deeper. Survive floor 10 and slay its Warden to win.');
  return state;
}

function enterFloor(state, floor) {
  state.floor = floor;
  const { grid, start } = genFloor(state.rng, floor);
  state.grid = grid; state.enemies = []; state.items = [];
  state.player.x = start.x; state.player.y = start.y;
  state.explored = new Set();
  populate(state);
  computeFOV(state);
}

export function log(state, msg) { state.log.push(msg); if (state.log.length > 60) state.log.shift(); }

export function computeFOV(state, radius = 8) {
  const { x: px, y: py } = state.player, vis = new Set([key(px, py)]);
  for (let a = 0; a < 360; a += 2) {
    const dx = Math.cos(a * Math.PI / 180), dy = Math.sin(a * Math.PI / 180);
    let x = px + 0.5, y = py + 0.5;
    for (let d = 0; d < radius; d += 0.4) {
      x += dx * 0.4; y += dy * 0.4;
      const tx = Math.floor(x), ty = Math.floor(y);
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) break;
      vis.add(key(tx, ty));
      if (state.grid[ty][tx] === T.WALL) break;
    }
  }
  state.visible = vis;
  for (const k of vis) state.explored.add(k);
  return vis;
}

const passable = (state, x, y) => x >= 0 && y >= 0 && x < W && y < H && state.grid[y][x] !== T.WALL;
const enemyAt = (state, x, y) => state.enemies.find(e => e.x === x && e.y === y);

function damage(state, target, raw, def) {
  const dealt = Math.max(1, raw + Math.floor(state.rng() * 3) - def);
  target.hp -= dealt;
  return dealt;
}

function gainXp(state, xp) {
  const p = state.player; p.xp += xp;
  while (p.xp >= p.level * 20) {
    p.xp -= p.level * 20; p.level++; p.maxHp += 6; p.hp = Math.min(p.maxHp, p.hp + 10);
    log(state, `Level up! You are now level ${p.level} (max HP ${p.maxHp}).`);
  }
}

function playerAttack(state, e) {
  const p = state.player;
  const dealt = damage(state, e, 2 + p.weapon.atk + Math.floor(p.level / 2), e.def);
  log(state, `You hit the ${e.name} for ${dealt}.`);
  if (e.hp <= 0) {
    state.enemies = state.enemies.filter(x => x !== e); p.kills++;
    log(state, `The ${e.name} dies. +${e.xp} XP.`);
    gainXp(state, e.xp);
    if (e.kind === 'boss' && state.floor >= 10) { state.won = true; state.over = true; log(state, 'The final Warden falls. You claim the Deep Vault treasure — YOU WIN!'); }
    else if (state.rng() < 0.25) state.items.push({ x: e.x, y: e.y, type: 'potion', name: 'Healing Potion' });
  }
}

// BFS distance field from player, used for enemy pathfinding.
function distField(state) {
  const dist = Array.from({ length: H }, () => Array(W).fill(Infinity));
  const q = [[state.player.x, state.player.y]]; dist[state.player.y][state.player.x] = 0;
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (passable(state, nx, ny) && dist[ny][nx] === Infinity) { dist[ny][nx] = dist[y][x] + 1; q.push([nx, ny]); }
    }
  }
  return dist;
}

export function hasLOS(state,x0,y0,x1,y1){ // Bresenham, walls between block
  let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){ if(!(x===x0&&y===y0)&&state.grid[y][x]===T.WALL)return false;
    const e2=2*err; if(e2>=dy){err+=dy;x+=sx;} if(e2<=dx){err+=dx;y+=sy;} }
  return true;
}
function enemyTurn(state) {
  const p = state.player, dist = distField(state);
  for (const e of [...state.enemies]) {
    if (state.over) return;
    const d = dist[e.y][e.x];
    if (d <= 8) e.awake = true;
    if (!e.awake) continue;
    const manhattan = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
    if (manhattan === 1) {
      const dealt = damage(state, p, e.atk, p.armor.def);
      log(state, `The ${e.name} hits you for ${dealt}.`);
    } else if (e.ranged && manhattan <= e.ranged && hasLOS(state,e.x,e.y,p.x,p.y)) {
      const dealt = damage(state, p, e.atk - 1, p.armor.def);
      log(state, `The ${e.name} shoots you for ${dealt}.`);
    } else {
      // Step to the neighbouring cell with the smallest BFS distance.
      let best = null, bestD = d;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = e.x + dx, ny = e.y + dy;
        if (passable(state, nx, ny) && !enemyAt(state, nx, ny) && dist[ny][nx] < bestD) { bestD = dist[ny][nx]; best = [nx, ny]; }
      }
      if (best) { e.x = best[0]; e.y = best[1]; }
    }
    if (p.hp <= 0) { p.hp = 0; state.over = true; log(state, `You died on floor ${state.floor} with ${p.gold} gold and ${p.kills} kills. Press R to try again.`); return; }
  }
}

function pickup(state) {
  const p = state.player;
  const i = state.items.findIndex(it => it.x === p.x && it.y === p.y);
  if (i < 0) return;
  const it = state.items.splice(i, 1)[0];
  if (it.type === 'potion') { p.potions++; log(state, 'Picked up a Healing Potion (Q to drink).'); }
  else if (it.type === 'gold') { p.gold += it.amount; log(state, `Picked up ${it.amount} gold.`); }
  else if (it.type === 'weapon') {
    if (it.atk > p.weapon.atk) { log(state, `Equipped ${it.name} (+${it.atk} ATK, was ${p.weapon.name}).`); p.weapon = { name: it.name, atk: it.atk }; }
    else log(state, `Found ${it.name} (+${it.atk} ATK) — worse than your ${p.weapon.name}, discarded it.`);
  } else if (it.type === 'armor') {
    if (it.def > p.armor.def) { log(state, `Equipped ${it.name} (+${it.def} DEF, was ${p.armor.name}).`); p.armor = { name: it.name, def: it.def }; }
    else log(state, `Found ${it.name} (+${it.def} DEF) — no better than your ${p.armor.name}, discarded it.`);
  }
}

function afterPlayerAction(state) {
  state.turn++;
  computeFOV(state);
  enemyTurn(state);
  computeFOV(state);
}

// Returns true if the action consumed a turn.
export function act(state, action) {
  if (state.over) return false;
  const p = state.player;
  if (action.type === 'wait') { afterPlayerAction(state); return true; }
  if (action.type === 'potion') {
    if (p.potions <= 0) { log(state, 'No potions left!'); return false; }
    if (p.hp >= p.maxHp) { log(state, 'Already at full health.'); return false; }
    p.potions--; const healed = Math.min(14, p.maxHp - p.hp); p.hp += healed;
    log(state, `You drink a potion and recover ${healed} HP.`);
    afterPlayerAction(state); return true;
  }
  if (action.type === 'descend') {
    if (state.floor >= 10) { log(state, 'Floor 10 is the deepest. Slay the Vault Warden to win.'); return false; }
    if (state.grid[p.y][p.x] !== T.STAIRS) { log(state, 'No stairs here. Find the > tile.'); return false; }
    enterFloor(state, state.floor + 1);
    log(state, `You descend to floor ${state.floor}. The dark gets hungrier…`);
    state.turn++; return true;
  }
  if (action.type === 'move') {
    const nx = p.x + action.dx, ny = p.y + action.dy;
    const e = enemyAt(state, nx, ny);
    if (e) { playerAttack(state, e); if (!state.over) afterPlayerAction(state); return true; }
    if (!passable(state, nx, ny)) return false;
    p.x = nx; p.y = ny;
    if (state.grid[ny][nx] === T.TRAP) {
      const dealt = 3 + state.floor; p.hp -= dealt;
      log(state, `A spike trap! You take ${dealt} damage.`);
      state.grid[ny][nx] = T.FLOOR;
      if (p.hp <= 0) { p.hp = 0; state.over = true; log(state, 'The trap claims you. Press R to try again.'); computeFOV(state); return true; }
    }
    pickup(state);
    if (state.grid[ny][nx] === T.STAIRS) log(state, 'Stairs down. Press > (Shift+.) or the Descend button.');
    afterPlayerAction(state); return true;
  }
  return false;
}

export function serialize(state) {
  const { rng, explored, visible, ...rest } = state;
  return JSON.stringify({ ...rest, explored: [...explored] });
}
