/*
 * bootstrap.js — 静态注入到所有页面的所有 frame，尽量轻：
 *   - 若本 frame 是分屏窗格（window.name 带标记），请求 SW 注入完整的窗格代理；
 *   - 顶层 frame 记录最近一次右键的位置（"对读：从这里开始"）。
 */
(() => {
  if (window.top !== window) {
    if (/^__pt:[LR]:[a-z0-9]+$/.test(window.name || '')) {
      (async () => { try { await chrome.runtime.sendMessage({ type: 'pane:hello' }); } catch (_) { /* reload invalidated this frame */ } })();
    }
    return;
  }
  // Keep the explicitly enabled reading mode on this tab across real navigations.
  const resume = async () => {
    try {
      if (!globalThis.chrome?.runtime?.id) return;
      const result = await chrome.runtime.sendMessage({type:'page:hello'});
      if (result && result.enabled === false && globalThis.__ptShell?.active) await globalThis.__ptShell.close();
    } catch (_) { /* a restored page may belong to an invalidated extension */ }
  };
  resume();
  window.addEventListener('pageshow', e => { if (e.persisted) resume(); });
  window.addEventListener('contextmenu', (e) => { globalThis.__ptCtxTarget = e.target; }, true);
})();
