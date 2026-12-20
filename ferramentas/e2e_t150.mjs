// 1.2.150 · correções do teste em massa de combate: máquina descarta cartas mortas, não repete carta que falhou, Brisa sem pergunta, Cinzas sem quebra, lutas máquina x máquina terminam
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_150_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=function(f,ms,...a){return st(f,0,...a)}});
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.evaluate(()=>{ROLE='m';homeM();document.getElementById('hj').click()});await pg.waitForTimeout(200);
await pg.evaluate(()=>{window.__asks=[];window.__fim=null;const _a=ask;ask=function(t,s,bs){if(t==='Fim da batalha'){window.__fim=String(s);return new Promise(()=>{})}if(G&&G.pl&&G.pl.every(p=>p.bot))__asks.push(t);return Promise.resolve(bs&&bs[0]?bs[0].v:undefined)};
 const m0=mk;mk=function(){const p=m0.apply(this,arguments);if(window.__todosBot)p.bot=2;return p}});
async function luta(a,c,pre){await pg.evaluate(([a,c,pre])=>{window.__fim=null;__asks.length=0;window.__todosBot=1;SV.fi=SV.fi||{};SV.pfi=SV.pfi||{};
  [a,c].forEach(id=>{if(isPes(id)){SV.pfi[id]={hp:30,on:3,es:0,dm:2,esq:20,bl:[40,10],mv:2,an:'r',at:0};SV.fi[id]={co:0,fo:0,ag:0,st:0,in:0,sa:0}}else SV.fi[id]={co:4,fo:4,ag:4,st:4,in:4,sa:4}});
  if(pre)Object.assign(SV.deck,pre);fiAll();setup();const s=(i,v)=>{const e=document.getElementById(i);if(![...e.options].some(o=>o.value==v))e.add(new Option(v,v));e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
  s('np','2');s('s0',a);s('s1',c);s('t0','1');s('t1','2');s('botd','2');BOT=2;document.getElementById('go').click()},[a,c,pre]);
 for(let i=0;i<900;i++){await pg.waitForTimeout(50);const r=await pg.evaluate(()=>({f:window.__fim,rd:G&&G.rd}));if(r.f||r.rd>150)return r}return await pg.evaluate(()=>({f:window.__fim,rd:G&&G.rd}))}
const DK=t=>Object.assign({golpear:3,esquivar:2,bloquear:2,mover:3,sexto:1,analisar:1,atrapalhar:1},t);
let r=await luta('tova','nox',{tova:DK({marchar:3,conduzir:3,lentes:3,c72:2,c73:2,c74:2,c75:1,c76:1}),nox:DK({cremar:3,cavar:3,fogo:3,c90:2,c91:2,c92:2,c93:1,c94:1})});
T('Tova x Nox, as duas na máquina, termina (antes a mão entupia e a luta parava)',!!r.f,r);
T('a máquina não perguntou nada ao aparelho',(await pg.evaluate(()=>__asks.length))===0,await pg.evaluate(()=>__asks));
r=await luta('folhas','balaprada',{folhas:DK({c350:3,c351:3,c352:3,c353:3,c354:3,esquivar:3,bloquear:3}),balaprada:DK({c54:3,c55:3,c61:3,c60:2,c63:3,c62:3})});
T('Folhas x Balaprada termina (a cópia que assume o turno joga)',!!r.f,r);
r=await luta('will','giroud',{will:DK({c154:3,c155:3,c156:3,c157:2,c158:3,c166:3}),giroud:DK({c223:3,c224:2,c225:3,c227:3,c228:3,c229:3})});
T('Will x Giroud termina',!!r.f,r);
/* carta que falha não é tentada de novo no mesmo turno */
const n=await pg.evaluate(async()=>{const p=G.pl[0];G.shown=1;let k=0;const _u=useCard;useCard=async function(q,i){if(q===p)k++;return false};
 p.bot=2;p.hp=10;p.on=5;p.hand=[{id:'golpear'}];p.uniq={};p.down=0;G.shown=0;G.cur=0;const e=G.pl[1];e.hp=10;p.x=2;p.y=2;e.x=3;e.y=2;
 const et=endTurn;endTurn=async()=>{};try{await botPlay(p)}finally{useCard=_u;endTurn=et;G.shown=1}return k});
T('carta que falhou não é tentada de novo no mesmo turno (antes: até 14 vezes)',n===1,n);
/* descarte das cartas mortas */
const h=await pg.evaluate(async()=>{const p=G.pl[0];p.id='tova';const _u=useCard;useCard=async()=>false;const et=endTurn;endTurn=async()=>{};
 p.hand=[{id:'atrapalhar'},{id:'analisar'},{id:'lentes'},{id:'conduzir'}];p.botEq=['lentes'];p.uniq={};G.shown=0;G.cur=0;
 try{await botPlay(p)}finally{useCard=_u;endTurn=et;G.shown=1}return p.hand.map(x=>x.id)});
T('a máquina descarta Analisar, Reativa que não usa e Equipamento repetido; guarda a Reativa do perfil',JSON.stringify(h)==='["conduzir"]',h);
/* Brisa na vez da máquina */
const br=await pg.evaluate(async()=>{const p=G.pl[0],e=G.pl[1];p.hp=5;e.hp=5;p.x=0;p.y=0;e.x=4;e.y=4;p.bot=2;__asks.length=0;const n0=__asks.length;await brisaMove(p,2,'Brisa');return {asks:__asks.length-n0,d:cheb(p,e)}});
T('Brisa: a máquina se aproxima sem perguntar',br.asks===0&&br.d<4,br);
/* Cinzas quando ninguém fica de pé */
const cz=await pg.evaluate(()=>{const[p,e]=G.pl;p.hp=1;e.hp=0;p.cinz=1;try{hurt(e,p,3);return 'ok'}catch(x){return x.message}});
T('Cinzas não quebra quando o golpe derruba o último de pé',cz==='ok',cz);
T('sem erros de JavaScript',errs.length===0,errs.slice(0,3));
console.log(bad?'FALHAS '+bad:'TUDO OK '+ok);await b.close();process.exit(bad?1:0);
