/* Render model prose as text nodes, then typeset bounded, untrusted TeX locally. */
(() => {
  'use strict';
  const PT=globalThis.PT;
  let fontsInstalled=false;
  function mount(root) {
    if (!root.querySelector('#qa-math-style')) {
      const style=document.createElement('style');style.id='qa-math-style';
      style.textContent=PT.katexAssets.css+`
.qa-turn-body .katex{font-size:1.08em;white-space:normal;overflow-wrap:normal;text-indent:0;color:inherit}
.qa-turn-body .katex-display{display:block;max-width:100%;margin:12px 0;padding:5px 2px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;overscroll-behavior-x:contain}
.qa-turn-body .katex-display>.katex{text-align:left;white-space:nowrap}
.qa-turn-body .katex-error{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}
.qa-turn-body pre{white-space:pre;overflow-x:auto;max-width:100%;padding:10px;background:var(--soft);border-radius:var(--radius);font-size:12px}
.qa-turn-body code{font:0.92em ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--soft);border-radius:3px;padding:1px 3px}
.qa-turn-body pre code{padding:0;background:none}.qa-turn-body strong{font-weight:700}
.qa-turn-body{min-width:0}.qa-turn{min-width:0}`;
      root.appendChild(style);
    }
    if(!fontsInstalled){
      fontsInstalled=true;
      for(const f of PT.katexAssets.faces){
        const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0));
        const face=new FontFace(f.family,bytes,{style:f.style,weight:f.weight});
        document.fonts.add(face);
      }
    }
  }
  function appendText(target,text){
    // A small safe formatting subset. HTML from the model is never parsed.
    for(const part of text.split(/(\*\*[^*\n]+\*\*)/g)){
      if(part.startsWith('**')&&part.endsWith('**')&&part.length>4){const b=document.createElement('strong');b.textContent=part.slice(2,-2);target.appendChild(b);}
      else target.appendChild(document.createTextNode(part));
    }
  }
  function render(target,text){
    target.replaceChildren();
    const code=/```([^\n`]*)\n([\s\S]*?)```|(`+)([^\n]*?)\3/g;
    let last=0,m;
    while((m=code.exec(text))){
      appendText(target,text.slice(last,m.index));
      if(m[1]!==undefined){
        if(/^(?:math|latex|tex)\s*$/i.test(m[1]))target.appendChild(document.createTextNode('\\['+m[2]+'\\]'));
        else {const pre=document.createElement('pre'),c=document.createElement('code');c.textContent=m[2];pre.appendChild(c);target.appendChild(pre);}
      }else{const c=document.createElement('code');c.textContent=m[4];target.appendChild(c);}
      last=code.lastIndex;
    }
    appendText(target,text.slice(last));
    const delimiters=[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}];
    for(const name of ['equation','equation*','align','align*','alignat','alignat*','gather','gather*'])delimiters.push({left:'\\begin{'+name+'}',right:'\\end{'+name+'}',display:true});
    delimiters.push({left:'$',right:'$',display:false});
    globalThis.renderMathInElement(target,{delimiters,throwOnError:false,trust:false,strict:'ignore',maxSize:15,maxExpand:1000,ignoredTags:['script','noscript','style','textarea','pre','code','option'],errorCallback:()=>{}});
  }
  PT.researchFormat={mount,render};
})();
