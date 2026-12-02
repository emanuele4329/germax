(() => {
 const menu=document.getElementById('siteMenu'),toggle=document.getElementById('menuToggle');
 if(menu&&toggle){
   toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open);};
   document.querySelectorAll('#siteMenu a, .mobile-contact-link').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
 }
 const panels=Array.from(document.querySelectorAll('[data-public-panel]'));if(!panels.length)return;
 function show(){
   const hash=location.hash.slice(1),key=panels.some(p=>p.dataset.publicPanel===hash)?hash:'inicio';
   panels.forEach(p=>{p.hidden=p.dataset.publicPanel!==key;});
   document.querySelectorAll('[data-public-tab]').forEach(a=>{if(a.dataset.publicTab===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 }
 window.addEventListener('hashchange',()=>{show();window.scrollTo(0,0);});show();
})();