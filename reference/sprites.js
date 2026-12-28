// Procedural pixel sprites — zero external assets (MIT, self-drawn).
// Each sprite is a 16x16 character matrix; palette maps chars to colours.
const PAL = {
  '.': null, K: '#14101c', S: '#e8c39a', H: '#5a4632', G: '#7ee08a', g: '#2e7d4f',
  R: '#e06a6a', r: '#8a3b3b', W: '#e8e2d0', w: '#9a9078', O: '#e6a15c', o: '#8a5a2e',
  P: '#b8a6ff', p: '#5a4a8a', Y: '#f0c75e', y: '#b8862e', B: '#3a5a8a', b: '#22344f',
  E: '#14101c', M: '#c0c8d8', m: '#6a7288', N: '#6a8a4a', n: '#3d5a2a', X: '#ff3b6b',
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
const cache = new Map();
export function spriteCanvas(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const rows = SPRITES[kind] || SPRITES.rat;
  const c = document.createElement('canvas'); c.width = 16; c.height = 16;
  const x = c.getContext('2d');
  rows.forEach((row, j) => { [...row.padEnd(16, '.')].forEach((ch, i) => {
    const col = PAL[ch]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } }); });
  cache.set(kind, c); return c;
}
export function drawSprite(ctx, kind, px, py, size, flip = false, alpha = 1, flash = false) {
  const img = spriteCanvas(kind);
  ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = false;
  if (flip) { ctx.translate(px + size, py); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, size, size); }
  else ctx.drawImage(img, px, py, size, size);
  if (flash) { ctx.globalCompositeOperation = 'source-atop'; }
  ctx.restore();
}
