// Deep Vault — deterministic roguelike core. No DOM, no dependencies.
// Shared by the browser build (main.js) and the Node test suite (tests/test.mjs).

export const W = 72, H = 48;
export const MAX_FLOOR = 30;
export const T = { WALL: 0, FLOOR: 1, STAIRS: 2, TRAP: 3 };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const key = (x, y) => x + ',' + y;

const ENEMY_TYPES = [
  { kind: 'rat',    name: 'Cave Rat',    glyph: 'r', hp: 6,  atk: 2, def: 0, xp: 4,  speed: 1, ranged: 0, minFloor: 1 },
  { kind: 'goblin', name: 'Goblin',      glyph: 'g', hp: 10, atk: 3, def: 0, xp: 7,  speed: 1, ranged: 0, minFloor: 1 },
  { kind: 'skeleton',name:'Skeleton',    glyph: 's', hp: 14, atk: 4, def: 1, xp: 11, speed: 1, ranged: 0, minFloor: 2 },
  { kind: 'archer', name: 'Dark Archer', glyph: 'a', hp: 11, atk: 4, def: 0, xp: 13, speed: 1, ranged: 5, minFloor: 3 },
  { kind: 'orc',    name: 'Orc Brute',   glyph: 'o', hp: 24, atk: 6, def: 2, xp: 20, speed: 1, ranged: 0, minFloor: 3 },
  { kind: 'wraith', name: 'Wraith',      glyph: 'W', hp: 18, atk: 7, def: 1, xp: 28, speed: 1, ranged: 0, minFloor: 5 },
];
const WEAPONS = [
  { name: 'Rusty Dagger', atk: 2 }, { name: 'Short Sword', atk: 4 },
  { name: 'War Axe', atk: 6 }, { name: 'Runed Blade', atk: 8 },
  { name: 'Dragonslayer', atk: 11 },
];
const ARMORS = [
  { name: 'Cloth Garb', def: 0 }, { name: 'Leather Armor', def: 1 },
  { name: 'Chain Mail', def: 2 }, { name: 'Plate Armor', def: 3 },
  { name: 'Dragonscale', def: 5 },
];


// 48 meme cards (CN + global internet slang). Drawing grants skill points
// the player freely allocates to ATK / DEF / HP / CRIT / SPEED / LUCK.
export const RARITY = { N:{points:1,weight:46}, R:{points:2,weight:30}, SR:{points:3,weight:15}, SSR:{points:5,weight:7}, UR:{points:8,weight:2} };
const CARD_DEFS = [
 ['摸鱼','Slacking Off','🐟','N'],['躺平','Lying Flat','🛋️','N'],['摆烂','Let It Rot','🫠','N'],
 ['破防','Emotional Damage','💔','N'],['内卷','Involution','🌀','R'],['显眼包','Main Character','🦚','R'],
 ['i人','Introvert Mode','🙈','N'],['e人','Extrovert Mode','🎉','R'],['特种兵旅游','Speedrun Tourist','🎒','R'],
 ['多巴胺','Dopamine Dressing','🌈','R'],['美拉德','Maillard Look','🤎','N'],['尊嘟假嘟','Really Really?','🥺','N'],
 ['哈基米','Hachimi','🐱','SR'],['科目三','Subject Three Dance','💃','SR'],['挖呀挖','Dig Dig Dig','⛏️','N'],
 ['绝绝子','Absolutely Amazing','✨','R'],['yyds','Eternal God','👑','SR'],['栓Q','Thank Q','🙏','N'],
 ['芭比Q了','Barbecue-d','🔥','R'],['听我说谢谢你','Thanks For Listening','🎵','N'],['孤勇者','Lonely Brave One','🦸','SR'],
 ['退退退','Back Back Back','🙌','R'],['格局打开','Open Your Mind','🌍','SR'],['遥遥领先','Far Ahead','🚀','SSR'],
 ['命运的齿轮','Gears of Fate','⚙️','SSR'],['纯爱战士','Pure Love Warrior','💘','SR'],['牛马','Workhorse','🐴','N'],
 ['班味','Office Aura','💼','N'],['松弛感','Chill Vibes','🍃','R'],['情绪价值','Emotional Value','💝','R'],
 ['电子榨菜','Digital Pickles','📱','N'],['Skibidi','Skibidi','🚽','R'],['Rizz','Rizz','😏','SR'],
 ['Sigma','Sigma','🗿','SR'],['Ohio','Ohio','🌽','R'],['NPC','NPC','🧍','N'],
 ['Touch Grass','Touch Grass','🌱','R'],['No Cap','No Cap','🧢','N'],['Delulu','Delulu','💭','SR'],
 ['Brainrot','Brainrot','🧠','R'],['Aura','Aura +1000','🔮','SSR'],['Fanum Tax','Fanum Tax','🍟','R'],
 ['Mewing','Mewing','🤫','N'],['Gyatt','Gyatt','🍑','SR'],['Based','Based','😎','R'],
 ['Gigachad','Gigachad','💪','SSR'],['Slay','Slay','💅','SR'],['锦鲤附体','Koi Possessed','🎏','UR'],
];
const CARD_STATS=['atk','def','hp','crit','speed','luck'];
const CARD_STAT_LABEL={atk:'攻击',def:'防御',hp:'生命上限',crit:'暴击',speed:'闪避',luck:'幸运'};
export const CARD_POOL = CARD_DEFS.map(([name,en,emoji,rarity],i)=>{
  const stat=CARD_STATS[i%CARD_STATS.length];
  const amount=rarity==='UR'?3:rarity==='SSR'?2:1;
  const flavor=['这张卡在你手里发烫，像有人在梦外轻轻敲了敲。','卡面边缘有细小的铃铛纹，团团假装没看见。','你听见很远的心跳声，和卡面一起亮了一下。','梗是假的，数值是真的，先活下去再说。'][i%4];
  const shown = stat==='hp' ? amount*6 : (stat==='crit'||stat==='speed') ? amount*2 : amount;
  const unit = (stat==='crit'||stat==='speed') ? '%' : '';
  return {id:i,name,en,emoji,rarity,points:RARITY[rarity].points,stat,amount,statLabel:CARD_STAT_LABEL[stat],flavor,
    effectText:`${CARD_STAT_LABEL[stat]} +${shown}${unit}（+${amount}加点，立刻生效）`};
});

// 7 starting jobs, drawn at random from the run seed.
export const JOBS = [
 {id:'night-snack',name:'夜宵猎手',en:'Midnight Snack Hunter',emoji:'🍜',desc:'半夜三点准时饿，闻着味儿就能找到吃的。',bonus:{atk:2,crit:2,speed:1},luck:1,potions:0},
 {id:'slacker',name:'摸鱼高手',en:'Slacking Master',emoji:'🐟',desc:'老板在身后都发现不了，跑得比谁都快。',bonus:{speed:3,def:1},luck:3,potions:0},
 {id:'all-nighter',name:'熬夜冠军',en:'All-Night Champion',emoji:'🦉',desc:'天亮了才想起来睡觉，血条比命还长。',bonus:{hp:10,def:1},luck:0,potions:1},
 {id:'big-eater',name:'干饭大王',en:'Rice King',emoji:'🍚',desc:'干饭不积极，思想有问题。一碗不够再来一碗。',bonus:{hp:14,atk:1},luck:1,potions:0},
 {id:'off-banner',name:'歪卡常客',en:'Off-Banner Regular',emoji:'🎰',desc:'抽卡必歪，歪着歪着保底就来了。',bonus:{crit:2},luck:-2,potions:0,pity:true},
 {id:'stubborn',name:'嘴硬骑士',en:'Stubborn Knight',emoji:'🛡️',desc:'浑身上下嘴最硬，打不过也要说没使劲。',bonus:{def:3,hp:6},luck:0,potions:0},
 {id:'lying-flat',name:'躺平勇士',en:'Lying-Flat Warrior',emoji:'🛋️',desc:'躺着躺着就回血了，急什么，慢慢来。',bonus:{def:2,hp:8,speed:1},luck:2,potions:0,regen:true},
];


// 3 active skills per job (keys 1/2/3). kind: heal/blast/snipe/buff/luck/shards/freedraw
const JOB_SKILLS = {
 'night-snack':[
  {name:'加餐一口',emoji:'🍗',cd:8,kind:'heal',power:12,desc:'回12血，半夜加餐不过分吧'},
  {name:'辣椒面',emoji:'🌶️',cd:6,kind:'blast',power:7,desc:'周围敌人辣得睁不开眼，7点伤害'},
  {name:'深夜放毒',emoji:'🍖',cd:10,kind:'snipe',power:20,desc:'发美食图馋死最近的敌人，20点伤害'}],
 'slacker':[
  {name:'带薪摸鱼',emoji:'🐟',cd:9,kind:'buff',stat:'def',power:3,turns:6,desc:'装忙装出防御，6回合防御+3'},
  {name:'键盘声',emoji:'⌨️',cd:6,kind:'blast',power:6,desc:'敲键盘敲出节奏，周围6点伤害'},
  {name:'准时下班',emoji:'🏃',cd:12,kind:'buff',stat:'speed',power:4,turns:6,desc:'到点就跑，6回合闪避大增'}],
 'all-nighter':[
  {name:'咖啡续命',emoji:'☕',cd:8,kind:'heal',power:14,desc:'回14血，还能再熬一宿'},
  {name:'眼睛一闭',emoji:'😴',cd:6,kind:'blast',power:8,desc:'闭眼乱挥，周围8点伤害'},
  {name:'通宵达旦',emoji:'🦉',cd:12,kind:'buff',stat:'atk',power:3,turns:6,desc:'越夜越精神，6回合攻击+3'}],
 'big-eater':[
  {name:'再来一碗',emoji:'🍚',cd:9,kind:'heal',power:18,desc:'回18血，干饭人干饭魂'},
  {name:'碗口砸人',emoji:'🥣',cd:6,kind:'snipe',power:16,desc:'大碗扣头上，最近敌人16点伤害'},
  {name:'饭扫光',emoji:'🍽️',cd:11,kind:'blast',power:10,desc:'连盘子都舔干净，周围10点伤害'}],
 'off-banner':[
  {name:'再抽一发',emoji:'🎰',cd:14,kind:'freedraw',power:0,desc:'每层限1次免费抽卡，不花碎片也不产碎片，歪了别怪我'},
  {name:'歪打正着',emoji:'🎯',cd:6,kind:'snipe',power:15,desc:'瞄的东边打的西边，15点伤害'},
  {name:'保底来了',emoji:'🌈',cd:16,kind:'luck',power:4,turns:6,desc:'每层限1次，6回合内幸运+4（临时），欧气攒起来了'}],
 'stubborn':[
  {name:'我没事',emoji:'🛡️',cd:9,kind:'buff',stat:'def',power:4,turns:6,desc:'嘴上说没事，防御+4持续6回合'},
  {name:'嘴炮',emoji:'🗣️',cd:6,kind:'blast',power:7,desc:'说得敌人怀疑人生，周围7点伤害'},
  {name:'就是不服',emoji:'😤',cd:12,kind:'heal',power:16,desc:'回16血，不服就再来'}],
 'lying-flat':[
  {name:'先躺五分钟',emoji:'🛋️',cd:8,kind:'heal',power:13,desc:'回13血，躺平也是生产力'},
  {name:'枕头大战',emoji:'🛏️',cd:6,kind:'blast',power:7,desc:'枕头满天飞，周围7点伤害'},
  {name:'不想动了',emoji:'🐌',cd:12,kind:'buff',stat:'def',power:3,turns:8,desc:'谁也别想让我动，防御+3持续8回合'}],
};
for (const j of JOBS) j.skills = JOB_SKILLS[j.id];
const SKILL_KIND_LABEL = {heal:'治疗',blast:'范围',snipe:'单体',buff:'增益',luck:'幸运',freedraw:'抽卡'};
for (const j of JOBS) for (const sk of j.skills) { sk.icon = sk.emoji; sk.kindLabel = SKILL_KIND_LABEL[sk.kind] || sk.kind; }

// Every job's basic attack is its own move: own name, projectile motif,
// colour, sound and impact shape. The UI plays exactly what is declared here.
export const JOB_ATTACKS = {
 'night-snack': { name:'炭火烤串', motif:'skewer', color:'#ff8c42', sfx:'atk-night-snack', shape:'flame', desc:'举串横扫，炭火星子溅到敌人脸上' },
 'slacker':     { name:'咸鱼拍脸', motif:'fish', color:'#67e8f9', sfx:'atk-slacker', shape:'splash', desc:'咸鱼抡圆了拍，水花和鱼鳞一起飞' },
 'all-nighter': { name:'月亮抛击', motif:'moon', color:'#b8a6ff', sfx:'atk-all-nighter', shape:'stars', desc:'把熬夜熬出的月亮摘下来砸人' },
 'big-eater':   { name:'饭碗扣头', motif:'rice', color:'#f0c75e', sfx:'atk-big-eater', shape:'rice', desc:'大碗扣头，米粒撒了敌人一身' },
 'off-banner':  { name:'飞牌割喉', motif:'card-star', color:'#ff3b6b', sfx:'atk-off-banner', shape:'cards', desc:'卡牌旋转飞出，边缘闪着金光' },
 'stubborn':    { name:'嘴炮冲击', motif:'speech', color:'#7ee08a', sfx:'atk-stubborn', shape:'words', desc:'一句话顶得敌人后退半步' },
 'lying-flat':  { name:'飞枕头', motif:'pillow', color:'#fda4af', sfx:'atk-lying-flat', shape:'feathers', desc:'枕头慢悠悠飞过去，羽毛先到' },
};
for (const j of JOBS) j.attack = JOB_ATTACKS[j.id];

// 21 skills, 21 distinct effects: sound, colour, map shape.
export const SKILL_FX = {
 '加餐一口':{sfx:'fx-drumstick',color:'#f0c75e',shape:'heal'}, '辣椒面':{sfx:'fx-chili',color:'#ff5c4d',shape:'flame'},
 '深夜放毒':{sfx:'fx-skewer',color:'#ff8c42',shape:'flame'}, '带薪摸鱼':{sfx:'fx-fish',color:'#67e8f9',shape:'shield'},
 '键盘声':{sfx:'fx-keyboard',color:'#b8a6ff',shape:'notes'}, '准时下班':{sfx:'fx-clock',color:'#7ee08a',shape:'speed'},
 '咖啡续命':{sfx:'fx-coffee',color:'#e6a15c',shape:'heal'}, '眼睛一闭':{sfx:'fx-closed-eye',color:'#a78bfa',shape:'stars'},
 '通宵达旦':{sfx:'fx-owl',color:'#f0c75e',shape:'buff'}, '再来一碗':{sfx:'fx-rice',color:'#fef3c7',shape:'heal'},
 '碗口砸人':{sfx:'fx-bowl-hit',color:'#f0c75e',shape:'rice'}, '饭扫光':{sfx:'fx-plate',color:'#ffd166',shape:'ring'},
 '再抽一发':{sfx:'fx-card-star',color:'#ff3b6b',shape:'cards'}, '歪打正着':{sfx:'fx-target',color:'#ff8fab',shape:'cards'},
 '保底来了':{sfx:'fx-rainbow',color:'#7ee08a',shape:'rainbow'}, '我没事':{sfx:'fx-shield',color:'#8ecae6',shape:'shield'},
 '嘴炮':{sfx:'fx-speech',color:'#7ee08a',shape:'words'}, '就是不服':{sfx:'fx-flag',color:'#ff5c4d',shape:'heal'},
 '先躺五分钟':{sfx:'fx-sofa',color:'#b8a6ff',shape:'heal'}, '枕头大战':{sfx:'fx-pillow',color:'#fda4af',shape:'feathers'},
 '不想动了':{sfx:'fx-snail',color:'#7ee08a',shape:'shield'},
};
for (const j of JOBS) for (const sk of j.skills) sk.fx = SKILL_FX[sk.name];

// Enemy hit reactions: each kind sounds and bursts differently when struck.
export const ENEMY_HIT = {
 rat:{sfx:'hit-rat',color:'#c0c8d8',label:'吱！'}, goblin:{sfx:'hit-goblin',color:'#7ee08a',label:'嗷！'},
 skeleton:{sfx:'hit-skeleton',color:'#e8e2d0',label:'咔啦！'}, archer:{sfx:'hit-archer',color:'#b8a6ff',label:'呃！'},
 orc:{sfx:'hit-orc',color:'#a3c585',label:'吼！'}, wraith:{sfx:'hit-wraith',color:'#c4b5fd',label:'呜——'},
 boss:{sfx:'hit-boss',color:'#ff8fab',label:'哼！'}, cerberus:{sfx:'hit-cerberus',color:'#ff8c42',label:'汪嗷！'},
 demon:{sfx:'hit-demon',color:'#ff5c4d',label:'契约……'}, tuantuan:{sfx:'hit-tuantuan',color:'#fda4af',label:'喵呜！'},
 warden:{sfx:'hit-boss',color:'#ff8fab',label:'哼！'},
};
export const enemyHitFx = e => ENEMY_HIT[e.bossType] || ENEMY_HIT[e.kind] || ENEMY_HIT.goblin;



// Memory rooms: each floor's rooms are themed fragments of the hero's life
// before falling asleep; node types turn the map into a route of choices.
export const MEMORY_THEMES = [
 {id:'snack', name:'夜宵摊', icon:'🍜', fragment:'深夜的炒粉摊，老板记得你不要香菜', carpet:'rgba(230,161,92,.16)'},
 {id:'classroom', name:'教室', icon:'🏫', fragment:'最后一排靠窗，粉笔灰在阳光里飘', carpet:'rgba(142,202,230,.14)'},
 {id:'rooftop', name:'天台', icon:'🌃', fragment:'天台的风很大，你和朋友数过星星', carpet:'rgba(167,139,250,.16)'},
 {id:'store', name:'便利店', icon:'🏪', fragment:'凌晨的便利店，关东煮的热气糊了玻璃', carpet:'rgba(126,224,138,.14)'},
 {id:'library', name:'书房', icon:'📚', fragment:'台灯下没看完的那本书，夹着一张车票', carpet:'rgba(240,199,94,.14)'},
 {id:'garden', name:'小花园', icon:'🌸', fragment:'楼下花园的长椅，猫在上面晒太阳', carpet:'rgba(253,164,175,.16)'},
 {id:'arcade', name:'游戏厅', icon:'🕹️', fragment:'街机厅的最后一枚币，你让给了旁边的小孩', carpet:'rgba(103,232,249,.14)'},
 {id:'ward', name:'病房走廊', icon:'🏥', fragment:'走廊尽头的灯，消毒水味，还有呼噜声', carpet:'rgba(203,213,225,.16)'},
];
export const NODE_TYPES = {
 start:{name:'入口',icon:'🐾'}, stairs:{name:'下楼口',icon:'✨'},
 battle:{name:'战斗房',icon:'⚔️'}, elite:{name:'精英房',icon:'👹'},
 treasure:{name:'宝藏房',icon:'🎁'}, rest:{name:'休息房',icon:'🛏️'},
 shop:{name:'小卖部',icon:'🛒'}, event:{name:'事件房',icon:'❓'},
 memory:{name:'记忆房',icon:'🧩'},
};
// One-screen totals so every point spent is visible where it landed.
export function totalStats(state) {
  const p = state.player;
  return {
    atk: 2 + p.weapon.atk + p.bonus.atk + p.temp.atk + Math.floor(p.level / 2),
    def: p.armor.def + p.bonus.def + p.temp.def,
    hp: p.maxHp, crit: Math.min(75, 5 + p.bonus.crit * 2),
    speed: Math.min(50, (p.bonus.speed + p.temp.speed) * 2),
    luck: p.luck + (p.tempLuck ? p.tempLuck.amount : 0),
  };
}
const STAT_TOTAL_LABEL = {atk:'总攻击',def:'总防御',hp:'生命上限',crit:'暴击率%',speed:'闪避率%',luck:'幸运'};

function genFloor(rng, floor) {
  // Retry whole layouts (rooms shrink on later attempts) until all 18
  // route rooms fit; the old single pass left 0.11% of floors at 16-17.
  for (let attempt = 0; attempt < 40; attempt++) {
  const grid = Array.from({ length: H }, () => Array(W).fill(T.WALL));
  const rooms = [];
  let tries = 0;
  const shrink = Math.min(3, Math.floor(attempt / 6));
  while (rooms.length < 18 && tries++ < 900) {
    const w = 6 - Math.min(2, shrink) + Math.floor(rng() * (8 - shrink)), h = 5 - Math.min(1, shrink) + Math.floor(rng() * (6 - Math.min(2, shrink)));
    const x = 1 + Math.floor(rng() * (W - w - 2)), y = 1 + Math.floor(rng() * (H - h - 2));
    if (rooms.some(r => x < r.x + r.w + 1 && x + w + 1 > r.x && y < r.y + r.h + 1 && y + h + 1 > r.y)) continue;
    rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) });
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = T.FLOOR;
  }
  if (rooms.length < 2) { // degenerate-seed fallback: fixed second room
    const r={x:W-9,y:H-8,w:7,h:6,cx:W-6,cy:H-5}; rooms.push(r);
    for(let j=r.y;j<r.y+r.h;j++)for(let i=r.x;i<r.x+r.w;i++)grid[j][i]=T.FLOOR;
  }
  // Connect room centres with a main chain plus real branch corridors.
  // The chain guarantees connectivity; skip-links and upper/lower cross-links
  // give the player alternate routes around elite rooms instead of one line.
  const order = [...rooms].sort((a, b) => a.cx - b.cx || a.cy - b.cy);
  const medianY = [...rooms].sort((a, b) => a.cy - b.cy)[Math.floor(rooms.length / 2)].cy;
  order.forEach((room, i) => { room.idx = i; room.branch = room.cy <= medianY ? 'upper' : 'lower'; room.links = []; });
  const linkRooms = (a, b, branchLink = false) => {
    if (!a || !b || a === b) return;
    if (!a.links.includes(b.idx)) a.links.push(b.idx);
    if (!b.links.includes(a.idx)) b.links.push(a.idx);
    let { cx: x, cy: y } = a; const { cx: tx, cy: ty } = b;
    // Branch corridors bend the other way, so they read as a fork on the map.
    if (branchLink) {
      while (y !== ty) { grid[y][x] = T.FLOOR; y += Math.sign(ty - y); }
      while (x !== tx) { grid[y][x] = T.FLOOR; x += Math.sign(tx - x); }
    } else {
      while (x !== tx) { grid[y][x] = T.FLOOR; x += Math.sign(tx - x); }
      while (y !== ty) { grid[y][x] = T.FLOOR; y += Math.sign(ty - y); }
    }
    grid[y][x] = T.FLOOR;
  };
  for (let i = 1; i < order.length; i++) linkRooms(order[i - 1], order[i]);
  for (let i = 0; i + 2 < order.length; i += 2) linkRooms(order[i], order[i + 2], true);
  for (let i = 1; i + 3 < order.length; i += 3) linkRooms(order[i], order[i + 3], true);
  const start = order[0], far = order[order.length - 1];
  grid[far.cy][far.cx] = T.STAIRS;
  // Route nodes + memory themes: a shuffled deck so every floor offers
  // real choices (elite/shop/rest/event/treasure/memory), not just corridors.
  const deck = ['memory','memory','memory','elite','treasure','treasure','rest','shop','event','event','battle','battle','battle','battle','battle','battle'];
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const themeBase = Math.floor(rng() * MEMORY_THEMES.length);
  order.forEach((room, i) => {
    room.theme = MEMORY_THEMES[(themeBase + i * 3 + floor) % MEMORY_THEMES.length];
    room.node = room === start ? 'start' : room === far ? 'stairs' : (deck[i % deck.length] || 'battle');
    room.idx = i;
  });
  // Traps sprinkled on floors away from spawn.
  let traps = 0, trapTries = 0;
  while (traps < 4 + floor && trapTries++ < 1000) {
    const x = 1 + Math.floor(rng() * (W - 2)), y = 1 + Math.floor(rng() * (H - 2));
    if (grid[y][x] === T.FLOOR && Math.abs(x - start.cx) + Math.abs(y - start.cy) > 6) { grid[y][x] = T.TRAP; traps++; }
  }
  if (rooms.length >= 18 || attempt === 39)
    return { grid, rooms: order, start: { x: start.cx, y: start.cy }, stairs: { x: far.cx, y: far.cy } };
  }
}

function freeCells(state) {
  const taken = new Set([key(state.player.x, state.player.y), ...state.enemies.map(e => key(e.x, e.y))]);
  const cells = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (state.grid[y][x] === T.FLOOR && !taken.has(key(x, y)) &&
        Math.abs(x - state.player.x) + Math.abs(y - state.player.y) > 5) cells.push({ x, y });
  return cells;
}

function populate(state) {
  const rng = state.rng, floor = state.floor;
  const cells = freeCells(state);
  const pick = () => cells.length ? cells.splice(Math.floor(rng() * cells.length), 1)[0] : null;
  const pool = ENEMY_TYPES.filter(e => e.minFloor <= floor);
  const n = Math.min(10 + floor * 2, 30);
  for (let i = 0; i < n && cells.length; i++) {
    const base = pool[Math.floor(rng() * pool.length)], c = pick();
    const scale = 1 + (floor - 1) * 0.18 + (floor - 1) * (floor - 1) * 0.008;
    state.enemies.push({ ...base, x: c.x, y: c.y, maxHp: Math.round(base.hp * scale),
      hp: Math.round(base.hp * scale), atk: base.atk + Math.floor((floor - 1) / 2) + Math.floor(floor / 8), awake: false });
  }
  if (floor % 5 === 0 && cells.length) {
    const c = pick();
    const bossDef = floor===10 ? {bossType:'cerberus',name:'地狱三头犬 · 焦虑/失眠/拖延'}
      : floor===20 ? {bossType:'demon',name:'恶魔管家 · 契约执事'}
      : floor===30 ? {bossType:'tuantuan',name:'团团 · 造梦者（最终Boss）'}
      : {bossType:'warden',name:'Vault Warden'};
    state.enemies.push({ kind: 'boss', ...bossDef, glyph: 'B', x: c.x, y: c.y,
      maxHp: Math.round(80 + floor * 12 + floor * floor * 1.5), hp: Math.round(80 + floor * 12 + floor * floor * 1.5), atk: Math.round(8 + floor * 0.9), def: 3, xp: 120, ranged: floor===20?5:0, awake: false });
  }
  const loot = [];
  for (let i = 0; i < 3 && cells.length; i++) loot.push({ ...pick(), type: 'potion', name: 'Healing Potion' });
  for (let i = 0; i < 4 && cells.length; i++) loot.push({ ...pick(), type: 'gold', name: 'Gold', amount: 5 + Math.floor(rng() * 20) * floor });
  const wi = Math.min(WEAPONS.length - 1, Math.floor(rng() * (1 + floor)));
  if (cells.length) loot.push({ ...pick(), type: 'weapon', ...WEAPONS[wi] });
  const ai = Math.min(ARMORS.length - 1, Math.floor(rng() * (1 + floor)));
  if (cells.length) loot.push({ ...pick(), type: 'armor', ...ARMORS[ai] });
  for (let i = 0; i < 3 && cells.length; i++) loot.push({ ...pick(), type: 'chest', name: '宝藏箱', tier: i===0?'gold':'wood' });
  state.items = loot;
}

export function createGame(seed = 12345) {
  const rng = mulberry32(seed);
  const state = {
    seed, rng, floor: 1, turn: 0, over: false, won: false, log: [],
    player: { x: 0, y: 0, hp: 30, maxHp: 30, level: 1, xp: 0, gold: 0, potions: 2,
              weapon: WEAPONS[0], armor: ARMORS[0], kills: 0,
              shards: 12, skillPoints: 0, luck: 0, pity: 0, cards: [], job: null,
              bonus: { atk: 0, def: 0, hp: 0, crit: 0, speed: 0 }, cooldowns: [0,0,0], temp: { atk:0, def:0, speed:0, turns:0 }, tempLuck: { amount:0, turns:0 } },
    enemies: [], items: [], grid: null, rooms: [], currentRoom: -1, visitedRooms: [], memory: [], lastNodeEvent: null, tuantuanWallTurn: 0, explored: new Set(), visible: new Set(), deaths:0, wallHits:0, idleTurns:0, lastDir:[1,0], dodgeCd:0, invuln:0, guideUsed:new Set(), guideLine:'', bossTauntIdx:0, lastHits:[], lastSkillFx:null, skillFloorUses:{}, memoryAwakened:false, drawsThisFloor:0,
  };
  const job = JOBS[Math.floor(rng() * JOBS.length)];
  state.player.job = job; state.player.luck = job.luck;
  for (const [k, v] of Object.entries(job.bonus)) state.player.bonus[k] += v;
  state.player.maxHp += state.player.bonus.hp; state.player.hp = state.player.maxHp;
  state.player.potions += job.potions || 0;
  enterFloor(state, 1);
  log(state, `You are the ${job.name} (${job.en}). ${job.desc}`);
  log(state, '你在一座地牢里醒来，耳边有很轻的铃铛声。团团蹲在入口边，装作只是个新手向导。');
  log(state, 'Descend 30 floors, draw meme cards for skill points, and slay the floor-30 Warden to win.');
  return state;
}


// Per-floor briefing shown on entry: what is new/dangerous on this floor
// and how to deal with it. Numbers mirror populate()/trap rules above:
// enemies min(10+2f,30), traps 4+f dealing 3+f, boss every 5 floors,
// archer (ranged 5) + orc from floor 3, wraith from floor 5.
export const FLOOR_GUIDES = [
 {name:'潮湿地窖', danger:'只有洞穴老鼠怪和哥布林怪，贴脸才会咬你；地上有5个尖刺陷阱，踩中掉4血。', counter:'点地面走、点怪打；先开宝箱攒碎片抽卡，⚠️尖刺格绕开走。'},
 {name:'骷髅出没', danger:'新怪骷髅怪，血比老鼠厚、带1点防御；陷阱6个，踩中掉5血。', counter:'别被两只怪夹住，逐个贴脸打；碎片够10就抽卡加点，优先攻击或生命。'},
 {name:'弓手与兽人', danger:'没有冻伤特性！这层新出暗弓手怪（隔5格远程射你）和兽人怪（血厚攻高）；走路掉血多半是踩了尖刺陷阱（7个，踩中掉6血）或被弓手射中。', counter:'看清地上⚠️尖刺格绕开；被弓手盯上就贴身打它或躲到墙后断视线；兽人别硬扛，技能和闪避留给它。'},
 {name:'熔炉走廊', danger:'怪的攻击开始变高，陷阱8个踩中掉7血，精英房的怪更凶。', counter:'上下两路能绕开精英房；残血先找休息房回血或喝药，别贪宝箱。'},
 {name:'守卫Boss层', danger:'新怪幽灵怪（攻击高）；本层有守卫Boss，血厚攻高，贴脸打你很疼。', counter:'进Boss房前回满血、留好技能；被贴脸时用闪避翻滚躲2回合，再回头打。'},
 {name:'幽灵画廊', danger:'幽灵怪越来越多，陷阱10个踩中掉9血。', counter:'加点补一点防御或生命；弓手和幽灵先杀，老鼠哥布林后清。'},
 {name:'心跳墙面', danger:'怪血量继续涨，陷阱11个踩中掉10血。', counter:'每层最多抽3张卡，抽满就下楼别刷；记忆房集碎片还能回血，顺路都进。'},
 {name:'深蓝回廊', danger:'敌人数量接近上限，陷阱12个踩中掉11血。', counter:'别在走廊中间被围，退到门口一对一；范围技能留给被围的时候。'},
 {name:'三头犬前夜', danger:'下一层就是地狱三头犬；本层陷阱13个踩中掉12血。', counter:'这层把药和技能留一手，抽卡加点补防御/生命，满血再下楼。'},
 {name:'地狱三头犬', danger:'Boss地狱三头犬：焦虑/失眠/拖延三颗头，近战咬人攻击17、生命350。', counter:'贴脸输出、它抬头就闪避躲2回合；残血拉开喝药再回来，死了从本层入口重开。'},
 {name:'心电图纹路', danger:'墙面浮出心电图纹路；怪攻防继续涨，陷阱15个踩中掉14血。', counter:'防御是百分比减伤（上限60%），堆防御对Boss战最划算；别踩⚠️。'},
 {name:'药味渐浓', danger:'兽人和幽灵成群，陷阱16个踩中掉15血。', counter:'先杀远程弓手，再处理近战；小卖部和休息房别错过。'},
 {name:'记忆深处', danger:'怪数量已满30只，陷阱17个踩中掉16血。', counter:'不用清全图，沿金色目标条找楼梯，顺路拿记忆和宝藏就行。'},
 {name:'守卫再临前', danger:'下一层又有守卫Boss；陷阱18个踩中掉17血。', counter:'留满血和至少一瓶药下楼，技能冷却转好再进Boss房。'},
 {name:'守卫Boss层', danger:'守卫Boss比第5层强得多，攻击约22；陷阱19个踩中掉18血。', counter:'闪避躲它的贴脸回合，技能好了立刻放；打不过就绕路先抽卡加点再回来。'},
 {name:'消毒水走廊', danger:'空气里有消毒水味；怪血攻齐涨，陷阱20个踩中掉19血。', counter:'加点别全堆攻击，生命和防御跟上；⚠️尖刺一格都别踩。'},
 {name:'探视木牌', danger:'弓手远程伤害很疼，陷阱21个踩中掉20血。', counter:'利用墙角断弓手视线，贴身后它就没优势；团团拆墙开的近道可以走。'},
 {name:'雾气弥漫', danger:'精英房怪更凶，陷阱22个踩中掉21血。', counter:'上下两路选怪少的那条；精英房没把握就绕开，不丢人。'},
 {name:'管家前夜', danger:'下一层恶魔管家会远程攻击；陷阱23个踩中掉22血。', counter:'这层补满血、留闪避；想想怎么贴到管家脸上，远程怪怕近身。'},
 {name:'恶魔管家', danger:'Boss恶魔管家：生命920、攻击26、射程5格，隔着房间就能打你。', counter:'别站在空地和它对射，借墙和走廊贴身打；它拉开距离你就追，闪避躲关键回合。'},
 {name:'喊名声', danger:'远处像有人喊你的名字；怪攻再涨，陷阱25个踩中掉24血。', counter:'抽卡3张抽满就走，别恋战；记忆碎片集齐8段有觉醒奖励。'},
 {name:'病房回廊', danger:'陷阱26个踩中掉25血，一脚下去小半管血。', counter:'走路盯着⚠️格，点地图时看清路线别直穿陷阱区。'},
 {name:'心跳加速', danger:'幽灵和兽人一口很疼，陷阱27个踩中掉26血。', counter:'残血立刻喝药或找休息房，别想着再打一只就回血。'},
 {name:'守卫前夜', danger:'下一层守卫Boss；陷阱28个踩中掉27血。', counter:'满血、满技能、带药再下楼；这层宝藏房碎片优先抽卡。'},
 {name:'守卫Boss层', danger:'守卫Boss攻击约31、生命过千；陷阱29个踩中掉28血。', counter:'闪避和治疗技能轮着用，别站着互换血；死了从本层入口重开，卡和加点都保留。'},
 {name:'王座回廊', danger:'最后五层，怪最强，陷阱30个踩中掉29血。', counter:'只走目标路线，少开不必要的房；药留给Boss层。'},
 {name:'铃铛声近了', danger:'陷阱31个踩中掉30血，弓手幽灵成群。', counter:'贴墙走断远程视线；被围就放范围技能加闪避脱身。'},
 {name:'梦境边缘', danger:'陷阱32个踩中掉31血，怪攻接近峰值。', counter:'加点优先生命/防御保命，攻击够打Boss就行。'},
 {name:'团团前夜', danger:'下一层就是团团本尊；陷阱33个踩中掉32血。', counter:'这层把血回满、药备好、卡抽满3张，再下去见她。'},
 {name:'团团 · 造梦者', danger:'最终Boss团团：生命1790、攻击35，每4回合嘲笑你一句。打赢她才能醒过来。', counter:'贴脸输出、闪避躲爪、残血喝药别贪刀；记忆8段集齐的话醒来什么都不落下。'},
];
export const floorGuide = floor => FLOOR_GUIDES[Math.max(1, Math.min(MAX_FLOOR, floor)) - 1];

export function enterFloor(state, floor) {
  state.floor = floor;
  const { grid, rooms, start } = genFloor(state.rng, floor);
  state.grid = grid; state.rooms = rooms; state.enemies = []; state.items = [];
  state.visitedRooms = [0]; state.currentRoom = 0; state.lastNodeEvent = null; state.skillFloorUses = {}; state.drawsThisFloor = 0;
  state.player.x = start.x; state.player.y = start.y;
  state.explored = new Set();
  populate(state);
  computeFOV(state);
  const story = floor===10?'第10层：三声低吼从黑暗里叠在一起。团团小声说：「它以前很听话的。」'
    : floor===20?'第20层：墙上挂着探视木牌，字迹被雾气泡花了。恶魔管家在等你签一份沉睡契约。'
    : floor===30?'第30层：王座上坐着团团，皇冠戴歪了。她笑着说：「终于走到我面前啦，勇者。」'
    : floor>=21?'空气里有消毒水的味道，远处像有人在喊你的名字。'
    : floor>=11?'墙面浮出心电图一样的纹路，一跳，一跳，和你的心跳重合。'
    : floor>1?'怪物们的怪话越来越多，好像这座地牢在偷偷记着什么。':null;
  const fg = floorGuide(floor);
  log(state, `📖 第${floor}层「${fg.name}」：${fg.danger} 应对：${fg.counter}`);
  if (story) log(state, story);
}

export function log(state, msg) { state.log.push(msg); if (state.log.length > 60) state.log.shift(); }

export function computeFOV(state, radius = 8) {
  const { x: px, y: py } = state.player, vis = new Set([key(px, py)]);
  for (let a = 0; a < 360; a += 2) {
    const dx = Math.cos(a * Math.PI / 180), dy = Math.sin(a * Math.PI / 180);
    let x = px + 0.5, y = py + 0.5;
    for (let d = 0; d < radius; d += 0.4) {
      x += dx * 0.4; y += dy * 0.4;
      const tx = Math.floor(x), ty = Math.floor(y);
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) break;
      vis.add(key(tx, ty));
      if (state.grid[ty][tx] === T.WALL) break;
    }
  }
  state.visible = vis;
  for (const k of vis) state.explored.add(k);
  return vis;
}

const passable = (state, x, y) => x >= 0 && y >= 0 && x < W && y < H && state.grid[y][x] !== T.WALL;
const enemyAt = (state, x, y) => state.enemies.find(e => e.x === x && e.y === y);

function damage(state, target, raw, def) {
  const dealt = Math.max(1, raw + Math.floor(state.rng() * 3) - def);
  target.hp -= dealt;
  return dealt;
}
// Player defence is percentage mitigation capped at 60%: flat subtraction
// let stacked DEF reduce every boss hit to 1 and collapsed the difficulty.
export function playerDamageTaken(state, raw, def) {
  const reduction = Math.min(0.6, Math.max(0, def) / (Math.max(0, def) + 30));
  const dealt = Math.max(1, Math.round((raw + Math.floor(state.rng() * 3)) * (1 - reduction)));
  state.player.hp -= dealt;
  return dealt;
}
export const killShards = state => 1 + Math.floor(state.floor / 10);

function gainXp(state, xp) {
  const p = state.player; p.xp += xp;
  while (p.xp >= p.level * 20) {
    p.xp -= p.level * 20; p.level++; p.maxHp += 6; p.hp = Math.min(p.maxHp, p.hp + 10);
    log(state, `Level up! You are now level ${p.level} (max HP ${p.maxHp}).`);
  }
}

function playerAttack(state, e) {
  const p = state.player;
  const crit = state.rng() * 100 < Math.min(75, 5 + p.bonus.crit * 2);
  let dealt = damage(state, e, 2 + p.weapon.atk + p.bonus.atk + p.temp.atk + Math.floor(p.level / 2), e.def);
  if (crit) { dealt *= 2; e.hp -= dealt / 2; }
  log(state, crit ? `CRIT! You hit the ${e.name} for ${dealt}.` : `You hit the ${e.name} for ${dealt}.`);
  state.lastHits.push({ x:e.x, y:e.y, kind:e.kind, bossType:e.bossType||null, name:e.name, damage:dealt,
    crit, killed:e.hp<=0, source:'basic', jobId:p.job.id, attack:p.job.attack, hitFx:enemyHitFx(e),
    fromX:p.x, fromY:p.y });
  if (e.hp <= 0) {
    state.enemies = state.enemies.filter(x => x !== e); p.kills++; p.shards += e.kind === 'boss' ? 20 : killShards(state);
    log(state, `The ${e.name} dies. +${e.xp} XP.`);
    gainXp(state, e.xp);
    if (e.kind === 'boss' && state.floor >= MAX_FLOOR) { state.won = true; state.over = true; log(state, '团团摘下歪掉的皇冠，扑进你怀里：「醒啦醒啦！」你睁开眼，病房的灯很亮，枕边有只猫。YOU WIN — 你醒过来了。'); }
    else if (state.rng() < 0.25) state.items.push({ x: e.x, y: e.y, type: 'potion', name: 'Healing Potion' });
  }
}

// BFS distance field from player, used for enemy pathfinding.
function distField(state) {
  const dist = Array.from({ length: H }, () => Array(W).fill(Infinity));
  const q = [[state.player.x, state.player.y]]; dist[state.player.y][state.player.x] = 0;
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (passable(state, nx, ny) && dist[ny][nx] === Infinity) { dist[ny][nx] = dist[y][x] + 1; q.push([nx, ny]); }
    }
  }
  return dist;
}

export function hasLOS(state,x0,y0,x1,y1){ // Bresenham, walls between block
  let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){ if(!(x===x0&&y===y0)&&state.grid[y][x]===T.WALL)return false;
    const e2=2*err; if(e2>=dy){err+=dy;x+=sx;} if(e2<=dx){err+=dx;y+=sy;} }
  return true;
}
const MONSTER_LINES=['心跳声好吵……你听见了吗？','外面好像有人喊你名字，我没听清。','她守了你好久，你还往下走？','这地牢怎么有股药味，呛死我了。','滴答、滴答，谁在数你的心跳？','枕边有只猫在叫，吵得我睡不着。','睡吧睡吧，外面多累啊。','造梦者说，不能让你轻易醒来。','你的记忆碎片，味道像夜宵。','别打我，我只是梦里的路人甲。'];
function monsterLine(state,e){ return `${e.name}：「${MONSTER_LINES[Math.floor(state.rng()*MONSTER_LINES.length)]}」`; }
export const BOSS_TAUNTS=['喵哈哈！这走位，连我都替你捏把汗！','歪卡歪成这样，还敢说自己幸运值高？','第几次死啦？我的尾巴都勾累了喵。','血量见底还不喝药，你是想和我比谁更头铁？','撞墙啦！这面墙是我亲手砌的，疼不疼？','闪避冷却好了吗？没好就乖乖吃我一爪。','你抽的卡我都记得，N卡多得能糊墙了。','再不醒来，现实里的我就要踩你脸啦！','打得不错嘛……但离醒来还差一点点哦。','别怕，嘲笑你是我的战术，拉你醒来才是目的喵。','你那边的手抖什么？屏幕外的我都看见了。','三十层都走到了，还差最后一下，别睡过去。'];
function bossTaunt(state,e){
  if(e.bossType==='cerberus') return '地狱三头犬三颗头一起吼：「焦虑烧起来了！今晚别想睡！拖延冻住你！」';
  if(e.bossType==='demon') return '恶魔管家推了推眼镜：「契约上写得很清楚——你得再睡一会儿。」';
  if(e.bossType==='tuantuan'){ const line=BOSS_TAUNTS[state.bossTauntIdx++ % BOSS_TAUNTS.length]; return `团团：「${line}」`; }
  return 'Vault Warden：「No one leaves the Deep Vault.」';
}
function enemyTurn(state) {
  const p = state.player, dist = distField(state);
  for (const e of [...state.enemies]) {
    if (state.over) return;
    const d = dist[e.y][e.x];
    if (d <= 8 && !e.awake) { e.awake = true;
      if (e.kind==='boss') log(state, bossTaunt(state,e));
      else if (state.rng()<0.35) log(state, monsterLine(state,e));
    }
    if (!e.awake) continue;
    const manhattan = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
    const dodged = state.invuln>0 || state.rng() * 100 < Math.min(50, (p.bonus.speed + p.temp.speed) * 2);
    if (manhattan === 1) {
      if (dodged) log(state, `You dodge the ${e.name}!`);
      else { const dealt = playerDamageTaken(state, e.atk, p.armor.def + p.bonus.def + p.temp.def);
        log(state, `The ${e.name} hits you for ${dealt}.`); }
    } else if (e.ranged && manhattan <= e.ranged && hasLOS(state,e.x,e.y,p.x,p.y)) {
      if (dodged) log(state, `You dodge the ${e.name}'s arrow!`);
      else { const dealt = playerDamageTaken(state, e.atk - 1, p.armor.def + p.bonus.def + p.temp.def);
        log(state, `The ${e.name} shoots you for ${dealt}.`); }
    } else {
      // Step to the neighbouring cell with the smallest BFS distance.
      let best = null, bestD = d;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = e.x + dx, ny = e.y + dy;
        if (passable(state, nx, ny) && !enemyAt(state, nx, ny) && dist[ny][nx] < bestD) { bestD = dist[ny][nx]; best = [nx, ny]; }
      }
      if (best) { e.x = best[0]; e.y = best[1]; }
    }
    if (p.hp <= 0) { p.hp = 0; state.over = true; state.deaths++; log(state, `You died on floor ${state.floor} with ${p.gold} gold and ${p.kills} kills. 团团会把你勾回本层入口。`); return; }
  }
}

export function openChest(state, chest) {
  const p = state.player;
  const i = state.items.indexOf(chest); if (i<0) return null;
  state.items.splice(i,1);
  const roll = state.rng();
  let reward;
  if (chest.tier==='gold' || roll<0.3) { p.skillPoints+=2; reward='技能点 +2'; }
  else if (roll<0.6) { p.shards+=8; reward='抽卡碎片 +8'; }
  else if (roll<0.8) { p.luck+=1; reward='幸运 +1'; }
  else { p.potions+=1; reward='药水 +1'; }
  state.lastChest = { tier: chest.tier, reward };
  log(state, `🎁 打开${chest.tier==='gold'?'金宝箱':'宝藏箱'}：${reward}。箱底刻着小字：「给还没醒的人。」`);
  return reward;
}
function pickup(state) {
  const p = state.player;
  const i = state.items.findIndex(it => it.x === p.x && it.y === p.y);
  if (i < 0) return;
  const it = state.items[i];
  if (it.type === 'chest') { openChest(state, it); return; }
  state.items.splice(i, 1);
  if (it.type === 'potion') { p.potions++; log(state, 'Picked up a Healing Potion (Q to drink).'); }
  else if (it.type === 'gold') { p.gold += it.amount; log(state, `Picked up ${it.amount} gold.`); }
  else if (it.type === 'weapon') {
    if (it.atk > p.weapon.atk) { log(state, `Equipped ${it.name} (+${it.atk} ATK, was ${p.weapon.name}).`); p.weapon = { name: it.name, atk: it.atk }; }
    else log(state, `Found ${it.name} (+${it.atk} ATK) — worse than your ${p.weapon.name}, discarded it.`);
  } else if (it.type === 'armor') {
    if (it.def > p.armor.def) { log(state, `Equipped ${it.name} (+${it.def} DEF, was ${p.armor.name}).`); p.armor = { name: it.name, def: it.def }; }
    else log(state, `Found ${it.name} (+${it.def} DEF) — no better than your ${p.armor.name}, discarded it.`);
  }
}


function roomAt(state, x, y) {
  return state.rooms.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null;
}
// Entering a route node fires its event once per floor.
function nodeEvent(state, room) {
  const p = state.player;
  const node = NODE_TYPES[room.node], theme = room.theme;
  let text = '';
  if (room.node === 'memory') {
    const isNewMemory = !state.memory.includes(theme.id);
    if (isNewMemory) { state.memory.push(theme.id); p.shards += 4; }
    const heal = Math.min(6, p.maxHp - p.hp); p.hp += heal;
    text = `🧩 记忆碎片 ${state.memory.length}/${MEMORY_THEMES.length}：「${theme.fragment}」${isNewMemory ? ' 碎片 +4' : ''}${heal ? ` 回血 +${heal}` : ''}`;
    if (isNewMemory && state.memory.length >= MEMORY_THEMES.length && !state.memoryAwakened) {
      state.memoryAwakened = true; p.skillPoints += 3; p.hp = p.maxHp;
      text += ' ✨ 八段记忆拼齐了：你想起自己躺在病床上，团团趴在枕边。觉醒：技能点 +3，生命回满。打赢第30层的团团，就能醒来。';
    }
  } else if (room.node === 'rest') {
    const heal = Math.min(12, p.maxHp - p.hp); p.hp += heal;
    text = `🛏️ ${theme.name}休息房：躺了一会儿，回血 +${heal}。团团在门口放哨。`;
  } else if (room.node === 'shop') {
    if (p.gold >= 30) { p.gold -= 30; p.potions++; p.shards += 5; text = '🛒 小卖部：花30金币买了药水+1、抽卡碎片+5。老板是只戴围裙的史莱姆。'; }
    else text = `🛒 小卖部：药水30金币，你只有${p.gold}。老板说先欠着，团团替你记下了。`;
  } else if (room.node === 'treasure') {
    p.shards += 8; text = `🎁 ${theme.name}宝藏房：抽卡碎片 +8。`;
  } else if (room.node === 'elite') {
    let buffed = 0;
    for (const e of state.enemies) if (roomAt(state, e.x, e.y) === room) { e.hp = e.maxHp = Math.round(e.maxHp * 1.5); e.atk += 2; buffed++; }
    p.shards += 4; text = `👹 精英房：这里的怪更凶（${buffed}只强化），先给碎片+4壮胆。打赢更赚。`;
  } else if (room.node === 'event') {
    const roll = state.rng();
    if (roll < 0.4) { p.luck++; text = '❓ 事件：捡到一枚四叶草，幸运+1。团团假装不是她放的。'; }
    else if (roll < 0.75) { p.skillPoints += 2; text = '❓ 事件：墙上有前人留下的加点心得，技能点+2。'; }
    else { const heal = Math.min(8, p.maxHp - p.hp); p.hp += heal; text = `❓ 事件：听见很远的呼噜声，心跳稳了，回血+${heal}。`; }
  } else if (room.node === 'battle') {
    text = `⚔️ ${theme.name}：${theme.fragment}。小心，这屋里有怪。`;
  } else if (room.node === 'stairs') {
    text = '✨ 下楼口到了。团团在下面等你，别回头。';
  }
  if (text) { state.lastNodeEvent = { node: room.node, theme: theme.id, text }; log(state, text); }
}
function checkRoomEntry(state) {
  const room = roomAt(state, state.player.x, state.player.y);
  if (!room) return;
  state.currentRoom = room.idx;
  if (state.visitedRooms.includes(room.idx)) return;
  state.visitedRooms.push(room.idx);
  nodeEvent(state, room);
}
// Tuantuan reshapes the map: opens a shortcut when you are hurt,
// bricks up a wall behind you when you are cruising. Connectivity kept.
function stairsReachable(state) {
  const seen = new Set([key(state.player.x, state.player.y)]);
  const q = [[state.player.x, state.player.y]];
  while (q.length) {
    const [x, y] = q.shift();
    if (state.grid[y][x] === T.STAIRS) return true;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (passable(state, nx, ny) && !seen.has(key(nx, ny))) { seen.add(key(nx, ny)); q.push([nx, ny]); }
    }
  }
  return false;
}
function tuantuanReshape(state) {
  if (state.over || state.turn - state.tuantuanWallTurn < 22 || state.turn < 22) return;
  const p = state.player;
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  if (p.hp <= p.maxHp * 0.4) {
    // Hurt: paw a shortcut through the nearest wall (within 3 cells) that
    // has open floor on its far side.
    const candidates = [];
    for (let y = Math.max(1, p.y - 3); y <= Math.min(H - 2, p.y + 3); y++)
      for (let x = Math.max(1, p.x - 3); x <= Math.min(W - 2, p.x + 3); x++) {
        if (state.grid[y][x] !== T.WALL) continue;
        const open = dirs.some(([dx, dy]) => state.grid[y + dy][x + dx] !== T.WALL);
        const near = dirs.some(([dx, dy]) => passable(state, x + dx, y + dy));
        if (open && near) candidates.push([Math.abs(x - p.x) + Math.abs(y - p.y), x, y]);
      }
    candidates.sort((a, b) => a[0] - b[0]);
    for (const [, x, y] of candidates) {
      {
        const bx = x, by = y;
        state.grid[y][x] = T.FLOOR; state.tuantuanWallTurn = state.turn;
        state.lastNodeEvent = { node: 'tuantuan-wall', text: '🐾 团团伸爪子拆了一面墙：「这边，近道。别死给我看。」' };
        log(state, state.lastNodeEvent.text); computeFOV(state); return;
      }
    }
  } else if (p.hp >= p.maxHp * 0.9) {
    // Cruising: brick up a floor tile behind the player (never sealing the stairs).
    const [dx, dy] = state.lastDir, x = p.x - dx * 2, y = p.y - dy * 2;
    if (x > 0 && y > 0 && x < W - 1 && y < H - 1 && state.grid[y][x] === T.FLOOR &&
        !enemyAt(state, x, y) && !state.items.some(it => it.x === x && it.y === y)) {
      state.grid[y][x] = T.WALL;
      if (!stairsReachable(state)) { state.grid[y][x] = T.FLOOR; return; }
      state.tuantuanWallTurn = state.turn;
      state.lastNodeEvent = { node: 'tuantuan-wall', text: '🐾 身后哗啦一声，团团砌了面墙：「走太顺了，给你加加难度。」' };
      log(state, state.lastNodeEvent.text); computeFOV(state);
    }
  }
}

function afterPlayerAction(state) {
  state.turn++;
  const p = state.player;
  p.cooldowns = p.cooldowns.map(c => Math.max(0, c - 1));
  state.dodgeCd = Math.max(0, state.dodgeCd - 1);
  const fb = state.enemies.find(e=>e.bossType==='tuantuan' && e.awake);
  if (fb && state.turn % 4 === 0) log(state, bossTaunt(state, fb));
  if (p.job && p.job.regen && state.turn % 20 === 0 && p.hp > 0 && p.hp < p.maxHp) { p.hp++; log(state, '躺平回血 +1 HP.'); }
  computeFOV(state);
  enemyTurn(state);
  // Timers tick after the enemy phase, so "2回合无敌" really covers
  // two enemy turns and buffs last their stated duration.
  if (state.invuln > 0) state.invuln--;
  if (p.temp.turns > 0 && --p.temp.turns === 0) { p.temp.atk = p.temp.def = p.temp.speed = 0; }
  if (p.tempLuck && p.tempLuck.turns > 0 && --p.tempLuck.turns === 0) p.tempLuck.amount = 0;
  if (!state.over) { checkRoomEntry(state); tuantuanReshape(state); }
  computeFOV(state);
}

// One card draw, shared by the paid draw action and the once-per-floor
// free-draw skill (which must not mint shards to pay for itself).
export const MAX_DRAWS_PER_FLOOR = 3;
function performDraw(state, free = false) {
  const p = state.player;
  state.drawsThisFloor = (state.drawsThisFloor || 0) + 1;
  const pityBefore = p.pity;
  const guaranteed = pityBefore >= 9; // 第10抽保底：必出 SR 或以上
  const effLuck = Math.min(12, totalStats(state).luck);
  const luckBoost = 1 + Math.max(-5, effLuck) * 0.16 + (p.job && p.job.pity ? p.pity * 0.25 : 0);
  let weights = Object.entries(RARITY).map(([r, v]) =>
    [r, v.weight * (r === 'SSR' || r === 'UR' ? Math.max(0.2, luckBoost) : r === 'SR' ? Math.max(0.4, 1 + (luckBoost - 1) / 2) : 1)]);
  if (guaranteed) weights = weights.filter(([r]) => ['SR','SSR','UR'].includes(r));
  let roll = state.rng() * weights.reduce((a, [, w]) => a + w, 0), rarity = guaranteed ? 'SR' : 'N';
  for (const [r, w] of weights) { if ((roll -= w) <= 0) { rarity = r; break; } }
  const pool = CARD_POOL.filter(c => c.rarity === rarity);
  const card = pool[Math.floor(state.rng() * pool.length)];
  const isNew = !p.cards.includes(card.id);
  const before = totalStats(state)[card.stat];
  if (card.stat==='luck') p.luck += card.amount;
  else { p.bonus[card.stat] += card.amount;
    if (card.stat==='hp') { p.maxHp += card.amount*6; p.hp = Math.min(p.maxHp, p.hp + card.amount*6); } }
  const after = totalStats(state)[card.stat];
  let dupBonus = 0;
  if (!isNew && !free) { dupBonus = 3; p.shards += dupBonus; }
  p.cards.push(card.id); p.skillPoints += card.points; state.lastCard = card;
  p.pity = (rarity === 'SR' || rarity === 'SSR' || rarity === 'UR') ? 0 : p.pity + 1;
  const totalsAfter = totalStats(state);
  state.lastDraw = { card, isNew, dupBonus, before, after, totalAfter: totalsAfter[card.stat],
    totalLabel: STAT_TOTAL_LABEL[card.stat], totals: totalsAfter,
    collection: new Set(p.cards).size, pity: p.pity, pityBefore, guaranteed,
    pityLeft: Math.max(0, 10 - p.pity), skillPoints: p.skillPoints, shards: p.shards,
    suggestion: card.points>=5 ? '点数多，先加攻击或幸运' : p.hp < p.maxHp*0.4 ? '血量偏低，建议先加生命' : '先补最弱属性，或攒着等Boss层' };
  log(state, `Drew [${rarity}] ${card.emoji} ${card.name} (${card.en}) — ${card.effectText}，+${card.points} skill points!`);
  return true;
}

// Snipe only locks a target the hero can actually see: within 8 cells,
// inside the FOV set, with clear line of sight. No through-wall sleep-kills.
export function snipeTarget(state) {
  const p = state.player;
  return state.enemies
    .filter(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 8 &&
      state.visible.has(e.x + ',' + e.y) && hasLOS(state, p.x, p.y, e.x, e.y))
    .sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) -
                    (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] || null;
}
export const floorLimited = sk => sk.kind === 'freedraw' || sk.kind === 'luck';
export const skillUsedThisFloor = (state, sk) => !!(state.skillFloorUses && state.skillFloorUses[sk.kind]);

// Returns true if the action consumed a turn.
export function act(state, action) {
  if (state.over) return false;
  state.lastHits = []; state.lastSkillFx = null;
  const p = state.player;
  if (action.type === 'wait') { state.idleTurns++; afterPlayerAction(state); return true; }
  if (action.type === 'openChest') {
    const chest = state.items.find(it=>it.type==='chest' && Math.abs(it.x-p.x)+Math.abs(it.y-p.y)<=1);
    if (!chest) { log(state,'附近没有宝箱。走近宝藏点再点它。'); return false; }
    openChest(state, chest); afterPlayerAction(state); return true;
  }
  if (action.type === 'dodge') {
    if (state.dodgeCd>0) { log(state,`闪避冷却中（${state.dodgeCd}回合）。`); return false; }
    const [dx,dy] = state.lastDir; let moved=0;
    for (let step=0; step<2; step++) {
      const nx=p.x+dx, ny=p.y+dy;
      if (!passable(state,nx,ny) || enemyAt(state,nx,ny)) break;
      p.x=nx; p.y=ny; moved++;
    }
    if (!moved) { log(state,'身后是墙，闪不开。'); state.wallHits++; return false; }
    state.dodgeCd=4; state.invuln=2; state.idleTurns=0;
    log(state,'💨 闪避翻滚！残影留在原地，接下来2个敌方回合的攻击会被躲开。');
    if (state.grid[p.y][p.x] === T.TRAP) {
      const dealt = 3 + state.floor; p.hp -= dealt; state.grid[p.y][p.x] = T.FLOOR;
      log(state, `翻滚压中尖刺陷阱！你受到 ${dealt} 点伤害。`);
      if (p.hp <= 0) { p.hp = 0; state.over = true; state.deaths++; log(state, 'The trap claims you. 团团会把你勾回本层入口。'); computeFOV(state); return true; }
    }
    pickup(state); afterPlayerAction(state); return true;
  }
  if (action.type === 'potion') {
    if (p.potions <= 0) { log(state, 'No potions left!'); return false; }
    if (p.hp >= p.maxHp) { log(state, 'Already at full health.'); return false; }
    p.potions--; const healed = Math.min(14, p.maxHp - p.hp); p.hp += healed;
    log(state, `You drink a potion and recover ${healed} HP.`);
    afterPlayerAction(state); return true;
  }
  if (action.type === 'descend') {
    if (state.floor >= MAX_FLOOR) { log(state, 'Floor 30 is the deepest. Slay the Vault Warden to win.'); return false; }
    if (state.grid[p.y][p.x] !== T.STAIRS) { log(state, 'No stairs here. Find the > tile.'); return false; }
    enterFloor(state, state.floor + 1);
    log(state, `You descend to floor ${state.floor}. The dark gets hungrier…`);
    state.turn++; return true;
  }
  if (action.type === 'draw') {
    if ((state.drawsThisFloor || 0) >= MAX_DRAWS_PER_FLOOR) {
      log(state, `卡池每层最多抽${MAX_DRAWS_PER_FLOOR}张，这层已经抽满啦。下楼再抽，别在一层刷成无敌。`); return false; }
    if (p.shards < 10) { log(state, 'Not enough shards to draw (need 10). Kill monsters to earn shards.'); return false; }
    p.shards -= 10;
    return performDraw(state);
  }
  if (action.type === 'allocate') {
    const stat = action.stat;
    if (p.skillPoints <= 0) { log(state, '技能点不够啦。抽卡（10碎片）或打怪攒碎片再来加点。'); return false; }
    if (stat !== 'luck' && !(stat in p.bonus)) return false;
    const totalBefore = totalStats(state)[stat];
    p.skillPoints--;
    if (stat === 'luck') p.luck++;
    else { p.bonus[stat]++; if (stat === 'hp') { p.maxHp += 6; p.hp = Math.min(p.maxHp, p.hp + 6); } }
    const totalAfter = totalStats(state)[stat];
    state.lastAlloc = { stat, label: STAT_TOTAL_LABEL[stat], totalBefore, totalAfter, skillPoints: p.skillPoints };
    log(state, `✨ 加点成功：${STAT_TOTAL_LABEL[stat]} ${totalBefore} → ${totalAfter}（剩余技能点 ${p.skillPoints}）。`);
    return true;
  }

  if (action.type === 'skill') {
    const sk = p.job && p.job.skills[action.index];
    if (!sk) return false;
    if (p.cooldowns[action.index] > 0) { log(state, `${sk.name} 还在冷却（${p.cooldowns[action.index]}回合）。`); return false; }
    if (floorLimited(sk) && skillUsedThisFloor(state, sk)) {
      log(state, `${sk.name}：每层只能用1次，这层已经用过啦。下楼再说，别挂机刷。`); return false; }
    if (sk.kind === 'freedraw' && (state.drawsThisFloor || 0) >= MAX_DRAWS_PER_FLOOR) {
      log(state, `${sk.name}：这层已经抽满${MAX_DRAWS_PER_FLOOR}张啦，免费抽也算。下楼再用。`); return false; }
    // Strict logic: a skill that cannot do anything does not eat its cooldown.
    if (sk.kind === 'heal' && p.hp >= p.maxHp) { log(state, `${sk.name}：血是满的，现在用浪费。`); return false; }
    if (sk.kind === 'blast' && !state.enemies.some(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 2)) {
      log(state, `${sk.name}：两格内没有敌人，先走近再放。`); return false; }
    if (sk.kind === 'snipe' && !snipeTarget(state)) {
      log(state, `${sk.name}：视野内8格没有能瞄准的敌人（隔墙的不算），先走近看清再放。`); return false; }
    p.cooldowns[action.index] = sk.cd;
    if (floorLimited(sk)) state.skillFloorUses[sk.kind] = true;
    state.lastSkillFx = { name:sk.name, kind:sk.kind, fx:sk.fx, x:p.x, y:p.y };
    log(state, `${sk.emoji} ${sk.name}！${sk.desc}`);
    if (sk.kind === 'heal') { const h = Math.min(sk.power, p.maxHp - p.hp); p.hp += h; log(state, `Recovered ${h} HP.`); }
    else if (sk.kind === 'luck') { p.tempLuck = { amount: sk.power, turns: sk.turns || 6 }; log(state, `临时幸运 +${sk.power}（${sk.turns || 6}回合），现在总幸运 ${totalStats(state).luck}。`); }
    else if (sk.kind === 'buff') { p.temp[sk.stat] += sk.power; p.temp.turns = Math.max(p.temp.turns, sk.turns); }
    else if (sk.kind === 'freedraw') { performDraw(state, true); }
    else if (sk.kind === 'blast' || sk.kind === 'snipe') {
      let targets = state.enemies.filter(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 2);
      if (sk.kind === 'snipe') { const t = snipeTarget(state); targets = t ? [t] : []; }
      if (!targets.length) log(state, '...but nobody was in range. Awkward.');
      for (const e of targets) {
        e.awake = true;
        const dealt = Math.max(1, sk.power - e.def); e.hp -= dealt;
        state.lastHits.push({ x:e.x, y:e.y, kind:e.kind, bossType:e.bossType||null, name:e.name, damage:dealt,
          crit:false, killed:e.hp<=0, source:'skill', skillName:sk.name, fx:sk.fx, hitFx:enemyHitFx(e), fromX:p.x, fromY:p.y });
        log(state, `${sk.name} hits the ${e.name} for ${dealt}.`);
        if (e.hp <= 0) { state.enemies = state.enemies.filter(x => x !== e); p.kills++;
          p.shards += e.kind === 'boss' ? 20 : killShards(state);
          log(state, `The ${e.name} dies. +${e.xp} XP.`); gainXp(state, e.xp);
          if (e.kind === 'boss' && state.floor >= MAX_FLOOR) { state.won = true; state.over = true; log(state, '团团摘下歪掉的皇冠：「醒啦！」你睁开眼，病房的灯很亮，枕边有只猫。YOU WIN — 你醒过来了。'); } }
      }
    }
    if (!state.over) afterPlayerAction(state);
    return true;
  }
  if (action.type === 'move') {
    const nx = p.x + action.dx, ny = p.y + action.dy;
    const e = enemyAt(state, nx, ny);
    if (e) { playerAttack(state, e); if (!state.over) afterPlayerAction(state); return true; }
    if (!passable(state, nx, ny)) { state.wallHits++; return false; }
    p.x = nx; p.y = ny; state.lastDir=[action.dx,action.dy]; state.idleTurns=0;
    if (state.grid[ny][nx] === T.TRAP) {
      const dealt = 3 + state.floor; p.hp -= dealt;
      log(state, `A spike trap! You take ${dealt} damage.`);
      state.grid[ny][nx] = T.FLOOR;
      if (p.hp <= 0) { p.hp = 0; state.over = true; state.deaths++; log(state, 'The trap claims you. 团团会把你勾回本层入口。'); computeFOV(state); return true; }
    }
    pickup(state);
    if (state.grid[ny][nx] === T.STAIRS) log(state, 'Stairs down. Press > (Shift+.) or the Descend button.');
    afterPlayerAction(state); return true;
  }
  return false;
}

// Single source of truth for "can this button do anything right now".
// UI greys out disabled actions and Tuantuan speaks the reason; core act()
// refuses the same actions, so display and logic can never disagree.
export function actionState(state) {
  const p = state.player;
  const foe = state.enemies.find(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1);
  const chest = state.items.find(it => it.type === 'chest' && Math.abs(it.x - p.x) + Math.abs(it.y - p.y) <= 1);
  const no = reason => ({ enabled:false, reason });
  const yes = { enabled:true, reason:'' };
  return {
    draw: (state.drawsThisFloor || 0) >= MAX_DRAWS_PER_FLOOR
      ? no(`卡池每层最多抽${MAX_DRAWS_PER_FLOOR}张，这层抽满啦。碎片留着下楼再抽，团团盯着你呢。`)
      : p.shards >= 10 ? yes : no(`碎片不够啦，抽卡要10个，你只有${p.shards}个。打怪或开宝箱补，别盯着卡池发呆。`),
    allocate: p.skillPoints > 0 ? yes : no('技能点是0啦。先抽卡（10碎片）或打怪攒碎片，团团陪你攒。'),
    attack: foe ? yes : no('旁边没怪，挥空啦。走近了再按攻击，或者直接撞上去也行。'),
    potion: p.potions <= 0 ? no('药水用完啦。去小卖部或开宝箱补，别残血硬撑。')
      : p.hp >= p.maxHp ? no('血是满的，现在喝药浪费。等挨一下再喝，听话。') : yes,
    descend: state.floor >= MAX_FLOOR ? no('这已经是第30层啦。打赢团团，才能醒过来。')
      : state.grid[p.y][p.x] !== T.STAIRS ? no('脚下没有下楼口。找到发光的楼梯格再按，路线面板有提示。') : yes,
    dodge: state.dodgeCd > 0 ? no(`闪避还在冷却，${state.dodgeCd}回合后才能翻滚。先走位，别站着挨打。`) : yes,
    chest: chest ? yes : no('附近没有宝箱。走近宝藏点，头上冒感叹号了再点它。'),
    skills: p.job.skills.map((sk, i) =>
      p.cooldowns[i] > 0 ? no(`${sk.name}还在冷却，${p.cooldowns[i]}回合后能用。先用普攻，${p.job.attack.name}也很好用。`)
      : floorLimited(sk) && skillUsedThisFloor(state, sk)
        ? no(`${sk.name}每层只能用1次，这层已经用过啦。下楼再用，别挂机刷。`)
      : sk.kind === 'freedraw' && (state.drawsThisFloor || 0) >= MAX_DRAWS_PER_FLOOR
        ? no(`${sk.name}：这层已经抽满${MAX_DRAWS_PER_FLOOR}张啦，免费抽也算。下楼再用。`)
      : sk.kind === 'heal' && p.hp >= p.maxHp ? no(`${sk.name}是回血的，你血是满的，现在用浪费。`)
      : sk.kind === 'blast' && !state.enemies.some(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 2)
        ? no(`${sk.name}要打两格内的怪，附近没怪。走近了再放，别对着空气放大招。`)
      : sk.kind === 'snipe' && !snipeTarget(state)
        ? no(`${sk.name}要瞄准视野内8格、没被墙挡住的怪。现在没有这种目标，走近看清再放。`)
      : yes),
  };
}

export function serialize(state) {
  const { rng, explored, visible, guideUsed, ...rest } = state;
  return JSON.stringify({ ...rest, explored: [...explored] });
}
