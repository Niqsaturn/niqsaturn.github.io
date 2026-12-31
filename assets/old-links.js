// En-Route's page used to live here: old sign-in links and section links still lead to it.
if(new URLSearchParams(location.search).get('signin')==='1'||['#trailer','#modes','#signup'].includes(location.hash))location.replace('/en-route/'+location.search+location.hash);
