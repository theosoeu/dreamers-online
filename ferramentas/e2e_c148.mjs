// 1.2.148 · correções de 19/12: barra de baixo não cobre botões; toque mostra marcadores e condições; Oniro/Estabilidade do oponente ocultos até o Sexto Sentido; color-scheme declarado
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_148_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('file://'+F);await pg.waitForTimeout(800);
T('o <head> declara tema claro e escuro (o navegador não escurece sozinho)',await pg.evaluate(()=>{const m=document.querySelector('meta[name=color-scheme]');return !!m&&m.content==='light dark'}));
await pg.evaluate(()=>{['tova','nox'].forEach(k=>{SV.fi[k]={co:4,fo:4,ag:4,st:4,in:4,sa:4}});fiAll();ROLE='m';homeM()});
await pg.evaluate(()=>document.getElementById('hj').click());await pg.waitForTimeout(400);
await pg.evaluate(()=>{const s=(i,v)=>{const e=document.getElementById(i);if(!e)return;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('np','2');s('s0','tova');s('s1','nox');s('ini','0')});
await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(1200);
for(let i=0;i<8;i++){const r=await pg.evaluate(()=>{const o=document.getElementById('ov');if(o&&!o.hidden){const b=o.querySelector('button');if(b){b.click();return 1}}return 0});if(!r)break;await pg.waitForTimeout(300)}
await pg.evaluate(()=>{const P=G.pl;P[0].x=2;P[0].y=2;P[1].x=4;P[1].y=2;P[0].tm=0;P[1].tm=1;P[0].seen={};G.cur=0;render()});await pg.waitForTimeout(300);
const pn=()=>pg.evaluate(()=>[...document.querySelectorAll('#app .pn .p')].map(d=>d.textContent.replace(/\s+/g,' ')));
let t=await pn();
T('o próprio lutador vê o seu Oniro e a sua Estabilidade',/Oniro \d/.test(t[0])&&/Estabilidade \d/.test(t[0]),t[0]);
T('o oponente aparece com Oniro e Estabilidade ocultos',!/Oniro \d/.test(t[1])&&!/Estabilidade \d/.test(t[1])&&/ocultos/.test(t[1]),t[1]);
await pg.evaluate(async()=>{await K.sexto.go(G.pl[0]);render()});await pg.waitForTimeout(200);t=await pn();
T('depois do Sexto Sentido, o Oniro e a Estabilidade do oponente aparecem',/Oniro \d/.test(t[1])&&/Estabilidade \d/.test(t[1]),t[1]);
T('o registro conta o que o Sexto Sentido revelou',await pg.evaluate(()=>/também vê o Oniro/.test(document.body.textContent)));
await pg.evaluate(()=>{G.pl[0].seen={};G.cur=1;G.pl[1].bot=false;render()});await pg.waitForTimeout(200);t=await pn();
T('na vez do outro, é o outro que vê só o próprio',/Oniro \d/.test(t[1])&&!/Oniro \d/.test(t[0]),t);
await pg.evaluate(()=>{G.cur=0;render()});await pg.waitForTimeout(200);
T('a barra de baixo mostra o Oniro só de quem está na vez',await pg.evaluate(()=>!!document.querySelector('#lu142dk .lu142pi[title=Oniro]')));
// balão: marcador numa casa e etiqueta de condição
const cell=await pg.evaluate(()=>{const c=document.querySelector('#app section.bd .c[data-k="1,1"]');c.insertAdjacentHTML('beforeend','<span class="mk131s"><i class="mk131" title="Fogo: quem entra ou começa o turno aqui sofre 1 de dano."></i></span>');const r=c.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await pg.touchscreen.tap(cell.x,cell.y);await pg.waitForTimeout(300);
const bl=await pg.evaluate(()=>(document.getElementById('lu143bl')||{}).textContent||'');
T('tocar numa casa com marcador mostra o que ele faz',/Fogo/.test(bl)&&/1 de dano/.test(bl),bl);
await pg.evaluate(()=>{const b=document.querySelector('#lu142dk [data-lu142f]');b.click()});await pg.waitForTimeout(400);
await pg.evaluate(()=>{const p=document.querySelector('#lu142sh .p');p.insertAdjacentHTML('beforeend','<span class="tg">Derrubado</span>')});
const tg=await pg.evaluate(()=>{const s=[...document.querySelectorAll('#lu142sh .p .tg')].find(x=>x.textContent==='Derrubado');s.scrollIntoView();const r=s.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await pg.mouse.click(tg.x,tg.y);await pg.waitForTimeout(300);
const bl2=await pg.evaluate(()=>(document.getElementById('lu143bl')||{}).textContent||'');
await pg.evaluate(()=>{const x=document.querySelector('#lu142sh [data-lu142x]');x&&x.click()});
T('tocar numa condição (na folha Ficha) mostra a explicação',/Derrubado/.test(bl2)&&/mover/.test(bl2),bl2);
// janela por cima: a barra de baixo some
await pg.evaluate(()=>{ask('Descartar','Escolha as cartas.',[{t:'Confirmar descarte',v:1}])});await pg.waitForTimeout(300);
const ov=await pg.evaluate(()=>{const d=document.getElementById('lu142dk'),bt=[...document.querySelectorAll('#ov button')].find(b=>/Confirmar descarte/.test(b.textContent)),r=bt.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {dock:d?getComputedStyle(d).visibility:'sem',topo:top===bt||bt.contains(top)}});
T('com uma janela aberta, a barra de baixo não cobre o Confirmar descarte',ov.dock!=='visible'&&ov.topo,ov);
await pg.evaluate(()=>{const b=[...document.querySelectorAll('#ov button')].find(b=>/Confirmar/.test(b.textContent));b.click()});
// Campanha: o último botão da página fica acima da barra
await pg.goto('file://'+F);await pg.waitForTimeout(700);
await pg.evaluate(()=>{ROLE='j';SV.me='dyuran';homeJ();document.getElementById('hct').click()});await pg.waitForTimeout(500);
await pg.evaluate(()=>{document.querySelector('#ctBar [data-ctg=eu]').click();document.querySelector('#ctSub [data-ctv=car]').click()});await pg.waitForTimeout(1800);
await pg.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await pg.waitForTimeout(300);
const cb=await pg.evaluate(()=>{const bar=document.getElementById('ctBar').getBoundingClientRect(),sec=[...document.querySelectorAll('#ctCar > *, #ctCarB > *')].filter(x=>x.offsetParent);const last=sec[sec.length-1].getBoundingClientRect();return {barTop:Math.round(bar.top),lastBottom:Math.round(last.bottom)}});
T('Campanha: o fim da página fica acima da barra Hoje/Mundo/Cidade/Eu',cb.lastBottom<=cb.barTop,cb);
T('sem erros',errs.length===0,errs);
await b.close();console.log(bad?'FALHAS '+bad+' de '+(ok+bad):'TUDO OK '+ok);process.exit(bad?1:0);
