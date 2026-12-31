/* En-Route public web placements, never loaded in the native game or credential pages.
 * Publisher-supplied display units for niqsaturn.github.io only.
 * Free visitors always see ads; only Royal Pass removes them. Visitors choose about cookies, not about ads:
 * without cookies (or with a browser privacy signal) and where the network has nothing, our own ads and a
 * plain labelled Adsterra link fill the place. No automatic popunders, social bar, autoplay or interstitials.
 */
(() => {
 'use strict';
 // The homepage sign-in view must never execute third-party advertising code.
 if(new URLSearchParams(location.search).get('signin')==='1')return;
 const API=window.EnRouteApiRoot||'https://en-route.ringtail-anoles.ts.net:8443/enroute-account/api';
 const KEY='enroute-ad-free-receipt-v1';
 const DISPLAY='enroute-account-display-v1';
 function clearInvalidReceipt(){try{localStorage.removeItem(KEY);if(!(Number(localStorage.getItem('enroute-web-session-until-v1'))>Date.now()))localStorage.removeItem(DISPLAY);}catch{}window.dispatchEvent(new Event('enroute-account-display-changed'));}
 const CONSENT_KEY='enroute-ads-consent-v1';
 function hasConsent(){try{return navigator.globalPrivacyControl!==true&&localStorage.getItem(CONSENT_KEY)==='allow';}catch{return false;}}
 const PAGES=new Set(['/','/index.html','/en-route/','/en-route/index.html','/yokai-si/','/yokai-si/index.html']);
 function isHome(){return PAGES.has(location.pathname);}
 function isOverview(){return location.pathname==='/forum/'&&!location.search&&!!document.querySelector('.forum-category-grid');}
 const SMARTLINK='https://ardance.org/4/96690547e7ef91f0eae1db7477059bde';
 let sponsorLink=null;
 function setSponsorVisible(visible){
  if(!sponsorLink)return;
  sponsorLink.hidden=!visible;
  if(visible)sponsorLink.href=SMARTLINK;
  else sponsorLink.removeAttribute('href');
 }
 function addConsentControls(){
  if(!isHome()&&!location.pathname.startsWith('/forum/'))return;
  const footer=document.querySelector('footer');
  if(!footer)return;
  const toggle=document.createElement('button');toggle.type='button';toggle.className='enroute-privacy-toggle';toggle.textContent='AD COOKIES';
  footer.append(toggle);
  if(isHome()){
   sponsorLink=document.createElement('a');sponsorLink.className='enroute-sponsor-link';sponsorLink.hidden=true;
   sponsorLink.textContent='Advertisement · Sponsored offer (external site)';
   sponsorLink.target='_blank';sponsorLink.rel='sponsored noopener noreferrer';
   sponsorLink.addEventListener('click',e=>{if(permission!==true||!isHome())e.preventDefault();});
   footer.append(sponsorLink);
  }
  const panel=document.createElement('section');panel.className='enroute-ad-consent';panel.hidden=true;panel.setAttribute('aria-label','Ad cookies');
  panel.innerHTML='<div><strong>Ads keep our games free</strong><p>May our advertising partner Adsterra use cookies for them? You will see ads either way. <a href="/privacy.html">Privacy policy</a></p></div><div class="enroute-consent-actions"><button type="button" data-ad-choice="allow">Allow cookies</button><button type="button" data-ad-choice="deny">Ads without cookies</button></div>';
  const main=document.querySelector('main');
  if(main)main.before(panel);else footer.before(panel);
  const open=()=>{panel.hidden=false;panel.scrollIntoView({block:'nearest'});panel.querySelector('button')?.focus({preventScroll:true});};
  toggle.addEventListener('click',()=>panel.hidden?open():panel.hidden=true);
  for(const button of panel.querySelectorAll('[data-ad-choice]'))button.addEventListener('click',()=>{
   try{localStorage.setItem(CONSENT_KEY,button.dataset.adChoice);}catch{return;}
   panel.hidden=true;
   // User-directed reload clears previously executed third-party scripts.
   location.reload();
  });
  try{if(permission===true&&navigator.globalPrivacyControl!==true&&!localStorage.getItem(CONSENT_KEY))panel.hidden=false;}catch{}
  return panel;
 }
 const CLASSIC='https://bellnewyork.org/22/';
 const NATIVE='https://bellnewyork.org/21/be1a8a1c143387189d74d1320ee44168';
 const NATIVE_CONTAINER='container-be1a8a1c143387189d74d1320ee44168';
 const UNITS=Object.freeze({
  'home-native-banner':{native:true,width:Math.min(728,innerWidth-30),height:200},
  'home-after-trailer':{
   desktop:{key:'a0261380ef2e82bd8c4b5a434343b60e',width:468,height:60},
   mobile:{key:'4865dab6a42861a675c208bd9ca29990',width:320,height:50}},
  'home-after-download':{
   desktop:{key:'0110caa50cdb0e60674a5e3e367fd539',width:300,height:250},
   mobile:{key:'0110caa50cdb0e60674a5e3e367fd539',width:300,height:250}},
  'home-rail-300':{desktopOnly:true,desktop:{key:'055cf75d0cca3b64fcc9a8e4f45e3d9b',width:160,height:300}},
  'home-rail-600':{desktopOnly:true,desktop:{key:'6671778357e4f203e4ff702410873e1d',width:160,height:600}},
  'forum-above-categories':{
   desktop:{key:'0110caa50cdb0e60674a5e3e367fd539',width:300,height:250},
   mobile:{key:'0110caa50cdb0e60674a5e3e367fd539',width:300,height:250}},
  'forum-below-categories':{native:true,width:Math.min(728,innerWidth-30),height:260}
 });
 let permission=null;
 let statusPromise=null;
 let checkedAt=0;
 let checkInFlight=false;
 let mountingEpoch=null,placementPending=false;
 const STATUS_INTERVAL=120000;
 let refreshInFlight=false,refreshAgain=false;
 // Invalidate all pending placements when the forum navigates away.
 let visibilityEpoch=0;
 const lazyReady=new Set(),lazyObservers=new Map();
 function nearPlacement(box,onlyForum){
  const name=box.dataset.adsterraZone;
  const anchor=document.querySelector('[data-ad-lazy-anchor="'+name+'"]')||(name.startsWith('home-rail-')?document.querySelector('#trailer,[data-ad-rail-anchor]'):null);
  if(!anchor||lazyReady.has(name)||typeof IntersectionObserver!=='function')return true;
  if(!lazyObservers.has(name)){
   const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();lazyObservers.delete(name);lazyReady.add(name);
    if(permission===true){if(mountingEpoch===visibilityEpoch)placementPending=true;else void show(onlyForum);}
   },{rootMargin:'450px 0px',threshold:0});
   lazyObservers.set(name,observer);observer.observe(anchor);
  }
  return false;
 }
 function allZones(){return [...document.querySelectorAll('[data-adsterra-zone]')];}
 function reset(){allZones().forEach(el=>{el.hidden=true;el.dataset.adsterraReady='false';});}
 /** Our own ads, taking turns with the labelled Adsterra link, wherever the network may not or cannot show one. */
 const OWN=Object.freeze([
  ['refrax-g','Refrax G: Explore the unseen Earth.','https://github.com/Niqsaturn/RefraxG'],
  ['earth-blueprint','Niqsaturn / Blueprint: Build your own observatory.','https://niqsaturn.gumroad.com/l/earth-wave-blueprint'],
  ['earth-research','Niqsaturn / Research: Go deeper into wave physics.','https://niqsaturn.gumroad.com/l/earth-wave-research'],
  ['game-assets','Niqsaturn / Game Assets: Give your worlds a life of their own.','https://niqsaturn.gumroad.com'],
  ['app-dev','Niqsaturn / App Dev: Your idea deserves to exist.','https://niqsaturn.gumroad.com'],
  ['game-dev','Niqsaturn / Game Dev: From first mechanic to final boss.','https://niqsaturn.gumroad.com']]);
 const OWN_SIZES=[[300,600],[300,250],[728,90],[320,50]];
 let turn=Math.floor(Math.random()*OWN.length);
 function fill(box){
  const mount=box.querySelector('[data-adsterra-mount]');if(!mount||permission!==true)return false;
  const rail=box.dataset.adsterraZone.startsWith('home-rail-');
  box.hidden=false;const room=placementWidth(box),tall=box.dataset.adsterraZone==='home-after-download'||box.dataset.adsterraZone==='forum-above-categories';
  const size=rail?null:OWN_SIZES.find(([w,h])=>w<=room&&(tall?h===250:h<=90));
  const link=document.createElement('a');link.target='_blank';mount.style.cssText='margin:0 auto;';
  if(size&&(tall||turn%3!==2)){
   const [id,text,page]=OWN[turn++%OWN.length],img=document.createElement('img');
   img.src='/assets/own-ads/'+id+'-'+size[0]+'x'+size[1]+'.webp';img.width=size[0];img.height=size[1];img.alt=text;
   link.className='own-ad';link.rel='noopener noreferrer';link.href=page+'?'+new URLSearchParams({utm_source:location.pathname.startsWith('/en-route/')?'en-route':location.pathname.startsWith('/yokai-si/')?'yokai-si':'jotun',utm_medium:'display',utm_campaign:id});link.append(img);
  }else{
   turn++;link.className='sponsor-card'+(rail?' rail':'');link.rel='sponsored noopener noreferrer';link.referrerPolicy='strict-origin-when-cross-origin';link.href=SMARTLINK;
   const b=document.createElement('b'),i=document.createElement('span');b.textContent='Sponsored offer';i.textContent='View offer';link.append(b,i);
  }
  mount.replaceChildren(link);box.dataset.adsterraReady='true';box.dataset.adsterraState='own';return true;
 }
 async function mayShowAds(){
  let receipt=null;
  try{receipt=localStorage.getItem(KEY);}catch{return true;}
  if(!receipt)return true;
  // A malformed local value is not a membership entitlement.
  if(!/^v2\.[A-Za-z0-9_-]{70}$/.test(receipt)){
   clearInvalidReceipt();
   return true;
  }
  try{
   const response=await fetch(API+'/ads/verify',{
    method:'POST',mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',
    referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({receipt}),signal:AbortSignal.timeout(7000)
   });
   if(!response.ok)return false; // If the service is unavailable, do not accidentally display ads to a member.
   const result=await response.json();
   if(result.adFree!==true&&result.adFree!==false)return false;
   // Keep the opaque ad-only browser proof for free AND paid accounts.
   // Never overwrite a different login or sign-out that occurred during fetch.
   if(localStorage.getItem(KEY)!==receipt)return false;
   if(typeof result.receipt==='string'&&/^v2\.[A-Za-z0-9_-]{70}$/.test(result.receipt)){
    if(result.receipt!==receipt)localStorage.setItem(KEY,result.receipt);
   }else if(result.adFree===false){
    clearInvalidReceipt();
   }
   return result.adFree===false;
  }catch{return false;}
 }
 function ensurePermission(force=false){
  if(checkInFlight)return statusPromise;
  if(!force&&statusPromise&&Date.now()-checkedAt<STATUS_INTERVAL)return statusPromise;
  checkInFlight=true;
  statusPromise=mayShowAds().then(result=>(permission=result),()=>(permission=false))
   .finally(()=>{checkedAt=Date.now();checkInFlight=false;});
  return statusPromise;
 }
 function eligible(box){
  return !box.closest('form')&&box.querySelector('[data-adsterra-mount]')&&Object.hasOwn(UNITS,box.dataset.adsterraZone);
 }
 function creativePresent(mount){
  return !!mount.querySelector('iframe,object,embed,img[src],video[src],a[href] img');
 }
 function awaitCreative(box,mount,script,epoch){
  box.hidden=false;
  box.dataset.adsterraReady='loading';
  box.dataset.adsterraState='loading';
  return new Promise(resolve=>{
   let settled=false;
   const observer=new MutationObserver(()=>{
    if(creativePresent(mount))finish(true);
   });
   const timeout=setTimeout(()=>finish(false),15000);
   function finish(filled){
    if(settled)return;
    settled=true;clearTimeout(timeout);observer.disconnect();
    if(epoch!==visibilityEpoch){resolve(false);return;}
    box.dataset.adsterraReady=filled?'true':'false';
    box.dataset.adsterraState=filled?'filled':'no-fill';
    if(!filled)fill(box);
    resolve(filled);
   }
   observer.observe(mount,{childList:true,subtree:true});
   script.onerror=()=>finish(false);
   script.onload=()=>{if(creativePresent(mount))finish(true);};
   if(creativePresent(mount))finish(true);
  });
 }
 function placementWidth(box){
  const parent=box.parentElement;if(!parent)return 0;
  const parentStyle=getComputedStyle(parent),slotStyle=getComputedStyle(box);
  const padding=s=>(parseFloat(s.paddingLeft)||0)+(parseFloat(s.paddingRight)||0);
  return Math.min(parent.clientWidth-padding(parentStyle),parseFloat(slotStyle.maxWidth)||Infinity)-padding(slotStyle);
 }
 // The classic publisher snippets are parser-inserted synchronous scripts.
 // Each runs in its own sandboxed HTML document, not a dynamically appended
 // top-level script (which browsers can prevent from using document.write).
 // A frame's existence is not treated as evidence of a paid impression.
 function mountClassic(box,unit,epoch){
  const mount=box.querySelector('[data-adsterra-mount]');
  if(!mount||unit.width>placementWidth(box))return Promise.resolve(false);
  const frame=document.createElement('iframe');
  frame.title='Advertisement';frame.width=String(unit.width);frame.height=String(unit.height);
  frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.style.cssText='display:block;border:0;margin:0 auto;max-width:100%;';
  mount.style.minHeight=unit.height+'px';mount.style.maxWidth=unit.width+'px';mount.style.margin='0 auto';
  box.hidden=false;box.dataset.adsterraReady='loading';box.dataset.adsterraState='loading';
  const options=JSON.stringify({key:unit.key,format:'iframe',height:unit.height,width:unit.width,params:{}});
  // Only constant publisher keys and numeric dimensions enter srcdoc.
  frame.srcdoc='<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body>'+
   '<script>const report=()=>{if(document.querySelector("iframe,object,embed,img[src],video[src]"))parent.postMessage("enroute-ad-media-present","'+location.origin+'")};new MutationObserver(report).observe(document.body,{childList:true,subtree:true});<\/script>'+
   '<script>atOptions='+options+';<\/script><script data-cfasync="false" src="'+CLASSIC+unit.key+'"><\/script>'+
   '<script>report();<\/script></body></html>';
  return new Promise(resolve=>{
   let settled=false;
   function finish(present){
    if(settled)return;settled=true;clearTimeout(timer);window.removeEventListener('message',onMessage);
    if(epoch!==visibilityEpoch){resolve(false);return;}
    box.dataset.adsterraReady=present?'true':'false';box.dataset.adsterraState=present?'filled':'no-fill';
    if(!present)fill(box);resolve(present);
   }
   function onMessage(event){if(event.source===frame.contentWindow&&event.origin==='null'&&event.data==='enroute-ad-media-present')finish(true);}
   const timer=setTimeout(()=>finish(false),20000);
   window.addEventListener('message',onMessage);
   frame.addEventListener('error',()=>finish(false),{once:true});
   mount.append(frame);
  });
 }
 async function mountNative(box,epoch){
  const mount=box.querySelector('[data-adsterra-mount]');
  if(!mount)return false;
  mount.style.minHeight='200px';mount.style.maxWidth='728px';mount.style.margin='0 auto';
  const container=document.createElement('div');container.id=NATIVE_CONTAINER;
  const script=document.createElement('script');
  script.async=true;script.fetchPriority='high';script.dataset.cfasync='false';script.src=NATIVE;
  const filled=awaitCreative(box,mount,script,epoch);
  // Keep the provider container present before the asynchronous loader runs.
  mount.append(container,script);
  return filled;
 }
 async function show(onlyForum=false){
  const epoch=visibilityEpoch;
  if(mountingEpoch===epoch)return false;
  mountingEpoch=epoch;
  try{
  const routeAllowed=()=>{
   if(epoch!==visibilityEpoch||permission!==true||(!onlyForum&&!isHome()))return false;
   if(onlyForum&&(!location.pathname.startsWith('/forum/')||location.search||
      !document.querySelector('.forum-category-grid'))){
    hide();return false;
   }
   return true;
  };
  if(!await ensurePermission()){
   if(epoch===visibilityEpoch){
    const mounted=allZones().some(box=>box.querySelector('[data-adsterra-mount]')?.children.length);
    if(mounted)hide();else reset();
   }
   return false;
  }
  if(!routeAllowed())return false;
  setSponsorVisible(!onlyForum&&isHome());
  const zones=allZones().filter(eligible);
  for(const box of zones){
   if(!routeAllowed())return false;
   if(box.dataset.adsterraReady==='true'){box.hidden=false;continue;}
   if(['loading','no-fill'].includes(box.dataset.adsterraState))continue;
   const unit=UNITS[box.dataset.adsterraZone];
   if(!unit||(unit.desktopOnly&&innerWidth<1200)||!nearPlacement(box,onlyForum))continue;
   if(!hasConsent()){fill(box);continue;}
   if(unit.native){
    if(!onlyForum&&box.dataset.adsterraZone!=='home-native-banner')continue;
    void mountNative(box,epoch);
    if(!routeAllowed())return false;
    continue;
   }
   const preferred=innerWidth<720?unit.mobile:unit.desktop;
   const size=preferred&&preferred.width<=placementWidth(box)?preferred:unit.mobile&&unit.mobile.width<=placementWidth(box)?unit.mobile:null;
   if(size){
    void mountClassic(box,size,epoch);
    if(!routeAllowed())return false;
   }else fill(box);
  }
  return true;
  }finally{if(mountingEpoch===epoch){mountingEpoch=null;if(placementPending){placementPending=false;queueMicrotask(()=>{if(permission===true&&(isHome()||isOverview()))void show(isOverview());});}}}
 }
 function hide(){
  hideAdsterra();
 }
 function hideAdsterra(){
  visibilityEpoch++;placementPending=false;setSponsorVisible(false);
  allZones().forEach(box=>{
   box.hidden=true;
   box.dataset.adsterraReady='false';
   delete box.dataset.adsterraState;
   const mount=box.querySelector('[data-adsterra-mount]');
   if(mount)mount.replaceChildren();
  });
  
 }
 window.EnRouteAdPlacements=Object.freeze({show,hide});
 void ensurePermission().then(()=>{addConsentControls();if(isHome()||isOverview())void show(isOverview());});
 async function refreshEntitlement(force=false){
  if(refreshInFlight||checkInFlight){if(force){refreshAgain=true;statusPromise?.finally(()=>{if(refreshAgain&&!refreshInFlight&&!checkInFlight){refreshAgain=false;void refreshEntitlement(true);}});}return;}
  if(document.hidden&&!force)return;
  if(!force&&Date.now()-checkedAt<STATUS_INTERVAL)return;
  // Anonymous pages do not contact the account service unnecessarily.
  let receipt;
  try{receipt=localStorage.getItem(KEY);}catch{return;}
  if(!receipt&&!force&&permission===true)return;
  refreshInFlight=true;
  try{
   const before=permission;
   const allowed=await ensurePermission(true);
   if(before===allowed)return;
   if(!allowed){
     hide();
    // A reload removes already-executed vendor JS from this document.
    // Stop and remove the visible ads immediately; never refresh ad inventory automatically.
    return;
   }
   const forum=location.pathname.startsWith('/forum/');
   if(isHome()||isOverview())void show(forum);
  }finally{refreshInFlight=false;if(refreshAgain){refreshAgain=false;void refreshEntitlement(true);}}
 }
 window.addEventListener('storage',event=>{
  if(event.key===CONSENT_KEY){hideAdsterra();if(permission===true&&(isHome()||isOverview()))void show(isOverview());return;}
  if(event.key===KEY||event.key===null){
   // Stop display and vendor callbacks until the new receipt is verified. Preserve false for paid-to-free transition detection.
   hide();permission=false;checkedAt=0;
   // Reconcile the new proof even if a previous request is still in flight.
   void refreshEntitlement(true);
  }
 });
 window.addEventListener('focus',()=>void refreshEntitlement());
 window.addEventListener('pageshow',()=>void refreshEntitlement(true));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshEntitlement();});
 window.setInterval(()=>void refreshEntitlement(),STATUS_INTERVAL);
})();