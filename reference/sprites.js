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
'................',
'..KK......KK....',
'.KFFK....KFFK...',
'.KwwKKKKKKwwK...',
'..KwwwwwwwwK....',
'.KwwEEwwEEwwK...',
'.KwwEEwwEEwwK.F.',
'..KwFFwwFFwK.K..',
'...KwwKKwwK..K..',
'....KwwwwK...K..',
'...KKwwwwKK..K..',
'....K.K..K.K....',
'...KK....KK.....'],
goblin: [
'.KK..........KK.',
'KNNK.KKKKKK.KNNK',
'KNNNKNNNNNNKNNNK',
'.KKKNNNNNNNNKKK.',
'...KNEENNEENK...',
'...KNEENNEENK...',
'...KFFNNNNFFK...',
'....KNNKKNNK....',
'...KKnnnnnnKK...',
'..KNKnnnnnnKNK..',
'...KKnnnnnnKK...',
'....KnK..KnK....',
'...KKK....KKK...'],
skeleton: [
'....KKKKKKKK....',
'..KKWWWWWWWWKK..',
'.KWWWWWWWWWWWWK.',
'.KWKEEKWWKEEKWK.',
'.KWKEEKWWKEEKWK.',
'.KWWFFWWWWFFWWK.',
'..KWWWKTTKWWWK..',
'...KKWWWWWWKK...',
'.....KWKWK......',
'...KKKWWWWKKK...',
'..KWK.KWWK.KWK..',
'.....KW..WK.....',
'....KKK..KKK....'],
archer: [
'.....KKKKKK.....',
'...KKppppppKK...',
'..KppppppppppK..',
'..KpSSSSSSSSpK.O',
'..KpSEESSEESpKO.',
'..KpFFSSSSFFpK.O',
'...KpSSKKSSpK...',
'....KKppppKK..O.',
'..KKppppppppK...',
'.KpKppppppppKpK.',
'...KKppppppKK...',
'....KbK..KbK....',
'...KKK....KKK...'],
orc: [
'..KK........KK..',
'.KNNK.KKKK.KNNK.',
'..KKKNNNNNNKKK..',
'..KNNNNNNNNNNK..',
'..KNEENNEENK....',
'..KNEENNEENK....',
'..KFFNNNNNNFFK..',
'..KNNWKKKKWNNK..',
'...KKnnnnnnKK...',
'..KKnnnnnnnnKK..',
'.KNKnnnnnnnnKNK.',
'...KKnnnnnnKK...',
'....KnK..KnK....',
'...KKK....KKK...'],
wraith: [
'.....KKKKKK.....',
'...KKPPPPPPKK...',
'..KPPPPPPPPPPK..',
'.KPPPPPPPPPPPPK.',
'.KPPEEPPPPEEPPK.',
'.KPPEEPPPPEEPPK.',
'.KPPFFPPPPFFPPK.',
'.KPPPPPKKPPPPPK.',
'..KPPPPPPPPPPK..',
'..KPPKPPPPKPPK..',
'...KP.KPPK.PK...',
'....K..KK..K....'],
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
'night-snack':['..........KK....','.........KYYK...','....KKKK.KYK....','..KKOOOOOK......','.KOKKKKKKOK..M..','..KSSSSSSK.KMMK.','..KSEESSEESK....','..KSFFSSFFSK....','...KSSSSSK......','.KKOOOOOOOKK....','KOKWWWWWWKOK....','KSKOOOOOOKSK....','..KKbbKKbbK.....','.KbK....KbKK....','KKK......KKK....'],
'slacker':['...KKKKKKK..NN..','..KBBBBBBBK.NNN.','..KBZZZZZBKNNNK.','..KSSSSSSK.KNNK.','..KSEESSEESK.K..','..KSFFSSFFSK....','...KSSKKSSK.....','....KKBBBK......','..KKBBBBBBKK....','.KBKBBBBBBKBK...','..KSKBBBBKSK....','...KKBBBBK......','....KbbKbK......','.....KbKbK......','....KKK.KKK.....'],
'all-nighter':['.K..K.KKK.K..K..','..KKPPPPPPKK....','.KPAAAAAAAAPK...','.KPSSSSSSSSPK...','.KPSEESSEESPK...','.KPAASSSSAAPK...','..KPSSKKSSPK....','...KKPPPPKK.....','..KPKKKKKKPK....','.KSK.KWWK.KSK...','....K.KWWK.K....','...KKPPPPKK.....','....KbbKbbK.....','...KbK...KbK....','..KKK.....KKK...'],
'big-eater':['....KKKKKK......','..KKWWWWWWKK....','.KWWWWWWWWWWK...','..KKSSSSSSKK....','...KSEESSEESK...','...KSFFSSFFSK...','....KSSKKSSK....','..KKYYYYYYKK....','.KYKQQQQQQKYK...','KSKQQQQQQQQKSK..','..KKYYYYYYKK....','...KbbKKbbK.....','..KbK....KbK....','.KKK......KKK...'],
'off-banner':['...KKKKKKKK.CC..','..KXXXXXXXXKCCC.','..KXKKKKKKXK.C..','...KSSSSSSK.....','...KSEESSEESK...','...KSFFSSFFSK...','....KSSKKSSK....','.....KKXXK......','..KKKXXXXXKKK...','.KXKXXXXXXXKXK..','KXXKXXXXXXXKXXK.','.KKKXXXXXXXKKK..','....KbbKbbK.....','...KbK...KbK....','..KKK.....KKK...'],
'stubborn':['.......GG.......','....KKKGGK......','...KMMMMMMK.....','...KMSSSSMK.....','...KSEESSEESK...','...KSFFSSFFSK...','....KSSKKSSK....','..KKKKKKKKKK....','.KGGGGGGGGGGK...','.KGKGGYYGGKGK...','.KGGGGYYGGGGK...','.KGGGGGGGGGGK...','..KKKKKKKKKK....','....KbK.KbK.....','...KKK...KKK....'],
'lying-flat':['................','....KKKKKK..QQ..','..KKCCCCCCK.QQ..','.KCKKKKKKKCK....','..KSSSSSSSSK....','..KSEESSEESK....','..KSFFSSFFSK....','...KSSKKSSK.....','..KKCCCCCCKK....','.KCKWWWWWWKCK...','KSKWWWWWWWWKSK..','.KKCCCCCCCCKK...','..KbbK..KbbK....','.KKK......KKK...'],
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
 rat:[[5,5,'#ffffff'],[10,5,'#ffffff']], goblin:[[5,4,'#ffffff'],[10,4,'#ffffff']],
 skeleton:[[5,3,'#ffffff'],[10,3,'#ffffff']], orc:[[4,4,'#ffffff'],[10,4,'#ffffff']],
 chest:[[7,5,'#ffffff'],[8,5,'#ffffff']],
};
// ---- C candy-pixel job figures (same design as preview sheet) ----
// Ported 1:1 from preview/draw_jobs_candy.py: 96x96 space, same coordinates,
// colours, poses and props, so portrait, slot machine and map sprite match
// the approved preview instead of being a different drawing.
const CANDY_GLOW = { 'night-snack':'#ff8a1a', slacker:'#12c2b2', 'all-nighter':'#8a6bff',
  'big-eater':'#ff4d4d', 'off-banner':'#ff6bb5', stubborn:'#57c93e', 'lying-flat':'#ffa8c8' };
export const JOB_IDS = Object.keys(CANDY_GLOW);
function drawCandyJob(x, id) {
  const OL = '#1a1033', SKIN = '#ffe3c2', BLUSH = '#ff96aa', W = '#ffffff';
  const E = (b, f, o = OL, w = 2) => { x.beginPath();
    x.ellipse((b[0]+b[2])/2, (b[1]+b[3])/2, (b[2]-b[0])/2, (b[3]-b[1])/2, 0, 0, 7);
    x.fillStyle = f; x.fill(); if (o) { x.strokeStyle = o; x.lineWidth = w; x.stroke(); } };
  const R = (b, f, o = OL, w = 2) => { x.beginPath(); x.rect(b[0], b[1], b[2]-b[0], b[3]-b[1]);
    x.fillStyle = f; x.fill(); if (o) { x.strokeStyle = o; x.lineWidth = w; x.stroke(); } };
  const P = (pts, f, o = OL, w = 2) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath();
    x.fillStyle = f; x.fill(); if (o) { x.strokeStyle = o; x.lineWidth = w; x.stroke(); } };
  const L = (pts, f, w = 3) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.strokeStyle = f; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
  const ARC = (b, a0, a1, f, w = 2) => { x.beginPath();
    x.ellipse((b[0]+b[2])/2, (b[1]+b[3])/2, (b[2]-b[0])/2, (b[3]-b[1])/2, 0,
      a0 * Math.PI / 180, a1 * Math.PI / 180);
    x.strokeStyle = f; x.lineWidth = w; x.stroke(); };
  const spark = (sx, sy, c, s = 4) => { L([[sx-s,sy],[sx+s,sy]], c, 2); L([[sx,sy-s],[sx,sy+s]], c, 2);
    x.fillStyle = W; x.fillRect(sx, sy, 1, 1); };
  const face = (eye, expr = 'open', dy = 0) => {
    E([30,26+dy,66,60+dy], SKIN);
    E([33,47+dy,41,51+dy], BLUSH, BLUSH, 1); E([55,47+dy,63,51+dy], BLUSH, BLUSH, 1);
    if (expr === 'sleep') { L([[36,44+dy],[43,46+dy]], OL, 3); L([[53,46+dy],[60,44+dy]], OL, 3);
      E([45,50+dy,51,54+dy], '#c25b6e'); }
    else if (expr === 'wink') { E([36,38+dy,44,49+dy], W); E([37,39+dy,43,48+dy], eye);
      E([39,41+dy,42,44+dy], OL, OL, 1); x.fillStyle = W; x.fillRect(40, 42+dy, 1, 1);
      L([[53,44+dy],[60,43+dy]], OL, 3); ARC([43,46+dy,54,55+dy], 15, 150, '#a83a4a', 2); }
    else if (expr === 'yell') { E([35,37+dy,44,48+dy], W); E([36,38+dy,43,47+dy], eye);
      x.fillStyle = W; x.fillRect(39, 41+dy, 1, 1);
      E([52,37+dy,61,48+dy], W); E([53,38+dy,60,47+dy], eye); x.fillRect(56, 41+dy, 1, 1);
      E([43,49+dy,53,58+dy], '#7a2436'); E([45,54+dy,51,57+dy], '#ff8fa0', '#ff8fa0', 1); }
    else { for (const ex of [35, 52]) { E([ex,37+dy,ex+9,49+dy], W); E([ex+1,38+dy,ex+8,48+dy], eye);
        E([ex+3,41+dy,ex+6,46+dy], OL, OL, 1);
        x.fillStyle = W; x.fillRect(ex+3, 40+dy, 1, 1); x.fillRect(ex+6, 45+dy, 1, 1); }
      ARC([43,46+dy,53,54+dy], 15, 150, '#a83a4a', 2); }
  };
  const hairTop = (col, hi, style = 'bob') => {
    if (style === 'spiky') P([[28,42],[26,24],[34,30],[36,16],[44,26],[50,13],[56,25],[64,16],[64,30],[70,24],[68,44],[60,34],[52,38],[44,34],[36,38]], col);
    else if (style === 'messy') P([[27,58],[24,34],[30,20],[38,26],[42,14],[50,24],[58,14],[62,26],[70,20],[68,40],[72,58],[62,50],[64,36],[56,30],[48,34],[40,30],[32,38],[34,52]], col);
    else { E([26,13,70,40], col); P([[27,30],[69,30],[64,38],[56,31],[48,38],[40,31],[32,38]], col);
      R([24,30,32,58], col); R([64,30,72,58], col); }
    for (const [hx, hy] of [[36,22],[46,19],[57,22]]) L([[hx,hy],[hx+4,hy+3]], hi, 3);
  };
  const body = (outfit, accent, legs = 'stand') => {
    P([[36,58],[60,58],[64,78],[32,78]], outfit); L([[48,60],[48,76]], accent, 3);
    if (legs === 'sit') { E([30,76,47,86], accent); E([50,76,67,86], accent);
      E([28,83,42,90], W); E([55,83,69,90], W); }
    else if (legs === 'wide') { L([[40,77],[33,88]], SKIN, 7); L([[56,77],[63,88]], SKIN, 7);
      E([25,86,39,92], accent); E([57,86,71,92], accent); }
    else { L([[42,77],[41,88]], SKIN, 7); L([[54,77],[55,88]], SKIN, 7);
      E([34,86,47,92], accent); E([50,86,63,92], accent); }
  };
  const J = {
    'night-snack': () => {
      for (const [fx,fy,r,c] of [[8,30,9,'#ff7a1a'],[14,22,7,'#ffb020'],[6,40,7,'#ff5a2a'],[18,32,5,'#ffd23e']])
        E([fx-r,fy-r,fx+r,fy+r], c, c, 1);
      L([[4,18],[38,66]], '#8a5a2b', 3);
      [[12,30],[19,40],[26,50]].forEach(([fx,fy], i) => { E([fx-7,fy-6,fx+7,fy+6], '#a84e22');
        L([[fx-4,fy-3],[fx+3,fy+2]], '#ffd9a0', 2);
        if (i < 2) R([fx+3,fy+4,fx+9,fy+9], '#57c93e'); });
      body('#fff3d6', '#e83a3a', 'wide'); R([40,62,56,76], '#ffe9b8'); spark(48, 68, '#ff8a1a', 3);
      L([[37,63],[27,52]], SKIN, 7); L([[59,63],[66,72]], SKIN, 7);
      E([18,6,40,28], '#ff8a1a'); E([56,6,78,28], '#ff8a1a');
      E([24,10,32,17], '#ffb84d', '#ffb84d', 1); E([62,10,70,17], '#ffb84d', '#ffb84d', 1);
      face('#e86a00'); hairTop('#ff8a1a', '#ffc46b'); R([28,24,68,29], '#e83a3a'); spark(48, 20, '#ff4d6d', 4);
    },
    slacker: () => {
      L([[62,44],[86,8]], '#8a5a2b', 3); L([[86,8],[86,30]], W, 1); E([83,28,89,36], '#ff4d4d');
      E([58,42,92,74], '#3fa9e0'); P([[88,48],[96,40],[96,72],[88,66]], '#ff9a2a');
      for (const fx of [68,76,84]) ARC([fx,48,fx+10,68], 270, 90, '#bfeaff', 2);
      E([63,50,71,58], W); E([65,52,69,56], OL, OL, 1);
      body('#12b5a5', '#0a7a72', 'sit');
      E([42,66,54,73], W, W, 1); P([[54,66],[59,63],[59,76],[54,73]], W);
      L([[37,64],[28,76]], SKIN, 7);
      face('#0a8a7a', 'wink'); hairTop('#12c2b2', '#7ff0e0', 'messy');
      ARC([24,14,72,52], 180, 360, OL, 5);
      R([22,34,31,50], '#0a5a6e'); R([65,34,74,50], '#0a5a6e'); E([24,39,29,45], '#2ee6d6', '#2ee6d6', 1);
    },
    'all-nighter': () => {
      body('#3b2a6e', '#8a6bff', 'sit'); face('#7a4dff', 'sleep'); hairTop('#5b3bb8', '#a98aff', 'messy');
      ARC([30,20,42,32], 90, 270, '#ffd23e', 4); spark(40, 34, '#ffd23e', 3);
      R([34,60,66,86], W); E([34,56,66,66], '#6b3bb8'); ARC([62,64,76,82], 270, 90, OL, 4);
      ARC([43,68,55,80], 90, 270, '#9a6bff', 4); spark(56, 72, '#c9a8ff', 3);
      L([[38,54],[41,48],[38,43]], '#dcdcff', 2); L([[60,54],[63,48],[60,43]], '#dcdcff', 2);
      E([30,66,40,74], SKIN); E([60,66,70,74], SKIN);
      for (const [zx,zy] of [[78,18],[86,28],[80,38]]) {
        L([[zx,zy],[zx+6,zy]], '#8a9aff', 2); L([[zx+6,zy],[zx,zy+5]], '#8a9aff', 2);
        L([[zx,zy+5],[zx+6,zy+5]], '#8a9aff', 2); }
    },
    'big-eater': () => {
      body('#e83a3a', '#ffd23e', 'wide');
      P([[38,58],[48,58],[44,76],[34,74]], W); P([[58,58],[48,58],[52,76],[62,74]], W);
      L([[37,63],[26,72]], SKIN, 8); E([20,70,30,80], SKIN);
      face('#8a4a12', 'yell'); hairTop('#23202e', '#5a5470', 'spiky');
      R([28,28,68,35], '#e83a3a'); P([[68,28],[80,24],[76,34],[68,35]], W);
      E([56,50,94,66], W);
      for (const [rx,ry] of [[64,54],[74,52],[84,54],[69,58],[80,58]]) E([rx,ry,rx+6,ry+4], '#fff6e0', '#d9c9a8', 1);
      E([72,48,86,58], W); E([76,50,82,56], '#ff9a1a', '#ff9a1a', 1);
      P([[56,62],[94,62],[86,80],[64,80]], '#2a6ee0');
      for (const ry of [67,72]) L([[60,ry],[90,ry]], W, 2);
      L([[84,50],[94,36]], '#8a5a2b', 3); L([[88,52],[96,40]], '#8a5a2b', 3); E([58,70,68,78], SKIN);
    },
    'off-banner': () => {
      P([[36,56],[60,56],[76,90],[62,84],[48,92],[34,84],[20,90]], '#ff4d9a');
      body('#2a2038', '#ff8ac2', 'wide'); L([[37,63],[28,54]], SKIN, 7);
      face('#ff2a8a', 'wink'); hairTop('#ff6bb5', '#ffc2dd');
      for (const cx of [24,66]) for (const cy of [52,62,72]) E([cx,cy,cx+12,cy+12], '#ff6bb5');
      P([[30,22],[58,12],[64,28],[36,36]], '#23202e'); E([24,28,70,40], '#23202e');
      spark(44, 22, '#ffd23e', 4); R([34,28,62,33], '#ff4d9a');
      [[66,44,-18],[74,40,0],[82,44,18]].forEach(([cx,cy,ang], i) => {
        x.save(); x.translate(cx + 8, cy + 12); x.rotate(ang * Math.PI / 180);
        R([-7,-11,7,11], W); const col = ['#7a4dff','#ff4d9a','#2a9ae0'][i];
        R([-5,-9,5,9], col, col, 1); spark(0, 0, '#ffd23e', 4); x.restore(); });
      E([62,64,72,72], SKIN);
    },
    stubborn: () => {
      P([[58,56],[72,62],[78,90],[58,84]], '#1a9a4a');
      body('#c8d2e0', '#1a9a4a');
      P([[8,52],[34,46],[34,74],[21,88],[8,74]], '#e8eef6');
      P([[13,56],[29,52],[29,72],[21,82],[13,72]], '#ffd23e');
      L([[21,54],[21,80]], '#8a97a8', 4); E([17,52,25,62], '#57c93e');
      face('#1a9a4a', 'yell');
      x.beginPath(); x.ellipse(48, 30, 24, 22, 0, Math.PI, 0); x.closePath();
      x.fillStyle = '#c8d2e0'; x.fill(); x.strokeStyle = OL; x.lineWidth = 2; x.stroke();
      R([28,28,68,34], '#aab6c8'); R([24,34,34,56], '#aab6c8'); R([62,34,72,56], '#aab6c8');
      for (let hx = 30; hx < 68; hx += 8) L([[hx,16],[hx,30]], '#8a97a8', 2);
      P([[48,14],[30,2],[18,8],[28,16],[20,22],[38,20],[48,24]], '#1ac95e');
      P([[58,50],[84,40],[84,66],[58,58]], '#ffb020'); E([80,38,90,68], '#ffd23e');
      E([83,46,88,60], '#b86a00', '#b86a00', 1);
      for (const [mx,my] of [[92,42],[94,53],[92,64]]) L([[90,my],[mx,my-3]], '#ffd23e', 3);
      E([58,60,68,68], SKIN);
    },
    'lying-flat': () => {
      P([[40,62],[78,58],[94,86],[50,92],[34,80]], '#7a9aff');
      for (const [sx,sy] of [[58,72],[74,66],[84,80],[64,84]]) spark(sx, sy, W, 3);
      ARC([70,74,80,84], 90, 270, '#ffd23e', 3);
      E([4,62,44,92], '#fffaf0');
      P([[8,66],[12,52],[22,62]], '#fffaf0'); P([[28,62],[38,52],[40,66]], '#fffaf0');
      P([[12,62],[14,56],[19,61]], '#ffb8cc'); P([[32,61],[37,56],[37,63]], '#ffb8cc');
      L([[14,76],[20,78]], OL, 2); L([[28,78],[34,76]], OL, 2);
      E([21,79,27,83], '#ff8aa8', '#ff8aa8', 1);
      E([10,80,16,84], BLUSH, BLUSH, 1); E([32,80,38,84], BLUSH, BLUSH, 1);
      P([[38,56],[62,56],[66,80],[36,80]], '#ffb8d9');
      L([[42,66],[30,76]], '#ffb8d9', 9); E([26,74,34,82], SKIN);
      face('#ff6b9a', 'sleep'); hairTop('#ffa8c8', '#ffd6e8');
      P([[28,28],[44,8],[72,10],[88,26],[74,30],[58,20],[40,34]], '#ff8ac2');
      for (const [sx,sy] of [[48,16],[62,14],[74,22]]) E([sx-1,sy-1,sx+2,sy+2], W, W, 1);
      E([84,24,94,34], W); R([27,26,69,33], W);
      for (const [zx,zy] of [[82,10],[89,20]]) {
        L([[zx,zy],[zx+6,zy]], '#8a9aff', 2); L([[zx+6,zy],[zx,zy+5]], '#8a9aff', 2);
        L([[zx,zy+5],[zx+6,zy+5]], '#8a9aff', 2); }
    },
  };
  if (!J[id]) return false;
  x.save(); x.lineJoin = 'round'; J[id](); x.restore(); return true;
}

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
  if (CANDY_GLOW[kind]) { drawCandyJob(c.getContext('2d'), kind); cache.set(kind, c); return c; }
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
  const motif = skillIconMotif(skillName), size = canvas.width - 8;
  // dark silhouette offset = chunky pixel outline; then motif; then sparkle
  ctx.save(); ctx.globalAlpha = .55; ctx.filter = 'brightness(0)';
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = canvas.width;
  paintMotif(tmp.getContext('2d'), motif, 4, 4, size);
  ctx.drawImage(tmp, 1.6, 2.2); ctx.restore();
  paintMotif(ctx, motif, 4, 4, size);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillRect(canvas.width - 11, 5, 2, 6); ctx.fillRect(canvas.width - 13, 7, 6, 2);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(5, 5, 10, 2);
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
const flashCache = new Map();
function flashCanvas(kind) {
  if (flashCache.has(kind)) return flashCache.get(kind);
  const src = spriteCanvas(kind), c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
  flashCache.set(kind, c); return c;
}
export function drawSprite(ctx, kind, px, py, size, flip = false, alpha = 1, flash = false) {
  const img = flash ? flashCanvas(kind) : spriteCanvas(kind);
  ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = false;
  if (flip) { ctx.translate(px + size, py); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, size, size); }
  else ctx.drawImage(img, px, py, size, size);
  ctx.restore();
}
// Big detailed portrait for the job-draw / confirm screens.
export function drawJobPortrait(canvas, jobId) {
  // Same presentation as the approved C candy-pixel preview sheet:
  // deep-blue grid, job-colour glow, platform, sprite scaled nearest.
  const ctx = canvas.getContext('2d'), W2 = canvas.width, H2 = canvas.height;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0a0e26'; ctx.fillRect(0, 0, W2, H2);
  ctx.strokeStyle = '#161e42'; ctx.lineWidth = 1;
  for (let gx = 0; gx <= W2; gx += 16) { ctx.beginPath(); ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, H2); ctx.stroke(); }
  for (let gy = 0; gy <= H2; gy += 16) { ctx.beginPath(); ctx.moveTo(0, gy + .5); ctx.lineTo(W2, gy + .5); ctx.stroke(); }
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const starCols = ['#78b4ff', '#ffd278', '#ffa0d2', '#a0ffdc'];
  for (let i = 0; i < 90; i++) { ctx.fillStyle = starCols[i % 4];
    const sx = Math.floor(rnd() * W2), sy = Math.floor(rnd() * H2);
    ctx.fillRect(sx, sy, 2, 2);
    if (i % 6 === 0) { ctx.fillRect(sx - 4, sy, 10, 1); ctx.fillRect(sx, sy - 4, 1, 10); } }
  const glow = CANDY_GLOW[jobId] || '#f0c75e';
  for (const [r, a] of [[.46, .10], [.38, .14], [.30, .18]]) {
    ctx.globalAlpha = a; ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(W2 / 2, H2 * .46, W2 * r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#1e2a5c'; ctx.strokeStyle = '#5a78dc'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(W2 / 2, H2 * .90, W2 * .36, H2 * .055, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a3a78';
  ctx.beginPath(); ctx.ellipse(W2 / 2, H2 * .895, W2 * .28, H2 * .038, 0, 0, 7); ctx.fill();
  const size = Math.min(W2, H2);
  ctx.drawImage(spriteCanvas(jobId), (W2 - size) / 2, (H2 - size) / 2 - H2 * .02, size, size);
}
// Pixel motif as a standalone canvas (projectiles, impact icons).
const motifCache = new Map();
export function motifCanvas(motif) {
  if (motifCache.has(motif)) return motifCache.get(motif);
  const c = document.createElement('canvas'); c.width = 48; c.height = 48;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  paintMotif(ctx, motif, 3, 3, 42);
  motifCache.set(motif, c); return c;
}
