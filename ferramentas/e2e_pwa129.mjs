// 1.2.129 · app instalável: site leve (telas e imagens fora), service worker que guarda o jogo, funciona sem rede e só troca com versão nova
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const PUB=process.argv[2]||'/tmp/pub129';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const tipo={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
let fora=false;const pedidos=[];
const srv=http.createServer((q,r)=>{if(fora){q.socket.destroy();return}let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';pedidos.push(p);
 const f=path.join(PUB,p);if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end('{}');return}
 r.writeHead(200,{'Content-Type':tipo[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});r.end(fs.readFileSync(f))});
await new Promise(s=>srv.listen(0,'127.0.0.1',s));const URL0='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:430,height:900}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(URL0);await pg.waitForTimeout(800);
T('o site serve o HTML leve (sem telas dentro)',fs.statSync(PUB+'/index.html').size<2.5e6&&await pg.evaluate(()=>typeof MN_TELAS==='object'));
T('as telas chegam de /telas.json',!!await pg.evaluate(async()=>{for(let i=0;i<30;i++){if(Object.keys(MN_TELAS).length>10)return true;await new Promise(r=>setTimeout(r,200))}return false}));
T('o manifesto do app está no cabeçalho',await pg.evaluate(()=>!!document.querySelector('link[rel=manifest]')&&!!document.querySelector('meta[name=theme-color]')));
const sw=await pg.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active});T('service worker instalado e ativo',sw);
await pg.reload();await pg.waitForTimeout(800);
T('a página passa a ser controlada pelo service worker',await pg.evaluate(()=>!!navigator.serviceWorker.controller));
// tela escolhida (usa imagem de /img)
await pg.evaluate(()=>{T112.tlGuardaPref(null,'fantasma')});await pg.reload();await pg.waitForTimeout(1500);
await pg.screenshot({path:'/tmp/pwa_fantasma.png'});T('a tela Fantasma aparece com as telas de fora',await pg.evaluate(()=>!!document.querySelector('#app .tl112[data-tela^="fantasma"]')),await pg.evaluate(()=>document.querySelector('#app').innerHTML.slice(0,200)));
T('as imagens vêm de /img (não embutidas)',pedidos.some(p=>p.startsWith('/img/'))||await pg.evaluate(async()=>{const c=await caches.keys();const k=await caches.open(c[0]);return (await k.keys()).some(r=>/\/img\//.test(r.url))}));
// sem rede
fora=true;await pg.reload();await pg.waitForTimeout(1200);
T('sem rede, o jogo abre do aparelho',await pg.evaluate(()=>typeof GAME_VER==='string'&&!!document.querySelector('#app *')),errs.slice(-2));
fora=false;
// versão nova: o sw.js muda
const s0=fs.readFileSync(PUB+'/sw.js','utf8'),VER=(s0.match(/const VER='([^']+)'/)||[])[1];fs.writeFileSync(PUB+'/sw.js',s0.replace("const VER='"+VER+"'","const VER='"+VER+"-teste'"));
await pg.evaluate(async()=>{await __PWA.reg.update()});
T('versão nova mostra o aviso Atualizar',!!await (async()=>{for(let i=0;i<40;i++){if(await pg.$('#pwaNova'))return true;await pg.waitForTimeout(250)}})());
await Promise.all([pg.waitForEvent('load',{timeout:15000}).catch(()=>{}),pg.click('#pwaNova button')]);await pg.waitForTimeout(800);
T('Atualizar troca para a versão nova',await pg.evaluate(async v=>(await caches.keys()).includes('dreamers-'+v+'-teste')&&!(await caches.keys()).includes('dreamers-'+v),VER),await pg.evaluate(async()=>caches.keys()));
fs.writeFileSync(PUB+'/sw.js',s0);
T('avisos: navegador apto e sem exigir instalação fora do iPhone',await pg.evaluate(()=>window.__avisos.pode()&&!window.__avisos.precisaInstalar()));
T('sem erros de página',errs.filter(e=>!/Failed to fetch|NetworkError|ERR_/.test(e)).length===0,errs);
await b.close();srv.close();console.log(`pwa 1.2.129: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
