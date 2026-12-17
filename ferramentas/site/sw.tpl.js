/* Dreamers · service worker %%VER%%: guarda o jogo no aparelho e só troca quando há versão nova (este arquivo muda junto com a versão).
   O servidor (/api, /ws, /uso) nunca passa pelo cache. Também mostra os avisos do celular. */
const VER='%%VER%%',CACHE='dreamers-'+VER,ARQ=%%ARQ%%;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dreamers-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.t==='pula')self.skipWaiting()});
const limpo=x=>x.redirected?x.blob().then(b=>new Response(b,{status:x.status,statusText:x.statusText,headers:x.headers})):x;
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||/^\/(api|ws|uso)\//.test(u.pathname))return;
  /* abrir a página: primeiro a rede; sem rede, a cópia guardada. Uma resposta redirecionada (o servidor manda /index.html para /)
     não pode abrir a página no Chrome (ERR_FAILED), então a cópia é sempre refeita sem o redirecionamento. */
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok&&!res.redirected&&res.type==='basic'){const cp=res.clone();caches.open(CACHE).then(c=>c.put('/index.html',cp))}return res})
    .catch(()=>caches.match('/index.html').then(x=>x||caches.match('/')).then(x=>x?limpo(x):Response.error())));return}
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={texto:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.titulo||'Dreamers',{body:d.texto||'',icon:'/icone-192.png',badge:'/icone-96.png',tag:d.tag||undefined,data:{url:d.url||'/'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'/';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c)return c.focus()}return self.clients.openWindow(url)}))});
