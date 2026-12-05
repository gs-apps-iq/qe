/* قسطي برو — يجعل البرنامج يفتح بدون إنترنت (في Chrome وداخل تطبيقات APK) */
const CACHE='qisti-pro-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const SDK=['app','auth','firestore'].map(n=>'https://www.gstatic.com/firebasejs/10.8.0/firebase-'+n+'-compat.js');
const WAIT=3500; // إذا تأخر الإنترنت أكثر من هذا يفتح البرنامج من ذاكرة الجهاز
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{
  for(const u of CORE){try{const r=await fetch(u,{cache:'reload'});if(r.ok)await c.put(u,r)}catch(err){}}
  for(const u of SDK){try{const r=await fetch(u,{mode:'cors'});if(r.ok)await c.put(u,r)}catch(err){}}
}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function fromCache(r){return caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./').then(x=>x||caches.match('./index.html')):undefined))}
// من الإنترنت أولاً حتى تصل التحديثات، لكن بدون انتظار طويل: عند الانقطاع أو التأخر يفتح من الذاكرة
function netFirst(e,r){e.respondWith(new Promise(ok=>{let done=false;
  const fin=res=>{if(!done&&res){done=true;ok(res)}};
  const t=setTimeout(()=>fromCache(r).then(fin),WAIT);
  fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'./':r,cp))}clearTimeout(t);if(!done){done=true;ok(res)}})
   .catch(()=>{clearTimeout(t);fromCache(r).then(m=>{if(!done){done=true;ok(m||Response.error())}})});
}))}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // ملفات Firebase: من الذاكرة أولاً
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));return}
  if(u.origin===location.origin)netFirst(e,r);
});
