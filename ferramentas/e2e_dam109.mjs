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
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:(window.T109&&T109.ID[n])||(window.T108&&T108.ID[n])||T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);



{console.log('--- Damião');const pg=await inicia(['damiao','bee','dyuran']);
 T('Damião carregou como NPC de Água (cartas de Água também)',await st(pg,()=>G.pl[0].id=='damiao'&&NPC.includes('damiao')&&PL.damiao[2]=='Água'&&FN.damiao=='Tezcatlipoca'&&K[T109.ID['Especular']].el=='Água'));
 T('baralho padrão de 30',await st(pg,()=>Object.values(SV.deck.damiao||{}).reduce((a,b)=>a+b,0))==30);
 T('três devaneios e quatro fardos',await st(pg,()=>DB.filter(c=>c.pack=='Damião'&&c.ty=='devaneio').length==3&&DB.filter(c=>c.pack=='Damião'&&c.ty=='fardo').length==4));
 const reset=()=>st(pg,()=>{G.ref={};G.dif=null;G.tun=null;G.estP=[];G.chuva=null;G.pl.forEach((q,i)=>{q.hp=q.mhp=40;q.cobre=0;q.tmpArm=0;if(i)q.hand=[]});window.__ans=null});
 // ataque por espelho (Especular)
 await place(pg,[[0,0,0,1,0],[1,3,4,-1,0],[2,5,5,-1,0]]);await reset();await st(pg,()=>{T109.addRef(3,0,[0,1],'teste');G.ref['3,0'].nd=0;G.pl[0].fardos=fardosOf('damiao').filter(f=>f.n=='Refletir')});
 await hand(pg,0,['Especular']);await st(pg,()=>{window.__ans=(t,s,bs)=>{const m=bs.find(x=>/Mirar um espelho|Espelho no campo/.test(x.t));return m?m.v:bs[0].v};window.__tile=l=>l.includes('3,0')?'3,0':l[0]});
 let r=await use(pg,0,'Especular');T('Especular por espelho: rebate para baixo e acerta a Bee (1 de dano)',r=='true'&&await st(pg,()=>G.pl[1].hp)==39,[r,await st(pg,()=>G.pl.map(q=>q.hp))]);
 // linha de tiro desviada por espelho
 await place(pg,[[0,0,2,1,0],[1,4,2,-1,0],[2,2,5,-1,0]]);await reset();await st(pg,()=>{T109.addRef(2,2,[0,1]);G.ref['2,2'].nd=0;window.__ans=(t,s,bs)=>{const m=bs.find(x=>/linha reta/.test(x.t));return m?m.v:bs[0].v};window.__tile=l=>l.includes('4,2')?'4,2':l[0]});
 await hand(pg,0,['Especular']);r=await use(pg,0,'Especular');
 T('linha de tiro: o espelho no caminho desvia o golpe para o Dyuran',await st(pg,()=>[G.pl[1].hp,G.pl[2].hp].join())=='40,38'||await st(pg,()=>[G.pl[1].hp,G.pl[2].hp].join())=='40,39',await st(pg,()=>G.pl.map(q=>q.hp)));
 // espelhos repetem o golpe comum
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,5,5,-1,0]]);await reset();await st(pg,()=>{T109.addRef(5,0,[0,1]);G.ref['5,0'].nd=0;G.pl[0].tgt=1;window.__ans=(t,s,bs)=>bs[0].v});await hand(pg,0,['Golpear']);await use(pg,0,'Golpear');
 T('Golpear comum + espelho que mira o Dyuran repete o golpe',await st(pg,()=>G.pl[1].hp<40&&G.pl[2].hp<40),await st(pg,()=>G.pl.map(q=>q.hp)));
 // olhos repetem o golpe
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,2,4,0,-1]]);await reset();await st(pg,()=>{G.pl[0].fardos=fardosOf('damiao').filter(f=>/Refletir|Seus olhos/.test(f.n));G.pl[0].tgt=1;window.__ans=(t,s,bs)=>bs[0].v});await hand(pg,0,['Golpear']);await use(pg,0,'Golpear');
 T('olhos repetem: o Dyuran olha para a Bee e o golpe se repete nela',await st(pg,()=>G.pl[1].hp)<=36&&await st(pg,()=>G.pl[2].hp)==40,await st(pg,()=>G.pl.map(q=>q.hp)));
 // casas do fardo Espelho repetem o golpe
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,5,5,-1,0]]);await reset();await st(pg,()=>{G.pl[0].fardos=fardosOf('damiao').filter(f=>/Refletir|Espelho/.test(f.n));G.pl[0].tgt=1;window.__ans=(t,s,bs)=>bs[0].v});await hand(pg,0,['Golpear']);await use(pg,0,'Golpear');
 T('casas do fardo Espelho repetem o golpe (muito dano)',await st(pg,()=>G.pl[1].hp)<30&&await st(pg,()=>G.pl[2].hp)<40,await st(pg,()=>G.pl.map(q=>q.hp)));
 // sem limite de Reflexos
 await reset();await st(pg,()=>{for(let i=0;i<6;i++)for(let j=0;j<3;j++)T109.addRef(i,j,[1,0])});T('sem limite de Reflexos (18 em campo)',await st(pg,()=>Object.keys(G.ref).length)==18);
 // máquina oponente quebra Reflexo ao lado
 await reset();await place(pg,[[0,5,5,1,0],[1,1,1,1,0],[2,5,0,-1,0]]);await st(pg,()=>{T109.addRef(2,1,[1,0]);G.ref['2,1'].nd=0;G.pl[1].bot=1;G.pl[1].hand=[{id:'golpear'}];G.cur=1;G.busy=0;G.pick=null});
 await st(pg,async()=>{await Promise.race([endTurn(),new Promise(r=>setTimeout(r,1500))])});T('máquina oponente quebra o Reflexo ao lado antes de encerrar',await st(pg,()=>!G.ref['2,1']),await st(pg,()=>G.ref));
 await st(pg,()=>{G.pl[1].bot=0});
 // dica para o jogador humano
 await reset();await place(pg,[[0,5,5,1,0],[1,1,1,1,0],[2,5,0,-1,0]]);await st(pg,()=>{T109.addRef(2,1,[1,0]);G.ref['2,1'].nd=0;G.cur=1;G.busy=0;G.pick=null;G.hide=0;render()});
 T('jogador ao lado de um Reflexo vê a dica de como quebrar',await st(pg,()=>/Quebrar um Reflexo/.test(document.querySelector('#app .ac').innerText)));
 // Meu medo maior
 await reset();await st(pg,()=>{G.pl[0].fardos=fardosOf('damiao');G.ref={};G.cur=0});await place(pg,[[0,2,2,1,0],[1,0,0,1,0],[2,5,5,-1,0]]);await st(pg,()=>hurt(G.pl[1],G.pl[0],2));
 T('Meu medo maior: sofrer dano cria um Reflexo adjacente',await st(pg,()=>Object.keys(G.ref).length==1&&Object.keys(G.ref).every(k=>{const [x,y]=k.split(',').map(Number);return Math.max(Math.abs(x-2),Math.abs(y-2))==1})),await st(pg,()=>G.ref));
 // Água gera Reflexos
 await reset();await place(pg,[[0,5,5,1,0],[1,1,1,1,0],[2,2,1,-1,0]]);
 const agua=await st(pg,()=>{const k=Object.keys(K).find(x=>K[x].el=='Água'&&K[x].atk&&!K[x].pick);return k?K[k].n:null});
 if(agua){await hand(pg,1,[agua]);await st(pg,()=>{G.pl[1].tgt=2;window.__ans=(t,s,bs)=>bs[0].v});await use(pg,1,agua);T('carta de Água ('+agua+') gera Reflexo na casa afetada',await st(pg,()=>!!G.ref['2,1']),await st(pg,()=>G.ref))}else console.log('(sem carta de Água de ataque para testar)');
 // oponente quebra Reflexo; Damião não
 await reset();await place(pg,[[0,5,5,1,0],[1,1,1,1,0],[2,5,0,-1,0]]);await st(pg,()=>{T109.addRef(2,1,[1,0]);G.ref['2,1'].nd=0;window.__ans=(t,s,bs)=>{const m=bs.find(x=>/Quebrar/.test(x.t));return m?m.v:bs[0].v};window.__tile=l=>l[0]});
 await hand(pg,1,['Golpear']);r=await use(pg,1,'Golpear');T('oponente quebra o Reflexo adjacente com um ataque',r=='true'&&await st(pg,()=>!G.ref['2,1']),[r,await st(pg,()=>G.ref)]);
 // Enantiomorfismo
 await reset();await place(pg,[[0,0,0,1,0],[1,5,5,-1,0],[2,5,0,-1,0]]);await st(pg,()=>{G.pl[0].fardos=fardosOf('damiao').filter(f=>f.n=='Refletir');T109.addRef(3,3,[1,0]);G.ref['3,3'].nd=0;window.__tile=l=>'3,3'});await hand(pg,0,['Enantiomorfismo']);r=await use(pg,0,'Enantiomorfismo');
 T('Enantiomorfismo: troca de lugar com o Reflexo (o Reflexo vai para a casa antiga)',await st(pg,()=>G.pl[0].x==3&&G.pl[0].y==3&&!!G.ref['0,0']),await st(pg,()=>[G.pl[0].x,G.pl[0].y,G.ref]));
 // Imagem Fantasma
 await reset();await place(pg,[[0,0,0,1,0],[1,5,5,-1,0],[2,5,0,-1,0]]);await st(pg,()=>{T109.addRef(2,2,[1,0]);G.ref['2,2'].nd=0;window.__ans=(t,s,bs)=>{const m=bs.find(x=>/Trocar de lugar/.test(x.t));return m?m.v:bs[0].v};window.__tile=l=>'2,2'});await hand(pg,0,['Imagem Fantasma']);r=await use(pg,0,'Imagem Fantasma');
 T('Imagem Fantasma: troca e deixa uma cópia na casa antiga',await st(pg,()=>G.pl[0].x==2&&G.pl.some(q=>q.copia&&q.x==0&&q.y==0&&q.hp==1)),await st(pg,()=>G.pl.map(q=>[q.c.nm,q.x,q.y,q.hp])));
 await st(pg,()=>{const c=G.pl.find(q=>q.copia);c.x=4;c.y=5;G.pl[1].tgt=c.i;});await hand(pg,1,['Golpear']);await st(pg,()=>{window.__ans=(t,s,bs)=>bs[0].v});await use(pg,1,'Golpear');
 T('a cópia se desfaz no primeiro ataque',await st(pg,()=>G.pl.find(q=>q.copia).hp)==0);
 T('a cópia não entra na ordem de turnos',await st(pg,()=>!G.ord.includes(G.pl.find(q=>q.copia).i)));
 // Reflexão Difusa nos olhos da Bee
 await reset();await place(pg,[[0,0,0,1,0],[1,2,2,-1,0],[2,5,0,-1,0]]);await st(pg,()=>{G.pl[0].fardos=fardosOf('damiao').filter(f=>/Refletir|Seus olhos/.test(f.n));window.__tile=l=>'2,2';window.__ans=(t,s,bs)=>{const m=bs.find(x=>/olhos/.test(x.t));return m?m.v:bs[0].v}});await hand(pg,0,['Reflexão Difusa']);await use(pg,0,'Reflexão Difusa');
 await st(pg,()=>hurt(G.pl[2],G.pl[1],3));T('Reflexão Difusa: dano na Bee também atinge dois alvos aleatórios',await st(pg,()=>G.pl[1].hp==37&&G.pl[0].hp+G.pl[2].hp<80)||await st(pg,()=>G.pl.filter(q=>q.hp<40).length>=2),await st(pg,()=>G.pl.map(q=>q.hp)));
 // Túnel Infinito v1
 await reset();await place(pg,[[0,0,0,1,0],[1,5,5,-1,0],[2,5,0,-1,0]]);await st(pg,()=>{G.pl[0].fardos=fardosOf('damiao');G.pl[0].hp=30;G.pl[0].on=4;window.__tile=l=>'3,3';G.busy=0;G.pick=null});await st(pg,()=>T109.armazenar(G.pl[0]));
 await st(pg,()=>{G.pl[0].hp=5;G.pl[0].on=0;G.pl[0].x=1;G.pl[0].y=1});await st(pg,()=>DEVFX.damiao(G.pl[0],{n:'Túnel Infinito',c:10}));
 T('Túnel Infinito: volta à versão armazenada (casa, Vida e Oniro)',await st(pg,()=>[G.pl[0].x,G.pl[0].y,G.pl[0].hp,G.pl[0].on].join())=='3,3,30,4',await st(pg,()=>[G.pl[0].x,G.pl[0].y,G.pl[0].hp,G.pl[0].on]));
 T('Túnel Infinito: o próximo custa a metade (5)',await st(pg,()=>T109.tunCusto())==5);
 // Caleidoscópio
 await reset();await place(pg,[[0,0,0,1,0],[1,3,1,-1,0],[2,3,5,-1,0]]);await st(pg,()=>{window.__ans=(t,s,bs)=>t=='Caleidoscópio'?3:bs[0].v});await st(pg,()=>DEVFX.damiao(G.pl[0],{n:'Caleidoscópio',c:10}));
 T('Caleidoscópio: 20 na coluna e 10 no Damião',await st(pg,()=>[G.pl[0].hp,G.pl[1].hp,G.pl[2].hp].join())=='30,20,20',await st(pg,()=>G.pl.map(q=>q.hp)));
 // Estrelas Negras
 await reset();await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,0,-1,0]]);await st(pg,()=>{G.estN=true;G.pl[0].cy=1;window.__ans=(t,s,bs)=>{const m=bs.find(x=>/Estrelas Negras/.test(x.t));return m?m.v:bs[0].v};window.__tile=l=>'3,3'});
 await st(pg,()=>T109.golpeEspelho(G.pl[0],{t:'estrela'},4,'teste'));T('Estrelas Negras: golpe agendado para 3 turnos',await st(pg,()=>G.estP.length==1&&G.estP[0].cy==4));
 await st(pg,()=>{G.pl[0].cy=3;G.cur=0});await st(pg,async()=>{await startTurn()});T('Estrelas Negras: no 3º turno o golpe cai na casa e atinge a Bee',await st(pg,()=>G.pl[1].hp)==36,await st(pg,()=>G.pl.map(q=>q.hp)));
 // chuva de Marechais
 await reset();await st(pg,()=>{G.estN=true});await st(pg,()=>DEVFX.damiao(G.pl[0],{n:'Túnel Infinito (Estrelas Negras)',c:10}));
 await st(pg,()=>{G.cur=1});await st(pg,async()=>{await startTurn()});T('chuva de Marechais: 10 em todos no início do turno (menos Damião)',await st(pg,()=>[G.pl[0].hp,G.pl[1].hp,G.pl[2].hp].join())=='40,30,30',await st(pg,()=>G.pl.map(q=>q.hp)));
 await reset();await st(pg,()=>{G.cur=0;G.pl[0].can=null;G.pl[0].es=30;G.busy=0;G.pick=null;G.hide=0;SV.dev=SV.dev||{};SV.dev.damiao=['Túnel Infinito','Túnel Infinito (Estrelas Negras)','Caleidoscópio'];window.__ans=(t,s,bs)=>{if(t=='Devaneio de Damião')return bs.find(x=>/Caleidoscópio/.test(x.t)).v;const m=bs.find(x=>/Canalizar/.test(x.t));return m?m.v:bs[0].v};render()});
 const temDv=await st(pg,()=>!!document.querySelector('#dv'));if(temDv){await pg.click('#dv');await pg.waitForTimeout(400)}
 T('botão Devaneio pergunta qual e canaliza o escolhido',temDv&&await st(pg,()=>G.pl[0].can&&G.pl[0].can.n)=='Caleidoscópio',[temDv,await st(pg,()=>G.pl[0].can)]);
 T('fiscalização: nada manual nem sem efeito do Damião',await st(pg,()=>{const d=fiscalData();return d.man.length==0&&!d.sem.some(x=>/Damião/.test(x))}),await st(pg,()=>fiscalData()));
}
console.log('erros de página:',errs.length?errs.slice(0,5):'nenhum');console.log(`\n${ok} OK, ${bad} falha(s)`);await b.close();
