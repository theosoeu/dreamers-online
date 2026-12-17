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
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:(window.T108&&T108.ID[n])||T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);


const J=(pg)=>pg;
{console.log('--- Jimmy');const pg=await inicia(['jimmy','bee','dyuran']);
 T('Jimmy carregou',await st(pg,()=>G.pl[0].id=='jimmy'&&G.pl[0].c.nm=='Jimmy Jones'));
 T('Jimmy está no menu em ordem alfabética (entre Haoua e Kaz)',await st(pg,()=>{const k=Object.keys(PL);return k.indexOf('jimmy')>k.indexOf('haoua')&&k.indexOf('jimmy')<k.indexOf('kaz')}));
 T('Jimmy é NPC, Sombrio, fora da lista de jogáveis da campanha',await st(pg,()=>NPC.includes('jimmy')&&PL.jimmy[2]=='Sombrio'&&K[T108.ID['Sede']].el=='Sombrio'));
 T('baralho padrão de 30 cartas',await st(pg,()=>Object.values(SV.deck.jimmy||{}).reduce((a,b)=>a+b,0))==30,await st(pg,()=>SV.deck.jimmy));
 T('fardos e devaneio registrados',await st(pg,()=>FN.jimmy=='Azazel'&&DB.filter(c=>c.pack=='Jimmy'&&c.ty=='fardo').map(c=>c.c).join()==',12,16,24'&&DB.some(c=>c.pack=='Jimmy'&&c.ty=='devaneio')));
 await st(pg,()=>{G.pl[0].fardos=fardosOf('jimmy').filter(f=>f.n=='Jimmy, o Diabo')});
 // Golpear vira marca
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,5,5,-1,0]]);await st(pg,()=>{G.pl[0].tgt=1});await hand(pg,0,['Golpear']);
 let h0=await st(pg,()=>G.pl[1].hp);await use(pg,0,'Golpear');
 T('Golpear do Jimmy não causa dano e aplica 1 marca',await st(pg,()=>G.pl[1].sbb)==1&&await st(pg,()=>G.pl[1].hp)==h0,await st(pg,()=>[G.pl[1].hp,G.pl[1].sbb]));
 await st(pg,()=>{G.pl[1].sbb=0});h0=await st(pg,()=>G.pl[1].hp);await st(pg,()=>hurt(G.pl[0],G.pl[1],2));
 T('qualquer dano do Jimmy fora de ataque também vira 1 marca',await st(pg,()=>G.pl[1].sbb)==1&&await st(pg,()=>G.pl[1].hp)==h0);await st(pg,()=>{G.pl[1].sbb=1});
 // Sentenciar alcance 2
 await place(pg,[[0,1,1,1,0],[1,3,1,-1,0],[2,5,5,-1,0]]);await hand(pg,0,['Sentenciar']);await st(pg,()=>{window.__tile=l=>l.find(k=>k=='3,1')||l[0]});
 let r=await use(pg,0,'Sentenciar');T('Sentenciar a 2 casas aplica marca',r=='true'&&await st(pg,()=>G.pl[1].sbb)==2,[r,await st(pg,()=>G.pl[1].sbb)]);
 await place(pg,[[0,0,0,1,0],[1,4,4,-1,0],[2,5,5,-1,0]]);await hand(pg,0,['Sentenciar']);r=await use(pg,0,'Sentenciar');T('Sentenciar sem alvo a 2 e sem Orgulho não joga',r!='true',r);
 // Superioridade
 await st(pg,()=>{G.pl[0].fardos=fardosOf0('jimmy').concat(DB.filter(c=>c.pack=='Jimmy'&&c.ty=='fardo'&&c.n!='Jimmy, o Diabo'))});
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,5,5,-1,0]]);await st(pg,()=>{G.pl[0].tgt=1;G.pl[1].sbb=0;G.sbb={}});await hand(pg,0,['Golpear']);await use(pg,0,'Golpear');
 T('Superioridade: ataque aplica 3 marcas',await st(pg,()=>G.pl[1].sbb)==3);
 // Orgulho: Sentenciar numa casa + marca ao fim do movimento
 await place(pg,[[0,0,0,1,0],[1,5,5,-1,0],[2,5,4,-1,0]]);await st(pg,()=>{G.pl[1].sbb=0;G.sbb={};window.__tile=l=>l.includes('2,2')?'2,2':l[0]});await hand(pg,0,['Sentenciar']);r=await use(pg,0,'Sentenciar');
 T('Orgulho: Sentenciar marca uma casa',r=='true'&&await st(pg,()=>G.sbb['2,2'])==1,[r,await st(pg,()=>G.sbb)]);
 // Sede atravessa
 await place(pg,[[0,0,2,1,0],[1,1,2,-1,0],[2,2,2,-1,0]]);await st(pg,()=>{G.sbb={};G.pl.forEach(q=>q.sbb=0);window.__tile=l=>l.includes('4,2')?'4,2':l[0]});await hand(pg,0,['Sede']);r=await use(pg,0,'Sede');
 T('Sede avança 4 e marca os dois atravessados',r=='true'&&await st(pg,()=>G.pl[0].x==4&&G.pl[1].sbb==1&&G.pl[2].sbb==1),[r,await st(pg,()=>[G.pl[0].x,G.pl[1].sbb,G.pl[2].sbb])]);
 T('Orgulho: a casa final do movimento recebe marca',await st(pg,()=>G.sbb['4,2'])==1,await st(pg,()=>G.sbb));
 // Explosão
 await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,0,-1,0]]);await st(pg,()=>{G.sbb={'3,0':1};G.pl.forEach(q=>q.sbb=0);G.pl[1].sbb=1;G.pl.forEach(q=>q.hp=q.mhp=40)});
 await st(pg,()=>T108.explodir(G.pl[0],'teste'));
 T('Explosão: 2 marcas = 4 de dano em cruz (Bee na marca e Dyuran na cruz da casa 3,0 a 2 casas) e Jimmy imune',await st(pg,()=>[G.pl[0].hp,G.pl[1].hp,G.pl[2].hp].join())=='40,36,36',await st(pg,()=>[G.pl[0].hp,G.pl[1].hp,G.pl[2].hp]));
 await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,5,-1,0]]);await st(pg,()=>{G.sbb={};G.pl.forEach(q=>{q.sbb=0;q.hp=q.mhp=40});G.pl[1].sbb=2;G.pl[1].cobre=3;G.pl[1].tmpArm=2});await st(pg,()=>T108.explodir(G.pl[0],'arm'));
 T('Explosão ignora armadura (4 de dano mesmo com 5 de armadura) e a armadura continua lá',await st(pg,()=>[G.pl[1].hp,G.pl[1].cobre,G.pl[1].tmpArm].join())=='36,3,2',await st(pg,()=>[G.pl[1].hp,G.pl[1].cobre,G.pl[1].tmpArm]));await st(pg,()=>{G.pl[1].cobre=0;G.pl[1].tmpArm=0});
 T('Explosão limpa as marcas',await st(pg,()=>T108.total())==0);
 await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,1,-1,0]]);await st(pg,()=>{G.sbb={'3,0':1};G.pl.forEach(q=>{q.sbb=0;q.hp=q.mhp=40})});await st(pg,()=>T108.explodir(G.pl[0],'t2'));
 T('Explosão: fora da cruz não sofre dano (alcance 2 com 1 marca)',await st(pg,()=>[G.pl[1].hp,G.pl[2].hp].join())=='40,40',await st(pg,()=>[G.pl[1].hp,G.pl[2].hp]));
 // botão
 await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,1,-1,0]]);await st(pg,()=>{G.pl[1].sbb=2;G.busy=0;G.pick=null;render()});
 T('botão Explodir Soberba aparece com as marcas',await st(pg,()=>!!document.querySelector('[data-jx]')&&/2 marcas · 4 de dano/.test(document.querySelector('[data-jx]').textContent)));
 await pg.click('[data-jx]');await pg.waitForTimeout(150);T('botão explode',await st(pg,()=>G.pl[1].hp)==36&&await st(pg,()=>T108.total())==0);
 // Sadismo
 await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,1,-1,0]]);await st(pg,()=>{G.sbb={'1,1':2};G.pl.forEach(q=>q.sbb=0);G.pl[1].sbb=1});await hand(pg,0,['Sadismo']);r=await use(pg,0,'Sadismo');
 T('Sadismo: 2 fontes geram 2 marcas novas (total 3 → 5)',r=='true'&&await st(pg,()=>T108.total())==5,[r,await st(pg,()=>[T108.total(),G.sbb])]);
 // Intocável corpo a corpo
 await place(pg,[[0,1,1,1,0],[1,2,1,-1,0],[2,5,5,-1,0]]);await st(pg,()=>{G.sbb={};G.pl.forEach(q=>{q.sbb=0;q.hp=40});G.pl[0].intoc=1;G.pl[1].tgt=0});await hand(pg,1,['Golpear']);await use(pg,1,'Golpear');
 T('Intocável corpo a corpo: passa direto e o atacante recebe marca',await st(pg,()=>G.pl[0].hp==40&&G.pl[1].sbb==1&&!G.pl[0].intoc),await st(pg,()=>[G.pl[0].hp,G.pl[1].sbb]));
 // Intocável projétil com alvo atrás
 await place(pg,[[0,2,1,1,0],[1,0,1,1,0],[2,3,1,-1,0]]);await st(pg,()=>{G.sbb={};G.pl.forEach(q=>{q.sbb=0;q.hp=40});G.pl[0].intoc=1;G.pl[1].tgt=0;const k=K[Object.keys(K).find(x=>K[x].n=='Investida')];});
 await st(pg,()=>{const p=G.pl[1];hit(p,{p,k:{n:'teste'},mult:1,m:1},3)});
 T('Intocável projétil: quem está atrás recebe o dano e uma marca; a casa atrás recebe marca',await st(pg,()=>G.pl[0].hp==40&&G.pl[2].hp<40&&G.pl[2].sbb==1&&G.sbb['3,1']==1),await st(pg,()=>[G.pl[0].hp,G.pl[2].hp,G.pl[2].sbb,G.sbb]));
 // Intocável projétil sem ninguém atrás
 await place(pg,[[0,2,1,1,0],[1,0,1,1,0],[2,5,5,-1,0]]);await st(pg,()=>{G.sbb={};G.pl.forEach(q=>{q.sbb=0;q.hp=40});G.pl[0].intoc=1;G.pl[1].tgt=0});
 await st(pg,()=>{const p=G.pl[1];hit(p,{p,k:{n:'teste'},mult:1,m:1},3)});
 T('Intocável projétil sem alvo atrás: passa direto e marca a casa',await st(pg,()=>G.pl[0].hp==40&&G.sbb['3,1']==1),await st(pg,()=>[G.pl[0].hp,G.sbb]));
 // Estrela D'Alva
 await place(pg,[[0,0,0,1,0],[1,3,3,-1,0],[2,5,1,-1,0]]);await st(pg,()=>{G.sbb={'1,1':2,'4,4':1};G.pl.forEach(q=>q.sbb=0);G.pl[1].sbb=2;window.__tile=l=>'5,5'});
 await st(pg,()=>DEVFX.jimmy(G.pl[0]));T("Estrela D'Alva reúne as 5 marcas numa casa",await st(pg,()=>JSON.stringify(G.sbb)=='{"5,5":5}'&&G.pl[1].sbb==0),await st(pg,()=>G.sbb));
 // Pendentes / fiscalização
 T('fiscalização: cartas do Jimmy programadas; só "O demônio" sem efeito',await st(pg,()=>{const d=fiscalData();return d.man.length==0&&JSON.stringify(d.sem)==JSON.stringify(['Jimmy: O demônio'])}),await st(pg,()=>fiscalData()));
}
console.log('erros de página:',errs.length?errs.slice(0,5):'nenhum');console.log(`\n${ok} OK, ${bad} falha(s)`);await b.close();
