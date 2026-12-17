// 1.2.129 · painel "Avisos no celular" no Hoje (site https)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_129_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const CD=(await api('POST','/api/acessos/dyuran/gerar',undefined,HM)).corpo.codigo;
await api('PUT','/api/campanha/dyuran',{dados:{pts:3}},HM);
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco:{moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[]}}},HM);
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:10},ext:[]},loc:'carcosa',rep:{Salus:50},viag:[],inv:{bag:true,items:[],next:1}}}}},HM);
const b=await chromium.launch();const c=await b.newContext({viewport:{width:430,height:900},serviceWorkers:'block'});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route('https://dreamers.test/**',async q0=>{const q=q0.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return q0.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
 if(u.pathname==='/'||u.pathname==='/index.html')return q0.fulfill({status:200,contentType:'text/html',body:HTML});return q0.fulfill({status:404,body:''})});
await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.fill('#lgc',CD);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(600);
await pg.click('#hct');await pg.waitForSelector('#ctroot');await pg.waitForTimeout(800);await pg.evaluate(()=>document.querySelector('#ctBar [data-ctg="hoje"]').click());
T('o Hoje oferece ativar os avisos',!!await (async()=>{for(let i=0;i<30;i++){if(await pg.$('#ctAvi [data-avi="on"]'))return true;await pg.waitForTimeout(300)}})(),await pg.evaluate(()=>(document.querySelector('#ctHojeB')||{}).innerText));
await pg.evaluate(()=>{Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'})});
const r=await pg.evaluate(async()=>window.__avisos.ativar());T('no iPhone fora da Tela de Início, explica como instalar',!r.ok&&/Tela de Início/.test(r.erro),r);
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`avisos 1.2.129: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
