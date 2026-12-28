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
// ---- Detailed job figures: distinct pose, outfit, prop and expression ----
// Drawn in a 48-unit space. Each job has its own silhouette so the seven
// never read as one body with swapped colours.
const JOB_ART = {
 'night-snack':{skin:'#f2c79b',hair:'#3b2a1e',top:'#e8833a',top2:'#c25e1e',legs:'#33415c',hat:'cap-back',prop:'skewer',pose:'crouch',mouth:'grin'},
 'slacker':{skin:'#eec39a',hair:'#241c2e',top:'#2f6db3',top2:'#1d4a7d',legs:'#2b2f3a',hat:'headphones',prop:'fish',pose:'lean',mouth:'smirk'},
 'all-nighter':{skin:'#e8d3b8',hair:'#4a3578',top:'#5a4a8a',top2:'#3d2f63',legs:'#2e2a3d',hat:'messy',prop:'mug',pose:'hunch',mouth:'yawn'},
 'big-eater':{skin:'#f2c79b',hair:'#2e2118',top:'#d9a441',top2:'#b07f24',legs:'#5a3d1e',hat:'chef',prop:'bowl',pose:'horse',mouth:'grin'},
 'off-banner':{skin:'#eec39a',hair:'#1c1626',top:'#8e1f4d',top2:'#5e1233',legs:'#241c3d',hat:'tophat',prop:'cards',pose:'stand',mouth:'smirk'},
 'stubborn':{skin:'#e8c39a',hair:'#4a3a26',top:'#3f7a4e',top2:'#2a5736',legs:'#33415c',hat:'helmet',prop:'shield',pose:'shield',mouth:'shout'},
 'lying-flat':{skin:'#f2cdb0',hair:'#5a4632',top:'#7fb3d9',top2:'#5588ad',legs:'#a8c8e0',hat:'sleepcap',prop:'pillow',pose:'sit',mouth:'sleepy'},
};
export const JOB_IDS = Object.keys(JOB_ART);
function drawJobFigure(x, size, id) {
  const a = JOB_ART[id]; if (!a) return false;
  const u = size / 48; x.save(); x.scale(u, u); x.lineJoin = 'round'; x.lineCap = 'round';
  const OUT = '#14101c';
  const ell = (cx,cy,rx,ry,fill,stroke=true) => { x.beginPath(); x.ellipse(cx,cy,rx,ry,0,0,7);
    x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = OUT; x.lineWidth = 1; x.stroke(); } };
  const rr = (px,py,w,h,r,fill,stroke=true) => { x.beginPath(); x.roundRect(px,py,w,h,r);
    x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = OUT; x.lineWidth = 1; x.stroke(); } };
  const limb = (x0,y0,x1,y1,w,col) => { x.strokeStyle = OUT; x.lineWidth = w + 1.6;
    x.beginPath(); x.moveTo(x0,y0); x.lineTo(x1,y1); x.stroke();
    x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(x0,y0); x.lineTo(x1,y1); x.stroke(); };
  const tri = (pts,fill) => { x.beginPath(); x.moveTo(pts[0][0],pts[0][1]);
    for (let i=1;i<pts.length;i++) x.lineTo(pts[i][0],pts[i][1]); x.closePath();
    x.fillStyle = fill; x.fill(); x.strokeStyle = OUT; x.lineWidth = 1; x.stroke(); };

  ell(24, 45.5, 13, 2.4, 'rgba(0,0,0,.35)', false); // ground shadow
  const sit = a.pose === 'sit', crouch = a.pose === 'crouch', hunch = a.pose === 'hunch';
  const hipY = sit ? 38 : crouch ? 36 : 34;
  const shoulderY = sit ? 27 : crouch ? 26 : hunch ? 24 : 23;
  const headY = sit ? 18 : crouch ? 16.5 : hunch ? 14.5 : 13.5;
  const lean = a.pose === 'lean' ? -2.5 : hunch ? 2 : 0;

  if (id === 'off-banner') tri([[15,22],[9,44],[19,44],[18,24]], '#3d0f26'); // cape
  if (sit) { rr(9, 34, 30, 9, 4, '#8b7fd4'); rr(9, 34, 30, 3.4, 2, '#b8a6ff'); } // sofa cushion

  // legs / feet per pose
  if (sit) { limb(19,39,11,43,4.6,a.legs); limb(29,39,37,43,4.6,a.legs);
    ell(9.5,43.6,3,1.8,'#fff'); ell(38.5,43.6,3,1.8,'#fff'); }
  else if (a.pose === 'horse') { limb(20,hipY,13,43,5,a.legs); limb(28,hipY,35,43,5,a.legs);
    ell(11.5,44,3.4,1.9,'#2e2118'); ell(36.5,44,3.4,1.9,'#2e2118'); }
  else if (crouch) { limb(20,hipY,14,40,5,a.legs); limb(14,40,16,44,4.4,a.legs);
    limb(28,hipY,34,40,5,a.legs); limb(34,40,32,44,4.4,a.legs);
    ell(16,44.6,3.2,1.8,'#fff'); ell(32,44.6,3.2,1.8,'#fff'); }
  else if (a.pose === 'lean') { limb(21,hipY,19,44,4.8,a.legs); limb(27,hipY,33,40,4.8,a.legs);
    limb(33,40,31,44,4.2,a.legs); ell(18,44.6,3.2,1.8,'#fff'); ell(31,44.6,3.2,1.8,'#f0c75e'); }
  else { limb(20,hipY,17,44,5,a.legs); limb(28,hipY,31,44,5,a.legs);
    ell(16,44.6,3.4,1.9,'#2e2118'); ell(32,44.6,3.4,1.9,'#2e2118'); }

  // torso with shading + clothing detail
  rr(16 + lean, shoulderY, 16, hipY - shoulderY + 3, 4, a.top);
  rr(16 + lean, shoulderY, 5.5, hipY - shoulderY + 3, 3, 'rgba(255,255,255,.20)', false);
  rr(27 + lean, shoulderY + 2, 5, hipY - shoulderY + 1, 3, 'rgba(0,0,0,.22)', false);
  if (id === 'night-snack') { rr(18.5, shoulderY + 3, 11, 10, 2, '#fff7e6'); // apron
    x.fillStyle = '#e8833a'; x.fillRect(22, shoulderY + 6, 4, 3); }
  if (id === 'slacker') { x.strokeStyle = '#e0f2fe'; x.lineWidth = 1.1; // hoodie strings + pocket
    x.beginPath(); x.moveTo(22,shoulderY+3); x.lineTo(21.4,shoulderY+8); x.moveTo(26,shoulderY+3); x.lineTo(26.6,shoulderY+8); x.stroke();
    rr(19, hipY - 3, 10, 4.4, 2, a.top2); }
  if (id === 'all-nighter') { x.fillStyle = '#f0c75e'; x.beginPath(); // moon print
    x.arc(24, shoulderY + 6, 3.2, 0, 7); x.fill(); x.fillStyle = a.top;
    x.beginPath(); x.arc(25.6, shoulderY + 5, 2.8, 0, 7); x.fill(); }
  if (id === 'big-eater') { rr(17, hipY - 1, 14, 3, 1.5, '#8a3b3b'); // belt
    ell(24, hipY + .5, 2, 1.6, '#f0c75e'); }
  if (id === 'off-banner') { tri([[21,shoulderY+1],[27,shoulderY+1],[24,shoulderY+7]], '#fff7e6'); // shirt V
    ell(24, shoulderY + 3.4, 1.5, 1.5, '#f0c75e'); }
  if (id === 'stubborn') { rr(17, shoulderY + 2, 14, 3, 1.5, '#c0c8d8'); // armour trim
    ell(24, shoulderY + 6, 2.2, 2.2, '#f0c75e'); }
  if (id === 'lying-flat') { x.fillStyle = '#fff'; // pyjama stars
    for (const [sx,sy] of [[20,30],[27,28],[23,34]]) { x.fillRect(sx,sy,2,2); } }

  // arms + props per pose
  const shL = [17 + lean, shoulderY + 3], shR = [31 + lean, shoulderY + 3];
  if (id === 'night-snack') { limb(...shL, 11, 33, 4.4, a.top); ell(10.6,33.6,2.2,2.2,a.skin);
    limb(...shR, 38, 18, 4.4, a.top); ell(38.6,17.4,2.3,2.3,a.skin);
    limb(38.6,17.4,44,7,1.4,'#c9a86a'); // skewer raised
    for (let i=0;i<3;i++) ell(42.6-i*1.7, 9.6+i*2.6, 2.5, 2.1, ['#e06a6a','#e6a15c','#8a3b3b'][i]);
    x.fillStyle = '#ffb347'; x.beginPath(); x.arc(44.6,5.6,2.1,0,7); x.fill();
    x.fillStyle = '#ff5c4d'; x.beginPath(); x.arc(44.6,5.2,1.1,0,7); x.fill(); }
  else if (id === 'slacker') { limb(...shL, 12, 30, 4.4, a.top); ell(11.6,30.6,2.2,2.2,a.skin);
    limb(...shR, 37, 27, 4.4, a.top); ell(37.6,27.4,2.3,2.3,a.skin);
    ell(40,24,5.4,3.2,'#67e8f9'); tri([[44.6,24],[47,20.6],[47,27.4]],'#0ea5e9'); // fish over shoulder
    ell(37.4,23.2,1,1,'#14101c',false); }
  else if (id === 'all-nighter') { limb(...shL, 19, 32, 4.4, a.top); limb(...shR, 29, 32, 4.4, a.top);
    rr(19.5, 28.5, 9, 7, 2, '#e8e2d0'); rr(20.5, 29.5, 7, 2, 1, '#6a4632'); // mug, both hands
    ell(19.6,32,2.1,2.1,a.skin); ell(28.4,32,2.1,2.1,a.skin);
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 1.1;
    x.beginPath(); x.moveTo(22,26.5); x.quadraticCurveTo(20.6,24,22,21.6);
    x.moveTo(26,26.5); x.quadraticCurveTo(27.4,24,26,21.6); x.stroke();
    ell(39,15,4.4,5,'#5a4a8a'); ell(37.4,13.6,1.7,1.7,'#fef3c7'); ell(40.6,13.6,1.7,1.7,'#fef3c7'); // owl
    ell(37.4,13.6,.7,.7,'#14101c',false); ell(40.6,13.6,.7,.7,'#14101c',false);
    tri([[38,16],[40,16],[39,17.6]],'#f0c75e'); }
  else if (id === 'big-eater') { limb(...shL, 13, 29, 4.8, a.top); limb(...shR, 35, 29, 4.8, a.top);
    ell(12.6,29.6,2.3,2.3,a.skin); ell(35.4,29.6,2.3,2.3,a.skin);
    ell(24,29.5,11.5,4.6,'#3a5a8a'); ell(24,27.6,10.6,3.6,'#fff'); // huge rice bowl
    ell(20,26.4,3.4,2,'#fff'); ell(27,26,3.8,2.2,'#fff');
    limb(33,26,40,18,1.3,'#8a5a2e'); limb(34.6,27,42,20,1.3,'#8a5a2e'); } // chopsticks
  else if (id === 'off-banner') { limb(...shL, 13, 34, 4.4, a.top); ell(12.6,34.6,2.2,2.2,a.skin);
    limb(...shR, 38, 16, 4.4, a.top); ell(38.6,15.4,2.3,2.3,a.skin);
    for (let i=-1;i<=1;i++) { x.save(); x.translate(40,11); x.rotate(i*.42); // card fan
      rr(-3,-7,6,9,1.2, i===0?'#ff3b6b':'#fff7e6'); x.fillStyle='#f0c75e'; x.fillRect(-1,-4.4,2,2); x.restore(); } }
  else if (id === 'stubborn') { limb(...shR, 38, 24, 4.6, a.top); ell(38.6,23.4,2.5,2.5,a.skin); // fist up
    limb(...shL, 14, 30, 4.6, a.top);
    x.beginPath(); x.moveTo(5,20); x.lineTo(19,20); x.lineTo(19,33); x.quadraticCurveTo(19,40,12,43);
    x.quadraticCurveTo(5,40,5,33); x.closePath(); x.fillStyle = '#3f7a4e'; x.fill();
    x.strokeStyle = OUT; x.lineWidth = 1.2; x.stroke();
    x.beginPath(); x.moveTo(7.4,22.4); x.lineTo(16.6,22.4); x.lineTo(16.6,32.4);
    x.quadraticCurveTo(16.6,37.6,12,40); x.quadraticCurveTo(7.4,37.6,7.4,32.4); x.closePath();
    x.fillStyle = '#2a5736'; x.fill();
    ell(12,29,2.6,2.6,'#f0c75e'); x.fillStyle = '#f0c75e'; x.fillRect(11,23,2,11); }
  else if (id === 'lying-flat') { limb(...shL, 13, 34, 4.4, a.top); limb(...shR, 35, 34, 4.4, a.top);
    rr(15, 28, 18, 10, 4.6, '#e0f2fe'); rr(15, 28, 18, 3.4, 2, '#fff'); //抱枕
    ell(24,33,3,2.4,'#fda4af',false); ell(13.4,34.6,2.2,2.2,a.skin); ell(34.6,34.6,2.2,2.2,a.skin); }

  // head + face
  const hx = 24 + lean;
  ell(hx, headY, 8.6, 7.8, a.skin);
  ell(hx - 5.6, headY + 3.4, 2.3, 1.5, '#fda4af', false); // blush
  ell(hx + 5.6, headY + 3.4, 2.3, 1.5, '#fda4af', false);
  const sleepy = a.mouth === 'sleepy' || a.mouth === 'yawn';
  for (const ex of [hx - 3.2, hx + 3.2]) {
    if (sleepy) { x.strokeStyle = OUT; x.lineWidth = 1.2; x.beginPath();
      x.arc(ex, headY + .4, 1.9, .25, Math.PI - .25); x.stroke(); }
    else { ell(ex, headY + .4, 1.55, 2, '#14101c', false); ell(ex - .5, headY - .4, .55, .55, '#fff', false); }
  }
  x.strokeStyle = OUT; x.lineWidth = 1.1; // brows
  x.beginPath();
  if (id === 'stubborn') { x.moveTo(hx-5,headY-3.4); x.lineTo(hx-1.4,headY-2.2);
    x.moveTo(hx+5,headY-3.4); x.lineTo(hx+1.4,headY-2.2); }
  else { x.moveTo(hx-5,headY-3); x.quadraticCurveTo(hx-3.2,headY-3.9,hx-1.4,headY-3);
    x.moveTo(hx+1.4,headY-3); x.quadraticCurveTo(hx+3.2,headY-3.9,hx+5,headY-3); }
  x.stroke();
  if (id === 'all-nighter') { ell(hx-3.2,headY+3.1,2.3,1.1,'rgba(90,74,138,.55)',false); // dark circles
    ell(hx+3.2,headY+3.1,2.3,1.1,'rgba(90,74,138,.55)',false); }
  x.strokeStyle = OUT; x.lineWidth = 1.2; x.beginPath(); // mouth
  if (a.mouth === 'grin') { x.arc(hx, headY + 3.4, 2.7, .15, Math.PI - .15); x.stroke();
    x.fillStyle = '#fff'; x.fillRect(hx - 2.2, headY + 3.9, 4.4, 1.3); }
  else if (a.mouth === 'smirk') { x.moveTo(hx - 2.2, headY + 4.6);
    x.quadraticCurveTo(hx + 1, headY + 5.8, hx + 3, headY + 3.8); x.stroke(); }
  else if (a.mouth === 'shout') { ell(hx, headY + 4.6, 2.1, 2.5, '#7f1d1d'); ell(hx, headY + 5.8, 1.3, 1, '#fda4af', false); }
  else if (a.mouth === 'yawn') { ell(hx, headY + 4.8, 2.3, 2.7, '#7f1d1d'); }
  else { x.arc(hx, headY + 3.8, 1.7, .2, Math.PI - .2); x.stroke(); }

  // hair / hats
  if (a.hat === 'cap-back') { x.beginPath(); x.arc(hx, headY - 2.6, 8.4, Math.PI, 0);
    x.closePath(); x.fillStyle = '#e11d48'; x.fill(); x.strokeStyle = OUT; x.lineWidth = 1; x.stroke();
    rr(hx - 14.5, headY - 4.6, 7, 2.6, 1.3, '#be123c'); ell(hx, headY - 10.6, 1.7, 1.4, '#f0c75e'); }
  else if (a.hat === 'headphones') { x.beginPath(); x.arc(hx, headY - 1, 9.6, Math.PI * 1.02, Math.PI * 1.98);
    x.strokeStyle = '#14101c'; x.lineWidth = 2.4; x.stroke();
    rr(hx - 11.4, headY - 3.4, 4.4, 8, 2, '#0ea5e9'); rr(hx + 7, headY - 3.4, 4.4, 8, 2, '#0ea5e9');
    x.beginPath(); x.arc(hx, headY - 4.6, 8.2, Math.PI, 0); x.closePath();
    x.fillStyle = a.hair; x.fill(); }
  else if (a.hat === 'messy') { for (let i = 0; i < 7; i++) { const ang = Math.PI + i * .5;
      tri([[hx + Math.cos(ang) * 7.6, headY - 3 + Math.sin(ang) * 4],
           [hx + Math.cos(ang + .24) * 11.6, headY - 6.4 + Math.sin(ang) * 6],
           [hx + Math.cos(ang + .48) * 7.6, headY - 3 + Math.sin(ang + .48) * 4]], a.hair); } }
  else if (a.hat === 'chef') { ell(hx - 4.6, headY - 8.6, 4.6, 4.2, '#fff'); ell(hx + 4.6, headY - 8.6, 4.6, 4.2, '#fff');
    ell(hx, headY - 10.6, 5.2, 4.6, '#fff'); rr(hx - 8.4, headY - 7.6, 16.8, 4, 1.6, '#e8e2d0'); }
  else if (a.hat === 'tophat') { rr(hx - 6.4, headY - 15.4, 12.8, 10.4, 1.6, '#241c3d');
    rr(hx - 6.4, headY - 8.6, 12.8, 3, 1, '#ff3b6b'); ell(hx, headY - 5.4, 10.6, 2.4, '#241c3d'); }
  else if (a.hat === 'helmet') { x.beginPath(); x.arc(hx, headY - 2.2, 9.2, Math.PI, 0);
    x.closePath(); x.fillStyle = '#c0c8d8'; x.fill(); x.strokeStyle = OUT; x.lineWidth = 1; x.stroke();
    rr(hx - 9.2, headY - 3.4, 18.4, 2.6, 1.2, '#9aa6ba');
    for (let i = 0; i < 4; i++) ell(hx - 1 + i * .8, headY - 11.6 + Math.abs(i - 1.5), 2.2, 3.4, '#7ee08a'); }
  else if (a.hat === 'sleepcap') { tri([[hx - 8.4, headY - 4], [hx + 6, headY - 6], [hx + 13.4, headY + 3]], '#7fb3d9');
    rr(hx - 8.8, headY - 7.4, 17.6, 3.2, 1.6, '#e0f2fe'); ell(hx + 13.8, headY + 3.8, 2.6, 2.6, '#fff'); }
  x.restore(); return true;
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
  if (JOB_ART[kind]) { drawJobFigure(c.getContext('2d'), 96, kind); cache.set(kind, c); return c; }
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
  const ctx = canvas.getContext('2d'), W2 = canvas.width, H2 = canvas.height;
  ctx.clearRect(0, 0, W2, H2); ctx.imageSmoothingEnabled = false;
  let seed = 987654321; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 52; i++) { ctx.fillStyle = i % 5 ? 'rgba(255,255,255,.55)' : '#fef3c7';
    ctx.fillRect(Math.floor(rnd() * W2 / 3) * 3, Math.floor(rnd() * H2 * .72 / 3) * 3, 3, 3); }
  ctx.fillStyle = 'rgba(240,199,94,.20)';
  ctx.beginPath(); ctx.arc(W2 / 2, H2 * .46, W2 * .36, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(240,199,94,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(W2 / 2, H2 * .46, W2 * .36, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(W2 / 2, H2 * .93, W2 * .32, H2 * .045, 0, 0, 7); ctx.fill();
  const size = Math.min(W2, H2) * .94;
  drawJobFigure(ctx, size, jobId);
  // sparkles around the prop side
  ctx.fillStyle = '#fef3c7';
  for (const [sx, sy] of [[.82,.16],[.9,.3],[.14,.22]]) {
    const cx = W2 * sx, cy = H2 * sy;
    ctx.fillRect(cx - 1, cy - 6, 2, 12); ctx.fillRect(cx - 6, cy - 1, 12, 2); }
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
