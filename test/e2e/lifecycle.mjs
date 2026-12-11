// Exercise production injection in an isolated copy; never reload or edit the user's profile.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdtempSync,cpSync,rmSync,appendFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {startServer} from './server.mjs';
const root=mkdtempSync(join(tmpdir(),'duet-lifecycle-')),ext=join(root,'extension');
cpSync(resolve(import.meta.dirname,'../../extension'),ext,{recursive:true});
const server=await startServer(0),base=`http://127.0.0.1:${server.port}`;
const ctx=await chromium.launchPersistentContext(join(root,'profile'),{channel:'chromium',headless:true,args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try {
 let [sw]=ctx.serviceWorkers();if(!sw)sw=await ctx.waitForEvent('serviceworker');
 await sw.evaluate(()=>PT.saveSettings({activeProviderId:'mock'}));
 const settings=await sw.evaluate(async()=>JSON.stringify(await PT.loadSettings()));
 const page=await ctx.newPage();page.setDefaultTimeout(15000);
 const cdp=await ctx.newCDPSession(page),exceptions=[];
 await cdp.send('Runtime.enable');cdp.on('Runtime.exceptionThrown',e=>exceptions.push(e.exceptionDetails.text));
 await page.goto(base+'/nav-a.html');
 const tabId=await sw.evaluate(async url=>(await chrome.tabs.query({})).find(t=>t.url===url).id,page.url());
 const toggle=(opts={})=>sw.evaluate(({id,opts})=>PT_toggleTab(id,opts),{id:tabId,opts});
 const inspect=op=>sw.evaluate(async ({id,op})=>{
  const [r]=await chrome.scripting.executeScript({target:{tabId:id},func:async op=>{
   const s=globalThis.__ptShell;
   switch(op){
    case 'tag': PT.appearance.testMarker=1;return s.runtimeId;
    case 'marker': return PT.appearance.testMarker;
    case 'breakAppearance': globalThis.savedAppearance=PT.appearance;PT.appearance=undefined;break;
    case 'restoreAppearance': PT.appearance=globalThis.savedAppearance;break;
    case 'breakPanel': globalThis.savedPanel=PT.ResearchPanel;PT.ResearchPanel=class {constructor(){throw new Error('test panel construction failure');}};break;
    case 'restorePanel': PT.ResearchPanel=globalThis.savedPanel;break;
    case 'breakSettings': globalThis.savedLoad=PT.loadSettings;PT.loadSettings=async()=>{throw new Error('test settings failure');};break;
    case 'restoreSettings': PT.loadSettings=globalThis.savedLoad;break;
    case 'close': await Promise.all([s.close(),s.close()]);break;
    case 'legacy': s.runtimeId='old-build';break;
    case 'state': return {active:s.active,host:!!s.host,frames:!!s.frames,hidden:document.documentElement.classList.contains('__pt-on')};
   }
  },args:[op]});return r.result;
 },{id:tabId,op});
 const opened=async()=>{await page.locator('#ask').waitFor();assert.equal(await page.locator('pt-split-root').count(),1);};
 const closed=async()=>{await page.locator('pt-split-root').waitFor({state:'detached'});assert.deepEqual(await inspect('state'),{active:false,host:false,frames:false,hidden:false});assert.equal(await sw.evaluate(id=>isSplit(id),tabId),false);};
 assert.equal((await toggle()).ok,true);await opened();
 const firstId=await inspect('tag');
 await toggle();await closed();await toggle();await opened();assert.equal(await inspect('marker'),1);
 await inspect('close');await closed();
 assert.ok((await Promise.all([toggle(),toggle(),toggle()])).every(r=>r.ok));await opened();
 await inspect('close');await closed();console.log('✔ 重复开启保留同版组件；并发开关有序；重复关闭安全');
 for(const [broken,restore,error] of [
  ['breakAppearance','restoreAppearance','组件未完整加载'],
  ['breakPanel','restorePanel','test panel construction failure'],
  ['breakSettings','restoreSettings','test settings failure'],
 ]){
  await inspect(broken);assert.match((await toggle()).error,new RegExp(error));await closed();
  await inspect('close');await closed();await inspect(restore);assert.equal((await toggle()).ok,true);await opened();await toggle();await closed();
 }
 console.log('✔ 缺失组件、半途构建失败、设置读取失败均回滚；关闭与重试正常');
 await toggle();await opened();await inspect('legacy');
 let loads=0;page.on('framenavigated',f=>{if(f===page.mainFrame())loads++;});
 assert.equal((await toggle()).reloading,true);
 await page.waitForEvent('load');await opened();assert.equal(await inspect('tag'),firstId);assert.equal(loads,1);
 console.log('✔ 旧外壳通过一次页面刷新替换，自动恢复同版完整组件');
 // Edit the isolated installation while its old worker is alive.
 appendFileSync(join(ext,'shared/appearance.js'),'\n// lifecycle update fixture\n');
 assert.match((await toggle()).error,/文件已更新/);assert.equal(await inspect('marker'),1);
 console.log('✔ 运行期间源码变化会阻止新文件注入旧运行环境');
 const extensionId=new URL(sw.url()).host;
 const manager=await ctx.newPage();await manager.goto('chrome://extensions/');
 const card=manager.locator(`extensions-item#${extensionId}`);
 // Chrome's real Reload control, matching the installed-extension update path.
 await manager.locator('extensions-manager').evaluate(n=>n.shadowRoot.querySelector('extensions-toolbar').shadowRoot.querySelector('#devMode').click());
 const nextWorker=ctx.waitForEvent('serviceworker');
 await card.locator('#dev-reload-button').click();sw=await nextWorker;
 await manager.close();
 assert.equal((await toggle()).reloading,true);await page.waitForEvent('load');await opened();
 assert.notEqual(await inspect('tag'),firstId);
 assert.equal(await sw.evaluate(async()=>JSON.stringify(await PT.loadSettings())),settings);
 await toggle();await closed();assert.deepEqual(exceptions,[]);
 console.log('✔ 真正重新加载扩展后旧页面安全更新；设置保留；无未捕获异常');
}finally{await ctx.close();server.close();rmSync(root,{recursive:true,force:true});}
