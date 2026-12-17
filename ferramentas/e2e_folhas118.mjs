import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_118_exp_campanha_textual.html';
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
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:(window.T118&&T118.ID[n])||(window.T109&&T109.ID[n])||(window.T108&&T108.ID[n])||T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);

{console.log('--- Folhas');const pg=await inicia(['folhas','bee','dyuran'],[['folhas',full(30,6)]]);
 T('Folhas registrada como Pesadelo de Natural',await st(pg,()=>NPC.includes('folhas')&&PL.folhas[2]=='Natural'&&FN.folhas=='Compostar'&&PESLIST.some(x=>x.id=='folhas')&&K[T118.ID['Divisão']].el=='Natural'));
 T('baralho padrão: básicos + 3 de cada carta',await st(pg,()=>{delete SV.deck.folhas;fiApply('folhas');return Object.values(SV.deck.folhas).reduce((a,b)=>a+b,0)})==28);
 T('ficha padrão do Pesadelo',await st(pg,()=>!!window.__DEF103.folhas));
 const reset=()=>st(pg,()=>{G.pl.forEach((q,i)=>{q.hp=q.mhp=40;q.podr=0;q.tmpArm=0;if(i)q.hand=[]});G.pl[0].fardos=fardosOf('folhas');G.pl[0].tgt=1;window.__ans=null});
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,6,6,-1,0]]);await reset();
 await hand(pg,0,['Folha Cortante','Folha Cortante']);await use(pg,0,'Folha Cortante');
 T('Folha Cortante: 2 de dano e apodrece (1)',await st(pg,()=>[G.pl[1].hp,G.pl[1].podr].join())=='38,1',await st(pg,()=>[G.pl[1].hp,G.pl[1].podr]));
 await use(pg,0,'Folha Cortante');
 T('apodrecimento soma +1 por ponto e acumula (2)',await st(pg,()=>[G.pl[1].hp,G.pl[1].podr].join())=='35,2',await st(pg,()=>[G.pl[1].hp,G.pl[1].podr]));
 T('painel mostra Apodrecido',await st(pg,()=>/Apodrecido 2/.test(pan(G.pl[1]))),await st(pg,()=>[G.pl[1].podr,apoTags(G.pl[1]),String(window.apoTags).slice(0,200)]));
 await st(pg,()=>{G.pl[0].hp=20});await hand(pg,0,['Absorção']);await use(pg,0,'Absorção');
 T('Absorção: 1 + 2 de apodrecimento = 3 de dano e cura 3',await st(pg,()=>[G.pl[1].hp,G.pl[0].hp].join())=='32,23',await st(pg,()=>[G.pl[1].hp,G.pl[0].hp]));
 T('Folha Cortante fora de alcance é recusada',await st(pg,()=>{G.pl[0].tgt=2;const r=K[T118.ID['Folha Cortante']].pre(G.pl[0]);G.pl[0].tgt=1;return !!r}));
 // fim do turno do apodrecido
 await st(pg,()=>{G.cur=1;G.pl.forEach(q=>q.bot=0)});await st(pg,async()=>{await Promise.race([endTurn(),new Promise(r=>setTimeout(r,1500))])});
 T('apodrecimento cai 1 no fim do turno de quem está apodrecido',await st(pg,()=>G.pl[1].podr)==2,await st(pg,()=>G.pl[1].podr));
 // Divisão
 await place(pg,[[0,1,1,1,0],[1,4,1,-1,0],[2,6,6,-1,0]]);await reset();await st(pg,()=>{G.pl[0].hp=31;G.pl[0].mhp=40});await hand(pg,0,['Divisão','Golpear','Esquivar']);
 await use(pg,0,'Divisão');
 T('Divisão: duas cópias com 16 de vida (metade arredondada para cima)',await st(pg,()=>G.pl.length==4&&G.pl[0].hp==16&&G.pl[3].hp==16&&G.pl[3].id=='folhas'&&G.pl[3].tm==G.pl[0].tm),await st(pg,()=>G.pl.map(q=>q.hp)));
 T('a cópia não ganha turno próprio e divide o grupo',await st(pg,()=>!G.ord.includes(3)&&G.pl[3].gp&&G.pl[3].gp==G.pl[0].gp&&G.pl[3].hand.length==0));
 T('botões para escolher o corpo aparecem',await st(pg,()=>{G.cur=0;render();return document.querySelectorAll('[data-gcp]').length==2}));
 await st(pg,()=>{document.querySelector('[data-gcp="3"]').click()});
 T('trocar de corpo leva a mão e o Oniro juntos',await st(pg,()=>G.cur==3&&G.pl[3].hand.length==2&&G.pl[0].hand.length==0&&G.pl[3].on>0&&G.pl[0].on==0),await st(pg,()=>[G.cur,G.pl[3].hand.length,G.pl[0].hand.length,G.pl[3].on,G.pl[0].on]));
 await st(pg,()=>{G.pl[3].hand=[];G.pl[3].hand.push({id:T118.ID['Divisão']});G.pl[3].on=20});
 await pg.evaluate(async()=>{const p=G.pl[3];await useCard(p,0,null)});
 T('a cópia também se divide (sem limite)',await st(pg,()=>G.pl.length==5&&G.pl[4].gp==G.pl[0].gp&&G.pl[3].hp==8&&G.pl[4].hp==8),await st(pg,()=>G.pl.map(q=>q.hp)));
 await st(pg,async()=>{G.pl.forEach(q=>q.bot=0);G.pl[3].hand=[];G.pl[3].on=7;await Promise.race([endTurn(),new Promise(r=>setTimeout(r,1500))])});
 T('fim do turno devolve tudo ao dono e passa a vez',await st(pg,()=>G.cur!=3&&G.cur!=0&&G.pl[3].on==0),await st(pg,()=>[G.cur,G.pl[3].on]));
 await st(pg,()=>{G.pl[0].hp=0;chk()});
 T('dono morre: outra cópia assume o lugar no turno',await st(pg,()=>!G.ord.includes(0)&&(G.ord.includes(3)||G.ord.includes(4))&&!dead()),await st(pg,()=>G.ord));
 // Remexer e Enraizar
 const pg2=await inicia(['folhas','bee'],[['folhas',full(30,6)]]);
 await st(pg2,()=>{const p=G.pl[0];p.fardos=fardosOf('folhas');p.hp=20;p.mhp=40;p.x=1;p.y=1;G.pl[1].x=5;G.pl[1].y=5;G.cur=0});
 await pg2.evaluate(()=>{G.pl[0].hand=[{id:T118.ID['Remexer as folhas']},{id:T118.ID['Enraizar']}];G.pl[0].on=20});
 await pg2.evaluate(async()=>{await useCard(G.pl[0],0,null);await useCard(G.pl[0],0,null)});
 T('Remexer e Enraizar marcados',await st(pg2,()=>G.pl[0].rmx==1&&!!G.pl[0].enr));
 await pg2.evaluate(async()=>{G.pl.forEach(q=>q.bot=0);G.pl[0].hand=[];G.pl[1].hand=[];G.cur=1;await Promise.race([endTurn(),new Promise(r=>setTimeout(r,2000))])});
 T('início do turno: mão completa até 8',await st(pg2,()=>G.cur==0&&G.pl[0].hand.length==8&&!G.pl[0].rmx),await st(pg2,()=>[G.cur,G.pl[0].hand.length]));
 T('início do turno parado: Enraizar cura 2',await st(pg2,()=>G.pl[0].hp)==22,await st(pg2,()=>G.pl[0].hp));
 await st(pg2,()=>{moveTo(G.pl[0],key(2,1))});T('mover encerra o Enraizar',await st(pg2,()=>!G.pl[0].enr));
 // partida máquina x máquina
 const pg3=await inicia(['folhas','bee'],[['folhas',full(24,6)]]);
 await st(pg3,()=>{G.pl.forEach(q=>q.bot=1);G.pl[0].fardos=fardosOf('folhas');G.pl[0].x=2;G.pl[0].y=2;G.pl[1].x=3;G.pl[1].y=2;G.cur=0;G.pl[0].hand=[{id:T118.ID['Divisão']},{id:'golpear'},{id:T118.ID['Folha Cortante']}];G.pl[0].on=10;render();setTimeout(()=>botPlay(G.pl[0]),10)});
 await pg3.waitForTimeout(16000);
 T('máquina joga com a Folhas (divide e ataca) sem travar',await st(pg3,()=>G.pl.filter(q=>q.id=='folhas').length>=2&&(G.pl[1].hp<G.pl[1].mhp||dead())),await st(pg3,()=>G.pl.map(q=>[q.id,q.hp,q.podr])));
}
T('sem erros de página',errs.length==0,errs.slice(0,5));
console.log(`\n${ok} OK, ${bad} FALHA`);await b.close();process.exit(bad?1:0);
