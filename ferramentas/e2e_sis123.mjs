// 1.2.123 · erros automáticos, "Relatar problema", Mesa do Mestre com a lista, backup e restauração com um clique
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_123_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const VER=(HTML.match(/GAME_VER='([^']+)'/)||[])[1];
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,300)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const cod=async id=>(await api('POST','/api/acessos/'+id+'/gerar',undefined,{'X-Mestre':S})).corpo.codigo;
const CM=await cod('mestre'),CA=await cod('apotecario');
const b=await chromium.launch();const errs=[];
async function novo(){const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const pg=await c.newPage();
 pg.on('pageerror',e=>{if(!/boom123|promessa123/.test(e.message))errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | '))});
 await pg.addInitScript(()=>{window.__syPoll=2500});
 await pg.route('https://dreamers.test/**',async r=>{const q=r.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return r.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
  return r.fulfill({status:200,contentType:'text/html',body:HTML})});
 await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
 await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);return pg}
const entrar=async(pg,c)=>{await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',c);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(600)};
const esperaS=async(fn,ms=8000)=>{const t0=Date.now();while(Date.now()-t0<ms){const v=await fn();if(v)return v;await new Promise(s=>setTimeout(s,250))}return null};
const erros=()=>M.get('sys:erros')||[];
// ---- jogador
const J=await novo();await entrar(J,CA);
T('botão "Relatar problema" aparece',await J.isVisible('#sisBt'));
await J.evaluate(()=>{setTimeout(()=>{throw new Error('boom123 quebrou')},0)});
const e1=await esperaS(()=>erros().find(e=>e.tipo==='erro'&&/boom123/.test(e.msg)));
T('erro do jogo chega sozinho ao servidor, com versão, tela e quem',e1&&e1.v===VER&&e1.quem==='apotecario'&&e1.tela,e1||erros());
await J.evaluate(()=>{setTimeout(()=>{throw new Error('boom123 quebrou')},0)});await J.waitForTimeout(600);
T('o mesmo erro no mesmo aparelho não é mandado de novo',erros().filter(e=>/boom123/.test(e.msg)).length===1&&erros().find(e=>/boom123/.test(e.msg)).n===1,erros());
await J.evaluate(()=>{Promise.reject(new Error('promessa123'))});
T('promessa recusada também é registrada',!!await esperaS(()=>erros().find(e=>/promessa123/.test(e.msg))));
await J.click('#sisBt');await J.waitForSelector('#sisTx');
const info=await J.textContent('#sisBox .sisInfo');T('janela mostra versão e tela',info.includes(VER)&&info.includes('tela:'),info);
await J.click('#sisBox [data-sisx="1"]');T('relato vazio pede texto',(await J.textContent('#sisMsg')).includes('Conte'));
await J.fill('#sisTx','A carta Golpear sumiu da mão depois do Bloquear.');await J.click('#sisBox [data-sisx="1"]');
const rel=await esperaS(()=>erros().find(e=>e.tipo==='relato'));
T('relato chega ao servidor com o texto, a versão e a tela',rel&&rel.txt.includes('Golpear')&&rel.v===VER&&rel.quem==='apotecario'&&rel.log.some(l=>/boom123/.test(l)),rel);
T('janela fecha depois de enviar',!!await esperaS(async()=>!(await J.$('#sisOv'))));
// ---- Mestre
const A=await novo();await entrar(A,CM);
await A.click('#hct');await A.waitForSelector('#ctroot');await A.waitForTimeout(500);
await A.evaluate(()=>document.querySelector('[data-ctv="mesa"],[data-ctg="mesa"]').click());await A.waitForTimeout(400);
T('Mesa tem a seção Sistema',await A.isVisible('#ctSis'));
await A.click('#ctSis summary');
T('ao abrir, lista o relato e os erros',!!await esperaS(async()=>{const t=await A.textContent('#ctSis');return t.includes('Golpear')&&t.includes('boom123')&&t.includes('1 relato')}),await A.textContent('#ctSis'));
await A.screenshot({path:'/tmp/s123_mesa.png'});await A.click('#ctSis [data-sis="rm"]');await A.waitForTimeout(300);
T('"Resolvido" tira o item da lista e do servidor',erros().length===2&&!(await A.textContent('#ctSis')).includes('Golpear'),erros().map(e=>e.msg||e.txt));
// backup
await A.waitForTimeout(3000);M.set('ct:c0:s:apotecario',{r:2,v:{car:{c:{SLT:77}},loc:'carcosa'}});
const [dl]=await Promise.all([A.waitForEvent('download'),A.click('#ctSis [data-sis="bk"]')]);
const bkTxt=fs.readFileSync(await dl.path(),'utf8'),bk=JSON.parse(bkTxt);
T('um clique baixa o backup da campanha inteira',bk.dreamers==='backup'&&bk.chaves['ct:c0:i:time']&&bk.chaves['ct:c0:meta']&&bk.chaves['ct:c0:s:apotecario']&&bk.chaves['p:apotecario']!==undefined&&/^Dreamers_backup_/.test(dl.suggestedFilename()),[dl.suggestedFilename(),Object.keys(bk.chaves).slice(0,12)]);
T('mensagem confirma o backup',(await A.textContent('#ctSisM')).includes('Backup baixado'));
// estraga e restaura pelo arquivo
M.set('ct:c0:s:apotecario',{r:5,v:{car:{c:{SLT:1}},loc:'carcosa'}});M.set('ct:lixo:meta',{rev:1});
fs.writeFileSync('/tmp/bk123.json',bkTxt);
A.once('dialog',d=>d.accept());
const dl2P=A.waitForEvent('download');
await A.setInputFiles('#ctSis input[data-sis="rs"]','/tmp/bk123.json');
const dl2=await dl2P;T('antes de restaurar, baixa um backup de segurança',/^Dreamers_antes_de_restaurar_/.test(dl2.suggestedFilename()),dl2.suggestedFilename());
const okR=await esperaS(()=>M.get('ct:c0:s:apotecario')&&M.get('ct:c0:s:apotecario').v.car.c.SLT===77&&!M.has('ct:lixo:meta'));
T('restaura o servidor do jeito do arquivo',!!okR,[M.get('ct:c0:s:apotecario'),M.has('ct:lixo:meta')]);
T('revisão restaurada fica acima da que os aparelhos viram',M.get('ct:c0:s:apotecario').r===6,M.get('ct:c0:s:apotecario'));
await A.waitForEvent('load',{timeout:15000}).catch(()=>{});await A.waitForTimeout(800);
T('a página recarrega e o Mestre continua com a sessão (Entrar não pede código)',await (async()=>{if(!(await A.$('#hct'))){await A.click('#lgE');await A.waitForTimeout(500);if(await A.$('#ov:not([hidden]) button[data-v="0"]')){await A.click('#ov button[data-v="0"]');await A.waitForTimeout(600)}}return !!(await A.$('#hct'))&&await A.evaluate(()=>ROLE==='m')})(),await A.evaluate(()=>document.querySelector('#app').innerText.slice(0,200)));
const rJ=await api('GET','/api/campanha/apotecario',undefined,{});T('o código do jogador continua no servidor',rJ.status===200);
// arquivo errado
await A.click('#hct');await A.waitForSelector('#ctroot');await A.waitForTimeout(500);
if(await A.$('[data-ctv="mesa"],[data-ctg="mesa"]')){await A.evaluate(()=>document.querySelector('[data-ctv="mesa"],[data-ctg="mesa"]').click());await A.waitForTimeout(300)}
fs.writeFileSync('/tmp/nao123.json','{"x":1}');
if(await A.$('#ctSis')){await A.setInputFiles('#ctSis input[data-sis="rs"]','/tmp/nao123.json');await A.waitForTimeout(300);T('arquivo que não é backup é recusado no aparelho',(await A.textContent('#ctSisM')).includes('não é um backup'))}
else T('Mesa reabre depois de recarregar',false);
// jogador não vê a seção
await J.click('#hct').catch(()=>{});await J.waitForTimeout(400);
T('jogador não tem a seção Sistema',!(await J.$('#ctSis')));
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`sis 1.2.123: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
