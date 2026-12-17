// 1.2.132 · escolhas visuais de 14/12: Pastilha, nomes novos, passivas, fichas (anel, disco, contas, horda, território, tracejado, transparência), terrenos, alcance/caminho/área; pilha mantida
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_132_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
await pg.evaluate(()=>{SV.fi=SV.fi||{};['tova','nox'].forEach(k=>{SV.fi[k]={co:5,ag:4,fo:4,st:3,in:4,sa:4};fiApply(k);(SV.deck=SV.deck||{})[k]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5}});['tova','nox'].forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)})});
await pg.click('#go');await pg.waitForTimeout(900);
// fecha perguntas do começo
for(let i=0;i<6;i++){const o=await pg.evaluate(()=>{const ov=document.querySelector('#ov');if(ov&&!ov.hidden){const b=ov.querySelector('[data-ok]')||ov.querySelector('button');if(b){b.click();return 1}}return 0});if(!o)break;await pg.waitForTimeout(200)}
// ---------- pilha de reações ----------
const prep=await pg.evaluate(()=>{const p=G.pl[G.cur],q=G.pl.find(u=>u!==p);G.sal={};G.sbb={};G.ref={};G.fumo={};G.sob={};p.down=0;
  const L=[];for(let y=0;y<G.n;y++)for(let x=0;x<G.n;x++)L.push([x,y]);const [x,y]=L.find(([x,y])=>x+1<G.n&&!G.t[key(x,y)]&&!G.t[key(x+1,y)]);p.x=x;p.y=y;q.x=x+1;q.y=y;
  p.hand=[{id:'golpear'}];q.hand=[{id:'bloquear'},{id:'esquivar'}];p.on=9;p.es=9;q.on=9;q.es=9;q.debt=0;p.debt=0;render();return {p:p.c.nm,q:q.c.nm}});
await pg.evaluate(()=>{window.__pilT=[];new MutationObserver(()=>{const d=document.getElementById('pil131');if(d&&!d.hidden)window.__pilT.push(d.innerText)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})});
await pg.evaluate(()=>{const e=document.querySelector('#app .hd .cd[data-i="0"]');e.focus();e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
let viu={espera:null,reacao:null},escolheu=0;
for(let i=0;i<60;i++){await pg.waitForTimeout(150);
  const s=await pg.evaluate(()=>{const ov=document.querySelector('#ov'),d=document.getElementById('pil131');return {ov:!!(ov&&!ov.hidden),h:ov&&!ov.hidden?ov.innerText.slice(0,200):'',bt:ov&&!ov.hidden?[...ov.querySelectorAll('button')].map(b=>b.textContent):[],pil:d&&!d.hidden?d.innerText:'',pick:!!G.pick,itens:window.__pilha.itens}});
  if(s.pil&&/pode reagir/.test(s.pil)&&!viu.espera)viu.espera=s.pil;
  if(s.pil&&/reação de/.test(s.pil)&&!viu.reacao)viu.reacao=s.pil;
  if(s.pick){await pg.evaluate(()=>{const k=G.pick.list[0];const e=document.querySelector('#app .c[data-k="'+k+'"]');if(e)e.click()});continue}
  if(s.ov){const i2=s.bt.findIndex(t=>/^Bloquear/.test(t));if(i2>=0&&!escolheu){await pg.waitForTimeout(450);const p2=await pg.evaluate(()=>{const d=document.getElementById('pil131');return d&&!d.hidden?d.innerText:''});if(/pode reagir/.test(p2))viu.espera=p2;escolheu=1;await pg.evaluate(i=>document.querySelectorAll('#ov button')[i].click(),i2);continue}
    await pg.evaluate(()=>{const ov=document.querySelector('#ov');const b=[...ov.querySelectorAll('button')].find(b=>!/^Passar$/.test(b.textContent))||ov.querySelector('button');b.click()});continue}
  if(escolheu&&!s.itens.length)break}
{const tr=await pg.evaluate(()=>window.__pilT);if(!viu.reacao)viu.reacao=tr.find(x=>/reação de/.test(x))||null;if(!viu.espera)viu.espera=tr.find(x=>/pode reagir/.test(x))||null}
console.log('PIL',JSON.stringify(viu));
T('a pilha mostra quem ainda pode reagir',!!viu.espera&&viu.espera.includes(prep.q),viu.espera);
T('a reação entra na pilha por cima da carta de quem agiu',!!viu.reacao&&/Bloquear/.test(viu.reacao)&&/Golpear/.test(viu.reacao)&&viu.reacao.indexOf('Bloquear')<viu.reacao.indexOf('Golpear'),viu.reacao);
await pg.waitForTimeout(200);
const fimA=await pg.evaluate(()=>{const d=document.getElementById('pil131');return {vis:!!(d&&!d.hidden),ok:d?d.querySelectorAll('.p131e.ok').length:0}});
await pg.waitForTimeout(1700);
const fimB=await pg.evaluate(()=>{const d=document.getElementById('pil131');return !!(d&&!d.hidden)});
T('resolvida, a pilha fica um instante riscada e some',fimA.vis&&fimA.ok>=1&&!fimB,{fimA,fimB});
const sem=await pg.evaluate(async()=>{const p=G.pl[G.cur];p.hand=[{id:'analisar'}];render();const e=document.querySelector('#app .hd .cd[data-i="0"]');if(!e)return 'sem carta';e.focus();e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await new Promise(r=>setTimeout(r,120));const d=document.getElementById('pil131');return d&&!d.hidden?'visivel':''});
T('carta sem reação possível não abre a pilha',sem==='',sem);
for(let i=0;i<8;i++){const o=await pg.evaluate(()=>{const ov=document.querySelector('#ov');if(ov&&!ov.hidden){const b=ov.querySelector('[data-ok]')||[...ov.querySelectorAll('button')].find(b=>!/Cancelar/.test(b.textContent))||ov.querySelector('button');if(b){b.click();return 1}}return 0});if(!o)break;await pg.waitForTimeout(250)}
await pg.waitForTimeout(1800);console.log('estado',JSON.stringify(await pg.evaluate(()=>({g:!!G,cur:G&&G.cur,ov:!document.querySelector('#ov').hidden}))));
// ---------- marcas das casas ----------
const r1=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];const ks=[];for(let y=0;y<G.n;y++)for(let x=0;x<G.n;x++)if(!G.pl.some(u=>u.x==x&&u.y==y)&&!G.t[key(x,y)])ks.push(key(x,y));window.__ks=ks;
  G.sal={[ks[0]]:3};G.sbb={[ks[1]]:4};G.ref={[ks[2]]:{d:'r'}};G.fumo={[ks[3]]:1};G.dv={[ks[4]]:{k:'dra',o:0,c:ks[4]}};G.estP=[{cy:(p.cy||0)+2,k:ks[5],a:3,i:0,nm:'Especular'}];
  G.mono=[{k:ks[6],hp:3}];G.mel={[ks[7]]:{r:G.rd||1,o:1}};G.t[ks[8]]={k:'n',o:0};render();
  const cel=k=>document.querySelector('#app .c[data-k="'+k+'"]');
  const mk=k=>[...cel(k).querySelectorAll('.mk131')].map(e=>({k:e.dataset.mk,n:(e.querySelector('b')||{}).textContent||'',t:e.title,d:(e.querySelector('path')||{getAttribute:()=>''}).getAttribute('d')}));
  const ob=k=>[...cel(k).querySelectorAll('.ob132')].map(e=>({o:e.dataset.ob,n:(e.querySelector('b')||{}).textContent||'',t:e.title}));
  const tc=cel(ks[8]);
  return {sal:mk(ks[0]),sob:mk(ks[1]),ref:mk(ks[2]),fumo:mk(ks[3]),dra:mk(ks[4]),alvo:mk(ks[5]),mono:ob(ks[6]),mel:ob(ks[7]),
   ter:{ic:!!tc.querySelector('.tc132 svg'),tit:(tc.querySelector('.tc132')||{}).title,bg:getComputedStyle(tc).backgroundImage.slice(0,30)},
   velhos:document.querySelectorAll('#app .c .sl,#app .c .dm,#app .c .dm2,#app .c .rf109,#app .c .fu121,#app .c .es109,#app .c .tn109,#app .c .ml103,#app .c .ts').length,
   mais:!!document.querySelector('#mk131b')}});
T('Sal: marcador com ícone, número e dica',r1.sal.length===1&&r1.sal[0].k==='sal'&&r1.sal[0].n==='3'&&/Sal 3: /.test(r1.sal[0].t),r1.sal);
T('Soberba é o pentagrama vermelho',r1.sob.length===1&&r1.sob[0].k==='sob'&&r1.sob[0].n==='4'&&/^M12 2\.6/.test(r1.sob[0].d),r1.sob);
T('Reflexo mostra a direção',r1.ref.length===1&&r1.ref[0].n.length>0,r1.ref);
T('FUMO solto, sem número',r1.fumo.length===1&&r1.fumo[0].k==='fumo'&&r1.fumo[0].n==='',r1.fumo);
T('a letra D virou o marcador Dracomachia',r1.dra.length===1&&r1.dra[0].k==='dra'&&/Dracomachia/.test(r1.dra[0].t),r1.dra);
T('Estrelas Negras: Alvo travado com os turnos que faltam',r1.alvo.length===1&&r1.alvo[0].k==='alvo'&&r1.alvo[0].n==='2'&&/Alvo travado/.test(r1.alvo[0].t),r1.alvo);
T('Monolito vira ficha tracejada com a vida',r1.mono.length===1&&r1.mono[0].n==='3',r1.mono);
T('Melancia vira ficha tracejada com o prazo',r1.mel.length===1&&r1.mel[0].n==='3'&&/Llamancia em 3/.test(r1.mel[0].t),r1.mel);
T('terreno: textura na casa e ícone no canto com o nome',r1.ter.ic&&r1.ter.tit==='Nascente'&&/data:image\/svg/.test(r1.ter.bg),r1.ter);
T('nenhuma marca antiga sobrou e não há troca de formato',r1.velhos===0&&!r1.mais,r1);
// ---------- Fumo ligado e contas da Fumaça ----------
const r2=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1],ks=window.__ks;const id0=p.id;const sx=q.x,sy=q.y;
  q.x=p.x+1;q.y=p.y;if(q.x>=G.n){q.x=p.x-1}
  p.id='fumaca';p.segs=[q.i];q.segOf=p.i;G.fumo={};const fx=q.x+(q.x>p.x?1:-1);G.fumo[key(fx,q.y)]=1;G.fumo[key(fx,q.y+(q.y+1<G.n?1:-1))]=1;render();
  const c0=document.querySelector(`#app .c[data-k="${key(p.x,p.y)}"]`),c1=document.querySelector(`#app .c[data-k="${key(q.x,q.y)}"]`);
  const fl=[...document.querySelectorAll('#app .mk131[data-mk="fumoL"]')].map(e=>e.querySelector('b').textContent);
  const r={cn0:c0.querySelectorAll('.cn132').length,cn1:c1.querySelectorAll('.cn132').length,seg:c1.querySelector('b.tk').classList.contains('seg132'),fl};
  p.id=id0;p.segs=null;q.segOf=null;q.x=sx;q.y=sy;G.fumo={};render();return r});
T('Fumo: FUMO ligado ao corpo mostra quantas casas explodem juntas',r2.fl.length===2&&r2.fl.every(x=>x==='2'),r2);
T('Fumaça em contas: segmento menor e fio entre as casas',r2.seg&&r2.cn0===1&&r2.cn1===1,r2);
// ---------- fichas ----------
const r3=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];const tk=u=>document.querySelector(`#app .c[data-k="${key(u.x,u.y)}"] b.tk.p${u.i}`);
  const h0=q.hp;q.hp=Math.round(q.mhp/2);render();const a=tk(q);const ring={cls:a.className,st:a.getAttribute('style')||'',t:a.title};q.hp=h0;
  q.copia=1;render();const cop=tk(q).classList.contains('ob132c');q.copia=0;
  p.inv=1;render();const inv=tk(p).classList.contains('inv132');p.inv=0;
  const r0=q.rad,ox=q.x,oy=q.y;const c=[[2,2],[3,3],[2,3],[3,2]].find(([x,y])=>!G.pl.some(u=>u!==q&&u.hp>0&&Math.abs(u.x-x)<=1&&Math.abs(u.y-y)<=1))||[2,2];q.x=c[0];q.y=c[1];q.rad=1;const hb=board();const mb=/<i class="bh132">([^<]*)<\/i>/.exec(hb);const big=mb?mb[1]:'rad='+q.rad;q.rad=r0;q.x=ox;q.y=oy;
  const id1=q.id;q.id='retirantes';q.gp='gT';render();const hz=tk(q);const horda={cls:hz.className,st:hz.getAttribute('style')||'',tx:hz.textContent};q.id=id1;q.gp=null;
  render();return {ring,cop,inv,big,horda,hp:q.hp,mhp:q.mhp}});
T('personagem: anel de vida na ficha e dica com a Vida',/hp132/.test(r3.ring.cls)&&/--hp:5\d/.test(r3.ring.st)&&/Vida \d+\/\d+/.test(r3.ring.t),r3.ring);
T('Pesadelo grande: Vida escrita no disco',/^\d+\/\d+$/.test(r3.big),r3.big);
T('Horda: tamanho pela Vida máxima e número = Vida',/hz132/.test(r3.horda.cls)&&/--sc:1\.00/.test(r3.horda.st)&&r3.horda.tx==String(r3.hp),r3.horda);
T('invocação (Cópia do Damião) tracejada',r3.cop,r3);
T('invisível aparece transparente para quem pode ver',r3.inv,r3);
// ---------- Folhas: território do grupo ----------
const r4=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];const s={pid:p.id,qid:q.id,qx:q.x,qy:q.y};q.x=p.x+1<G.n?p.x+1:p.x-1;q.y=p.y;p.id='folhas';q.id='folhas';p.gp='gF';q.gp='gF';render();
  const cs=[...document.querySelectorAll('#app .c.fo132')].map(c=>({k:c.dataset.k,st:c.getAttribute('style')}));const n=(document.querySelector('#app .fc132')||{}).textContent;
  p.id=s.pid;q.id=s.qid;p.gp=null;q.gp=null;q.x=s.qx;q.y=s.qy;render();return {cs,n}});
T('Folhas: as casas do grupo viram um território com contorno e contagem',r4.cs.length===2&&r4.cs.every(c=>/--f[lr]:0px/.test(c.st))&&r4.n==='×2',r4);
// ---------- alcance, caminho e área ----------
const r5=await pg.evaluate(()=>{const p=G.pl[G.cur];const livre=(x,y)=>x>=0&&y>=0&&x<G.n&&y<G.n&&!G.pl.some(u=>u.hp>0&&u.x==x&&u.y==y);let L=[];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){if(livre(p.x+dx,p.y+dy)&&livre(p.x+2*dx,p.y+2*dy)){L=[key(p.x+dx,p.y+dy),key(p.x+2*dx,p.y+2*dy)];break}}
  G.pick={list:L.slice(0,2),r:()=>{},msg:'Escolha o destino (até 5 casas)'};render();return {L:L.slice(0,2),pts:document.querySelectorAll('#app .c .pt132').length}});
await pg.hover(`#app .c[data-k="${r5.L[1]}"]`,{timeout:4000,force:true});await pg.waitForTimeout(80);
const gh=await pg.evaluate(()=>[...document.querySelectorAll('#app .gh132')].map(e=>e.closest('.c').dataset.k));
await pg.mouse.move(2,2);await pg.waitForTimeout(80);const gh2=await pg.evaluate(()=>document.querySelectorAll('#app .gh132').length);
T('alcance: um ponto em cada casa possível',r5.pts===2,r5);
T('caminho: a ficha fantasma aparece em cada passo ao passar o mouse e some ao sair',gh.length===2&&gh.includes(r5.L[0])&&gh.includes(r5.L[1])&&gh2===0,{gh,gh2});
const ce=await pg.evaluate(()=>{const c=Math.floor(G.n/2);const k=key(c,c);G.pick={list:[k],r:()=>{},msg:'Território de terra: escolha o centro da área 3×3'};render();return k});
await pg.hover(`#app .c[data-k="${ce}"]`,{timeout:4000,force:true});await pg.waitForTimeout(80);
const ar=await pg.evaluate(()=>[...document.querySelectorAll('#app .ar132')].map(e=>e.style.borderWidth));
T('área: moldura tracejada em volta das 3×3 casas',ar.length===9&&ar.filter(w=>w!=='0px'&&w!=='0px 0px 0px 0px').length===8,ar);
await pg.evaluate(()=>{G.pick=null;render()});await pg.mouse.move(2,2);
// ---------- painel e glossário ----------
const r6=await pg.evaluate(()=>{const p=G.pl[G.cur],q=G.pl.find(u=>u!==p);const s={pid:p.id};q.vol=7;p.fru=2;p.id='geronimo';p.leao=1;render();
  const pm=[...document.querySelectorAll('#app .tg.mk131p')].map(e=>e.dataset.mk+':'+e.textContent);const fb=document.querySelector('#app button[data-fru] .mk132b svg');
  p.id=s.pid;p.leao=0;p.fru=0;q.vol=0;render();
  const g=GLOS.filter(x=>x.mk132).map(x=>x[0].replace(/<[^>]*>/g,''));return {pm,fb:!!fb,g,velho:GLOS.some(x=>x.mk131)}});
T('passivas: Leão ativo ganha o próprio marcador',r6.pm.some(x=>x.startsWith('leao:')),r6.pm);
T('Frustração (Wilde) ganha a tocha no botão',r6.fb,r6);
T('Volume continua com o marcador dele',r6.pm.some(x=>x.startsWith('vol:')),r6.pm);
T('glossário com os nomes novos e as passivas',['Soberba','Fumo','Roubado','Contemplado','Dracomachia','Frustração','Leão','Alvo travado'].every(n=>r6.g.includes('Marcador · '+n))&&!r6.g.includes("Marcador · Espelho D'água")&&!r6.velho,r6.g);

T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`visual 1.2.132: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
