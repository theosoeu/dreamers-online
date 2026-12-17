// 1.2.115 · botão Pular (canto superior direito) e tema da tela em todas as telas de nuvens
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file://'+(process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html');
const SH=process.argv[3]||'';
let ok=0,falha=0;const erros=[];
const T=(nome,c,x)=>{if(c){ok++;console.log('OK  ',nome)}else{falha++;console.log('FALHA',nome,x===undefined?'':JSON.stringify(x))}};
const b=await chromium.launch();
for(const [w,h] of [[390,844],[1440,900]]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});const pg=await ctx.newPage();pg.on('pageerror',e=>erros.push(String(e)));
 await pg.addInitScript(()=>localStorage.setItem('dreamers_tela',JSON.stringify({'-':'tempestuosa'})));
 await pg.goto(HTML);await pg.waitForTimeout(400);
 const bt=await pg.evaluate(()=>{const e=document.getElementById('tlPula');if(!e)return null;const r=e.getBoundingClientRect();return [r.right,r.top]});
 T(`${w}×${h}: botão Pular no canto superior direito`,bt&&bt[0]>w-20&&bt[1]<20,bt);
 const y0=await pg.evaluate(()=>getComputedStyle(document.querySelector('#app .tl112 [class$="-wd"]')).transform);
 await pg.click('#tlPula');await pg.waitForTimeout(150);
 const r=await pg.evaluate(()=>({pulo:document.querySelector('#app .tl112').classList.contains('pulo'),bt:!!document.getElementById('tlPula'),mn:getComputedStyle(document.querySelector('#app .tl112 [class$="-mn"]')).opacity,tf:getComputedStyle(document.querySelector('#app .tl112 [class$="-wd"]')).transform}));
 T(`${w}×${h}: Pular mostra a tela pronta (menu visível, câmera no fim) e o botão some`,r.pulo&&!r.bt&&+r.mn>.99&&r.tf!==y0,r);
 if(SH)await pg.screenshot({path:`${SH}/pula_${w}.png`});
 await ctx.close()}
// Sonhador: Pular tira a abertura; sem abertura (2ª vez na sessão) não há botão
{const ctx=await b.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();pg.on('pageerror',e=>erros.push(String(e)));
 await pg.goto(HTML);await pg.waitForTimeout(300);
 T('Sonhador: botão Pular durante a abertura',!!(await pg.$('#tlPula')));
 await pg.click('#tlPula');await pg.waitForTimeout(150);
 T('Sonhador: Pular encerra a abertura',await pg.evaluate(()=>!document.querySelector('.mn110').classList.contains('ab')&&getComputedStyle(document.querySelector('.mn110 .mrv')).opacity==='1'));
 await pg.evaluate(()=>roleUI());T('Sonhador sem abertura: sem botão',!(await pg.$('#tlPula')));
 // some sozinho
 await pg.evaluate(()=>{T112.tlGuardaPref(null,'rei');TL.cur=null;roleUI()});await pg.waitForTimeout(8300);
 T('o botão some sozinho depois da abertura',!(await pg.$('#tlPula')));
 // tema em todas as telas de nuvens
 await pg.evaluate(()=>{SV.cbu={tova:CBK.map(c=>c.id)};SV.cb=SV.cb||{};SV.cb.tova='outono';save()});
 await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.waitForTimeout(300);
 await pg.evaluate(()=>{T112.tlGuardaPref(T112.tlQuem(),'outono');TL.cur=null;home()});await pg.waitForTimeout(300);
 const telas=[['#hpers','Personagens'],['#hc','Coleção']];
 await pg.click('#hpers');await pg.waitForTimeout(200);
 T('Personagens com o tema escuro do Outono',await pg.evaluate(()=>document.documentElement.dataset.tela==='outono'&&getComputedStyle(document.querySelector('#app>.st')).color==='rgb(252, 227, 208)'));
 await pg.click('#hc');await pg.waitForTimeout(400);
 const c=await pg.evaluate(()=>{const st=document.querySelector('#app>.st'),cs=getComputedStyle(st);return {cls:st.className,t:document.documentElement.dataset.tela,f:!!document.getElementById('inFundo'),bg:cs.backgroundColor,col:cs.color,bd:cs.borderTopColor}});
 T('Coleção (tela de nuvens) também com o tema: fundo da cena e painel claro do Outono',c.t==='outono'&&c.f&&c.bg.startsWith('rgba(252, 237, 230')&&c.col==='rgb(58, 7, 18)'&&c.bd==='rgb(139, 33, 44)',c);
 if(SH)await pg.screenshot({path:`${SH}/colecao_outono.png`,fullPage:false});
 for(const f of ['saveUI','deckUI','iUI']){const r=await pg.evaluate(f=>{try{window[f]&&window[f]()}catch(e){return 'erro '+e.message}const st=document.querySelector('#app>.st');return st?[st.className,document.documentElement.dataset.tela,!!document.getElementById('inFundo')]:null},f);
   if(Array.isArray(r))T(`${f}: tema e fundo`,r[1]==='outono'&&r[2],r);if(SH)await pg.screenshot({path:`${SH}/${f}_outono.png`})}
 await ctx.close()}
await b.close();
console.log('erros de página:',erros.length?erros:'nenhum');console.log(`${ok} OK, ${falha} falha(s)`);process.exit(falha||erros.length?1:0);
