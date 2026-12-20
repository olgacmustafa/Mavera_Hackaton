'use strict';
(function(){
 const intro=document.getElementById('intro24');
 const skip=document.getElementById('introSkip24');
 if(!intro||!skip)return;
 // One introduction per window/tab session, never on ordinary internal navigation.
 try{if(sessionStorage.getItem('maveraIntro25')==='seen')return;sessionStorage.setItem('maveraIntro25','seen')}catch{}
 const main=document.querySelector('main'),nav=document.getElementById('bar');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let leaving=false,autoTimer,removeTimer;
 function finish(){
  if(leaving)return;leaving=true;clearTimeout(autoTimer);
  window.removeEventListener('load',beginTimer);
  intro.classList.add('introExit24');
  function close(){
   intro.hidden=true;main?.removeAttribute('inert');nav?.removeAttribute('inert');
   document.body.classList.remove('introActive24');
   document.removeEventListener('keydown',onKey);
   if(document.activeElement===skip){const heading=main?.querySelector('h1');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}}
  }
  // A timeout prevents a stuck opening even if CSS animation is unavailable.
  if(reduced)close();else removeTimer=setTimeout(close,410);
 }
 function onKey(e){if(e.key==='Escape'){e.preventDefault();finish()}}
 main?.setAttribute('inert','');nav?.setAttribute('inert','');
 document.body.classList.add('introActive24');
 intro.hidden=false;skip.addEventListener('click',finish);
 document.addEventListener('keydown',onKey);
 // Allow slow local asset loading without consuming the entire visible opening.
 function beginTimer(){if(leaving)return;clearTimeout(autoTimer);autoTimer=setTimeout(finish,reduced?900:3200)}
 autoTimer=setTimeout(finish,8000);
 if(document.readyState==='complete')beginTimer();else window.addEventListener('load',beginTimer,{once:true});
 window.addEventListener('pagehide',()=>{clearTimeout(autoTimer);clearTimeout(removeTimer)},{once:true});
})();
