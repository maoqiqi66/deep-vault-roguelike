// Synthesized Web Audio SFX — no audio files, zero external assets.
let ac = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function actx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'square', vol = 0.05, slide = 0, delay = 0) {
  if (muted) return; const a = actx(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.05, freq = 1200, delay = 0, type = 'bandpass') {
  if (muted) return; const a = actx(); if (!a) return;
  const t = a.currentTime + delay, len = Math.max(1, a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.9;
  const g = a.createGain(); g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
// Distinct voice per move: [ [freq,dur,type,vol,slide,delay], ... ] plus noise spec.
const VOICES = {
 // 7 job basic attacks
 'atk-night-snack':{n:[.16,.05,2600],t:[[880,.07,'square',.045,420],[1320,.06,'square',.035,-300,.05]]},
 'atk-slacker':{n:[.14,.07,700],t:[[300,.12,'triangle',.06,-140],[180,.1,'sine',.05,-60,.06]]},
 'atk-all-nighter':{t:[[1046,.16,'sine',.05,-260],[784,.18,'sine',.04,-120,.09]]},
 'atk-big-eater':{n:[.1,.04,1800],t:[[520,.14,'triangle',.07,-220],[260,.16,'sine',.06,-80,.05]]},
 'atk-off-banner':{n:[.12,.045,3400],t:[[1568,.08,'square',.04,-700]]},
 'atk-stubborn':{t:[[392,.09,'square',.06,120],[392,.09,'square',.06,180,.1],[523,.12,'square',.055,60,.2]]},
 'atk-lying-flat':{n:[.22,.035,500],t:[[440,.18,'sine',.04,-140]]},
 // 21 skill effects
 'fx-drumstick':{t:[[523,.1,'triangle',.05],[659,.1,'triangle',.05,0,.08],[784,.14,'triangle',.05,0,.16]]},
 'fx-chili':{n:[.3,.07,2000],t:[[180,.24,'sawtooth',.07,300]]},
 'fx-skewer':{n:[.2,.06,2800],t:[[988,.1,'square',.05,300],[740,.12,'square',.04,-200,.07]]},
 'fx-fish':{n:[.18,.05,650],t:[[340,.16,'sine',.05,180]]},
 'fx-keyboard':{t:[[1200,.04,'square',.045],[1000,.04,'square',.045,0,.06],[1300,.04,'square',.045,0,.12],[900,.05,'square',.045,0,.18]]},
 'fx-clock':{t:[[1568,.07,'sine',.05],[1568,.07,'sine',.05,0,.12],[2093,.12,'sine',.05,0,.24]]},
 'fx-coffee':{n:[.24,.03,900],t:[[440,.2,'sine',.05,330],[880,.16,'sine',.04,0,.12]]},
 'fx-closed-eye':{t:[[220,.26,'sawtooth',.07,-90],[110,.3,'triangle',.06,-30,.04]]},
 'fx-owl':{t:[[587,.14,'sine',.055,-80],[587,.18,'sine',.055,-120,.18]]},
 'fx-rice':{t:[[440,.1,'triangle',.05],[554,.1,'triangle',.05,0,.09],[659,.1,'triangle',.05,0,.18],[880,.16,'triangle',.05,0,.27]]},
 'fx-bowl-hit':{n:[.12,.06,1500],t:[[660,.16,'triangle',.07,-330],[330,.18,'sine',.05,-110,.04]]},
 'fx-plate':{n:[.26,.05,2200],t:[[784,.2,'triangle',.05,-260]]},
 'fx-card-star':{n:[.16,.05,3200],t:[[1046,.1,'square',.05,520],[1568,.12,'square',.045,0,.08]]},
 'fx-target':{n:[.12,.05,3000],t:[[1760,.1,'square',.05,-900]]},
 'fx-rainbow':{t:[[523,.12,'sine',.05],[659,.12,'sine',.05,0,.08],[784,.12,'sine',.05,0,.16],[1046,.18,'sine',.055,0,.24]]},
 'fx-shield':{t:[[330,.2,'triangle',.06,110],[495,.22,'triangle',.045,0,.08]]},
 'fx-speech':{t:[[466,.08,'square',.06,140],[466,.08,'square',.06,200,.09],[622,.12,'square',.055,80,.18]]},
 'fx-flag':{t:[[392,.12,'square',.05],[523,.12,'square',.05,0,.1],[659,.18,'square',.055,0,.2]]},
 'fx-sofa':{t:[[349,.22,'sine',.05,90],[523,.2,'sine',.04,0,.14]]},
 'fx-pillow':{n:[.28,.06,600],t:[[300,.2,'sine',.05,-90]]},
 'fx-snail':{t:[[262,.3,'sine',.045,70],[330,.3,'sine',.04,0,.16]]},
 // enemy hit reactions
 'hit-rat':{t:[[1800,.09,'square',.045,-700],[2200,.07,'square',.035,-600,.06]]},
 'hit-goblin':{t:[[300,.12,'sawtooth',.06,-130]]},
 'hit-skeleton':{n:[.16,.07,2600],t:[[900,.05,'square',.04,-300],[700,.05,'square',.035,-200,.06]]},
 'hit-archer':{t:[[620,.12,'triangle',.055,-240]]},
 'hit-orc':{t:[[130,.2,'sawtooth',.08,-40],[98,.22,'triangle',.07,-20,.05]]},
 'hit-wraith':{t:[[880,.3,'sine',.05,-420],[1320,.26,'sine',.03,-500,.06]]},
 'hit-boss':{t:[[196,.24,'sawtooth',.08,-50],[147,.26,'triangle',.07,-30,.06]]},
 'hit-cerberus':{t:[[220,.1,'sawtooth',.07,-80],[262,.1,'sawtooth',.07,-90,.09],[330,.14,'sawtooth',.07,-120,.18]]},
 'hit-demon':{t:[[466,.2,'sawtooth',.06,-180],[311,.24,'triangle',.055,-90,.08]]},
 'hit-tuantuan':{t:[[880,.14,'sine',.055,220],[1175,.16,'sine',.05,-380,.11]]},
 'denied':{t:[[220,.1,'square',.045,-40],[185,.13,'square',.045,-30,.09]]},
 'crit':{n:[.14,.06,3600],t:[[1568,.12,'square',.055,700]]},
};
export function sfx(name) {
  const v = VOICES[name];
  if (v) { if (v.n) noise(v.n[0], v.n[1], v.n[2]); for (const a of v.t || []) tone(...a); return; }
  if (muted) return;
  switch (name) {
    case 'step': tone(140 + Math.random() * 40, 0.05, 'triangle', 0.02); break;
    case 'hit': tone(220, 0.09, 'sawtooth', 0.06, -140); break;
    case 'hurt': tone(160, 0.14, 'sawtooth', 0.07, -80); break;
    case 'kill': tone(520, 0.1, 'square', 0.05, 260); tone(780, 0.12, 'square', 0.04, 0, 0.07); break;
    case 'pickup': tone(880, 0.07, 'sine', 0.06); tone(1320, 0.09, 'sine', 0.05, 0, 0.06); break;
    case 'potion': tone(400, 0.18, 'sine', 0.06, 500); break;
    case 'stairs': tone(300, 0.3, 'triangle', 0.06, -180); break;
    case 'levelup': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'square', 0.05, 0, i * 0.09)); break;
    case 'trap': tone(900, 0.12, 'sawtooth', 0.06, -700); break;
    case 'boss': tone(98, 0.5, 'sawtooth', 0.09); tone(147, 0.5, 'sawtooth', 0.07, 0, 0.1); break;
    case 'die': tone(300, 0.7, 'triangle', 0.08, -240); break;
    case 'dodge': tone(900,0.16,'sine',0.05,-650); break;
    case 'chest': [659,880,1174].forEach((f,i)=>tone(f,0.14,'triangle',0.06,0,i*0.08)); break;
    case 'cardN': tone(523,0.12,'square',0.04); break;
    case 'cardR': [523,784].forEach((f,i)=>tone(f,0.12,'square',0.045,0,i*0.08)); break;
    case 'cardSR': [523,659,784].forEach((f,i)=>tone(f,0.14,'square',0.05,0,i*0.08)); break;
    case 'cardSSR': [523,659,784,1046].forEach((f,i)=>tone(f,0.16,'square',0.055,0,i*0.09)); break;
    case 'cardUR': [523,659,784,1046,1318,1568].forEach((f,i)=>tone(f,0.2,'square',0.06,0,i*0.1)); break;
    case 'guide': tone(1046,0.09,'sine',0.035); tone(1318,0.1,'sine',0.03,0,0.07); break;
    case 'allocate': tone(740,0.09,'triangle',0.05,220); tone(1108,0.1,'triangle',0.04,0,0.06); break;
    case 'pity': [392,523,659,784,1046].forEach((f,i)=>tone(f,0.16,'triangle',0.06,0,i*0.08)); break;
    case 'skill-heal': tone(520,0.22,'sine',0.06,380); tone(780,0.18,'sine',0.04,0,0.1); break;
    case 'skill-blast': tone(180,0.22,'sawtooth',0.08,-110); tone(90,0.28,'triangle',0.07,-40,0.03); break;
    case 'skill-snipe': tone(1200,0.14,'square',0.05,-800); break;
    case 'skill-buff': [440,554,659].forEach((f,i)=>tone(f,0.13,'triangle',0.05,0,i*0.07)); break;
    case 'skill-luck': [784,988,1175,1568].forEach((f,i)=>tone(f,0.12,'sine',0.05,0,i*0.06)); break;
    case 'meow': tone(720,0.16,'sine',0.055,260); tone(980,0.14,'sine',0.045,-320,0.13); break;
    case 'dodge2': tone(500,0.12,'sine',0.04,500); break;
    case 'win': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'square', 0.06, 0, i * 0.13)); break;
  }
}


// ---- BGM: procedural Web Audio loops, no audio files ----
// Owner spec (2026-12-28 22:44): floors 1-10 / 11-20 / 21-30 each get
// their own BGM; boss floors get a different track, and the boss track
// changes with the fight phase (boss HP >66% / 33-66% / <33%):
// faster tempo, denser drums and arpeggio as the boss weakens.
const BGM_TRACKS = {
  zone1: { label:'🎵 BGM · 1-10层 · 浅层梦境', bpm:72, wave:'triangle', vol:.030,
    roots:[45,41,48,43], chord:[0,3,7,12], arp:[0,2,1,3], drums:0, bassEvery:4 },
  zone2: { label:'🎵 BGM · 11-20层 · 深层回廊', bpm:86, wave:'triangle', vol:.032,
    roots:[38,34,41,36], chord:[0,3,7,10], arp:[0,1,2,3,2,1], drums:1, bassEvery:2 },
  zone3: { label:'🎵 BGM · 21-30层 · 意识深渊', bpm:102, wave:'sawtooth', vol:.020,
    roots:[36,32,39,34], chord:[0,3,6,10], arp:[0,2,3,1,2,3], drums:1, bassEvery:2 },
  boss1: { label:'🎵 BGM · Boss战 · 阶段1', bpm:112, wave:'sawtooth', vol:.024,
    roots:[40,40,36,38], chord:[0,3,7,12], arp:[0,1,2,3], drums:1, bassEvery:2 },
  boss2: { label:'🎵 BGM · Boss战 · 阶段2', bpm:126, wave:'sawtooth', vol:.026,
    roots:[40,38,36,35], chord:[0,3,6,10], arp:[0,2,1,3,2,3], drums:2, bassEvery:1 },
  boss3: { label:'🎵 BGM · Boss战 · 阶段3', bpm:142, wave:'square', vol:.020,
    roots:[38,37,36,34], chord:[0,3,6,9], arp:[3,2,1,0,2,3,1,2], drums:2, bassEvery:1 },
};
let bgmDesired = 'zone1', bgmPlaying = '', bgmStep = 0, bgmNextAt = 0, bgmTimer = 0, bgmGain = null;
export function bgmTrackFor(floor, boss) {
  if (boss) { const r = boss.hp / Math.max(1, boss.maxHp);
    return r > 2/3 ? 'boss1' : r > 1/3 ? 'boss2' : 'boss3'; }
  return floor <= 10 ? 'zone1' : floor <= 20 ? 'zone2' : 'zone3';
}
function bgmLabel(id) { return (BGM_TRACKS[id] || BGM_TRACKS.zone1).label; }
function bgmNote(midi, at, dur, type, vol) {
  const a = ac; if (!a || !bgmGain) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(bgmGain); o.start(at); o.stop(at + dur + 0.02);
}
function bgmDrum(at, kind) {
  const a = ac; if (!a || !bgmGain) return;
  if (kind === 'kick') { const o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(120, at);
    o.frequency.exponentialRampToValueAtTime(45, at + .12);
    g.gain.setValueAtTime(.10, at); g.gain.exponentialRampToValueAtTime(.0001, at + .14);
    o.connect(g).connect(bgmGain); o.start(at); o.stop(at + .16); return; }
  const len = Math.max(1, a.sampleRate * .05), buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
  const g = a.createGain(); g.gain.setValueAtTime(kind === 'snare' ? .05 : .022, at);
  g.gain.exponentialRampToValueAtTime(.0001, at + .06);
  src.connect(f).connect(g).connect(bgmGain); src.start(at);
}
function bgmSchedule() {
  if (!ac || muted) return;
  const tr = BGM_TRACKS[bgmPlaying]; if (!tr) return;
  const stepDur = 60 / tr.bpm / 2; // eighth notes
  while (bgmNextAt < ac.currentTime + 0.28) {
    const s = bgmStep, bar = Math.floor(s / 8) % 4, inBar = s % 8;
    const root = tr.roots[bar];
    if (inBar % tr.bassEvery === 0) bgmNote(root, bgmNextAt, stepDur * 1.8, 'sine', .055);
    const arpIdx = tr.arp[s % tr.arp.length];
    bgmNote(root + 12 + tr.chord[arpIdx % tr.chord.length], bgmNextAt, stepDur * .95, tr.wave, tr.vol);
    if (inBar === 0) bgmNote(root + 12 + tr.chord[1], bgmNextAt, stepDur * 7, 'triangle', .014);
    if (tr.drums >= 1) { if (inBar % 4 === 0) bgmDrum(bgmNextAt, 'kick');
      if (inBar === 4) bgmDrum(bgmNextAt, 'snare'); }
    if (tr.drums >= 2 && inBar % 2 === 1) bgmDrum(bgmNextAt, 'hat');
    bgmStep++; bgmNextAt += stepDur;
  }
}
function ensureBgm() {
  const a = actx(); if (!a) return;
  if (!bgmGain) { bgmGain = a.createGain(); bgmGain.gain.value = muted ? 0 : 0.9;
    bgmGain.connect(a.destination); }
  if (bgmPlaying !== bgmDesired) { bgmPlaying = bgmDesired; bgmStep = 0;
    bgmNextAt = a.currentTime + 0.06; }
  if (!bgmTimer) bgmTimer = setInterval(bgmSchedule, 90);
  bgmSchedule();
}
// Called by the UI whenever floor / boss visibility / boss HP changes.
export function updateBgm(floor, boss) {
  bgmDesired = bgmTrackFor(floor, boss);
  const el = typeof document !== 'undefined' && document.getElementById('bgmname');
  if (el && el.textContent !== bgmLabel(bgmDesired)) el.textContent = bgmLabel(bgmDesired);
  if (ac && !muted) ensureBgm();
}
export function bgmSetMuted(m) { if (bgmGain) bgmGain.gain.value = m ? 0 : 0.9;
  if (!m) ensureBgm(); }
if (typeof addEventListener !== 'undefined') {
  // Browsers only allow audio after a user gesture: first tap/key starts BGM.
  addEventListener('pointerdown', () => { if (!muted) ensureBgm(); }, { passive: true });
  addEventListener('keydown', () => { if (!muted) ensureBgm(); });
}
