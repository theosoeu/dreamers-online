// 1.2.133 · Mesa › Tabuleiros: o Mestre guarda tabuleiros na campanha, ligados a cidades; os aparelhos recebem (item público tab)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_133_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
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
T('aba Tabuleiros aparece no grupo do Mestre',await A.isVisible('#ctSub [data-ctv="tab"]'));
await A.click('#ctSub [data-ctv="tab"]');await A.waitForSelector('#ctTabB #tbmP');
await A.selectOption('#ctTabB #tbmP','p6s');await A.waitForSelector('#tbEd #tbL');
const lug=await A.evaluate(()=>[...document.querySelector('#tbL').selectedOptions].map(o=>o.value));
T('copiar um pronto abre o editor com os lugares dele',lug.includes('carcosa')&&lug.includes('ouva'),lug);
await A.click('#tbEd #tbS');await A.waitForTimeout(150);await A.click('#tbEd #tbF');
T('o tabuleiro aparece na lista da campanha com as cidades',(await A.textContent('#ctTabB')).includes('Carcosa: praça do chafariz')&&(await A.textContent('#ctTabB')).includes('Carcosa'),await A.textContent('#ctTabB'));
const srv=await esperaS(()=>[...M.keys()].find(k=>/:tab$/.test(k)&&k.startsWith('ct:c0')),20000);
T('a sincronização leva o item tab ao servidor',!!srv,[...M.keys()].filter(k=>k.startsWith('ct:c0')).slice(0,30));
const P=await novo();await entrar(P,CD);await P.click('#hct');await P.waitForSelector('#ctroot');
const rec=await espera(P,()=>{try{return window.__tabCamp&&window.__tabCamp().length===1?{n:1,cid:window.__tabCidade(['dyuran']),todos:TAB.todos().filter(x=>x.g==='Da campanha').map(x=>x.t.nome+'|'+x.t.lug.join(','))}:null}catch(e){return null}},null,20000);
T('o aparelho do jogador recebe o tabuleiro e sabe a cidade de quem luta',rec&&rec.cid==='carcosa'&&rec.todos.length===1&&/carcosa/.test(rec.todos[0]),rec);
T('o jogador não vê a aba Tabuleiros',!(await P.isVisible('#ctSub [data-ctv="tab"]')));
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`tabuleiros na campanha 1.2.133: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
