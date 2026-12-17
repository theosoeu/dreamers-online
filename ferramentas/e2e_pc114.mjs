// 1.2.114 · versões para PC: janela deitada usa a tela _pc; em pé, a de celular; troca ao girar/redimensionar; início usa o fundo _pc
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file://'+(process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html');
const SH=process.argv[3]||'';
let ok=0,falha=0;const erros=[];
const T=(nome,c,x)=>{if(c){ok++;console.log('OK  ',nome)}else{falha++;console.log('FALHA',nome,x===undefined?'':JSON.stringify(x))}};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:900}});const pg=await ctx.newPage();pg.on('pageerror',e=>erros.push(String(e)));
await pg.goto(HTML);await pg.waitForTimeout(300);
T('12 telas para PC embutidas (Pesadelo dia e noite)',(await pg.evaluate(()=>T112.MN_PC().length))===12);
const ids=['pesadelo','devaneio','fantasma','primavera','rei','verao','tempestuosa','outono','marechal','inverno','porta'];
for(const id of ids){
 await pg.evaluate(id=>{T112.tlGuardaPref(null,id);TL.cur=null;roleUI()},id);await pg.waitForTimeout(id===ids[0]?200:120);
 const r=await pg.evaluate(()=>{const e=document.querySelector('#app .tl112'),d=e.querySelector('.tlbd').getBoundingClientRect(),q=document.querySelector('#lgE').getBoundingClientRect(),bar=document.querySelector('.tlbar').getBoundingClientRect();
   return {t:e.dataset.tela,dw:Math.round(d.width),l:d.left,r:d.right,bt:d.bottom,qb:q.bottom,qc:(q.left+q.right)/2,qw:q.width,barT:bar.top,ver:/versão 1\.2\.117/.test(e.innerText)}});
 T(`${id}: versão PC, cabe na janela, Entrar visível no centro`,r.t.startsWith(id)&&r.t.endsWith('_pc')&&r.l>=-1&&r.r<=1441&&r.bt<=900&&r.qb<r.barT+2&&Math.abs(r.qc-720)<6&&r.qw>200&&r.ver,r);
 if(SH){await pg.waitForTimeout(6500);await pg.screenshot({path:`${SH}/pc_${id}.png`})}
}
await pg.setViewportSize({width:390,height:844});await pg.waitForTimeout(400);
T('janela em pé: troca para a versão de celular',await pg.evaluate(()=>document.querySelector('#app .tl112').dataset.tela==='porta'));
await pg.setViewportSize({width:1280,height:720});await pg.waitForTimeout(400);
T('deitada de novo: volta para a de PC',await pg.evaluate(()=>document.querySelector('#app .tl112').dataset.tela==='porta_pc'));
await pg.click('#lgE');await pg.click('#ov [data-lgp=m]');await pg.fill('#mpw','7901');await pg.click('#ov [data-ok]');await pg.waitForTimeout(400);
await pg.evaluate(()=>{T112.tlGuardaPref(T112.tlQuem(),'porta');TL.cur=null;home()});await pg.waitForTimeout(300);
T('início do Mestre com o fundo de PC e o tema da Porta',await pg.evaluate(()=>{const d=document.querySelector('#inFundo .inb');return document.documentElement.dataset.tela==='porta_pc'&&d&&d.dataset.w==='1440'&&getComputedStyle(document.querySelector('#app>.st.hm')).color==='rgb(243, 233, 184)'}));
if(SH)await pg.screenshot({path:`${SH}/pc_inicio_mestre.png`});
await pg.setViewportSize({width:390,height:844});await pg.waitForTimeout(400);
T('início: em pé troca o fundo para o de celular',await pg.evaluate(()=>document.documentElement.dataset.tela==='porta'&&document.querySelector('#inFundo .inb').dataset.w==='390'));
await b.close();
console.log('erros de página:',erros.length?erros:'nenhum');console.log(`${ok} OK, ${falha} falha(s)`);process.exit(falha||erros.length?1:0);
