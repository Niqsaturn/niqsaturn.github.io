/* En-Route public web placements, never loaded in the native game or credential pages.
 * Publisher-supplied display units for niqsaturn.github.io only.
 * Free visitors always see ads; only Royal Pass removes them. Visitors choose about cookies, not about ads.
 * Where the law wants a yes first (Europe, Brazil, Canada, Korea and a few more), Adsterra waits for it.
 * Elsewhere it runs at once, says so, and can be turned off. A browser privacy signal always counts as no.
 * Our own ad stands in every place from the first moment and only leaves when a network ad is really there.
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
 // Where to ask first is told by the clock of the device; nothing is looked up and nothing is sent. An unknown clock is asked.
 const ASK_FIRST=/^(Europe|Arctic|Brazil|Canada)\/|^Atlantic\/(Azores|Canary|Fa(e)?roe|Madeira|Reykjavik)$|^Asia\/(Nicosia|Famagusta|Seoul|Istanbul)$|^Indian\/(Reunion|Mayotte)$|^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Cuiaba|Campo_Grande|Maceio|Araguaina|Porto_Velho|Boa_Vista|Rio_Branco|Noronha|Santarem|Eirunepe|Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Iqaluit|Whitehorse|Yellowknife|Thunder_Bay|Nipigon|Rainy_River|Cayenne|Guadeloupe|Martinique|Marigot|St_Barthelemy|Miquelon)$/;
 const askFirst=(()=>{try{const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'';return !zone.includes('/')||zone.startsWith('Etc/')||ASK_FIRST.test(zone);}catch{return true;}})();
 const signalled=()=>navigator.globalPrivacyControl===true;
 function choice(){try{return localStorage.getItem(CONSENT_KEY);}catch{return 'deny';}}
 function hasConsent(){const said=choice();return !signalled()&&(said==='allow'||said===null&&!askFirst);}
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
  const toggle=document.createElement('button');toggle.type='button';toggle.className='enroute-privacy-toggle';toggle.textContent='Ad cookies';
  footer.append(toggle);
  if(isHome()){
   sponsorLink=document.createElement('a');sponsorLink.className='enroute-sponsor-link';sponsorLink.hidden=true;
   sponsorLink.textContent='Advertisement · Sponsored offer (external site)';
   sponsorLink.target='_blank';sponsorLink.rel='sponsored noopener noreferrer';
   sponsorLink.addEventListener('click',e=>{if(permission!==true||!isHome())e.preventDefault();});
   footer.append(sponsorLink);
  }
  const panel=document.createElement('section');panel.className='enroute-ad-consent';panel.hidden=true;panel.setAttribute('aria-label','Ad cookies');
  panel.innerHTML='<p><strong>Ads keep this free.</strong> '+(askFirst?'May Adsterra use cookies for them?':'Adsterra may use cookies for them.')+' <a href="/privacy.html#ads">Privacy</a></p><div class="enroute-consent-actions"><button type="button" data-ad-choice="allow">'+(askFirst?'Allow cookies':'OK')+'</button><button type="button" data-ad-choice="deny">No ad cookies</button></div>';
  const main=document.querySelector('main');
  if(isHome())document.body.append(panel);else if(main)main.before(panel);else footer.before(panel);
  const open=()=>{panel.hidden=false;panel.scrollIntoView({block:'nearest'});panel.querySelector('button')?.focus({preventScroll:true});};
  toggle.addEventListener('click',()=>panel.hidden?open():panel.hidden=true);
  for(const button of panel.querySelectorAll('[data-ad-choice]'))button.addEventListener('click',()=>{
   const before=hasConsent();
   try{localStorage.setItem(CONSENT_KEY,button.dataset.adChoice);}catch{return;}
   panel.hidden=true;if(before===hasConsent())return;
   // User-directed reload clears previously executed third-party scripts.
   location.reload();
  });
  if(permission===true&&!signalled()&&choice()===null)panel.hidden=false;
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
  if(mount.querySelector('.stand-in'))return true;
  const rail=box.dataset.adsterraZone.startsWith('home-rail-');
  box.hidden=false;const room=placementWidth(box),tall=box.dataset.adsterraZone==='home-after-download'||box.dataset.adsterraZone==='forum-above-categories';
  const size=rail?null:OWN_SIZES.find(([w,h])=>w<=room&&(tall?h===250:h<=90));
  const link=document.createElement('a');link.target='_blank';
  if(size&&(tall||turn%3!==2)){
   const [id,text,page]=OWN[turn++%OWN.length],img=document.createElement('img');
   img.src='/assets/own-ads/'+id+'-'+size[0]+'x'+size[1]+'.webp';img.width=size[0];img.height=size[1];img.alt=text;
   link.className='own-ad';link.rel='noopener noreferrer';link.href=page+'?'+new URLSearchParams({utm_source:location.pathname.startsWith('/en-route/')?'en-route':location.pathname.startsWith('/yokai-si/')?'yokai-si':'jotun',utm_medium:'display',utm_campaign:id});link.append(img);
  }else{
   turn++;link.className='sponsor-card'+(rail?' rail':'');link.rel='sponsored noopener noreferrer';link.referrerPolicy='strict-origin-when-cross-origin';link.href=SMARTLINK;
   const b=document.createElement('b'),i=document.createElement('span');b.textContent='Sponsored offer';i.textContent='View offer';link.append(b,i);
  }
  link.classList.add('stand-in');mount.append(link);box.dataset.adsterraReady='true';box.dataset.adsterraState='own';return true;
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
 // Adsterra's native block draws its pictures as backgrounds of plain boxes, its banners as frames. Both count.
 function creativePresent(area){
  if(!area.querySelector('iframe,object,embed,img[src],video[src],[class*="__bn"]'))return false;
  return area.getBoundingClientRect().height>30;
 }
 function takeOver(box,area,started,epoch){
  return new Promise(resolve=>{
   let settled=false;
   const look=()=>{if(creativePresent(area))finish(true);};
   const observer=new MutationObserver(look),again=setInterval(look,700),timeout=setTimeout(()=>finish(creativePresent(area)),15000);
   function finish(filled){
    if(settled)return;settled=true;clearTimeout(timeout);clearInterval(again);observer.disconnect();
    if(epoch!==visibilityEpoch){resolve(false);return;}
    if(filled){box.querySelector('.stand-in')?.remove();box.dataset.adsterraState='filled';}
    else{area.remove();box.dataset.adsterraState='own';}
    box.dataset.adsterraReady='true';resolve(filled);
   }
   observer.observe(area,{childList:true,subtree:true});started.catch(()=>finish(false));look();
  });
 }
 function vendor(area,src,setup){
  return new Promise((done,fail)=>{const script=document.createElement('script');script.dataset.cfasync='false';script.async=!setup;setup?.();script.src=src;script.onload=()=>done();script.onerror=()=>fail(new Error('ad script'));area.append(script);});
 }
 function placementWidth(box){
  const parent=box.parentElement;if(!parent)return 0;
  const parentStyle=getComputedStyle(parent),slotStyle=getComputedStyle(box);
  const padding=s=>(parseFloat(s.paddingLeft)||0)+(parseFloat(s.paddingRight)||0);
  return Math.min(parent.clientWidth-padding(parentStyle),parseFloat(slotStyle.maxWidth)||Infinity)-padding(slotStyle);
 }
 // Fixed sizes stand directly in the page, as the publisher terms ask. They share one global options object, so one after the other.
 let line=Promise.resolve();
 function mountClassic(box,unit,epoch){
  const mount=box.querySelector('[data-adsterra-mount]');
  if(!mount||unit.width>placementWidth(box))return false;
  const area=document.createElement('div');area.className='network-ad';area.style.maxWidth=unit.width+'px';mount.prepend(area);
  const started=line.then(()=>epoch===visibilityEpoch?vendor(area,CLASSIC+unit.key,()=>{window.atOptions={key:unit.key,format:'iframe',height:unit.height,width:unit.width,params:{}};}):undefined);
  line=started.catch(()=>{});
  return takeOver(box,area,started,epoch);
 }
 function mountNative(box,epoch){
  const mount=box.querySelector('[data-adsterra-mount]');if(!mount)return false;
  const area=document.createElement('div'),container=document.createElement('div');area.className='network-ad native';container.id=NATIVE_CONTAINER;
  area.append(container);mount.prepend(area);
  return takeOver(box,area,vendor(area,NATIVE),epoch);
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
   const unit=UNITS[box.dataset.adsterraZone];
   if(!unit||(unit.desktopOnly&&innerWidth<1200)||!nearPlacement(box,onlyForum))continue;
   fill(box);if(!hasConsent())continue;
   if(unit.native){
    if(!onlyForum&&box.dataset.adsterraZone!=='home-native-banner'||document.getElementById(NATIVE_CONTAINER))continue;
    void mountNative(box,epoch);
    if(!routeAllowed())return false;
    continue;
   }
   const preferred=innerWidth<720?unit.mobile:unit.desktop;
   const size=preferred&&preferred.width<=placementWidth(box)?preferred:unit.mobile&&unit.mobile.width<=placementWidth(box)?unit.mobile:null;
   if(size){
    void mountClassic(box,size,epoch);
    if(!routeAllowed())return false;
   }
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