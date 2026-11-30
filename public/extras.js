
(() => {
 const t=document.getElementById('assistantToggle'),p=document.getElementById('assistantPanel'),c=document.getElementById('closeAssistant');
 function toggle(open){if(!p||!t)return;p.hidden=!open;t.setAttribute('aria-expanded',String(open));if(open){const w=document.getElementById('whatsapp'),a=document.getElementById('assistantContact');if(w&&a)a.href=w.href;p.querySelector('a')?.focus();}else t.focus();}
 if(t)t.onclick=()=>toggle(p.hidden);if(c)c.onclick=()=>toggle(false);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&p&&!p.hidden)toggle(false);});
 let install=null;const b=document.getElementById('installApp');
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;if(b)b.hidden=false;});
 if(b)b.onclick=async()=>{if(!install)return;await install.prompt();install=null;b.hidden=true;};
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
})();

(() => {
 const f=document.getElementById('fontScale'),r=document.getElementById('reduceEffects'),root=document.documentElement;
 let large=false,reduced=false;try{large=localStorage.getItem('germax-large')==='true';reduced=localStorage.getItem('germax-reduce')==='true';}catch{}
 function apply(){root.dataset.font=large?'large':'normal';root.dataset.reduce=reduced?'yes':'no';if(f)f.value=large?'large':'normal';if(r)r.checked=reduced;}
 if(f)f.onchange=()=>{large=f.value==='large';try{localStorage.setItem('germax-large',String(large));}catch{}apply();};
 if(r)r.onchange=()=>{reduced=r.checked;try{localStorage.setItem('germax-reduce',String(reduced));}catch{}apply();};
 apply();
})();
