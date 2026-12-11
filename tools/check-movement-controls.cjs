// Run against the dev server with Playwright and a Chromium executable:
// node tools/check-movement-controls.cjs <playwright-package> <browser-executable>
const assert = require('node:assert/strict');
const { chromium } = require(process.argv[2] || 'playwright');

(async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
    try {
        const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
        const input = await page.context().newCDPSession(page);
        const movePointer = (x, y) => input.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
        page.setDefaultTimeout(5000);
        await page.addInitScript(() => localStorage.setItem('web-scratch.editor.v1', JSON.stringify({
            files: [{ id: 'test', name: 'index.html', content: '<!doctype html><html><head></head><body style="margin:0;min-height:800px"><div style="width:100px;height:80px;background:lightblue">Movement test</div></body></html>' }],
            folders: [], activeId: 'test',
            settings: { fontSize: 14, indentSize: 2, lineNumbers: true, advancedProperties: true, advancedUnits: false },
        })));
        await page.goto('http://127.0.0.1:5173/');
        const canvas = page.frameLocator('#project-frame');
        const element = canvas.getByText('Movement test', { exact: true });
        const overlay = canvas.locator('[data-editor-overlay]');
        await element.click();
        assert.equal(await overlay.count(), 1);
        console.log('Selected test element');
        await page.keyboard.down('ArrowDown');
        await page.waitForTimeout(700);
        assert.equal(await overlay.count(), 0);
        await page.keyboard.down('ArrowDown');
        await page.waitForTimeout(120);
        assert.equal(await overlay.count(), 0);
        await page.keyboard.up('ArrowDown');
        await overlay.waitFor();
        await page.waitForTimeout(300);
        assert.equal(await element.evaluate(el => el.getBoundingClientRect().top), 16);
        console.log('PASS: held key, repeat gap, release, saved movement');
        await page.reload();
        await element.click();
        let box = await element.boundingBox();
        await page.mouse.move(box.x + 30, box.y + 30);
        await page.mouse.down();
        await movePointer(box.x + 130, box.y + 130);
        assert.equal(await overlay.count(), 0);
        await page.waitForTimeout(500);
        assert.equal(await overlay.count(), 0);
        await page.mouse.up();
        await overlay.waitFor();
        await page.waitForTimeout(300);
        assert.equal(await element.evaluate(el => el.getBoundingClientRect().left), 100);
        console.log('PASS: mouse drag, pause, drop, restored controls');
        await page.reload();
        await element.click();
        box = await element.boundingBox();
        await page.mouse.move(box.x + 30, box.y + 30);
        await page.mouse.down();
        await movePointer(box.x + 60, box.y + 60);
        assert.equal(await overlay.count(), 0);
        await element.dispatchEvent('pointercancel', { pointerId: 1 });
        await page.mouse.up();
        assert.equal(await overlay.count(), 1);
        assert.equal(await element.evaluate(el => el.getBoundingClientRect().left), 0);
        console.log('PASS: canceled drag restores controls and position');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
