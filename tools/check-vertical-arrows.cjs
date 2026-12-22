const assert = require('node:assert/strict');
const { chromium } = require(process.argv[2]);
(async () => {
 const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
 try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await page.addInitScript(() => { const add = window.addEventListener.bind(window); window.addEventListener = (type, listener, options) => { if (type === 'storage') return; add(type, listener, options); }; localStorage.setItem('web-scratch.editor.v1', JSON.stringify({ files: [{ id: 'arrows', name: 'index.html', content: '<!doctype html><html><body style="margin:0;min-height:800px"><video style="width:220px;height:90px"></video></body></html>' }], folders: [], activeId: 'arrows', settings: { fontSize: 14, indentSize: 2, lineNumbers: true, advancedProperties: true, advancedUnits: false, dragAlignment: true, friendlyElementNames: true } })); });
  await page.goto('http://localhost:5173/');
  const frame = page.frameLocator('#project-frame');
  const video = frame.locator('video');
  await video.click();
  async function move(key) {
   const before = await video.evaluate(el => el.getBoundingClientRect().top);
   await page.keyboard.press(key);
   await page.waitForTimeout(250);
   return { before, after: await video.evaluate(el => el.getBoundingClientRect().top) };
  }
  let result = await move('ArrowDown'); assert.ok(result.after > result.before, `ArrowDown should move down: ${JSON.stringify(result)}`);
  result = await move('ArrowUp'); assert.ok(result.after < result.before, `ArrowUp should move up: ${JSON.stringify(result)}`);
  await video.evaluate(el => { el.style.setProperty('top', '-400px', 'important'); });
  result = await move('ArrowDown'); assert.ok(result.after > result.before, `ArrowDown should recover from above-parent position: ${JSON.stringify(result)}`);
  await video.evaluate(el => { el.style.setProperty('top', '1000px', 'important'); });
  result = await move('ArrowUp'); assert.ok(result.after < result.before, `ArrowUp should recover from below-parent position: ${JSON.stringify(result)}`);
  console.log('PASS: ArrowUp and ArrowDown work normally and recover from both out-of-bounds positions');
 } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });