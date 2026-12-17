(() => {
 const all = sel => [...document.querySelectorAll(sel)];
 const get = sel => document.querySelector(sel);
 const buttons = all('[data-film]');
 const clips = all('.screen:last-child video');
 const filters = all('.filters button');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const freeze = get('.freeze');
 const dialog = get('dialog');
 const player = dialog.querySelector('video');
 const visible = new Set();
 let paused = reduced.matches || Boolean(navigator.connection?.saveData);
 let list = [], current = 0;
 function sync(){
   freeze.classList.toggle('off',paused);
   freeze.textContent = paused ? 'Vorschau starten' : 'Vorschau pausieren';
   clips.forEach(v=>{
     v.muted = true;
     if(!visible.has(v)||document.hidden||paused||dialog.open||v.closest('[hidden]')) v.pause();
     else if(v.paused) v.play().catch(()=>{});
   });
 }
 const observer = new IntersectionObserver(entries=>{
   for(const e of entries){
     if(e.isIntersecting&&e.intersectionRatio>=.18) visible.add(e.target);
     else visible.delete(e.target);
   }
   sync();
 },{threshold:[0,.18]});
 clips.forEach(v=>observer.observe(v));
 freeze.hidden = false;
 freeze.onclick=()=>{paused=!paused;sync()};
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden) player.pause();
   sync();
 });
 window.addEventListener('pageshow',sync);
 get('.filters').hidden=false;
 filters.forEach((b,i)=>b.onclick=()=>{
   filters.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
   all('figure').forEach(el=>el.hidden=i!==0&&!el.dataset.client.includes(b.textContent));
   sync();
 });
 function show(index){
   current=(index+list.length)%list.length;
   const source=list[current].querySelector('video');
   player.pause();
   player.poster=source.poster;
   player.src=source.src;
   player.muted=source.hasAttribute('data-silent');
   get('#film-title').textContent=source.getAttribute('aria-label')+(player.muted?' · Ohne Ton':'');
   player.play().catch(()=>{});
 }
 buttons.forEach(b=>b.onclick=()=>{
   const v=b.querySelector('video');
   if(!dialog.showModal){location.href=v.src;return}
   list=all('figure:not([hidden]) .preview');
   if(b.classList.contains('screen')) list=all('.preview');
   get('.prev').hidden=get('.next').hidden=list.length<2;
   dialog.showModal();
   sync();
   show(list.findIndex(el=>el.dataset.film===b.dataset.film));
 });
 get('.close').onclick=()=>dialog.close();
 get('.prev').onclick=()=>show(current-1);
 get('.next').onclick=()=>show(current+1);
 dialog.addEventListener('keydown',e=>{
   if(e.target===player)return;
   if(e.key==='ArrowLeft')show(current-1);
   if(e.key==='ArrowRight')show(current+1);
 });
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{
   player.pause();player.removeAttribute('src');player.load();sync();
 };
 sync();
})();