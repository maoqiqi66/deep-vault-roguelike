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
export function sfx(name) {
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
