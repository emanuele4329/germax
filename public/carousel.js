(() => {
 const root=document.querySelector('.hero-carousel');if(!root)return;
 const slides=Array.from(root.querySelectorAll('.hero-slide'));
 const dots=Array.from(root.querySelectorAll('[data-slide]'));
 const pause=root.querySelector('#slidePause');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,timer=null,paused=reduce.matches,hovered=false,focused=false;
 function show(i){
  current=(i+slides.length)%slides.length;
  slides.forEach((slide,n)=>{slide.hidden=n!==current;slide.classList.toggle('active',n===current);});
  dots.forEach((dot,n)=>dot.setAttribute('aria-current',String(n===current)));
 }
 function schedule(){clearInterval(timer);if(!paused&&!hovered&&!focused&&!document.hidden)timer=setInterval(()=>show(current+1),6500);}
 function change(i){show(i);schedule();}
 function updatePause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Retomar apresentação':'Pausar apresentação');pause.setAttribute('aria-pressed',String(paused));}
 root.querySelector('#slidePrev').onclick=()=>change(current-1);
 root.querySelector('#slideNext').onclick=()=>change(current+1);
 dots.forEach((dot,i)=>dot.onclick=()=>change(i));
 pause.onclick=()=>{paused=!paused;updatePause();schedule();};
 root.addEventListener('mouseenter',()=>{hovered=true;schedule();});
 root.addEventListener('mouseleave',()=>{hovered=false;schedule();});
 root.addEventListener('focusin',()=>{focused=true;schedule();});
 root.addEventListener('focusout',e=>{focused=root.contains(e.relatedTarget);schedule();});
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',e=>{paused=e.matches;updatePause();schedule();});
 updatePause();show(0);schedule();
})();