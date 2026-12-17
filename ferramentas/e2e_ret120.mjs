import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_120_exp_campanha_textual.html';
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
const hand=(pg,i,names)=>pg.evaluate(([i,names])=>{G.pl[i].hand=names.map(n=>({id:(window.T120&&T120.ID[n])||(window.T119&&T119.ID[n])||(window.T118&&T118.ID[n])||(window.T109&&T109.ID[n])||(window.T108&&T108.ID[n])||T103.ID[n]||Object.keys(K).find(k=>K[k].n==n&&!/^r_/.test(k))}));G.pl[i].on=20;G.pl[i].used=[];G.pl.forEach(q=>{delete q.uniq;q.errN=0});G.msg=''},[i,names]);
const use=(pg,i,name)=>pg.evaluate(async([i,name])=>{const p=G.pl[i];G.cur=i;const idx=p.hand.findIndex(h=>K[h.id].n==name);if(idx<0)return 'sem carta '+name;const r=await Promise.race([useCard(p,idx,null),new Promise(r=>setTimeout(()=>r('TIMEOUT '+name),2500))]);return String(r)},[i,name]);
const st=(pg,f,a)=>pg.evaluate(f,a);

{console.log('--- Retirantes');const pg=await inicia(['retirantes','bee','dyuran'],[['retirantes',full(30,6)]]);
 T('Retirantes registrados como Pesadelo Sombrio com três fardos',await st(pg,()=>NPC.includes('retirantes')&&PL.retirantes[2]=='Sombrio'&&fardosOf('retirantes').length==3&&!!window.__DEF103.retirantes));
 T('baralho padrão de 28',await st(pg,()=>{delete SV.deck.retirantes;fiApply('retirantes');return Object.values(SV.deck.retirantes).reduce((a,b)=>a+b,0)})==28);
 await st(pg,()=>{G.pl.forEach((q,i)=>{q.bot=0;q.hp=q.mhp=40;if(i)q.hand=[]});const p=G.pl[0];p.hp=p.mhp=30;p.fardos=fardosOf('retirantes');p.x=1;p.y=1;G.pl[1].x=5;G.pl[1].y=1;G.pl[2].x=8;G.pl[2].y=8;G.pl[1].tm=2;G.pl[2].tm=2;p.tm=1;G.cur=0;render()});
 T('botão Horda aparece no turno',await st(pg,()=>!!document.querySelector('[data-hord="0"]')));
 await st(pg,()=>document.querySelector('[data-hord="0"]').click());
 T('Horda: solta um Retirante com 20% (6) e fica com 24/24',await st(pg,()=>G.pl.length==4&&G.pl[3].hp==6&&G.pl[0].hp==24&&G.pl[0].mhp==24&&G.pl[3].gp==G.pl[0].gp&&!G.ord.includes(3)),await st(pg,()=>G.pl.map(q=>[q.hp,q.mhp])));
 await st(pg,()=>{T120.horda(G.pl[0])});
 T('20% vai diminuindo (24 → solta 5)',await st(pg,()=>G.pl[4].hp==5&&G.pl[0].hp==19));
 T('com 1 de Vida máxima não divide mais',await st(pg,()=>{const q=G.pl[3];const h=q.hp,m=q.mhp;q.hp=1;q.mhp=1;const r=T120.horda(q);q.hp=h;q.mhp=m;return r===null}));
 // Mancar
 await st(pg,()=>{const P=G.pl;P[0].x=1;P[0].y=1;P[3].x=1;P[3].y=3;P[4].x=0;P[4].y=5;P[1].x=6;P[1].y=1;G.cur=0;P[0].hand=[{id:T120.ID['Mancar']}];P[0].on=10});
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Mancar: os três avançam 1 casa',await st(pg,()=>{const P=G.pl;return P[0].x==2&&P[3].x==2&&P[4].x==1}),await st(pg,()=>G.pl.map(q=>[q.x,q.y])));
 // Morder
 await st(pg,()=>{const P=G.pl;P[0].x=5;P[0].y=1;P[1].x=6;P[1].y=1;P[0].hp=10;P[0].tgt=1;P[0].hand=[{id:T120.ID['Morder']}];P[0].on=10});
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Morder: 1 de dano e cura 1',await st(pg,()=>G.pl[1].hp==39&&G.pl[0].hp==11),await st(pg,()=>[G.pl[1].hp,G.pl[0].hp]));
 // Comportamento de grupo
 await st(pg,()=>{const P=G.pl;P[3].x=5;P[3].y=3;P[4].x=7;P[4].y=4;P[0].hand=[{id:T120.ID['Morder']},{id:T120.ID['Comportamento de grupo']}];P[0].on=10;P[1].hp=40;window.__ans=(t,x,bs)=>/Comportamento/.test(t)?1:(bs.find(y=>/Passar/.test(y.t))||bs[0]).v});
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Comportamento de grupo: os outros dois saltam e golpeiam (1 + 2 + 2)',await st(pg,()=>G.pl[1].hp==35&&cheb(G.pl[3],G.pl[1])<=1&&cheb(G.pl[4],G.pl[1])<=1&&G.pl[0].used.includes(T120.ID['Comportamento de grupo'])),await st(pg,()=>[G.pl[1].hp,G.pl.map(q=>[q.x,q.y])]));
 T('a carta não pode ser jogada à mão',await st(pg,()=>!!K[T120.ID['Comportamento de grupo']].pre(G.pl[0])&&!K[T120.ID['Comportamento de grupo']].re));
 // Mortos Andantes
 await st(pg,()=>{window.__ans=null;const P=G.pl;P[1].hand=[{id:'golpear'},{id:'golpear'}];P[1].on=10;P[1].tgt=0;P[2].x=6;P[2].y=2;P[1].mortos=0;P[0].hp=10;P[3].x=0;P[3].y=8;P[4].x=1;P[4].y=8});
 await pg.evaluate(async()=>{G.cur=1;await useCard(G.pl[1],0,null)});
 T('acertar um Retirante: Mortos Andantes marca o atacante',await st(pg,()=>G.pl[1].mortos==1&&G.pl[0].hp<10),await st(pg,()=>[G.pl[1].mortos,G.pl[0].hp]));
 await pg.evaluate(async()=>{delete G.pl[1].uniq;await useCard(G.pl[1],0,null)});
 T('a próxima carta vai no aliado (Dyuran)',await st(pg,()=>G.pl[2].hp<40&&!G.pl[1].mortos),await st(pg,()=>[G.pl[2].hp,G.pl[1].mortos,G.pl[1].tgt]));
 // Fim da estrada
 await st(pg,()=>{const P=G.pl;P[3].hp=1;P[3].mhp=6;P[4].hp=7;P[4].x=9;P[4].y=9;P[3].x=5;P[3].y=2;P[1].x=6;P[1].y=2;P[1].hp=40;P[2].x=6;P[2].y=3;P[2].hp=40;P[0].x=4;P[0].y=2;P[0].hp=9;P[1].mortos=0});
 await st(pg,()=>{hurt(G.pl[1],G.pl[3],3);chk()});
 T('Fim da estrada: explode com a Vida do Retirante mais próximo (9) nas casas vizinhas, inclusive em outro Retirante',await st(pg,()=>G.pl[1].hp==31&&G.pl[2].hp==31&&G.pl[0].hp==0),await st(pg,()=>G.pl.map(q=>q.hp)));
 T('reação em cadeia: o Retirante atingido também explode',await st(pg,()=>!!G.pl[0].fimE));
 T('o grupo continua com o corpo que sobrou',await st(pg,()=>G.ord.includes(4)&&!dead()),await st(pg,()=>G.ord));
 // Canibalismo
 const pg2=await inicia(['retirantes','bee'],[['retirantes',full(30,6)]]);
 await st(pg2,()=>{G.pl.forEach(q=>q.bot=0);const p=G.pl[0];p.fardos=fardosOf('retirantes');p.hp=p.mhp=30;p.x=1;p.y=1;G.pl[1].x=8;G.pl[1].y=8;G.pl[1].hp=G.pl[1].mhp=40;G.cur=0;T120.horda(p);p.hp=10;G.pl[2].hp=6;p.hand=[{id:T120.ID['Canibalismo']}];p.on=10});
 await pg2.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Canibalismo: cura o dobro da Vida do aliado (12), ele é nocauteado e a explosão não atinge quem comeu',await st(pg2,()=>G.pl[0].hp==22&&G.pl[2].hp<=0&&!!G.pl[2].fimE),await st(pg2,()=>G.pl.map(q=>q.hp)));
 // máquina
 const pg3=await inicia(['retirantes','bee'],[['retirantes',full(30,6)]]);
 await st(pg3,()=>{G.pl.forEach(q=>q.bot=1);const p=G.pl[0];p.fardos=fardosOf('retirantes');p.hp=p.mhp=30;p.x=1;p.y=1;G.pl[1].x=5;G.pl[1].y=1;G.cur=0;p.hand=[{id:T120.ID['Mancar']},{id:T120.ID['Morder']},{id:'golpear'},{id:'mover'}];p.on=10;render();setTimeout(()=>botPlay(p),10)});
 await pg3.waitForTimeout(16000);
 T('máquina divide a horda e joga sem travar',await st(pg3,()=>G.pl.filter(q=>q.id=='retirantes').length>=3),await st(pg3,()=>G.pl.map(q=>[q.id,q.hp,q.x,q.y])));
}
T('sem erros de página',errs.length==0,errs.slice(0,5));
console.log(`\n${ok} OK, ${bad} FALHA`);await b.close();process.exit(bad?1:0);
