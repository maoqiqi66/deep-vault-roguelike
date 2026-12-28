import { createGame, act, T, W, H } from './core.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const TS = cv.width / W;
const hud = document.getElementById('hud'), logEl = document.getElementById('log');
const seedInput = document.getElementById('seed');
let state;

const COLORS = { wall:'#3d3358', wallDim:'#211b33', floor:'#17131f', floorDim:'#0e0c14',
  stairs:'#f0c75e', trap:'#8a4a3a', player:'#7ee08a', enemy:'#e06a6a', boss:'#ff3b6b',
  potion:'#e05a8a', gold:'#f0c75e', weapon:'#9ad1ff', armor:'#b8a6ff' };
const GLYPH = { potion:'!', gold:'$', weapon:'/', armor:'[' };

function newRun(seed) {
  state = createGame(seed);
  seedInput.value = seed;
  render();
}

function render() {
  const p = state.player;
  hud.innerHTML = `<span>Seed <b>${state.seed}</b></span><span>Floor <b>${state.floor}</b></span><span>HP <b>${p.hp}/${p.maxHp}</b></span>` +
    `<span>Level <b>${p.level}</b> (XP ${p.xp}/${p.level * 20})</span><span>Gold <b>${p.gold}</b></span>` +
    `<span>Potions <b>${p.potions}</b></span><span>${p.weapon.name} +${p.weapon.atk}</span>` +
    `<span>${p.armor.name} +${p.armor.def}</span><span>Kills <b>${p.kills}</b></span><span>Turn ${state.turn}</span>` +
    (state.won ? '<span><b>🏆 YOU WIN</b></span>' : state.over ? '<span><b>💀 DEAD — press R</b></span>' : '');
  ctx.fillStyle = '#050408'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.font = `bold ${TS * 0.78}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = x + ',' + y, vis = state.visible.has(k);
    if (!vis && !state.explored.has(k)) continue;
    const t = state.grid[y][x];
    ctx.fillStyle = t === T.WALL ? (vis ? COLORS.wall : COLORS.wallDim) : (vis ? COLORS.floor : COLORS.floorDim);
    ctx.fillRect(x * TS, y * TS, TS - 1, TS - 1);
    if (vis && t === T.STAIRS) { ctx.fillStyle = COLORS.stairs; ctx.fillText('>', x * TS + TS / 2, y * TS + TS / 2); }
    if (vis && t === T.TRAP) { ctx.fillStyle = COLORS.trap; ctx.fillText('^', x * TS + TS / 2, y * TS + TS / 2); }
  }
  for (const it of state.items) {
    if (!state.visible.has(it.x + ',' + it.y)) continue;
    ctx.fillStyle = COLORS[it.type]; ctx.fillText(GLYPH[it.type], it.x * TS + TS / 2, it.y * TS + TS / 2);
  }
  for (const e of state.enemies) {
    if (!state.visible.has(e.x + ',' + e.y)) continue;
    ctx.fillStyle = e.kind === 'boss' ? COLORS.boss : COLORS.enemy;
    ctx.fillText(e.glyph, e.x * TS + TS / 2, e.y * TS + TS / 2);
    ctx.fillStyle = '#5a2020'; ctx.fillRect(e.x * TS + 2, e.y * TS + TS - 4, TS - 4, 3);
    ctx.fillStyle = '#e06a6a'; ctx.fillRect(e.x * TS + 2, e.y * TS + TS - 4, (TS - 4) * Math.max(0, e.hp / e.maxHp), 3);
  }
  ctx.fillStyle = COLORS.player; ctx.fillText('@', p.x * TS + TS / 2, p.y * TS + TS / 2);
  logEl.innerHTML = state.log.slice(-9).map(m => `<div>${m}</div>`).join('');
  logEl.scrollTop = logEl.scrollHeight;
}

function doAct(a) { act(state, a); render(); }

const KEYS = { ArrowUp:[0,-1], w:[0,-1], ArrowDown:[0,1], s:[0,1], ArrowLeft:[-1,0], a:[-1,0], ArrowRight:[1,0], d:[1,0] };
addEventListener('keydown', e => {
  if (e.target === seedInput) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS[k]) { e.preventDefault(); doAct({ type: 'move', dx: KEYS[k][0], dy: KEYS[k][1] }); }
  else if (k === 'q') doAct({ type: 'potion' });
  else if (k === '.') doAct({ type: 'wait' });
  else if (e.key === '>') doAct({ type: 'descend' });
  else if (k === 'r') newRun(readSeed());
});
function readSeed(){ const raw=seedInput.value.trim(); if(raw==='')return Math.floor(Math.random()*1e9); const n=parseInt(raw,10); return Number.isNaN(n)?Math.floor(Math.random()*1e9):(n>>>0); }
document.getElementById('new').onclick = () => newRun(readSeed());
document.getElementById('potion').onclick = () => doAct({ type: 'potion' });
document.getElementById('descend').onclick = () => doAct({ type: 'descend' });
document.getElementById('wait').onclick = () => doAct({ type: 'wait' });
document.querySelectorAll('#pad button').forEach(b => b.onclick = () => {
  const [dx, dy] = b.dataset.d.split(',').map(Number); doAct({ type: 'move', dx, dy });
});

newRun(20261228);
