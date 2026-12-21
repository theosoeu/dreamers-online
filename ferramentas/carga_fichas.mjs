// Teste de carga das fichas: vários aparelhos do Mestre gravando ao mesmo tempo, com quedas de rede, recargas e saves apagados.
// node carga_fichas.mjs [html] [rodadas] [semente]
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_151_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const ROD=+(process.argv[3]||60),SEED=+(process.argv[4]||1);
function Rr(s){let a=s>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}const rnd=Rr(SEED);
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,600)))};
const M=new Map();const HIST={};const VIOL=[];
const store={get:async k=>M.get(k),put:async(k,v)=>{if(k.startsWith('p:')){const old=M.get(k);const id=k.slice(2);(HIST[id]=HIST[id]||[]).push({rev:v&&v.rev,vazio:!v||!v.dados||!v.dados.fi});if(old&&old.dados&&old.dados.fi&&(!v||!v.dados||!v.dados.fi))VIOL.push('ficha apagada no site: '+id+' por '+JSON.stringify(globalThis.__req)+' novo='+JSON.stringify(v).slice(0,300));if(old&&v&&typeof old.rev=='number'&&typeof v.rev=='number'&&v.rev<=old.rev)VIOL.push('rev voltou: '+id+' '+old.rev+'→'+v.rev)}M.set(k,v)},del:async k=>{if(k.startsWith('p:'))VIOL.push('ficha removida do site: '+k);M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';const b=await chromium.launch();
const IDS=['tova','nox','kaz','ras','jimmy','damiao'];const ATR=['co','fo','ag','st','in','sa'];
const DEV=[];const queda={};const perguntas=[];const errs=[];
async function novoAparelho(n){const ctx=await b.newContext();const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(n+': '+e.message));pg.on('dialog',d=>d.accept());
 await ctx.route('https://dreamers.test/**',async r0=>{const r=r0.request(),u=new URL(r.url());if(u.pathname.startsWith('/api/')){if(queda[n])return r0.abort();await new Promise(z=>setTimeout(z,Math.floor(rnd()*120)));const h=r.headers();globalThis.__req={n,met:r.method(),path:u.pathname,body:(r.postData()||'').slice(0,600)};const rc=await atender(store,S,r.method(),u,k=>k==='CF-Connecting-IP'?'1.1.1.1':(h[k.toLowerCase()]||''),r.postData()||'');return r0.fulfill({status:rc.status||200,contentType:'application/json',body:JSON.stringify(rc.corpo)})}return r0.fulfill({status:200,contentType:'text/html',body:HTML})});
 await ctx.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(()=>{})});
 await pg.goto('https://dreamers.test/');await pg.waitForTimeout(700);await prep(pg,n);return {n,ctx,pg}}
async function prep(pg,n){await pg.evaluate(([S,n])=>{NV.pw=S;ROLE='m';window.__q=[];const _a=ask;ask=function(t,s,bs){if(/Save do site diferente/.test(t)){const o=(bs||[]).filter(x=>x.v!==undefined);const v=window.__final?o.find(x=>x.v===1):o[Math.floor(Math.random()*o.length)];__q.push(t+' → '+(v&&v.t));return Promise.resolve(v?v.v:0)}return _a.apply(this,arguments)}},[S,n])}
for(let i=0;i<3;i++)DEV.push(await novoAparelho('A'+i));
// estado inicial: aparelho 0 cria as fichas
await DEV[0].pg.evaluate(async ([IDS])=>{IDS.forEach((k,j)=>{SV.fi[k]={co:4,fo:4,ag:4,st:4,in:4,sa:4};fiApply(k)});save();IDS.forEach(i=>delete NV.h[i]);await nvPushNow(IDS)},[IDS]);
T('fichas iniciais no site',IDS.every(k=>{const v=M.get('p:'+k);return v&&v.dados&&v.dados.fi}),IDS.map(k=>!!M.get('p:'+k)));
for(const d of DEV.slice(1))await d.pg.evaluate(async()=>{NV.did='';await nvPull()});
let edicoes=0,quedas=0,recargas=0,apagados=0;
for(let r=0;r<ROD;r++){const d=DEV[Math.floor(rnd()*DEV.length)];const x=rnd();
 try{
 if(x<0.55){const id=IDS[Math.floor(rnd()*IDS.length)],at=ATR[Math.floor(rnd()*6)],v=1+Math.floor(rnd()*8);edicoes++;
  await d.pg.evaluate(async ([id,at,v])=>{SV.fi[id]=SV.fi[id]||{co:4,fo:4,ag:4,st:4,in:4,sa:4};SV.fi[id][at]=v;fiApply(id);save();await nvPushNow([id])},[id,at,v])}
 else if(x<0.7){queda[d.n]=!queda[d.n];quedas++}
 else if(x<0.82){recargas++;await d.pg.reload();await d.pg.waitForTimeout(500);await prep(d.pg,d.n);await d.pg.evaluate(async()=>{NV.did='';await nvPull()})}
 else if(x<0.88){apagados++;await d.pg.evaluate(()=>{localStorage.removeItem('dreamers.v1')});await d.pg.reload();await d.pg.waitForTimeout(500);await prep(d.pg,d.n);await d.pg.evaluate(async()=>{NV.did='';await nvPull()})}
 else{await d.pg.evaluate(async()=>{NV.did='';await nvPull()})}
 }catch(e){errs.push('passo '+r+': '+e.message.slice(0,120))}
 if(r%5==4)await Promise.all(DEV.map(z=>z.pg.waitForTimeout(50)))}
// rede volta; todos conferem o site até estabilizar
Object.keys(queda).forEach(k=>queda[k]=false);
for(let k=0;k<3;k++)for(const d of DEV){await d.pg.evaluate(async()=>{window.__final=1;NV.hold&&NV.hold.clear&&NV.hold.clear();NV.did='';await nvPushNow();await nvPull()});await d.pg.waitForTimeout(200)}
for(const d of DEV)perguntas.push(...await d.pg.evaluate(()=>__q));
const norm=o=>o?JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]])):'null';const site=Object.fromEntries(IDS.map(k=>[k,norm((M.get('p:'+k)||{}).dados?.fi||null)]));
T('nenhuma ficha apagada nem revisão voltando no site',VIOL.length===0,VIOL.slice(0,6));
T('todas as fichas continuam no site',IDS.every(k=>site[k]!=='null'),site);
const locais=[];for(const d of DEV)locais.push(Object.fromEntries(Object.entries(await d.pg.evaluate(IDS=>Object.fromEntries(IDS.map(k=>[k,SV.fi[k]||null])),IDS)).map(([k,v])=>[k,norm(v)])));
const dif=[];locais.forEach((l,i)=>IDS.forEach(k=>{if(l[k]!==site[k])dif.push(DEV[i].n+':'+k+' aparelho '+l[k]+' site '+site[k])}));
T('depois de a rede voltar, os três aparelhos têm as mesmas fichas do site',dif.length===0,dif.slice(0,6));
T('sem erros de JavaScript',errs.length===0,errs.slice(0,5));
console.log(`rodadas ${ROD}: edições ${edicoes}, quedas ${quedas}, recargas ${recargas}, saves apagados ${apagados}, conflitos perguntados ${perguntas.length}`);
await b.close();console.log(bad?'FALHAS '+bad+' de '+(ok+bad):'TUDO OK '+ok);process.exit(bad?1:0);
