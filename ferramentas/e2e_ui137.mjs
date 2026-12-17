// 1.2.137 · nenhum emoji visível: telas da Campanha (todas as abas), luta, preparação e menu; ícones de traço nos lugares certos
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_137_exp_campanha_textual.html';
const b=await chromium.launch();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x).slice(0,300)))};
const EMO=()=>{const re=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||e.closest('script,style'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||!e.offsetParent&&cs.position!=='fixed')continue;if(re.test(n.textContent))out.push(n.textContent.trim().slice(0,40))}
 document.querySelectorAll('option').forEach(o=>{if(re.test(o.textContent))out.push('option:'+o.textContent.slice(0,30))});return out};
const ctx=await b.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(700);
T('menu inicial sem emoji',(await pg.evaluate(EMO)).length===0,await pg.evaluate(EMO));
T('Relatar problema com bandeira de traço',await pg.evaluate(()=>{const b=document.querySelector('#sisBt');return !b||!!b.querySelector('svg.i137')}));
await pg.evaluate(()=>{ROLE='m';homeM()});await pg.click('#hct');await pg.waitForTimeout(400);
const grupos=await pg.evaluate(()=>[...document.querySelectorAll('#ctBar [data-ctg]')].map(b=>b.dataset.ctg));
let ruins=[];
for(const g of grupos){await pg.evaluate(g=>document.querySelector('#ctBar [data-ctg='+g+']').click(),g);await pg.waitForTimeout(300);
 const subs=await pg.evaluate(()=>[...document.querySelectorAll('#ctSub button')].filter(b=>b.offsetParent).map(b=>b.dataset.ctv));
 for(const v of subs){await pg.evaluate(v=>document.querySelector('#ctSub [data-ctv='+v+']').click(),v);await pg.waitForTimeout(250);const e=await pg.evaluate(EMO);if(e.length)ruins.push(g+'/'+v+': '+e.join(' | '))}}
T('nenhuma aba da Campanha mostra emoji',ruins.length===0,ruins);
await pg.evaluate(()=>{document.querySelector('#ctBar [data-ctg=mundo]').click();document.querySelector('#ctSub [data-ctv=map]').click()});await pg.waitForTimeout(400);
T('legenda do mapa: estrela de traço na Capital',await pg.evaluate(()=>{const l=document.querySelector('.lgc1');return !l||!!l.querySelector('svg.i137')}));
await ctx.close();
// luta
const c2=await b.newContext({viewport:{width:390,height:844}});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));
await p2.goto('file://'+F);await p2.waitForTimeout(600);await p2.click('#lgE');await p2.click('#ov [data-lgp=tova]');await p2.click('#harc');await p2.waitForTimeout(250);
T('arcade sem emoji',(await p2.evaluate(EMO)).length===0,await p2.evaluate(EMO));
await p2.click('#hj');await p2.waitForTimeout(300);
T('preparação sem emoji (✓ virou "com ficha")',(await p2.evaluate(EMO)).length===0,await p2.evaluate(EMO));
await p2.evaluate(()=>{const ids=['tova','nox'];SV.fi=SV.fi||{};for(let i=0;i<2;i++){const id=ids[i];SV.fi[id]={co:5,ag:4,fo:4,st:3,in:4,sa:4};try{fiApply(id)}catch(e){};(SV.deck=SV.deck||{})[id]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5};const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id}});
await p2.evaluate(()=>document.querySelector('#go').click());await p2.waitForTimeout(1200);
for(let i=0;i<20;i++){const o=await p2.evaluate(()=>{const ov=document.querySelector('#ov');if(ov&&!ov.hidden){const b=ov.querySelector('[data-ok]')||ov.querySelector('button');if(b){b.click();return 1}}return 0});if(!o)break;await p2.waitForTimeout(250)}
await p2.evaluate(()=>{G.mel=G.mel||{};G.mel['2,2']={n:3};G.nv=G.nv||{};G.nv['3,3']=1;render()});await p2.waitForTimeout(300);
T('luta sem emoji (melancia e nuvem desenhadas)',(await p2.evaluate(EMO)).length===0,await p2.evaluate(EMO));
T('sem erros',errs.length===0,errs);await c2.close();
await b.close();console.log(`ui137: ${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
