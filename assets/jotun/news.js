'use strict';
// The same notes the Jotun library shows. Everything is written as text, never as markup.
fetch('/jotun/news.json').then(r=>r.ok?r.json():Promise.reject()).then(list=>{
 const box=document.getElementById('newsList');box.replaceChildren();
 for(const v of list.slice(0,6)){
  const a=document.createElement('article'),g=document.createElement('p'),h=document.createElement('h3'),p=document.createElement('p'),d=new Date(v.date+'T12:00:00');
  g.className='from';g.textContent=v.game+', '+d.toLocaleDateString('en-GB',{day:'numeric',month:'long'});h.textContent=v.title;p.textContent=v.text;a.append(g,h,p);box.append(a);
 }
}).catch(()=>{});
