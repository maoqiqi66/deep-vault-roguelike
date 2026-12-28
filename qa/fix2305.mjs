import { chromium } from '/home/hatch/workspace/guanmo-studio/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const html = fs.readFileSync('index.html', 'utf8');
const browser = await chromium.launch({ headless: true, executablePath: '/home/hatch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome',
  args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.route('http://dv.local/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await page.goto('http://dv.local/', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
console.log('build 2305:', await page.evaluate(() => document.body.innerText.includes('v2026.12.28-2305')));
await page.tap('#startdraw');
await page.waitForSelector('#jobconfirm', { timeout: 15000 });
await page.waitForTimeout(500);
const confirm = await page.evaluate(() => {
  const card = document.getElementById('overlay-card');
  return { text: card.innerText.replace(/\n+/g, ' | '),
    canvases: card.querySelectorAll('canvas').length,
    imgs: card.querySelectorAll('img.portrait-img').length,
    skills: [...card.querySelectorAll('.skill')].map(e => e.innerText),
    stats: [...card.querySelectorAll('.statline')].map(e => e.innerText) };
});
console.log('confirm canvases/imgs:', confirm.canvases, confirm.imgs);
console.log('confirm stats:', confirm.stats.join(' / '));
console.log('confirm skills:', confirm.skills.join(' || '));
await page.screenshot({ path: 'review/fix2305-confirm-mobile.png' });
await page.tap('#jobconfirm');
await page.waitForTimeout(600);
const introOk = await page.locator('#floorintro-ok').count();
if (introOk) await page.tap('#floorintro-ok');
console.log('bgm floor1:', await page.evaluate(() => [bgmDesired, bgmPlaying, document.getElementById('bgmname').textContent, ac && ac.state]));
const box = await page.locator('#game').boundingBox();
for (let i = 0; i < 3; i++) { await page.touchscreen.tap(box.x + box.width * 0.7, box.y + box.height * 0.5); await page.waitForTimeout(650); }
console.log('after walk:', await page.evaluate(() => [state.turn, state.floor, state.player.hp]));
for (const f of [11, 21]) {
  await page.evaluate(fl => { enterFloor(state, fl); state.player.hp = state.player.maxHp;
    state.enemies = state.enemies.filter(e => e.kind !== 'boss'); computeFOV(state); renderHud(); }, f);
  await page.waitForTimeout(400);
  console.log('bgm floor' + f + ':', await page.evaluate(() => [bgmDesired, bgmPlaying, document.getElementById('bgmname').textContent]));
}
// Boss phases on floor 10
await page.evaluate(() => { enterFloor(state, 10); state.player.hp = state.player.maxHp;
  const boss = state.enemies.find(e => e.kind === 'boss');
  boss.x = state.player.x + 2; boss.y = state.player.y; state.grid[boss.y][boss.x] = T.FLOOR;
  computeFOV(state); renderHud(); });
await page.waitForTimeout(400);
for (const frac of [0.9, 0.5, 0.2]) {
  await page.evaluate(fr => { const boss = state.enemies.find(e => e.kind === 'boss');
    boss.hp = Math.max(1, Math.floor(boss.maxHp * fr)); computeFOV(state); renderHud(); }, frac);
  await page.waitForTimeout(400);
  console.log('boss hp frac ' + frac + ':', await page.evaluate(() =>
    [bgmDesired, bgmPlaying, document.getElementById('bgmname').textContent,
     document.querySelector('#bossbar span').textContent]));
}
await page.screenshot({ path: 'review/fix2305-boss-phase3-mobile.png' });
// mute gates BGM
await page.evaluate(() => document.getElementById('mute').click());
console.log('muted gain:', await page.evaluate(() => [isMuted(), bgmGain && bgmGain.gain.value]));
await page.evaluate(() => document.getElementById('mute').click());
console.log('unmuted gain:', await page.evaluate(() => [isMuted(), bgmGain && bgmGain.gain.value, bgmPlaying]));
console.log('errors:', errors);
await browser.close();
