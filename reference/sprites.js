// Procedural pixel sprites — zero external assets (MIT, self-drawn).
// Each sprite is a 16x16 character matrix; palette maps chars to colours.
const PAL = {
  '.': null, K: '#14101c', S: '#e8c39a', H: '#5a4632', G: '#7ee08a', g: '#2e7d4f',
  R: '#e06a6a', r: '#8a3b3b', W: '#e8e2d0', w: '#9a9078', O: '#e6a15c', o: '#8a5a2e',
  P: '#b8a6ff', p: '#5a4a8a', Y: '#f0c75e', y: '#b8862e', B: '#3a5a8a', b: '#22344f',
  E: '#14101c', M: '#c0c8d8', m: '#6a7288', N: '#6a8a4a', n: '#3d5a2a', X: '#ff3b6b', C:'#67e8f9', c:'#155e75', F:'#fda4af', f:'#be185d', D:'#facc15', A:'#a78bfa', T:'#fda4af', Q:'#fef3c7', Z:'#0ea5e9', V:'#84cc16',
};
const SPRITES = {
player: [
'................','.....KKKK.......','....KHHHHK......','....KSSSSK......','....KSESEK......',
'.....KSSK.......','...KGGGGGGK..M..','..KGGGGGGGGKM...','..KSGGGGGGK.M...','...KggggggK.....',
'....KbbbbK......','....Kb..bK......','....Kb..bK......','...KKK..KKK.....','................','................'],
rat: [
'................','................','................','................','................',
'....KK..........','...KwwK....KKK..','..KwwwwKKKKwwK..','..KwEwwwwwwwwK.K','...KwwwwwwwwKK..',
'....KKKKKKKK....','.....K.K..K.....','................','................','................','................'],
goblin: [
'................','..K..........K..','..KNK.KKKK.KNK..','...KNKNNNNKNK...','....KNNNNNNK....',
'....KNENE NK....'.replace(' ',''),'.....KNNNNK.....','....KnnnnnnK....','...KNKnnnnKNK...','...K.KnnnnK.K...',
'.....KnnnnK.....','.....Kn..nK.....','.....Kn..nK.....','....KKK..KKK....','................','................'],
skeleton: [
'................','.....KKKK.......','....KWWWWK......','....KWKKEK......'.replace('E','K'),
'....KWWWWK......','.....KWKW.......','....KWWWWK......','...KWKWWKWK.....','...K.KWWK.K.....',
'.....KWWK.......','.....KWK........','....KW.KW.......','....KW..KW......','...KKK..KKK.....','................','................'],
archer: [
'................','.....KKKK.......','....KppppK......','...KpSSSSpK..O..','...KpSESEpK.O...',
'....KpSSpK..O...','...KppppppKO....','..KpppppppK.O...','..KSpppppK..O...','...KppppK.......',
'....KbbbK.......','....Kb.bK.......','....Kb.bK.......','...KKK.KKK......','................','................'],
orc: [
'................','....KKKKKK......','...KNNNNNNK.....','...KNENE NNK....'.replace(' ',''),
'...KNNNNNNK.....','....KWNNWK......','..KKnnnnnnKK....','..KNKnnnnKNK....','..K.KnnnnK.K....',
'....KnnnnK......','....KbbbbK......','....Kb..bK......','....Kb..bK......','...KKK..KKK.....','................','................'],
wraith: [
'................','.....KKKK.......','....KPPPPK......','...KPPPPPPK.....','...KPEKKEPK.....',
'...KPPPPPPK.....','....KPPPPK......','...KPPPPPPK.....','..KPPPPPPPPK....','..KP.PPP.PK.....',
'..K..PP...K.....','.....P.P........','....P...P.......','................','................','................'],
boss: [
'....Y..Y..Y.....','....YY.YY.Y.....','.....KKKKK......','....KXXXXXK.....','...KXXEXEXXK....',
'...KXXXXXXXK....','....KXKKKXK.....','..KKpppppppKK...','..KXKpppppKXK...','..K.KpppppK.K...',
'....KppppK......','....KbbbbK......','....Kb..bK......','....Kb..bK......','...KKK..KKK.....','................'],
potion: [
'................','................','.......KK.......','......KYYK......','.......KK.......',
'......KRRK......','.....KRRRRK.....','....KRWRRRK.....','....KRRRRRK.....','....KRRRRRK.....',
'.....KRRRK......','......KKK.......','................','................','................','................'],
gold: [
'................','................','................','................','................',
'.....KKKK.......','....KYYYYK......','...KYyYYyYK.....','...KYYYYYYK.....','....KYYYYK......',
'.....KKKK.......','................','................','................','................','................'],
weapon: [
'................','...........KK...','..........KMMK..','.........KMMK...','........KMMK....',
'.......KMMK.....','......KMMK......','..K..KMMK.......','...KKKKK........','....KYK.........',
'...KYK..........','..KKK...........','................','................','................','................'],
armor: [
'................','....KKKKKK......','...KMMMMMMK.....','..KMMKMMKMMK....','..KMKMMMMKMK....',
'..K.KMMMMK.K....','....KMMMMK......','....KmmmmK......','....KmmmmK......','....KMMMMK......',
'.....KKKK.......','................','................','................','................','................'],
};


const EXTRA_SPRITES = {
'night-snack':['....KKKKKK......','...KOOOOOOK..YY.','..KOKKKKKKOK.Y..','...KSSSSSSK.....','...KSESESK..KK..','...KSSTTSK.KMMK.','....KSSSK.KM....','..KKOOOOOKK.....','..KOKWWWKOK..O..','..KSKOOOOKSK....','...KOOOOOOK.....','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
'slacker':['...KKKKKKK......','..KBBBBBBBK.....','..KBZZZZZBK..NN.','..KSSSSSSK.KNNNK','..KSESESK.KNNNNK','..KSSTTSK..KNNK.','...KSSSK...KK...','..KKBBBBBKK.....','..KBKBBKBK......','..KSKBBBKSK.....','...KBBBBBK......','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
'all-nighter':['..K.K.KKK.K.K...','...KPPPPPPK.....','..KPAAAAAAPK.YY.','..KPSSSSSSPK....','..KPSESESEPK.W..','..KPSTTTTSPKWW..','...KPPPPPPK.....','..KKPPPPPPKK....','..KPKPPPPKPK....','..KSKPPPPKSK....','...KPPPPPPK.....','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
'big-eater':['.....KKKK.......','....KWWWWK......','...KWWWWWWK.....','...KSSSSSSK.....','...KSESESK..KK..','...KSTTTSK.KMMK.','....KSSSK.......','..KKYYYYYYKK....','..KYKQQQQKYK....','..KSKYYYYKSK....','...KYYYYYYK.....','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
'off-banner':['...KKKKKKKK.....','..KXXXXXXXXK.YY.','..KXKKKKKKXK....','...KSSSSSSK..CC.','...KSESESK.CCCC.','...KSTTTSK..CC..','....KSSSK.......','..KKXXXXXXKK....','..KXKXXXXKXK....','..KSKXXXXKSK....','...KXXXXXXK.....','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
'stubborn':['....KKKKKK..GG..','...KMMMMMMK.G...','...KMKMMKMK.....','...KSSSSSSK.....','...KSESESK..KK..','...KSKKKSK.KMMK.','....KSSSK.......','..KKGGGGGGKK....','..KGKGGGGKGK....','..KSKGGGGKSK....','...KGGGGGGK.....','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
'lying-flat':['....KKKKKK......','...KCCCCCCK..QQ.','..KCKKKKKCK.....','...KSSSSSSK.WW..','...KSESESK.KWWK.','...KSTTTSK.KWWK.','....KSSSK...KK..','..KKCCCCCCKK....','..KCKCCCCKCK....','..KSKCCCCKSK....','...KCCCCCCK.....','....KbbKbbK.....','....KbK.KbK.....','...KKK...KKK....'],
cerberus:['.KK....KK....KK.','KRRK..KRRK..KRRK','KRERKKRERKKRERK.','KRRRRKRRRRKRRRK.','KRRK.KRRRK.KRRK.','.KKK.KKKKK.KKK..','...KKrrrrrrKK...','..KRRRRRRRRRRK..','..KrKRRRRRRKrK..','...KrrrrrrrrK...','...KrrK..KrrK...','..KKKK....KKKK..'],
demon:['.KK..........KK.','.KXK.KKKKKK.KXK.','..KKKXXXXXXKKK..','...KSSSSSSSSK...','...KSEESSEESK...','...KSSTTTTSK....','....KSSSSSK.....','..KKXXXXXXXXKK..','..KXKXXXXXXKXK..','..KSKXXXXXXKSK.M','...KXXXXXXXXK.M.','....KbbK.KbbK...','...KKKK...KKKK..'],
tuantuan:['.KK..........KK.','.KFFK.KKKKK.KFFK','.KFFFFKYYYYKFFFFK','..KFFFFFFFFFFFFK','..KFFEEFFFFEEFFK','..KFFFFKTTKFFFFK','...KFFFFKKFFFFK.','..KKFFFFFFFFFFKK','..KFKFFFFFFFFKFK','...KFFFFFFFFFFK.','....KFFK..KFFK..','...KKKK....KKKK.'],
chest:['................','...KKKKKKKKKK...','..KYYYYYYYYYYK..','..KYKKKKKKKKYK..','..KYYYYDDYYYYK..','..KKKKKKDDKKKKK.','..KooooooooooK..','..KoKooooooKoK..','..KoooKDDKoooK..','..KooooooooooK..','...KKKKKKKKKK...'],
guidecat:['.KK..........KK.','.KFFK.KKKKK.KFFK','.KFFFFKYYYYKFFFFK','..KFFFFFFFFFFFFK','..KFFEEFFFFEEFFK','..KFFFFKTTKFFFFK','...KFFFFKKFFFFK.','....KFFFFFFFFK..','...KFFK.KK.KFFK.','....KKK....KKK..'],
};
Object.assign(SPRITES, EXTRA_SPRITES);

// Fine detail overlays: [x,y,colour] sparkle / blush / emblem pixels per sprite.
const DETAIL = {
 'night-snack':[[3,4,'#fda4af'],[10,4,'#fda4af'],[13,1,'#fef3c7'],[6,8,'#facc15'],[7,8,'#facc15']],
 'slacker':[[3,5,'#fda4af'],[9,5,'#fda4af'],[14,3,'#e0f2fe'],[6,8,'#67e8f9']],
 'all-nighter':[[4,5,'#a78bfa'],[9,5,'#a78bfa'],[13,4,'#fef3c7'],[12,5,'#ffffff']],
 'big-eater':[[3,5,'#fda4af'],[10,5,'#fda4af'],[13,5,'#ffffff'],[6,8,'#facc15']],
 'off-banner':[[3,5,'#fda4af'],[10,5,'#fda4af'],[13,3,'#67e8f9'],[6,8,'#facc15'],[7,8,'#facc15']],
 'stubborn':[[3,5,'#fda4af'],[10,5,'#fda4af'],[6,8,'#e0f2fe'],[7,9,'#facc15']],
 'lying-flat':[[3,5,'#fda4af'],[10,5,'#fda4af'],[13,2,'#fef3c7'],[6,8,'#ffffff']],
 cerberus:[[2,3,'#ffffff'],[7,3,'#ffffff'],[12,3,'#ffffff'],[7,7,'#facc15']],
 demon:[[5,4,'#ffffff'],[10,4,'#ffffff'],[7,8,'#facc15'],[8,8,'#facc15']],
 tuantuan:[[4,5,'#ffffff'],[11,5,'#ffffff'],[3,6,'#ff8fab'],[12,6,'#ff8fab'],[7,1,'#facc15'],[8,1,'#facc15']],
 guidecat:[[4,5,'#ffffff'],[11,5,'#ffffff'],[3,6,'#ff8fab'],[12,6,'#ff8fab'],[7,1,'#facc15']],
 boss:[[6,4,'#ffffff'],[9,4,'#ffffff'],[7,7,'#facc15']],
 wraith:[[5,4,'#ffffff'],[10,4,'#ffffff']], archer:[[12,3,'#fef3c7']],
 chest:[[7,5,'#ffffff'],[8,5,'#ffffff']],
};
const cache = new Map();
// 48x48 canvas: each logical pixel gets highlight / shade sub-pixels so
// portraits and map sprites read as shaded pixel art, not flat blocks.
export function spriteCanvas(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const rows = SPRITES[kind] || SPRITES.rat;
  const grid = rows.map(r => [...r.padEnd(16, '.')]);
  while (grid.length < 16) grid.push(Array(16).fill('.'));
  const c = document.createElement('canvas'); c.width = 96; c.height = 96;
  if (kind === 'guidecat' || kind === 'tuantuan') { drawCuteTuantuan(c.getContext('2d'), 96); cache.set(kind, c); return c; }
  const x = c.getContext('2d');
  const at = (i, j) => (grid[j] && grid[j][i]) || '.';
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const col = PAL[at(i, j)]; if (!col) continue;
    x.fillStyle = col; x.fillRect(i * 6, j * 6, 6, 6);
    if (at(i, j - 1) !== at(i, j)) { x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(i * 6, j * 6, 6, 2); }
    if (at(i, j + 1) !== at(i, j)) { x.fillStyle = 'rgba(0,0,0,.30)'; x.fillRect(i * 6, j * 6 + 4, 6, 2); }
    if (at(i - 1, j) !== at(i, j)) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i * 6, j * 6, 2, 6); }
    if (at(i, j) === 'E') { x.fillStyle = '#ffffff'; x.fillRect(i * 6, j * 6, 2, 2); }
  }
  for (const [i, j, col] of DETAIL[kind] || []) { x.fillStyle = col; x.fillRect(i * 6 + 2, j * 6 + 2, 3, 3); }
  cache.set(kind, c); return c;
}


// Cute Tuantuan: round cream cat, triangle ears, big eyes, blush, bell, tail.
// Drawn in a 48-unit space so she reads as a cat at guide size and boss size.
function drawCuteTuantuan(x, size) {
  const u = size / 48; x.save(); x.scale(u, u); x.lineJoin = 'round';
  const ell = (cx, cy, rx, ry, fill, stroke) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7);
    if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1.1; x.stroke(); } };
  const tri = (pts, fill, stroke) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    x.lineTo(pts[1][0], pts[1][1]); x.lineTo(pts[2][0], pts[2][1]); x.closePath();
    x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1.1; x.stroke(); } };
  x.strokeStyle = '#e6a15c'; x.lineWidth = 4; x.lineCap = 'round';
  x.beginPath(); x.arc(40, 35, 7, -0.6, 1.9); x.stroke();               // tail
  tri([[7,17],[10,2],[21,11]], '#fef3c7', '#14101c');                  // ears
  tri([[41,17],[38,2],[27,11]], '#fef3c7', '#14101c');
  tri([[10,14],[12,6],[17,11]], '#fda4af'); tri([[38,14],[36,6],[31,11]], '#fda4af');
  ell(24, 40, 11, 7.5, '#fef3c7', '#14101c');                           // body
  ell(24, 22.5, 18, 13.5, '#fef3c7', '#14101c');                        // head
  ell(14.5, 13.5, 5.5, 3.5, '#e6a15c');                                 // orange patch
  for (const cx of [17, 31]) { ell(cx, 23.5, 3, 3.6, '#14101c'); ell(cx - 1, 22, 1.1, 1.1, '#ffffff'); }
  tri([[22,28],[26,28],[24,30]], '#be185d');                            // nose
  x.strokeStyle = '#14101c'; x.lineWidth = .8;
  x.beginPath(); x.arc(21.5, 29.5, 2.5, 0.2, 1.7); x.stroke();          // mouth
  x.beginPath(); x.arc(26.5, 29.5, 2.5, 1.4, 2.9); x.stroke();
  ell(11.5, 28.5, 2.6, 1.5, '#fda4af'); ell(36.5, 28.5, 2.6, 1.5, '#fda4af'); // blush
  x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = .7;             // whiskers
  for (const [x0,y0,x1,y1] of [[2,25,10,26],[2,29,10,28],[46,25,38,26],[46,29,38,28]]) {
    x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); }
  x.strokeStyle = '#e11d48'; x.lineWidth = 2.2;                         // collar
  x.beginPath(); x.arc(24, 33, 8.5, 0.35, Math.PI - 0.35); x.stroke();
  ell(24, 39, 3, 3, '#f0c75e', '#14101c');                              // bell
  ell(17.5, 45.5, 3.5, 2, '#fef3c7', '#14101c'); ell(30.5, 45.5, 3.5, 2, '#fef3c7', '#14101c'); // paws
  x.restore();
}

// ---- Pixel skill icons: one motif per skill name (21 skills) ----
export const SKILL_ICON_MOTIFS = {
 '加餐一口':'drumstick','辣椒面':'chili','深夜放毒':'skewer',
 '带薪摸鱼':'fish','键盘声':'keyboard','准时下班':'clock',
 '咖啡续命':'coffee','眼睛一闭':'closed-eye','通宵达旦':'owl',
 '再来一碗':'rice','碗口砸人':'bowl-hit','饭扫光':'plate',
 '再抽一发':'card-star','歪打正着':'target','保底来了':'rainbow',
 '我没事':'shield','嘴炮':'speech','就是不服':'flag',
 '先躺五分钟':'sofa','枕头大战':'pillow','不想动了':'snail',
};
export function skillIconMotif(name) { return SKILL_ICON_MOTIFS[name] || 'star'; }
// rects in a 16x16 grid: [x,y,w,h,colour]
const MOTIFS = {
 drumstick:[[3,2,7,6,'#e6a15c'],[4,3,5,4,'#f0c75e'],[5,4,2,2,'#fef3c7'],[9,7,3,3,'#e8c39a'],[11,9,3,3,'#ffffff'],[12,8,2,2,'#ffffff']],
 chili:[[10,1,2,3,'#2e7d4f'],[8,3,5,3,'#e06a6a'],[6,6,5,3,'#d64545'],[4,9,5,3,'#b91c1c'],[3,12,3,2,'#8a3b3b'],[9,4,2,1,'#fda4af']],
 skewer:[[7,1,2,13,'#9a9078'],[4,2,8,3,'#e06a6a'],[4,6,8,3,'#e6a15c'],[4,10,8,3,'#8a3b3b'],[5,3,2,1,'#fef3c7'],[5,7,2,1,'#fef3c7']],
 fish:[[2,6,9,5,'#67e8f9'],[11,5,4,3,'#0ea5e9'],[11,9,4,3,'#0ea5e9'],[4,7,2,2,'#14101c'],[6,5,3,2,'#a5f3fc'],[3,4,2,2,'#e0f2fe'],[6,2,2,2,'#e0f2fe']],
 keyboard:[[1,5,14,7,'#3a3157'],[3,7,2,2,'#e8e2d0'],[6,7,2,2,'#e8e2d0'],[9,7,2,2,'#f0c75e'],[12,7,2,2,'#e8e2d0'],[5,10,6,1,'#b8a6ff']],
 clock:[[4,2,8,1,'#f0c75e'],[3,3,10,8,'#fef3c7'],[4,11,8,1,'#f0c75e'],[7,5,2,4,'#14101c'],[7,8,4,2,'#14101c'],[5,13,2,2,'#9a9078'],[10,13,2,2,'#9a9078']],
 coffee:[[3,6,9,7,'#e8e2d0'],[4,7,7,2,'#6a4632'],[12,7,3,4,'#e8e2d0'],[13,8,1,2,'#14101c'],[5,2,2,3,'#b8a6ff'],[9,2,2,3,'#b8a6ff'],[3,13,10,1,'#9a9078']],
 'closed-eye':[[2,8,12,2,'#e8c39a'],[4,10,2,2,'#14101c'],[7,10,2,2,'#14101c'],[10,10,2,2,'#14101c'],[11,1,4,4,'#f0c75e'],[13,1,3,4,'#241c3d']],
 owl:[[3,3,10,10,'#5a4a8a'],[4,2,2,3,'#5a4a8a'],[10,2,2,3,'#5a4a8a'],[5,6,3,3,'#fef3c7'],[9,6,3,3,'#fef3c7'],[6,7,1,1,'#14101c'],[10,7,1,1,'#14101c'],[7,9,2,2,'#f0c75e'],[5,13,2,1,'#f0c75e'],[10,13,2,1,'#f0c75e']],
 rice:[[5,3,6,3,'#ffffff'],[4,5,8,2,'#fef3c7'],[2,7,12,2,'#3a5a8a'],[4,9,8,3,'#22344f'],[5,12,6,1,'#3a5a8a'],[11,1,2,5,'#e6a15c'],[13,1,2,5,'#e6a15c']],
 'bowl-hit':[[2,6,12,2,'#e06a6a'],[4,8,8,4,'#8a3b3b'],[5,12,6,1,'#e06a6a'],[7,1,2,4,'#f0c75e'],[3,2,2,2,'#f0c75e'],[11,2,2,2,'#f0c75e']],
 plate:[[3,5,10,6,'#e8e2d0'],[5,6,6,4,'#ffffff'],[7,7,2,2,'#f0c75e'],[2,12,12,1,'#9a9078'],[12,2,2,2,'#fef3c7'],[3,2,1,3,'#f0c75e']],
 'card-star':[[4,2,8,12,'#581c47'],[5,3,6,10,'#ff3b6b'],[7,5,2,6,'#f0c75e'],[5,7,6,2,'#f0c75e'],[2,4,2,2,'#fef3c7'],[12,10,2,2,'#fef3c7']],
 target:[[3,3,10,10,'#e8e2d0'],[5,5,6,6,'#e06a6a'],[7,7,2,2,'#ffffff'],[10,1,5,2,'#67e8f9'],[9,2,2,6,'#9a9078']],
 rainbow:[[2,10,12,2,'#e06a6a'],[3,8,10,2,'#f0c75e'],[4,6,8,2,'#7ee08a'],[5,4,6,2,'#67e8f9'],[2,12,4,3,'#ffffff'],[10,12,4,3,'#ffffff']],
 shield:[[4,2,8,2,'#c0c8d8'],[3,4,10,5,'#3a5a8a'],[5,9,6,3,'#22344f'],[7,11,2,3,'#22344f'],[7,4,2,7,'#f0c75e'],[5,6,6,2,'#f0c75e']],
 speech:[[2,3,12,8,'#ffffff'],[5,11,3,3,'#ffffff'],[4,6,8,1,'#14101c'],[4,8,5,1,'#14101c'],[11,8,2,1,'#e06a6a']],
 flag:[[4,1,2,14,'#9a9078'],[6,2,8,5,'#e06a6a'],[8,3,2,3,'#fef3c7'],[3,14,4,1,'#6a7288']],
 sofa:[[3,5,10,5,'#b8a6ff'],[2,8,3,5,'#5a4a8a'],[11,8,3,5,'#5a4a8a'],[5,10,6,3,'#8b7fd4'],[4,13,2,2,'#14101c'],[11,13,2,2,'#14101c'],[6,6,4,2,'#e8e2d0']],
 pillow:[[3,5,10,7,'#e0f2fe'],[2,4,3,3,'#bae6fd'],[11,4,3,3,'#bae6fd'],[2,10,3,3,'#bae6fd'],[11,10,3,3,'#bae6fd'],[6,7,4,3,'#fda4af'],[12,1,2,2,'#fef3c7']],
 snail:[[6,4,7,7,'#e6a15c'],[8,6,3,3,'#8a5a2e'],[2,10,11,3,'#7ee08a'],[12,7,3,4,'#7ee08a'],[13,4,1,3,'#7ee08a'],[12,3,2,2,'#14101c']],
 star:[[7,1,2,14,'#f0c75e'],[1,7,14,2,'#f0c75e'],[4,4,8,8,'#fef3c7']],
};
function paintMotif(ctx, motif, px, py, size) {
  const u = size / 16;
  for (const [x, y, w, h, col] of MOTIFS[motif] || MOTIFS.star) {
    ctx.fillStyle = col; ctx.fillRect(px + x * u, py + y * u, Math.ceil(w * u), Math.ceil(h * u));
  }
}
export function drawSkillIcon(canvas, skillName) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  paintMotif(ctx, skillIconMotif(skillName), 2, 2, canvas.width - 4);
}

// ---- Card art: rarity scene + pixel motif per card ----
const CARD_KEYWORDS = [['鱼','fish'],['躺','sofa'],['摆烂','sofa'],['猫','cat'],['哈基米','cat'],
 ['遥遥','rocket'],['齿轮','gear'],['锦鲤','koi'],['Aura','orb'],['Gigachad','arm'],
 ['破防','heart'],['纯爱','heart'],['情绪','heart'],['yyds','crown'],['孤勇','sword'],
 ['格局','globe'],['多巴胺','rainbow'],['芭比','chili'],['科目','music'],['挖','pick'],
 ['班味','coffee'],['牛马','coffee'],['电子','phone'],['Skibidi','music'],['Rizz','spark'],
 ['Sigma','shield'],['Ohio','globe'],['NPC','ghost'],['Grass','clover'],['Delulu','moon'],
 ['Brainrot','brain'],['Fanum','plate'],['Gyatt','heart'],['Slay','spark'],['显眼','crown'],
 ['特种兵','boot'],['松弛','clover'],['尊嘟','heart'],['栓Q','speech'],['谢谢','music'],
 ['退退','shield'],['内卷','gear'],['美拉德','coffee'],['绝绝','spark'],['i人','moon'],
 ['e人','spark'],['Mewing','speech'],['Based','shield'],['No Cap','crown'],['Touch','clover']];
const CARD_FALLBACK = ['star','moon','coin','bolt','gem','clover','sword','shield'];
export function cardArtMotif(card) {
  const hit = CARD_KEYWORDS.find(([k]) => card.name.includes(k));
  return hit ? hit[1] : CARD_FALLBACK[card.id % CARD_FALLBACK.length];
}
const CARD_MOTIFS = { ...MOTIFS,
 cat:[[3,3,3,4,'#fda4af'],[10,3,3,4,'#fda4af'],[4,5,8,7,'#fbcfe8'],[5,8,2,2,'#14101c'],[9,8,2,2,'#14101c'],[7,10,2,1,'#be185d'],[2,9,2,1,'#ffffff'],[12,9,2,1,'#ffffff']],
 rocket:[[7,1,3,8,'#e8e2d0'],[7,1,3,2,'#e06a6a'],[5,8,2,4,'#e06a6a'],[10,8,2,4,'#e06a6a'],[7,10,3,4,'#f0c75e'],[8,13,1,2,'#ff8fab'],[8,4,1,2,'#67e8f9']],
 gear:[[6,2,4,12,'#c0c8d8'],[2,6,12,4,'#c0c8d8'],[4,4,8,8,'#9aa6ba'],[6,6,4,4,'#241c3d'],[7,7,2,2,'#f0c75e']],
 koi:[[2,7,9,5,'#f97316'],[11,6,4,3,'#ea580c'],[11,10,4,3,'#ea580c'],[4,8,2,2,'#14101c'],[6,6,3,2,'#fdba74'],[7,9,2,2,'#ffffff'],[3,3,2,2,'#67e8f9'],[12,13,3,1,'#67e8f9']],
 orb:[[5,4,6,8,'#a78bfa'],[4,6,8,4,'#8b5cf6'],[6,5,2,2,'#ffffff'],[3,13,10,1,'#f0c75e'],[2,2,2,2,'#fef3c7'],[12,3,2,2,'#fef3c7']],
 arm:[[4,8,8,5,'#e8c39a'],[9,4,5,6,'#e8c39a'],[11,2,3,3,'#e8c39a'],[3,12,4,3,'#3a5a8a']],
 crown:[[2,6,3,6,'#f0c75e'],[6,4,4,8,'#f0c75e'],[11,6,3,6,'#f0c75e'],[3,12,10,2,'#b8862e'],[7,8,2,2,'#ff3b6b'],[3,4,2,2,'#fef3c7'],[11,4,2,2,'#fef3c7']],
 heart:[[3,4,4,4,'#ff3b6b'],[9,4,4,4,'#ff3b6b'],[3,7,10,3,'#e11d48'],[5,10,6,2,'#be123c'],[7,12,2,2,'#9f1239'],[4,5,2,2,'#fda4af']],
 sword:[[10,1,3,8,'#e8e2d0'],[8,8,6,2,'#f0c75e'],[5,10,3,4,'#8a5a2e'],[4,13,3,2,'#6a4632']],
 globe:[[4,3,8,10,'#67e8f9'],[4,6,8,2,'#2e7d4f'],[7,3,2,10,'#2e7d4f'],[5,4,2,2,'#ffffff']],
 music:[[9,2,5,3,'#f0c75e'],[9,2,2,10,'#e8e2d0'],[13,2,2,9,'#e8e2d0'],[6,11,5,3,'#ff8fab'],[11,10,5,3,'#b8a6ff']],
 pick:[[2,3,12,3,'#c0c8d8'],[7,5,2,10,'#8a5a2e'],[2,6,3,2,'#9aa6ba'],[11,6,3,2,'#9aa6ba']],
 phone:[[5,1,6,14,'#14101c'],[6,3,4,9,'#67e8f9'],[7,13,2,1,'#e8e2d0']],
 spark:[[7,1,2,6,'#fef3c7'],[7,9,2,6,'#f0c75e'],[1,7,6,2,'#fef3c7'],[9,7,6,2,'#f0c75e'],[6,6,4,4,'#ffffff']],
 ghost:[[4,3,8,9,'#e8e2d0'],[5,6,2,2,'#14101c'],[9,6,2,2,'#14101c'],[4,12,2,3,'#e8e2d0'],[7,12,2,3,'#e8e2d0'],[10,12,2,3,'#e8e2d0']],
 clover:[[4,4,4,4,'#2e7d4f'],[8,4,4,4,'#2e7d4f'],[4,8,4,4,'#3d9a5f'],[8,8,4,4,'#3d9a5f'],[7,11,2,4,'#2e7d4f']],
 moon:[[5,2,7,12,'#fef3c7'],[8,2,6,12,'#241c3d'],[3,3,2,2,'#ffffff']],
 brain:[[4,4,8,7,'#fda4af'],[3,6,3,4,'#f9a8d4'],[10,6,3,4,'#f9a8d4'],[7,4,2,8,'#be185d'],[5,6,2,1,'#be185d'],[9,8,2,1,'#be185d']],
 boot:[[5,2,5,8,'#e06a6a'],[5,10,9,3,'#8a3b3b'],[3,13,12,2,'#e8e2d0']],
 coin:[[4,3,8,10,'#f0c75e'],[6,5,4,6,'#fef3c7'],[7,6,2,4,'#b8862e']],
 bolt:[[8,1,5,6,'#facc15'],[5,7,5,2,'#facc15'],[4,9,5,6,'#eab308']],
 gem:[[4,4,8,3,'#67e8f9'],[5,7,6,3,'#0ea5e9'],[7,10,2,4,'#155e75'],[6,5,2,2,'#ffffff']],
};
const RARITY_BG = { N:['#2b2f3a','#171a22'], R:['#123524','#0a1f14'], SR:['#12304a','#0a1626'],
  SSR:['#4a3208','#241603'], UR:['#581c47','#200812'] };
export function drawCardArt(canvas, card) {
  const ctx = canvas.getContext('2d'), W2 = canvas.width, H2 = canvas.height;
  const [top, bottom] = RARITY_BG[card.rarity] || RARITY_BG.N;
  const grad = ctx.createLinearGradient(0, 0, 0, H2);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W2, H2);
  ctx.imageSmoothingEnabled = false;
  let seed = (card.id + 1) * 2654435761 >>> 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = rnd() < .25 ? '#fef3c7' : 'rgba(255,255,255,.55)';
    ctx.fillRect(Math.floor(rnd() * W2 / 3) * 3, Math.floor(rnd() * H2 / 3) * 3, 3, 3);
  }
  if (card.rarity === 'SSR' || card.rarity === 'UR') {
    ctx.save(); ctx.translate(W2 / 2, H2 / 2);
    ctx.fillStyle = card.rarity === 'UR' ? 'rgba(255,59,107,.16)' : 'rgba(240,199,94,.15)';
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillRect(0, -3, W2 * .62, 6); }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.beginPath(); ctx.ellipse(W2 / 2, H2 - 14, W2 * .30, 8, 0, 0, 7); ctx.fill();
  const size = Math.min(W2, H2) * .82;
  const motif = cardArtMotif(card);
  const rects = CARD_MOTIFS[motif] || MOTIFS[motif] || MOTIFS.star;
  const u = size / 16, ox = (W2 - size) / 2, oy = (H2 - size) / 2 - 4;
  for (const [x, y, w, h, col] of rects) {
    ctx.fillStyle = col; ctx.fillRect(ox + x * u, oy + y * u, Math.ceil(w * u), Math.ceil(h * u));
  }
}
export function drawSprite(ctx, kind, px, py, size, flip = false, alpha = 1, flash = false) {
  const img = spriteCanvas(kind);
  ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = false;
  if (flip) { ctx.translate(px + size, py); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, size, size); }
  else ctx.drawImage(img, px, py, size, size);
  if (flash) { ctx.globalCompositeOperation = 'source-atop'; }
  ctx.restore();
}
