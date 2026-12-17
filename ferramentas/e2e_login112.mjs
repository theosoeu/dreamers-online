// 1.2.111 · entrada por código: tela com um botão só, códigos de personagem e de Mestre, Acessos, Sair, Arcade dentro do jogo, modo de teste local
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';let IP='10.0.0.1';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,300)))};
const b=await chromium.launch();const errs=[];
async function novo(){const c=await b.newContext({viewport:{width:390,height:844}});await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://dreamers.test'});const pg=await c.newPage();
 pg.on('pageerror',e=>errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 await pg.route('https://dreamers.test/**',async r=>{const q=r.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?IP:(h[n.toLowerCase()]||''),q.postData()||'');return r.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
  return r.fulfill({status:200,contentType:'text/html',body:HTML})});
 await pg.goto('https://dreamers.test/');await pg.waitForTimeout(500);return pg}
const sim=async pg=>{await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(250)};
const entrar=async(pg,cod)=>{await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',cod);await pg.click('#ov [data-lg=ok]');await pg.waitForTimeout(250)};
const btns=pg=>pg.evaluate(()=>[...document.querySelectorAll('#app button')].map(x=>x.id+':'+x.textContent.trim()));
const abrirAcessos=async pg=>{await pg.click('#hct');await pg.waitForTimeout(300);await pg.evaluate(()=>document.querySelector('#ctBar [data-ctg=mestre]').click());await pg.evaluate(()=>document.querySelector('#ctSub [data-ctv=acs]').click());await pg.waitForTimeout(400)};
const linha=(pg,id)=>pg.evaluate(id=>{const e=document.querySelector('#ctAcsB [data-acs='+id+']');return e?e.innerText.replace(/\s+/g,' '):null},id);

// ---------- 1) Mestre, primeira vez, com a senha do servidor ----------
const A=await novo();
let bs=await btns(A);T('tela inicial: Entrar, Céu, Tela (e Pular durante a abertura)',bs.filter(x=>!x.startsWith('tlPula')).length===3&&bs[0].startsWith('lgE:Entrar')&&bs[1].startsWith('mnceu')&&bs[2].startsWith('tlTela:Tela: Sonhador'),bs);
await entrar(A,'KAR7-MEX4-TUNA');T('código errado: mensagem no modal',/não reconhecido/.test(await A.textContent('#lger')));
await A.fill('#lgc',S);await A.click('#ov [data-lg=ok]');await A.waitForTimeout(250);
T('confirma "Entrar como Mestre?"',/Entrar como Mestre\?/.test(await A.textContent('#ov h3')));
await sim(A);
T('entrou como Mestre',await A.evaluate(()=>ROLE)==='m');
T('senha do servidor fica só nesta aba',await A.evaluate(()=>!localStorage.getItem('dreamers.sessao')&&!!sessionStorage.getItem('dreamers.sessao')));
bs=await btns(A);T('início do Mestre tem Arcade e Sair',bs.includes('harc:Arcade')&&bs.includes('hrole:Sair'),bs);
T('Arcade vem antes de Sair',bs.indexOf('harc:Arcade')<bs.indexOf('hrole:Sair'));
await abrirAcessos(A);
T('aba Acessos no grupo Mestre',await A.evaluate(()=>!document.querySelector('#ctAcs').hidden));
T('linha do Mestre e de cada jogável do jogo (inclusive os que o servidor ainda não lista)',await A.evaluate(()=>document.querySelectorAll('#ctAcsB [data-acs]').length===JOG().length+1&&!!document.querySelector('#ctAcsB [data-acs=apotecario]')));
T('aviso da senha de recuperação',/senha do servidor/.test(await A.textContent('#ctAcsB')));
T('Dyuran sem código',/Sem código/.test(await linha(A,'dyuran')));
await A.click('#ctAcsB [data-acg=mestre]');await A.waitForTimeout(400);
const CM=await A.evaluate(()=>(JSON.parse(localStorage.getItem('dreamers.codigos'))||{}).mestre.c);
T('código de Mestre gerado e mostrado',/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(CM)&&(await linha(A,'mestre')).includes(CM),CM);
T('sessão passa a usar o token (fica no aparelho)',await A.evaluate(()=>{const s=JSON.parse(localStorage.getItem('dreamers.sessao'));return s&&s.tipo==='m'&&/^[a-f0-9]{48}$/.test(s.k)&&NV.pw===s.k&&!sessionStorage.getItem('dreamers.sessao')}));
await A.click('#ctAcsB [data-acg=dyuran]');await A.waitForTimeout(400);
const CD=await A.evaluate(()=>JSON.parse(localStorage.getItem('dreamers.codigos')).dyuran.c);
T('código do Dyuran gerado',/^[A-Z0-9-]{14}$/.test(CD)&&/ainda não usado/.test(await linha(A,'dyuran')),await linha(A,'dyuran'));
await A.click('#ctAcsB [data-acc=dyuran]');await A.waitForTimeout(200);
T('Copiar põe o código na área de transferência',await A.evaluate(()=>navigator.clipboard.readText())===CD);
await A.click('#ctAcsB [data-acg=kaz]');await A.waitForTimeout(400);
const CK=await A.evaluate(()=>JSON.parse(localStorage.getItem('dreamers.codigos')).kaz.c);
await A.click('#ctAcsB [data-acg=apotecario]');await A.waitForTimeout(400);const CAP=await A.evaluate(()=>JSON.parse(localStorage.getItem('dreamers.codigos')).apotecario.c);

// ---------- 2) jogador ----------
const P=await novo();
await entrar(P,CD.toLowerCase());T('confirma "Entrar como Dyuran?"',/Entrar como Dyuran Tan\?/.test(await P.textContent('#ov h3')));
await sim(P);
T('entrou como Dyuran com a chave',await P.evaluate(()=>ROLE==='j'&&SV.me==='dyuran'&&/^[a-f0-9]{48}$/.test(pvChave('dyuran'))));
bs=await btns(P);T('início do jogador tem Arcade e Sair',bs.includes('harc:Arcade')&&bs.includes('hexit:Sair'),bs);
await P.reload();await P.waitForTimeout(700);
T('recarregar (1.2.112): a tela inicial aparece e diz quem está conectado',await P.evaluate(()=>ROLE===null&&!!document.querySelector('#app [data-tela]')&&/Conectado como Dyuran/.test(document.querySelector('#app').innerText)));
await P.click('#lgE');await P.waitForTimeout(400);
T('Entrar continua como Dyuran sem pedir código (com Arcade)',await P.evaluate(()=>ROLE==='j'&&SV.me==='dyuran'&&document.querySelector('#ov').hidden&&!!document.querySelector('#harc')));
await P.evaluate(async()=>{SV.pts.dyuran=(SV.pts.dyuran||0)+3;await nvPushNow(['dyuran'])});
T('gravação da própria fatia aceita pelo site (com a chave)',(M.get('p:dyuran')||{}).por==='j',M.get('p:dyuran'));
await P.click('#harc');await P.waitForTimeout(250);T('Arcade a partir do jogador',await P.evaluate(()=>ROLE)==='a'&&!!(await P.$('#nvda')));
await P.click('#hrole');await P.waitForTimeout(300);T('voltar do Arcade: início do Dyuran de novo',await P.evaluate(()=>ROLE==='j'&&!!document.querySelector('#ptsv')));
await P.evaluate(()=>T111.lgVer(0));await P.waitForTimeout(200);T('conferência com código válido: continua',await P.evaluate(()=>ROLE)==='j');
T('Acessos mostra último uso',/último uso/.test(await (async()=>{await A.click('#ctAcsB [data-acl]');await A.waitForTimeout(300);return linha(A,'dyuran')})()));
// revogar derruba o aparelho; durante uma luta, espera a luta acabar
await A.click('#ctAcsB [data-acr=dyuran]');await sim(A);await A.waitForTimeout(300);
T('Dyuran revogado na lista',/Sem código/.test(await linha(A,'dyuran')));
await P.evaluate(()=>{G={fake:1}});await P.evaluate(()=>T111.lgVer(0));await P.waitForTimeout(200);
T('em luta: não expulsa na hora',await P.evaluate(()=>ROLE==='j'&&!!T111.LG().pend));
await P.evaluate(()=>{G=null;T111.lgExpulsa(T111.LG().pend)});await P.waitForTimeout(300);
T('depois da luta: volta à tela inicial com o aviso',await P.evaluate(()=>ROLE===null&&!!document.querySelector('.mn110 .lgaviso')&&/revogou/.test(document.querySelector('.lgaviso').textContent)));
T('sessão e chave apagadas do aparelho',await P.evaluate(()=>!localStorage.getItem('dreamers.sessao')&&!pvChave('dyuran')&&!SV.me));
await entrar(P,CD);T('código revogado não entra',/não reconhecido/.test(await P.textContent('#lger')));
await P.click('#ov [data-lg=no]');await entrar(P,CAP);await sim(P);T('personagem que o servidor não lista (Apotecário) entra com código',await P.evaluate(()=>ROLE==='j'&&SV.me==='apotecario'));
await P.click('#hexit');await sim(P);
// Sair do jogador
await entrar(P,CK);await sim(P);T('entra como Kaz',await P.evaluate(()=>SV.me)==='kaz');
await P.click('#hexit');await sim(P);T('Sair do jogador limpa a sessão',await P.evaluate(()=>ROLE===null&&!localStorage.getItem('dreamers.sessao')&&!pvChave('kaz')&&!!document.querySelector('#lgE')));

// ---------- 3) Mestre em outro aparelho com o código; trocar o código derruba os outros ----------
const B=await novo();await entrar(B,CM);await sim(B);T('código de Mestre entra em outro aparelho',await B.evaluate(()=>ROLE)==='m');
await B.reload();await B.waitForTimeout(700);T('Mestre: ao recarregar, tela inicial Sonhador com Continuar como Mestre',await B.evaluate(()=>ROLE===null&&!!document.querySelector('#app .mn110[data-tela=sonhador]')&&/Continuar como Mestre/.test(document.querySelector('#lgE').innerText)));await B.click('#lgE');await B.waitForTimeout(400);T('Mestre continua conectado depois de Entrar (com Arcade)',await B.evaluate(()=>ROLE==='m'&&!!document.querySelector('#hma')&&!!document.querySelector('#harc')));
await A.click('#ctAcsB [data-acg=mestre]');await sim(A);await A.waitForTimeout(400);
T('A trocou o próprio código e continua Mestre',await A.evaluate(()=>{const s=JSON.parse(localStorage.getItem('dreamers.sessao'));return ROLE==='m'&&NV.pw===s.k}));
await A.click('#ctAcsB [data-acl]');await A.waitForTimeout(300);T('A ainda lê os acessos com o token novo',!/Só o Mestre/.test(await A.textContent('#ctAcsB'))&&(await linha(A,'mestre')).includes('Código ativo'));
await B.evaluate(()=>T111.lgVer(0));await B.waitForTimeout(300);T('B (token antigo) sai',await B.evaluate(()=>ROLE===null&&/Mestre/.test(document.querySelector('.lgaviso').textContent)));
// Sair do Mestre
await A.click('#ctExit');await A.waitForTimeout(200);await A.click('#hrole');await sim(A);
T('Sair do Mestre limpa sessão e cópias dos códigos',await A.evaluate(()=>ROLE===null&&!localStorage.getItem('dreamers.sessao')&&!localStorage.getItem('dreamers.codigos')&&!NV.pw));
// limite de tentativas
IP='10.0.0.9';await entrar(B,'AAAA-AAAA-AAAA');for(let i=0;i<8;i++){await B.fill('#lgc','AAAA-AAAA-AAA'+'CDEFHJKM'[i]);await B.click('#ov [data-lg=ok]');await B.waitForTimeout(120)}
T('muitas tentativas: mensagem de espera',/Muitas tentativas/.test(await B.textContent('#lger')),await B.textContent('#lger'));

// ---------- 4) arquivo local: modo de teste ----------
const c4=await b.newContext({viewport:{width:390,height:844}});const L=await c4.newPage();L.on('pageerror',e=>errs.push('local: '+e.message));
const tmp='/tmp/t/local111.html';fs.writeFileSync(tmp,HTML);await L.goto('file://'+tmp);await L.waitForTimeout(500);
bs=await btns(L);T('local: um botão Entrar (mais Céu, Tela e Pular)',bs.filter(x=>!x.startsWith('tlPula')).length===3&&bs[0].startsWith('lgE'),bs);
await L.click('#lgE');T('local: lista com os jogáveis e o Mestre, avisando modo de teste',await L.evaluate(()=>document.querySelectorAll('#ov [data-lgp]').length===JOG().length+1&&/modo de teste/.test(document.querySelector('#ov').textContent)));
await L.click('#ov [data-lgp=kaz]');await L.waitForTimeout(200);T('local: entra como Kaz',await L.evaluate(()=>ROLE==='j'&&SV.me==='kaz'));
await L.reload();await L.waitForTimeout(700);await L.click('#lgE');await L.waitForTimeout(300);T('local: recarregar e Entrar mantém Kaz sem lista',(await L.evaluate(()=>document.querySelector('#ov').hidden))&&await L.evaluate(()=>ROLE==='j'&&SV.me==='kaz'));
await L.click('#hexit');await sim(L);await L.click('#lgE');await L.click('#ov [data-lgp=m]');await L.fill('#mpw','7901');await L.click('#ov [data-ok]');await L.waitForTimeout(250);
T('local: Mestre com a senha local',await L.evaluate(()=>ROLE)==='m');
await L.click('#hct');await L.waitForTimeout(300);await L.evaluate(()=>{document.querySelector('#ctBar [data-ctg=mestre]').click();document.querySelector('#ctSub [data-ctv=acs]').click()});await L.waitForTimeout(200);
T('local: Acessos explica que códigos só existem no site',/só existem no site/.test(await L.textContent('#ctAcsB')));
T('sem erros de página',errs.length===0,errs);
console.log(`\n${ok} OK, ${bad} FALHA`);await b.close();process.exit(bad?1:0);
