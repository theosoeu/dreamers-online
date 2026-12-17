// 1.2.133 · tabuleiros: relevo, formato, alturas, eventos por rodada, objetivos (opcionais), editor de mapas e gerador
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_133_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const errs=[];
const TXT=`TABULEIRO Teste
REGIÃO Outro
TAMANHO 8x8
MAPA
S . : : % . . x
. . . . . . . x
. ^ . . . . . .
. . * . . . . .
. . . . & . . .
. . . . . . A .
. . / . . . . E
O . . . . . . S
ALTURA
0 0 0 0 0 0 0 0
0 0 0 0 0 0 0 0
0 0 0 0 0 1 2 0
0 0 0 0 0 0 0 0
0 0 0 0 0 0 0 0
0 0 0 0 0 0 0 0
0 0 0 2 0 0 0 0
0 0 0 0 0 0 0 0
OBJETIVO segurar 2
EVENTO cada=2 ini=2 vira=~ passos=6,0 6,1`;
async function luta(txt,cam){const pg=await (await b.newContext({viewport:{width:1100,height:900}})).newPage();pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+F);await pg.waitForTimeout(500);
 await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
 await pg.evaluate(([txt,cam])=>{SV.fi=SV.fi||{};['tova','nox'].forEach(k=>{SV.fi[k]={co:5,ag:4,fo:4,st:3,in:4,sa:4};fiApply(k);(SV.deck=SV.deck||{})[k]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5}});
  ['tova','nox'].forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)});
  const t=TAB.ler(txt);TAB.escolhe('@tmp',t);if(cam)Object.assign(window.__tabSel.cam,cam)},[txt,cam||null]);
 await pg.click('#go');await pg.waitForTimeout(900);
 for(let i=0;i<6;i++){const o=await pg.evaluate(()=>{const ov=document.querySelector('#ov');if(ov&&!ov.hidden){const b=ov.querySelector('[data-ok]')||ov.querySelector('button');if(b){b.click();return 1}}return 0});if(!o)break;await pg.waitForTimeout(200)}
 return pg}
// ---------- luta 1: tudo ligado ----------
let pg=await luta(TXT);
const r1=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];return {tb:!!G.tb,cam:G.tb.cam,n:G.n,pos:[[p.x,p.y],[q.x,q.y]],fora:G.tbB['7,0']&&!free(7,0),neve:G.tbK['2,0'],alt:G.tbH['6,2'],av:Object.keys(G.tbAv)}});
T('o tabuleiro é aplicado no começo da luta',r1.tb&&r1.n===8&&Object.values(r1.cam).every(Boolean),r1);
T('cada time começa numa casa de início',JSON.stringify(r1.pos)==='[[0,0],[7,7]]',r1.pos);
T('formato: a casa fora da arena bloqueia',r1.fora,r1);
T('evento: a casa que vai virar água já aparece com aviso uma rodada antes',r1.av.includes('6,0')&&r1.av.includes('6,1'),r1.av);
const r2=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];p.x=7;p.y=7;q.x=0;q.y=0;const R2=reach(q,2);p.x=0;p.y=0;q.x=7;q.y=7;
  const c1=tbCusto(p,4,2,5,2),c2=tbCusto(p,6,3,6,2),c3=tbCusto(p,5,2,6,2),c4=tbCusto(p,2,6,3,6),c5=tbCusto(p,1,1,2,0);return {R2,c1,c2,c3,c4,c5}});
T('neve funda: entrar custa 1 a mais (fica fora do alcance 2; Tova tem o próprio avanço em linha)',!r2.R2.includes('2,0')&&r2.R2.includes('2,1')&&r2.c5===1,r2);
T('alturas: subir 1 nível custa 1 a mais; 2 níveis sem rampa é impossível',r2.c1===1&&r2.c2===99&&r2.c3===1,r2);
T('rampa: subir pela rampa não custa a mais',r2.c4===0,r2);
const r3=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];q.x=1;q.y=2;p.x=4;p.y=2;const h0=q.hp;hurt(p,q,3);const d1=h0-q.hp;q.hp=h0;
  p.x=6;p.y=2;q.x=6;q.y=3;const h1=q.hp;hurt(p,q,3);const d2=h1-q.hp;q.hp=h1;return {d1,d2}});
T('cobertura (mata): ataque de longe causa 1 a menos',r3.d1===2,r3);
T('altura: atacar de cima causa 1 a mais',r3.d2===4,r3);
const r4=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];q.x=7;q.y=7;p.x=1;p.y=3;moveTo(p,'2,3');const gelo=[p.x,p.y];
  p.x=3;p.y=0;p.inv=1;moveTo(p,'4,0');const inv=p.inv;
  p.x=4;p.y=4;const o0=p.on;GANCHO.dispara('turno:fim',p);GANCHO.dispara('turno:inicio',p);const fl=p.on-o0;return {gelo,inv,fl}});
T('gelo: escorrega mais 1 casa no mesmo sentido',JSON.stringify(r4.gelo)==='[3,3]',r4);
T('folhas vermelhas: quem anda nelas perde Invisível',r4.inv===0,r4);
T('flores: terminar o turno nelas dá +1 de Oniro no próximo',r4.fl===1,r4);
await pg.evaluate(()=>render());
const r5=await pg.evaluate(()=>{const c=k=>document.querySelector(`#app .c[data-k="${k}"]`);return {fora:c('7,0').classList.contains('q133-fora'),alt:(c('6,2').querySelector('.q133a')||{}).textContent,mata:!!c('1,2').querySelector('.tc132'),av:!!c('6,0').querySelector('.q133v .mk131[data-mk="alvo"]'),obj:!!c('0,7').querySelector('.q133m.O'),cls:c('1,2').className}});
T('desenho: fora, altura, ícone do terreno, aviso e objetivo',r5.fora&&r5.alt==='▲2'&&r5.mata&&r5.av&&r5.obj,r5);
const r6=await pg.evaluate(async()=>{const p=G.pl[0],q=G.pl[1];q.x=6;q.y=1;const h0=q.hp;G.rd=2;await evRound();return {k:G.tbK['6,0'],b:!!G.tbB['6,1'],pos:[q.x,q.y],dano:h0-q.hp,av:Object.keys(G.tbAv).length}});
T('evento: na rodada certa as casas viram água; quem estava lá sai e sofre 2',r6.k==='~'&&r6.b&&!(r6.pos[0]===6&&r6.pos[1]===1)&&r6.dano===2,r6);
const r7=await pg.evaluate(async()=>{G.tb.ev=[{t:'brota',cada:1,ini:1,k:'&',max:2}];const n0=Object.values(G.tbK).filter(s=>s==='&').length;G.rd=3;await evRound();return Object.values(G.tbK).filter(s=>s==='&').length-n0});
T('evento: flores brotam onde ninguém pisou (até o máximo)',r7===2,r7);
const r8=await pg.evaluate(()=>{const p=G.pl[0];G.tb.obj={t:'altar',r:2};p.x=6;p.y=5;const o0=p.on;GANCHO.dispara('turno:fim',p);GANCHO.dispara('turno:inicio',p);return p.on-o0});
T('altar: terminar o turno nele dá +1 de Oniro',r8===1,r8);
const r9=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];G.tb.obj={t:'saida',r:2};p.x=7;p.y=6;q.x=2;q.y=2;GANCHO.dispara('turno:fim',p);return {q:q.hp,rend:q.rend,dead:dead()}});
T('saída: chegar nela vence a luta',r9.q===0&&r9.rend===1&&r9.dead,r9);
await pg.context().close();
// ---------- luta 2: segurar o objetivo ----------
pg=await luta(TXT);
const s1=await pg.evaluate(async()=>{const p=G.pl[0],q=G.pl[1];p.x=0;p.y=7;q.x=5;q.y=0;G.rd=2;await evRound();const a=q.hp>0;G.rd=3;await evRound();return {a,q:q.hp,dead:dead()}});
T('segurar: quem fica no objetivo por 2 rodadas vence',s1.a&&s1.q===0&&s1.dead,s1);
await pg.context().close();
// ---------- luta 3: pegar o objeto e levar à saída ----------
pg=await luta(TXT.replace('OBJETIVO segurar 2','OBJETIVO fuga'));
const f1=await pg.evaluate(()=>{const p=G.pl[0],q=G.pl[1];const ob=G.tbObjK;p.x=1;p.y=7;moveTo(p,'0,7');const pegou=p.tbObj===1&&G.tbObjK===null;p.x=7;p.y=6;q.x=3;q.y=3;GANCHO.dispara('turno:fim',p);return {ob,pegou,dead:dead()}});
T('objeto: pegar e levar até a saída vence',f1.ob==='0,7'&&f1.pegou&&f1.dead,f1);
await pg.context().close();
// ---------- luta 4: camadas desligadas ----------
pg=await luta(TXT,{alturas:false,formato:false,eventos:false});
const d1=await pg.evaluate(()=>({h:Object.keys(G.tbH).length,fora:free(7,1),ev:G.tb.ev.length,neve:G.tbK['2,0'],c:tbCusto(G.pl[0],4,2,5,2)}));
T('camadas desligadas não valem: sem alturas, sem fora, sem eventos (o relevo continua)',d1.h===0&&d1.fora===true&&d1.ev===0&&d1.neve===':'&&d1.c===0,d1);
await pg.context().close();
// ---------- tela de começar, prontos e editor ----------
pg=await (await b.newContext({viewport:{width:1200,height:950}})).newPage();pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(500);await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
const e0=await pg.evaluate(()=>({n:TAB.PRESETS.length,rt:TAB.PRESETS.filter(t=>{try{const x=TAB.ler(TAB.texto(t));return JSON.stringify(x.g)!==JSON.stringify(t.g)}catch(e){return true}}).map(t=>t.id),opts:document.querySelectorAll('#tbSel option').length,ini:TAB.PRESETS.filter(t=>t.g.join('').split('S').length-1<2).map(t=>t.id)}));
T('30 tabuleiros prontos (6 formas × 5 áreas), todos com dois inícios e texto que vai e volta igual',e0.n===30&&!e0.rt.length&&!e0.ini.length&&e0.opts>=32,e0);
await pg.selectOption('#tbSel','p:p3q');await pg.waitForTimeout(100);
const e1=await pg.evaluate(()=>({ar:document.getElementById('ar').value,cams:[...document.querySelectorAll('#tbDet [data-tbc]')].map(i=>i.dataset.tbc)}));
T('escolher um pronto ajusta a arena e mostra as camadas que ele tem',e1.ar==='8'&&e1.cams.includes('alturas')&&e1.cams.includes('relevo'),e1);
const g1=await pg.evaluate(()=>{const a=TAB.texto(TAB.gerar('Salus',8,8,'abc')),b2=TAB.texto(TAB.gerar('Salus',8,8,'abc')),c=TAB.texto(TAB.gerar('Salus',8,8,'xyz'));const t=TAB.gerar('Iwanaga',9,7,'7');return {igual:a===b2,dif:a!==c,S:t.g.join('').split('S').length-1,w:t.w,h:t.h}});
T('gerador: a mesma semente dá o mesmo tabuleiro; outra semente, outro',g1.igual&&g1.dif&&g1.S>=2&&g1.w===9&&g1.h===7,g1);
await pg.click('#tbEdB');await pg.waitForSelector('#tbEd .grade');
await pg.click('#tbEd [data-pin="^"]');await pg.click('#tbEd [data-xy="2,2"]');
await pg.click('#tbEd [data-alt="2"]');await pg.click('#tbEd [data-xy="3,3"]');
await pg.fill('#tbN','Meu mapa');await pg.fill('#tbW','6');await pg.fill('#tbH','5');await pg.click('#tbRs');
await pg.click('#tbEa');await pg.click('#tbEd [data-xy="1,1"]');await pg.click('#tbEd [data-xy="2,1"]');
await pg.selectOption('#tbO','saida');
await pg.click('#tbT');const tx=await pg.inputValue('#tbTa');
T('editor: pintar terreno e altura, mudar o tamanho, evento e objetivo viram texto',/TABULEIRO Meu mapa/.test(tx)&&/TAMANHO 6x5/.test(tx)&&/\^/.test(tx)&&/ALTURA/.test(tx)&&/EVENTO cada=3 ini=3 vira=~ passos=1,1 2,1/.test(tx)&&/OBJETIVO saida/.test(tx),tx);
await pg.fill('#tbTa',tx.replace('Meu mapa','Meu mapa 2'));await pg.click('#tbTl');
T('editor: ler texto colado',(await pg.inputValue('#tbN'))==='Meu mapa 2');
await pg.click('#tbS');const ls=await pg.evaluate(()=>JSON.parse(localStorage.getItem('dr_tab133')||'[]').length);
T('editor: salvar em Meus tabuleiros',ls===1,ls);
await pg.click('#tbU');await pg.waitForTimeout(150);
const e2=await pg.evaluate(()=>({v:window.__tabSel&&window.__tabSel.v,sel:document.getElementById('tbSel').value,ar:document.getElementById('ar').value,meus:[...document.querySelectorAll('#tbSel optgroup')].map(g=>g.label)}));
T('editor: “Usar nesta luta” escolhe o tabuleiro e ajusta a arena',e2.v==='@tmp'&&e2.sel==='@tmp'&&e2.ar==='6'&&e2.meus.includes('Meus tabuleiros'),e2);
await pg.screenshot({path:'/tmp/t133_tela.png'});
const lu=await pg.evaluate(async()=>{const o=window.__tabCidade;window.__tabCidade=()=>'carcosa';LUTA={ids:['dyuran'],seed:3};window.__tabSel=null;document.getElementById('tb133').remove();await new Promise(r=>setTimeout(r,150));
  const r={sel:document.getElementById('tbSel').value,nome:window.__tabSel&&window.__tabSel.tab&&window.__tabSel.tab.nome};LUTA=null;window.__tabCidade=o;window.__tabSel=null;document.getElementById('tb133').remove();await new Promise(r=>setTimeout(r,100));return r});
T('luta da campanha: a tela já oferece o tabuleiro do lugar (sorteado com a semente)',lu.sel==='@lugar'&&/Carcosa/.test(lu.nome||''),lu);
await pg.click('#tbEdB');await pg.waitForSelector('#tbEd .grade');await pg.screenshot({path:'/tmp/t133_editor.png'});await pg.click('#tbF');
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`tabuleiros 1.2.133: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
