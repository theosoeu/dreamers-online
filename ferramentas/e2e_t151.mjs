// 1.2.151 · máquina reage com Reativas de fora do perfil, usa devaneios simples, Atmosfera sem quebra, site não apaga ficha numa gravação sem ela
import {createRequire} from 'node:module';import {atender} from '../src/banco.mjs';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_151_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=function(f,ms,...a){return st(f,0,...a)}});
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.evaluate(()=>{ROLE='m';homeM();document.getElementById('hj').click()});await pg.waitForTimeout(200);
await pg.evaluate(()=>{window.__asks=[];window.__fim=null;const _a=ask;ask=function(t,s,bs){if(t==='Fim da batalha'){window.__fim=String(s);return new Promise(()=>{})}if(G&&G.pl&&G.pl.every(p=>p.bot))__asks.push(t);return Promise.resolve(bs&&bs[0]?bs[0].v:undefined)};
 const m0=mk;mk=function(){const p=m0.apply(this,arguments);if(window.__todosBot)p.bot=2;return p}});
async function luta(a,c,pre){await pg.evaluate(([a,c,pre])=>{window.__fim=null;__asks.length=0;window.__todosBot=1;SV.fi=SV.fi||{};SV.pfi=SV.pfi||{};
  SV.pts=SV.pts||{};[a,c].forEach(id=>{SV.pts[id]=15});[a,c].forEach(id=>{if(isPes(id)){SV.pfi[id]={hp:30,on:3,es:0,dm:2,esq:20,bl:[40,10],mv:2,an:'r',at:0};SV.fi[id]={co:0,fo:0,ag:0,st:0,in:0,sa:0}}else SV.fi[id]={co:4,fo:4,ag:4,st:4,in:4,sa:4}});
  const mk=id=>{const d={golpear:3,esquivar:2,bloquear:2,mover:3,sexto:1,analisar:1,atrapalhar:1};let t=13;const P=DB.filter(c=>c.ty=='carta'&&K[c.id]&&(c.pack==PL[id][1]||c.pack==PL[id][2]));for(const c of P){if(t>=30)break;const q=Math.min(2,30-t);d[c.id]=q;t+=q}while(t<30){d.golpear++;t++}return d};[a,c].forEach(id=>{if(!(pre&&pre[id]))SV.deck[id]=mk(id)});if(pre)Object.assign(SV.deck,pre);fiAll();setup();const s=(i,v)=>{const e=document.getElementById(i);if(![...e.options].some(o=>o.value==v))e.add(new Option(v,v));e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
  s('np','2');s('s0',a);s('s1',c);s('t0','1');s('t1','2');s('botd','2');BOT=2;document.getElementById('go').click()},[a,c,pre]);
 for(let i=0;i<900;i++){await pg.waitForTimeout(50);const r=await pg.evaluate(()=>({f:window.__fim,rd:G&&G.rd}));if(r.f||r.rd>150)return r}return await pg.evaluate(()=>({f:window.__fim,rd:G&&G.rd}))}
const DK=t=>Object.assign({golpear:3,esquivar:2,bloquear:2,mover:3,sexto:1,analisar:1,atrapalhar:1},t);

await pg.evaluate(()=>{window.__re=[];const _u=useCard;useCard=async function(p,i,ev){const h=p&&p.hand&&p.hand[i];if(ev&&h&&!['esquivar','bloquear'].includes(h.id)&&!(REAC[p.id]||[]).includes(String(K[h.id].n).toLowerCase()))__re.push(p.id+':'+K[h.id].n);return _u.apply(this,arguments)}});
let r=await luta('fall','dyuran',{});
let re=await pg.evaluate(()=>__re.slice());
if(!re.length){r=await luta('bee','geronimo',{});re=await pg.evaluate(()=>__re.slice())}
T('a máquina reage com uma Reativa que não está no perfil dela',re.length>0,re.slice(0,4));
T('a luta termina',!!r.f,r);

r=await luta('seoyeon','tova',{});
const dv=await pg.evaluate(()=>{const p=G&&G.pl.find(q=>q.id=='seoyeon');return p?{canal:p._dv151||0,es:p.es}:null});
T('a máquina canaliza e conclui o devaneio da Seo-Yeon (gasta 10 de Estabilidade)',dv&&dv.canal===1&&dv.es<=5,dv);
const at=await pg.evaluate(async()=>{const p=G.pl[0];G.shown=1;p.hand=[{id:'golpear'}];try{await K.c137.go(p,{},null,null);return 'ok'}catch(e){return e.message}});
const at2=await pg.evaluate(async()=>{const p=G.pl[0];p.hand=[{id:'esquivar'}];try{await K.c137.go(p,{},null,null);return 'ok'}catch(e){return e.message}});
T('Atmosfera sem carta de ataque na mão não quebra',at2==='ok',[at,at2]);
const Mm=new Map();const st={get:async k=>Mm.get(k),put:async(k,v)=>{Mm.set(k,v)},del:async k=>{Mm.delete(k)},list:async p=>[...Mm.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};const SS='senha-forte';
const req=(m,path,b,h={})=>atender(st,SS,m,new URL('https://x.test'+path),n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n]||''),b?JSON.stringify(b):'');
let a1=await req('PUT','/api/campanha/jimmy',{dados:{fi:{co:5,fo:5,ag:5,st:5,in:5,sa:5},deck:{golpear:3}},base:0},{'X-Mestre':SS});
let a2=await req('PUT','/api/campanha/jimmy',{dados:{deck:{golpear:2}},base:a1.corpo.rev},{'X-Mestre':SS});
const v=Mm.get('p:jimmy');
T('o site mantém a ficha quando um aparelho grava só o baralho',v&&v.dados&&v.dados.fi&&v.dados.fi.co===5&&v.dados.deck.golpear===2,v&&v.dados);
T('o site avisa o aparelho do que completou',a2.corpo&&Array.isArray(a2.corpo.fundiu)&&a2.corpo.fundiu.includes('fi'),a2.corpo);
T('sem erros de JavaScript',errs.length===0,errs.slice(0,3));
console.log(bad?'FALHAS '+bad:'TUDO OK '+ok);await b.close();process.exit(bad?1:0);
