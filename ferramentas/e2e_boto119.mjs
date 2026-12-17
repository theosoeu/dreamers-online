import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_119_exp_campanha_textual.html';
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
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:(window.T119&&T119.ID[n])||(window.T118&&T118.ID[n])||(window.T109&&T109.ID[n])||(window.T108&&T108.ID[n])||T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);

{console.log('--- Boto');const pg=await inicia(['boto','bee','dyuran'],[['boto',full(20,6)]]);
 T('Boto registrado como Pesadelo de Água',await st(pg,()=>NPC.includes('boto')&&PL.boto[2]=='Água'&&FN.boto=='Malandro Marinho'&&PESLIST.some(x=>x.id=='boto')&&!!window.__DEF103.boto));
 T('baralho padrão de 28',await st(pg,()=>{delete SV.deck.boto;fiApply('boto');return Object.values(SV.deck.boto).reduce((a,b)=>a+b,0)})==28);
 const reset=()=>st(pg,()=>{G.roubo=null;G.lt=0;G.pl.forEach((q,i)=>{q.hp=q.mhp=40;q.eng=null;if(i)q.hand=[]});G.pl[0].hp=G.pl[0].mhp=20;G.pl[0].fardos=fardosOf('boto');G.pl[0].tgt=1;G.pl.forEach(q=>q.bot=0)});
 await place(pg,[[0,0,0,1,0],[1,9,0,-1,0],[2,0,9,-1,0]]);await reset();
 T('Tiro de espiráculo com 20 de Vida: 14 de dano, alcance 9',await st(pg,()=>T119.dano(G.pl[0])==14&&T119.alc(G.pl[0])==9));
 await hand(pg,0,['Tiro de espiráculo']);await use(pg,0,'Tiro de espiráculo');
 T('acerta a 9 casas',await st(pg,()=>G.pl[1].hp)==26,await st(pg,()=>G.pl.map(q=>q.hp)));
 T('fora do alcance é recusado (Vida 5 → alcance 4)',await st(pg,()=>{G.pl[0].hp=5;const r=K[T119.ID['Tiro de espiráculo']].pre(G.pl[0]);G.pl[0].hp=20;return !!r}));
 // Enganação
 await reset();await st(pg,()=>{G.pl[1].c={...G.pl[1].c};G.pl[1].c.dm=7;G.pl[1].c.on=9;G.pl[1].hp=33;G.pl[1].mhp=40});
 await hand(pg,0,['Enganação']);await use(pg,0,'Enganação');
 T('Enganação copia parâmetros e stats do alvo',await st(pg,()=>{const p=G.pl[0];return p.c.dm==7&&p.c.on==9&&p.hp==33&&p.mhp==40&&p.c.nm=='Boto'&&!!p.eng}),await st(pg,()=>[G.pl[0].c.dm,G.pl[0].c.on,G.pl[0].hp,G.pl[0].mhp]));
 T('o personagem original não muda',await st(pg,()=>CH.boto.dm!=7&&G.pl[1].c.dm==7));
 await st(pg,()=>{G.pl[0].hp=28});// sofreu 5 disfarçado
 for(let k=0;k<3;k++)await st(pg,async()=>{G.pl.forEach(q=>{q.hand=[];q.bot=0});G.cur=0;await Promise.race([endTurn(),new Promise(r=>setTimeout(r,1200))])});
 T('depois de três turnos volta ao normal levando o dano (20 − 5 = 15)',await st(pg,()=>{const p=G.pl[0];return !p.eng&&p.mhp==20&&p.hp==15&&p.c.dm!=7&&p.c.on==CH.boto.on}),await st(pg,()=>[G.pl[0].eng,G.pl[0].hp,G.pl[0].mhp]));
 // Malandro Marinho
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,8,8,-1,0]]);await reset();
 await st(pg,async()=>{G.cur=0;G.pl.forEach(q=>q.hand=[]);await Promise.race([endTurn(),new Promise(r=>setTimeout(r,1200))])});
 T('no Arcade nada é roubado',await st(pg,()=>!G.roubo&&/no Arcade/.test(document.body.innerText+JSON.stringify(G.log||''))||!G.roubo));
 await st(pg,async()=>{G.lt=1;G.cur=0;G.pl.forEach(q=>q.hand=[]);G.pl[0].x=1;G.pl[0].y=1;G.pl[1].x=2;G.pl[1].y=1;await Promise.race([endTurn(),new Promise(r=>setTimeout(r,1200))])});
 T('luta da Campanha: rouba 2% a 10% do alvo ao lado',await st(pg,()=>{const L=G.roubo&&G.roubo[G.pl[1].id];return !!L&&L.length==1&&L[0]>=2&&L[0]<=10}),await st(pg,()=>G.roubo));
 T('o painel mostra o total roubado',await st(pg,()=>/Roubado pelo Boto/.test(pan(G.pl[1]))));
 T('o resultado da caçada leva o roubo ao servidor',await st(pg,()=>/b\.roubo=G\.roubo/.test(String(ltFim))));
 const pg3=await inicia(['boto','bee'],[['boto',full(20,6)]]);
 await st(pg3,()=>{G.pl.forEach(q=>q.bot=1);G.pl[0].fardos=fardosOf('boto');G.pl[0].x=1;G.pl[0].y=1;G.pl[1].x=6;G.pl[1].y=1;G.cur=0;G.pl[0].hand=[{id:T119.ID['Tiro de espiráculo']},{id:T119.ID['Enganação']},{id:'mover'}];G.pl[0].on=10;render();setTimeout(()=>botPlay(G.pl[0]),10)});
 await pg3.waitForTimeout(12000);
 T('máquina joga com o Boto sem travar',await st(pg3,()=>!G||G.pl[1].hp<G.pl[1].mhp||dead()),await st(pg3,()=>G?G.pl.map(q=>[q.id,q.hp]):'fim'));
}
T('sem erros de página',errs.length==0,errs.slice(0,5));
console.log(`\n${ok} OK, ${bad} FALHA`);await b.close();process.exit(bad?1:0);
