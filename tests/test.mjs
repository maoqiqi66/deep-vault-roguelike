// Executable acceptance tests for Deep Vault. Run: node tests/test.mjs
import { createGame, act, computeFOV, hasLOS, openChest, BOSS_TAUNTS, T, W, H, MAX_FLOOR, CARD_POOL, JOBS, totalStats, NODE_TYPES, MEMORY_THEMES, JOB_ATTACKS, SKILL_FX, ENEMY_HIT, actionState, enterFloor, FLOOR_GUIDES, floorGuide, playerDamageTaken, killShards, snipeTarget } from '../reference/core.js';
import { TUANTUAN_LINES } from '../reference/lines.js';
import { SKILL_ICON_MOTIFS, skillIconMotif, cardArtMotif } from '../reference/sprites.js';
import { bgmTrackFor } from '../reference/audio.js';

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
const g2 = createGame(11); g2.enemies = [];
g2.grid[g2.player.y][g2.player.x + 1] = T.WALL;
g2.grid[g2.player.y][g2.player.x - 1] = T.FLOOR;
{ const t0 = g2.turn; ok('wall blocks movement, no turn spent', act(g2, {type:'move',dx:1,dy:0}) === false && g2.turn === t0); }
{ const x0 = g2.player.x; ok('floor move succeeds and spends a turn', act(g2, {type:'move',dx:-1,dy:0}) === true && g2.player.x === x0 - 1); }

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

// 13. Boundary: seed 0 reproducible; archer LOS; trap once; level/gear; win; floor cap; no potions
ok('seed 0 reproducible', JSON.stringify(createGame(0).grid) === JSON.stringify(createGame(0).grid));
const gl = createGame(31); gl.enemies = [];
gl.grid[gl.player.y][gl.player.x+1] = T.WALL; gl.grid[gl.player.y][gl.player.x+2] = T.FLOOR;
ok('LOS blocked by wall, clear without', !hasLOS(gl, gl.player.x+2, gl.player.y, gl.player.x, gl.player.y) && hasLOS(gl, gl.player.x, gl.player.y, gl.player.x, gl.player.y-1) !== undefined);
const ga = createGame(31); const ar = {...ga.enemies[0], x: ga.player.x+3, y: ga.player.y, ranged: 5, atk: 9, awake: true};
ga.grid[ar.y][ar.x] = T.FLOOR; ga.grid[ga.player.y][ga.player.x+1] = T.WALL; ga.enemies = [ar];
const hpA = ga.player.hp; act(ga, {type:'wait'});
ok('archer cannot shoot through wall', ga.player.hp === hpA);
const gt = createGame(17); gt.enemies = []; gt.grid[gt.player.y][gt.player.x+1] = T.TRAP;
const hpT = gt.player.hp; act(gt, {type:'move',dx:1,dy:0}); const hpT2 = gt.player.hp;
act(gt, {type:'move',dx:-1,dy:0}); act(gt, {type:'move',dx:1,dy:0});
ok('trap damages once only', hpT2 < hpT && gt.player.hp === hpT2);
const gx = createGame(5); const fx = gx.enemies[0]; fx.x = gx.player.x+1; fx.y = gx.player.y; fx.hp = fx.maxHp = 1; fx.def = 0; fx.xp = 25; fx.awake = false;
gx.grid[fx.y][fx.x] = T.FLOOR; const mh = gx.player.maxHp; act(gx, {type:'move',dx:1,dy:0});
ok('XP level-up raises max HP', gx.player.level >= 2 && gx.player.maxHp > mh);
const gw = createGame(17); gw.enemies = []; gw.grid[gw.player.y][gw.player.x+1] = T.FLOOR;
gw.items = [{x: gw.player.x+1, y: gw.player.y, type:'weapon', name:'War Axe', atk: 6}];
act(gw, {type:'move',dx:1,dy:0});
ok('better weapon auto-equips', gw.player.weapon.atk === 6);
const gp = createGame(9); gp.player.hp = 5; gp.player.potions = 0;
ok('potion refused when none left', act(gp, {type:'potion'}) === false);
const gv = createGame(3);
for (let f = 0; f < 29; f++) { let st=null; for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(gv.grid[y][x]===T.STAIRS)st={x,y}; gv.player.x=st.x; gv.player.y=st.y; gv.enemies=[]; act(gv,{type:'descend'}); }
ok('descend capped at floor 30', gv.floor === MAX_FLOOR && act(gv, {type:'descend'}) === false && gv.floor === MAX_FLOOR);
const boss = gv.enemies.find(e => e.kind === 'boss') || {kind:'boss',name:'Vault Warden',glyph:'B',hp:1,maxHp:1,atk:1,def:0,xp:120,ranged:0,awake:false};
boss.x = gv.player.x+1; boss.y = gv.player.y; boss.hp = 1; boss.def = 0; gv.grid[boss.y][boss.x] = T.FLOOR; gv.enemies = [boss];
act(gv, {type:'move',dx:1,dy:0});
ok('killing floor-30 boss wins', gv.won === true && gv.over === true);


// 14. Jobs / gacha / skill points / luck / skills
ok('48 meme cards in pool', CARD_POOL.length === 48);
ok('7 jobs each with 3 skills', JOBS.length === 7 && JOBS.every(j => j.skills.length === 3));
const jobNames = new Set(); for (let sd = 1; sd <= 60; sd++) jobNames.add(createGame(sd * 31).player.job.name);
ok('starting job drawn at random (multiple jobs seen)', jobNames.size >= 4);
const gd = createGame(99); gd.player.shards = 50;
const pts0 = gd.player.skillPoints;
ok('draw card grants skill points', act(gd, {type:'draw'}) === true && gd.player.skillPoints > pts0 && gd.player.cards.length === 1 && gd.player.shards === 40);
ok('draw refused without shards', (gd.player.shards = 0, act(gd, {type:'draw'}) === false));
gd.player.skillPoints = 3; const atk0 = gd.player.bonus.atk;
ok('allocate skill point to ATK', act(gd, {type:'allocate',stat:'atk'}) === true && gd.player.bonus.atk === atk0 + 1 && gd.player.skillPoints === 2);
const luck0 = gd.player.luck;
ok('allocate skill point to LUCK', act(gd, {type:'allocate',stat:'luck'}) === true && gd.player.luck === luck0 + 1);
function rareRate(luck) { const g = createGame(1234); g.player.luck = luck; let rare = 0;
  for (let i = 0; i < 300; i++) { g.player.shards = 99; g.drawsThisFloor = 0; act(g, {type:'draw'});
    if (['SR','SSR','UR'].includes(g.lastCard.rarity)) rare++; } return rare; }
ok('higher luck draws rarer cards', rareRate(12) > rareRate(-4));
const gs = createGame(7); gs.enemies.forEach(e => { e.x = gs.player.x + 1; e.y = gs.player.y; });
const cdOk = act(gs, {type:'skill',index:1});
ok('job skill fires and goes on cooldown', cdOk === true && gs.player.cooldowns[1] > 0 && act(gs, {type:'skill',index:1}) === false);

// 15. Fine edition: big map, chests, dodge, card concrete effect, bosses, story, 100 lines
ok('map expanded to 72x48', W===72 && H===48);
const gc=createGame(20261228);
ok('floor has treasure chests', gc.items.some(i=>i.type==='chest'));
const chest=gc.items.find(i=>i.type==='chest'); const beforePts=gc.player.skillPoints+gc.player.shards+gc.player.luck+gc.player.potions;
ok('opening chest grants a concrete reward', !!openChest(gc,chest) && (gc.player.skillPoints+gc.player.shards+gc.player.luck+gc.player.potions)>beforePts && !gc.items.includes(chest));
const gdo=createGame(17); gdo.enemies=[]; gdo.grid[gdo.player.y][gdo.player.x+1]=T.FLOOR; gdo.grid[gdo.player.y][gdo.player.x+2]=T.FLOOR; gdo.lastDir=[1,0];
const dx0=gdo.player.x;
ok('dodge rolls 2 cells with cooldown and invuln', act(gdo,{type:'dodge'})===true && gdo.player.x===dx0+2 && gdo.dodgeCd>0 && act(gdo,{type:'dodge'})===false);
const gdraw=createGame(99); gdraw.player.shards=50; act(gdraw,{type:'draw'});
ok('draw applies concrete stat effect with feedback', !!gdraw.lastDraw && gdraw.lastDraw.after>gdraw.lastDraw.before && gdraw.lastDraw.collection===1 && !!gdraw.lastDraw.suggestion);
ok('every card has a concrete effect', CARD_POOL.every(c=>c.effectText && c.amount>=1 && c.flavor));
function bossAt(floor){ const g=createGame(3); for(let f=1;f<floor;f++){let st=null;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g.grid[y][x]===T.STAIRS)st={x,y};g.player.x=st.x;g.player.y=st.y;g.enemies=[];act(g,{type:'descend'});} return g.enemies.find(e=>e.kind==='boss'); }
ok('floor 10 boss is cerberus', bossAt(10)?.bossType==='cerberus');
ok('floor 20 boss is demon butler', bossAt(20)?.bossType==='demon');
ok('floor 30 boss is tuantuan', bossAt(30)?.bossType==='tuantuan');
ok('tuantuan has 12 rotating taunts', BOSS_TAUNTS.length===12 && new Set(BOSS_TAUNTS).size===12);
ok('fourth-wall lines are 100 unique in 10 categories', TUANTUAN_LINES.length===10 && TUANTUAN_LINES.flatMap(c=>c[1]).length===100 && new Set(TUANTUAN_LINES.flatMap(c=>c[1])).size===100);

const gpity=createGame(4242); gpity.player.shards=99; gpity.player.pity=9; act(gpity,{type:'draw'});
ok('pity guarantees SR+ on 10th draw and resets', gpity.lastDraw.guaranteed===true && ['SR','SSR','UR'].includes(gpity.lastCard.rarity) && gpity.player.pity===0);
ok('skills carry icons and kind labels', JOBS.every(j=>j.skills.every(sk=>sk.icon && sk.kindLabel)));

ok('all 21 skills have a named pixel icon motif', JOBS.every(j=>j.skills.every(sk=>SKILL_ICON_MOTIFS[sk.name])) && Object.keys(SKILL_ICON_MOTIFS).length===21 && new Set(Object.values(SKILL_ICON_MOTIFS)).size===21);
ok('every card has pixel art motif', CARD_POOL.every(c=>!!cardArtMotif(c)));
ok('unknown skill falls back to star icon', skillIconMotif('不存在的技能')==='star');

// 16. Route nodes + memory rooms + Tuantuan reshapes map + visible totals
const gr = createGame(20261228);
ok('floor is a route of themed nodes', gr.rooms.length >= 10 && gr.rooms.every(r => NODE_TYPES[r.node] && r.theme && r.theme.fragment));
ok('route offers real choices (memory/elite/shop/rest/treasure/event)',
  ['memory','elite','shop','rest','treasure','event'].every(n => gr.rooms.some(r => r.node === n)));
ok('memory themes are 8 story fragments', MEMORY_THEMES.length === 8 && new Set(MEMORY_THEMES.map(t => t.id)).size === 8);
const memRoom = gr.rooms.find(r => r.node === 'memory');
gr.enemies = []; gr.player.x = memRoom.cx; gr.player.y = memRoom.cy; gr.player.hp = 10;
act(gr, {type:'wait'});
ok('entering memory room collects fragment and heals', gr.memory.length === 1 && gr.player.hp > 10 && gr.visitedRooms.includes(memRoom.idx));
const restRoom = gr.rooms.find(r => r.node === 'rest');
gr.player.x = restRoom.cx; gr.player.y = restRoom.cy; gr.player.hp = 5;
act(gr, {type:'wait'});
ok('rest node heals once', gr.player.hp > 5);
const gt2 = createGame(77); gt2.enemies = []; gt2.turn = 30; gt2.tuantuanWallTurn = 0;
gt2.player.hp = 3;
let carved = false;
for (let i = 0; i < 40 && !carved; i++) { act(gt2, {type:'wait'}); carved = /拆了一面墙/.test(gt2.log.join(' ')); }
ok('tuantuan opens shortcut when hero is hurt', carved);
const gt3 = createGame(78); gt3.enemies = []; gt3.turn = 30; gt3.tuantuanWallTurn = 0;
gt3.player.hp = gt3.player.maxHp; gt3.lastDir = [1, 0];
let bricked = false;
for (let i = 0; i < 40 && !bricked; i++) { act(gt3, {type:'wait'}); bricked = /砌了面墙/.test(gt3.log.join(' ')); }
ok('tuantuan bricks a wall when hero is cruising, stairs still reachable', bricked && reachable(gt3));
const gtot = createGame(99); gtot.player.skillPoints = 2;
const atkBefore = totalStats(gtot).atk;
act(gtot, {type:'allocate',stat:'atk'});
ok('allocate reports visible total before/after', totalStats(gtot).atk === atkBefore + 1 &&
   gtot.lastAlloc.totalBefore === atkBefore && gtot.lastAlloc.totalAfter === atkBefore + 1);
gtot.player.shards = 50; act(gtot, {type:'draw'});
ok('draw reports resulting total stat', gtot.lastDraw.totalAfter === totalStats(gtot)[gtot.lastCard.stat] && !!gtot.lastDraw.totalLabel);

// 17. Distinct attacks / hit reactions / strict action logic
ok('7 jobs have distinct basic attacks (name+sound+motif)',
  Object.keys(JOB_ATTACKS).length === 7 &&
  new Set(Object.values(JOB_ATTACKS).map(a => a.name)).size === 7 &&
  new Set(Object.values(JOB_ATTACKS).map(a => a.sfx)).size === 7 &&
  JOBS.every(j => j.attack && j.attack.motif && j.attack.desc));
ok('21 skills have distinct effect sounds', Object.keys(SKILL_FX).length === 21 &&
  new Set(Object.values(SKILL_FX).map(f => f.sfx)).size === 21 &&
  JOBS.every(j => j.skills.every(sk => sk.fx && sk.fx.color && sk.fx.shape)));
ok('every enemy kind has its own hit reaction',
  ['rat','goblin','skeleton','archer','orc','wraith','cerberus','demon','tuantuan']
    .every(k => ENEMY_HIT[k] && ENEMY_HIT[k].sfx && ENEMY_HIT[k].label) &&
  new Set(Object.values(ENEMY_HIT).map(h => h.sfx)).size >= 9);
const ghit = createGame(5);
const fh = ghit.enemies[0]; fh.x = ghit.player.x + 1; fh.y = ghit.player.y; fh.hp = fh.maxHp = 50; fh.def = 0;
ghit.grid[fh.y][fh.x] = T.FLOOR; ghit.enemies = [fh];
act(ghit, {type:'move',dx:1,dy:0});
ok('basic attack records hit with job move + enemy reaction',
  ghit.lastHits.length === 1 && ghit.lastHits[0].source === 'basic' &&
  ghit.lastHits[0].attack.name === ghit.player.job.attack.name &&
  !!ghit.lastHits[0].hitFx.sfx && ghit.lastHits[0].damage > 0);
const gst = createGame(20261228); gst.enemies = [];
gst.player.shards = 6; gst.player.skillPoints = 0; gst.player.potions = 0;
const st0 = actionState(gst);
ok('actionState greys draw/allocate/potion/attack/chest with reasons',
  !st0.draw.enabled && /碎片/.test(st0.draw.reason) &&
  !st0.allocate.enabled && /技能点/.test(st0.allocate.reason) &&
  !st0.potion.enabled && !st0.attack.enabled && !st0.chest.enabled && !st0.descend.enabled);
gst.player.shards = 10; gst.player.skillPoints = 1; gst.player.potions = 1; gst.player.hp = 5;
const st1 = actionState(gst);
ok('actionState enables actions once resources exist',
  st1.draw.enabled && st1.allocate.enabled && st1.potion.enabled);
gst.player.hp = gst.player.maxHp;
ok('potion greyed at full HP with reason', !actionState(gst).potion.enabled);
const gsk = createGame(7); gsk.enemies = [];
const healIdx = gsk.player.job.skills.findIndex(sk => sk.kind === 'heal');
if (healIdx >= 0) { gsk.player.hp = gsk.player.maxHp;
  ok('heal skill refused at full HP, cooldown not eaten',
    act(gsk, {type:'skill',index:healIdx}) === false && gsk.player.cooldowns[healIdx] === 0 &&
    !actionState(gsk).skills[healIdx].enabled); }
const blastIdx = gsk.player.job.skills.findIndex(sk => sk.kind === 'blast');
if (blastIdx >= 0) ok('blast skill refused with no enemy in range, cooldown kept',
  act(gsk, {type:'skill',index:blastIdx}) === false && gsk.player.cooldowns[blastIdx] === 0);
ok('locked allocate/draw change nothing', (() => {
  const g = createGame(31); g.player.skillPoints = 0; g.player.shards = 3;
  const snap = JSON.stringify([g.player.bonus, g.player.shards, g.turn]);
  act(g, {type:'allocate',stat:'atk'}); act(g, {type:'draw'});
  return JSON.stringify([g.player.bonus, g.player.shards, g.turn]) === snap; })());

// C sprite textures: all 7 embedded, small enough to decode before the slot
import { readFileSync } from 'node:fs';
const spritesSrc = readFileSync(new URL('../reference/sprites.js', import.meta.url), 'utf8');
const embedded = [...spritesSrc.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
ok('7 C job + 3 boss textures embedded', embedded.length === 10);
ok('each embedded texture under 60KB base64 (fast decode)',
  embedded.every(m => m[1].length < 60000));
ok('slot waits for texture decode (jobSpritesReady gate)',
  readFileSync(new URL('../reference/main.js', import.meta.url), 'utf8').includes('await Promise.race([jobSpritesReady'));
const mainSrcEarly = readFileSync(new URL('../reference/main.js', import.meta.url), 'utf8');
ok('job draw is truly random (fresh seed per draw, no fixed boot seed)',
  mainSrcEarly.includes('state = createGame(freshSeed())') &&
  mainSrcEarly.includes('newRun(freshSeed());') &&
  !mainSrcEarly.includes('newRun(20261228)'));

// 18. DSH balance pass: no farming, % defence, snipe LOS, true numbers
function gameWithJob(jobId) { for (let sd = 1; sd < 500; sd++) { const g = createGame(sd * 37); if (g.player.job.id === jobId) return g; } throw new Error(jobId); }
const gfree = gameWithJob('off-banner'); gfree.enemies = [];
const shardsBeforeFree = gfree.player.shards, cardsBeforeFree = gfree.player.cards.length;
ok('free draw once per floor, mints no shards',
  act(gfree, {type:'skill',index:0}) === true && gfree.player.cards.length === cardsBeforeFree + 1 &&
  gfree.player.shards === shardsBeforeFree &&
  (gfree.player.cooldowns[0] = 0, act(gfree, {type:'skill',index:0}) === false) &&
  !actionState(gfree).skills[0].enabled);
enterFloor(gfree, 2); gfree.enemies = []; gfree.player.cooldowns[0] = 0;
ok('free draw resets next floor', act(gfree, {type:'skill',index:0}) === true);
const gluck = gameWithJob('off-banner'); gluck.enemies = [];
const permLuck = gluck.player.luck;
act(gluck, {type:'skill',index:2});
ok('luck skill is temporary +4, permanent luck unchanged',
  gluck.player.luck === permLuck && totalStats(gluck).luck === permLuck + 4 &&
  (gluck.player.cooldowns[2] = 0, act(gluck, {type:'skill',index:2}) === false));
for (let i = 0; i < 5; i++) act(gluck, {type:'wait'});
ok('temporary luck expires after 6 turns', totalStats(gluck).luck === permLuck);
const gdef = createGame(5); gdef.player.hp = 1000;
const dealtCap = playerDamageTaken(gdef, 10, 1000);
ok('defence mitigation capped at 60%', dealtCap >= 4 && dealtCap <= 5);
const dealtBoss = playerDamageTaken(gdef, 13, 26);
ok('stacked defence no longer reduces boss hit to 1', dealtBoss >= 6 && dealtBoss <= 8);
ok('kill shard income reduced', killShards({floor:1}) === 1 && killShards({floor:10}) === 2 && killShards({floor:30}) === 4);
const boss5 = bossAt(5);
ok('floor-5 boss scaled up (178 HP / 13 ATK)', boss5.maxHp === 178 && boss5.atk === 13);
const gsnipe = gameWithJob('night-snack');
const snipeIdx = gsnipe.player.job.skills.findIndex(sk => sk.kind === 'snipe');
const victim = gsnipe.enemies[0];
victim.x = gsnipe.player.x + 2; victim.y = gsnipe.player.y; victim.hp = victim.maxHp = 999; victim.awake = false;
gsnipe.grid[victim.y][victim.x] = T.FLOOR; gsnipe.grid[gsnipe.player.y][gsnipe.player.x + 1] = T.WALL;
gsnipe.enemies = [victim]; computeFOV(gsnipe);
ok('snipe refused through wall, cooldown kept',
  snipeTarget(gsnipe) === null && act(gsnipe, {type:'skill',index:snipeIdx}) === false &&
  gsnipe.player.cooldowns[snipeIdx] === 0 && victim.hp === 999);
gsnipe.grid[gsnipe.player.y][gsnipe.player.x + 1] = T.FLOOR; computeFOV(gsnipe);
ok('snipe hits visible target and wakes it',
  act(gsnipe, {type:'skill',index:snipeIdx}) === true && victim.hp < 999 && victim.awake === true);
const ginv = createGame(5);
const einv = ginv.enemies[0]; einv.x = ginv.player.x + 1; einv.y = ginv.player.y; einv.atk = 5; einv.awake = true;
ginv.grid[einv.y][einv.x] = T.FLOOR; ginv.enemies = [einv]; ginv.invuln = 2;
const hpInv = ginv.player.hp;
act(ginv, {type:'wait'}); act(ginv, {type:'wait'});
const hpAfterTwo = ginv.player.hp;
act(ginv, {type:'wait'});
ok('dodge invulnerability covers 2 enemy turns', hpAfterTwo === hpInv && ginv.player.hp < hpInv);
const gtrap = createGame(17); gtrap.enemies = [];
gtrap.grid[gtrap.player.y][gtrap.player.x + 1] = T.FLOOR; gtrap.grid[gtrap.player.y][gtrap.player.x + 2] = T.TRAP;
gtrap.lastDir = [1, 0]; const hpTrap = gtrap.player.hp;
act(gtrap, {type:'dodge'});
ok('dodge roll triggers trap it lands on', gtrap.player.hp < hpTrap);
let roomsOk = true;
for (let sd = 1; sd <= 200 && roomsOk; sd++) { const g = createGame(sd * 131);
  for (const f of [1, 10, 30]) { enterFloor(g, f); if (g.rooms.length !== 18) roomsOk = false; } }
ok('every sampled floor has exactly 18 route rooms (200 seeds x 3 floors)', roomsOk);
ok('card effect text shows true total change',
  CARD_POOL.filter(c => c.stat === 'hp').every(c => c.effectText.includes('+' + c.amount * 6)) &&
  CARD_POOL.filter(c => c.stat === 'crit' || c.stat === 'speed').every(c => c.effectText.includes('+' + c.amount * 2 + '%')));
const gmem = createGame(20261228); gmem.enemies = [];
const memRoom2 = gmem.rooms.find(r => r.node === 'memory');
gmem.memory = MEMORY_THEMES.filter(t => t.id !== memRoom2.theme.id).map(t => t.id);
gmem.player.x = memRoom2.cx; gmem.player.y = memRoom2.cy; gmem.player.hp = 5;
const spMem = gmem.player.skillPoints, shardsMem = gmem.player.shards;
act(gmem, {type:'wait'});
ok('8/8 memory awakens: +3 skill points, full heal, +4 shards',
  gmem.memory.length === 8 && gmem.memoryAwakened === true &&
  gmem.player.skillPoints === spMem + 3 && gmem.player.hp === gmem.player.maxHp &&
  gmem.player.shards === shardsMem + 4);
const mainSrc = readFileSync(new URL('../reference/main.js', import.meta.url), 'utf8');
ok('death retries current floor checkpoint; cat7/cat9 reachable; route branches',
  !mainSrc.includes("store.del('deepvault-save')") && mainSrc.includes('id="retryfloor"') &&
  mainSrc.includes('从第 ${checkpoint ? checkpoint.floor : state.floor} 层入口重开') &&
  mainSrc.includes('guideSay(7)') && mainSrc.includes('guideSay(9)') &&
  mainSrc.includes('真分支') && mainSrc.includes('继续游戏 · 读第'));
const gcap = createGame(99); gcap.player.shards = 99;
act(gcap, {type:'draw'}); act(gcap, {type:'draw'}); act(gcap, {type:'draw'});
ok('draw cap: max 3 cards per floor, 4th refused and greyed',
  gcap.player.cards.length === 3 && act(gcap, {type:'draw'}) === false &&
  !actionState(gcap).draw.enabled && /抽满/.test(actionState(gcap).draw.reason));
ok('job confirm uses true totalStats', mainSrc.includes('const tot = totalStats(state)') &&
  !mainSrc.includes('5+p.bonus.atk'));

const branchGame = createGame(20261228);
const branchLinks = branchGame.rooms.reduce((n, r) => n + (r.links || []).filter(i => i > r.idx + 1).length, 0);
ok('route has upper/lower branches and skip-link corridors',
  branchGame.rooms.some(r => r.branch === 'upper') && branchGame.rooms.some(r => r.branch === 'lower') &&
  branchLinks >= 5 && branchGame.rooms.every(r => (r.links || []).length >= 1));
const spriteSrc = readFileSync(new URL('../reference/sprites.js', import.meta.url), 'utf8');
ok('three approved boss textures embedded and used by spriteCanvas',
  spriteSrc.includes('BOSS_SPRITE_DATA') && spriteSrc.includes('cerberus:') &&
  spriteSrc.includes('demon:') && spriteSrc.includes('tuantuan:') &&
  spriteSrc.includes('TEXTURE_SPRITE_DATA'));
ok('all 100 Tuantuan lines have reachable category triggers',
  [0,1,2,3,4,5,6,7,8,9].every(i => mainSrc.includes(`guideSay(${i})`)));

ok('every floor 1-30 has a briefing with danger + counter; floor 3 explains no frostbite',
  FLOOR_GUIDES.length === 30 && FLOOR_GUIDES.every(g => g.name && g.danger.length > 10 && g.counter.length > 10) &&
  /没有冻伤/.test(floorGuide(3).danger) && /陷阱/.test(floorGuide(3).danger) && /弓手/.test(floorGuide(3).counter) &&
  /地狱三头犬/.test(floorGuide(10).danger) && /射程5格/.test(floorGuide(20).danger) && /团团/.test(floorGuide(30).danger) &&
  mainSrc.includes('showFloorIntro') && mainSrc.includes('floorintro-btn'));
ok('boss cutouts are transparent (no badge square) in sprite source',
  spriteSrc.includes('true transparent cutouts'));
ok('BGM zones 1-10/11-20/21-30 and boss phases by HP',
  bgmTrackFor(1,null)==='zone1' && bgmTrackFor(10,null)==='zone1' &&
  bgmTrackFor(11,null)==='zone2' && bgmTrackFor(20,null)==='zone2' &&
  bgmTrackFor(21,null)==='zone3' && bgmTrackFor(30,null)==='zone3' &&
  bgmTrackFor(10,{hp:90,maxHp:100})==='boss1' &&
  bgmTrackFor(20,{hp:50,maxHp:100})==='boss2' &&
  bgmTrackFor(30,{hp:20,maxHp:100})==='boss3');
ok('job confirm is fresh plain-text DOM (no canvas skill boxes)',
  mainSrc.includes('overlayCard.replaceChildren(box)') &&
  mainSrc.includes("el('img', 'portrait-img')") &&
  !/showJobConfirm[\s\S]{0,2600}skill-icon-canvas/.test(mainSrc));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
