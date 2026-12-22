const assert = require('node:assert/strict');
const { chromium } = require(process.argv[2]);
(async () => {
 const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
 try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await page.addInitScript(() => { const add=window.addEventListener.bind(window); window.addEventListener=(type,listener,options)=>{if(type==='storage')return;add(type,listener,options)}; localStorage.setItem('web-scratch.editor.v1',JSON.stringify({files:[{id:'button-test',name:'index.html',content:'<!doctype html><html><body style="margin:0;min-height:800px"></body></html>'}],folders:[],activeId:'button-test',settings:{fontSize:14,indentSize:2,lineNumbers:true,advancedProperties:true,advancedUnits:false,dragAlignment:true,friendlyElementNames:true}})); });
  await page.goto('http://localhost:5173/');
  page.setDefaultTimeout(5000);
  const addButton=page.locator('[data-add-tag="button"]');
  await addButton.evaluate(el => el.click());
  const frame=page.frameLocator('#project-frame');
  const button=frame.locator('button[data-workspace-element]');
  await button.waitFor();
  assert.equal(await button.innerText(),'Button');
  assert.equal(await button.getAttribute('type'),'button');
  assert.equal(await button.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(49, 88, 184)');
  assert.equal(await frame.getByRole('button',{name:'Resize width and height'}).count(),1,'new canvas button should be selected and resizable');
  assert.equal(await frame.getByRole('button',{name:'Resize width and height'}).count(),1,'canvas button should be selectable and resizable');
  const start=await button.boundingBox();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(220);
  const moved=await button.boundingBox();
  assert.ok(moved.y>start.y,'canvas button should move with arrow keys');
  console.log('PASS: button inserts with safe defaults and is selectable/movable');
 } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});