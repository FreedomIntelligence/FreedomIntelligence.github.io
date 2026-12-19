'use strict';
const byId=id=>document.getElementById(id);
const tasks=JSON.parse(byId('tasks').textContent);
const links=[...document.querySelectorAll('.menu a')],tabs=[...document.querySelectorAll('.tabs button')];
const sound=byId('sound'),piano=byId('piano'),channel=byId('channel'),track=byId('track'),seek=byId('seek');
const play=byId('play'),rate=byId('rate'),repeat=byId('repeat'),canvas=byId('wave');
let active=tasks[0],mode='all',lang='zh-CN',requestId=0,blobURL='',raf=0,cache='',bytes,env=[],peak=1,timer;
const fmt=x=>String(Math.floor(x)).padStart(2,'0');
const clock=x=>fmt(x/60)+':'+fmt(x%60)+'.'+fmt(Math.floor(x*100+.0001)%100);
const variants=JSON.parse(byId('conditions').textContent);
const controls=[...document.querySelectorAll('#compare button')];
let view='av';
const fits=t=>mode==='all'||t.mode===mode||(mode==='new'&&+t.id.slice(-2)>=14&&t.mode!=='av')||(mode==='dice'&&+t.id.slice(-2)>=23);
const shown=()=>tasks.filter(fits);
controls.forEach(btn=>btn.onclick=()=>render(active,btn.dataset.view));
function jump(t){
 if(location.hash!=='#'+t.id)location.hash=t.id;
 else render(t);
}
function syncVideo(force=false){
 if(piano.hidden||!piano.getAttribute('src'))return;
 if(force||Math.abs(piano.currentTime-sound.currentTime)>.055)piano.currentTime=sound.currentTime;
 piano.playbackRate=sound.playbackRate;
 if(sound.paused){piano.pause();return}
 if(piano.paused && sound.currentTime<active.duration-.003)piano.play().catch(()=>{});
}
function paint(){
 const w=canvas.width,h=canvas.height,g=canvas.getContext('2d'),r=window.devicePixelRatio||1;
 const mid=h/2,k=sound.currentTime/active.duration;
 g.clearRect(0,0,w,h);
 g.fillStyle='#37374d';
 for(let i=1;i<8;i++)g.fillRect(i*w/8,0,r*.7,h);
 g.fillStyle='#55546c';g.fillRect(0,mid,w,r);
 const bars=Math.max(1,Math.floor(w/(2.8*r))),dx=w/bars;
 if(!sound.muted)for(let i=0;i<bars;i++){
  const lo=Math.floor(i*env.length/bars),hi=Math.ceil((i+1)*env.length/bars);
  let m=0;for(let j=lo;j<hi;j++)if(env[j]>m)m=env[j];
  const v=Math.max(.75*r, Math.pow(m/peak,.66)*mid*.96);
  g.fillStyle=i/bars<k?'#99f0d3':'#bbb8ff';
  g.fillRect(i*dx,mid-v,Math.max(r,dx*.63),2*v);
 }
 g.fillStyle='#ffb177';g.fillRect(Math.min(w-2*r,k*w),0,2*r,h);
}
function resize(){
 const r=window.devicePixelRatio||1;
 canvas.width=Math.max(1,Math.round(canvas.clientWidth*r));
 canvas.height=Math.max(1,Math.round(canvas.clientHeight*r));
 paint();
}
function draw(){
 byId('clock').textContent=clock(sound.currentTime);
 seek.value=sound.currentTime;
 seek.setAttribute('aria-valuetext',clock(sound.currentTime));
 paint();
}
function tick(){
 draw();
 if(!sound.paused){syncVideo();raf=requestAnimationFrame(tick)}
}
function visualState(){
 const paused=sound.paused, name=paused?'播放':'暂停';
 play.title=name;play.setAttribute('aria-label',name);
 play.querySelector('path').setAttribute('d',paused?'M6.5 4v16l13-8Z':'M6 4h4v16H6zm8 0h4v16h-4z');
 byId('active').classList.toggle('playing',!paused);
 cancelAnimationFrame(raf);syncVideo(true);tick();
}
function err(){byId('audioerror').hidden=false;byId('audioerror').textContent='无法试听，请下载原文件播放。'}
sound.onplay=visualState;sound.onpause=visualState;
sound.onended=()=>{if(!piano.hidden){piano.pause();piano.currentTime=active.duration;}draw()};
sound.onseeked=()=>{syncVideo(true);draw()};
sound.onerror=()=>{if(sound.getAttribute('src'))err()};
play.onclick=()=>{if(sound.paused){sound.play().catch(e=>{if(e.name!=='AbortError')err()})}else sound.pause()};
repeat.onclick=()=>{sound.loop=!sound.loop;repeat.setAttribute('aria-pressed',String(sound.loop))};
rate.onchange=()=>{sound.playbackRate=+rate.value;syncVideo(true)};
seek.oninput=()=>{sound.currentTime=+seek.value;syncVideo(true);draw()};
new ResizeObserver(resize).observe(canvas);
function prepare(buf,c){
 const view=new DataView(buf);
 const tag=n=>String.fromCharCode(...new Uint8Array(buf,n,4));
 if(tag(0)!=='RIFF'||tag(8)!=='WAVE')throw Error();
 let off=12;
 while(off+8<buf.byteLength && tag(off)!=='data'){
  let size=view.getUint32(off+4,true);off+=8+size+(size%2);
 }
 const ch=view.getUint16(22,true),hz=view.getUint32(24,true);
 if(ch!==active.ch||c>=ch||view.getUint16(34,true)!==16)throw Error();
 const n=view.getUint32(off+4,true)/2/ch,bin=Math.max(1,Math.floor(n/2400));
 const mono=ch>1?new ArrayBuffer(n*2+44):buf;
 if(ch>1){
  const v=new DataView(mono);
  new Uint8Array(mono,0,44).set(new Uint8Array(buf,0,44));
  v.setUint32(4,n*2+36,true);v.setUint16(22,1,true);v.setUint32(28,hz*2,true);v.setUint16(32,2,true);v.setUint32(40,n*2,true);
 }
 const a=new Int16Array(buf,off+8,n*ch),dst=ch>1?new Int16Array(mono,44,n):null;
 env=new Uint16Array(Math.ceil(n/bin));peak=1;
 for(let i=0;i<n;i++){
  const v=a[i*ch+c];if(dst)dst[i]=v;
  const j=Math.floor(i/bin),x=Math.abs(v);
  if(x>env[j])env[j]=x;
  if(x>peak)peak=x;
 }
 return mono;
}
async function load(keep=false){
 const token=++requestId,path=active.wav[+track.value||0],pos=keep?sound.currentTime:0,resume=keep&&!sound.paused;
 sound.pause();play.disabled=true;seek.disabled=true;
 sound.removeAttribute('src');sound.load();
 if(blobURL)URL.revokeObjectURL(blobURL);
 env=[];draw();byId('audioerror').hidden=true;
 try{
  if(cache!==path){
   const res=await fetch(path);
   if(!res.ok)throw Error();
   const b=await res.arrayBuffer();if(token!==requestId)return;
   bytes=b;cache=path;
  }
  const mono=prepare(bytes,+channel.value||0);
  blobURL=URL.createObjectURL(new Blob([mono],{type:'audio/wav'}));
  sound.onloadedmetadata=()=>{
   if(token!==requestId)return;
   sound.playbackRate=+rate.value;
   sound.currentTime=Math.min(pos,sound.duration);
   play.disabled=seek.disabled=false;draw();
   if(resume)sound.play().catch(()=>{});
  };
  sound.src=blobURL;resize();
 }catch{if(token===requestId)err()}
}
track.onchange=()=>load();
channel.onchange=()=>load(true);
function wording(){
 const card=variants.find(q=>q.id===active.id&&q.condition===view)||active;
 byId('prompt').textContent=lang==='zh-CN'?card.prompt:card.prompt_en;
 byId('prompt').lang=lang;byId('lang').textContent=lang==='zh-CN'?'English':'中文';
 byId('txt').href='prompts/'+active.id+(view==='av'?'':'.'+view)+(lang==='zh-CN'?'.txt':'.en.txt');
 byId('copy').lastElementChild.textContent='复制题面';
}
byId('lang').onclick=()=>{lang=lang==='zh-CN'?'en':'zh-CN';wording()};
byId('copy').onclick=async()=>{
 const el=byId('prompt'),cap=byId('copy').lastElementChild;
 try{await navigator.clipboard.writeText(el.textContent);cap.textContent='已复制'}
 catch{const r=document.createRange();r.selectNodeContents(el);const s=window.getSelection();s.removeAllRanges();s.addRange(r);cap.textContent=document.execCommand('copy')?'已复制':'请手动复制'}
 clearTimeout(timer);timer=setTimeout(()=>cap.textContent='复制题面',1600);
};
const srcToggle=byId('sourceToggle');
function expandSources(on){
 byId('sourceDetail').hidden=!on;
 srcToggle.setAttribute('aria-expanded',String(on));
 srcToggle.querySelector('span').textContent=on?'收起来源':'原始文件 · '+active.originals.length;
}
srcToggle.onclick=()=>expandSources(byId('sourceDetail').hidden);
function showSources(t){
 const anchor=byId('dataset');
 anchor.href=t.origin;
 anchor.querySelector('span').textContent=t.dataset;
 byId('sourceLocator').textContent=t.locator;
 byId('sourceBasis').textContent=t.basis;
 for(const [target,parts] of [['sourceFiles',t.originals],['truthFiles',t.truth]]){
  byId(target).replaceChildren(...parts.map(([name,url])=>{
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    a.textContent=name+' ↗';
    return a;
  }));
 }
 expandSources(false);
}
function render(t,condition='av'){
 view=condition;
 const extra=variants.find(v=>v.id===t.id&&v.condition===condition);
 byId('compare').hidden=!extra;
 controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 sound.muted=view==='video';
 byId('active').classList.toggle('muted',sound.muted);

 if(!fits(t))mode='all';
 const list=shown(),i=list.indexOf(t);
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 links.forEach((a,j)=>{a.hidden=!fits(tasks[j]);a.setAttribute('aria-current',String(tasks[j]===t))});
 const selected=links[tasks.indexOf(t)],menu=selected.parentElement;
 if(menu.scrollHeight>menu.clientHeight+2&&(selected.offsetTop<menu.scrollTop||selected.offsetTop+selected.offsetHeight>menu.scrollTop+menu.clientHeight))menu.scrollTop=selected.offsetTop-90;
 if(menu.scrollWidth>menu.clientWidth)menu.scrollLeft=selected.offsetLeft-menu.offsetLeft-32;
 byId('back').disabled=byId('forward').disabled=list.length===1;
 byId('back').onclick=()=>jump(list[(i+list.length-1)%list.length]);
 byId('forward').onclick=()=>jump(list[(i+1)%list.length]);
 sound.pause();piano.pause();active=t;
 byId('title').textContent=t.title;
 byId('taskId').textContent=t.id+'　/　'+t.label;
 byId('source').href='sources/#'+t.id;
 showSources(t);
 byId('format').textContent=sound.muted?'仅画面 · 静音':t.format;
 byId('duration').textContent=t.stamp;
 byId('duration').hidden=t.ch>1||t.wav.length>1;
 byId('endtime').textContent='/ '+clock(t.duration);
 seek.max=t.duration;
 byId('ticks').replaceChildren(...Array.from({length:5},(_,i)=>{let v=document.createElement('span');v.textContent=+(t.duration*i/4).toFixed(2)+'s';return v}));
 byId('channelbox').hidden=t.ch===1;byId('trackbox').hidden=t.wav.length===1;
 channel.replaceChildren(...Array.from({length:t.ch},(_,i)=>new Option('CH '+fmt(i+1),i)));
 track.replaceChildren(...t.wav.map((f,i)=>new Option(fmt(i+1)+' / '+t.wav.length,i)));
 piano.hidden=t.mode!=='av'||view==='audio';
 if(!piano.hidden){piano.src=t.media.find(f=>f.endsWith('mp4'));piano.load()}else piano.removeAttribute('src');
 const files=byId('files');files.replaceChildren();
 let target=files;
 if(t.media.length>2){
  const d=document.createElement('details'),s=document.createElement('summary');s.textContent='逐条下载 11 个 WAV';d.append(s);files.append(d);
  target=document.createElement('div');target.className='links';d.append(target);
 }
 t.media.forEach((f,j)=>{
  if(extra&&!extra.media.includes(f))return;
  const a=document.createElement('a');a.download='';a.href=f;
  a.append(byId('txt').firstElementChild.cloneNode(true),document.createTextNode(f.split('/').pop()+' · '+t.sizes[j]));target.append(a);
 });
 const note=byId('notice');
 note.textContent=extra?'点数预测仅作探索，不计入主分。请在不同会话中分别提交对应的题面和文件。'+(t.id==='ALE-23'?'原片带配乐，开盅画面已移除。':'本题与 ALE-25 有同源片段。'):t.id==='ALE-25'?'请同时下载视频和录音。两条轨道故意错配，原始素材与 ALE-24 部分重叠。':t.ch>1?'当前只试听一个麦克风通道。正式评测请上传完整的 '+t.ch+' 通道 WAV。':t.mode==='av'?'附加题需同时提交录音和静音俯拍视频，不计入听觉主分。':t.wav.length>1?'上方可切换录音。请按编号顺序一次提交全部 11 个文件。':'';
 note.hidden=!note.textContent;
 wording();load();
}
function fromLocation(){
 const t=tasks.find(x=>'#'+x.id===location.hash);
 if(t||!sound.getAttribute('src')||location.hash==='')render(t||tasks[0]);
}
for(const b of tabs)b.onclick=()=>{
 mode=b.dataset.mode;
 const list=shown();jump(list.includes(active)?active:list[0]);
};
window.addEventListener('hashchange',fromLocation);
fromLocation();
const statusBar=document.querySelector('#downloadStatus');
let assembling=false;
async function bundle(which) {
  if(assembling || !['audio','all','mono','array','av','new','dice'].includes(which))return;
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
  if(['mono','array','av','new','dice'].includes(wanted)){mode=wanted;render(shown()[0]);}
  history.replaceState(null,'',location.pathname+location.hash);
  bundle(wanted);
}
