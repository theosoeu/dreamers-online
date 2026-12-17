// 1.2.110/1.2.111 · menu principal novo (1.2.111: um botão só, Entrar): céu pelo horário, abertura só na primeira entrada da sessão, botões funcionando
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file://'+(process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html');
let ok=0,falha=0;const erros=[];
const T=(nome,c)=>{if(c){ok++;console.log('OK  ',nome)}else{falha++;console.log('FALHA',nome)}};
const b=await chromium.launch();
for(const [ceu,esperado] of [['amanhecer','amanhecer'],['dia','dia'],['pordosol','pordosol'],['noite','noite']]){
  const ctx=await b.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();
  pg.on('pageerror',e=>erros.push(String(e)));
  await pg.addInitScript(c=>localStorage.setItem('dreamers_ceu',c),ceu);
  await pg.goto(HTML);await pg.waitForTimeout(400);
  T('céu fixo '+ceu,await pg.getAttribute('.mn110','data-ceu')==esperado);
  if(ceu=='noite')T('noite tem lua e estrelas',await pg.evaluate(()=>document.querySelectorAll('.mn110 .mnst').length>20&&!document.querySelector('.mn110 .mncor')));
  else T(ceu+' tem sol com coroa',await pg.evaluate(()=>!!document.querySelector('.mn110 .mncor polygon')));
  await ctx.close();
}
const ctx=await b.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();
pg.on('pageerror',e=>erros.push(String(e)));
await pg.goto(HTML);await pg.waitForTimeout(300);
T('primeira entrada toca a abertura',(await pg.getAttribute('.mn110','class')).includes('ab'));
T('horário: 6h amanhecer, 12h dia, 18h pôr do sol, 22h noite',JSON.stringify(await pg.evaluate(()=>[6,12,18,22].map(h=>T110.mnCeuHora(new Date(2026,0,1,h,0)))))==='["amanhecer","dia","pordosol","noite"]');
T('limites: 5h, 8h, 17h e 19h',JSON.stringify(await pg.evaluate(()=>[4.99,5,7.99,8,16.99,17,18.99,19].map(h=>T110.mnCeuHora(new Date(2026,0,1,Math.floor(h),Math.round((h%1)*60))))))==='["noite","amanhecer","amanhecer","dia","dia","pordosol","pordosol","noite"]');
await pg.waitForTimeout(3600);
await pg.click('#mnceu');T('botão do céu troca para amanhecer',(await pg.getAttribute('.mn110','data-ceu'))=='amanhecer'&&(await pg.innerText('#mnceu')).includes('amanhecer'));
for(let i=0;i<4;i++)await pg.click('#mnceu');
T('volta para o automático',(await pg.innerText('#mnceu')).includes('automático'));
T('um botão só: Entrar',await pg.evaluate(()=>[...document.querySelectorAll('.mn110 button.mb')].map(b=>b.id).join())==='lgE');
await pg.click('#lgE small');await pg.waitForTimeout(300);T('Entrar (clique no subtítulo) abre a lista do modo de teste por cima do menu',await pg.isVisible('#ov [data-lgp=m]'));
await pg.click('#ov [data-lgp=tova]');await pg.waitForTimeout(300);T('entra como Tova',await pg.evaluate(()=>ROLE=='j'&&SV.me=='tova'));
await pg.click('#harc');await pg.waitForTimeout(300);T('Arcade dentro do jogo',await pg.evaluate(()=>ROLE)=='a');
await pg.evaluate(()=>{T111.lgGuarda(null);roleUI()});T('voltar ao menu não repete a abertura',!(await pg.getAttribute('.mn110','class')).includes('ab'));
await ctx.close();
const c2=await b.newContext({viewport:{width:1366,height:768}});const p2=await c2.newPage();await p2.goto(HTML);await p2.waitForTimeout(4200);
const bx=await p2.evaluate(()=>{const r=document.querySelector('#lgE').getBoundingClientRect();return [r.left,r.right,r.bottom]});
T('computador: botão centrado e dentro da tela',Math.abs((bx[0]+bx[1])/2-683)<3&&bx[2]<768);
await c2.close();await b.close();
console.log('erros de página:',erros.length?erros:'nenhum');console.log(`${ok} OK, ${falha} falha(s)`);process.exit(falha||erros.length?1:0);
