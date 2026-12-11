/* Shared appearance for extension pages, the shadow-root reader and offline previews. */
(() => {
  'use strict';
  const PT = globalThis.PT = globalThis.PT || {};
  const themes = [
    ['mac', '清爽 macOS', 'Clean macOS', '#4166cf'],
    ['paper', '纸感学术', 'Academic paper', '#785539'],
    ['night', '深色专注', 'Night focus', '#9eb6ff'],
    ['candy', '柔和糖果', 'Soft candy', '#8753a2'],
    ['pixel', '像素终端', 'Pixel terminal', '#245e4b'],
  ];
  const mascots = [['cat','小猫','Cat'],['owl','猫头鹰','Owl'],['fox','狐狸','Fox'],['penguin','企鹅','Penguin'],['capybara','水豚','Capybara'],['robot','机器人','Robot']];
  const paths = {
    settings: '<path d="m9 3 1-1h4l1 1 .5 2 2 .9 2-.5 2 3.4-.5 1.7-1.4 1.5v2l1.4 1.5.5 1.7-2 3.4-2-.5-2 .9-.5 2-1 1h-4l-1-1-.5-2-2-.9-2 .5-2-3.4.5-1.7L4.4 13v-2L3 9.5 2.5 7.8l2-3.4 2 .5 2-.9Z" transform="translate(1 1) scale(.9)"/><circle cx="12" cy="12" r="3"/>',
    palette: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>',
    refresh: '<path d="M19 8a8 8 0 1 0 1 7M19 3v5h-5"/>',
    swap: '<path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
  };
  const icon = name => `<svg class="duet-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">${paths[name] || paths.settings}</svg>`;
  const CSS = `
:root,:host { --ink:#303844;--muted:#626e7c;--line:#dfe4eb;--accent:#4166cf;--accent-ink:#fff;--surface:#fff;--canvas:#f4f6fa;--field:#fff;--soft:#edf2ff;--radius:9px;--panel-radius:16px;--border-width:1px;--shadow:0 4px 18px #25365308;--button-shadow:0 2px 5px #2536530d;--check-radius:5px;--icon-stroke:1.7;--icon-cap:round;--font:-apple-system,BlinkMacSystemFont,"Songti SC",serif;--success:#39745e;--danger:#a33e32;--warn:#8c631b;--warn-bg:#fff7e7;color-scheme:light; }
:root[data-duet-theme=paper],:host([data-duet-theme=paper]) { --ink:#463c31;--muted:#756754;--line:#c8bfaf;--accent:#785539;--surface:#faf7f0;--canvas:#eee9df;--field:#fdfbf6;--soft:#efe3d1;--radius:3px;--panel-radius:5px;--shadow:none;--button-shadow:none;--check-radius:2px;--icon-stroke:1.4;--font:Georgia,"Songti SC",serif; }
:root[data-duet-theme=night],:host([data-duet-theme=night]) { --ink:#e4eaf4;--muted:#a9b8cc;--line:#47536a;--accent:#9eb6ff;--accent-ink:#162548;--surface:#202633;--canvas:#151923;--field:#171e29;--soft:#2c3953;--radius:8px;--panel-radius:12px;--shadow:0 8px 24px #0003;--button-shadow:none;--success:#91d6b7;--danger:#ffb1a9;--warn:#e5c387;--warn-bg:#3a3225;color-scheme:dark; }
:root[data-duet-theme=candy],:host([data-duet-theme=candy]) { --ink:#52355d;--muted:#7b5c85;--line:#d6badf;--accent:#8753a2;--surface:#fffaff;--canvas:#f6f0fb;--field:#fff;--soft:#f2e2f7;--radius:20px;--panel-radius:24px;--shadow:0 5px 0 #e8d9ee;--button-shadow:0 3px 0 #dac5e4;--check-radius:50%;--icon-stroke:2.2; }
:root[data-duet-theme=pixel],:host([data-duet-theme=pixel]) { --ink:#213d34;--muted:#4a665c;--line:#35594c;--accent:#245e4b;--surface:#f7faf5;--canvas:#e5ede8;--field:#fff;--soft:#d6e8dc;--radius:0px;--panel-radius:0px;--border-width:2px;--shadow:4px 4px 0 #8da79b;--button-shadow:2px 2px 0 #8da79b;--check-radius:0px;--icon-stroke:2;--icon-cap:square;--font:ui-monospace,SFMono-Regular,Menlo,"Songti SC",monospace; }
body,.wrap { background:var(--canvas);color:var(--ink);font-family:var(--font); }
body:has(#toggle) { background:var(--surface); }
.bar,.activity,section,.steps>li,.savebar,.appearance-menu,.preview-card { background:var(--surface);color:var(--ink);border-color:var(--line); }
section,.steps>li,.preview-card { border-radius:var(--panel-radius);border-width:var(--border-width);box-shadow:var(--shadow); }
fieldset.prov,.stat,kbd,.seg { background:var(--canvas);border-color:var(--line);border-radius:var(--radius); }
input,select,textarea,button { font-family:var(--font);color:var(--ink);background:var(--field);border:var(--border-width) solid var(--line);border-radius:var(--radius); }
button { box-shadow:var(--button-shadow); }
button:hover:not(:disabled),button.primary.off:hover { background:var(--soft);border-color:var(--accent);color:var(--ink); }
button.primary,button.primary:hover:not(:disabled),.seg button.on { background:var(--accent);color:var(--accent-ink);border-color:var(--accent); }
button.primary.off,#all,button[aria-pressed=true] { background:var(--soft);color:var(--accent);border-color:var(--line); }
button:active:not(:disabled) { transform:translateY(1px);box-shadow:none; }
button:disabled { opacity:.5;cursor:default; }
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible,a:focus-visible { outline:2px solid var(--accent);outline-offset:3px; }
select { appearance:none;padding-right:28px;background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);background-position:calc(100% - 13px) 50%,calc(100% - 9px) 50%;background-size:4px 4px;background-repeat:no-repeat; }
input[type=checkbox],input[type=radio] { appearance:none;position:relative;flex:none;display:inline-grid;place-content:center;vertical-align:middle;width:17px;height:17px;min-width:17px;margin:0;padding:0;cursor:pointer; }
input[type=checkbox] { border-radius:var(--check-radius); }
input[type=radio] { border-radius:50%; }
input[type=checkbox]:checked,input[type=radio]:checked { background:var(--accent);border-color:var(--accent); }
input[type=checkbox]:checked::after { content:"";width:4px;height:8px;border:solid var(--accent-ink);border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg); }
input[type=radio]:checked::after { content:"";width:5px;height:5px;border-radius:50%;background:var(--accent-ink); }
input:disabled { cursor:default;opacity:.45; }
label,.hint,.note,.muted,.keyhint,.status,.stat span,.sub,legend,table.usage th,footer { color:var(--muted); }
h1,h2,.brand,.stat b { color:var(--ink); }
a,h1 a.welcome,footer a { color:var(--accent); }
.status.err,pre.out.err,#testOut.err,.err,button.danger { color:var(--danger); }
button.danger:hover,#close:hover { color:var(--danger);background:var(--soft);border-color:var(--danger); }
.meter,.stat.good b,#saved,.ok,#testOut.ok,pre.out { color:var(--success); }
.meter { background:var(--soft); }
button.warn { color:var(--warn);background:var(--warn-bg);border-color:var(--warn); }
input.warn { border-color:var(--warn); }
footer,.activity,.bar,.savebar,table.usage td,table.usage th { border-color:var(--line); }
.panes { background:var(--canvas); }
.panes>iframe { border-color:var(--line);border-radius:var(--radius); }
.divider::after { background:var(--line); }.divider:hover::after { background:var(--accent); }
.duet-icon { width:18px;height:18px;flex:none;stroke-width:var(--icon-stroke);stroke-linecap:var(--icon-cap);stroke-linejoin:round;vertical-align:middle; }
#redo,#swap,#opts,#close,#look { display:inline-flex;align-items:center;justify-content:center;width:32px;padding:0;color:var(--muted); }
.brand img[data-duet-mascot] { object-fit:contain; }
.appearance-menu { position:fixed;inset:74px 18px auto auto;margin:0;padding:18px;width:370px;max-width:calc(100vw - 28px);max-height:calc(100vh - 100px);overflow:auto;border:var(--border-width) solid var(--line);border-radius:var(--panel-radius);box-shadow:var(--shadow); }
.appearance-menu::backdrop { background:transparent; }
.appearance-controls { font:13px/1.5 var(--font);text-align:left; }
.appearance-controls fieldset { padding:0;margin:0 0 16px;border:0;min-width:0; }
.appearance-controls legend { padding:0;margin:0 0 10px;font-weight:600;color:var(--ink); }
.appearance-choices { display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px; }
.mascot-choices { display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px; }
.appearance-choice { position:relative;display:flex;flex-direction:row;align-items:center;gap:8px;padding:10px;margin:0;border:var(--border-width) solid var(--line);border-radius:var(--radius);background:var(--field);cursor:pointer;font-size:12px;color:var(--ink); }
.appearance-choice:has(input:checked) { border-color:var(--accent);background:var(--soft); }
.appearance-choice .swatch { width:12px;height:12px;flex:none;border-radius:50%;background:var(--swatch); }
.mascot-choices .appearance-choice { flex-direction:column;justify-content:center;padding:10px 4px;gap:4px; }
.mascot-choices img { width:42px;height:42px;object-fit:contain; }
.mascot-choices input { width:13px;height:13px;min-width:13px; }
.appearance-note { font-size:11px;color:var(--muted);margin:4px 0 0; }
.appearance-details { margin:16px 0 0;border-top:1px solid var(--line);padding-top:12px; }
.appearance-details summary { cursor:pointer;display:list-item;color:var(--accent);font-size:13px; }
.appearance-details[open] summary { margin-bottom:14px; }
.appearance-menu .mascot-choices,.appearance-details .mascot-choices { grid-template-columns:repeat(3,minmax(0,1fr)); }
@media(max-width:600px) { .mascot-choices { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media(prefers-reduced-motion:reduce) { button { transition:none; }button:active:not(:disabled) { transform:none; } }
`;
  const validTheme = id => themes.some(x=>x[0]===id) ? id : 'mac';
  const validMascot = id => mascots.some(x=>x[0]===id) ? id : 'cat';
  const isZh = () => !PT.i18n || PT.i18n.lang==='zh';
  function apply(root, settings) {
    const host=root.host || root.documentElement;
    if (!host) return;
    host.setAttribute('data-duet-theme',validTheme(settings.uiTheme));
    let style=root.querySelector('#duet-appearance-style');
    if (!style) { style=(root.ownerDocument || root).createElement('style');style.id='duet-appearance-style';style.textContent=CSS;(root.head || root).append(style); }
    const id=validMascot(settings.mascot);
    for (const img of root.querySelectorAll('img[data-duet-mascot],.brand img')) {
      img.src=PT.MASCOTS[id];img.setAttribute('data-duet-mascot',id);
    }
    for (const input of root.querySelectorAll('[data-appearance-key]')) input.checked=settings[input.dataset.appearanceKey]===input.value || (!settings[input.dataset.appearanceKey] && input.value===(input.dataset.appearanceKey==='uiTheme'?'mac':'cat'));
  }
  function mount(container, settings, onChange) {
    const zh=isZh();
    const doc=container.ownerDocument;
    container.classList.add('appearance-controls');container.replaceChildren();
    const addGroup=(key,title,items,kind)=>{
      const group=doc.createElement('fieldset'),legend=doc.createElement('legend'),choices=doc.createElement('div');
      legend.textContent=title;choices.className=kind==='mascot'?'mascot-choices':'appearance-choices';group.append(legend,choices);
      for(const item of items){
        const label=doc.createElement('label'),input=doc.createElement('input'),text=doc.createElement('span');
        label.className='appearance-choice';input.type='radio';input.name='duet-'+key;input.value=item[0];input.dataset.appearanceKey=key;
        input.checked=(settings[key] || (key==='uiTheme'?'mac':'cat'))===item[0];
        input.setAttribute('aria-label',item[zh?1:2]);
        input.onchange=()=>{ if(input.checked) onChange({[key]:item[0]}); };
        label.append(input);
        if(kind==='mascot'){ const img=doc.createElement('img');img.src=PT.MASCOTS[item[0]];img.alt='';label.append(img); }
        else {const sw=doc.createElement('span');sw.className='swatch';sw.style.setProperty('--swatch',item[3]);label.append(sw);}
        text.textContent=item[zh?1:2];label.append(text);choices.append(label);
      }container.append(group);
    };
    addGroup('uiTheme',zh?'界面主题':'Interface theme',themes,'theme');
    addGroup('mascot',zh?'图标伙伴':'Mascot icon',mascots,'mascot');
    const note=doc.createElement('p');note.className='appearance-note';note.textContent=zh?'主题与图标独立选择，立即保存。主题统一控件样式，原网页正文保留原样。':'Theme and icon are independent and saved immediately. Original webpage content keeps its own styling.';container.append(note);
  }
  let saveQueue=Promise.resolve();
  const save=patch => (saveQueue=saveQueue.catch(()=>{}).then(()=>PT.saveSettings(patch)));
  PT.appearance={themes,mascots,icon,CSS,apply,mount,validTheme,validMascot,save};
  // Extension pages only. Content scripts mount explicitly inside their shadow root.
  if(typeof document!=='undefined' && location.protocol==='chrome-extension:') {
    let current;
    const refresh=async()=>{
      current=await PT.loadSettings();apply(document,current);
      const box=document.getElementById('appearanceControls');
      if(box)mount(box,current,async patch=>{current=await save(patch);apply(document,current);});
    };
    refresh();
    chrome.storage.onChanged.addListener((ch,area)=>{
      if(area!=='local'||!ch.settings)return;
      const old=current;current=Object.assign({},PT.DEFAULTS,ch.settings.newValue || {});apply(document,current);
      if(old && old.uiLang!==current.uiLang)refresh();
    });
  }
})();
