// Keep an old reader alive after Chrome reloads the extension, then scroll/mutate it.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {startServer} from './server.mjs';
const profile=mkdtempSync(join(tmpdir(),'margot-invalidation-'));
const ext=resolve(import.meta.dirname,'../../extension');
const server=await startServer(0),base=`http://127.0.0.1:${server.port}`;
const ctx=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try {
 let [sw]=ctx.serviceWorkers();if(!sw)sw=await ctx.waitForEvent('serviceworker');
 await sw.evaluate(()=>PT.saveSettings({activeProviderId:'mock',uiLang:'zh'}));
 const page=await ctx.newPage();page.setDefaultTimeout(15000);
 const cdp=await ctx.newCDPSession(page),exceptions=[];
 await cdp.send('Runtime.enable');
 cdp.on('Runtime.exceptionThrown',e=>exceptions.push(e.exceptionDetails.exception?.description || e.exceptionDetails.text));
 await page.goto(base+'/nav-a.html');
 const tabId=await sw.evaluate(async url=>(await chrome.tabs.query({})).find(t=>t.url===url).id,page.url());
 const opened=await sw.evaluate(id=>PT_toggleTab(id,{}),tabId);assert.equal(opened.ok,true,JSON.stringify(opened));
 await page.locator('#ask').waitFor();
 await page.waitForFunction(()=>document.querySelector('pt-split-root').shadowRoot.querySelector('#R').contentDocument?.documentElement.hasAttribute('data-pt-translated'));
 const right=page.frames().find(f=>f.name().startsWith('__pt:R:'));
 await right.waitForFunction(()=>document.body.innerText.includes('【'));
 const extensionId=new URL(sw.url()).host;
 const manager=await ctx.newPage();await manager.goto('chrome://extensions/');
 await manager.locator('extensions-manager').evaluate(n=>n.shadowRoot.querySelector('extensions-toolbar').shadowRoot.querySelector('#devMode').click());
 const nextWorker=ctx.waitForEvent('serviceworker');
 await manager.locator(`extensions-item#${extensionId}`).locator('#dev-reload-button').click();sw=await nextWorker;
 // Do not toggle or refresh the reader: this is the gap in the original lifecycle test.
 await right.evaluate(()=>{
  const p=document.createElement('p');p.textContent='New scientific evidence added after extension reload.';document.body.prepend(p);
  window.scrollTo(0,500);document.dispatchEvent(new Event('scroll'));
 });
 await page.waitForTimeout(3500); // Cover the pane's periodic scan and pending mutation/cache callbacks.
 assert.deepEqual(exceptions,[]);
 await page.locator('#refreshRuntime').waitFor({state:'visible'});
 assert.match(await page.locator('#status').textContent(),/刷新|refresh/i);
 assert.equal(await page.locator('#ask').isDisabled(),true);
 // Further changes must remain inert, rather than retrying invalid extension APIs.
 await right.evaluate(()=>{document.body.append(document.createTextNode(' More evidence.'));window.scrollTo(0,1000);});
 await page.waitForTimeout(1800);assert.deepEqual(exceptions,[]);
 await Promise.all([page.waitForEvent('load'),page.locator('#refreshRuntime').click()]);
 // Chrome clears storage.session on extension reload; reopening is an explicit toolbar action.
 assert.equal((await sw.evaluate(id=>PT_toggleTab(id,{resume:true}),tabId)).ok,true);
 await page.locator('#ask').waitFor();
 await page.waitForFunction(()=>!document.querySelector('pt-split-root').shadowRoot.querySelector('#ask').disabled);
 assert.equal(await page.locator('#refreshRuntime').isVisible(),false);
 assert.deepEqual(exceptions,[]);
 console.log('✔ 扩展重载后保留旧页、滚动及改写内容不抛异常；显示刷新提示；刷新后重新开启恢复阅读');
 // Exercise Chrome's other invalidation shape: an API still exists but throws
 // synchronously (or rejects) before the next runtime-id check notices it.
 for (const reject of [false,true]) {
  const frame=page.frames().find(f=>f.name().startsWith('__pt:R:'));
  await frame.waitForFunction(()=>document.body.innerText.includes('【'));
  await sw.evaluate(async ({id,reject})=>{
   await chrome.scripting.executeScript({target:{tabId:id,allFrames:true},func:reject=>{
    if (!window.name.startsWith('__pt:R:')) return;
    globalThis.testInvalidatedCalls=0;
    chrome.runtime.sendMessage=()=>{
     globalThis.testInvalidatedCalls++;
     const error=new Error('Extension context invalidated.');
     if (reject) return Promise.reject(error);
     throw error;
    };
   },args:[reject]});
  },{id:tabId,reject});
  await frame.evaluate(()=>{
   const p=document.createElement('p');p.textContent='Evidence to exercise an invalidated cache request.';document.body.prepend(p);
   window.scrollTo(0,0);
  });
  await page.locator('#refreshRuntime').waitFor({state:'visible'});
  await page.waitForTimeout(1800);
  const calls=await sw.evaluate(async id=>{
   const results=await chrome.scripting.executeScript({target:{tabId:id,allFrames:true},func:()=>globalThis.testInvalidatedCalls || 0});
   return results.reduce((n,r)=>n+r.result,0);
  },tabId);
  assert.equal(calls,1);assert.deepEqual(exceptions,[]);
  await Promise.all([page.waitForEvent('load'),page.locator('#refreshRuntime').click()]);
  await page.locator('#ask').waitFor();
 }
 console.log('✔ sendMessage 同步抛错及异步拒绝均安全停止，只调用一次，不循环重试');
} finally {await ctx.close();server.close();rmSync(profile,{recursive:true,force:true});}
