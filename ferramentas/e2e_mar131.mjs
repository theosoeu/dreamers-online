// 1.2.131 · marcadores com o mesmo visual (ícone, número, dica, glossário, 3 formatos) e pilha de reações visível
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_131_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1100,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
await pg.evaluate(()=>{SV.fi=SV.fi||{};['tova','nox'].forEach(k=>{SV.fi[k]={co:5,ag:4,fo:4,st:3,in:4,sa:4};fiApply(k);(SV.deck=SV.deck||{})[k]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5}});['tova','nox'].forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)})});
await pg.click('#go');await pg.waitForTimeout(900);
// fecha perguntas do começo
for(let i=0;i<6;i++){const o=await pg.evaluate(()=>{const ov=document.querySelector('#ov');if(ov&&!ov.hidden){const b=ov.querySelector('[data-ok]')||ov.querySelector('button');if(b){b.click();return 1}}return 0});if(!o)break;await pg.waitForTimeout(200)}
// ---------- marcadores no tabuleiro ----------
const r1=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];const ks=[];for(let y=0;y<G.n;y++)for(let x=0;x<G.n;x++)if(!G.pl.some(u=>u.x==x&&u.y==y)&&!G.t[key(x,y)])ks.push(key(x,y));
  G.sal=G.sal||{};G.sal[ks[0]]=3;G.sbb={[ks[1]]:4};G.ref={[ks[2]]:{d:G.ref&&0||'r'}};G.fumo={[ks[3]]:1};G.sal[ks[4]]=2;G.sbb[ks[4]]=1;G.fumo[ks[4]]=1;G.sob={[ks[4]]:{hp:3,o:0}};
  q.podr=2;q.vol=7;p.down=1;render();window.__ks=ks;
  const cel=k=>document.querySelector('#app .c[data-k="'+k+'"]');
  const mk=k=>[...cel(k).querySelectorAll('.mk131')].map(e=>({k:e.dataset.mk,n:(e.querySelector('b')||{}).textContent||'',t:e.title}));
  return {sal:mk(ks[0]),sob:mk(ks[1]),ref:mk(ks[2]),fumo:mk(ks[3]),muitos:mk(ks[4]),mais:(cel(ks[4]).querySelector('.mk131mais')||{}).textContent||'',
    velhos:document.querySelectorAll('#app .c .sl,#app .c .sb108,#app .c .rf109,#app .c .fu121,#app .c .dm2').length,fuc:cel(ks[3]).classList.contains('fu131'),
    painel:[...document.querySelectorAll('#app .tg.mk131p')].map(e=>e.dataset.mk+':'+e.textContent),body:[...document.body.classList].filter(c=>/^mk131/.test(c))}});
T('Sal vira marcador com ícone, número e dica',r1.sal.length===1&&r1.sal[0].k==='sal'&&r1.sal[0].n==='3'&&/Sal 3: /.test(r1.sal[0].t),r1.sal);
T('Soberba na casa usa o mesmo formato',r1.sob.length===1&&r1.sob[0].k==='sob'&&r1.sob[0].n==='4'&&/Soberba 4/.test(r1.sob[0].t),r1.sob);
T('Reflexo mostra a direção no lugar do número',r1.ref.length===1&&r1.ref[0].k==='ref'&&r1.ref[0].n.length>0&&/Reflexo/.test(r1.ref[0].t),r1.ref);
T('FUMO vira marcador e a casa fica tingida',r1.fumo.length===1&&r1.fumo[0].k==='fumo'&&r1.fuc,r1);
T('até 3 marcadores por casa; o resto vira +n',r1.muitos.length===3&&r1.mais==='+1',r1);
T('as marcas antigas (S3, ✦, seta, ≋, S) saíram',r1.velhos===0,r1.velhos);
T('painel: Apodrecido, Volume e Derrubado ganham ícone e cor',['podr','vol','der'].every(k=>r1.painel.some(x=>x.startsWith(k+':'))),r1.painel);
T('formato padrão é a Pastilha',r1.body.includes('mk131A'),r1.body);
// ---------- glossário ----------
const gl=await pg.evaluate(()=>GLOS.filter(x=>x.mk131).map(x=>x[0].replace(/<[^>]*>/g,'')));
T('o glossário tem uma entrada por marcador',['Sal','Soberba','Reflexo','FUMO','Apodrecimento','Volume'].every(n=>gl.includes('Marcador · '+n))&&gl.length>=20,gl);
// ---------- formato pelo menu Mais ----------
await pg.evaluate(()=>render());await pg.waitForFunction(()=>!!document.querySelector('#app .ac .mais #mk131b'),null,{timeout:5000}).catch(()=>{});
const f=await pg.evaluate(async()=>{const m=document.querySelector('#app .ac .mais');const b=m&&m.querySelector('#mk131b');if(!b)return {sem:1,m:!!m};const t0=b.textContent;b.click();await new Promise(r=>setTimeout(r,50));const t1=b.textContent,c1=document.body.classList.contains('mk131B');b.click();b.click();return {t0,t1,c1,volta:document.body.classList.contains('mk131A'),ls:localStorage.getItem('dr_mk131')}});
T('Mais › Marcadores troca Pastilha → Etiqueta → Selo e guarda no aparelho',f.t0==='Marcadores: Pastilha'&&f.t1==='Marcadores: Etiqueta'&&f.c1&&f.volta&&f.ls==='A',f);
await pg.evaluate(()=>{document.body.classList.replace('mk131A','mk131C')});await pg.waitForTimeout(50);
await pg.screenshot({path:'/tmp/mar131_c.png'});await pg.evaluate(()=>{document.body.classList.replace('mk131C','mk131A')});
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
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`marcadores e pilha 1.2.131: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
