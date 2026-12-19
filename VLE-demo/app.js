'use strict';
const cards = [...document.querySelectorAll('.stage article')];
const menu = [...document.querySelectorAll('.menu a')];
const search = document.querySelector('#query');
const bar = document.querySelector('.menu');
const filters = [...document.querySelectorAll('.filters button')];
const layout = document.querySelector('.layout');
let lang = 'zh-CN', mode = 'all', active = null;
function language() {
  cards.forEach(card => {
    card.querySelectorAll('p[lang]').forEach(p => {p.hidden = p.lang !== lang;});
    card.querySelector('.lang').textContent = lang === 'en' ? '中文' : 'English';
    card.querySelector('.promptfile').href = 'prompts/' + card.dataset.key + (lang === 'en' ? '.en' : '') + '.txt';
  });
}
function reveal(a) {
  if (!a) return;
  const l=a.getBoundingClientRect(), b=bar.getBoundingClientRect();
  if (l.left < b.left || l.right > b.right) bar.scrollLeft+=l.left-b.left;
  if (l.top < b.top || l.bottom > b.bottom) bar.scrollTop+=l.top-b.top-0.35*b.height;
}
function choose(requested,reset=false,scroll=false) {
  let term=search.value.toLowerCase().trim();
  const visible=[];
  if(reset) { mode='all';search.value='';term=''; }
  menu.forEach((a,i) => {
    a.hidden=(mode!=='all' && (mode==='new'?Number(a.hash.slice(-2))<35:mode!==a.dataset.mode)) || !(a.textContent+' '+a.hash+' '+a.dataset.title).toLowerCase().includes(term);
    if(!a.hidden)visible.push(i);
  });
  const found=cards.findIndex(c=>c.dataset.key===requested);
  const idx=visible.includes(found)?found:visible[0];
  active=cards[idx]||null;
  filters.forEach(f=>f.setAttribute('aria-pressed',String(f.dataset.mode===mode)));
  document.getElementById('empty').hidden=!!active;
  cards.forEach((card,i) => {
    card.hidden = i !== idx;
    menu[i].setAttribute('aria-current',String(i===idx));
    if(card.hidden){
      card.querySelectorAll('video,audio').forEach(el=>el.pause());
    } else {
      card.querySelectorAll('[data-url]').forEach(el=>{
        if(el.hasAttribute('src'))return;
        if(el.tagName==='VIDEO')el.preload='auto';
        if(el.tagName==='AUDIO')el.preload='metadata';
        el.src=el.dataset.url;
      });
      const at=visible.indexOf(i), count=visible.length;
      card.querySelector('.steps').textContent=(at+1)+' / '+count;
      card.querySelector('.prev').href=menu[visible[(at+count-1)%count]].hash;
      card.querySelector('.forward').href=menu[visible[(at+1)%count]].hash;
      card.querySelectorAll('.prev,.forward').forEach(a=>{a.hidden=count===1;});
    }
  });
  if(active){
    reveal(menu[idx]);
    if(scroll && window.scrollY>layout.offsetTop)layout.scrollIntoView({block:'start'});
  }
}
function fromLocation() {
  const key=location.hash.slice(1)||'VLE-35';
  if(key==='use' && active)return;
  const link=menu.find(a=>a.hash==='#'+key);
  choose(key,Boolean(link && link.hidden),true);
}
function filterMode() {
  choose(active?.dataset.key);
  if(active)history.replaceState(null,'','#'+active.dataset.key);
}
filters.forEach(b=>b.onclick=()=>{mode=b.dataset.mode;filterMode();});
search.addEventListener('input',filterMode);
document.getElementById('resetSearch').onclick=()=>{search.value='';mode='all';filterMode();};
cards.forEach(card=>{
  const track=card.querySelector('.track');
  if(track)track.onchange=()=>{const el=card.querySelector('audio');el.pause();el.src=track.value;};
  card.querySelector('.lang').onclick=()=>{lang=lang==='en'?'zh-CN':'en';language();};
  card.querySelector('.copy').onclick=async e=>{
    const label=e.currentTarget.querySelector('span');
    const p=card.querySelector('p[lang]:not([hidden])');
    try{await navigator.clipboard.writeText(p.textContent);label.textContent='已复制';}
    catch{
      const range=document.createRange();
      range.selectNodeContents(p);
      const s=window.getSelection();s.removeAllRanges();s.addRange(range);
      label.textContent=document.execCommand('copy')?'已复制':'已选中，请复制';
    }
    setTimeout(()=>{label.textContent='复制题面';},1700);
  };
});
window.addEventListener('hashchange',fromLocation);
window.addEventListener('resize',()=>reveal(menu.find(a=>a.getAttribute('aria-current')==='true')));
fromLocation();
const statusBar=document.querySelector('#downloadStatus');
let assembling=false;
async function bundle(which) {
  if(assembling || !['vision','all','other','new'].includes(which))return;
  assembling=true;
  const links=[...document.querySelectorAll('a[data-bundle="'+which+'"]')];
  const old=links.map(a=>a.innerHTML);
  statusBar.hidden=false;
  const update=msg=>{statusBar.textContent=msg;links.forEach(a=>{a.textContent=msg;});};
  try {
    update('准备下载…');
    const response=await fetch('bundle-'+which+'.json');
    if(!response.ok)throw Error('Index unavailable');
    const m=await response.json();
    const names=[...new Set(m.parts.map(p=>p[0]))];
    const data=new Map();
    let done=0;
    const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    for(let k=0;k<names.length;k+=4){
      await Promise.all(names.slice(k,k+4).map(async file=>{
        const r=await fetch(file);
        if(!r.ok)throw Error('Section unavailable');
        data.set(file,new Uint8Array(await r.arrayBuffer()));
        done++;
        update('正在合并素材 '+done+' / '+names.length);
      }));
    }
    const chunks=[decode(m.prefix),...m.parts.map(([file,a,b])=>data.get(file).subarray(a,b)),decode(m.suffix)];
    const packed=new Blob(chunks,{type:'application/zip'});
    if(packed.size!==m.size)throw Error('Length mismatch');
    if(window.crypto && window.crypto.subtle){
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await packed.arrayBuffer()))).map(b=>b.toString(16).padStart(2,'0')).join('');
      if(hash!==m.sha256)throw Error('Integrity check failed');
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(packed);
    a.download=m.name;
    a.textContent='点击保存 '+m.name;
    statusBar.textContent='文件已就绪。如果下载未开始，请';
    statusBar.appendChild(a);
    a.click();
  } catch {
    statusBar.innerHTML='合并未完成，请重试或<a href="#subsets">按题号下载独立小包</a>。';
    document.querySelector('#subsets').open=true;
  } finally {
    links.forEach((a,i)=>{a.innerHTML=old[i];});
    assembling=false;
  }
}
document.querySelectorAll('a[data-bundle]').forEach(a=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();bundle(a.dataset.bundle);
});
const wanted=new URLSearchParams(location.search).get('download');
if(wanted){
  if(['vision','new'].includes(wanted)){mode=wanted;filterMode();}
  history.replaceState(null,'',location.pathname+location.hash);
  bundle(wanted);
}
