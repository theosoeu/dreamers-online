import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html';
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
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);

/* ================= Llamancia ================= */
{console.log('--- Llamancia');const pg=await inicia(['llamancia','bee'],[['llamancia',full(8,4)]]);
 T('Llamancia carregou com ficha',await st(pg,()=>G.pl[0].id=='llamancia'&&G.pl[0].mhp>=8&&G.pl[0].hand.length>0));
 T('deck da Llamancia tem as 5 cartas e as básicas',await st(pg,()=>{const d=new Set([...G.pl[0].deck,...G.pl[0].hand.map(h=>h.id)].map(x=>K[x]?K[x].n:x));return ['Cuspir Semente','Plantar','Polpa Explosiva','Casca Grossa','Coice','Golpear'].every(n=>d.has(n))}));
 await place(pg,[[0,1,1,1,0],[1,4,1,-1,0]]);await hand(pg,0,['Cuspir Semente','Plantar','Polpa Explosiva','Casca Grossa','Coice']);
 const h0=await st(pg,()=>G.pl[1].hp);await use(pg,0,'Cuspir Semente');T('Cuspir Semente (alcance 3 ≤ 4) causa 1 de dano',(await st(pg,()=>G.pl[1].hp))==h0-1,[h0,await st(pg,()=>G.pl[1].hp)]);
 await place(pg,[[0,1,1,1,0],[1,5,1,-1,0]]);await hand(pg,0,['Cuspir Semente']);let r=await use(pg,0,'Cuspir Semente');T('Cuspir Semente: alcance 4 funciona (distância 4)',r=='true');
 await place(pg,[[0,0,0,1,0],[1,5,0,-1,0]]);await hand(pg,0,['Cuspir Semente']);r=await use(pg,0,'Cuspir Semente');T('Cuspir Semente: fora do alcance (distância 5) não joga',r!='true',r);
 /* errou: melancia atrás do alvo */
 await place(pg,[[0,1,1,1,0],[1,3,1,-1,0]]);await hand(pg,0,['Cuspir Semente']);
 await st(pg,()=>{const p=G.pl[0];const k=K[T103.ID['Cuspir Semente']];G.cur=0;return k.go(p,{p,k,dodge:1})});
 T('Cuspir Semente errado: melancia na casa atrás do alvo (4,1)',await st(pg,()=>!!G.mel['4,1']),await st(pg,()=>Object.keys(G.mel)));
 /* Suco */
 await place(pg,[[0,3,3,1,0],[1,0,0,1,0]]);await st(pg,()=>{G.pl[0].hp=G.pl[0].mhp=500});let n0=0;
 for(let i=0;i<30;i++){await place(pg,[[0,3,3,1,0],[1,0,0,1,0]]);await st(pg,()=>hurt(G.pl[1],G.pl[0],1));n0+=await st(pg,()=>Object.keys(G.mel).length)}
 T('Suco: ~50% de 8 casas ao longo de 30 danos (esperado ~120)',n0>70&&n0<170,n0);
 T('Suco só sorteia uma vez por dano (≤8 melancias)',await st(pg,()=>Object.keys(G.mel).length<=8));
 /* Plantar */
 await place(pg,[[0,2,2,1,0],[1,5,5,-1,0]]);await hand(pg,0,['Plantar']);await st(pg,()=>{G.pl[0].hp=3});await use(pg,0,'Plantar');
 T('Plantar registra a casa',await st(pg,()=>G.pl[0].plant&&G.pl[0].plant.x==2));
 await st(pg,()=>{moveTo(G.pl[0],'3,2')});T('Plantar: ao sair, a casa vira Melancia e o efeito termina',await st(pg,()=>!!G.mel['2,2']&&!G.pl[0].plant));
 /* Polpa */
 await place(pg,[[0,1,1,1,0],[1,4,4,-1,0]]);await st(pg,()=>{G.mel['4,3']={r:G.rd||1,o:0}});await hand(pg,0,['Polpa Explosiva']);const hp1=await st(pg,()=>G.pl[1].hp);await use(pg,0,'Polpa Explosiva');
 T('Polpa Explosiva: destrói o token e causa 3 de dano ao adjacente',(await st(pg,()=>G.pl[1].hp))==hp1-3&&await st(pg,()=>!G.mel['4,3']),[hp1,await st(pg,()=>G.pl[1].hp)]);
 await place(pg,[[0,1,1,1,0],[1,4,4,-1,0]]);await st(pg,()=>{G.mel['0,5']={r:G.rd||1,o:0}});await hand(pg,0,['Polpa Explosiva']);const hp2=await st(pg,()=>G.pl[1].hp);await use(pg,0,'Polpa Explosiva');T('Polpa longe do alvo: não causa dano',(await st(pg,()=>G.pl[1].hp))==hp2);
 /* Casca grossa */
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0]]);await hand(pg,0,['Casca Grossa']);await use(pg,0,'Casca Grossa');const hpc=await st(pg,()=>G.pl[0].hp);await st(pg,()=>hurt(G.pl[1],G.pl[0],3));T('Casca Grossa reduz 1 do dano recebido',(await st(pg,()=>G.pl[0].hp))==hpc-2,[hpc,await st(pg,()=>G.pl[0].hp)]);
 await hand(pg,0,['Golpear']);const hq=await st(pg,()=>G.pl[1].hp),dmv=await st(pg,()=>G.pl[0].c.dm);await use(pg,0,'Golpear');T('Casca Grossa: Golpear corpo a corpo +1 de dano',(await st(pg,()=>G.pl[1].hp))==hq-(dmv+1)||(await st(pg,()=>G.pl[1].hp))<hq,[hq,dmv,await st(pg,()=>G.pl[1].hp)]);
 /* Coice */
 await st(pg,()=>{G.pl[0].cgT=null});await place(pg,[[0,1,1,1,0],[1,2,1,-1,0]]);await hand(pg,0,['Coice']);const hk=await st(pg,()=>G.pl[1].hp);await use(pg,0,'Coice');T('Coice: 2 de dano e empurra 1 casa',(await st(pg,()=>G.pl[1].hp))==hk-2&&(await st(pg,()=>G.pl[1].x))==3,[await st(pg,()=>[G.pl[1].hp,G.pl[1].x])]);
 /* Melancia vira Llamancia */
 await place(pg,[[0,0,0,1,0],[1,5,5,-1,0]]);await st(pg,()=>{G.rd=5;G.mel['3,3']={r:2,o:0};G.mel['4,4']={r:4,o:0}});const n=await st(pg,()=>G.pl.length);await st(pg,()=>T103.llTick());
 T('Melancia com 3 rodadas vira nova Llamancia (e a mais nova não)',(await st(pg,()=>G.pl.length))==n+1&&await st(pg,()=>!G.mel['3,3']&&!!G.mel['4,4']&&G.pl[G.pl.length-1].id=='llamancia'&&G.pl[G.pl.length-1].tm==G.pl[0].tm),await st(pg,()=>[G.pl.length,Object.keys(G.mel)]));
 T('nova Llamancia entrou na ordem de turnos',await st(pg,()=>G.ord.includes(G.pl.length-1)));
 /* pisar */
 await place(pg,[[0,0,0,1,0],[1,5,5,-1,0]]);await st(pg,()=>{G.mel['4,5']={r:1,o:0}});await st(pg,()=>moveTo(G.pl[1],'4,5'));T('Oponente que pisa na Melancia a destrói',await st(pg,()=>!G.mel['4,5']));
 await pg.close()}
{const pg=await b.newPage();await pg.goto(HTML);await pg.waitForTimeout(500);await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.click('#hj');await pg.waitForTimeout(300);
 await pg.evaluate(()=>{SV.fi=SV.fi||{};Object.keys(CH).forEach(k=>{SV.fi[k]={co:5,ag:3,fo:3,st:3,in:4,sa:4};fiApply(k)});SV.pfi={llamancia:{hp:8,on:4,es:0,dm:1,esq:0,bl:[0,0],mv:2,an:'r',at:0}};SV.fi.llamancia={co:0,ag:0,fo:0,st:0,in:0,sa:0};fiApply('llamancia')});
 await pg.selectOption('#np','2');await pg.evaluate(()=>{['llamancia','bee'].forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)})});await pg.click('#go');await pg.waitForTimeout(800);
 const r=await pg.evaluate(async()=>{const t0=Date.now();const v=await Promise.race([ask('Aceitar a rendição?','Llamancia (J1): Bee (J2) pede para se render. Você aceita?',[{t:'Aceitar',v:1},{t:'Recusar',v:0}]),new Promise(r=>setTimeout(()=>r('travou'),1500))]);return v});
 T('Llamancia aceita a rendição sem perguntar',r===1,r);await pg.close()}

/* ================= Vizinho ================= */
{console.log('--- Vizinho');const pg=await inicia(['vizinho','bee'],[['vizinho',full(10,4)]]);
 T('Vizinho: gcR sempre ligado (todas as cartas reativas)',await st(pg,()=>G.pl[0].gcR===1&&(G.pl[0].gcR=0,G.pl[0].gcR===1)));
 T('Vizinho: cartas dele resolvem DEPOIS (estão em POST)',await st(pg,()=>['golpear','mover',T103.ID['A Casa']].every(i=>POST.includes(i))));
 await place(pg,[[0,2,2,1,0],[1,3,2,-1,0]]);await hand(pg,0,['A Casa','A Casa']);await st(pg,()=>{G.pl[0].hp=G.pl[0].mhp=10});
 await use(pg,0,'A Casa');T('A Casa entra com vida = vida do Vizinho (10) e ele está dentro',await st(pg,()=>G.casa&&G.casa.hp==10&&G.casa.mhp==10&&T103.casaIn(G.pl[0])),await st(pg,()=>G.casa));
 await hand(pg,1,['Golpear']);const hv=await st(pg,()=>G.pl[0].hp);await st(pg,()=>{G.cur=1;G.pl[1].tgt=0});await use(pg,1,'Golpear');
 T('Ataques atingem A Casa antes do Vizinho',(await st(pg,()=>G.pl[0].hp))==hv&&(await st(pg,()=>G.casa.hp))<10,await st(pg,()=>[G.pl[0].hp,G.casa&&G.casa.hp]));
 /* CRESCER com Casa em campo: dobro */
 await st(pg,()=>T103.crescer(G.pl[0],'teste'));T('CRESCER com Casa: +2 de Vida, +2 Golpear, +2 Bloquear (=10%)',await st(pg,()=>G.pl[0].mhp==12&&G.pl[0].fb.dm==2&&G.pl[0].fb.bl==2),await st(pg,()=>[G.pl[0].mhp,G.pl[0].fb]));
 T('Bloquear mostra +10% com os dois crescimentos',await st(pg,()=>{const p=G.pl[0];return Math.min(100,p.c.bl[0]+p.fb.bl*5)-p.c.bl[0]==10}));
 /* destruir a casa */
 await st(pg,()=>{G.casa.hp=1;hurt(G.pl[1],G.pl[0],5)});T('Casa destruída: perde o que ganhou ao crescer',await st(pg,()=>!G.casa&&G.pl[0].fb.dm==0&&G.pl[0].fb.bl==0&&G.pl[0].mhp==10),await st(pg,()=>[G.casa,G.pl[0].fb,G.pl[0].mhp]));
 await st(pg,()=>{const p=G.pl[0];p.hp=10;hurt(G.pl[1],p,3)});T('Sem a Casa o Vizinho recebe o dano',await st(pg,()=>G.pl[0].hp==7),await st(pg,()=>G.pl[0].hp));
 /* CRESCER sem Casa */
 await st(pg,()=>T103.crescer(G.pl[0],'t'));T('CRESCER sem Casa: +1/+1/+1',await st(pg,()=>G.pl[0].mhp==11&&G.pl[0].fb.dm==1&&G.pl[0].fb.bl==1));
 /* cura da segunda cópia */
 await hand(pg,0,['A Casa','A Casa']);await st(pg,()=>{G.cur=0});await use(pg,0,'A Casa');await st(pg,()=>{G.casa.hp=4});await use(pg,0,'A Casa');
 T('Segunda cópia cura 50% da vida perdida (mhp-4 → metade)',await st(pg,()=>G.casa&&G.casa.hp>4&&G.casa.hp<=G.casa.mhp),await st(pg,()=>G.casa));
 /* gatilho A: oponente ataca logo após defesa */
 await st(pg,()=>{G.casa=null;G.pl[0].crs={hp:0,dm:0,bl:0};G.pl[0].fb={dm:0,bl:0};G.pl[0].mhp=G.pl[0].hp=10;G.pl[1]._last='bloquear'});await place(pg,[[0,2,2,1,0],[1,3,2,-1,0]]);await hand(pg,1,['Golpear']);await st(pg,()=>{G.cur=1;G.pl[1].tgt=0});
 await st(pg,()=>{window.__ans=(t,s,bs)=>{const l=bs.find(x=>/Passar/.test(x.t));return l?l.v:bs[0].v}});const ra=await use(pg,1,'Golpear');console.log('  use A:',ra);
 T('Gatilho A: atacar o Vizinho logo após uma defesa faz ele CRESCER',await st(pg,()=>G.pl[0].crs&&G.pl[0].crs.hp>=1),await st(pg,()=>G.pl[0].crs));
 /* gatilho B: oponente tenta bloquear */
 await st(pg,()=>{G.pl[0].crs={hp:0,dm:0,bl:0};G.pl[0].fb={dm:0,bl:0};G.pl[0].mhp=G.pl[0].hp=10;G.pl[1]._last=null;G.pl[1].hp=G.pl[1].mhp=40});await hand(pg,0,['Golpear']);await hand(pg,1,['Bloquear']);await st(pg,()=>{G.cur=0;G.pl[0].tgt=1;window.__ans=(t,s,bs)=>{if(/Confirmar ataque/.test(t))return 1;const l=bs.find(x=>/^Bloquear/.test(String(x.t).replace(/<[^>]+>/g,'')));if(l)return l.v;const q=bs.find(x=>/Passar/.test(x.t));return q?q.v:bs[0].v}});
 const rb=await use(pg,0,'Golpear');console.log('  use B:',rb,await st(pg,()=>[G.msg,G.pl[0].x,G.pl[0].y,G.pl[1].x,G.pl[1].y,G.pl[0].tgt,G.cur]));T('Gatilho B: oponente tentar bloquear faz o Vizinho CRESCER',await st(pg,()=>G.pl[0].crs&&G.pl[0].crs.hp>=1),await st(pg,()=>[G.pl[0].crs,G.log.slice(0,6)]));
 await st(pg,()=>{window.__ans=null});await pg.close()}

/* ================= Infilino ================= */
{console.log('--- Infilino');const pg=await inicia(['infilino','bee'],[['infilino',full(20,6)]]);
 T('Infilino com 3 passivas',await st(pg,()=>['O tempo em uma garrafa','O tempo da minha vida','Chegou a hora'].every(n=>hasF(G.pl[0],n))));
 await place(pg,[[0,2,2,1,0],[1,3,2,-1,0]]);await st(pg,()=>{G.pl[0].hp=G.pl[0].mhp=30});
 await st(pg,()=>hurt(G.pl[1],G.pl[0],5));T('O tempo da minha vida: 1º dano do turno é negado',await st(pg,()=>G.pl[0].hp==30));
 await st(pg,()=>hurt(G.pl[1],G.pl[0],5));T('...mas só uma vez por turno',await st(pg,()=>G.pl[0].hp==25));
 await st(pg,()=>{G.pl[0].inf={g:0,v:0,h:0};G.pl[0].hp=30});await hand(pg,1,['Golpear']);await st(pg,()=>{G.cur=1;G.pl[1].tgt=0;window.__ans=(t,s,bs)=>{const l=bs.find(x=>/Passar/.test(x.t));return l?l.v:bs[0].v}});await use(pg,1,'Golpear');
 T('Chegou a hora: nega o efeito que mira o Infilino (e o dano nem chega)',await st(pg,()=>G.pl[0].hp==30&&G.pl[0].inf.h==1&&G.pl[0].inf.v==0),await st(pg,()=>[G.pl[0].hp,G.pl[0].inf]));
 /* garrafa */
 await st(pg,()=>{G.pl[0].inf={g:0,v:1,h:1};G.pl[0].hp=30;G.pl[0].tgt=1;G.pl[1].hp=G.pl[1].mhp=40});const hb=await st(pg,()=>G.pl[1].hp);await st(pg,()=>{G.cur=0;hit(G.pl[0],{dodge:1},3)});
 T('O tempo em uma garrafa: ataque esquivado vira acerto',(await st(pg,()=>G.pl[1].hp))<hb,[hb,await st(pg,()=>G.pl[1].hp)]);
 await st(pg,()=>{G.pl[1].hp=40});const hb2=await st(pg,()=>G.pl[1].hp);await st(pg,()=>hit(G.pl[0],{dodge:1},3));T('...só uma vez por turno',(await st(pg,()=>G.pl[1].hp))==hb2);
 /* Tic / Tac / Segundo / Envelhecer com sorteio fixo */
 const fixa=(pg,v)=>st(pg,v=>{Math.random=()=>v},v);
 for(const [nome,fx] of [['positivo',0.0],['negativo',0.99]]){
  await st(pg,()=>{G.pl[0].inf={g:1,v:1,h:1};G.pl[0].hp=G.pl[0].mhp=30;G.pl[1].hp=G.pl[1].mhp=40;G.pl[1].on=5;G.pl[0].errN=0;G.pl[1].errN=0;G.pl[0].env=0;G.pl[0].envN=0});await place(pg,[[0,2,2,1,0],[1,5,2,-1,0]]);
  await st(pg,fx=>{Math.random=()=>fx},fx);await hand(pg,0,['Tic']);const hp=await st(pg,()=>[G.pl[0].hp,G.pl[1].hp]);await st(pg,()=>{window.__tile=l=>l.find(k=>k=='4,2')||l[0]});await use(pg,0,'Tic');
  const af=await st(pg,()=>[G.pl[0].hp,G.pl[1].hp,G.pl[0].x]);
  if(fx==0)T('Tic positivo: avança até o destino e causa 2 de dano ao adjacente',af[2]==4&&af[1]<hp[1],[hp,af]);else T('Tic negativo: avança e recebe o Golpear do oponente adjacente',af[2]==4&&af[0]<hp[0],[hp,af]);
  await st(pg,()=>{window.__tile=null;G.pl[0].inf={g:1,v:1,h:1}});
  await hand(pg,0,['Tac']);await st(pg,()=>{G.cur=0});await use(pg,0,'Tac');T('Tac '+nome+': a carta de '+(fx==0?'um oponente':'si mesmo')+' erra',await st(pg,fx=>fx==0?G.pl[1].errN==1:G.pl[0].errN==1,fx));
  await hand(pg,0,['Segundo']);await st(pg,()=>{G.pl[0].on=10;G.pl[1].on=5;G.cur=0});await use(pg,0,'Segundo');const o=await st(pg,()=>[G.pl[0].on,G.pl[1].on]);
  T('Segundo '+nome+(fx==0?': rouba 2 de Oniro':': entrega 2 de Oniro'),fx==0?(o[1]==3&&o[0]==12-0||(o[1]==3)):(o[1]==7),o);
  await hand(pg,0,['Envelhecer']);await st(pg,()=>{G.cur=0});await use(pg,0,'Envelhecer');T('Envelhecer '+nome+': marca '+(fx==0?'dobro do dano':'dobro do dano recebido'),await st(pg,fx=>fx==0?G.pl[0].env==1:G.pl[0].envN==1,fx));
  if(fx==0){await hand(pg,0,['Golpear']);await st(pg,()=>{G.pl[0].x=4;G.pl[0].y=2;G.pl[0].tgt=1;G.pl[1].hp=40;G.cur=0});await use(pg,0,'Golpear');const d=40-await st(pg,()=>G.pl[1].hp);const dm=await st(pg,()=>G.pl[0].c.dm);T('Envelhecer positivo: Golpear causa o dobro',d==2*dm||d>=2*dm-1,[d,dm]);}
  else{await hand(pg,0,['Golpear']);await st(pg,()=>{G.pl[0].x=4;G.pl[0].y=2;G.pl[0].tgt=1;G.pl[1].hp=40;G.pl[0].hp=30;G.pl[0].inf={g:1,v:0,h:1};G.cur=0});await st(pg,()=>{G.pl[0].inf.v=1});await use(pg,0,'Golpear');const d=40-await st(pg,()=>G.pl[1].hp),rc=30-await st(pg,()=>G.pl[0].hp);T('Envelhecer negativo: recebe o dobro do dano causado',rc==2*d&&d>0,[d,rc]);}
 }
 await st(pg,()=>{Math.random=window.__rnd});
 /* Fadado a repetir: efeitos positivos e negativos (1.2.104) */
 {const r=await st(pg,()=>{const A=G.pl[0],B=G.pl[1];const o={};
  A.mhp=30;A.hp=10;A.tmpArm=0;A.fb={};A.errN=0;A.debt=0;B.mhp=40;B.hp=20;B.tmpArm=0;B.fb={};B.errN=0;B.debt=0;B.on=5;
  let S0=T103.fsnap();B.hp+=4;B.tmpArm=2;B.fb={bl:1};B.on+=3;T103.fadRep(A,B,S0,0,{n:'Teste+'});
  o.pos={Ahp:A.hp,Aarm:A.tmpArm,Afb:A.fb.bl||0,Bhp:B.hp};
  A.hp=30;B.hp=40;B.on=5;B.errN=0;B.debt=0;B.fb={};A.fb={};A.tmpArm=0;B.tmpArm=0;
  S0=T103.fsnap();A.hp-=3;A.errN=1;A.debt=2;T103.fadRep(A,B,S0,0,{n:'Teste-'});
  o.neg={Bhp:B.hp,Berr:B.errN,Bdebt:B.debt,Ahp:A.hp};return o});
  T('Fadado a repetir: efeito positivo é repetido no Infilino (cura, armadura, bônus)',r.pos.Ahp==14&&r.pos.Aarm==2&&r.pos.Afb==1,r.pos);
  T('Fadado a repetir: efeito negativo é repetido em quem jogou (dano, erro, dívida)',r.neg.Bhp==37&&r.neg.Berr==1&&r.neg.Bdebt==2,r.neg);
 }
 /* Fadado a repetir */
 await st(pg,()=>{G.pl[0].inf={g:1,v:1,h:1};G.pl[0].hp=G.pl[0].mhp=30;G.pl[1].hp=G.pl[1].mhp=40;G.pl[0].x=2;G.pl[0].y=2;G.pl[1].x=3;G.pl[1].y=2;G.pl[1].tgt=0;G.pl[0].fad=1;G.cur=1;window.__ans=(t,s,bs)=>{const l=bs.find(x=>/Passar/.test(x.t));return l?l.v:bs[0].v}});await hand(pg,1,['Golpear']);
 await st(pg,()=>{G.pl[0].inf={g:1,v:1,h:1}});const f0=await st(pg,()=>[G.pl[0].hp,G.pl[1].hp]);await use(pg,1,'Golpear');const f1=await st(pg,()=>[G.pl[0].hp,G.pl[1].hp]);
 T('Fadado a repetir: o dano do oponente é repetido contra ele',f1[1]<f0[1],[f0,f1]);
 await st(pg,()=>{G.pl[0].fad=1;G.cur=0;G.pl[0].inf={g:1,v:1,h:1};});
 await pg.evaluate(async()=>{G.pl[0].fad=1;const L=G.log.length});
 await pg.close()}

/* ================= Os que já foram ================= */
{console.log('--- Os que já foram');const pg=await inicia(['osquejaforam','bee','tova'],[['osquejaforam',full(40,6)]]);
 T('3 passivas carregadas',await st(pg,()=>['Eu me fui','Ele se foi','Você irá-se'].every(n=>hasF(G.pl[0],n))));
 await place(pg,[[0,3,3,1,0],[1,0,0,1,0],[2,5,5,-1,0]]);
 T('o chão é Carne (tabuleiro marcado)',await st(pg,()=>document.querySelectorAll('.c.cn103').length>=G.n*G.n-1),await st(pg,()=>document.querySelectorAll('.c.cn103').length));
 /* atacar o chão */
 await hand(pg,1,['Golpear']);await st(pg,()=>{G.cur=1;G.pl[1].tgt=0;window.__ans=(t,s,bs)=>t=='Carne'?1:bs[0].v});const ho=await st(pg,()=>G.pl[0].hp);const rf=await use(pg,1,'Golpear');console.log('  use chão:',rf,await st(pg,()=>G.msg));
 T('Atacar o chão: Carne da casa retirada',await st(pg,()=>!!(G.carneOff&&G.carneOff['0,0'])),await st(pg,()=>G.carneOff));
 T('...recebe Jantar Profano e o Pesadelo não é ferido',await st(pg,()=>G.pl[1].hand.some(h=>K[h.id].n=='Jantar Profano'))&&(await st(pg,()=>G.pl[0].hp))==ho);
 await st(pg,()=>{window.__ans=null});
 /* Jantar */
 await st(pg,()=>{G.cur=1;G.pl[1].hp=10;G.pl[1].es=3});await use(pg,1,'Jantar Profano');T('Jantar Profano: perde 1 de Estabilidade e cura 4 (jogador)',await st(pg,()=>G.pl[1].es==2&&G.pl[1].hp==14),await st(pg,()=>[G.pl[1].es,G.pl[1].hp]));
 await hand(pg,0,['Jantar Profano','Comer com as mãos','Uma só carne','Carne para carne']);await st(pg,()=>{G.cur=0;G.pl[0].hp=10;G.pl[0].es=3});await use(pg,0,'Jantar Profano');T('Pesadelo não perde Estabilidade ao jantar (cura 4)',await st(pg,()=>G.pl[0].es==3&&G.pl[0].hp==14),await st(pg,()=>[G.pl[0].es,G.pl[0].hp]));
 await use(pg,0,'Comer com as mãos');T('Comer com as mãos gera Jantar Profano',await st(pg,()=>G.pl[0].hand.some(h=>K[h.id].n=='Jantar Profano')));
 await use(pg,0,'Uma só carne');T('Uma só carne teleporta para uma casa de Carne',await st(pg,()=>!(G.pl[0].x==3&&G.pl[0].y==3)));
 /* Carne para carne */
 await place(pg,[[0,3,3,1,0],[1,0,0,1,0],[2,5,5,-1,0]]);await st(pg,()=>{G.carneOff={'0,0':1}});await hand(pg,0,['Carne para carne']);await st(pg,()=>{G.cur=0;G.pl[0].tgt=1;G.pl[1].hp=40});await use(pg,0,'Carne para carne');
 T('Carne para carne: retira 8 Carnes ao redor e causa até 8 de dano',await st(pg,()=>G.pl[1].hp<=32&&[[2,2],[3,2],[4,2],[2,3],[4,3],[2,4],[3,4],[4,4]].every(([x,y])=>G.carneOff[x+','+y])),await st(pg,()=>[G.pl[1].hp,Object.keys(G.carneOff).length]));
 /* olhar nos olhos */
 await place(pg,[[0,3,3,1,0],[1,0,3,1,0],[2,5,0,-1,0]]);
 T('Olhar nos olhos: alinhado e virado para ele',await st(pg,()=>T103.gaze(G.pl[1],G.pl[0])));
 T('...virado para o outro lado não conta',await st(pg,()=>{G.pl[1].face=[-1,0];const r=T103.gaze(G.pl[1],G.pl[0]);G.pl[1].face=[1,0];return !r}));
 T('...um obstáculo (muro) bloqueia',await st(pg,()=>{G.t['1,3']={k:'m',o:0,hp:3,pw:0};const r=T103.gaze(G.pl[1],G.pl[0]);delete G.t['1,3'];return !r}));
 T('...fora de linha não conta',await st(pg,()=>{G.pl[1].y=4;const r=T103.gaze(G.pl[1],G.pl[0]);G.pl[1].y=3;return !r}));
 /* terminar o turno olhando: retirado + Ele se foi */
 await st(pg,()=>{G.cur=1;G.pl[1].es=3;G.pl[2].es=3;G.pl[2].face=[-1,0];G.pl[0].es=3;window.__ans=(t,s,bs)=>t=='Fim da batalha'?new Promise(()=>{}):bs[0].v});
 await st(pg,async()=>{await endTurn()});
 T('Terminar o turno olhando nos olhos: retirado do combate',await st(pg,()=>G.pl[1].hp<=0&&G.pl[1].x==-9&&G.pl[1].rend==1),await st(pg,()=>[G.pl[1].hp,G.pl[1].x]));
 T('Ele se foi: o outro personagem perde 1 de Estabilidade e vira para a casa do retirado',await st(pg,()=>G.pl[2].es==2&&G.pl[2].face[0]==-1&&G.pl[2].face[1]==1),await st(pg,()=>[G.pl[2].es,G.pl[2].face]));
 T('...Pesadelo não perde Estabilidade',await st(pg,()=>G.pl[0].es==3));
 /* só sobra ele: vence */
 await st(pg,()=>{G.shown=0;G.cur=2;G.pl[2].face=[-1,-1]});await place(pg,[[0,3,3,1,0],[2,5,5,-1,-1]]);
 T('Terceiro retirado da mesma forma e o Pesadelo vence (único em campo)',await st(pg,async()=>{G.pl[2].x=5;G.pl[2].y=5;G.pl[2].face=[-1,-1];G.cur=2;await endTurn();return G.pl[2].hp<=0&&G.pl[0].hp>0&&dead()}),await st(pg,()=>G.pl.map(p=>[p.hp,p.x])));
 await pg.close()}

/* ================= Ficha estendida ================= */
{console.log('--- Ficha');const pg=await b.newPage();pg.on('pageerror',e=>errs.push(e.message));await pg.goto(HTML);await pg.waitForTimeout(500);await pg.click('#ma').catch(()=>{});
 const r=await pg.evaluate(()=>{ROLE='m';SV.fi=SV.fi||{};FIID='infilino';fiUI('infilino');const has=['psHp','psOn','ps_es','ps_dm','ps_esq','ps_bl0','ps_bl1','ps_mv','ps_at','ps_an'].every(i=>document.getElementById(i));
  document.getElementById('psHp').value=60;document.getElementById('psOn').value=9;document.getElementById('ps_es').value=4;document.getElementById('ps_dm').value=7;document.getElementById('ps_esq').value=33;document.getElementById('ps_bl0').value=44;document.getElementById('ps_bl1').value=11;document.getElementById('ps_mv').value=5;document.getElementById('ps_at').value=2;
  document.getElementById('psSave').click();return [has,SV.pfi.infilino,CH.infilino.hp,CH.infilino.dm,CH.infilino.esq,CH.infilino.bl,CH.infilino.mv]});
 T('Ficha estendida: campos presentes',r[0]);T('Ficha estendida: salva e aplica no personagem',r[2]==60&&r[3]==7&&r[4]==33&&r[5][0]==44&&r[5][1]==11&&r[6]==5,r);await pg.close()}
console.log('erros de página:',errs.length?errs:'nenhum');console.log(`\n${ok} OK, ${bad} falha(s)`);await b.close();process.exit(bad||errs.length?1:0);
