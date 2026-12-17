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

{console.log('--- Fumaça');const pg=await inicia(['fumaca','bee','dyuran'],[['fumaca',full(24,6)]]);
 T('Fumaça registrada como Pesadelo de Fogo com quatro fardos',await st(pg,()=>NPC.includes('fumaca')&&PL.fumaca[2]=='Fogo'&&fardosOf('fumaca').length==4&&!!window.__DEF103.fumaca));
 T('baralho padrão de 28',await st(pg,()=>{delete SV.deck.fumaca;fiApply('fumaca');return Object.values(SV.deck.fumaca).reduce((a,b)=>a+b,0)})==28);
 await st(pg,()=>{G.n=10;G.pl.forEach((q,i)=>{q.bot=0;q.hp=q.mhp=40;if(i)q.hand=[]});const p=G.pl[0];p.hp=p.mhp=24;p.fardos=fardosOf('fumaca');p.x=4;p.y=4;p.face=[1,0];T121.refaz(p);
  G.pl[1].x=8;G.pl[1].y=4;G.pl[2].x=8;G.pl[2].y=8;G.pl[1].tm=2;G.pl[2].tm=2;p.tm=1;G.cur=0;render()});
 T('a cobra ocupa quatro casas (cabeça + 3 atrás)',await st(pg,()=>{const p=G.pl[0];return p.segs.length==3&&T121.corpo(p).map(q=>q.x+','+q.y).join(' ')=='4,4 3,4 2,4 1,4'&&!G.ord.some(i=>G.pl[i].segOf!=null)}),await st(pg,()=>T121.corpo(G.pl[0]).map(q=>q.x+','+q.y)));
 T('as partes do corpo não têm painel próprio',await st(pg,()=>pan(G.pl[3])===''));
 await st(pg,()=>{moveTo(G.pl[0],key(6,4))});
 T('andar 2 casas: o corpo segue e deixa FUMO nas casas que saiu',await st(pg,()=>T121.corpo(G.pl[0]).map(q=>q.x+','+q.y).join(' ')=='6,4 5,4 4,4 3,4'&&G.fumo['1,4']&&G.fumo['2,4']&&!G.fumo['3,4']),await st(pg,()=>[T121.corpo(G.pl[0]).map(q=>q.x+','+q.y),G.fumo]));
 // golpe em parte do corpo
 await st(pg,()=>{const P=G.pl;P[1].x=3;P[1].y=5;P[1].tgt=G.pl[0].segs[2];P[1].hand=[{id:'golpear'}];P[1].on=10;P[1].c={...P[1].c,dm:5};G.cur=1;delete P[1].uniq});
 await pg.evaluate(async()=>{await useCard(G.pl[1],0,null)});
 T('golpe na cauda acerta a Fumaça com Armadura 2 (5 → 3)',await st(pg,()=>G.pl[0].hp==21&&G.pl[G.pl[0].segs[2]].hp==21),await st(pg,()=>[G.pl[0].hp,G.pl[0].segs]));
 T('A cobra oferece: FUMO na casa de quem bateu',await st(pg,()=>!!G.fumo['3,5']));
 // acende: carta de Fogo
 await st(pg,()=>{const P=G.pl;G.cur=0;P[2].x=1;P[2].y=4;P[2].hp=40;P[1].hp=40;K.fogoT={n:'Faísca de teste',c:0,el:'Fogo',kw:'',re:false,d:()=>'',go:async()=>{}};const fogo='fogoT';window.__fogo=fogo;P[0].hand=[{id:fogo}];P[0].on=20;window.__ans=(t,s,bs)=>(bs.find(x=>/Passar|Confirmar|Jogar normalmente/.test(x.t))||bs[0]).v});
 const fg=await st(pg,()=>window.__fogo&&K[window.__fogo].n);
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('carta de Fogo ('+fg+') detona o FUMO ligado ao corpo: 3 em quem está nas casas',await st(pg,()=>G.pl[1].hp==37&&G.pl[2].hp==37&&!G.fumo['1,4']&&!G.fumo['2,4']&&!G.fumo['3,5']&&G.pl[0].hp==21),await st(pg,()=>[G.pl.map(q=>q.hp),G.fumo,G.log.slice(0,6)]));
 // Baforada
 await st(pg,()=>{G.fumo={};const p=G.pl[0];p.face=[1,0];p.hand=[{id:T121.ID['Baforada']}];p.on=20;G.pl[1].x=0;G.pl[1].y=9;G.pl[2].x=1;G.pl[2].y=9});
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Baforada: FUMO em 3 casas à frente da cabeça',await st(pg,()=>['7,4','8,4','9,4'].every(k=>G.fumo[k])),await st(pg,()=>G.fumo));
 // Cinzeiro
 await st(pg,()=>{const P=G.pl,p=P[0];P[1].x=8;P[1].y=5;P[1].hp=40;P[2].x=0;P[2].y=0;P[2].hp=40;p.hp=15;p.hand=[{id:T121.ID['Cinzeiro']}];p.on=20;delete p.uniq});
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Cinzeiro: detona só o FUMO vizinho a inimigos (3 casas), 3 de dano, cura 3',await st(pg,()=>G.pl[1].hp==37&&G.pl[2].hp==40&&G.pl[0].hp==18&&!Object.keys(G.fumo).length),await st(pg,()=>[G.pl.map(q=>q.hp),G.fumo]));
 // Anel de fumaça
 await st(pg,()=>{G.fumo={};const p=G.pl[0];p.hand=[{id:T121.ID['Anel de fumaça']}];p.on=20;window.__tile=l=>l.includes('8,6')?'8,6':l[0];window.__ans=(t,s,bs)=>(bs.find(x=>/Jogar normalmente|Confirmar/.test(x.t))||bs[0]).v});
 await pg.evaluate(async()=>{await useCard(G.pl[0],0,null)});
 T('Anel de fumaça: a casa e as 8 em volta recebem FUMO',await st(pg,()=>Object.keys(G.fumo).length==9&&G.fumo['8,6']&&G.fumo['9,7']),await st(pg,()=>G.fumo));
 // empurrão
 await st(pg,()=>{const P=G.pl;P[1].x=7;P[1].y=4;P[1].tgt=0;G.cur=1;push(P[1],1)});
 T('empurrão move o corpo inteiro',await st(pg,()=>T121.corpo(G.pl[0]).map(q=>q.x+','+q.y).join(' ')=='5,4 4,4 3,4 2,4'),await st(pg,()=>T121.corpo(G.pl[0]).map(q=>q.x+','+q.y)));
 // atravessar
 await st(pg,()=>{const P=G.pl;P[1].x=3;P[1].y=3});
 T('quem anda atravessa o corpo se tiver alcance (3,3 → 3,5)',await st(pg,()=>{const r=reach(G.pl[1],2);return r.includes('3,5')&&!r.includes('3,4')}));
 // morte
 await st(pg,()=>{hurt(G.pl[1],G.pl[0],99)});
 T('cabeça morre: o corpo todo some',await st(pg,()=>G.pl[0].hp<=0&&T121.segs(G.pl[0]).every(q=>q.hp<=0)));
 const pg3=await inicia(['fumaca','bee'],[['fumaca',full(24,6)]]);
 await st(pg3,()=>{G.n=10;G.pl.forEach(q=>q.bot=1);const p=G.pl[0];p.fardos=fardosOf('fumaca');p.x=3;p.y=3;p.face=[1,0];T121.refaz(p);G.pl[1].x=8;G.pl[1].y=3;G.cur=0;render();p.hand=[{id:T121.ID['Baforada']},{id:T121.ID['Anel de fumaça']},{id:'mover'},{id:'golpear'}];p.on=10;setTimeout(()=>botPlay(p),10)});
 await pg3.waitForTimeout(14000);
 T('máquina joga com a Fumaça sem travar',await st(pg3,()=>Object.keys(G.fumo||{}).length>0),await st(pg3,()=>[G.pl.map(q=>[q.x,q.y,q.hp]),G.fumo]));
}
T('sem erros de página',errs.length==0,errs.slice(0,5));
console.log(`\n${ok} OK, ${bad} FALHA`);await b.close();process.exit(bad?1:0);
