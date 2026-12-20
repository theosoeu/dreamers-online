/* Teste em massa de combate: node run.mjs <saida.jsonl> <lote> */
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_150_exp_campanha_textual.html';
const OUT=process.argv[2]||'res.jsonl',LOTE=process.argv[3]||'todos',NW=+(process.argv[4]||2),LIM=+(process.argv[5]||1e9);
const H=fs.readFileSync('harness.js','utf8');
const b=await chromium.launch();
async function nova(){const pg=await b.newPage({viewport:{width:1000,height:800}});pg.on('pageerror',()=>{});
 await pg.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=function(f,ms,...a){return st(f,0,...a)}});
 await pg.goto(HTML);await pg.waitForTimeout(400);
 await pg.evaluate(()=>{ROLE='m';try{homeM()}catch(e){}});await pg.evaluate(()=>document.getElementById('hj')&&document.getElementById('hj').click());await pg.waitForTimeout(150);
 await pg.addScriptTag({content:H});await pg.evaluate(()=>{MS.disc=false});return pg}
/* dados de cartas */
let pg0=await nova();
const info=await pg0.evaluate(()=>({NPC,POOL:Object.fromEntries(Object.keys(PL).map(id=>{const[,pk,el]=PL[id];return [id,DB.filter(c=>c.ty=='carta'&&K[c.id]&&(id=='evory'||!/Pesadelo/i.test(c.kw))&&(c.pack==pk||(el&&c.el==el&&!c.ex)||(id=='kaz'&&/Terreno/i.test(c.kw))||(id=='evory'&&/Pesadelo/i.test(c.kw)))).map(c=>c.id)]})),DB:DB.filter(c=>c.ty=='carta').map(c=>({id:c.id,pack:c.pack,el:c.el,n:c.n})),PL:PL,SP:Object.fromEntries(Object.keys(CH).map(k=>[k,CH[k].sp||[]])),inK:Object.keys(K)}));
await pg0.close();
const inK=new Set(info.inK);
const ELP=['Ar','Além','Água','Terra','Sombrio','Raio','Fogo','Onírico'];
const DEF=['llamancia','vizinho','infilino','osquejaforam'];
const PES=['bamba','pereca','ras','llamancia','vizinho','infilino','osquejaforam','folhas','boto','retirantes','fumaca'];
const HER=Object.keys(info.PL).filter(id=>!PES.includes(id));
function R(s){let a=s>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function deckLivre(id,seed){const r=R(seed*104729+id.length*17);const d={golpear:3,esquivar:2,bloquear:2,mover:2,sexto:1,analisar:1};const pool=info.POOL[id].filter(x=>!d[x]);const tot=()=>Object.values(d).reduce((a,b)=>a+b,0);let g=0;while(tot()<30&&g++<2000){const x=pool[Math.floor(r()*pool.length)];if((d[x]||0)<2)d[x]=(d[x]||0)+1}while(tot()<30)d.golpear<3?d.golpear++:d.mover++;return {d,elp:'livre'}}
function deck(id,seed){const r=R(seed*7919+id.length*131);const d={golpear:3,esquivar:2,bloquear:2,mover:3,sexto:1,analisar:1,atrapalhar:1};
 const sp=(info.SP[id]||[]).filter(x=>inK.has(x));const short=info.PL[id][1],el=info.PL[id][2];
 const pack=info.DB.filter(c=>c.pack==short&&inK.has(c.id)).map(c=>c.id);
 const elp=ELP.includes(el)?el:ELP[Math.floor(r()*ELP.length)];
 const pool=[...new Set([...pack,...info.DB.filter(c=>c.pack==elp&&inK.has(c.id)).map(c=>c.id)])].filter(x=>!sp.includes(x));
 sp.forEach(x=>d[x]=3);
 if(id=='melisa'){for(const e of ELP){const cs=info.DB.filter(c=>c.pack==e&&inK.has(c.id)).map(c=>c.id);if(cs.length)d[cs[Math.floor(r()*cs.length)]]=2}pool.length=0}
 if(PES.includes(id))pack.forEach(x=>{if(!d[x])d[x]=2});
 const tot=()=>Object.values(d).reduce((a,b)=>a+b,0);
 let guard=0;while(tot()<30&&pool.length&&guard++<500){const x=pool[Math.floor(r()*pool.length)];if((d[x]||0)<2)d[x]=(d[x]||0)+1}
 while(tot()<30)d.golpear<3?d.golpear++:d.mover<3?d.mover++:(d.esquivar++);
 while(tot()>30){const ks=Object.keys(d).filter(k=>!['golpear'].includes(k)&&d[k]>1&&!sp.includes(k));const k=ks.length?ks[Math.floor(r()*ks.length)]:Object.keys(d).find(k=>d[k]>0&&k!='golpear');d[k]--;if(!d[k])delete d[k]}
 return {d,elp}}
/* lista de lutas */
const L=[];const FL=[];let sd=1000;
const AR=[4,6,6,8];
if(LOTE=='todos'||LOTE=='herois'){for(let k=0;k<8;k++)for(const a of HER)for(const c of HER)if(a!==c){sd++;L.push({a,b:c,seed:sd,arena:AR[sd%4],tipo:'H'})}}
if(LOTE=='todos'||LOTE=='pes'){for(let k=0;k<3;k++)for(const p of PES)for(const h of HER){sd++;L.push({a:p,b:h,seed:sd,arena:AR[sd%4],tipo:'P'});sd++;L.push({a:h,b:p,seed:sd,arena:AR[sd%4],tipo:'P'})}}
if(LOTE=='sapiencia'){let s2=200000;for(let k=0;k<4;k++)for(const a of HER)for(const c of HER)if(a!==c){s2++;L.push({a,b:c,seed:s2,arena:AR[s2%4],tipo:'H',fi:{co:4,fo:3,ag:3,st:3,in:3,sa:8}})}}
if(LOTE=='fardos'){const FD=JSON.parse(fs.readFileSync('fardos.json','utf8'));const TIER=Object.keys(FD).filter(id=>FD[id].f.length==4&&FD[id].f[1][2]!=null&&!PES.includes(id));
 const fl=(id,L)=>FD[id]&&FD[id].f.length==4&&FD[id].f[1][2]!=null?FD[id].f.slice(0,L).map(x=>x[1]):null;
 let s3=300000;for(let L=1;L<=4;L++)for(let k=0;k<2;k++)for(const a of HER)for(const c of HER)if(a!==c){s3++;const fard={};[a,c].forEach(id=>{const v=fl(id,L);if(v)fard[id]=v});L.length;Lfard(s3,a,c,fard,L)}
 function Lfard(sd2,a,c,fard,L){FL.push({a,b:c,seed:sd2,arena:AR[sd2%4],tipo:'H',fard,nivel:L})}
 for(let L=1;L<=4;L++)for(const h of HER){s3++;FL.push({a:'ras',b:h,seed:s3,arena:AR[s3%4],tipo:'P',fard:Object.assign({ras:fl('ras',L)},fl(h,L)?{[h]:fl(h,L)}:{}),nivel:L});s3++;FL.push({a:h,b:'ras',seed:s3,arena:AR[s3%4],tipo:'P',fard:Object.assign({ras:fl('ras',L)},fl(h,L)?{[h]:fl(h,L)}:{}),nivel:L})}
 L.push(...FL)}
if(LOTE=='devaneios'){let s4=400000;for(const dev of [true,false])for(let k=0;k<2;k++)for(const a of HER)for(const c of HER)if(a!==c){s4++;L.push({a,b:c,seed:s4+(dev?0:50000),arena:AR[s4%4],tipo:'H',dev,es:15,nivel:'dev'})}}
if(LOTE=='livre'){const JOG=HER.filter(id=>!info.NPC.includes(id));let s5=500000;for(let k=0;k<4;k++)for(const a of JOG)for(const c of HER)if(a!==c){s5++;L.push({a,b:c,seed:s5,arena:AR[s5%4],tipo:'H',livre:[a]});s5++;L.push({a:c,b:a,seed:s5,arena:AR[s5%4],tipo:'H',livre:[a]})}}
if(LOTE=='pesmini'){for(const p of PES){sd++;L.push({a:p,b:'tova',seed:90000+sd,arena:6,tipo:'P'})}}
if(LOTE=='mini'){for(const a of ['tova','nox','kaz','bee','bamba'])for(const c of ['dyuran','evory','apotecario']){sd++;L.push({a,b:c,seed:sd,arena:6,tipo:'H'})}}
if(LOTE.startsWith('refaz')){const want=new Set(fs.readFileSync('refaz.txt','utf8').split(/\s+/).filter(Boolean).map(Number));fs.readFileSync('res.jsonl','utf8').split('\n').filter(Boolean).forEach(l=>{const r=JSON.parse(l);if(want.has(r.cfg.seed)){const c=r.cfg;L.push({a:c.a,b:c.b,seed:c.seed,arena:c.arena,tipo:c.tipo})}})}
/* embaralhar a ordem para ter amostra boa se parar no meio */
{const r=R(42);for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}}
const feitos=new Set();if(fs.existsSync(OUT))fs.readFileSync(OUT,'utf8').split('\n').filter(Boolean).forEach(l=>{try{feitos.add(JSON.parse(l).cfg.seed)}catch(e){}});
const fila=L.filter(x=>!feitos.has(x.seed)).slice(0,LIM);console.log('lutas',L.length,'faltam',fila.length);
const out=fs.createWriteStream(OUT,{flags:'a'});let n=0;const t0=Date.now();
async function worker(w){let pg=await nova(),uso=0;
 while(fila.length){const c=fila.shift();const A=(c.livre||[]).includes(c.a)?deckLivre(c.a,c.seed):deck(c.a,c.seed),B=(c.livre||[]).includes(c.b)?deckLivre(c.b,c.seed+1):deck(c.b,c.seed+1);c.deckA=A.d;c.deckB=B.d;c.semDeck=[];for(const [k,id] of [['deckA',c.a],['deckB',c.b]])if(DEF.includes(id)){c[k]=null;c.semDeck.push(id)}c.elA=A.elp;c.elB=B.elp;
  if(c.a==c.b)continue;
  let r=null,hang=0;
  try{await pg.evaluate(x=>MS.start(x),c);
   let last=-1,quieto=0,tl=Date.now();
   for(;;){await new Promise(z=>setTimeout(z,40));const st=await pg.evaluate(()=>MS.poll());if(st.st=='fim')break;
    const sig=st.nl+'|'+st.tn+'|'+JSON.stringify(st.hp);if(sig==last){quieto+=40}else{quieto=0;last=sig}
    if(quieto>6000||Date.now()-tl>90000){hang=1;break}}
   r=await pg.evaluate(()=>{MS.nlog=40;return MS.result()});
  }catch(e){r={cfg:c,erroDriver:String(e.message).slice(0,300)};hang=1}
  if(hang&&r){r.hang=1;try{r.estado=await pg.evaluate(()=>G?{busy:G.busy,pick:!!G.pick,hide:G.hide,cur:G.cur,ov:document.getElementById('ov').hidden?'':document.getElementById('ov').textContent.slice(0,200)}:null)}catch(e){}}
  r.cfg=Object.assign(r.cfg||{},{dev:c.dev,es:c.es,livre:c.livre,fard:c.fard,nivel:c.nivel,fi:c.fi,deckA:c.deckA,deckB:c.deckB,elA:c.elA,elB:c.elB,tipo:c.tipo});
  out.write(JSON.stringify(r)+'\n');n++;uso++;
  if(n%50==0)console.log(n,'lutas',Math.round((Date.now()-t0)/1000)+'s');
  if(hang||uso>=40){try{await pg.close()}catch(e){}pg=await nova();uso=0}}
 try{await pg.close()}catch(e){}}
await Promise.all(Array.from({length:NW},(_,i)=>worker(i)));
out.end();console.log('FIM',n,Math.round((Date.now()-t0)/1000)+'s');await b.close();
