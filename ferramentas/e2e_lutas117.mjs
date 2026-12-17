// 1.2.117 · luta de desafio conduzida pelo aparelho do jogador: caçada (Pesadelo na máquina) e duelo contra NPC com queda e retomada
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_117_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const CD=(await api('POST','/api/acessos/dyuran/gerar',undefined,HM)).corpo.codigo;
const fi={co:3,ag:3,fo:5,st:3,in:4,sa:4},deck={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5};
for(const id of ['dyuran','bamba','giroud'])await api('PUT','/api/campanha/'+id,{dados:{fi,deck,pts:3}},HM);
const des={npcs:{giroud:{cid:'carcosa'}},pes:[{id:'bamba',nome:'Bamba',carta:'bamba',cidades:['carcosa'],chance:0,premio:{v:100,rep:3,itens:[]},punicao:{pct:10,rep:4}}]};
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
let r=await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,des}},HM);T('servidor: mundo e desafios configurados',r.status===200,r);
r=await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:500},ext:[]},loc:'carcosa',rep:50,viag:[],inv:{bag:true,items:[],next:1}}}}},HM);T('servidor: Dyuran em Carcosa',r.status===200,r);
const est=()=>JSON.parse(JSON.stringify(M.get('ct:c0:d')||{pes:[],duelos:[]}));
const b=await chromium.launch();const errs=[];
async function novo(){const c=await b.newContext({viewport:{width:1280,height:900}});const pg=await c.newPage();
 pg.on('pageerror',e=>errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 await pg.addInitScript(()=>{window.__syPoll=2000});
 await pg.route('https://dreamers.test/**',async q0=>{const q=q0.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return q0.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
  return q0.fulfill({status:200,contentType:'text/html',body:HTML})});
 // a sala online (WebSocket) não existe no teste: um servidor de mentira responde "welcome"
 await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
 await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);return pg}
const espera=async(fn,ms=60000,pg=null,arg)=>{const t0=Date.now();while(Date.now()-t0<ms){const v=pg?await pg.evaluate(fn,arg):await fn();if(v)return v;await new Promise(s=>setTimeout(s,400))}return null};
const P=await novo();
await P.click('#lgE');await P.fill('#lgc',CD);await P.click('#ov [data-lg=ok]');await P.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await P.click('#ov button[data-v="0"]');await P.waitForTimeout(800);
T('Dyuran entrou',await P.evaluate(()=>ROLE==='j'&&SV.me==='dyuran'));
// respostas automáticas e a máquina joga também pelo Dyuran (para a luta terminar sozinha)
const automatiza=pg=>pg.evaluate(()=>{window.ask=(t,s,bs)=>new Promise(r=>setTimeout(()=>{const p=bs.find(x=>/Passar|Não|Nova partida|Começar turno|Ok/i.test(x.t));r(p?p.v:bs[0].v)},150));
 clearInterval(window.__acel);window.__acel=setInterval(()=>{if(G&&G.lt&&!G.__t){G.__t=1;G.pl.forEach(p=>{p.bot=2;if(!['dyuran'].includes(p.id))p.hp=Math.min(p.hp,3)});if(cur()&&!G.busy){G.hide=0;render();setTimeout(()=>botPlay(cur()),300)}setTimeout(()=>{if(G&&G.lt)G.pl.forEach(p=>{if(p.id!=='dyuran')p.hp=0})},12000)}},300)}); /* se as máquinas empacarem longe uma da outra, o adversário cai depois de 12 s */
const abreDes=async pg=>{await pg.click('#hct');await pg.waitForSelector('#ctroot');await pg.evaluate(()=>document.querySelector('[data-ctv=des]').click());await pg.waitForTimeout(1500)};
await abreDes(P);
await P.evaluate(()=>window.__desCarrega());await P.waitForTimeout(800);
await P.evaluate(()=>{const t=document.querySelector('[data-dst140=pes]');if(t)t.click()});await P.waitForTimeout(300);await P.click('#ctDesB button[data-ds=pedir]');await P.waitForTimeout(1200);
let pid=est().pes[0]&&est().pes[0].id;T('caçada aceita pelo jogador (sem o Mestre)',pid&&est().pes[0].estado==='aceito'&&est().pes[0].host==='dyuran',est().pes);
await P.waitForSelector('#ctDesB button[data-lt=ini]',{timeout:8000});await P.click('#ctDesB button[data-lt=ini]');
T('a sala abre e a tela de montar a luta aparece com o aviso',!!(await espera(()=>!!document.querySelector('#go')&&!!document.querySelector('.lt117'),15000,P)));
T('servidor: luta começou no aparelho do Dyuran, com semente',est().pes[0].estado==='sala'&&Number.isInteger(est().pes[0].seed),est().pes[0]);
T('lugares: Dyuran e Bamba',await P.evaluate(()=>document.querySelector('#s0').value==='dyuran'&&document.querySelector('#s1').value==='bamba'),await P.evaluate(()=>[document.querySelector('#s0').value,document.querySelector('#s1').value]));
await automatiza(P);await P.click('#go');
T('a luta começa marcada como desafio, com o Pesadelo na máquina',!!(await espera(()=>G&&G.lt&&G.pl.find(p=>p.id==='bamba').bot===2,15000,P)));
T('estado da luta vai para o servidor no começo do turno',!!(await espera(()=>{const x=M.get('ct:c0:luta:'+pid);return x&&x.n>=1&&JSON.parse(x.estado).G},30000)));
T('fim: o resultado vai sozinho ao servidor (com o registro das jogadas)',!!(await espera(()=>{const p=est().pes.find(x=>x.id===pid);return p&&p.estado==='fim'&&['vitoria','derrota'].includes(p.res)&&p.porJog===1&&p.reg.length>3},90000)),est().pes.find(x=>x.id===pid));
const resP=est().pes.find(x=>x.id===pid).res;console.log('      (resultado da caçada: '+resP+')');
T('o servidor aplicou prêmio ou punição conforme o resultado',M.get('ct:c0:s:dyuran').v.car.c.SLT===(resP==='vitoria'?600:450),M.get('ct:c0:s:dyuran').v.car);
T('o registro tem as jogadas da luta',est().pes.find(x=>x.id===pid).reg.some(l=>/Iniciativa|usa|semente/.test(l)),est().pes.find(x=>x.id===pid).reg.slice(0,8));
T('estado salvo da luta foi apagado',!M.get('ct:c0:luta:'+pid));
T('o aparelho volta para os Desafios como jogador',!!(await espera(()=>!G&&ROLE==='j'&&!!document.querySelector('#ctroot'),20000,P)));
// ---- duelo contra NPC: o Mestre aceita, o jogador conduz, o aparelho cai e a luta é retomada
const ch=await P.evaluate(()=>T111.lgSes().k);
r=await api('POST','/api/ct/c0/acao',{tipo:'duelo_desafiar',alvo:'giroud'},{'X-Chave':ch});const did=r.corpo.duelo;T('Dyuran desafia o NPC Giroud',r.corpo.ok,r.corpo);
r=await api('POST','/api/ct/c0/acao',{tipo:'duelo_responder',id:did,aceitar:true},HM);T('Mestre aceita pelo NPC',r.corpo.ok,r.corpo);
await P.evaluate(()=>{window.__desCarrega()});await P.waitForTimeout(1200);await P.evaluate(()=>window.__renderDes());
await P.evaluate(()=>{const t=document.querySelector('[data-dst140=duelos]');if(t)t.click()});await P.waitForTimeout(300);await P.waitForSelector('#ctDesB button[data-lt=ini][data-k=duelo]',{timeout:8000});
await P.evaluate(()=>{window.ask=(t,s,bs)=>new Promise(r=>setTimeout(()=>{const p=bs.find(x=>/Passar|Não|Começar turno|Ok/i.test(x.t));r(p?p.v:bs[0].v)},150))});
await P.evaluate(()=>{const t=document.querySelector('[data-dst140=duelos]');if(t)t.click()});await P.waitForTimeout(300);await P.click('#ctDesB button[data-lt=ini][data-k=duelo]');await espera(()=>!!document.querySelector('#go'),15000,P);
T('lugares: Dyuran e Giroud',await P.evaluate(()=>document.querySelector('#s0').value==='dyuran'&&document.querySelector('#s1').value==='giroud'));
await P.click('#go');
T('duelo: estado salvo no servidor',!!(await espera(()=>{const x=M.get('ct:c0:luta:'+did);return x&&x.n>=1},30000)));
const n0=M.get('ct:c0:luta:'+did).n;
await P.reload();await P.waitForTimeout(800);   // o aparelho "cai"
T('depois de recarregar não há luta',await P.evaluate(()=>!G));
await P.click('#lgE');await P.waitForTimeout(800);await abreDes(P);await P.evaluate(()=>window.__desCarrega());await P.waitForTimeout(1000);await P.evaluate(()=>window.__renderDes());
await P.waitForSelector('#ctDesB button[data-lt=ret]',{timeout:8000});await automatiza(P);await P.click('#ctDesB button[data-lt=ret]');
T('Retomar: a luta volta do estado salvo (mesmo duelo, mesmo turno)',!!(await espera(()=>G&&G.lt&&G.lt.kind==='duelo'&&ROLE==='a',15000,P)));
T('duelo contra NPC: resultado vale direto, com registro para o Mestre',!!(await espera(()=>{const d=est().duelos.find(x=>x.id===did);return d&&['fim','nocaute'].includes(d.estado)&&d.porJog===1&&d.reg.length>0},120000)),est().duelos.find(x=>x.id===did));
await b.close();
console.log('erros de página:',errs.length?errs.slice(0,5):'nenhum');console.log(`${ok} OK, ${bad} FALHA`);process.exit(bad||errs.length?1:0);
