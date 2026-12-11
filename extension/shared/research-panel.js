/* Contextual research conversation. Nothing is sent until the reader submits a question. */
(() => {
  'use strict';
  const PT = globalThis.PT;
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  class ResearchPanel {
    constructor(shell) {
      this.shell = shell; this.history = []; this.context = null; this.epoch = 0; this.mode = 'float';
      const style = el('style');
      style.textContent = `
.reading-area{display:flex;flex:1;min-height:0;position:relative}.reading-area>.panes{min-width:0}
#researchPanel{position:absolute;z-index:5;display:flex;flex-direction:column;width:420px;height:680px;right:16px;bottom:16px;margin:0;border:var(--border-width,1px) solid var(--line);border-radius:var(--panel-radius,12px);background:var(--surface);color:var(--ink);box-shadow:0 18px 60px #0003,0 3px 12px #0002;overflow:auto;font-family:var(--font)}
.qa-head{display:flex;flex:none;align-items:center;gap:8px;padding:12px 14px 8px;cursor:grab;touch-action:none;user-select:none}.qa-head h2{font-size:16px;margin:0;flex:1}.qa-model{padding:0 16px 10px;font-size:11px;color:var(--muted);overflow-wrap:anywhere}
.qa-context{padding:10px 16px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--soft)}
.qa-context summary{cursor:pointer;font-size:12px}.qa-source-list{max-height:190px;overflow:auto;overflow-wrap:anywhere}.qa-source-list p{white-space:pre-wrap;font-size:12px;line-height:1.6;margin:8px 0}.qa-source-list a{color:var(--accent)}
.qa-context-actions{display:flex;gap:6px;margin-top:8px}#researchPanel button{height:auto;min-height:30px;font-size:12px;padding:5px 9px}#researchPanel button:disabled{opacity:.5;cursor:default}
.qa-chat{flex:1;min-height:80px;overflow:auto;padding:14px 16px;overscroll-behavior:contain}.qa-empty{color:var(--muted);font-size:13px;line-height:1.8}.qa-turn{margin:0 0 16px}.qa-turn-label{font-size:11px;color:var(--muted);margin-bottom:5px}.qa-turn-body{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8;font-size:14px}.qa-turn.user .qa-turn-body{background:var(--soft);padding:8px 10px;border-radius:var(--radius)}.qa-turn details{margin-top:8px;font-size:11px;color:var(--muted)}
.qa-compose{border-top:1px solid var(--line);padding:12px 14px;background:var(--surface)}.qa-prompts{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}#researchPanel .qa-prompts button{font-size:11px;min-height:26px;padding:3px 7px}
#researchPanel textarea{box-sizing:border-box;width:100%;min-height:80px;max-height:180px;resize:vertical;border:var(--border-width,1px) solid var(--line);border-radius:var(--radius);padding:9px;background:var(--field);color:var(--ink);font:13px/1.6 var(--font)}#researchPanel textarea:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.qa-actions{display:flex;align-items:center;gap:8px;margin-top:7px}.qa-actions small{flex:1;color:var(--muted);font-size:10px}#qaSend{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.qa-notice{font-size:12px;line-height:1.5;color:var(--muted);min-height:18px;margin-top:6px}.qa-notice.error{color:#b45345}#ask[data-has-context=true]::after{content:' ·';color:var(--accent)}
#researchPanel #qaMove{border:0;background:none;box-shadow:none;padding:0;color:inherit;font-size:16px;font-weight:600;cursor:grab;touch-action:none}
#researchPanel .qa-head button{white-space:nowrap}#researchPanel #qaResize{position:absolute;right:2px;bottom:2px;width:20px;height:20px;min-height:20px;padding:0;border:0;background:transparent;box-shadow:none;color:var(--muted);cursor:nwse-resize;touch-action:none;line-height:1}
#researchPanel[data-moving] .qa-head,#researchPanel[data-moving] #qaMove{cursor:grabbing}.qa-model,.qa-context,.qa-compose{flex-shrink:0}.qa-compose{padding-bottom:20px}
.qa-view{display:flex;flex:none;flex-wrap:wrap;gap:8px;align-items:center;padding:0 14px 12px}.qa-view label{font-size:12px;padding:0;gap:6px}.qa-view select{font-size:12px;height:30px;padding:0 6px;max-width:140px}
#researchPanel{--qa-font:18px;min-width:0}.qa-turn-body,.qa-empty,.qa-source-list p{font-size:var(--qa-font)}#researchPanel textarea{font-size:var(--qa-font)}
#researchPanel[data-mode]:not([data-mode="float"]){box-shadow:none}.qa-head{flex-wrap:wrap}#researchPanel:not([data-mode="float"]) .qa-head,#researchPanel:not([data-mode="float"]) #qaMove{cursor:default}
#qaBall{position:absolute;z-index:6;width:54px;height:54px;padding:0;border-radius:50%;border:2px solid var(--surface);background:var(--accent);color:var(--accent-ink);box-shadow:0 6px 22px #0003;font:600 20px/1 var(--font);cursor:grab;touch-action:none;user-select:none}#qaBall:active{cursor:grabbing}
@media(max-height:600px){.qa-chat{flex:none;max-height:220px}.qa-head{position:sticky;top:0;background:var(--surface);z-index:1}}`;
      shell.sr.appendChild(style);
      PT.researchFormat.mount(shell.sr);
      this.root = el('aside'); this.root.id = 'researchPanel'; this.root.hidden = true; this.root.setAttribute('aria-label', '科研问答');
      this.root.innerHTML = `<div class="qa-head"><h2><button id="qaMove" title="拖动移动窗口，方向键微调位置" aria-label="移动科研问答窗口">科研问答</button></h2><button id="qaRestore" title="恢复默认位置和大小">复位</button><button id="qaClose" aria-label="收起科研问答">收起</button></div>
<div id="qaModel" class="qa-model"></div>
<div class="qa-view"><label>布局<select id="qaLayout" aria-label="问答布局"><option value="float">悬浮窗</option><option value="left">占据左栏</option><option value="right">占据右栏</option></select></label><label>字号<select id="qaFont" aria-label="问答字号"><option value="16">16</option><option value="18" selected>18</option><option value="20">20</option><option value="22">22</option><option value="24">24</option></select></label></div>
<div class="qa-context"><details id="qaContext"><summary id="qaContextTitle">尚未选取参考内容</summary><div id="qaSources" class="qa-source-list"></div></details><div class="qa-context-actions"><button id="qaViewport">使用当前屏</button><button id="qaClear">清空对话</button></div></div>
<div id="qaChat" class="qa-chat" role="log" aria-label="科研问答记录"><p class="qa-empty">选中原文或译文，问问它在做什么。<br>回答会引用原文片段 [S1]，并区分原文说明与补充解释。</p></div>
<form class="qa-compose"><div class="qa-prompts"><button type="button" data-prompt="请用通俗的话解释这段内容在做什么，以及它在整个方法中起什么作用。">这段在做什么</button><button type="button" data-prompt="为什么要这样处理？请说明原文给出的理由，并单独标出你的背景解释。">为什么这样做</button><button type="button" data-prompt="请解释这里的参数、单位和适用条件；原文未给出的默认值请明确说明。">参数怎么用</button></div><textarea id="qaQuestion" aria-label="科研问题" maxlength="2000" placeholder="例如：这个参数为什么影响频谱成像？"></textarea><div class="qa-actions"><small>仅本页临时会话 · ⌘/Ctrl + Enter 发送</small><button id="qaStop" type="button" hidden>停止</button><button id="qaSend" type="submit">发送</button></div><div id="qaNotice" class="qa-notice" role="status">点击发送后才调用当前模型。</div></form><button id="qaResize" aria-label="调整问答窗口大小" title="拖动调整大小，方向键微调">◢</button>`;
      shell.sr.querySelector('.reading-area').appendChild(this.root);
      this.$ = id => this.root.querySelector('#' + id);
      this.$('qaClose').onclick = () => this.toggle(false);
      this.$('qaViewport').onclick = () => this.requestContext();
      this.$('qaLayout').onchange = e => { this.mode=e.target.value; this.layoutFloating(); };
      this.$('qaFont').onchange = e => this.root.style.setProperty('--qa-font',e.target.value+'px');
      this.$('qaClear').onclick = () => this.reset(false);
      this.$('qaStop').onclick = () => this.stop();
      this.root.querySelector('form').onsubmit = e => { e.preventDefault(); this.ask(); };
      this.$('qaQuestion').onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.ask(); } };
      this.root.querySelectorAll('[data-prompt]').forEach(b => { b.onclick = () => { this.$('qaQuestion').value = b.dataset.prompt; this.$('qaQuestion').focus(); }; });
      this.root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); this.toggle(false); this.ball.focus(); } });
      this.setupFloating();
      this.targetSlot=1;
      shell.$('contentSlots').querySelectorAll('[data-content]').forEach(button=>{
        button.onclick=e=>{
          if(e.detail && this.suppressSlotClick){this.suppressSlotClick=false;return;}
          const slots=this.contentSlots(),index=slots.indexOf(button.dataset.content);
          if(index>=0){this.targetSlot=index;this.renderSwitcher();return;}
          slots[this.targetSlot]=button.dataset.content;this.setContentSlots(slots);
        };
      });
      this.setupSlotDragging();
      this.renderSwitcher();
      this.updateSettings(shell.settings);
    }
    contentSlots() {
      const slots=this.shell.$('L').style.order==='3'?['R','L']:['L','R'];
      if(!this.root.hidden && this.mode!=='float')slots[this.mode==='left'?0:1]='Q';
      return slots;
    }
    setupSlotDragging() {
      const container=this.shell.$('contentSlots');
      this.slotAnimations=new Set();
      this.stopSlotAnimations=()=>{for(const a of this.slotAnimations)a.cancel();this.slotAnimations.clear();};
      const settle=(buttons,before)=>{
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        buttons.forEach((n,i)=>{
          const end=n.getBoundingClientRect(),start=before[i];
          const dx=start.left+start.width/2-end.left-end.width/2,dy=start.top+start.height/2-end.top-end.height/2,scale=start.width/end.width;
          if(Math.abs(dx)+Math.abs(dy)<.1 && Math.abs(scale-1)<.001)return;
          const animation=n.animate([
            {transform:`translate(${dx}px,${dy}px) scale(${scale})`,offset:0},
            {transform:`translate(${-dx*.06}px,${-dy*.06}px) scale(.99)`,offset:.72},
            {transform:'translate(0,0) scale(1)',offset:1}
          ],{duration:340,easing:'cubic-bezier(.2,.75,.3,1)'});
          this.slotAnimations.add(animation);
          animation.finished.catch(()=>{}).finally(()=>this.slotAnimations.delete(animation));
        });
      };
      const reorder=(order,from,to)=>{const next=[...order];next.splice(to,0,next.splice(from,1)[0]);return next;};
      const commit=(order,from,to,button)=>{
        if(from!==to){if(to<2)this.targetSlot=to;this.setContentSlots(reorder(order,from,to).slice(0,2));}
        button.focus();
      };
      for(const button of container.children){
        button.onkeydown=e=>{
          if(!e.altKey || !['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();
          const order=[...container.children].map(n=>n.dataset.content),from=order.indexOf(button.dataset.content);
          commit(order,from,Math.max(0,Math.min(2,from+(e.key==='ArrowLeft'?-1:1))),button);
        };
        button.onpointerdown=e=>{
          if(e.button!==0 || !e.isPrimary)return;
          this.cancelSlotDrag?.();this.stopSlotAnimations();this.suppressSlotClick=false;button.focus();
          const buttons=[...container.children],order=buttons.map(n=>n.dataset.content),rects=buttons.map(n=>n.getBoundingClientRect());
          const bounds=container.getBoundingClientRect(),from=buttons.indexOf(button),x=e.clientX,y=e.clientY;
          const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
          let moved=false,to=from,inside=true;
          button.setPointerCapture(e.pointerId);
          const move=ev=>{
            const dx=ev.clientX-x,dy=ev.clientY-y;
            if(!moved && Math.hypot(dx,dy)<5)return;
            moved=true;container.setAttribute('data-dragging','');button.setAttribute('data-dragging','');
            inside=ev.clientX>=bounds.left-8 && ev.clientX<=bounds.right+8 && ev.clientY>=bounds.top-12 && ev.clientY<=bounds.bottom+12;
            to=rects.reduce((best,r,i)=>Math.abs(ev.clientX-r.left-r.width/2)<Math.abs(ev.clientX-rects[best].left-rects[best].width/2)?i:best,0);
            const preview=inside?reorder(order,from,to):order;
            buttons.forEach((n,i)=>{
              const slot=preview.indexOf(order[i]);n.dataset.previewSlot=slot<2?'visible':'hidden';
              n.style.transform=n===button?`translate(${dx}px,${dy-(reducedMotion?0:3)}px) scale(${reducedMotion?1:1.09})`:`translateX(${rects[slot].left-rects[i].left}px)`;
            });
          };
          const finish=apply=>{
            button.removeEventListener('pointermove',move);button.removeEventListener('pointerup',up);button.removeEventListener('pointercancel',cancel);button.removeEventListener('lostpointercapture',cancel);container.removeEventListener('keydown',escape);
            const before=buttons.map(n=>n.getBoundingClientRect());
            container.setAttribute('data-settling','');
            buttons.forEach(n=>{n.style.transform='';n.removeAttribute('data-dragging');delete n.dataset.previewSlot;});container.removeAttribute('data-dragging');
            if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId);
            this.cancelSlotDrag=null;this.suppressSlotClick=moved;
            if(apply && moved && inside)commit(order,from,to,button);
            if(moved)settle(buttons,before);
            container.removeAttribute('data-settling');
          };
          const up=()=>finish(true),cancel=()=>finish(false),escape=ev=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();cancel();}};
          this.cancelSlotDrag=cancel;
          button.addEventListener('pointermove',move);button.addEventListener('pointerup',up);button.addEventListener('pointercancel',cancel);button.addEventListener('lostpointercapture',cancel);container.addEventListener('keydown',escape);
        };
      }
    }
    renderSwitcher() {
      const container=this.shell.$('contentSlots');
      if(!container)return;
      const slots=this.contentSlots(),order=[...slots,...['L','R','Q'].filter(x=>!slots.includes(x))];
      const names={L:'原文',R:'译文',Q:'问答'};
      for(const [i,role] of order.entries()){
        const button=container.querySelector(`[data-content="${role}"]`);
        const label=i===0?'左栏':i===1?'右栏':role==='Q'&&!this.root.hidden?'悬浮中':'未显示';
        button.dataset.slot=i<2?String(i):'hidden';button.dataset.target=String(i<2&&i===this.targetSlot);
        button.setAttribute('aria-pressed',String(i<2));
        button.setAttribute('aria-label',`${label}：${names[role]}，${i<2?'点击选择要替换的栏':`点击放入${this.targetSlot===0?'左':'右'}栏`}`);
        button.title=`${label} · 拖动排序，前两项显示、第三项隐藏；Alt+←/→ 也可移动。`+(i<2?'点击选栏，再点灰色项替换。':`点击放入${this.targetSlot===0?'左':'右'}栏。`);
      }
      if([...container.children].map(n=>n.dataset.content).join('')!==order.join(''))for(const role of order)container.appendChild(container.querySelector(`[data-content="${role}"]`));
    }
    setContentSlots(slots) {
      const hiddenDoc=['L','R'].find(role=>!slots.includes(role));
      const underlying=slots.map(role=>role==='Q'?hiddenDoc:role);
      const swapped=underlying[0]==='R';
      this.shell.$('L').style.order=swapped?'3':'';this.shell.$('div').style.order=swapped?'2':'';this.shell.$('R').style.order=swapped?'1':'';
      const q=slots.indexOf('Q');
      if(q>=0){this.mode=q===0?'left':'right';this.$('qaLayout').value=this.mode;this.toggle(true);}
      else if(!this.root.hidden)this.toggle(false);
      else this.layoutFloating();
      this.renderSwitcher();
    }
    swapContents() {
      // Preserve floating Q&A while swapping the two document panes.
      if(!this.root.hidden && this.mode==='float'){
        const swapped=this.shell.$('L').style.order!=='3';
        this.shell.$('L').style.order=swapped?'3':'';this.shell.$('div').style.order=swapped?'2':'';this.shell.$('R').style.order=swapped?'1':'';
        this.layoutFloating();return;
      }
      this.setContentSlots(this.contentSlots().reverse());
    }
    toggle(show = this.root.hidden) {
      this.root.hidden = !show; this.shell.$('ask').setAttribute('aria-expanded', String(show));
      this.ball.hidden=show; this.layoutFloating(); this.layoutBall();
      if (show) { if (!this.context) this.requestContext(); this.$('qaQuestion').focus(); }
      else this.ball.focus();
    }
    requestContext() {
      // Both pane agents retain original text, including the translated pane.
      const role=this.coveredRole==='L'?'R':'L';
      this.notice('正在读取可见阅读栏对应的原文…'); this.shell.send(role,'researchContextReq',{});
    }
    layoutBall() {
      const size=54,gap=12;
      const {width,height}=this.area.getBoundingClientRect();
      const p=this.ballPosition || {x:width-size-gap,y:height-size-gap};
      p.x=Math.max(0,Math.min(p.x,width-size));p.y=Math.max(0,Math.min(p.y,height-size));
      this.ballPosition=p;Object.assign(this.ball.style,{left:p.x+'px',top:p.y+'px'});
    }
    setupBall() {
      this.ball=el('button','研');this.ball.id='qaBall';this.ball.hidden=true;
      this.ball.title='点击展开科研问答，拖动移动';this.ball.setAttribute('aria-label','展开科研问答');this.ball.setAttribute('aria-controls','researchPanel');
      this.area.appendChild(this.ball);
      this.ball.onclick=()=>{if(this.ballDragged){this.ballDragged=false;return;}this.toggle(true);};
      this.ball.onpointerdown=e=>{
        if(e.button!==0)return;
        this.layoutBall();this.ballDragged=false;const start={...this.ballPosition},x=e.clientX,y=e.clientY;
        this.ball.setPointerCapture(e.pointerId);
        const move=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(Math.hypot(dx,dy)>5)this.ballDragged=true;if(this.ballDragged){this.ballPosition={x:start.x+dx,y:start.y+dy};this.layoutBall();}};
        const end=()=>{this.ball.removeEventListener('pointermove',move);this.ball.removeEventListener('pointerup',end);this.ball.removeEventListener('pointercancel',end);this.ball.removeEventListener('lostpointercapture',end);};
        this.ball.addEventListener('pointermove',move);this.ball.addEventListener('pointerup',end);this.ball.addEventListener('pointercancel',end);this.ball.addEventListener('lostpointercapture',end);
      };
      this.ball.onkeydown=e=>{this.ballDragged=false;const d={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(!d)return;e.preventDefault();this.layoutBall();this.ballPosition.x+=d[0];this.ballPosition.y+=d[1];this.layoutBall();};
    }
    setupFloating() {
      this.area=this.shell.sr.querySelector('.reading-area');
      this.setupBall();
      const drag=(event,resize=false) => {
        if(this.mode!=='float' || event.button!==0 || (!resize && event.target.closest('button') && event.target.id!=='qaMove'))return;
        event.preventDefault();this.layoutFloating();
        const start={...this.geometry},x=event.clientX,y=event.clientY,target=event.currentTarget;
        target.setPointerCapture(event.pointerId);this.root.toggleAttribute('data-moving',!resize);
        const move=e=>{
          this.geometry={...start,...(resize?{w:start.w+e.clientX-x,h:start.h+e.clientY-y}:{x:start.x+e.clientX-x,y:start.y+e.clientY-y})};
          this.layoutFloating();
        };
        const end=()=>{target.removeEventListener('pointermove',move);target.removeEventListener('pointerup',end);target.removeEventListener('pointercancel',end);target.removeEventListener('lostpointercapture',end);this.root.removeAttribute('data-moving');};
        target.addEventListener('pointermove',move);target.addEventListener('pointerup',end);target.addEventListener('pointercancel',end);target.addEventListener('lostpointercapture',end);
      };
      this.root.querySelector('.qa-head').addEventListener('pointerdown',e=>drag(e));
      this.$('qaResize').addEventListener('pointerdown',e=>drag(e,true));
      for(const id of ['qaMove','qaResize'])this.$(id).onkeydown=e=>{
        if(this.mode!=='float' || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();this.layoutFloating();const step=e.shiftKey?32:8;
        const dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;
        if(id==='qaMove'){this.geometry.x+=dx;this.geometry.y+=dy;}else{this.geometry.w+=dx;this.geometry.h+=dy;}
        this.layoutFloating();
      };
      this.$('qaRestore').onclick=()=>{this.geometry=null;this.layoutFloating();};
      this.areaObserver=new ResizeObserver(()=>{this.layoutFloating();this.layoutBall();});this.areaObserver.observe(this.area);
      for(const frame of Object.values(this.shell.frames))this.areaObserver.observe(frame);
    }
    layoutFloating() {
      this.coveredRole=null;
      for(const f of Object.values(this.shell.frames)){f.style.visibility='';f.inert=false;}
      this.root.dataset.mode=this.mode;
      this.$('qaResize').hidden=this.mode!=='float';this.$('qaRestore').hidden=this.mode!=='float';
      this.$('qaMove').title=this.mode==='float'?'拖动移动窗口，方向键微调位置':'拖动中间分隔条调整问答栏宽度';
      this.renderSwitcher();
      if(this.root.hidden)return;
      if(this.mode!=='float'){
        const roles=['L','R'].sort((a,b)=>this.shell.frames[a].getBoundingClientRect().left-this.shell.frames[b].getBoundingClientRect().left);
        this.coveredRole=roles[this.mode==='left'?0:1];
        const frame=this.shell.frames[this.coveredRole],r=frame.getBoundingClientRect(),a=this.area.getBoundingClientRect();
        frame.style.visibility='hidden';frame.inert=true;
        Object.assign(this.root.style,{left:(r.left-a.left)+'px',top:(r.top-a.top)+'px',width:r.width+'px',height:r.height+'px',right:'auto',bottom:'auto'});
        return;
      }
      const gap=12,maxW=Math.max(1,this.area.clientWidth-2*gap),maxH=Math.max(1,this.area.clientHeight-2*gap);
      const g=this.geometry || {w:Math.min(420,maxW),h:Math.min(680,maxH),x:Math.max(gap,this.area.clientWidth-420-gap),y:gap};
      g.w=Math.min(maxW,Math.max(Math.min(320,maxW),g.w));g.h=Math.min(maxH,Math.max(Math.min(420,maxH),g.h));
      g.x=Math.min(Math.max(gap,g.x),Math.max(gap,this.area.clientWidth-gap-g.w));g.y=Math.min(Math.max(gap,g.y),Math.max(gap,this.area.clientHeight-gap-g.h));
      this.geometry=g;Object.assign(this.root.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px',right:'auto',bottom:'auto'});
    }
    updateSettings(settings) {
      const cfg = settings.providers?.find(p => p.id === settings.activeProviderId);
      this.supported = cfg?.type === 'openai';
      this.$('qaModel').textContent = this.supported ? `当前模型：${cfg.model || cfg.name} · 沿用已配置的接口` : '请切换到 OpenAI 兼容的大模型引擎以使用问答';
      this.$('qaSend').disabled = !!this.pending || !this.supported;
    }
    notice(text, error = false) { const n = this.$('qaNotice'); n.textContent = text; n.classList.toggle('error', error); }
    sourceView(context, target) {
      target.replaceChildren();
      if (context.selected || context.selectedText) target.appendChild(el('p', '所选内容：' + (context.selected || context.selectedText)));
      (context.sources || []).forEach((s, i) => target.appendChild(el('p', `[S${i + 1}] ${s.original}`)));
      if (context.url) { try { const u = new URL(context.url); if (/^https?:$/.test(u.protocol)) { const a = el('a', '查看原网页'); a.href = u.origin + u.pathname; a.target = '_blank'; a.rel = 'noopener noreferrer'; target.appendChild(a); } } catch {} }
    }
    setContext(context) {
      if (!context?.sources?.length) { this.notice('当前未找到正文，请在左侧或右侧选中要询问的段落。'); return; }
      this.context = context;
      this.$('qaContextTitle').textContent = `${context.scope === 'selection' ? '已选段落' : '当前屏原文'} · ${context.sources.length} 个片段${context.truncated ? '（已截取）' : ''} · 点击核对`;
      this.sourceView(context, this.$('qaSources'));
      this.shell.$('ask').dataset.hasContext = 'true';
      this.notice(this.pending ? '参考内容已更新；正在生成的回答仍使用发送时的片段。' : '参考内容已就绪，输入问题后发送。');
    }
    turn(role, text, context, meta) {
      this.$('qaChat').querySelector('.qa-empty')?.remove();
      const card = el('div', null, 'qa-turn ' + role);
      const body=el('div', null, 'qa-turn-body');
      PT.researchFormat.render(body,text);
      card.append(el('div', role === 'user' ? '你' : (meta || '科研助手'), 'qa-turn-label'), body);
      if (context) { const details = el('details'); details.appendChild(el('summary', '本条回答参考的原文')); const list = el('div', null, 'qa-source-list'); this.sourceView(context, list); details.appendChild(list); card.appendChild(details); }
      this.$('qaChat').appendChild(card); this.$('qaChat').scrollTop = this.$('qaChat').scrollHeight;
    }
    async ask() {
      if (this.pending) return;
      const question = this.$('qaQuestion').value.trim();
      if (!question) { this.notice('先写下你想弄懂的问题。'); return; }
      if (!this.supported) { this.notice('请切换到 OpenAI 兼容的大模型引擎。', true); return; }
      if (!this.context) { this.notice('请先选取段落或点击“使用当前屏”。', true); return; }
      const snapshot = JSON.parse(JSON.stringify(this.context));
      const epoch = ++this.epoch; const reqId = crypto.randomUUID(); this.pending = reqId;
      this.turn('user', question); this.$('qaQuestion').value = '';
      this.$('qaSend').disabled = true; this.$('qaStop').hidden = false; this.notice('正在结合原文思考…');
      try {
        const res = await chrome.runtime.sendMessage({ type: 'research:ask', reqId, question, context: snapshot, history: this.history });
        if (epoch !== this.epoch) return;
        if (res?.error) throw new Error(res.error);
        if (!res?.answer) throw new Error('模型没有返回回答，请重试。');
        const usage = res.usage;
        this.turn('assistant', res.answer, res.context || snapshot, res.model);
        this.history.push({role:'user',content:question}, {role:'assistant',content:res.answer}); this.history = this.history.slice(-8);
        this.notice(usage ? `本次问答${usage.est ? "（估算）" : ""}：输入 ${usage.inTok || 0} / 输出 ${usage.outTok || 0} tokens · 用量计入引擎统计` : '可以继续追问，或选择另一段内容。');
      } catch (e) { if (epoch === this.epoch) { this.notice(e.message || String(e), true); if (!this.$('qaQuestion').value) this.$('qaQuestion').value = question; } }
      finally { if (epoch === this.epoch) { this.pending = null; this.$('qaSend').disabled = !this.supported; this.$('qaStop').hidden = true; } }
    }
    stop() {
      const reqId = this.pending; ++this.epoch; this.pending = null;
      if (reqId) chrome.runtime.sendMessage({type:'research:cancel',reqId}).catch(() => {});
      this.$('qaSend').disabled = !this.supported; this.$('qaStop').hidden = true; this.notice('已停止等待；服务商可能已计入部分用量。');
    }
    reset(clearContext = true) {
      this.stop(); this.history = []; this.$('qaChat').replaceChildren(el('p', '选择段落，然后提出你的科研问题。', 'qa-empty'));
      if (clearContext) { this.context = null; this.$('qaSources').replaceChildren(); this.$('qaContextTitle').textContent = '尚未选取参考内容'; delete this.shell.$('ask').dataset.hasContext; this.$('qaQuestion').value = ''; }
      this.notice('对话已清空。点击发送后才调用模型。');
    }
    dispose() { this.cancelSlotDrag?.(); this.stopSlotAnimations?.(); this.areaObserver?.disconnect(); this.stop(); this.context = null; this.history = []; }
  }
  PT.ResearchPanel = ResearchPanel;
})();
