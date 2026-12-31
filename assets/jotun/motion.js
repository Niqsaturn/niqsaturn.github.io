'use strict';
// Short game scenes: they run only while they are on screen, and never for people who asked for less motion. One button stops all of them.
(()=>{
 const films=[...document.querySelectorAll('video[data-film]')];if(!films.length)return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');let held=calm.matches;const seen=new Set();
 const go=film=>{if(!held&&seen.has(film)&&!document.hidden)film.play().catch(()=>{});else film.pause();};
 const all=()=>{films.forEach(go);for(const b of buttons)b.textContent=held?'Play scene':'Pause scene';};
 const buttons=films.map(film=>{const b=document.createElement('button');b.type='button';b.className='film-stop';b.addEventListener('click',()=>{held=!held;all();});film.after(b);return b;});
 const watch=new IntersectionObserver(list=>{for(const v of list){v.isIntersecting?seen.add(v.target):seen.delete(v.target);go(v.target);}},{threshold:.15});films.forEach(f=>watch.observe(f));
 document.addEventListener('visibilitychange',()=>films.forEach(go));calm.addEventListener('change',e=>{held=e.matches;all();});all();
})();
