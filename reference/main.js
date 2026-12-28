import { createGame, act, T, W, H, MAX_FLOOR, CARD_POOL } from './core.js';
import { drawSprite } from './sprites.js';
import { sfx, setMuted, isMuted } from './audio.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const TS = 48, VIEW_W = cv.width / TS, VIEW_H = cv.height / TS; let camX = 0, camY = 0;
const $ = id => document.getElementById(id);
const hud = $('hud'), logEl = $('log'), seedInput = $('seed'), equipEl = $('equip');
const overlay = $('overlay'), overlayCard = $('overlay-card');
let state, facing = 1, anim = null, particles = [], floaters = [], shake = 0, pathQueue = [], projectiles = [];

// Floor themes (presentation only): [wallTop, wallFace, floorA, floorB, dim]
const THEMES = [
  ['#4c4460','#352f45','#262230','#201c2a','#15131c'], // 1-3 damp cellar
  ['#5c4638','#40302a','#2a211c','#241b17','#17120f'], // 4-6 forge
  ['#3d4a6e','#2a3350','#1e2438','#191f30','#10141f'], // 7-9 wraith gallery
  ['#6e3444','#4a2230','#2e1a22','#26151c','#180d12'], // 10 warden sanctum
];
const theme = () => THEMES[state.floor >= 26 ? 3 : state.floor >= 16 ? 2 : state.floor >= 8 ? 1 : 0];
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663) ^ (state.floor * 83492791)) >>> 0;

function snapshot() {
  const m = new Map();
  m.set('player', { x: state.player.x, y: state.player.y });
  state.enemies.forEach((e, i) => m.set(e, { x: e.x, y: e.y }));
  return { pos: m, hp: state.player.hp, kills: state.player.kills, gold: state.player.gold,
           level: state.player.level, floor: state.floor, logLen: state.log.length,
           enemies: new Map(state.enemies.map(e => [e, e.hp])) };
}

function burst(x, y, color, n = 14) {
  for (let i = 0; i < n && particles.length < 240; i++)
    particles.push({ x: x * TS + TS / 2, y: y * TS + TS / 2,
      vx: (Math.random() - .5) * 3.2, vy: (Math.random() - .7) * 3.2,
      life: 1, color, size: 2 + Math.random() * 3 });
}
function floater(x, y, text, color) {
  floaters.push({ x: x * TS + TS / 2, y: y * TS, text, color, life: 1 });
}

function feedback(before) {
  const p = state.player, newLogs = state.log.slice(before.logLen).join(' ');
  if (p.hp < before.hp) { floater(p.x, p.y, `-${before.hp - p.hp}`, '#ff5c4d'); shake = 5; burst(p.x, p.y, '#ff5c4d', 10); sfx('hurt'); }
  for (const [e, hp] of before.enemies) {
    if (!state.enemies.includes(e)) { burst(e.x, e.y, '#e06a6a', 20); floater(e.x, e.y, `+${e.xp} XP`, '#f0c75e'); }
    else if (e.hp < hp) { floater(e.x, e.y, `-${hp - e.hp}`, '#ffd166'); burst(e.x, e.y, '#ffd166', 7); sfx('hit');
      const ATK_EMOJI = {'night-snack':'🍜','slacker':'🐟','all-nighter':'🌙','big-eater':'🍚','off-banner':'🃏','stubborn':'💬','lying-flat':'🛏️'};
      projectiles.push({x0:state.player.x,y0:state.player.y,x1:e.x,y1:e.y,t:0,emoji:ATK_EMOJI[state.player.job.id]||'⚔️'}); }
  }
  if (p.kills > before.kills) sfx('kill');
  if (p.gold > before.gold) { floater(p.x, p.y, `+${p.gold - before.gold} gold`, '#ffd166'); sfx('pickup'); }
  if (/Picked up|Equipped/.test(newLogs)) sfx('pickup');
  if (/potion and recover/.test(newLogs)) { floater(p.x, p.y, '+HP', '#7ee08a'); sfx('potion'); }
  if (/Level up/.test(newLogs)) { floater(p.x, p.y, 'LEVEL UP!', '#b8a6ff'); burst(p.x, p.y, '#b8a6ff', 26); sfx('levelup'); }
  if (/spike trap/.test(newLogs)) sfx('trap');
  if (state.floor > before.floor) { sfx('stairs'); if (state.floor % 5 === 0) setTimeout(() => sfx('boss'), 350); }
  if (state.won) sfx('win'); else if (state.over) sfx('die');
}

function doAct(a) {
  if (state.over && a.type !== 'restart') return;
  const before = snapshot();
  const consumed = act(state, a);
  if (a.type === 'move' && a.dx) facing = a.dx;
  if (consumed) {
    anim = { t0: performance.now(), dur: 130, from: before.pos };
    if (a.type === 'move' && state.player.hp >= before.hp) sfx('step');
    feedback(before);
  }
  renderHud();
}

function renderHud() {
  const p = state.player, hpPct = Math.max(0, p.hp / p.maxHp * 100), xpPct = p.xp / (p.level * 20) * 100;
  hud.innerHTML =
    `<span class="chip">🏰 Floor <b>${state.floor}/${MAX_FLOOR}</b></span>` +
    `<span class="chip hp${p.hp <= p.maxHp * .3 ? ' low' : ''}">❤️ <b>${p.hp}/${p.maxHp}</b><span class="meter"><i style="width:${hpPct}%"></i></span></span>` +
    `<span class="chip">⭐ Lv <b>${p.level}</b><span class="meter xp"><i style="width:${xpPct}%"></i></span></span>` +
    `<span class="chip">🪙 <b>${p.gold}</b></span><span class="chip">🧪 <b>${p.potions}</b></span>` +
    `<span class="chip">⚔️ Kills <b>${p.kills}</b></span><span class="chip">💎 <b>${p.shards}</b></span><span class="chip">🍀 <b>${p.luck}</b></span><span class="chip">✨ <b>${p.skillPoints}</b></span><span class="chip">🎲 Seed <b>${state.seed}</b></span>` +
    `<span class="chip">⏱️ Turn <b>${state.turn}</b></span>`;
  equipEl.innerHTML =
    `🗡️ <b>${p.weapon.name}</b> · ATK +${p.weapon.atk}<br>` +
    `🛡️ <b>${p.armor.name}</b> · DEF +${p.armor.def}<br>` +
    `<span style="color:#8a8068">Better gear auto-equips on pickup; weaker finds are discarded and noted in the chronicle.</span>`;
  $('job').innerHTML = `${p.job.emoji} <b>${p.job.name}</b> · ${p.job.en}<br><span style="color:#8a8068">${p.job.desc}</span>`;
  const uniq = new Set(p.cards).size;
  $('build').innerHTML =
    `💎 碎片 <b>${p.shards}</b>（抽卡10/次，杀怪掉） · ✨ 技能点 <b>${p.skillPoints}</b><br>` +
    `🍀 幸运 <b>${p.luck}</b>（越高越容易出SSR/UR） · 🃏 收集 <b>${uniq}/${CARD_POOL.length}</b>` +
    `<button id="drawbtn">🎰 抽卡 Draw (G) · 10💎</button>` +
    `<div class="alloc">` +
    [['atk','⚔️ 攻击'],['def','🛡️ 防御'],['hp','❤️ 生命'],['crit','💥 暴击'],['speed','💨 移速/闪避'],['luck','🍀 幸运']]
      .map(([k, label]) => `<button data-alloc="${k}" ${p.skillPoints ? '' : 'disabled'}>${label} +1${k === 'luck' ? ' (' + p.luck + ')' : ' (' + p.bonus[k] + ')'}</button>`).join('') +
    `</div><span style="color:#8a8068">抽到卡得技能点，点上面自由加点。</span>`;
  $('drawbtn').onclick = drawCard;
  document.querySelectorAll('[data-alloc]').forEach(b => b.onclick = () => { doAct({ type: 'allocate', stat: b.dataset.alloc }); sfx('pickup'); });
  $('skills').innerHTML = p.job.skills.map((sk, i) =>
    `<button data-skill="${i}" ${p.cooldowns[i] ? 'disabled' : ''} title="${sk.desc}">${sk.emoji} ${sk.name} (${i + 1})${p.cooldowns[i] ? ' · CD ' + p.cooldowns[i] : ''}</button>`).join('');
  document.querySelectorAll('[data-skill]').forEach(b => b.onclick = () => useSkill(+b.dataset.skill));
  const boss = state.enemies.find(e => e.kind === 'boss' && state.visible.has(e.x + ',' + e.y));
  $('bossbar').hidden = !boss;
  if (boss) $('bossfill').style.width = Math.max(0, boss.hp / boss.maxHp * 100) + '%';
  logEl.innerHTML = state.log.slice(-14).map(m => `<div>${m}</div>`).join('');
  logEl.scrollTop = logEl.scrollHeight;
  if (state.over) {
    overlay.hidden = false;
    overlayCard.innerHTML = state.won
      ? `<h2>🏆 YOU WIN!</h2><p>The Vault Warden falls. The treasure is yours.</p>
         <p>Floor ${state.floor} · ${p.kills} kills · ${p.gold} gold · ${state.turn} turns · seed ${state.seed}</p>
         <button onclick="document.getElementById('random').click()">🎲 New run</button>`
      : `<h2>💀 YOU DIED</h2><p>The Deep Vault claims another hero on floor ${state.floor}.</p>
         <p>${p.kills} kills · ${p.gold} gold · ${state.turn} turns · seed ${state.seed}</p>
         <button onclick="document.getElementById('new').click()">↻ Retry same seed</button>
         <button onclick="document.getElementById('random').click()">🎲 New seed</button>`;
  } else overlay.hidden = true;
}

function draw(now) {
  const p = state.player, [wallTop, wallFace, floorA, floorB, dim] = theme();
  const t = anim ? Math.min(1, (now - anim.t0) / anim.dur) : 1;
  const ease = 1 - Math.pow(1 - t, 2);
  const posOf = (obj, x, y) => {
    const f = anim && anim.from.get(obj);
    return f ? [ (f.x + (x - f.x) * ease) * TS, (f.y + (y - f.y) * ease) * TS ] : [x * TS, y * TS];
  };
  camX = Math.max(0, Math.min(W - VIEW_W, p.x - VIEW_W / 2));
  camY = Math.max(0, Math.min(H - VIEW_H, p.y - VIEW_H / 2));
  ctx.save();
  if (shake > 0) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .82; if (shake < .4) shake = 0; }
  ctx.fillStyle = '#050408'; ctx.fillRect(-8, -8, cv.width + 16, cv.height + 16);
  ctx.translate(-camX * TS, -camY * TS);
  for (let y = Math.floor(camY); y < Math.min(H, camY + VIEW_H + 1); y++) for (let x = Math.floor(camX); x < Math.min(W, camX + VIEW_W + 1); x++) {
    const k = x + ',' + y, vis = state.visible.has(k);
    if (!vis && !state.explored.has(k)) continue;
    const tile = state.grid[y][x], px = x * TS, py = y * TS;
    if (tile === T.WALL) {
      const belowOpen = y + 1 < H && state.grid[y + 1][x] !== T.WALL;
      ctx.fillStyle = vis ? wallTop : dim; ctx.fillRect(px, py, TS, belowOpen ? TS * .55 : TS);
      if (belowOpen) { ctx.fillStyle = vis ? wallFace : dim; ctx.fillRect(px, py + TS * .55, TS, TS * .45);
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(px, py + TS * .55, TS, 2);
        if (hash(x, y) % 3 === 0) ctx.fillRect(px + TS * .45, py + TS * .72, 2, TS * .24); }
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(px, py, TS, 2);
    } else {
      ctx.fillStyle = vis ? ((x + y) % 2 ? floorA : floorB) : dim;
      ctx.fillRect(px, py, TS, TS);
      if (vis && hash(x, y) % 7 === 0) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(px + 4 + hash(y, x) % 10, py + 5 + hash(x, y + 9) % 10, 3, 2); }
      if (vis && tile === T.STAIRS) {
        const glow = .55 + .35 * Math.sin(now / 380);
        ctx.fillStyle = `rgba(240,199,94,${glow * .28})`; ctx.beginPath();
        ctx.arc(px + TS / 2, py + TS / 2, TS * .62, 0, 7); ctx.fill();
        ctx.fillStyle = '#241c3d'; ctx.fillRect(px + 3, py + 4, TS - 6, TS - 7);
        ctx.fillStyle = '#f0c75e';
        for (let i = 0; i < 3; i++) ctx.fillRect(px + 4 + i * 4, py + 6 + i * 4, TS - 8 - i * 4, 3);
      }
      if (vis && tile === T.TRAP) {
        ctx.fillStyle = '#6e3b32';
        for (let i = 0; i < 3; i++) { ctx.beginPath();
          ctx.moveTo(px + 4 + i * 6, py + TS - 4); ctx.lineTo(px + 7 + i * 6, py + 7); ctx.lineTo(px + 10 + i * 6, py + TS - 4); ctx.fill(); }
      }
    }
  }
  for (const it of state.items) {
    if (!state.visible.has(it.x + ',' + it.y)) continue;
    const bob = Math.sin(now / 420 + it.x) * 1.6;
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath();
    ctx.ellipse(it.x * TS + TS / 2, it.y * TS + TS - 3, TS * .3, 3, 0, 0, 7); ctx.fill();
    drawSprite(ctx, it.type, it.x * TS + 2, it.y * TS + 1 + bob, TS - 4);
  }
  for (const e of state.enemies) {
    if (!state.visible.has(e.x + ',' + e.y)) continue;
    const [ex, ey] = posOf(e, e.x, e.y), big = e.kind === 'boss';
    if (big) { ctx.fillStyle = `rgba(255,59,107,${.16 + .08 * Math.sin(now / 300)})`;
      ctx.beginPath(); ctx.arc(ex + TS / 2, ey + TS / 2, TS * .85, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath();
    ctx.ellipse(ex + TS / 2, ey + TS - 2, TS * .34, 3.5, 0, 0, 7); ctx.fill();
    drawSprite(ctx, e.kind, ex + (big ? -3 : 1), ey + (big ? -6 : 0), big ? TS + 6 : TS - 2, e.x > p.x);
    if (e.hp < e.maxHp) {
      ctx.fillStyle = '#120f18'; ctx.fillRect(ex + 2, ey + TS - 4, TS - 4, 4);
      ctx.fillStyle = '#e06a6a'; ctx.fillRect(ex + 3, ey + TS - 3, (TS - 6) * Math.max(0, e.hp / e.maxHp), 2);
    }
  }
  const [ppx, ppy] = posOf('player', p.x, p.y);
  const breathe = Math.sin(now / 520) * 1.1;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath();
  ctx.ellipse(ppx + TS / 2, ppy + TS - 2, TS * .34, 3.5, 0, 0, 7); ctx.fill();
  drawSprite(ctx, 'player', ppx + 1, ppy - 1 + breathe * .4, TS - 2, facing < 0);
  projectiles = projectiles.filter(pr => pr.t < 1);
  ctx.font = `${TS * .72}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const pr of projectiles) { pr.t += .09;
    const px = (pr.x0 + (pr.x1 - pr.x0) * pr.t) * TS + TS / 2;
    const py = (pr.y0 + (pr.y1 - pr.y0) * pr.t) * TS + TS / 2 - Math.sin(pr.t * Math.PI) * TS * .45;
    ctx.save(); ctx.translate(px, py); ctx.rotate(pr.t * 6.28); ctx.fillText(pr.emoji, 0, 0); ctx.restore(); }
  // Torch light + vignette over the lit area.
  const grad = ctx.createRadialGradient(ppx + TS / 2, ppy + TS / 2, TS * 1.2, ppx + TS / 2, ppy + TS / 2, TS * 7.2);
  grad.addColorStop(0, 'rgba(255,190,90,.06)'); grad.addColorStop(.55, 'rgba(255,160,60,.02)');
  grad.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = grad; ctx.fillRect(camX * TS - 8, camY * TS - 8, cv.width + 16, cv.height + 16);
  particles = particles.filter(pt => pt.life > 0);
  for (const pt of particles) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += .07; pt.life -= .035;
    ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, pt.size, pt.size); }
  ctx.globalAlpha = 1;
  floaters = floaters.filter(f => f.life > 0);
  ctx.font = `bold ${TS * .62}px monospace`; ctx.textAlign = 'center';
  for (const f of floaters) { f.y -= .55; f.life -= .022;
    ctx.globalAlpha = Math.max(0, f.life); ctx.fillStyle = '#120f18'; ctx.fillText(f.text, f.x + 1, f.y + 1);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (pathQueue.length && t >= 1 && !state.over) {
    const step = pathQueue.shift();
    if (state.enemies.some(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 1)) pathQueue = [];
    else doAct({ type: 'move', dx: step[0], dy: step[1] });
  }
  requestAnimationFrame(draw);
}

function drawCard() {
  const before = state.player.cards.length;
  doAct({ type: 'draw' });
  if (state.player.cards.length === before) return;
  const c = state.lastCard;
  sfx(c.rarity === 'SSR' || c.rarity === 'UR' ? 'win' : 'levelup');
  burst(state.player.x, state.player.y, c.rarity === 'UR' ? '#ff3b6b' : '#f0c75e', 30);
  $('cardbox').innerHTML =
    `<div class="gcard ${c.rarity}"><div style="letter-spacing:3px;color:#f0c75e">${c.rarity}</div>` +
    `<div class="emoji">${c.emoji}</div><div class="cname">${c.name}</div><div class="cen">${c.en}</div>` +
    `<div class="pts">✨ +${c.points} 技能点</div></div>` +
    `<button onclick="document.getElementById('cardmodal').hidden=true">收下，去加点</button>`;
  $('cardmodal').hidden = false;
}
function useSkill(i) {
  const before = snapshot();
  if (act(state, { type: 'skill', index: i })) {
    anim = { t0: performance.now(), dur: 160, from: before.pos };
    const sk = state.player.job.skills[i];
    burst(state.player.x, state.player.y, '#b8a6ff', 22);
    floater(state.player.x, state.player.y, `${sk.emoji} ${sk.name}`, '#b8a6ff');
    sfx(sk.kind === 'heal' ? 'potion' : 'hit');
    if (sk.kind === 'freedraw' && state.lastCard) { /* card logged */ }
    feedback(before);
  }
  renderHud();
}
function newRun(seed) {
  state = createGame(seed); seedInput.value = seed;
  particles = []; floaters = []; pathQueue = []; anim = null; facing = 1;
  renderHud();
}
function readSeed() {
  const raw = seedInput.value.trim();
  if (raw === '') return Math.floor(Math.random() * 1e9);
  const n = parseInt(raw, 10);
  return Number.isNaN(n) ? Math.floor(Math.random() * 1e9) : (n >>> 0);
}

const KEYS = { ArrowUp:[0,-1], w:[0,-1], ArrowDown:[0,1], s:[0,1], ArrowLeft:[-1,0], a:[-1,0], ArrowRight:[1,0], d:[1,0] };
addEventListener('keydown', e => {
  if (e.target === seedInput) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS[k]) { e.preventDefault(); pathQueue = []; doAct({ type: 'move', dx: KEYS[k][0], dy: KEYS[k][1] }); }
  else if (k === 'q') doAct({ type: 'potion' });
  else if (k === '.') doAct({ type: 'wait' });
  else if (e.key === '>') doAct({ type: 'descend' });
  else if (k === 'r') newRun(state.seed);
  else if (k === 'g') drawCard();
  else if (['1','2','3'].includes(k)) useSkill(+k - 1);
});
$('new').onclick = () => newRun(readSeed());
$('random').onclick = () => newRun(Math.floor(Math.random() * 1e9));
$('potion').onclick = () => doAct({ type: 'potion' });
$('descend').onclick = () => doAct({ type: 'descend' });
$('wait').onclick = () => doAct({ type: 'wait' });
$('mute').onclick = e => { setMuted(!isMuted()); e.target.textContent = isMuted() ? '🔇 Muted' : '🔊 Sound'; };

// Hold-to-move pad (140ms repeat, stops next to enemies via pathQueue guard feel).
document.querySelectorAll('#pad button').forEach(b => {
  const [dx, dy] = b.dataset.d.split(',').map(Number);
  let timer = null;
  const start = e => { e.preventDefault(); doAct({ type: 'move', dx, dy });
    timer = setInterval(() => doAct({ type: 'move', dx, dy }), 170); };
  const stop = () => clearInterval(timer);
  b.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
});

// Tap a lit/explored tile to pathfind (presentation BFS; core rules still apply per step).
cv.addEventListener('pointerdown', e => {
  if (state.over) return;
  const r = cv.getBoundingClientRect();
  const tx = Math.floor(camX + (e.clientX - r.left) / r.width * VIEW_W), ty = Math.floor(camY + (e.clientY - r.top) / r.height * VIEW_H);
  if (tx < 0 || ty < 0 || tx >= W || ty >= H || state.grid[ty][tx] === T.WALL) return;
  if (!state.explored.has(tx + ',' + ty)) return;
  const foe = state.enemies.find(en => en.x === tx && en.y === ty);
  if (foe && Math.abs(tx - state.player.x) + Math.abs(ty - state.player.y) === 1) {
    doAct({ type: 'move', dx: tx - state.player.x, dy: ty - state.player.y }); return;
  }
  const prev = new Map([[state.player.x + ',' + state.player.y, null]]), q = [[state.player.x, state.player.y]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === tx && y === ty) break;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k)) continue;
      if (state.grid[ny][nx] === T.WALL || !state.explored.has(k)) continue;
      if (state.enemies.some(en => en.x === nx && en.y === ny)) continue;
      prev.set(k, [x, y]); q.push([nx, ny]);
    }
  }
  if (!prev.has(tx + ',' + ty)) return;
  const steps = []; let cur = [tx, ty];
  while (prev.get(cur[0] + ',' + cur[1])) { const pr = prev.get(cur[0] + ',' + cur[1]);
    steps.unshift([cur[0] - pr[0], cur[1] - pr[1]]); cur = pr; }
  pathQueue = steps.slice(0, 24);
});

newRun(20261228);
requestAnimationFrame(draw);
