// 1.2.112 · tela inicial escolhida pelo jogador: padrão = cardback (Sonhador sem login / Mestre), manual, aleatória; tela sempre aparece; Entrar continua a sessão
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file://'+(process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html');
const SH=process.argv[3]||'';
let ok=0,falha=0;const erros=[];
const T=(nome,c)=>{if(c){ok++;console.log('OK  ',nome)}else{falha++;console.log('FALHA',nome)}};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();
pg.on('pageerror',e=>erros.push(String(e)));
await pg.goto(HTML);await pg.waitForTimeout(400);
T('sem login: Sonhador (menu do céu)',await pg.evaluate(()=>!!document.querySelector('#app .mn110[data-tela=sonhador]')));
T('botão Tela na tela inicial',(await pg.innerText('#tlTela')).includes('Sonhador'));
T('sem login não há Sair',!(await pg.$('#tlSai')));
T('12 telas embutidas (Pesadelo dia e noite)',(await pg.evaluate(()=>T112.MN_TELAS().length))===12);
// escolha manual de cada tela, sem login
const ids=await pg.evaluate(()=>T112.tlDisp(null));T('sem login escolhe entre todas as 12',ids.length===12);
for(const id of ids){if(id==='sonhador')continue;
  await pg.click('#tlTela');await pg.waitForTimeout(100);await pg.click(`#ov [data-tlv=${id}]`);await pg.waitForTimeout(1500);
  const r=await pg.evaluate(()=>{const e=document.querySelector('#app .tl112'),bt=document.querySelector('#lgE'),q=bt&&bt.getBoundingClientRect(),bar=document.querySelector('.tlbar').getBoundingClientRect(),cs=bt&&getComputedStyle(bt);
    return {t:e&&e.dataset.tela,vis:!!q&&q.width>200&&q.bottom<innerHeight&&q.top>0,txt:bt&&bt.innerText,ver:e&&e.innerText.includes('versão 1.2.117'),fr:e&&e.innerText.includes('Arquivo neste aparelho'),over:q&&bar&&q.bottom<=bar.top+2,mt:cs&&cs.marginTop}});
  T(`tela ${id}: aparece, Entrar visível, versão e frase`,r.t&&r.t.startsWith(id)&&r.vis&&/Entrar/.test(r.txt)&&r.ver&&r.fr&&r.over&&r.mt==='0px');
  if(SH)await pg.screenshot({path:`${SH}/${id}.png`});}
T('preferência guardada por identidade',await pg.evaluate(()=>JSON.parse(localStorage.getItem('dreamers_tela'))['-']==='porta'));
await pg.reload();await pg.waitForTimeout(400);T('ao recarregar, a tela escolhida volta',await pg.evaluate(()=>document.querySelector('#app .tl112').dataset.tela==='porta'));
// Entrar numa tela de cardback abre a lista do modo de teste
await pg.click('#lgE');await pg.waitForTimeout(300);T('Entrar (tela Porta) abre o modo de teste',await pg.isVisible('#ov [data-lgp=tova]'));
await pg.click('#ov [data-lgp=tova]');await pg.waitForTimeout(300);T('entra como Tova',await pg.evaluate(()=>ROLE=='j'&&SV.me=='tova'));
// cardback de Tova e o padrão
const cb=await pg.evaluate(()=>cbOf('tova'));
await pg.evaluate(()=>{ROLE=null;roleUI()});await pg.waitForTimeout(300);
T('com sessão, a tela inicial aparece (não entra direto)',await pg.evaluate(()=>!!document.querySelector('#app .mn110,#app .tl112')&&ROLE==null));
T('padrão do jogador = cardback dele ('+cb+')',await pg.evaluate(c=>(document.querySelector('#app [data-tela]').dataset.tela||'').startsWith(c),cb));
T('frase e Entrar dizem quem está conectado',(await pg.innerText('#app')).includes('Conectado como Tova')&&(await pg.innerText('#lgE')).includes('Continuar como Tova'));
T('com sessão há Sair',!!(await pg.$('#tlSai')));
await pg.click('#lgE');await pg.waitForTimeout(300);T('Entrar continua como Tova sem pedir código',await pg.evaluate(()=>ROLE=='j'&&SV.me=='tova'&&document.querySelector('#ov').hidden));
// jogador escolhe só entre os cardbacks que tem; libera um e escolhe
await pg.evaluate(()=>{SV.cbu=SV.cbu||{};SV.cbu.tova=['inverno'];save();ROLE=null;roleUI()});await pg.waitForTimeout(200);
const dj=await pg.evaluate(()=>T112.tlDisp(T112.tlQuem()));T('jogador: Sonhador, Outono e os liberados',JSON.stringify(dj)===JSON.stringify(['sonhador','outono','inverno']));
await pg.click('#tlTela');await pg.waitForTimeout(100);
T('lista do jogador sem telas bloqueadas',await pg.evaluate(()=>!document.querySelector('#ov [data-tlv=porta]')&&!!document.querySelector('#ov [data-tlv=inverno]')));
await pg.click('#ov [data-tlv=inverno]');await pg.waitForTimeout(300);T('jogador escolhe Inverno',await pg.evaluate(()=>document.querySelector('#app .tl112').dataset.tela==='inverno'));
T('jogador com cardback Inverno escolhido: o padrão vira Inverno',await pg.evaluate(()=>{T112.tlGuardaPref(T112.tlQuem(),'auto');SV.cb=SV.cb||{};SV.cb.tova='inverno';save();roleUI();return document.querySelector('#app [data-tela]').dataset.tela==='inverno'&&/Tela: Inverno/.test(document.querySelector('#tlTela').innerText)}));
await pg.click('#lgE');await pg.waitForTimeout(300);await pg.click('#harc');await pg.waitForTimeout(300);await pg.click('#hrole');await pg.waitForTimeout(300);
T('voltar do Arcade leva ao início da Tova (não à tela inicial)',await pg.evaluate(()=>ROLE==='j'&&!!document.querySelector('#ptsv')&&!document.querySelector('#app [data-tela]')));
await pg.evaluate(()=>{ROLE=null;roleUI()});
T('Pesadelo: noite às 22h, dia às 12h',await pg.evaluate(()=>{const o=mnCeuHora;mnCeuHora=()=>'noite';const a=T112.tlVar('pesadelo');mnCeuHora=()=>'dia';const b=T112.tlVar('pesadelo');mnCeuHora=o;return a==='pesadelo_noite'&&b==='pesadelo_dia'}));
// aleatória
await pg.click('#tlTela');await pg.click('#ov [data-tlv=aleatoria]');await pg.waitForTimeout(200);
const vs=new Set();for(let i=0;i<12;i++){vs.add(await pg.evaluate(()=>{roleUI();return document.querySelector('#app [data-tela]').dataset.tela}))}
T('aleatória sorteia entre as do jogador ('+[...vs].join(',')+')',vs.size>=2&&[...vs].every(x=>['sonhador','outono','inverno'].includes(x)));
T('aleatória não muda ao redimensionar',await pg.evaluate(async()=>{const a=document.querySelector('#app [data-tela]').dataset.tela;mnUI(false);return document.querySelector('#app [data-tela]').dataset.tela===a}));
// Sair pela tela inicial
await pg.click('#tlSai');await pg.waitForTimeout(200);await pg.click('#ov button >> text=Sair');await pg.waitForTimeout(300);
T('Sair volta para a tela de quem não entrou (Porta, escolhida antes)',await pg.evaluate(()=>!T111.lgSes()&&document.querySelector('#app [data-tela]').dataset.tela==='porta'));
// Mestre: padrão Sonhador, escolhe qualquer uma
await pg.click('#lgE');await pg.waitForTimeout(200);await pg.click('#ov [data-lgp=m]');await pg.waitForTimeout(200);
const inp=await pg.$('#ov input');if(inp){await inp.fill('7901');await pg.keyboard.press('Enter')}await pg.waitForTimeout(400);
T('entra como Mestre',await pg.evaluate(()=>ROLE)=='m');
await pg.evaluate(()=>{ROLE=null;roleUI()});await pg.waitForTimeout(200);
T('Mestre: padrão Sonhador',await pg.evaluate(()=>document.querySelector('#app [data-tela]').dataset.tela==='sonhador'));
T('Mestre escolhe entre todas',(await pg.evaluate(()=>T112.tlDisp(T112.tlQuem()).length))===12);
await ctx.close();
// computador e telefone pequeno: tela inteira cabe
for(const [w,h] of [[1366,768],[320,568]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.on('pageerror',e=>erros.push(String(e)));
 await p.addInitScript(()=>localStorage.setItem('dreamers_tela',JSON.stringify({'-':'tempestuosa'})));await p.goto(HTML);await p.waitForTimeout(2500);
 const r=await p.evaluate(()=>{const d=document.querySelector('.tl112 .tlbd').getBoundingClientRect(),q=document.querySelector('#lgE').getBoundingClientRect();return [d.left,d.right,d.bottom,q.bottom,(q.left+q.right)/2]});
 T(`${w}×${h}: tela cabe, centrada, Entrar visível`,r[0]>=-1&&r[1]<=w+1&&r[2]<=h&&r[3]<h&&Math.abs(r[4]-w/2)<4);
 if(SH)await p.screenshot({path:`${SH}/tempestuosa_${w}.png`});await c.close()}
await b.close();
console.log('erros de página:',erros.length?erros:'nenhum');console.log(`${ok} OK, ${falha} falha(s)`);process.exit(falha||erros.length?1:0);
