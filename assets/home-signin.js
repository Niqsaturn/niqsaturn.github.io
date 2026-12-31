(() => {
 'use strict';
 const query=new URLSearchParams(location.search);
 if(location.pathname==='/account/ad-free.html'){
  const target=new URL('/en-route/',location.origin);target.searchParams.set('signin','1');
  
  if(query.get('forgot')==='1')target.searchParams.set('forgot','1');
  location.replace(target.pathname+target.search);return;
 }
 if(query.get('signin')!=='1')return;
 const header=document.querySelector('.header-inner'),trigger=document.querySelector('[data-account-controls] [data-enroute-account-nav]');if(!header||!trigger)return;
 header.insertAdjacentHTML('beforeend',"<section id=\"home-account-panel\" class=\"member-access\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"home-account-heading\">\n<div class=\"account-panel-heading\"><h2 id=\"home-account-heading\">Sign in</h2><a id=\"signin-cancel\" class=\"account-panel-close\" href=\"/en-route/\" aria-label=\"Close sign in\">×</a></div>\n<form id=\"member-auth-form\" method=\"post\" action=\"/en-route/?signin=1\" autocomplete=\"on\">\n<label>Username<input id=\"member-username\" type=\"text\" name=\"username\" minlength=\"3\" maxlength=\"24\" autocomplete=\"username\" required></label>\n<label>Password<input id=\"member-password\" type=\"password\" name=\"password\" maxlength=\"128\" autocomplete=\"current-password\" required></label>\n<button id=\"member-check\" type=\"submit\" disabled>Sign in</button>\n</form>\n<div id=\"member-result\" role=\"status\" aria-live=\"polite\"></div>\n<div class=\"account-actions\"><a id=\"forgot-password\" href=\"/en-route/?signin=1&amp;forgot=1\">Forgot password?</a><span aria-disabled=\"true\">Sign up coming soon</span></div>\n<section id=\"reset-section\" hidden aria-labelledby=\"reset-heading\">\n<h2 id=\"reset-heading\">Reset password</h2>\n<form id=\"reset-request-form\" method=\"post\" action=\"/en-route/?signin=1\" autocomplete=\"on\">\n<label>Account email<input type=\"email\" name=\"email\" maxlength=\"254\" autocomplete=\"email\" required></label>\n<button type=\"submit\">Send recovery code</button>\n</form>\n<form id=\"reset-confirm-form\" method=\"post\" action=\"/en-route/?signin=1\" hidden autocomplete=\"off\">\n<label>Recovery code<input name=\"code\" minlength=\"43\" maxlength=\"43\" pattern=\"[A-Za-z0-9_-]{43}\" autocomplete=\"one-time-code\" required spellcheck=\"false\"></label>\n<label>New password (15 or more characters)<input type=\"password\" name=\"password\" minlength=\"15\" maxlength=\"128\" autocomplete=\"new-password\" required></label>\n<label>Confirm new password<input type=\"password\" name=\"passwordConfirmation\" minlength=\"15\" maxlength=\"128\" autocomplete=\"new-password\" required></label>\n<button type=\"submit\">Reset password</button>\n<button type=\"button\" class=\"minor\" id=\"reset-retry\">Request a new code</button>\n</form>\n<p id=\"reset-result\" role=\"status\" aria-live=\"polite\"></p>\n<a href=\"/en-route/?signin=1\" id=\"reset-back\">Back to sign in</a>\n</section>\n\n<p class=\"account-panel-privacy\">Accounts are moving to a new server, so sign-in may not answer for now. All solo modes work without an account.</p>\n<p class=\"account-panel-privacy\"><a href=\"/privacy.html\">Privacy policy</a></p>\n</section>");
 const panel=document.querySelector('#home-account-panel');
 const close=()=>location.assign('/en-route/');
 // Credential entry uses a fresh document without third-party ad code.
 document.body.classList.add('home-auth-open');
 const backdrop=document.createElement('div');backdrop.className='home-auth-backdrop';backdrop.setAttribute('aria-hidden','true');document.body.append(backdrop);
 for(const node of document.querySelectorAll('main,footer,.header-inner>.logo,.home-primary-nav,.home-signup-link,.skip'))node.inert=true;
 const focusables=()=>[...panel.querySelectorAll('a[href],button,input,select,textarea,iframe,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.getClientRects().length>0);
 function focusFirst(){(focusables()[0]||panel).focus({preventScroll:true});}
 panel.tabIndex=-1;
 backdrop.addEventListener('click',close);
 document.addEventListener('focusin',event=>{if(!panel.contains(event.target)&&event.target!==trigger)focusFirst();});
 document.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const nodes=focusables(),first=nodes[0],last=nodes[nodes.length-1];
  if(!first){event.preventDefault();panel.focus();return;}
  if(event.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){event.preventDefault();first.focus();}
 });
 document.querySelector('#signin-cancel').href='/en-route/';
 trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','home-account-panel');trigger.href='/en-route/';
 trigger.addEventListener('click',event=>{event.preventDefault();close();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();}});
 const robots=document.querySelector('meta[name=robots]');if(robots)robots.content='noindex,follow';
 // While the account server is away the panel says so in words. Remove data-accounts from the page to open sign-in again.
 if(document.body.dataset.accounts==='closed'){
  for(const el of panel.querySelectorAll('#member-auth-form,#member-result,.account-actions,#reset-section'))el.remove();
  focusFirst();return;
 }
 if(query.get('forgot')!=='1'&&query.get('legacy')!=='1'&&window.EnRouteProtected){
  for(const el of panel.querySelectorAll('#member-auth-form,#member-result,.account-actions,#reset-section'))el.remove();
  const holder=document.createElement('div');holder.className='protected-account-holder';
  panel.querySelector('.account-panel-privacy').before(holder);
  const alternate=document.createElement('a');alternate.className='protected-account-fallback';const target=new URL('/en-route/',location.origin);target.searchParams.set('signin','1');target.searchParams.set('legacy','1');alternate.href=target.pathname+target.search;alternate.textContent='Use alternate sign-in';holder.after(alternate);
  const frame=window.EnRouteProtected.mount(holder,{onSignedIn:close,onSignedOut:close,onClose:close});
  frame?.focus({preventScroll:true});return;
 }
 const auth=document.createElement('script');auth.src='/account/ad-free.js?v=20261125-6';auth.async=false;
 auth.onload=()=>{if(query.get('forgot')!=='1')document.querySelector('#member-username')?.focus({preventScroll:true});};
 auth.onerror=()=>{const result=document.querySelector('#member-result');if(result)result.textContent='Sign-in could not load. Close this panel and try again.';focusFirst();};
 document.head.append(auth);
})();