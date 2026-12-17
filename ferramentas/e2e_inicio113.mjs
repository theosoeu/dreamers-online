// 1.2.113 · o início (menu principal) usa as cores e o fundo da tela inicial escolhida
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file://'+(process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html');
const SH=process.argv[3]||'';
let ok=0,falha=0;const erros=[];
const T=(nome,c,x)=>{if(c){ok++;console.log('OK  ',nome)}else{falha++;console.log('FALHA',nome,x===undefined?'':JSON.stringify(x))}};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();pg.on('pageerror',e=>erros.push(String(e)));
await pg.goto(HTML);await pg.waitForTimeout(400);
await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.waitForTimeout(300);
T('Sonhador: início com o visual de sempre',await pg.evaluate(()=>!document.documentElement.dataset.tela&&!document.getElementById('inFundo')));
const telas=['pesadelo','devaneio','fantasma','primavera','rei','verao','tempestuosa','outono','marechal','inverno','porta'];
for(const id of telas){
 await pg.evaluate(id=>{T112.tlGuardaPref(T112.tlQuem(),id);TL.cur=null;ROLE=null;roleUI()},id);await pg.waitForTimeout(150);
 // jogador só escolhe cardbacks liberados: libera todos para o teste
 if(!(await pg.evaluate(id=>document.querySelector('#app [data-tela]').dataset.tela.startsWith(id),id))){await pg.evaluate(id=>{SV.cbu=SV.cbu||{};SV.cbu.tova=CBK.map(c=>c.id);save();T112.tlGuardaPref(T112.tlQuem(),id);TL.cur=null;roleUI()},id);await pg.waitForTimeout(150)}
 await pg.click('#lgE');await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{const f=document.getElementById('inFundo'),hm=document.querySelector('#app>.st.hm'),cs=getComputedStyle(hm);return {t:document.documentElement.dataset.tela||'',f:!!f,h1:f?f.querySelectorAll('h1').length:-1,lg:f?f.querySelectorAll('#lgE,button').length:-1,dr:f?/DREAMERS/.test(f.textContent):true,bg:cs.backgroundColor,ink:cs.color}});
 T(`${id}: início com fundo e cores da tela (sem título nem menu no fundo)`,r.t.startsWith(id)&&r.f&&r.h1===0&&r.lg===0&&!r.dr&&r.bg!=='rgba(0, 0, 0, 0)',r);
 if(SH)await pg.screenshot({path:`${SH}/inicio_${id}.png`});
}
await pg.click('#hpers');await pg.waitForTimeout(200);T('Personagens também usa o tema',await pg.evaluate(()=>document.documentElement.dataset.tela==='porta'&&!!document.getElementById('inFundo')));
await pg.click('#hm');await pg.waitForTimeout(200);
await pg.click('#hct');await pg.waitForTimeout(400).catch(()=>{});
T('fora do início (Campanha Textual) o tema sai',await pg.evaluate(()=>!document.documentElement.dataset.tela&&!document.getElementById('inFundo')),await pg.evaluate(()=>document.querySelector('#app').firstElementChild&&document.querySelector('#app').firstElementChild.className));
await pg.evaluate(()=>{const x=document.querySelector('#ctExit');if(x)x.click()});await pg.waitForTimeout(300);
await pg.click('#harc');await pg.waitForTimeout(300);T('Arcade usa o tema',await pg.evaluate(()=>ROLE==='a'&&document.documentElement.dataset.tela==='porta'));
await pg.click('#hrole');await pg.waitForTimeout(300);await pg.click('#hexit');await pg.waitForTimeout(200);await pg.click('#ov button >> text=Sair');await pg.waitForTimeout(300);
T('tela inicial: sem tema do início',await pg.evaluate(()=>!document.documentElement.dataset.tela&&!document.getElementById('inFundo')&&!!document.querySelector('#app [data-tela]')));
await ctx.close();
const c2=await b.newContext({viewport:{width:1366,height:768}});const p2=await c2.newPage();p2.on('pageerror',e=>erros.push(String(e)));
await p2.addInitScript(()=>{localStorage.setItem('dreamers_tela',JSON.stringify({'m':'inverno'}))});
await p2.goto(HTML);await p2.waitForTimeout(300);await p2.click('#lgE');await p2.click('#ov [data-lgp=m]');await p2.fill('#mpw','7901');await p2.click('#ov [data-ok]');await p2.waitForTimeout(500);
T('Mestre com Inverno: início do Mestre com o tema, fundo cobre a janela',await p2.evaluate(()=>{const r=document.querySelector('#inFundo .inb').getBoundingClientRect();return ROLE==='m'&&(document.documentElement.dataset.tela||'').startsWith('inverno')&&r.left<=1&&r.right>=1365&&r.top<=1&&r.bottom>=767}));
if(SH)await p2.screenshot({path:`${SH}/inicio_mestre_pc.png`});
await b.close();
console.log('erros de página:',erros.length?erros:'nenhum');console.log(`${ok} OK, ${falha} falha(s)`);process.exit(falha||erros.length?1:0);
