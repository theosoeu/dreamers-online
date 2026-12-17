// 1.2.126 · Equipamentos com dois espaços (Fardo e ferramenta onírica), um traje, e a luta da campanha levando o Fardo equipado
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_126_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const b=await chromium.launch();const errs=[];
async function novo(){const c=await b.newContext({viewport:{width:430,height:900}});const pg=await c.newPage();
 pg.on('pageerror',e=>errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 await pg.addInitScript(()=>{window.__syPoll=1500});
 await pg.route('https://dreamers.test/**',async q0=>{const q=q0.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return q0.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
  return q0.fulfill({status:200,contentType:'text/html',body:HTML})});
 await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
 await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);return pg}
const entrar=async(pg,c)=>{await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',c);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(600)};
const espera=async(pg,fn,arg,ms=15000)=>{const t0=Date.now();while(Date.now()-t0<ms){const v=await pg.evaluate(fn,arg).catch(()=>null);if(v)return v;await pg.waitForTimeout(300)}return null};
const esperaS=async(fn,ms=15000)=>{const t0=Date.now();while(Date.now()-t0<ms){const v=fn();if(v)return v;await new Promise(r=>setTimeout(r,300))}return null};
const P=await novo();
const FD=await P.evaluate(()=>DB.filter(c=>c.pack==PL.dyuran[1]&&c.ty=='fardo').map(c=>c.n));
T('Dyuran tem ao menos 2 Fardos no pacote',FD.length>=2,FD);
const CD=(await api('POST','/api/acessos/dyuran/gerar',undefined,HM)).corpo.codigo;
await api('PUT','/api/campanha/dyuran',{dados:{pts:3,fard:[FD[1]],fi:{co:3,ag:3,fo:5,st:3,in:4,sa:4}}},HM);
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco}},HM);
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:3000},ext:[]},loc:'carcosa',rep:{Salus:50},viag:[],inv:{bag:true,items:[{id:3,n:'Lanterna dos sonhos',p:.5,v:.5,q:1,loc:'g'}],next:4}}}}},HM);
await entrar(P,CD);await P.click('#hct');await P.waitForSelector('#ctroot');await P.waitForTimeout(1200);
await P.evaluate(()=>document.querySelector('#ctBar [data-ctg="eu"]').click());await P.waitForTimeout(200);await P.click('#ctSub [data-ctv="corpo"]');
T('Equipamentos mostra só dois espaços: Fardo e Ferramenta onírica',!!await espera(P,()=>{const s=[...document.querySelectorAll('#ctCorpoB .eq126')].map(x=>x.dataset.slot).join(',');return s==='fardo,ferr'}),await P.evaluate(()=>document.querySelector('#ctCorpoB').innerText.slice(0,300)));
T('as posições antigas (Cabeça, Tronco…) sumiram',await P.evaluate(()=>!/Cabeça|Tronco|Pernas/.test(document.querySelector('#ctCorpoB').innerText)));
T('a lista de Fardos traz o primeiro e o desbloqueado',!!await espera(P,f=>{const o=[...document.querySelectorAll('#eqFd option')].map(x=>x.value);return o.includes(f[0])&&o.includes(f[1])},FD),await P.evaluate(()=>[...document.querySelectorAll('#eqFd option')].map(x=>x.value)));
await P.selectOption('#eqFd',FD[1]);await P.click('#ctCorpoB [data-cp="eqfd"]');
T('equipar o Fardo grava no servidor',!!await esperaS(()=>{const v=M.get('ct:c0:s:dyuran').v;return v.eqp&&v.eqp.fardo===FD[1]}),M.get('ct:c0:s:dyuran').v.eqp);
T('o espaço do Fardo mostra o equipado',!!await espera(P,f=>{const s=document.querySelector('#ctCorpoB .eq126[data-slot="fardo"] b');return s&&s.textContent===f},FD[1]));
await P.selectOption('#eqFd',FD[0]);await P.click('#ctCorpoB [data-cp="eqfd"]');
T('o primeiro Fardo também pode ser equipado',!!await esperaS(()=>M.get('ct:c0:s:dyuran').v.eqp.fardo===FD[0]));
await P.waitForSelector('#eqFr option[value="3"]',{state:'attached'});await P.click('#ctCorpoB [data-cp="eqfr"]');
T('equipar a ferramenta onírica do inventário',!!await esperaS(()=>{const e=M.get('ct:c0:s:dyuran').v.eqp;return e.ferr&&e.ferr.n==='Lanterna dos sonhos'}),M.get('ct:c0:s:dyuran').v.eqp);
T('o espaço da ferramenta mostra a Lanterna',!!await espera(P,()=>{const s=document.querySelector('#ctCorpoB .eq126[data-slot="ferr"] b');return s&&s.textContent==='Lanterna dos sonhos'}));
// traje
await P.fill('#cpNome','Casaco azul');await P.click('#ctCorpoB [data-cp="comprar"]');
const rid=await esperaS(()=>{const r=M.get('ct:c0:s:dyuran').v.rou;return r&&r[0]&&r[0].id});T('compra um traje sem escolher posição',!!rid);
await espera(P,()=>!!document.querySelector('#ctCorpoB [data-cp="vestir"]'));await P.click('#ctCorpoB [data-cp="vestir"]');
T('vestir o traje não ocupa os dois espaços',!!await esperaS(()=>{const e=M.get('ct:c0:s:dyuran').v.eqp;return e.traje===rid&&e.fardo&&e.ferr}),M.get('ct:c0:s:dyuran').v.eqp);
await P.evaluate(()=>document.querySelector('#ctCorpoB').scrollIntoView());await P.waitForTimeout(300);await P.screenshot({path:'/tmp/eq126.png',fullPage:false});
// luta da campanha: o Fardo que vale
const lt=await P.evaluate(f=>{LUTA={kind:'duelo',id:'d1',ids:['dyuran','kaz']};window.__ltEq={eqps:{dyuran:{fardo:f[1],ferr:null},kaz:{fardo:null,ferr:null}},fd:true};
  const a=window.__fardLuta('dyuran').map(x=>x.n),k=window.__fardLuta('kaz'),z=window.__fardLuta('bamba');window.__ltEq.fd=false;const off=window.__fardLuta('dyuran');LUTA=null;window.__ltEq=null;const fora=window.__fardLuta('dyuran');
  return {a,k:k&&k.map(x=>x.n),z,off,fora,kz:fardosOf('kaz').map(x=>x.n)}},FD);
T('na luta da campanha vale só o Fardo equipado',JSON.stringify(lt.a)===JSON.stringify([FD[1]]),lt);
T('quem não equipou leva o primeiro Fardo',JSON.stringify(lt.k)===JSON.stringify(lt.kz.slice(0,1)),lt);
T('Pesadelo/NPC e Arcade não mudam (null = todos os Fardos)',lt.z===null&&lt.off===null&&lt.fora===null,lt);
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`eq 1.2.126: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
