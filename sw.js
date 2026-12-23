/* 賞味期 App：先開暫存的頁面，再到背景檢查有沒有新版 */
const C='shangweiqi-app-1',F='shangweiqi-fonts-1',HOME=new URL('./',self.location).href;
const EXTRA=['manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','favicon.png'];
const isHome=u=>u.origin===self.location.origin&&(u.pathname===new URL(HOME).pathname||u.pathname===new URL('index.html',HOME).pathname);
const tag=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified'));
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.add(HOME);await Promise.allSettled(EXTRA.map(x=>c.add(x)))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('shangweiqi-')&&x!==C&&x!==F).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function refresh(force){const c=await caches.open(C),old=await c.match(HOME),r=await fetch(HOME,{cache:force?'reload':'no-cache'});
 if(!r.ok)return old||r;const changed=old&&tag(old)!==tag(r);if(!old||changed||force)await c.put(HOME,r.clone());
 if(changed&&!force)for(const w of await self.clients.matchAll({type:'window'}))w.postMessage('new-version');return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(isHome(u)){if(q.mode!=='navigate'){e.respondWith(refresh(true));return}
  e.respondWith((async()=>{const old=await (await caches.open(C)).match(HOME);if(!old)return refresh(false);e.waitUntil(refresh(false).catch(()=>{}));return old})());return}
 if(u.origin===self.location.origin){e.respondWith(caches.match(q).then(m=>m||fetch(q)));return}
 if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(F).then(async c=>{const m=await c.match(q);if(m)return m;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}))});
