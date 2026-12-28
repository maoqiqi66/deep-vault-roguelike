import { chromium } from '/home/hatch/workspace/guanmo-studio/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const html = fs.readFileSync('index.html', 'utf8');
const browser = await chromium.launch({ headless: true, executablePath: '/home/hatch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.route('http://dv.local/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await page.goto('http://dv.local/', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const zhCount = () => page.evaluate(() => {
  const t = document.body.innerText.replace(/中文/g, '');
  return { zh: (t.match(/[\u4e00-\u9fff]/g) || []).length, sample: t.split('\n').filter(l => /[\u4e00-\u9fff]/.test(l)).slice(0, 8), build: t.includes('v2026.12.28-2310'), langbtn: document.getElementById('langbtn')?.textContent };
});
console.log('start EN:', JSON.stringify(await zhCount()));
await page.screenshot({ path: 'review/fix2310-start-en-mobile.png' });
await page.tap('#startdraw');
await page.waitForSelector('#jobconfirm', { timeout: 15000 });
await page.waitForTimeout(500);
console.log('confirm EN:', JSON.stringify(await zhCount()));
console.log('confirm text:', await page.evaluate(() => document.getElementById('overlay-card').innerText.replace(/\n+/g, ' | ').slice(0, 600)));
await page.screenshot({ path: 'review/fix2310-confirm-en-mobile.png' });
await page.tap('#jobconfirm');
await page.waitForTimeout(700);
if (await page.locator('#floorintro-ok').count()) { console.log('floorintro:', await page.evaluate(() => document.getElementById('floorintro').innerText.replace(/\n+/g,' | ').slice(0,400))); await page.tap('#floorintro-ok'); }
await page.waitForTimeout(400);
console.log('ingame EN:', JSON.stringify(await zhCount()));
const box = await page.locator('#game').boundingBox();
for (let i = 0; i < 4; i++) { await page.touchscreen.tap(box.x + box.width * (0.55 + i * 0.1), box.y + box.height * 0.5); await page.waitForTimeout(700); }
console.log('after walk:', await page.evaluate(() => [state.turn, state.floor, state.player.hp, state.player.job.name]));
console.log('walk EN:', JSON.stringify(await zhCount()));
await page.screenshot({ path: 'review/fix2310-game-en-mobile.png' });
// toggle to Chinese
await page.tap('#langbtn'); await page.waitForTimeout(500);
console.log('toggled ZH:', JSON.stringify(await zhCount()));
await page.screenshot({ path: 'review/fix2310-game-zh-mobile.png' });
// back to English
await page.tap('#langbtn'); await page.waitForTimeout(500);
console.log('back EN:', JSON.stringify(await zhCount()));
console.log('errors:', errors);
await browser.close();
