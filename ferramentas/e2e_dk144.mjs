// 1.2.144 · Baralhos: tirar cartas sempre funciona (baralho com 8 Golpear num NPC de limite 3), cartas fora da coleção aparecem, Esvaziar baralho com confirmação, parâmetros; confirmação extra no Resetar ficha; Jimmy: dano por cruz
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_144_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+F);await pg.waitForTimeout(600);
 await pg.evaluate(()=>{SV.fi.damiao={co:6,fo:5,ag:7,st:8,in:9,sa:6};SV.deck.damiao={golpear:8,esquivar:4,bloquear:4,mover:4,analisar:2,c342:3,c343:2,c344:2,zzz9:1};fiAll();save();ROLE='m';masterUI()});await pg.waitForTimeout(300);
 await pg.evaluate(()=>document.querySelector('[data-mdk="damiao"]').click());await pg.waitForTimeout(300);
 let pr=await pg.evaluate(()=>{const p=document.querySelector('.dk144p');return p?p.innerText:null});
 T('Baralhos: parâmetros do personagem no topo',!!pr&&(pr=pr.replace(/\n/g,' '),true)&&/Vida\s*22/i.test(pr)&&/Oniro\s*4/i.test(pr)&&/Esquiva\s*85%/i.test(pr)&&/80% parcial · 30% total/.test(pr)&&/Movimento\s*3/i.test(pr)&&/Analisar\s*Reativo, Infinito, Inevitável/i.test(pr)&&/Fardo\s*Tezcatlipoca/i.test(pr)&&/Elemento\s*Água/i.test(pr)&&/Especular/.test(pr),pr);
 T('Baralhos: Golpear acima do limite fica marcado',await pg.evaluate(()=>{const b=document.querySelector('[data-d="golpear:-1"]');return b&&b.closest('li').classList.contains('dk144x')&&/8\/3/.test(b.closest('li').textContent)}));
 await pg.evaluate(()=>document.querySelector('[data-d="golpear:-1"]').click());await pg.waitForTimeout(150);
 T('Baralhos: o − tira um Golpear mesmo acima do limite',await pg.evaluate(()=>dk('damiao').golpear===7));
 for(let i=0;i<4;i++){await pg.evaluate(()=>document.querySelector('[data-d="golpear:-1"]').click());await pg.waitForTimeout(80)}
 T('Baralhos: tirando até o limite a marca some',await pg.evaluate(()=>dk('damiao').golpear===3&&!document.querySelector('[data-d="golpear:-1"]').closest('li').classList.contains('dk144x')));
 T('Baralhos: carta do baralho fora da coleção aparece para tirar',await pg.evaluate(()=>!!document.querySelector('[data-d="zzz9:-1"]')));
 await pg.evaluate(()=>document.querySelector('[data-d="zzz9:-1"]').click());await pg.waitForTimeout(150);
 T('Baralhos: e sai do baralho',await pg.evaluate(()=>!('zzz9' in dk('damiao'))&&!document.querySelector('[data-d="zzz9:-1"]')));
 await pg.evaluate(()=>document.querySelector('[data-d="c345:1"]').click());await pg.waitForTimeout(150);
 T('Baralhos: depois de abrir espaço, o + volta a funcionar',await pg.evaluate(()=>dk('damiao').c345===1));
 const n0=await pg.evaluate(()=>dsz('damiao'));
 await pg.evaluate(()=>document.querySelector('[data-dk144z="damiao"]').click());await pg.waitForSelector('#ov:not([hidden])');
 T('Esvaziar: pede confirmação',await pg.evaluate(()=>/Esvaziar o baralho de Damião/.test(document.getElementById('ov').innerText)));
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Cancelar/.test(b.textContent)).click());await pg.waitForTimeout(150);
 T('Esvaziar: Cancelar não mexe',await pg.evaluate(n=>dsz('damiao')===n,n0));
 await pg.evaluate(()=>document.querySelector('[data-dk144z="damiao"]').click());await pg.waitForSelector('#ov:not([hidden])');
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Sim, esvaziar/.test(b.textContent)).click());await pg.waitForTimeout(200);
 T('Esvaziar: baralho com 0 cartas',await pg.evaluate(()=>dsz('damiao')===0&&/Baralho:\s*0\/30/.test(document.querySelector('.dk').innerText)));
 // jogador não vê Esvaziar
 await pg.evaluate(()=>{ROLE='j';SV.me='tova';DU='tova';deckUI()});await pg.waitForTimeout(150);
 T('Jogador: vê os parâmetros e não vê Esvaziar',await pg.evaluate(()=>!!document.querySelector('.dk144p')&&!document.querySelector('[data-dk144z]')));
 // resetar ficha com confirmação
 await pg.evaluate(()=>{ROLE='m';SV.me='';masterUI()});await pg.waitForTimeout(300);
 await pg.evaluate(()=>document.querySelector('[data-npc141="damiao"]').click());await pg.waitForSelector('#ov:not([hidden])');
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Resetar tudo/.test(b.textContent)).click());await pg.waitForTimeout(200);
 T('Resetar ficha: segunda tela pergunta se tem certeza',await pg.evaluate(()=>!document.getElementById('ov').hidden&&/Resetar toda a ficha de Damião/.test(document.getElementById('ov').innerText)&&/Sim, resetar/.test(document.getElementById('ov').innerText)));
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Cancelar/.test(b.textContent)).click());await pg.waitForTimeout(200);
 T('Resetar ficha: Cancelar na segunda tela mantém a ficha',await pg.evaluate(()=>!!SV.fi.damiao&&SV.fi.damiao.in===9));
 await pg.evaluate(()=>document.querySelector('[data-npc141="damiao"]').click());await pg.waitForSelector('#ov:not([hidden])');
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Resetar tudo/.test(b.textContent)).click());await pg.waitForTimeout(200);
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Sim, resetar/.test(b.textContent)).click());await pg.waitForTimeout(400);
 T('Resetar ficha: confirmando, apaga',await pg.evaluate(()=>!SV.fi.damiao));
 T('Sem erros de página (baralhos)',errs.length===0,errs);}
// Jimmy: dano por cruz
{const pg=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.goto('file://'+F);await pg.waitForTimeout(600);
 T('Jimmy, o Diabo: texto fala do dano por cruz',await pg.evaluate(()=>/mais de uma cruz recebe o dano de cada uma/.test(DB.find(c=>c.n=='Jimmy, o Diabo').t)));
 await pg.evaluate(()=>{SV.fi.jimmy={co:6,fo:5,ag:6,st:6,in:6,sa:6};SV.fi.tova={co:9,fo:4,ag:4,st:4,in:4,sa:4};SV.fi.kaz={co:9,fo:4,ag:4,st:4,in:4,sa:4};fiAll();ROLE='m';homeM()});
 await pg.evaluate(()=>document.getElementById('hj').click());await pg.waitForTimeout(400);
 await pg.evaluate(()=>{const s=(i,v)=>{const e=document.getElementById(i);if(!e)return;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('ar','8');s('np','3');s('s0','jimmy');s('s1','tova');s('s2','kaz');s('t0','1');s('t1','2');s('t2','2');s('ini','0')});
 await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(800);
 for(let i=0;i<5;i++){const r=await pg.evaluate(()=>{const o=document.getElementById('ov');if(o&&!o.hidden){const b=o.querySelector('button');if(b){b.click();return 1}}return 0});if(!r)break;await pg.waitForTimeout(300)}
 const r=await pg.evaluate(()=>{const P=G.pl;P[0].x=0;P[0].y=0;P[1].x=4;P[1].y=4;P[2].x=7;P[2].y=7;P[1].hp=P[1].mhp=99;P[2].hp=P[2].mhp=99;P[1].tmpArm=0;P[2].tmpArm=0;
   G.sbb={};G.pl.forEach(q=>q.sbb=0);T108.addCell(4,1,1);T108.addCell(1,4,1);render();const N=T108.total(),h1=P[1].hp,h2=P[2].hp;document.querySelector('[data-jx="0"]').click();return {N,d1:h1-P[1].hp,d2:h2-P[2].hp,log:G.log.slice(0,8)}});
 T('Jimmy: alvo em duas cruzes leva o dano duas vezes; fora delas, nada',r.N===2&&r.d1===8&&r.d2===0,r);
 T('Jimmy: o registro diz quantas cruzes',/Tova Kjaër \(2 cruzes\)/.test(r.log.join(' ')),r.log);
 T('Sem erros de página (Jimmy)',errs.length===0,errs);}
await b.close();console.log(`\n${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
