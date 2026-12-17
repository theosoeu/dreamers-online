// 1.2.116 · tudo no servidor: figurantes e opções do Mestre, perícias, devaneios trancados, preferências, campanhas e Campanha Textual em segundo plano
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,300)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const cod=async id=>(await api('POST','/api/acessos/'+id+'/gerar',undefined,{'X-Mestre':S})).corpo.codigo;
const CM=await cod('mestre'),CA=await cod('apotecario');
const b=await chromium.launch();const errs=[];
async function novo(){const c=await b.newContext({viewport:{width:390,height:844}});const pg=await c.newPage();
 pg.on('pageerror',e=>errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 await pg.addInitScript(()=>{window.__syPoll=2500});
 await pg.route('https://dreamers.test/**',async r=>{const q=r.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return r.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
  return r.fulfill({status:200,contentType:'text/html',body:HTML})});
 await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);return pg}
const entrar=async(pg,c)=>{await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',c);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(600)};
const espera=async(pg,fn,arg,ms=9000)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await pg.evaluate(fn,arg))return true;await pg.waitForTimeout(300)}return false};
// ---- Mestre no aparelho A
const A=await novo();await entrar(A,CM);
T('A: Mestre entrou e leu os dados do Mestre no site',await espera(A,()=>ROLE==='m'&&T116.MD().ok));
await A.evaluate(()=>{SV.fg.fgteste={modelo:'x|Fogo|1',nome:'Guarda de Teste',gen:'m',attrs:{},deck:[],oniMax:3,faltaram:[]};localStorage.setItem('dreamers_estN','1');save()});
T('A: figurante e Estrelas Negras vão para o site',await espera(A,()=>true)&&await (async()=>{const t0=Date.now();while(Date.now()-t0<9000){const r=(await api('GET','/api/campanha/mdados',undefined,{'X-Mestre':S})).corpo;if(r.dados&&r.dados.fg&&r.dados.fg.fgteste&&r.dados.estN===1)return true;await A.waitForTimeout(300)}return false})());
await A.evaluate(()=>{SV.dvl=SV.dvl||{};SV.dvl.apotecario=['Túnel Infinito'];SV.per=SV.per||{};save()});
const okDvl=await (async()=>{const t0=Date.now();while(Date.now()-t0<9000){const f=(await api('GET','/api/campanha/apotecario')).corpo.fatia;if(f&&f.dados&&JSON.stringify(f.dados.dvl)==='["Túnel Infinito"]')return true;await A.waitForTimeout(300)}return false})();
T('A: devaneio trancado do Apotecário vai para o site (fatia do personagem)',okDvl,(await api('GET','/api/campanha/apotecario')).corpo);
T('A: NPCs do Mestre também gravam no site (Jimmy, Damião…)',await (async()=>{const t0=Date.now();while(Date.now()-t0<9000){const p=(await api('GET','/api/campanha')).corpo.pers;if(p.damiao&&p.jimmy)return true;await A.waitForTimeout(300)}return false})(),Object.keys((await api('GET','/api/campanha')).corpo.pers));
// ---- Mestre no aparelho B (vazio)
const B=await novo();await entrar(B,CM);
T('B: outro aparelho do Mestre recebe o figurante e as Estrelas Negras',await espera(B,()=>!!(SV.fg.fgteste&&SV.fg.fgteste.nome==='Guarda de Teste')&&localStorage.getItem('dreamers_estN')==='1'));
// ---- Campanha Textual em segundo plano (sem abrir a tela)
T('A: a Campanha Textual vai para o site com a tela fechada',await (async()=>{const t0=Date.now();while(Date.now()-t0<12000){if([...M.keys()].some(k=>k.startsWith('ct:c0:')&&!k.endsWith(':meta')))return true;await A.waitForTimeout(400)}return false})(),[...M.keys()].filter(k=>k.startsWith('ct:')).slice(0,8));
T('A: nunca abriu a Campanha Textual',await A.evaluate(()=>!document.querySelector('#ctroot')));
// ---- lista de campanhas: o Mestre cria e ativa outra
await A.click('#hct');await A.waitForTimeout(500);
await A.evaluate(()=>{__CAMPS.l.push({id:'c1',nome:'Campanha Real'});localStorage.setItem('dreamers_ct_camp',JSON.stringify(__CAMPS));T116.gePush()});await A.waitForTimeout(800);
const g=(await api('GET','/api/campanha/geral')).corpo;T('lista de campanhas vai para o site',g.dados&&g.dados.camps.l.some(c=>c.id==='c1'),g);
await A.evaluate(()=>{__CAMPS.a='c1';localStorage.setItem('dreamers_ct_camp',JSON.stringify(__CAMPS));T116.gePush()});await A.waitForTimeout(800);
T('campanha ativa vai para o site',(await api('GET','/api/campanha/geral')).corpo.dados.camps.a==='c1');
// ---- jogador Apotecário no aparelho P
const P=await novo();
T('P: aparelho novo segue a campanha ativa do Mestre (recarrega sozinho)',await espera(P,()=>window.__CAMPS&&window.__CAMPS.a==='c1',null,8000));
await entrar(P,CA);
T('P: Apotecário recebe o devaneio trancado',await espera(P,()=>SV.dvl&&JSON.stringify(SV.dvl.apotecario)==='["Túnel Infinito"]'));
await P.evaluate(()=>{SV.per=SV.per||{};SV.per.apotecario={c:{res:'t'},e:{}};SV.dvl.apotecario=[];save()});
const okPer=await (async()=>{const t0=Date.now();while(Date.now()-t0<9000){const f=(await api('GET','/api/campanha/apotecario')).corpo.fatia;if(f&&f.dados.per&&f.dados.per.c&&f.dados.per.c.res==='t')return f;await P.waitForTimeout(300)}return null})();
T('P: perícias vão para o site',!!okPer);
T('P: o jogador não destranca o devaneio (o site mantém o do Mestre)',okPer&&JSON.stringify(okPer.dados.dvl)==='["Túnel Infinito"]',okPer&&okPer.dados.dvl);
await P.evaluate(()=>{T112.tlGuardaPref(T112.tlQuem(),'outono');localStorage.setItem('dreamers_ceu','noite')});
const okTl=await (async()=>{const t0=Date.now();while(Date.now()-t0<9000){const f=(await api('GET','/api/campanha/apotecario')).corpo.fatia;if(f&&f.dados.tl&&f.dados.tl.t==='outono'&&f.dados.tl.c==='noite')return true;await P.waitForTimeout(300)}return false})();
T('P: tela e céu escolhidos vão para o site',okTl,(await api('GET','/api/campanha/apotecario')).corpo.fatia.dados.tl);
// ---- o mesmo jogador em outro aparelho
const Q=await novo();await entrar(Q,CA);
T('Q: outro aparelho do Apotecário recebe perícias, tela e céu',await espera(Q,()=>SV.per&&SV.per.apotecario&&SV.per.apotecario.c.res==='t'&&(JSON.parse(localStorage.getItem('dreamers_tela')||'{}')['j:apotecario']==='outono')&&localStorage.getItem('dreamers_ceu')==='noite'));
T('Q: a Campanha Textual pública chega sem abrir a tela',await espera(Q,()=>!!localStorage.getItem('dreamers_ct_time@c1')||!!localStorage.getItem('dreamers_ct_time'),null,12000));
await b.close();
console.log('erros de página:',errs.length?errs:'nenhum');console.log(`${ok} OK, ${bad} FALHA`);process.exit(bad||errs.length?1:0);
