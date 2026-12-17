import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_121_exp_campanha_textual.html';
const b=await chromium.launch();const errs=[];let ok=0,bad=0;
const T=(n,c,x)=>{if(c){ok++;console.log('OK  ',n)}else{bad++;console.log('FALHA',n,x===undefined?'':JSON.stringify(x))}};
async function inicia(ids,pf){const pg=await b.newPage({viewport:{width:900,height:900}});pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(HTML);await pg.waitForTimeout(500);await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
 await pg.evaluate(([ids,pf])=>{window.__rnd=Math.random;window.ask=(t,s,bs)=>{if(window.__ans)return Promise.resolve(window.__ans(t,s,bs));const p=bs.find(x=>/Passar/.test(x.t));return Promise.resolve(p?p.v:bs[0].v)};window.pickTile=(l)=>Promise.resolve(window.__tile?window.__tile(l):l[0]);
  SV.fi=SV.fi||{};Object.keys(CH).forEach(k=>{SV.fi[k]={co:5,ag:3,fo:3,st:3,in:4,sa:4};fiApply(k)});
  ids.forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)});
  ids.forEach(id=>{if(!['llamancia','vizinho','infilino','osquejaforam'].includes(id))(SV.deck=SV.deck||{})[id]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5}});(pf||[]).forEach(([id,v])=>{SV.pfi=SV.pfi||{};SV.pfi[id]=v;SV.fi[id]={co:0,ag:0,fo:0,st:0,in:0,sa:0};fiApply(id)})},[ids,pf]);
 await pg.selectOption('#np',String(ids.length));await pg.evaluate(ids=>{ids.forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)})},ids);
 await pg.click('#go');await pg.waitForTimeout(900);
 await pg.evaluate(()=>{document.getElementById('ov').hidden=true;G.hide=0;G.pl.forEach(p=>{p.bot=0;p.hp=p.mhp=Math.max(p.mhp,40);p.on=20;p.es=3});render()});return pg}
const full=(hp,on)=>({hp,on,es:0,dm:2,esq:0,bl:[0,0],mv:2,an:'r',at:0});
const place=(pg,spec)=>pg.evaluate(spec=>{spec.forEach(([i,x,y,fx,fy])=>{const p=G.pl[i];p.x=x;p.y=y;if(fx!=null)p.face=[fx,fy]});G.mel={};G.cur=0;render()},spec);
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:(window.T121&&T121.ID[n])||(window.T120&&T120.ID[n])||(window.T119&&T119.ID[n])||(window.T118&&T118.ID[n])||(window.T109&&T109.ID[n])||(window.T108&&T108.ID[n])||T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);

for(const id of ['folhas','boto','retirantes','fumaca']){const pg=await inicia([id,'bee'],[[id,full(24,6)]]);
 await st(pg,()=>{G.pl.forEach(q=>{q.bot=1;q.hp=q.mhp=24;q.on=q.c.on||5});G.cur=G.ord[0];render();setTimeout(()=>startTurn(),50)});
 await pg.waitForTimeout(45000);
 const r=await st(pg,()=>G?{rd:G.rd||1,pl:G.pl.map(q=>[q.id,q.hp,q.segOf??'']),log:G.log.slice(0,3)}:{fim:1});
 T(id+' x Bee (máquina x máquina, 45 s): partida anda sem erro',(r.fim||r.rd>=2),r);await pg.close()}
T('sem erros de página',errs.length==0,errs.slice(0,5));
console.log(`\n${ok} OK, ${bad} FALHA`);await b.close();process.exit(bad?1:0);
