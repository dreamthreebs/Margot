import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {startServer} from './server.mjs';
const srv=await startServer(0),srv2=await startServer(0),base=`http://127.0.0.1:${srv.port}`,base2=`http://127.0.0.1:${srv2.port}`,dir=mkdtempSync(join(tmpdir(),'duet-nav-'));
const ext=resolve(import.meta.dirname,'../../extension');
const ctx=await chromium.launchPersistentContext(dir,{channel:'chromium',headless:true,args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let [sw]=ctx.serviceWorkers();if(!sw)sw=await ctx.waitForEvent('serviceworker');await pause(500);
 await sw.evaluate(()=>PT.saveSettings({activeProviderId:'mock'}));
 const page=await ctx.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/nav-a.html');
 const tabId=await sw.evaluate(async url=>(await chrome.tabs.query({})).find(t=>t.url===url).id,page.url());
 await sw.evaluate(id=>PT_toggleTab(id,{}),tabId);
 const pane=r=>page.frameLocator(`iframe#${r}`);
 const settled=async(url)=>{
  await page.waitForURL(url);await page.locator('#ask').waitFor();
  await page.waitForFunction(url=>{const s=document.querySelector('pt-split-root')?.shadowRoot;return ['L','R'].every(r=>{try{return s?.getElementById(r).contentWindow.location.href===url;}catch{return false;}});},url);
  await pane('R').locator('body').filter({hasText:'【'}).waitFor();
 };
 const back=async(url)=>{await sw.evaluate(id=>chrome.tabs.goBack(id),tabId);await settled(url);};
 const forward=async(url)=>{await sw.evaluate(id=>chrome.tabs.goForward(id),tabId);await settled(url);};
 const length=()=>page.evaluate(()=>history.length);
 await settled(base+'/nav-a.html');const initial=await length();
 await pane('L').locator('#to-b').click();await settled(base+'/nav-b.html');assert.equal(await length(),initial+1);assert.equal(await page.title(),'Navigation B');
 await pane('R').locator('#to-c').click();await settled(base+'/nav-c.html');assert.equal(await length(),initial+2);
 await back(base+'/nav-b.html');await back(base+'/nav-a.html');await forward(base+'/nav-b.html');await forward(base+'/nav-c.html');
 assert.equal(await length(),initial+2);console.log('✔ 左右链接均为真实导航；一页一条历史；连续后退/前进正确');
 await page.reload();await settled(base+'/nav-c.html');assert.equal(await length(),initial+2);console.log('✔ 刷新后自动恢复左右对读');
 await pane('R').locator('#anchor').click();await settled(base+'/nav-c.html#section');assert.equal(await length(),initial+3);
 for(const r of ['L','R'])assert.ok(await pane(r).locator('#section').evaluate(n=>Math.abs(n.getBoundingClientRect().top)<100));
 await back(base+'/nav-c.html');await forward(base+'/nav-c.html#section');assert.equal(await length(),initial+3);console.log('✔ 页内锚点两侧同步且不产生额外子框架历史');
 const newPagePromise=ctx.waitForEvent('page');await pane('L').locator('#new-tab').click();const child=await newPagePromise;await child.waitForLoadState();assert.ok(child.url().endsWith('/nav-c.html'));assert.equal(page.url(),base+'/nav-c.html#section');await child.close();console.log('✔ 新标签页链接保留原有行为');
 await pane('L').locator('#cross').evaluate((n,u)=>n.href=u,base2+'/nav-b.html');await pane('L').locator('#cross').click();await settled(base2+'/nav-b.html');
 await back(base+'/nav-c.html#section');await forward(base2+'/nav-b.html');console.log('✔ 跨站导航、浏览器返回与前进保持对读');
 // Closing must opt out for future documents, including entries restored by BFCache.
 await page.locator('#close').click();await page.locator('pt-split-root').waitFor({state:'detached'});
 await page.locator('#to-a').click();await page.waitForURL(base2+'/nav-a.html');await pause(300);assert.equal(await page.locator('pt-split-root').count(),0);
 await sw.evaluate(id=>chrome.tabs.goBack(id),tabId);await page.waitForURL(base2+'/nav-b.html');await pause(300);assert.equal(await page.locator('pt-split-root').count(),0);
 assert.deepEqual(errors,[]);console.log('✔ 关闭对读后不再自动开启；无页面脚本错误');
}finally{await ctx.close();srv.close();srv2.close();rmSync(dir,{recursive:true,force:true});}
