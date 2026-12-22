// Run against the dev server with Playwright and a Chromium executable:
// node tools/check-resize-after-out-of-bounds.cjs <playwright-package> <browser-executable>
const assert = require('node:assert/strict');
const { chromium } = require(process.argv[2] || 'playwright');

(async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
    try {
        const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
        page.setDefaultTimeout(7000);
        await page.addInitScript(() => localStorage.setItem('web-scratch.editor.v1', JSON.stringify({
            files: [{
                id: 'resize-test',
                name: 'index.html',
                content: '<!doctype html><html><head></head><body style="margin:0;min-height:800px"><div style="position:relative;width:360px;height:120px;overflow:visible"><video aria-label="resize regression video" style="position:absolute;left:20px;top:10px;width:220px;height:90px" poster="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22220%22 height=%2290%22%3E%3Crect width=%22220%22 height=%2290%22 fill=%22%23abc%22/%3E%3C/svg%3E"></video><img alt="resize regression image" style="position:absolute;left:250px;top:10px;width:100px;height:80px" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="></div></body></html>',
            }],
            folders: [],
            activeId: 'resize-test',
            settings: { fontSize: 14, indentSize: 2, lineNumbers: true, advancedProperties: true, advancedUnits: false, dragAlignment: true, friendlyElementNames: true },
        })));
        await page.goto('http://127.0.0.1:5173/');
        const canvas = page.frameLocator('#project-frame');
        const video = canvas.locator('video');
        await video.waitFor();
        assert.equal(await video.evaluate(el => getComputedStyle(el).maxHeight), 'none', 'video should not inherit a parent-derived max-height');
        await video.click({ position: { x: 60, y: 35 } });
        const badge = canvas.locator('[data-editor-drag-handle]');
        const videoBadgeBox = await badge.boundingBox();
        const videoBox = await video.boundingBox();
        assert.ok(Math.abs(videoBadgeBox.x - videoBox.x) < 2, `video tag should follow its element horizontally (${videoBadgeBox.x}px vs ${videoBox.x}px)`);
        console.log('PASS: video tag stays attached to the video edge');
        const initialHeight = (await video.boundingBox()).height;

        async function checkOffscreenResize(top, pointerId, label) {
            await page.reload();
            const frame = page.frameLocator('#project-frame');
            const item = frame.locator('video');
            await item.waitFor();
            const startHeight = (await item.boundingBox()).height;
            await item.click({ position: { x: 60, y: 35 } });
            await item.evaluate((el, value) => {
                el.style.top = `${value}px`;
                el.ownerDocument.defaultView.dispatchEvent(new Event('resize'));
            }, top);
            const handle = frame.getByRole('button', { name: 'Resize height only' });
            await handle.waitFor();
            const box = await handle.boundingBox();
            const frameHeight = await item.evaluate(el => el.ownerDocument.documentElement.clientHeight);
            assert.ok(box.y >= 0 && box.y + box.height <= frameHeight, `${label}: resize handle should stay visible`);
            const visibility = await handle.evaluate((node, id) => {
                const box = node.getBoundingClientRect();
                const common = { bubbles: true, cancelable: true, pointerId: id, pointerType: 'mouse', isPrimary: true, button: 0, clientX: box.left + box.width / 2 };
                node.dispatchEvent(new PointerEvent('pointerdown', { ...common, buttons: 1, clientY: box.top + box.height / 2 }));
                const labels = ['Resize width and height', 'Resize width only', 'Resize height only'];
                const during = labels.map(label => getComputedStyle(document.querySelector(`[aria-label="${label}"]`)).visibility);
                document.dispatchEvent(new PointerEvent('pointermove', { ...common, buttons: 1, clientY: box.top + box.height / 2 + 100 }));
                document.dispatchEvent(new PointerEvent('pointerup', { ...common, buttons: 0, clientY: box.top + box.height / 2 + 100 }));
                const after = labels.map(label => getComputedStyle(document.querySelector(`[aria-label="${label}"]`)).visibility);
                return { during, after };
            }, pointerId);
            assert.deepEqual(visibility.during, ['hidden', 'hidden', 'hidden'], 'all resize arrows should hide during resizing');
            assert.deepEqual(visibility.after, ['visible', 'visible', 'visible'], 'resize arrows should return after resizing');
            await page.waitForTimeout(350);
            const endHeight = await item.evaluate(el => el.getBoundingClientRect().height);
            assert.ok(endHeight >= startHeight + 80, `${label}: expected height to grow, got ${startHeight}px -> ${endHeight}px`);
            console.log(`PASS: ${label} video can be resized vertically and keeps the new height`);
        }

        await checkOffscreenResize(-400, 71, 'above-parent');
        await checkOffscreenResize(160, 72, 'below-parent');
        await page.reload();
        const image = page.frameLocator('#project-frame').locator('img');
        await image.waitFor();
        assert.equal(await image.evaluate(el => getComputedStyle(el).maxHeight), 'none', 'image should not inherit a parent-derived max-height');
        console.log('PASS: image has no renderer-imposed vertical cap');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
