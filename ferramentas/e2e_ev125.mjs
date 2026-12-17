// 1.2.125 · eventos do Explorar: o Mestre escreve na aba Eventos, o servidor sorteia, o jogador escolhe no Hoje
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_125_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const cod=async id=>(await api('POST','/api/acessos/'+id+'/gerar',undefined,HM)).corpo.codigo;
const CD=await cod('dyuran'),CM=await cod('mestre');
for(const id of ['dyuran','kaz'])await api('PUT','/api/campanha/'+id,{dados:{fi:{co:3,ag:3,fo:5,st:3,in:4,sa:4},pts:3}},HM);
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco}},HM);
const fat=(loc,rep)=>({v:{car:{c:{SLT:100},ext:[]},loc,rep:{Salus:rep},viag:[],inv:{bag:true,items:[],next:1}}});
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:fat('carcosa',70),kaz:fat('carcosa',40)}},HM);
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
const A=await novo();await entrar(A,CM);await A.click('#hct');await A.waitForSelector('#ctroot');
await A.evaluate(()=>document.querySelector('#ctBar [data-ctg="mestre"]').click());await A.waitForTimeout(200);
T('aba Eventos aparece no grupo do Mestre',await A.isVisible('#ctSub [data-ctv="evt"]'));
await A.click('#ctSub [data-ctv="evt"]');await A.waitForSelector('#ctEvtB [data-ev="novo"]');
// evento 1: simples
await A.click('#ctEvtB [data-ev="novo"]');
await A.click('#evForm [data-ev="salvar"]');T('salvar sem nome pede nome',(await A.textContent('#ctEvM')).includes('nome'));
await A.fill('#evForm [data-ef="nome"]','O velho do beco');await A.fill('#evForm [data-ef="txt"]','Um velho te entrega um mapa rasgado.');
await A.selectOption('#evForm [data-ef="cid"]',['carcosa']);await A.fill('#evForm [data-ef="repMin"]','60');
await A.fill('#evForm [data-ef="e_din"]','15');await A.fill('#evForm [data-ef="e_itn"]','Mapa rasgado');await A.fill('#evForm [data-ef="e_mk0"]','Mapa');await A.fill('#evForm [data-ef="e_md0"]','1');
await A.check('#evForm [data-ef="unico"]');
await A.click('#evForm [data-ev="salvar"]');
T('evento salvo aparece na lista com as condições em texto',(await A.textContent('#ctEvtB')).includes('em Carcosa · reputação ≥ 60 · uma vez por personagem'),await A.textContent('#ctEvtB'));
T('mostra quem pode receber agora (Dyuran sim, Kaz não: reputação 40)',!!await espera(A,()=>/Pode acontecer agora para: Dyuran Tan$/m.test(document.querySelector('#ctEvtB').innerText)),await A.evaluate(()=>document.querySelector('#ctEvtB').innerText));
// evento 2: continuação com opções
await A.click('#ctEvtB [data-ev="novo"]');
await A.fill('#evForm [data-ef="nome"]','O porão do mapa');await A.fill('#evForm [data-ef="txt"]','O mapa aponta um porão trancado.');
await A.check('#evForm [data-ef="sempre"]');await A.fill('#evForm [data-ef="cmk0"]','Mapa');await A.fill('#evForm [data-ef="cmn0"]','1');
await A.evaluate(()=>document.querySelectorAll('#evForm details').forEach(d=>d.open=true));
await A.fill('#evForm [data-ef="o0txt"]','Arrombar a porta');await A.fill('#evForm [data-ef="o0okt"]','Lá dentro, um baú com moedas.');await A.fill('#evForm [data-ef="o0ok_din"]','50');await A.fill('#evForm [data-ef="o0ok_mk0"]','Mapa');await A.fill('#evForm [data-ef="o0ok_md0"]','-1');
await A.fill('#evForm [data-ef="o1txt"]','Ir embora');await A.fill('#evForm [data-ef="o1okt"]','Fica para outro dia.');
await A.click('#evForm [data-ev="salvar"]');
await A.fill('#ctEvtB input[data-ev="chance"]','100');await A.press('#ctEvtB input[data-ev="chance"]','Tab');
const evt=await esperaS(()=>{const x=M.get('ct:c0:i:evt');return x&&x.v&&x.v.lista&&x.v.lista.length===2&&x.v.cfg.chance===100?x.v:null});
T('eventos e chance vão para o servidor',!!evt,M.get('ct:c0:i:evt'));
T('o porão ficou com as opções e a condição de marca',evt&&evt.lista[0].op.length===2&&evt.lista[0].cond.marca[0].k==='Mapa'&&evt.lista[0].op[0].ok.ef.din===50,evt&&evt.lista[0]);
await A.screenshot({path:'/tmp/ev125_lista.png',fullPage:true});
// jogador
const P=await novo();await entrar(P,CD);await P.click('#hct');await P.waitForSelector('#ctroot');await P.waitForTimeout(800);
const n0=M.get('ct:c0:s:dyuran').v.car.c.SLT;
await P.evaluate(()=>document.querySelector('#ctBar [data-ctg="hoje"]').click());await P.waitForSelector('[data-hjex]');
await P.click('[data-hjex]');
T('Explorar traz o evento do velho',!!await espera(P,()=>/mapa rasgado/i.test((document.querySelector('#ctHjM')||{}).textContent||'')),await P.evaluate(()=>(document.querySelector('#ctHjM')||{}).textContent));
const sv=M.get('ct:c0:s:dyuran').v;
T('servidor: +15 SLT e a marca Mapa',sv.car.c.SLT===n0+15&&sv.marca&&sv.marca.Mapa===1,[sv.car.c,sv.marca]);
T('o mapa entra no inventário do jogador',!!await espera(P,()=>{const x=JSON.parse(localStorage.getItem('dreamers_ct_inv')||'{}');return JSON.stringify(x).includes('Mapa rasgado')}));
await P.waitForTimeout(400);await P.click('[data-hjex]');
T('com a marca, o próximo Explorar traz a continuação com opções',!!await espera(P,()=>{const e=document.querySelector('#ctEvp');return e&&/porão trancado/.test(e.textContent)&&e.querySelectorAll('[data-evp]').length===2}),await P.evaluate(()=>(document.querySelector('#ctHojeB')||{}).innerText.slice(0,400)));
await P.screenshot({path:'/tmp/ev125_escolha.png'});
await P.click('#ctEvp [data-evp="0"]');
T('escolher "Arrombar" mostra o resultado e some a escolha',!!await espera(P,()=>/baú com moedas/.test((document.querySelector('#ctHjM')||{}).textContent||'')&&!document.querySelector('#ctEvp')),await P.evaluate(()=>(document.querySelector('#ctHjM')||{}).textContent));
const sv2=M.get('ct:c0:s:dyuran').v;
T('servidor: +50 SLT e a marca Mapa gasta',sv2.car.c.SLT===n0+65&&!(sv2.marca||{}).Mapa&&!sv2.evp,[sv2.car.c,sv2.marca,sv2.evp]);
// o jogador não lê os eventos
T('o aparelho do jogador não tem os eventos',await P.evaluate(()=>!localStorage.getItem('dreamers_ct_evt')));
T('jogador não abre a aba Eventos',await P.evaluate(()=>{const b=document.querySelector('#ctSub [data-ctv="evt"]');return !b||getComputedStyle(b).display==='none'}));
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`ev 1.2.125: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
