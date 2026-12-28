import { createGame, act, T, W, H, MAX_FLOOR, CARD_POOL, totalStats, NODE_TYPES, MEMORY_THEMES, JOBS, mulberry32, enterFloor, actionState, floorGuide } from './core.js';
import { drawSprite, spriteCanvas, drawSkillIcon, drawCardArt, drawJobPortrait, motifCanvas, skillIconMotif, jobSpritesReady, onJobSpritesReady, JOB_SPRITE_DATA } from './sprites.js';
const BUILD = 'v2026.12.28-2310'; // visible build tag: if this is not on the start screen, it is a cached old page
import { TUANTUAN_LINES } from './lines.js';
import { sfx, setMuted, isMuted, updateBgm, bgmSetMuted } from './audio.js';
import { initI18n, trText } from './i18n.js';

// Every fresh run / job draw gets a brand-new seed. The seeded RNG still
// makes a given seed reproducible (tests, balance bot, shared seeds), but
// the start screen must never boot from one fixed seed -- that made the
// slot reveal the same predetermined job on every visit.
function freshSeed() {
  let seed;
  do {
    seed = (globalThis.crypto && crypto.getRandomValues)
      ? crypto.getRandomValues(new Uint32Array(1))[0] % 1000000000
      : Math.floor(Math.random() * 1e9);
  } while (typeof state !== 'undefined' && state && seed === state.seed);
  return seed;
}

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
// Phone: same 24x16 view at 32px tiles (768x512) instead of 1152x768.
// The full-size canvas repainting every frame while the long page scrolls
// was tearing into horizontal bands on mobile GPUs.
const TS = 48;
const RENDER_SCALE = Math.min(innerWidth, innerHeight) < 640 || innerWidth < 760 ? 2 / 3 : 1;
cv.width = 24 * TS * RENDER_SCALE; cv.height = 16 * TS * RENDER_SCALE;
const VIEW_W = 24, VIEW_H = 16; let camX = 0, camY = 0;
// Only paint while the canvas is actually on screen and the tab is visible;
// scrolling the panels below no longer fights a 60fps full-canvas repaint.
let stageVisible = true, rafPending = false, lastFrameAt = 0, frameTimer = 0, idleTimer = 0;
// A modal (job draw / confirm / card) must own the screen alone: painting
// the map behind it every frame is what tore the slot screen into
// horizontal bands on the owner's phone.
function modalOpen() {
  const o = document.getElementById('overlay'), c = document.getElementById('cardmodal');
  return !!((o && !o.hidden) || (c && !c.hidden));
}
function isBusy(now) {
  return !!((anim && now - anim.t0 < anim.dur + 40) || particles.length || floaters.length ||
    projectiles.length || hitFx.length || ash.length || fxRings.length || afterimages.length ||
    shake > 0 || pathQueue.length || (lunge && now - lunge.t0 < 260) || now - playerHitAt < 180);
}
// Full-map repaint is the expensive part on phones. Busy moments get
// ~45fps; idle does NOT repaint continuously (that fought scrolling and
// made walking stutter) — one slow tick a second keeps torch/bob alive.
function queueDraw() {
  if (rafPending || !stageVisible || document.hidden || modalOpen()) return;
  clearTimeout(idleTimer); idleTimer = 0;
  rafPending = true;
  requestAnimationFrame(now => { rafPending = false; lastFrameAt = now; draw(now); });
}
if ('IntersectionObserver' in window) new IntersectionObserver(es => {
  stageVisible = es[0].isIntersecting; if (stageVisible) queueDraw();
}, { rootMargin: '120px' }).observe(cv);
document.addEventListener('visibilitychange', queueDraw);
// While the page itself is scrolling, drop decorative effects that force
// repaint (shadows, shine, blur) so tiles rasterise cleanly.
// No body.scrolling class: toggling it on scroll start/end forced a
// full-page repaint (the click/scroll flash). Decorative effects are
// already off on phones via the max-width media queries.
const $ = id => document.getElementById(id);
const hud = $('hud'), logEl = $('log'), seedInput = $('seed'), equipEl = $('equip');
const overlay = $('overlay'), overlayCard = $('overlay-card');
// Start/job/card screens replace the game page instead of floating over
// it (fixed overlay + canvas tore into bands on the owner's phone).
let screenWasOpen = false, savedScrollY = 0;
function syncScreenOpen() {
  const open = modalOpen();
  document.body.classList.toggle('screen-open', open);
  if (open && !screenWasOpen) { savedScrollY = scrollY; scrollTo(0, 0); }
  else if (!open && screenWasOpen) { scrollTo(0, savedScrollY); queueDraw(); }
  screenWasOpen = open;
}
new MutationObserver(syncScreenOpen).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
new MutationObserver(syncScreenOpen).observe($('cardmodal'), { attributes: true, attributeFilter: ['hidden'] });
let state, facing = 1, anim = null, particles = [], floaters = [], ash = [], shake = 0, pathQueue = [], projectiles = [], afterimages = [], confirmed = false, guideTimer = 0;
let hitFx = [], fxRings = [], playerHitAt = 0, lunge = null;
let pathTarget = null, pathTrail = [], pathPurpose = null, pendingTapAction = null, pathStepsTaken = 0;
let currentObjective = null, guideFlashText = '', guideFlashUntil = 0;
let tutorialDone = { move:false, fight:false, loot:false, stairs:false };
try { tutorialDone = { ...tutorialDone, ...JSON.parse(localStorage.getItem('deepvault-tutorial') || '{}') }; } catch {}
function markTutorial(key) {
  if (tutorialDone[key]) return;
  tutorialDone[key] = true;
  try { localStorage.setItem('deepvault-tutorial', JSON.stringify(tutorialDone)); } catch {}
}
function clearPath() { pathQueue = []; pathTrail = []; pathTarget = null; pathPurpose = null; pendingTapAction = null; pathStepsTaken = 0; }
const ENEMY_CN = { rat:'洞穴老鼠怪', goblin:'哥布林怪', skeleton:'骷髅怪', archer:'暗弓手怪',
  orc:'兽人怪', wraith:'幽灵怪', boss:'守卫Boss', cerberus:'地狱三头犬', demon:'恶魔管家', tuantuan:'团团' };
let chaseWarnedFloor = 0;
let roomCacheFor = null, roomOfCache = new Map(), torchGrad = null, torchKey = '';

// Floor themes (presentation only): [wallTop, wallFace, floorA, floorB, dim]
const THEMES = [
  ['#4c4460','#352f45','#262230','#201c2a','#15131c'], // 1-3 damp cellar
  ['#5c4638','#40302a','#2a211c','#241b17','#17120f'], // 4-6 forge
  ['#3d4a6e','#2a3350','#1e2438','#191f30','#10141f'], // 7-9 wraith gallery
  ['#6e3444','#4a2230','#2e1a22','#26151c','#180d12'], // 10 warden sanctum
];
const theme = () => THEMES[state.floor >= 26 ? 3 : state.floor >= 16 ? 2 : state.floor >= 8 ? 1 : 0];
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663) ^ (state.floor * 83492791)) >>> 0;
const GUIDE_CATS = Object.fromEntries(TUANTUAN_LINES.map(([name,lines],i)=>[i,{name,lines}]));
function guideSay(catIdx, forceText) {
  let text = forceText;
  if (!text) {
    const cat = GUIDE_CATS[catIdx]; if (!cat) return;
    const pool = cat.lines.map((line,i)=>[catIdx+'-'+i,line]).filter(([k])=>!state.guideUsed.has(k));
    if (!pool.length) return;
    const [k,line] = pool[Math.floor(Math.random()*pool.length)];
    state.guideUsed.add(k); text = line;
  }
  state.guideLine = text;
  const bubble = $('guidebubble'); if (bubble) bubble.textContent = '团团：「' + text + '」';
  const meta = $('guidemeta'); if (meta) meta.textContent = `第四面墙已触发 ${state.guideUsed.size}/100 句 · 每句只说一次`;
  if (forceText) { guideFlashText = text; guideFlashUntil = Date.now() + 6500; }
  sfx(Math.random()<0.35 ? 'meow' : 'guide');
}
function guideCheck(before) {
  const p = state.player, hour = new Date().getHours();
  if (state.wallHits >= 3 && state.wallHits % 3 === 0) return guideSay(2);
  if (state.idleTurns >= 3) { state.idleTurns = 0; return guideSay(0); }
  if (p.hp <= p.maxHp * 0.3 && p.potions > 0 && Math.random() < 0.5) return guideSay(3);
  if (state.turn > 20 && p.cooldowns.every(c=>c===0) && Math.random() < 0.12) return guideSay(4);
  if (hour >= 0 && hour < 5 && Math.random() < 0.08) return guideSay(8);
  // cat9 速通/乱逛: deep exploration this floor, or a fast descent pace.
  if (state.visitedRooms.length >= 12 && Math.random() < 0.35) return guideSay(9);
  if (state.floor >= 3 && state.turn <= state.floor * 55 && Math.random() < 0.2) return guideSay(9);
  if (before && state.kills === undefined) return;
}

// Greyed-out action clicked: shake, denied buzz, Tuantuan explains why.
// The action itself never runs, so display and core logic stay in agreement.
function denied(btn, reason) {
  if (btn) { btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
  sfx('denied');
  if (reason) guideSay(null, reason);
  renderHud();
}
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
  if (p.hp < before.hp) { floater(p.x, p.y, `-${before.hp - p.hp}`, '#ff5c4d'); shake = 5; burst(p.x, p.y, '#ff5c4d', 12); sfx('hurt'); playerHitAt = performance.now(); }
  // Each hit plays its own move: job/skill sound + projectile motif, then
  // the struck enemy's own reaction sound, burst colour and cry.
  const hits = state.lastHits || [];
  hits.forEach((h, hi) => {
    const motif = h.source === 'basic' ? h.attack.motif : skillIconMotif(h.skillName);
    const color = h.source === 'basic' ? h.attack.color : h.fx.color;
    projectiles.push({ x0: h.fromX, y0: h.fromY, x1: h.x, y1: h.y, t: 0, motif, color });
    if (h.source === 'basic') lunge = { dx: Math.sign(h.x - h.fromX), dy: Math.sign(h.y - h.fromY), t0: performance.now() };
    hitFx.push({ x: h.x, y: h.y, name: h.name, t0: performance.now() + 110, crit: h.crit,
      killed: h.killed, dx: Math.sign(h.x - h.fromX), dy: Math.sign(h.y - h.fromY), color: h.hitFx.color });
    setTimeout(() => {
      burst(h.x, h.y, h.hitFx.color, h.crit ? 22 : 12);
      burst(h.x, h.y, color, h.crit ? 14 : 7);
      floater(h.x, h.y, `${h.crit ? '暴击 ' : ''}-${h.damage} ${h.hitFx.label}`, h.crit ? '#ff8fab' : '#ffd166');
      sfx(h.hitFx.sfx); if (h.crit) sfx('crit');
      if (h.killed) for (let i = 0; i < 42; i++) ash.push({ x: h.x * TS + 6 + Math.random() * (TS - 12),
        y: h.y * TS + TS - Math.random() * TS * .7, vx: (Math.random() - .5) * .7,
        vy: -.35 - Math.random() * .8, life: 1, size: 2 + Math.random() * 4,
        color: [h.hitFx.color, '#9aa6ba', '#6a7288', '#4a4238'][i % 4] });
    }, 110 + hi * 70);
  });
  for (const [e, hp] of before.enemies) {
    if (!state.enemies.includes(e) && !hits.some(h => h.killed && h.x === e.x && h.y === e.y)) {
      burst(e.x, e.y, '#e06a6a', 14);
      for (let i = 0; i < 42; i++) ash.push({ x: e.x * TS + 6 + Math.random() * (TS - 12), y: e.y * TS + TS - Math.random() * TS * .7,
        vx: (Math.random() - .5) * .7, vy: -.35 - Math.random() * .8, life: 1, size: 2 + Math.random() * 4,
        color: ['#9aa6ba','#6a7288','#4a4238','#c0c8d8'][i % 4] }); }
    if (!state.enemies.includes(e)) floater(e.x, e.y, `+${e.xp} XP`, '#f0c75e');
  }
  if (p.kills > before.kills) sfx('kill');
  if (p.gold > before.gold) { floater(p.x, p.y, `+${p.gold - before.gold} gold`, '#ffd166'); sfx('pickup'); }
  if (/Picked up|Equipped/.test(newLogs)) sfx('pickup');
  if (/potion and recover/.test(newLogs)) { floater(p.x, p.y, '+HP', '#7ee08a'); sfx('potion'); }
  if (/Level up/.test(newLogs)) { floater(p.x, p.y, 'LEVEL UP!', '#b8a6ff'); burst(p.x, p.y, '#b8a6ff', 26); sfx('levelup'); }
  if (/spike trap/.test(newLogs)) sfx('trap');
  if (/打开.*宝箱/.test(newLogs)) { sfx('chest'); burst(p.x,p.y,'#f0c75e',28); floater(p.x,p.y,'🎁 宝箱!','#f0c75e'); }
  if (/记忆碎片|休息房|小卖部|宝藏房|精英房|事件：/.test(newLogs)) { sfx('chest'); burst(p.x,p.y,'#b8a6ff',24); }
  if (/团团伸爪子拆|团团砌了面墙/.test(newLogs)) { sfx('meow'); shake = 4; burst(p.x,p.y,'#fda4af',26);
    guideSay(null, /拆/.test(newLogs) ? '近道开好啦，别死给我看。' : '墙砌好啦，走太顺没意思，绕一下吧。'); }
  if (/闪避翻滚/.test(newLogs)) { sfx('dodge'); afterimages.push({x:before.pos.get('player').x,y:before.pos.get('player').y,t0:performance.now()}); floater(p.x,p.y,'MISS','#67e8f9'); }
  if (state.floor > before.floor) { sfx('stairs'); if (state.floor % 5 === 0) setTimeout(() => sfx('boss'), 350); }
  if (state.won) sfx('win'); else if (state.over) sfx('die');
}

function doAct(a, btn) {
  if (!confirmed) return;
  const gate = { potion:'potion', descend:'descend', dodge:'dodge', chest:'chest' }[a.type];
  if (gate) { const st = actionState(state)[gate]; if (!st.enabled) return denied(btn, st.reason); }
  if (state.over && a.type !== 'restart') return;
  const before = snapshot();
  const consumed = act(state, a);
  if (a.type === 'move' && a.dx) facing = a.dx;
  if (consumed) {
    if (a.type === 'move') markTutorial('move');
    if (state.player.kills > before.kills) markTutorial('fight');
    if (a.type === 'openChest' || a.type === 'draw') markTutorial('loot');
    if (state.floor > before.floor) markTutorial('stairs');
    anim = { t0: performance.now(), dur: 105, from: before.pos };
    if (a.type === 'move' && state.player.hp >= before.hp) sfx('step');
    feedback(before); guideCheck(before);
    if (state.floor > before.floor) { saveGame(); actionSay('descend'); }
    else if (state.player.kills > before.kills && Math.random() < 0.45) actionSay('kill');
    else if (a.type === 'potion') actionSay('potion');
    const nearChest = state.items.find(it => it.type === 'chest' && Math.abs(it.x - state.player.x) + Math.abs(it.y - state.player.y) <= 2);
    if (nearChest && state.turn - lastChestHintTurn > 6) { lastChestHintTurn = state.turn; actionSay('chest'); }
    // First chaser each floor: name it plainly so it never reads as a pet.
    const chaser = state.enemies.find(e => e.awake &&
      Math.abs(e.x - state.player.x) + Math.abs(e.y - state.player.y) <= 3);
    if (chaser && chaseWarnedFloor !== state.floor) { chaseWarnedFloor = state.floor;
      guideSay(null, `身后跟过来的是${ENEMY_CN[chaser.bossType || chaser.kind] || chaser.name}，它醒了就会每回合朝你走一格追你，贴脸就咬。撞向它就能打，别让它一直跟着。`); }
  }
  renderHud();
}


let prevTotals = null;
const STAT_META = [['atk','⚔️ 总攻击'],['def','🛡️ 总防御'],['crit','💥 暴击'],['speed','💨 闪避'],['luck','🍀 幸运']];
function setText(el, text) { if (el && el.textContent !== String(text)) el.textContent = text; }
function statChipsHTML() {
  return STAT_META.map(([k, label]) =>
    `<span class="chip stat" data-stat="${k}">${label} <b data-stat-value></b><span class="delta" data-stat-delta hidden></span></span>`).join('');
}
function updateStatChips() {
  const totals = totalStats(state);
  for (const [k] of STAT_META) {
    const chip = hud.querySelector(`[data-stat="${k}"]`); if (!chip) continue;
    const v = totals[k], changed = prevTotals && prevTotals[k] !== v;
    const suffix = (k === 'crit' || k === 'speed') ? '%' : '';
    setText(chip.querySelector('[data-stat-value]'), `${v}${suffix}`);
    const delta = chip.querySelector('[data-stat-delta]');
    if (changed) { setText(delta, ` ${prevTotals[k]}→${v}`); delta.hidden = false; }
    else if (delta && !delta.hidden && !chip.classList.contains('flash')) delta.hidden = true;
    if (changed) { chip.classList.remove('flash'); void chip.offsetWidth; chip.classList.add('flash');
      clearTimeout(chip._flashTimer); chip._flashTimer = setTimeout(() => { chip.classList.remove('flash'); delta.hidden = true; }, 1250); }
  }
  prevTotals = totals;
}
function renderRoute() {
  const el = $('route'); if (!el) return;
  const cur = state.rooms[state.currentRoom];
  const nodeHtml = r => {
    const n = NODE_TYPES[r.node];
    const cls = r.idx === state.currentRoom ? 'cur' : state.visitedRooms.includes(r.idx) ? 'done' : 'todo';
    const links = (r.links || []).map(i => i + 1).join('/');
    return `<span class="node ${cls}" title="${r.theme.name} · ${n.name} · 连向节点${links}">${n.icon}</span>`;
  };
  const branchRow = (branch, label) => {
    const rooms = state.rooms.filter(r => r.branch === branch);
    return rooms.length ? `<div class="route-branch"><b>${label}</b><span class="route-line">${rooms.map(nodeHtml).join('<span class="node-link"></span>')}</span></div>` : '';
  };
  const branchLinks = state.rooms.reduce((n, r) => n + (r.links || []).filter(i => i > r.idx + 1).length, 0);
  el.innerHTML =
    `<div class="route-now">${cur ? `${cur.theme.icon} 现在：<b>${cur.theme.name}</b> · ${NODE_TYPES[cur.node].icon}${NODE_TYPES[cur.node].name} · ${cur.branch === 'upper' ? '上路' : '下路'}` : '走廊里 · 上下两路都能走'}</div>` +
    branchRow('upper', '上路') + branchRow('lower', '下路') +
    `<div class="route-meta">🧩 记忆碎片 <b>${state.memory.length}/${MEMORY_THEMES.length}</b> · 已探索节点 ${state.visitedRooms.length}/${state.rooms.length} · 分叉近道 ${branchLinks} 条<br>` +
    `<span style="color:#8a8068">真分支：上下两路和斜走廊都能绕开精英房；点地图选路，团团金色目标条会指最近的未探索边缘。</span></div>`;
}
function allocButtonsHTML(totals) {
  const can = actionState(state).allocate;
  return [['atk','⚔️ 攻击'],['def','🛡️ 防御'],['hp','❤️ 生命'],['crit','💥 暴击'],['speed','💨 闪避'],['luck','🍀 幸运']]
    .map(([k, label]) => {
      const step = k === 'hp' ? 6 : k === 'crit' || k === 'speed' ? 2 : 1;
      const suffix = (k === 'crit' || k === 'speed') ? '%' : '';
      const locked = can.enabled ? '' : ` class="locked" aria-disabled="true" title="${can.reason}"`;
      return `<button type="button" data-alloc="${k}"${locked}>${label} +${step}${suffix}（1加点）<br><small>总 ${totals[k]}${suffix} → ${totals[k] + step}${suffix}${can.enabled ? '' : ' · 无技能点'}</small></button>`;
    }).join('');
}
function setLocked(el, st, label) {
  if (!el) return;
  el.classList.toggle('locked', !st.enabled);
  el.setAttribute('aria-disabled', String(!st.enabled));
  el.title = st.enabled ? '' : st.reason;
  if (label && el._label !== label) { el._label = label; el.innerHTML = label; }
}
function updateActionButtons() {
  const p = state.player, st = actionState(state);
  const foe = state.enemies.filter(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1)
    .sort((a, b) => a.hp - b.hp)[0];
  setLocked($('attackbtn'), st.attack,
    foe ? `⚔️ ${p.job.attack.name} · 打 ${foe.name}` : `⚔️ 攻击 ATTACK<small> · 旁边没怪</small>`);
  setLocked($('potion'), st.potion, `🧪 Potion (Q) · ${p.potions}瓶${p.hp >= p.maxHp ? ' · 满血' : ''}`);
  setLocked($('descend'), st.descend, `⬇ Descend (&gt;)${st.descend.enabled ? '' : ' · 不在楼梯上'}`);
  setLocked($('dodge'), st.dodge, `💨 闪避 Dodge${state.dodgeCd ? ` · 冷却${state.dodgeCd}` : ''}`);
  setLocked($('chest'), st.chest, `🎁 开宝箱 (F)${st.chest.enabled ? '' : ' · 附近没有'}`);
}

// Panel signatures: rebuilding every panel's innerHTML + skill icons +
// route + log on EVERY step was the walking stutter on phones. Only the
// chips / action buttons update per turn; heavy panels rebuild on change.
let hudSig = {};
function sigChanged(key, sig) { if (hudSig[key] === sig) return false; hudSig[key] = sig; return true; }

// Per-floor briefing card: shown in-flow above the map on every floor
// entry (descend / resume / retry / first confirm), dismissible, and
// re-openable from the bar button. No fixed overlay (phone tearing).
let introShownFor = null;
function showFloorIntro(force = false) {
  const el = $('floorintro'); if (!el || !state) return;
  if (!force && introShownFor === state.floor) return;
  introShownFor = state.floor;
  const g = floorGuide(state.floor);
  el.hidden = false;
  el.innerHTML =
    `<span class="fi-tag">📖 第 ${state.floor} 层 · ${g.name}</span>` +
    `<p><b>这层有什么：</b>${g.danger}</p>` +
    `<p><b>怎么应对：</b>${g.counter}</p>` +
    `<button type="button" id="floorintro-ok">知道了，出发 🐾</button>`;
  $('floorintro-ok').onclick = () => { el.hidden = true; sfx('guide'); queueDraw(); };
}
function renderHud() {
  const p = state.player, hpPct = Math.max(0, p.hp / p.maxHp * 100), xpPct = p.xp / (p.level * 20) * 100;
  if (!hud.firstElementChild) hud.innerHTML =
    `<span class="chip">🏰 Floor <b data-hud="floor"></b></span>` +
    `<span class="chip hp" data-hud-chip="hp">❤️ <b data-hud="hp"></b><span class="meter"><i data-hud-meter="hp"></i></span></span>` +
    `<span class="chip">⭐ Lv <b data-hud="level"></b><span class="meter xp"><i data-hud-meter="xp"></i></span></span>` +
    `<span class="chip">🪙 <b data-hud="gold"></b></span><span class="chip">🧪 <b data-hud="potions"></b></span>` +
    `<span class="chip">⚔️ Kills <b data-hud="kills"></b></span><span class="chip">💎 <b data-hud="shards"></b></span><span class="chip">🍀 <b data-hud="luck"></b></span><span class="chip">✨ <b data-hud="skillPoints"></b></span><span class="chip">🎲 Seed <b data-hud="seed"></b></span>` +
    `<span class="chip">⏱️ Turn <b data-hud="turn"></b></span><br>` + statChipsHTML();
  const hudValues = { floor: `${state.floor}/${MAX_FLOOR}`, hp: `${p.hp}/${p.maxHp}`, level: p.level,
    gold: p.gold, potions: p.potions, kills: p.kills, shards: p.shards, luck: p.luck,
    skillPoints: p.skillPoints, seed: state.seed, turn: state.turn };
  for (const [k, v] of Object.entries(hudValues)) setText(hud.querySelector(`[data-hud="${k}"]`), v);
  hud.querySelector('[data-hud-chip="hp"]').classList.toggle('low', p.hp <= p.maxHp * .3);
  hud.querySelector('[data-hud-meter="hp"]').style.width = hpPct + '%';
  hud.querySelector('[data-hud-meter="xp"]').style.width = xpPct + '%';
  updateStatChips();
  if (sigChanged('equip', p.weapon.name + p.weapon.atk + p.armor.name + p.armor.def)) equipEl.innerHTML =
    `🗡️ <b>${p.weapon.name}</b> · ATK +${p.weapon.atk}<br>` +
    `🛡️ <b>${p.armor.name}</b> · DEF +${p.armor.def}<br>` +
    `<span style="color:#8a8068">Better gear auto-equips on pickup; weaker finds are discarded and noted in the chronicle.</span>`;
  if (sigChanged('job', p.job.id)) $('job').innerHTML = `${p.job.emoji} <b>${p.job.name}</b> · ${p.job.en}<br><span style="color:#8a8068">${p.job.desc}</span><br>普攻：<b>${p.job.attack.name}</b> · ${p.job.attack.desc}`;
  const uniq = new Set(p.cards).size;
  const totalsNow = totalStats(state);
  const buildEl = $('build');
  if (!buildEl.firstElementChild) {
    buildEl.innerHTML =
      `💎 碎片 <b data-build="shards"></b>（抽卡10/次，杀怪掉） · ✨ 技能点 <b data-build="skillPoints"></b><br>` +
      `🍀 幸运 <b data-build="luck"></b>（越高越容易出SSR/UR） · 🃏 收集 <b data-build="uniq"></b><br>` +
      `🎴 本层抽卡 <b data-build="draws"></b> · 🌈 保底 <b data-build="pity"></b><span class="meter pity"><i data-build-meter="pity"></i></span> <span data-build="pity-note"></span>` +
      `<br><span style="color:#8a8068">保底保的是稀有度（SR/SSR/UR），不是技能点：没出SR+时每抽保底+1，出SR+立刻清零；技能点照常按卡面给。</span>` +
      `<button type="button" id="drawbtn"></button>` +
      `<div class="alloc">` + allocButtonsHTML(totalsNow) +
      `</div><span style="color:#8a8068">抽到卡得技能点，点上面自由加点，数值立刻涨给你看。</span>`;
    $('drawbtn').onclick = drawCard;
    buildEl.querySelectorAll('[data-alloc]').forEach(b => b.onclick = () => {
      const st = actionState(state).allocate;
      if (!st.enabled) return denied(b, st.reason);
      doAct({ type: 'allocate', stat: b.dataset.alloc }); sfx('allocate');
      if (state.lastAlloc) floater(state.player.x, state.player.y, `${state.lastAlloc.label} ${state.lastAlloc.totalBefore}→${state.lastAlloc.totalAfter}`, '#7ee08a');
    });
  }
  setText(buildEl.querySelector('[data-build="shards"]'), p.shards);
  setText(buildEl.querySelector('[data-build="skillPoints"]'), p.skillPoints);
  setText(buildEl.querySelector('[data-build="luck"]'), totalStats(state).luck);
  setText(buildEl.querySelector('[data-build="uniq"]'), `${uniq}/${CARD_POOL.length}`);
  setText(buildEl.querySelector('[data-build="draws"]'), `${state.drawsThisFloor || 0}/3`);
  setText(buildEl.querySelector('[data-build="pity"]'), `${p.pity}/10`);
  buildEl.querySelector('[data-build-meter="pity"]').style.width = (p.pity * 10) + '%';
  setText(buildEl.querySelector('[data-build="pity-note"]'),
    p.pity >= 9 ? '下一抽必出 SR 或以上！' : `还差 ${10 - p.pity} 抽必出 SR+`);
  const drawBtn = $('drawbtn'), drawSt = actionState(state).draw;
  drawBtn.classList.toggle('locked', !drawSt.enabled);
  drawBtn.setAttribute('aria-disabled', String(!drawSt.enabled));
  setText(drawBtn, `🎰 抽卡 Draw (G) · 10💎${drawSt.enabled ? '' : (state.drawsThisFloor || 0) >= 3 ? ' · 本层抽满3张' : ` · 还差${10 - p.shards}碎片`}`);
  const allocSt = actionState(state).allocate;
  buildEl.querySelectorAll('[data-alloc]').forEach(b => {
    const k = b.dataset.alloc;
    const step = k === 'hp' ? 6 : k === 'crit' || k === 'speed' ? 2 : 1;
    const suffix = (k === 'crit' || k === 'speed') ? '%' : '';
    b.classList.toggle('locked', !allocSt.enabled);
    b.setAttribute('aria-disabled', String(!allocSt.enabled));
    b.title = allocSt.enabled ? '' : allocSt.reason;
    setText(b.querySelector('small'),
      `总 ${totalsNow[k]}${suffix} → ${totalsNow[k] + step}${suffix}${allocSt.enabled ? '' : ' · 无技能点'}`);
  });
  const skillStates = actionState(state).skills;
  const skillSig = p.job.id + '|' + p.cooldowns.join(',') + '|' + skillStates.map(s => s.enabled ? 1 : 0).join('');
  if (sigChanged('skills', skillSig)) { $('skills').innerHTML = p.job.skills.map((sk, i) => {
    const st = skillStates[i];
    const why = st.enabled ? '就绪' : p.cooldowns[i] ? `冷却${p.cooldowns[i]}回合`
      : /每层只能用1次/.test(st.reason) ? '本层已用'
      : sk.kind === 'heal' ? '满血不用' : sk.kind === 'snipe' ? '视野内没目标' : '附近没怪';
    return `<button type="button" data-skill="${i}" class="skillbtn kind-${sk.kind}${st.enabled ? '' : ' locked'}" aria-disabled="${!st.enabled}" title="${st.enabled ? sk.desc : st.reason}"><canvas class="skill-icon-canvas" data-skill-icon="${sk.name}" width="48" height="48" aria-hidden="true"></canvas><span class="skill-main"><b>${sk.name}</b><small>${sk.kindLabel} · 键${i + 1} · ${why}</small></span></button>`;
  }).join('');
  document.querySelectorAll('#skills [data-skill-icon]').forEach(cv2 => drawSkillIcon(cv2, cv2.dataset.skillIcon));
  document.querySelectorAll('[data-skill]').forEach(b => b.onclick = () => useSkill(+b.dataset.skill));
  }
  const boss = state.enemies.find(e => e.kind === 'boss' && state.visible.has(e.x + ',' + e.y));
  $('bossbar').hidden = !boss;
  if (boss) { $('bossfill').style.width = Math.max(0, boss.hp / boss.maxHp * 100) + '%';
    const bossPhase = boss.hp / boss.maxHp > 2/3 ? 1 : boss.hp / boss.maxHp > 1/3 ? 2 : 3;
    $('bossbar').querySelector('span').textContent = `👑 ${boss.name} · ${boss.hp}/${boss.maxHp} · 阶段${bossPhase} `;
    const bp = $('bossportrait');
    if (bp && bp.dataset.boss !== (boss.bossType || boss.kind)) {
      bp.dataset.boss = boss.bossType || boss.kind;
      const bx = bp.getContext('2d'); bx.clearRect(0, 0, bp.width, bp.height);
      bx.imageSmoothingEnabled = true; bx.drawImage(spriteCanvas(boss.bossType || boss.kind), 0, 0, bp.width, bp.height);
    } }
  if (sigChanged('route', state.floor + '|' + state.currentRoom + '|' + state.visitedRooms.join(',') + '|' + state.memory.length)) renderRoute();
  if (confirmed && !state.over && !modalOpen()) showFloorIntro();
  updateBgm(state.floor, boss || null);
  drawMinimap(); drawGuideCat(); updateActionButtons(); updateTutorial();
  if (sigChanged('log', state.log.length + '|' + (state.log[state.log.length - 1] || ''))) {
    logEl.innerHTML = state.log.slice(-14).map(m => `<div>${m}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
  if (state.over) {
    if (!deathCounted) { deathCounted = true;
      if (!state.won) {
        // Death retries the current floor from its entry checkpoint:
        // keep the save, count the death, and let Tuantuan taunt (cat7).
        if (!loadSave()) saveGame(true);
        store.set('deepvault-deaths', String(totalDeaths() + 1)); guideSay(7);
      } }
    overlay.hidden = false;
    overlayCard.className = state.won ? 'endscreen win' : 'endscreen death';
    const checkpoint = loadSave();
    overlayCard.innerHTML = state.won
      ? `<canvas class="endportrait" id="endportrait" width="220" height="220"></canvas>
         <h2>🏆 醒过来了 · YOU WIN!</h2>
         <p>团团摘下歪掉的皇冠，扑进你怀里：「醒啦醒啦！三十层都走完了，这次不许再睡过去。」</p>
         <p>你睁开眼，病房的灯很亮，心电图滴答作响，枕边趴着一只猫。${state.memory.length >= 8 ? '八段记忆全拼齐了，醒来时什么都没落下。' : `记忆碎片 ${state.memory.length}/8，有些梦里的事醒来就忘了。`}</p>
         <p class="memorylist">${MEMORY_THEMES.map(t => `${state.memory.includes(t.id) ? '✅' : '⬜'} ${t.icon}${t.name}`).join(' · ')}</p>
         <p>第 ${state.floor} 层 · 击杀 ${p.kills} · 金币 ${p.gold} · ${state.turn} 回合 · 死亡 ${totalDeaths()} 次 · seed ${state.seed}</p>
         <button type="button" class="bigbtn" onclick="document.getElementById('random').click()">🎲 再开一局</button>`
      : `<h2>💀 倒在第 ${state.floor} 层</h2><p>团团：「${state.guideLine || deathTaunt()}」</p>
         <p>不用从头来：点下面按钮，立刻回到<b>第 ${checkpoint ? checkpoint.floor : state.floor} 层入口</b>，职业、卡和加点都保留到进这层时，生命回满。</p>
         <p>击杀 ${p.kills} · 金币 ${p.gold} · ${state.turn} 回合 · 已死亡 ${totalDeaths()} 次 · seed ${state.seed}</p>
         <button type="button" class="bigbtn" id="retryfloor">🐾 从第 ${checkpoint ? checkpoint.floor : state.floor} 层入口重开</button>
         <button type="button" class="subbtn" onclick="document.getElementById('new').click()">↻ 同种子从头开</button>
         <button type="button" class="subbtn" onclick="document.getElementById('random').click()">🎲 换种子从头开</button>`;
    const ep = $('endportrait');
    if (ep) { const ex = ep.getContext('2d'); ex.imageSmoothingEnabled = true;
      ex.drawImage(spriteCanvas('tuantuan'), 0, 0, ep.width, ep.height); }
    const retry = $('retryfloor');
    if (retry) retry.onclick = () => { const save = loadSave(); if (save) resumeSave(save, true); else newRun(state.seed); };
  } else if (confirmed) overlay.hidden = true;
  queueDraw();
}

let prevDrawAt = 0;
function draw(now) {
  const dt = prevDrawAt ? Math.min(2.5, Math.max(.4, (now - prevDrawAt) / 16.7)) : 1;
  prevDrawAt = now;
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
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
  if (shake > 0) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= Math.pow(.82, dt); if (shake < .4) shake = 0; }
  ctx.fillStyle = '#050408'; ctx.fillRect(-8, -8, VIEW_W * TS + 16, VIEW_H * TS + 16);
  ctx.translate(-camX * TS, -camY * TS);
  if (roomCacheFor !== state.rooms) { roomCacheFor = state.rooms; roomOfCache = new Map();
    for (const r of state.rooms) for (let ry = r.y; ry < r.y + r.h; ry++)
      for (let rx = r.x; rx < r.x + r.w; rx++) roomOfCache.set(rx + ',' + ry, r); }
  const roomOf = roomOfCache;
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
      if (RENDER_SCALE >= 1 && vis && belowOpen && hash(x+5,y+11)%4===0) { // vines creeping down the wall face
        ctx.strokeStyle = 'rgba(74,138,74,.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + 6 + hash(x,y) % 30, py + TS * .52);
        ctx.quadraticCurveTo(px + 10 + hash(y,x) % 26, py + TS * .78, px + 5 + hash(x+2,y) % 34, py + TS - 2); ctx.stroke();
        ctx.fillStyle = '#5da85d';
        for (let li = 0; li < 4; li++) { const lx = px + 5 + (hash(x+li,y) % 36), ly = py + TS * .58 + li * 5;
          ctx.beginPath(); ctx.ellipse(lx, ly, 4.5, 2.6, li, 0, 7); ctx.fill(); }
        if (hash(x+9,y+4)%5===0) { ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(px + 8 + hash(x,y+7) % 32, py + TS * .66, 3, 0, 7); ctx.fill(); }
      }
      if (vis && belowOpen && hash(x+13,y+3)%17===0) { const fl=.7+.3*Math.sin(now/140+x); ctx.fillStyle=`rgba(255,170,60,${.35*fl})`; ctx.beginPath(); ctx.arc(px+TS/2,py+TS*.42,TS*.34,0,7); ctx.fill(); ctx.fillStyle='#ffb347'; ctx.fillRect(px+TS/2-2,py+TS*.30,4,7); ctx.fillStyle='#6a4a12'; ctx.fillRect(px+TS/2-1,py+TS*.42,2,8); }
    } else {
      ctx.fillStyle = vis ? ((x + y) % 2 ? floorA : floorB) : dim;
      ctx.fillRect(px, py, TS, TS);
      if (vis && RENDER_SCALE >= 1 && hash(x, y) % 7 === 0) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(px + 4 + hash(y, x) % 10, py + 5 + hash(x, y + 9) % 10, 3, 2); }
      if (vis && RENDER_SCALE >= 1 && hash(x+31, y+17) % 23 === 0) { ctx.fillStyle='rgba(190,60,80,.20)'; ctx.fillRect(px+3,py+TS-9,TS-6,5); ctx.fillStyle='rgba(240,199,94,.35)'; ctx.fillRect(px+3,py+TS-9,TS-6,1); }
      if (vis && RENDER_SCALE >= 1 && hash(x+7, y+41) % 29 === 0) { ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(px+8,py+TS-7,TS-16,2); ctx.fillRect(px+TS/2,py+TS-12,2,6); }
      const room = roomOf.get(k);
      if (vis && room) {
        ctx.fillStyle = room.theme.carpet; ctx.fillRect(px, py, TS, TS);
        const hh = RENDER_SCALE < 1 ? -1 : hash(x + 101, y + 57) % 11;
        const edge = x === room.x || y === room.y || x === room.x + room.w - 1 || y === room.y + room.h - 1;
        if (hh === 0 && !edge) { // table with a little dish / book on top
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(px + 5, py + TS - 8, TS - 10, 4);
          ctx.fillStyle = '#8a5a2e'; ctx.fillRect(px + 4, py + 16, TS - 8, 7);
          ctx.fillStyle = '#a8743c'; ctx.fillRect(px + 4, py + 16, TS - 8, 2);
          ctx.fillStyle = '#5a3d1e'; ctx.fillRect(px + 7, py + 23, 4, 13); ctx.fillRect(px + TS - 11, py + 23, 4, 13);
          ctx.fillStyle = room.theme.id === 'snack' ? '#fef3c7' : room.theme.id === 'library' ? '#e06a6a' : '#b8a6ff';
          ctx.beginPath(); ctx.ellipse(px + TS / 2, py + 14, 8, 3.4, 0, 0, 7); ctx.fill();
        } else if (hh === 1 && !edge) { // chair
          ctx.fillStyle = '#6a4a26'; ctx.fillRect(px + 14, py + 8, 5, 20); ctx.fillRect(px + 14, py + 8, 18, 5);
          ctx.fillStyle = '#8a5a2e'; ctx.fillRect(px + 14, py + 26, 20, 6);
          ctx.fillStyle = '#5a3d1e'; ctx.fillRect(px + 16, py + 32, 4, 9); ctx.fillRect(px + 28, py + 32, 4, 9);
        } else if (hh === 2 && y === room.y) { // themed wall dressing along the top edge
          const id = room.theme.id;
          if (id === 'classroom') { ctx.fillStyle = '#14532d'; ctx.fillRect(px + 3, py + 2, TS - 6, 15);
            ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(px + 8, py + 7, 16, 2); ctx.fillRect(px + 8, py + 12, 11, 2); }
          else if (id === 'store' || id === 'library') { ctx.fillStyle = '#5a3d1e'; ctx.fillRect(px + 3, py + 2, TS - 6, 17);
            for (let bi = 0; bi < 5; bi++) { ctx.fillStyle = ['#e06a6a','#7ee08a','#8ecae6','#f0c75e','#b8a6ff'][(bi + x) % 5];
              ctx.fillRect(px + 6 + bi * 8, py + 5, 5, 11); } }
          else if (id === 'ward') { ctx.strokeStyle = '#7ee08a'; ctx.lineWidth = 2; ctx.beginPath();
            ctx.moveTo(px + 3, py + 11); ctx.lineTo(px + 15, py + 11); ctx.lineTo(px + 20, py + 3);
            ctx.lineTo(px + 26, py + 17); ctx.lineTo(px + 31, py + 11); ctx.lineTo(px + TS - 3, py + 11); ctx.stroke(); }
          else if (id === 'snack') { for (let si = 0; si < 4; si++) { ctx.fillStyle = si % 2 ? '#fef3c7' : '#e11d48';
            ctx.beginPath(); ctx.moveTo(px + si * 12, py); ctx.lineTo(px + si * 12 + 12, py); ctx.lineTo(px + si * 12 + 6, py + 13); ctx.fill(); } }
          else if (id === 'rooftop') { ctx.fillStyle = '#fef3c7'; ctx.fillRect(px + 8 + hash(x,y) % 26, py + 4 + hash(y,x) % 9, 3, 3); }
          else if (id === 'garden') { ctx.fillStyle = '#5da85d'; ctx.beginPath(); ctx.arc(px + TS / 2, py + 13, 10, 0, 7); ctx.fill();
            ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(px + TS / 2 - 4, py + 9, 3.4, 0, 7); ctx.arc(px + TS / 2 + 5, py + 15, 3, 0, 7); ctx.fill(); }
          else if (id === 'arcade') { ctx.fillStyle = '#241c3d'; ctx.fillRect(px + 9, py + 1, 30, 20);
            ctx.fillStyle = '#67e8f9'; ctx.fillRect(px + 13, py + 4, 22, 11);
            ctx.fillStyle = '#ff3b6b'; ctx.beginPath(); ctx.arc(px + 19, py + 18, 2.6, 0, 7); ctx.fill(); }
        } else if (hh === 3 && !edge) { // potted plant
          ctx.fillStyle = '#b45309'; ctx.fillRect(px + 17, py + 30, 14, 10);
          ctx.strokeStyle = '#4a8a4a'; ctx.lineWidth = 2.4;
          for (const a of [-.7, -.25, .25, .7]) { ctx.beginPath(); ctx.moveTo(px + 24, py + 31);
            ctx.quadraticCurveTo(px + 24 + a * 16, py + 20, px + 24 + a * 22, py + 11); ctx.stroke(); }
          ctx.fillStyle = '#5da85d'; ctx.beginPath(); ctx.arc(px + 24, py + 13, 5, 0, 7); ctx.fill();
        }
      }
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
    const glowCol = { chest:'#ffb347', potion:'#ff8fab', gold:'#f0c75e', weapon:'#8ecae6', armor:'#c0c8d8' }[it.type] || '#f0c75e';
    ctx.strokeStyle = glowCol; ctx.globalAlpha = .45 + .3 * Math.sin(now / 320 + it.x * 2 + it.y);
    ctx.lineWidth = 2; ctx.beginPath();
    ctx.ellipse(it.x * TS + TS / 2, it.y * TS + TS - 4, TS * .36, 5, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    drawSprite(ctx, it.type, it.x * TS + 2, it.y * TS + 1 + bob, TS - 4);
    if (hash(it.x + 7, it.y + 3) % 3 === 0) { ctx.fillStyle = '#fef3c7';
      const sx = it.x * TS + TS - 9, sy = it.y * TS + 7 + bob;
      ctx.fillRect(sx - 1, sy - 4, 2, 8); ctx.fillRect(sx - 4, sy - 1, 8, 2); }
  }

  // Treasure hint: bouncing "!" over a nearby chest and over the player.
  const nearChestDraw = state.items.find(it => it.type === 'chest' && state.visible.has(it.x + ',' + it.y) &&
    Math.abs(it.x - p.x) + Math.abs(it.y - p.y) <= 3);
  if (nearChestDraw) {
    const bounce = Math.abs(Math.sin(now / 260)) * 7;
    ctx.font = `900 ${TS * .8}px monospace`; ctx.textAlign = 'center';
    for (const [mx, my] of [[nearChestDraw.x, nearChestDraw.y], [p.x, p.y]]) {
      ctx.fillStyle = 'rgba(20,16,28,.85)';
      ctx.beginPath(); ctx.arc(mx * TS + TS / 2, my * TS - 8 - bounce, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillText('!', mx * TS + TS / 2, my * TS - 1 - bounce);
    }
  }
  for (const e of state.enemies) {
    if (!state.visible.has(e.x + ',' + e.y)) continue;
    const [ex, ey] = posOf(e, e.x, e.y), big = e.kind === 'boss';
    if (big) { ctx.fillStyle = `rgba(255,59,107,${.07 + .04 * Math.sin(now / 300)})`;
      ctx.beginPath(); ctx.arc(ex + TS / 2, ey + TS / 2, TS * .85, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath();
    ctx.ellipse(ex + TS / 2, ey + TS - 2, TS * (big ? .85 : .34), big ? 6 : 3.5, 0, 0, 7); ctx.fill();
    // hit state: knockback, squash and white flash for ~320ms after a strike
    const hf = hitFx.find(h => h.name === e.name && Math.abs(h.x - e.x) <= 1 && Math.abs(h.y - e.y) <= 1 &&
      now - h.t0 >= 0 && now - h.t0 < 340);
    let hx = ex, hy = ey, squash = 1;
    if (hf) { const k = (now - hf.t0) / 340, kick = Math.sin(k * Math.PI);
      hx += hf.dx * kick * 9; hy += hf.dy * kick * 9 - kick * 3; squash = 1 - kick * .16; }
    const size = big ? TS * 2.7 : TS - 2;
    ctx.save(); ctx.translate(hx + size / 2, hy + size); ctx.scale(2 - squash > 1.16 ? 1.16 : 1 / squash, squash);
    ctx.translate(-(hx + size / 2), -(hy + size));
    drawSprite(ctx, e.bossType || e.kind, hx + (big ? TS / 2 - size / 2 : 1), hy + (big ? TS - size : 0), size, false, 1,
      !!(hf && now - hf.t0 < 130));
    ctx.restore();
    if (hf) { ctx.fillStyle = '#fef3c7'; ctx.font = `900 ${TS * .42}px monospace`; ctx.textAlign = 'center';
      ctx.fillText('✦', hx + TS / 2, hy - 4); }
    // awake / asleep marker so threat state reads at a glance
    ctx.font = `900 ${TS * .34}px monospace`; ctx.textAlign = 'center';
    if (e.awake && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 3) {
      ctx.fillStyle = '#ff5c4d'; ctx.fillText('!', ex + TS - 7, ey + 12 + Math.sin(now / 220) * 2); }
    else if (!e.awake) { ctx.fillStyle = 'rgba(184,166,255,.85)';
      ctx.fillText('z', ex + TS - 8, ey + 11 + Math.sin(now / 600 + e.x) * 2); }
    // Name tag on nearby awake monsters: the thing trailing the player is
    // a chasing monster (rat etc.), not a pet — say so on the map itself.
    if (e.awake && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 4) {
      const label = ENEMY_CN[e.bossType || e.kind] || e.name;
      ctx.font = `700 ${TS * .30}px monospace`;
      const tw = ctx.measureText(label).width + 8;
      ctx.fillStyle = 'rgba(20,10,14,.82)';
      ctx.fillRect(ex + TS / 2 - tw / 2, ey - TS * .42, tw, TS * .36);
      ctx.fillStyle = '#fda4af'; ctx.fillText(trText(label), ex + TS / 2, ey - TS * .15);
    }
    if (e.hp < e.maxHp) {
      const bw = TS - 4, pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = '#120f18'; ctx.fillRect(ex + 1, ey + TS - 6, bw + 2, 6);
      ctx.strokeStyle = hf ? '#ffd166' : '#3a3157'; ctx.lineWidth = 1;
      ctx.strokeRect(ex + 1.5, ey + TS - 5.5, bw + 1, 5);
      ctx.fillStyle = pct > .5 ? '#7ee08a' : pct > .25 ? '#f0c75e' : '#ff5c4d';
      ctx.fillRect(ex + 3, ey + TS - 4, (bw - 2) * pct, 3);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(ex + 3, ey + TS - 4, (bw - 2) * pct, 1);
    }
  }
  let [ppx, ppy] = posOf('player', p.x, p.y);
  if (lunge && now - lunge.t0 < 240) { const k = Math.sin((now - lunge.t0) / 240 * Math.PI);
    ppx += lunge.dx * k * 13; ppy += lunge.dy * k * 13; }
  const breathe = Math.sin(now / 520) * 1.1;
  ctx.strokeStyle = 'rgba(240,199,94,.75)'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.ellipse(ppx + TS / 2, ppy + TS - 3, TS * .4, 6, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#f0c75e'; ctx.beginPath(); // facing tick
  ctx.moveTo(ppx + TS / 2 + facing * TS * .46, ppy + TS - 3);
  ctx.lineTo(ppx + TS / 2 + facing * TS * .34, ppy + TS - 8);
  ctx.lineTo(ppx + TS / 2 + facing * TS * .34, ppy + TS + 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath();
  ctx.ellipse(ppx + TS / 2, ppy + TS - 2, TS * .34, 3.5, 0, 0, 7); ctx.fill();
  // Dodge afterimage only: 260ms by the clock (not per-frame, so lag cannot
  // stretch it into a follower trailing behind the player).
  afterimages = afterimages.filter(a => now - a.t0 < 260);
  // Player drawn 1.4 tiles tall, feet anchored: at phone scale a 1-tile
  // sprite is ~15px and the C texture reads as mush.
  const PS = TS * 1.4;
  for (const a of afterimages) drawSprite(ctx, p.job.id, a.x*TS + TS/2 - PS/2, a.y*TS + TS - PS, PS, facing<0, .35 * (1 - (now - a.t0) / 260));
  drawSprite(ctx, p.job.id, ppx + TS/2 - PS/2, ppy + TS - PS + breathe * .4, PS, facing < 0, 1, now - playerHitAt < 140);
  // Tap-to-move feedback: dotted route + pulsing destination, and a paw
  // marker on the current objective so exploration never feels aimless.
  if (pathTrail.length) {
    ctx.fillStyle = 'rgba(103,232,249,.9)';
    for (const [tx2, ty2] of pathTrail) { ctx.beginPath();
      ctx.arc(tx2 * TS + TS / 2, ty2 * TS + TS / 2, 4.5, 0, 7); ctx.fill(); }
  }
  const marker = pathTarget || (currentObjective && currentObjective.x != null ? currentObjective : null);
  if (marker && confirmed && !state.over) {
    const mx = Math.max(camX + .35, Math.min(camX + VIEW_W - .35, marker.x + .5)) * TS;
    const my = Math.max(camY + .35, Math.min(camY + VIEW_H - .35, marker.y + .5)) * TS;
    const pulse = 1 + Math.sin(now / 240) * .16;
    ctx.strokeStyle = pathTarget ? '#67e8f9' : '#f0c75e'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(mx, my, TS * .42 * pulse, 0, 7); ctx.stroke();
    ctx.font = `${TS * .52}px monospace`; ctx.textAlign = 'center';
    ctx.fillText(pathTarget ? '◎' : '🐾', mx, my - TS * .48 - Math.abs(Math.sin(now / 300)) * 5);
  }
  projectiles = projectiles.filter(pr => pr.t < 1);
  for (const pr of projectiles) { pr.t += .09 * dt;
    const px = (pr.x0 + (pr.x1 - pr.x0) * pr.t) * TS + TS / 2;
    const py = (pr.y0 + (pr.y1 - pr.y0) * pr.t) * TS + TS / 2 - Math.sin(pr.t * Math.PI) * TS * .45;
    if (particles.length < 240) particles.push({ x: px, y: py, vx: (Math.random() - .5) * .8,
      vy: (Math.random() - .5) * .8, life: .7, color: pr.color || '#ffd166', size: 2.6 });
    ctx.save(); ctx.translate(px, py); ctx.rotate(pr.t * 6.28);
    ctx.drawImage(motifCanvas(pr.motif || 'star'), -TS * .42, -TS * .42, TS * .84, TS * .84); ctx.restore(); }
  fxRings = fxRings.filter(r => now - r.t0 < 520);
  for (const r of fxRings) { const k = (now - r.t0) / 520;
    ctx.strokeStyle = r.color; ctx.globalAlpha = (1 - k) * .85; ctx.lineWidth = 3 - k * 2;
    ctx.beginPath(); ctx.ellipse(r.x * TS + TS / 2, r.y * TS + TS / 2, TS * (.3 + k * r.r), TS * (.22 + k * r.r * .72), 0, 0, 7);
    ctx.stroke(); ctx.globalAlpha = 1; }
  hitFx = hitFx.filter(h => now - h.t0 < 700);
  // Torch light + vignette over the lit area.
  const gk = Math.round(ppx / 12) + ',' + Math.round(ppy / 12);
  if (gk !== torchKey) { torchKey = gk;
    torchGrad = ctx.createRadialGradient(ppx + TS / 2, ppy + TS / 2, TS * 1.2, ppx + TS / 2, ppy + TS / 2, TS * 7.2);
    torchGrad.addColorStop(0, 'rgba(255,190,90,.06)'); torchGrad.addColorStop(.55, 'rgba(255,160,60,.02)');
    torchGrad.addColorStop(1, 'rgba(0,0,0,.42)'); }
  if (RENDER_SCALE >= 1) { ctx.fillStyle = torchGrad;
    ctx.fillRect(camX * TS - 8, camY * TS - 8, VIEW_W * TS + 16, VIEW_H * TS + 16); }
  particles = particles.filter(pt => pt.life > 0);
  for (const pt of particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += .07 * dt; pt.life -= .035 * dt;
    ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, pt.size, pt.size); }
  ash = ash.filter(a => a.life > 0);
  for (const a of ash) { a.x += (a.vx + Math.sin(now / 300 + a.y) * .25) * dt; a.y += a.vy * dt; a.life -= .012 * dt;
    ctx.globalAlpha = Math.max(0, a.life * .85); ctx.fillStyle = a.color; ctx.fillRect(a.x, a.y, a.size, a.size); }
  ctx.globalAlpha = 1;
  floaters = floaters.filter(f => f.life > 0);
  ctx.font = `bold ${TS * .62}px monospace`; ctx.textAlign = 'center';
  for (const f of floaters) { f.y -= .55 * dt; f.life -= .022 * dt;
    ctx.globalAlpha = Math.max(0, f.life); ctx.fillStyle = '#120f18'; ctx.fillText(trText(f.text), f.x + 1, f.y + 1);
    ctx.fillStyle = f.color; ctx.fillText(trText(f.text), f.x, f.y); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (pathQueue.length && t >= 1 && !state.over) {
    const nextTile = pathTrail[0];
    const blocker = nextTile && state.enemies.find(e => e.x === nextTile[0] && e.y === nextTile[1]);
    const adjacentFoe = state.enemies.find(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 1);
    if (blocker || (adjacentFoe && pathPurpose !== 'fight' && pathStepsTaken > 0)) {
      const foe = blocker || adjacentFoe;
      clearPath();
      guideSay(null, `停一下，${ENEMY_CN[foe.bossType || foe.kind] || foe.name}贴过来了。点它就能打，别让它一直跟着你。`);
      renderHud();
    } else {
      const step = pathQueue.shift(); pathTrail.shift(); pathStepsTaken++;
      doAct({ type: 'move', dx: step[0], dy: step[1] });
      if (!pathQueue.length) {
        const pending = pendingTapAction; clearPath();
        if (pending === 'attack') attackNearest();
        else if (pending === 'chest') doAct({ type: 'openChest' }, $('chest'));
        else renderHud();
      }
    }
  }
  if (isBusy(now)) queueDraw();
  else if (!idleTimer && !modalOpen()) idleTimer = setTimeout(() => { idleTimer = 0; queueDraw(); }, 500);
}

let minimapBase = null, minimapKey = '', minimapShownKey = '';
function drawMinimap() {
  const shownKey = state.floor + '|' + state.player.x + ',' + state.player.y + '|' + state.explored.size;
  if (shownKey === minimapShownKey) return;
  minimapShownKey = shownKey;
  const mm = $('minimap'); if (!mm) return; const c = mm.getContext('2d');
  const sx = mm.width / W, sy = mm.height / H;
  // Base layer (explored tiles) cached; per step only blit + player dot.
  const key = state.floor + '|' + state.explored.size + '|' +
    state.items.filter(i => i.type === 'chest').length + '|' +
    state.enemies.some(e => e.kind === 'boss' && state.explored.has(e.x + ',' + e.y));
  if (key !== minimapKey) { minimapKey = key;
    minimapBase = document.createElement('canvas');
    minimapBase.width = mm.width; minimapBase.height = mm.height;
    const b = minimapBase.getContext('2d');
    b.fillStyle = '#050408'; b.fillRect(0,0,mm.width,mm.height);
    for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
      const k=x+','+y; if (!state.explored.has(k)) continue;
      b.fillStyle = state.grid[y][x]===T.WALL ? '#352f45' : state.visible.has(k) ? '#8a8068' : '#4a4238';
      if (state.grid[y][x]===T.STAIRS) b.fillStyle='#f0c75e';
      b.fillRect(x*sx,y*sy,Math.ceil(sx),Math.ceil(sy));
    }
    for (const it of state.items) if (it.type==='chest' && state.explored.has(it.x+','+it.y)) { b.fillStyle='#ffb347'; b.fillRect(it.x*sx-1,it.y*sy-1,4,4); }
    for (const e of state.enemies) if (e.kind==='boss' && state.explored.has(e.x+','+e.y)) { b.fillStyle='#ff3b6b'; b.fillRect(e.x*sx-2,e.y*sy-2,6,6); }
  }
  c.drawImage(minimapBase, 0, 0);
  c.fillStyle='#7ee08a'; c.beginPath(); c.arc(state.player.x*sx+sx/2,state.player.y*sy+sy/2,3.4,0,7); c.fill();
}
let guideCatDrawn = false;
function drawGuideCat() {
  if (guideCatDrawn) return; guideCatDrawn = true;
  const gc = $('guidecat'); if (!gc) return; const c = gc.getContext('2d');
  c.clearRect(0,0,72,72); c.imageSmoothingEnabled=false;
  c.drawImage(spriteCanvas('guidecat'), 6, 4, 60, 60);
}
function drawCard() {
  if (!confirmed) return;
  const drawSt = actionState(state).draw;
  if (!drawSt.enabled) return denied($('drawbtn'), drawSt.reason);
  const shardsBefore = state.player.shards;
  doAct({ type: 'draw' });
  if (state.player.shards === shardsBefore) return;
  const d = state.lastDraw, c = d.card;
  sfx(d.guaranteed ? 'pity' : 'card' + c.rarity);
  burst(state.player.x, state.player.y, c.rarity === 'UR' ? '#ff3b6b' : '#f0c75e', 34);
  if (c.rarity==='UR' || c.rarity==='SSR') guideSay(6); else if (c.rarity==='N' && Math.random()<0.4) guideSay(5);
  const stars = {N:'★',R:'★★',SR:'★★★',SSR:'★★★★',UR:'★★★★★'}[c.rarity];
  $('cardbox').innerHTML =
    `<div class="gcard ${c.rarity}"><div class="no">No.${c.id+1}/48 · ${d.isNew?'新卡入图鉴':'重复卡'}</div>` +
    `<div><span class="rarity-ribbon">${c.rarity}</span></div><div class="stars">${stars}</div>` +
    `<canvas class="art" id="cardart" width="264" height="198"></canvas><div class="cname">${c.emoji} ${c.name}</div><div class="cen">${c.en}</div>` +
    `<div class="effect">立刻生效：${c.statLabel} ${d.before} → ${d.after}（+${d.after - d.before}${(c.stat==='crit'||c.stat==='speed') ? '%' : ''}，+${c.amount}加点）</div>` +
    `<div class="pts">✨ 技能点 +${c.points}</div><div class="flavor">${c.flavor}</div></div>` +
    `<div class="cardfeedback">🎉 抽到 <b>${c.rarity} · ${c.name}</b>${d.isNew?'（新卡）':'（重复卡，转化碎片 +'+d.dupBonus+'）'}<br>` +
    `· 属性变化：<span class="gain">${c.statLabel} ${d.before} → ${d.after}（+${d.after - d.before}${(c.stat==='crit'||c.stat==='speed') ? '%' : ''}）</span><br>` +
    `· 技能点：<span class="gain">+${c.points}</span>，当前共 <b>${d.skillPoints}</b> 点，可自由加点<br>` +
    `· 收集进度：${d.collection}/48 · 剩余碎片：${d.shards}<br>` +
    `· 保底：${d.guaranteed ? '<span class="gain">这一抽是保底触发，必出SR+，已清零重新累计</span>' : d.pity===0 ? '抽到SR+，保底已清零（0/10）' : `没出SR+，保底 ${d.pityBefore} → <b>${d.pity}/10</b>，还差 <b>${d.pityLeft}</b> 抽必出SR+`}<br>` +
    `<span style="color:#8a8068">保底加的是稀有度下限，不额外加技能点；技能点只看卡面 +${c.points}。</span><br>` +
    `· 团团建议：${d.suggestion}` +
    `<div id="cardalloc-live">✨ 现在有 <b>${state.player.skillPoints}</b> 技能点，点下面立刻加点（可连点）：</div>` +
    `<div class="alloc" id="cardalloc">${allocButtonsHTML(totalStats(state)).replaceAll('data-alloc','data-cardalloc')}</div></div>` +
    `<button type="button" class="closebtn" id="cardclose">收下，继续冒险</button>`;
  const modal = $('cardmodal'); modal.hidden = false; modal.scrollTop = 0;
  try { drawCardArt($('cardart'), c); } catch (e) { /* card text still shows */ }
  $('cardclose').onclick = () => { modal.hidden = true; queueDraw(); };
  const bindCardAlloc = () => document.querySelectorAll('[data-cardalloc]').forEach(b => b.onclick = () => {
    const st = actionState(state).allocate;
    if (!st.enabled) { sfx('denied'); guideSay(null, '技能点用完啦。再抽一张卡，或者打怪攒碎片。');
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    doAct({ type:'allocate', stat:b.dataset.cardalloc }); sfx('allocate');
    const la = state.lastAlloc;
    $('cardalloc-live').innerHTML = `✅ <span class="gain">${la.label} ${la.totalBefore} → ${la.totalAfter}</span> · 还剩 <b>${state.player.skillPoints}</b> 技能点` +
      (state.player.skillPoints ? '，继续点：' : '，用完啦，收下继续冒险吧。');
    $('cardalloc').innerHTML = allocButtonsHTML(totalStats(state)).replaceAll('data-alloc','data-cardalloc');
    bindCardAlloc(); renderHud();
  });
  bindCardAlloc();
  renderHud();
}
function attackNearest() {
  if (!confirmed || state.over) return;
  clearPath();
  const p = state.player;
  const foe = state.enemies.filter(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1)
    .sort((a, b) => a.hp - b.hp)[0];
  if (foe) { facing = Math.sign(foe.x - p.x) || facing; doAct({ type: 'move', dx: foe.x - p.x, dy: foe.y - p.y }); return; }
  floater(p.x, p.y, '⚔️', '#ffd166');
  denied($('attackbtn'), actionState(state).attack.reason);
}
function useSkill(i) {
  if (!confirmed) return;
  const st = actionState(state).skills[i];
  const btn = document.querySelector(`[data-skill="${i}"]`);
  if (!st.enabled) return denied(btn, st.reason);
  const before = snapshot();
  if (act(state, { type: 'skill', index: i })) {
    anim = { t0: performance.now(), dur: 160, from: before.pos };
    const sk = state.player.job.skills[i], p = state.player;
    floater(p.x, p.y, `${sk.emoji} ${sk.name}`, sk.fx.color);
    sfx(sk.fx.sfx);
    // map effect per skill shape
    if (sk.fx.shape === 'heal') { for (let n = 0; n < 5; n++)
        setTimeout(() => floater(p.x + (Math.random() - .5), p.y, '+', '#7ee08a'), n * 90);
      fxRings.push({ x: p.x, y: p.y, r: 1.1, color: '#7ee08a', t0: performance.now() }); }
    else if (sk.fx.shape === 'shield') fxRings.push({ x: p.x, y: p.y, r: .85, color: '#8ecae6', t0: performance.now() });
    else if (sk.fx.shape === 'rainbow') ['#ff5c4d','#f0c75e','#7ee08a','#67e8f9','#b8a6ff']
      .forEach((c, n) => setTimeout(() => burst(p.x, p.y, c, 10), n * 80));
    else if (sk.kind === 'blast') fxRings.push({ x: p.x, y: p.y, r: 2.1, color: sk.fx.color, t0: performance.now() });
    else burst(p.x, p.y, sk.fx.color, 20);
    feedback(before); if (Math.random() < 0.5) actionSay('skill');
  }
  renderHud();
}

// ---- Save checkpoint (autosaved every floor), death taunts, action feedback ----
let deathCounted = false, lastChestHintTurn = -99;
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } },
                set(k,v){ try { localStorage.setItem(k,v); } catch {} },
                del(k){ try { localStorage.removeItem(k); } catch {} } };
const totalDeaths = () => +(store.get('deepvault-deaths') || 0);
function saveGame(reviveAtCheckpoint = false) {
  const p = state.player;
  store.set('deepvault-save', JSON.stringify({ version: 2, savedAt: Date.now(), seed: state.seed, floor: state.floor, turn: state.turn,
    player: { hp: reviveAtCheckpoint ? p.maxHp : p.hp, maxHp:p.maxHp, level:p.level, xp:p.xp, gold:p.gold, potions:p.potions,
      weapon:p.weapon, armor:p.armor, kills:p.kills, shards:p.shards, skillPoints:p.skillPoints,
      luck:p.luck, pity:p.pity, cards:p.cards, bonus:p.bonus, jobId:p.job.id },
    memory: state.memory, memoryAwakened: !!state.memoryAwakened,
    guideUsed: [...state.guideUsed], deaths: totalDeaths() }));
}
function loadSave() { try { return JSON.parse(store.get('deepvault-save')); } catch { return null; } }
function resumeSave(save, reviveFull = false) {
  state = createGame(save.seed); seedInput.value = save.seed;
  const sp = save.player;
  Object.assign(state.player, sp, { job: JOBS.find(j => j.id === sp.jobId) || state.player.job });
  state.rng = mulberry32((save.seed * 31 + save.floor * 7919) >>> 0);
  enterFloor(state, save.floor);
  state.turn = save.turn || 0;
  state.memory = save.memory || [];
  state.memoryAwakened = !!save.memoryAwakened;
  state.guideUsed = new Set(save.guideUsed || []);
  state.player.hp = reviveFull ? state.player.maxHp : Math.max(1, Math.min(sp.hp || state.player.maxHp, state.player.maxHp));
  particles = []; floaters = []; clearPath(); anim = null; afterimages = []; deathCounted = false;
  hudSig = {}; minimapKey = ''; minimapShownKey = ''; chaseWarnedFloor = 0; prevTotals = null;
  confirmed = true; overlay.hidden = true; overlayCard.className = ''; introShownFor = null;
  renderHud();
  guideSay(null, `读档成功：第${save.floor}层入口。职业、卡和加点都在，别再死给我看，尾巴勾人很累的。`);
}
const DEATH_TAUNTS = [
  '第一次死，算你探路。下次看清怪再撞上去。',
  '又死啦？这是第二次了，我尾巴都勾酸了。',
  '第三次！你是不是故意死给我看的？存档点在等你，别头铁。',
  '死这么多次，墓碑都能排成一排了。换个走法，听话。',
  '我宣布，你是我带过最费尾巴的勇者。再来，这次慢点。',
];
function deathTaunt() { return DEATH_TAUNTS[Math.min(totalDeaths() - 1, DEATH_TAUNTS.length - 1)] || DEATH_TAUNTS[0]; }
const ACTION_LINES = {
  kill: ['打得不错嘛，继续，别飘。','这一刀我都看见了，屏幕外给你鼓掌。','怪倒了，碎片记得攒着抽卡。'],
  potion: ['早该喝了，省药省出一块墓碑。','喝完继续，别又残血乱冲。'],
  descend: ['下一层存档点记好了。越往下，心跳声越清楚，你听见了吗？','下楼啦，我在下面等你，别回头。'],
  chest: ['宝箱！快点它开，里面有好东西，我藏的。','感叹号都冒出来了，还不去开宝箱？'],
  skill: ['技能放得及时，这才像勇者。','这一招帅，我记下了。'],
};
function actionSay(kind) {
  const pool = (ACTION_LINES[kind] || []).map((line, i) => [kind + '-' + i, line])
    .filter(([k]) => !state.guideUsed.has(k));
  if (!pool.length) return;
  const [k, line] = pool[Math.floor(Math.random() * pool.length)];
  state.guideUsed.add(k); guideSay(null, line);
}
function showStartScreen() {
  const save = loadSave();
  const saveJob = save ? (JOBS.find(j => j.id === save.player.jobId) || {}).name : '';
  overlay.hidden = false; overlayCard.className = 'startscreen';
  overlayCard.innerHTML =
    `<canvas class="startcat" id="startcat" width="190" height="190"></canvas>` +
    `<h2>DEEP VAULT</h2><div class="paws">🐾 🐾 🐾</div>` +
    `<p>你在一座地牢里醒来，耳边有很轻的铃铛声。<br>团团蹲在入口边，装作只是个新手向导。</p>` +
    `<p>三十层在下面。先抽你的职业，看清了再出发。</p>` +
    (totalDeaths() >= 2 ? `<p style="color:#ff8fab">团团：「你已经死过 ${totalDeaths()} 次了。这次争气点。」</p>` : '') +
    (save ? `<div class="savecard"><b>💾 找到存档</b><span>第 ${save.floor} 层入口 · ${saveJob} · 生命 ${save.player.hp}/${save.player.maxHp} · 收集卡 ${new Set(save.player.cards || []).size}/48 · 记忆 ${(save.memory || []).length}/8</span><small>死了也从这一层入口重开，不用从头打。</small></div>
      <button type="button" class="bigbtn resumebtn" id="resumesave">▶ 继续游戏 · 读第 ${save.floor} 层存档</button>` : '') +
    `<button type="button" class="${save ? 'subbtn' : 'bigbtn'}" id="startdraw">🎰 ${save ? '放弃存档，重新抽职业' : '开始 · 抽取职业'}</button>` +
    `<button type="button" class="subbtn" id="startnewseed">🎲 换个种子重新开</button>` +
    `<p style="color:#8a8068;font-size:12.5px">Seed ${state.seed} · 每进一层自动存档 · 死亡从本层入口重开 · ${BUILD}</p>`;
  const sc = $('startcat').getContext('2d'); sc.imageSmoothingEnabled = false;
  sc.drawImage(spriteCanvas('guidecat'), 4, 2, 182, 182);
  $('startdraw').onclick = drawJobAnimation;
  if (save) $('resumesave').onclick = () => resumeSave(save);
  $('startnewseed').onclick = () => newRun(freshSeed());
}
let jobDrawing = false, slotJobId = null;
async function drawJobAnimation() {
  if (jobDrawing) return; jobDrawing = true;
  // True random draw: clicking 开始/重新抽职业 rolls a fresh seed right
  // now, so the job (and the whole dungeon) differs run to run. The slot
  // animation then reveals this run's job. Resuming a save never goes
  // through here, so a saved job is untouched.
  state = createGame(freshSeed()); seedInput.value = state.seed;
  particles = []; floaters = []; clearPath(); anim = null; facing = 1;
  confirmed = false; afterimages = []; deathCounted = false;
  hudSig = {}; minimapKey = ''; minimapShownKey = ''; chaseWarnedFloor = 0; prevTotals = null;
  renderHud();
  sfx('cardSR');
  overlayCard.className = 'startscreen';
  overlayCard.innerHTML = `<p style="letter-spacing:3px;color:#b8ae94">团团正在把职业贴纸贴好……</p>`;
  // Never roll the slot on the old code-drawn fallback: wait for the C
  // textures to decode first (4s cap so a broken decode cannot soft-lock).
  await Promise.race([jobSpritesReady, new Promise(r => setTimeout(r, 4000))]);
  overlayCard.className = 'startscreen';
  overlayCard.innerHTML =
    `<p style="letter-spacing:3px;color:#b8ae94">团团把爪子伸进卡池……</p>` +
    `<canvas class="slotcat" id="slotcat" width="192" height="192"></canvas>` +
    `<div class="slotname" id="slotname">？？？</div><p id="slothint">抽取中，别眨眼。</p>`;
  const pc = $('slotcat').getContext('2d'); pc.imageSmoothingEnabled = false;
  let step = 0; const total = 12;
  const tick = () => {
    const j = step >= total ? state.player.job : JOBS[Math.floor(Math.random() * JOBS.length)];
    slotJobId = j.id; drawJobPortrait($('slotcat'), j.id);
    $('slotname').textContent = step >= total ? `${j.emoji} ${j.name}` : `${j.emoji} ${j.name}？`;
    if (step % 2 === 0) sfx('guide');
    if (step++ >= total) { jobDrawing = false; sfx('cardSSR'); setTimeout(showJobConfirm, 420); return; }
    setTimeout(tick, 95 + step * step * 1.7);
  };
  tick();
}

onJobSpritesReady(id => {
  const slot = $('slotcat'); if (slot && slotJobId) drawJobPortrait(slot, slotJobId);
  const port = $('jobportrait'); if (port && state) drawJobPortrait(port, state.player.job.id);
  const bp = $('bossportrait'); if (bp && bp.dataset.boss === id) bp.dataset.boss = '';
  const ep = $('endportrait');
  if (ep && id === 'tuantuan') { const ex = ep.getContext('2d'); ex.clearRect(0, 0, ep.width, ep.height);
    ex.imageSmoothingEnabled = true; ex.drawImage(spriteCanvas('tuantuan'), 0, 0, ep.width, ep.height); }
  if (state) renderHud(); else queueDraw();
});
function showJobConfirm() {
  const p = state.player, j = p.job;
  const tot = totalStats(state);
  const stats = [['总攻击',tot.atk],['总防御',tot.def],['生命上限',tot.hp],
    ['暴击率',tot.crit + '%'],['闪避率',tot.speed + '%'],['幸运',tot.luck]];
  const proj = { 'night-snack':'旋转面碗','slacker':'甩出去的咸鱼','all-nighter':'抛物线月亮',
    'big-eater':'旋转饭碗','off-banner':'旋转卡牌','stubborn':'嘴炮气泡','lying-flat':'飞枕头' }[j.id];
  overlay.hidden = false;
  overlayCard.className = 'jobconfirm';
  // Fresh plain-text subtree (owner 22:51: skill boxes painted blank).
  // No innerHTML reuse, no small canvases, no gradients: her phone
  // compositor dropped the text raster of the old reused card. The
  // portrait is a plain <img> of the same approved C texture.
  const box = document.createElement('div');
  const el = (tag, cls, text) => { const n = document.createElement(tag);
    if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const img = el('img', 'portrait-img'); img.alt = j.name;
  img.src = JOB_SPRITE_DATA[j.id] || '';
  box.appendChild(img);
  const head = el('div', 'head');
  head.appendChild(el('span', 'tag', '你抽到的职业'));
  head.appendChild(el('h2', '', `${j.emoji} ${j.name}`));
  head.appendChild(el('p', '', `${j.en} · ${j.desc}`));
  box.appendChild(head);
  const statsBox = el('div', 'stats');
  for (const [label, v] of stats) { const line = el('div', 'statline');
    line.appendChild(document.createTextNode(label + ' '));
    line.appendChild(el('b', '', String(v))); statsBox.appendChild(line); }
  box.appendChild(statsBox);
  const atk = el('div', 'skill');
  atk.appendChild(el('span', 'badge', '普攻'));
  atk.appendChild(document.createTextNode(`撞向敌人攻击，弹道是${proj}。Space闪避翻滚，F开宝箱。`));
  box.appendChild(atk);
  j.skills.forEach((sk, i) => { const line = el('div', 'skill');
    line.appendChild(el('span', 'badge', `技能${i + 1}`));
    line.appendChild(el('b', '', sk.name));
    line.appendChild(document.createTextNode(`（${sk.kindLabel} · 冷却${sk.cd}回合）· ${sk.desc}`));
    box.appendChild(line); });
  box.appendChild(el('p', '', '团团蹲在入口边：「看清啦？三十层在下面等你，别一上来就死给我看。」'));
  const btn = el('button', 'confirmbtn', '我已知晓，开始冒险');
  btn.type = 'button'; btn.id = 'jobconfirm';
  btn.onclick = () => { confirmed = true; overlay.hidden = true; overlayCard.className=''; saveGame();
    introShownFor = null; guideSay(null, '好，勇者。手机不用方向键：直接点地图上的地面走路，点怪打怪，点宝箱开箱。地图上方金色条会一直告诉你下一步去哪。'); renderHud(); };
  box.appendChild(btn);
  overlayCard.replaceChildren(box);
  scrollTo(0, 0);
}
function newRun(seed) {
  state = createGame(seed); seedInput.value = seed;
  particles = []; floaters = []; clearPath(); anim = null; facing = 1; confirmed = false; afterimages = []; deathCounted = false;
  hudSig = {}; minimapKey = ''; minimapShownKey = ''; chaseWarnedFloor = 0; prevTotals = null;
  renderHud(); showStartScreen();
}
function readSeed() {
  const raw = seedInput.value.trim();
  if (raw === '') return freshSeed();
  const n = parseInt(raw, 10);
  return Number.isNaN(n) ? freshSeed() : (n >>> 0);
}

const KEYS = { ArrowUp:[0,-1], w:[0,-1], ArrowDown:[0,1], s:[0,1], ArrowLeft:[-1,0], a:[-1,0], ArrowRight:[1,0], d:[1,0] };
addEventListener('keydown', e => {
  if (e.target === seedInput) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS[k]) { e.preventDefault(); clearPath(); doAct({ type: 'move', dx: KEYS[k][0], dy: KEYS[k][1] }); }
  else if (k === 'q') doAct({ type: 'potion' });
  else if (k === '.') doAct({ type: 'wait' });
  else if (e.key === '>') doAct({ type: 'descend' });
  else if (k === 'r') newRun(state.seed);
  else if (k === 'g') drawCard();
  else if (k === 'j') attackNearest();
  else if (e.key === ' ') { e.preventDefault(); doAct({ type:'dodge' }); }
  else if (k === 'f') doAct({ type:'openChest' });
  else if (['1','2','3'].includes(k)) useSkill(+k - 1);
});
$('new').onclick = () => newRun(readSeed());
$('random').onclick = () => newRun(freshSeed());
$('potion').onclick = e => doAct({ type: 'potion' }, e.currentTarget);
$('descend').onclick = e => doAct({ type: 'descend' }, e.currentTarget);
$('wait').onclick = () => doAct({ type: 'wait' });
$('dodge').onclick = e => doAct({ type: 'dodge' }, e.currentTarget);
$('chest').onclick = e => doAct({ type: 'openChest' }, e.currentTarget);
$('guidecat').onclick = () => guideSay(1);
$('floorintro-btn').onclick = () => { introShownFor = null; showFloorIntro(true); $('floorintro').scrollIntoView({ block: 'nearest' }); };
$('attackbtn').onclick = attackNearest;
$('mute').onclick = e => { setMuted(!isMuted()); bgmSetMuted(isMuted()); e.target.textContent = isMuted() ? '🔇 Muted' : '🔊 Sound/BGM'; };

// Hold-to-move pad (140ms repeat, stops next to enemies via pathQueue guard feel).
document.querySelectorAll('#pad button').forEach(b => {
  const [dx, dy] = b.dataset.d.split(',').map(Number);
  let timer = null;
  const start = e => { e.preventDefault(); clearPath(); doAct({ type: 'move', dx, dy });
    timer = setInterval(() => doAct({ type: 'move', dx, dy }), 170); };
  const stop = () => clearInterval(timer);
  b.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
});

// ---- Tap-to-move + objective guide (Xiaomao: D-pad unusable on phone,
// exploration felt aimless). Tapping anywhere on the map does something
// visible: floor = walk there, monster = walk up and hit it, chest =
// walk up and open it, wall/dark = walk to the nearest explored edge.
function bfsPath(isGoal) {
  const p = state.player, start = p.x + ',' + p.y;
  const prev = new Map([[start, null]]), q = [[p.x, p.y]];
  for (let qi = 0; qi < q.length; qi++) {
    const [x, y] = q[qi];
    if (!(x === p.x && y === p.y) && isGoal(x, y)) {
      const coords = []; let cur = [x, y];
      while (prev.get(cur[0] + ',' + cur[1])) { coords.unshift(cur); cur = prev.get(cur[0] + ',' + cur[1]); }
      return coords;
    }
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k)) continue;
      if (state.grid[ny][nx] === T.WALL || !state.explored.has(k)) continue;
      if (state.enemies.some(en => en.x === nx && en.y === ny)) continue;
      prev.set(k, [x, y]); q.push([nx, ny]);
    }
  }
  return null;
}
const pathTo = (tx, ty) => (tx === state.player.x && ty === state.player.y) ? [] : bfsPath((x, y) => x === tx && y === ty);
const pathAdjacentTo = (tx, ty) =>
  Math.abs(tx - state.player.x) + Math.abs(ty - state.player.y) <= 1 ? []
  : bfsPath((x, y) => Math.abs(x - tx) + Math.abs(y - ty) === 1);
function setPath(coords, purpose, target, pending = null) {
  clearPath();
  if (!coords || !coords.length) return false;
  pathTrail = coords.slice();
  pathQueue = coords.map(([x, y], i) => {
    const [px, py] = i ? coords[i - 1] : [state.player.x, state.player.y];
    return [x - px, y - py];
  }).slice(0, 40);
  pathTrail = pathTrail.slice(0, 40);
  pathPurpose = purpose; pathTarget = target; pendingTapAction = pending; pathStepsTaken = 0;
  queueDraw(); renderHud();
  return true;
}
function tapFeedback(text) {
  sfx('denied'); guideSay(null, text); renderHud();
}
function goToTile(tx, ty) {
  if (state.over || !confirmed) return;
  const p = state.player;
  if (tx === p.x && ty === p.y) { clearPath(); guideSay(null, '停下啦。点一块地面我就走过去，点怪打怪，点宝箱开箱。'); renderHud(); return; }
  const foe = state.enemies.find(en => en.x === tx && en.y === ty);
  if (foe) {
    if (Math.abs(tx - p.x) + Math.abs(ty - p.y) === 1) { clearPath(); facing = Math.sign(tx - p.x) || facing;
      doAct({ type: 'move', dx: tx - p.x, dy: ty - p.y }); return; }
    const coords = pathAdjacentTo(tx, ty);
    if (coords && setPath(coords, 'fight', { x: tx, y: ty }, 'attack')) {
      guideSay(null, `去打${ENEMY_CN[foe.bossType || foe.kind] || foe.name}，走到旁边自动出手。`); renderHud(); }
    else tapFeedback('这只怪现在走不过去，先点一块能走的地面绕一下。');
    return;
  }
  const chest = state.items.find(it => it.type === 'chest' && it.x === tx && it.y === ty);
  if (chest) {
    if (Math.abs(tx - p.x) + Math.abs(ty - p.y) <= 1) { clearPath(); doAct({ type: 'openChest' }, $('chest')); return; }
    const coords = pathAdjacentTo(tx, ty);
    if (coords && setPath(coords, 'loot', { x: tx, y: ty }, 'chest')) {
      guideSay(null, '去开宝箱，走到旁边自动打开。'); renderHud(); }
    else tapFeedback('宝箱那边现在走不过去，先探索别的方向。');
    return;
  }
  if (state.explored.has(tx + ',' + ty) && state.grid[ty][tx] !== T.WALL) {
    const coords = pathTo(tx, ty);
    if (coords && setPath(coords, state.grid[ty][tx] === T.STAIRS ? 'stairs' : 'move', { x: tx, y: ty })) return;
    tapFeedback('这块地面现在走不过去，可能被怪或墙挡住了，换一块点。');
    return;
  }
  // Wall or unexplored dark: walk to the explored edge nearest the tap.
  let best = null;
  for (const k of state.explored) {
    const [x, y] = k.split(',').map(Number);
    if (state.grid[y][x] === T.WALL || state.enemies.some(en => en.x === x && en.y === y)) continue;
    const d = Math.abs(x - tx) + Math.abs(y - ty);
    if (!best || d < best.d) best = { x, y, d };
  }
  const coords = best && pathTo(best.x, best.y);
  if (coords && coords.length && setPath(coords, 'explore', { x: tx, y: ty })) {
    guideSay(null, '那边还没探索，我先带你走到边缘，亮起来的地方再点就能继续走。'); renderHud();
  } else if (best && best.x === p.x && best.y === p.y) {
    tapFeedback('你已经站在探索边缘啦，点旁边亮起来的地面继续走。');
  } else tapFeedback('那边过不去，点一块亮着的地面试试。');
}
function computeObjective() {
  const p = state.player;
  if (!confirmed || state.over) return null;
  const foe = state.enemies.filter(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1)
    .sort((a, b) => a.hp - b.hp)[0];
  if (foe) return { kind:'fight', x:foe.x, y:foe.y, goal:'⚔️ 点我打它',
    title:`点旁边的${ENEMY_CN[foe.bossType || foe.kind] || foe.name}攻击`,
    text:'怪已经贴脸了：直接点它，或者点下面红色攻击按钮。别只顾着跑，它每回合都会追你。' };
  const chestNear = state.items.find(it => it.type === 'chest' &&
    Math.abs(it.x - p.x) + Math.abs(it.y - p.y) <= 1);
  if (chestNear) return { kind:'loot', x:chestNear.x, y:chestNear.y, goal:'🎁 点我开宝箱',
    title:'点宝箱打开它', text:'宝箱就在旁边，点它就能开，碎片和好东西都在里面。' };
  if (state.grid[p.y][p.x] === T.STAIRS) return { kind:'stairs', x:p.x, y:p.y, goal:'⬇ 点我下楼',
    title:'你站在楼梯上', text:'准备好就点「下楼」，会去下一层并自动存档；没探索完也可以先逛逛。' };
  const chest = state.items.filter(it => it.type === 'chest' && state.explored.has(it.x + ',' + it.y))
    .map(it => ({ it, coords: pathAdjacentTo(it.x, it.y) }))
    .filter(o => o.coords).sort((a, b) => a.coords.length - b.coords.length)[0];
  if (chest) return { kind:'loot', x:chest.it.x, y:chest.it.y, goal:'🎁 带我去宝箱',
    title:'先去开已发现的宝箱', text:'金色爪印标着宝箱，点宝箱或点右边按钮，角色会自动走过去打开。' };
  let stairs = null;
  for (const k of state.explored) { const [x, y] = k.split(',').map(Number);
    if (state.grid[y][x] === T.STAIRS) { stairs = { x, y }; break; } }
  if (stairs && pathTo(stairs.x, stairs.y)) return { kind:'stairs', x:stairs.x, y:stairs.y, goal:'✨ 带我去楼梯',
    title:'楼梯找到了', text:'金色爪印是下楼口。想继续搜刮就点别处，想下楼点楼梯或右边按钮。' };
  // Nearest exploration frontier: explored tile touching unexplored floor.
  let frontier = null;
  for (const k of state.explored) {
    const [x, y] = k.split(',').map(Number);
    if (state.grid[y][x] === T.WALL) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (!state.explored.has(nx + ',' + ny) && state.grid[ny][nx] !== T.WALL) {
        const coords = pathTo(x, y);
        if (coords && (!frontier || coords.length < frontier.coords.length))
          frontier = { x, y, fx:nx, fy:ny, coords };
      }
    }
  }
  const drawReady = actionState(state).draw.enabled;
  if (frontier) return { kind:'explore', x:frontier.fx, y:frontier.fy, destX:frontier.x, destY:frontier.y,
    goal:'🐾 带我去探索',
    title: drawReady && !tutorialDone.loot ? '碎片够了，也别忘了抽卡' : '往没探索的地方走',
    text: (drawReady && !tutorialDone.loot
      ? '你有10碎片了，往下翻点金色「抽卡」能变强；'
      : '这片区域探索完了别发懵：') +
      '金色爪印是最近的未探索边缘，点右边按钮我带你过去，路上点任意地面也能改方向。' };
  return { kind:'explore', x:p.x, y:p.y, goal:'🐾 继续探索',
    title:'点地图继续探索', text:'点任意亮着的地面走路，点怪打怪，点宝箱开箱；找金色楼梯下楼。' };
}
function updateTutorial() {
  const bar = $('tutorial'); if (!bar) return;
  currentObjective = computeObjective();
  const steps = [['move','① 点地走'],['fight','② 点怪打'],['loot','③ 开箱/抽卡'],['stairs','④ 找楼梯下楼']];
  const nowIdx = steps.findIndex(([k]) => !tutorialDone[k]);
  setText($('tut-step'), nowIdx < 0 ? '🐾 当前目标' : `🐾 新手第${nowIdx + 1}步`);
  const obj = currentObjective;
  setText($('tut-title'), !tutorialDone.move && (!obj || obj.kind !== 'fight') ? '直接点地图走路' : obj ? obj.title : '直接点地图走路');
  setText($('tut-text'), Date.now() < guideFlashUntil ? guideFlashText
    : obj ? obj.text : '不用方向键：点地面走路，点怪打怪，点宝箱开箱。');
  setText($('tut-goal'), pathTarget ? '◎ 正在去目标…点地图可改' : obj ? obj.goal : '🐾 带我去目标');
  document.querySelectorAll('#tut-steps [data-tut]').forEach((el, i) => {
    el.classList.toggle('done', !!tutorialDone[steps[i][0]]);
    el.classList.toggle('now', i === nowIdx);
  });
}
$('tut-goal').onclick = () => {
  const obj = currentObjective || computeObjective();
  if (!obj) return;
  if (obj.kind === 'stairs' && state.grid[state.player.y][state.player.x] === T.STAIRS)
    return doAct({ type: 'descend' }, $('descend'));
  if (obj.destX != null) {
    const coords = pathTo(obj.destX, obj.destY);
    if (coords && coords.length && setPath(coords, 'explore', { x: obj.x, y: obj.y })) {
      guideSay(null, '跟我走，去最近的未探索边缘。路上想改方向，点别处就行。'); renderHud(); return;
    }
    guideSay(null, '你已经在边缘啦，点旁边亮起来的地面继续探索。'); renderHud(); return;
  }
  goToTile(obj.x, obj.y);
};
cv.addEventListener('pointerdown', e => {
  if (state.over || !confirmed) return;
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  const tx = Math.floor(camX + (e.clientX - r.left) / r.width * VIEW_W);
  const ty = Math.floor(camY + (e.clientY - r.top) / r.height * VIEW_H);
  if (tx < 0 || ty < 0 || tx >= W || ty >= H) return;
  goToTile(tx, ty);
});

initI18n();
newRun(freshSeed());
queueDraw();
