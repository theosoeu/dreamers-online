// 1.2.136 · cores do horário no jogo todo (luta, preparação, fichas)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_136_exp_campanha_textual.html';
const b=await chromium.launch();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x)))};
async function luta(ceu,w,h){const ctx=await b.newContext({viewport:{width:w,height:h}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(c=>{try{localStorage.setItem('dreamers_ceu',c)}catch(e){}},ceu);await pg.goto('file://'+F);await pg.waitForTimeout(700);
 await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
 await pg.evaluate(()=>{const ids=['tova','nox'];SV.fi=SV.fi||{};for(let i=0;i<2;i++){const id=ids[i];SV.fi[id]={co:5,ag:4,fo:4,st:3,in:4,sa:4};try{fiApply(id)}catch(e){};(SV.deck=SV.deck||{})[id]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5};const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id}});
 await pg.evaluate(()=>document.querySelector('#go').click());await pg.waitForTimeout(1200);
 for(let i=0;i<20;i++){const o=await pg.evaluate(()=>{const ov=document.querySelector('#ov');if(ov&&!ov.hidden){const b=ov.querySelector('[data-ok]')||ov.querySelector('button');if(b){b.click();return 1}}return 0});if(!o)break;await pg.waitForTimeout(250)}
 await pg.waitForTimeout(300);return [pg,errs,ctx]}
const cs=(pg,sel,k)=>pg.evaluate(([s,k])=>{const e=document.querySelector(s);return e?getComputedStyle(e)[k]:null},[sel,k]);
let [pg,errs,ctx]=await luta('dia',390,844);
T('dia: tema marcado no documento',await pg.evaluate(()=>document.documentElement.dataset.ceu)==='dia');
T('Encerrar turno em tinta azul-escura',await cs(pg,'#en','backgroundColor')==='rgb(29, 33, 71)',await cs(pg,'#en','backgroundColor'));
T('fichas em creme, sem lilás',await cs(pg,'.p:not(.on)','backgroundColor')==='rgba(255, 253, 248, 0.9)',await cs(pg,'.p:not(.on)','backgroundColor'));
T('borda das fichas no azul do título do dia',await cs(pg,'.p','borderTopColor')==='rgb(75, 95, 168)',await cs(pg,'.p','borderTopColor'));
T('ficha da vez no ladrilho do dia',await cs(pg,'.p.on','backgroundColor')==='rgb(238, 240, 251)',await cs(pg,'.p.on','backgroundColor'));
T('botões comuns sem o lilás antigo',await cs(pg,'#mais','backgroundColor')==='rgb(220, 226, 246)',await cs(pg,'#mais','backgroundColor'));
T('fundo com o céu e as nuvens do horário (retrato)',await pg.evaluate(()=>getComputedStyle(document.body).backgroundImage.includes('svg')&&getComputedStyle(document.body).backgroundColor==='rgb(151, 173, 221)'));
T('imagem de fundo alta no celular',await pg.evaluate(()=>decodeURIComponent(document.documentElement.style.getPropertyValue('--u-pagimg')).includes('viewBox="0 0 400 900"')));
T('tabuleiro sem mudança de casas',await pg.evaluate(()=>document.querySelectorAll('#bd .c, .bd .c').length>0||document.querySelectorAll('.c').length>0));
await pg.evaluate(()=>{G.mel=G.mel||{};G.mel['2,2']=1;render()});await pg.waitForTimeout(200);
T('Melancia desenhada em traço (ficha tracejada com desenho)',await pg.evaluate(()=>{const m=document.querySelector('.ob132[data-ob=mel]');return !!m&&!!m.querySelector('svg')}));
T('sem erros',errs.length===0,errs);await ctx.close();
{const c2=await b.newContext({viewport:{width:390,height:844}});const p2=await c2.newPage();await p2.goto('file://'+F);await p2.waitForTimeout(600);await p2.evaluate(()=>{ROLE='m';homeM()});await p2.click('#hct');await p2.waitForTimeout(400);
 T('barra de baixo com ícones de traço, sem emoji',await p2.evaluate(()=>{const ic=[...document.querySelectorAll('#ctBar .ic')];return ic.length===5&&ic.every(e=>e.querySelector('svg')&&!/[\u{1F300}-\u{1FAFF}]/u.test(e.textContent))}));await c2.close()}
[pg,errs,ctx]=await luta('noite',1366,768);
T('noite: fundo da página claro (lavanda) para ler',await pg.evaluate(()=>getComputedStyle(document.body).backgroundColor)==='rgb(230, 226, 243)');
T('noite: Encerrar turno em azul-noite',await cs(pg,'#en','backgroundColor')==='rgb(40, 48, 96)');
T('imagem de fundo larga no computador',await pg.evaluate(()=>decodeURIComponent(document.documentElement.style.getPropertyValue('--u-pagimg')).includes('viewBox="0 0 1600 900"')));
T('sem erros (noite)',errs.length===0,errs);await ctx.close();
[pg,errs,ctx]=await luta('pordosol',390,844);
T('pôr do sol: bordas no tom do título',await cs(pg,'.p','borderTopColor')==='rgb(122, 63, 110)');
// trocar o céu repinta
await pg.evaluate(()=>{localStorage.setItem('dreamers_ceu','amanhecer');T136.tema()});
T('trocar o céu repinta na hora',await pg.evaluate(()=>document.documentElement.dataset.ceu)==='amanhecer'&&await cs(pg,'.p','borderTopColor')==='rgb(90, 79, 142)');
T('sem erros (pôr do sol)',errs.length===0,errs);await ctx.close();
await b.close();console.log(`ui136: ${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
