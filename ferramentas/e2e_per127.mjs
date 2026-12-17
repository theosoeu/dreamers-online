// 1.2.127 · encontros de viagem com teste e efeito, Força na carga, Agilidade na viagem, Ferido no Hoje, bico com perícia, opção de evento com teste
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_127_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const cod=async id=>(await api('POST','/api/acessos/'+id+'/gerar',undefined,HM)).corpo.codigo;
const CD=await cod('dyuran'),CM=await cod('mestre');
await api('PUT','/api/campanha/dyuran',{dados:{pts:3,fi:{co:3,ag:9,fo:8,st:3,in:4,sa:4},per:{c:{atl:'t'}}}},HM);
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
const evt={cfg:{chance:100},lista:[{id:'muro',nome:'O muro',txt:'Um muro alto.',ativo:true,peso:1,cond:{},op:[{txt:'Escalar',chance:100,teste:{sk:'atl',cd:12},ok:{txt:'Lá em cima.'},falha:{txt:'Escorrega.'}}]}]};
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco,evt}},HM);
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:1000},ext:[]},loc:'carcosa',rep:{Salus:50},viag:[],inv:{bag:true,items:[{id:1,n:'Ração seca',p:.5,v:.5,q:3,loc:'g'}],next:2}}}}},HM);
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
// Mestre
const A=await novo();await entrar(A,CM);await A.click('#hct');await A.waitForSelector('#ctroot');await A.waitForTimeout(1500);
T('as 98 linhas novas estão na tabela de encontros',await A.evaluate(()=>Object.keys(T127.ENCX127).length===98));
T('Agilidade 9: a pé +16%, de quimera +8%, de carro nada',await A.evaluate(()=>[T127.agFator127('dyuran','pe'),T127.agFator127('dyuran','quimera'),T127.agFator127('dyuran','carro')].map(x=>+x.toFixed(2)).join()==='1.16,1.08,1'),await A.evaluate(()=>[T127.agFator127('dyuran','pe'),T127.agFator127('dyuran','quimera')]));
// efeitos aplicados no aparelho do Mestre
const r1=await A.evaluate(async()=>{const cc=T104.cities.find(c=>c.id==='carcosa');const tv={pid:'dyuran',id:1,start:T127.now(),days:2,pts:[[cc.x,cc.y,0],[cc.x+1,cc.y+1,2]],trechos:[{k:'sup',d0:0,d1:2}],cps:[],log:[]},cp={d:.5,res:{txt:'x'}},out=[];
 await T127.aplica127([{t:'atr',v:12},{t:'fer',v:1},{t:'est',v:1},{t:'prov',v:1},{t:'din',v:5},{t:'T',sk:'atl',cd:1,ok:[{t:'loot'}],fa:[]}],tv,cp,out);return{days:tv.days,out}});
T('atraso soma 12 h à viagem',Math.abs(r1.days-2.5)<1e-6,r1);
T('Ferido vai para o servidor',!!await esperaS(()=>(M.get('ct:c0:s:dyuran').v.marca||{}).Ferido===1),M.get('ct:c0:s:dyuran').v.marca);
T('+1 Estabilidade pelo servidor',/Estabilidade\./.test(r1.out.join(' '))&&(M.get('ct:c0:d').estLog||[]).some(x=>x.id==='dyuran'&&x.v===1),r1.out);
T('perde uma provisão do inventário',/Perdeu: Ração seca/.test(r1.out.join(' ')),r1.out);
T('perde 5% do dinheiro local',/Perdeu 50 SLT/.test(r1.out.join(' ')),r1.out);
T('teste fácil passa e acha um objeto',/Teste de Atletismo .* sucesso/.test(r1.out.join(' '))&&/Acha: /.test(r1.out.join(' ')),r1.out);
// rolar um encontro de verdade numa viagem
const r2=await A.evaluate(async()=>{const tv={pid:'dyuran',id:77,quem:'Dyuran Tan',from:'Carcosa',to:'Kouda',mk:'pe',sk:'expresso',mn:'A pé',sn:'Expresso',start:T127.now()-T127.D,days:3,km:90,seg:0,dis:50,pts:[[400,300,0],[420,320,3]],trechos:[{k:'sup',d0:0,d1:3,km:90}],cps:[{d:.5,ti:0,ch:100,c:2,res:null}],log:[],fin:false};
 T127.TV().push(tv);let n=0;for(;n<30;n++){tv.cps[0].res=null;tv.log=[];T127.rollTrip(77);await new Promise(r=>setTimeout(r,250));if(tv.cps[0].res&&tv.cps[0].res.ef&&tv.cps[0].res.ef.length)break}
 return{n,res:tv.cps[0].res,log:tv.log[0]&&tv.log[0].t}});
T('um encontro rolado aplica o efeito e escreve no registro da viagem',r2.res&&r2.res.ef&&r2.res.ef.length&&/→/.test(r2.log)&&/^A\d{3}$/.test(r2.res.cod),r2);
// jogador
const P=await novo();await entrar(P,CD);await P.click('#hct');await P.waitForSelector('#ctroot');await P.waitForTimeout(1500);
await P.evaluate(()=>document.querySelector('#ctBar [data-ctg="hoje"]').click());
T('Hoje mostra o ferimento',!!await espera(P,()=>{const e=document.querySelector('#ctFer');return e&&/Ferido ×1/.test(e.textContent)&&/−2 de Vida/.test(e.textContent)}),await P.evaluate(()=>document.querySelector('#ctHojeB').innerText.slice(0,300)));
T('o bico mostra a perícia que conta',await P.evaluate(()=>[...document.querySelectorAll('#ctHjB option')].some(o=>/Carregar mercadorias · Atletismo/.test(o.textContent))));
await P.click('[data-hjex]');
T('a opção do evento mostra o teste',!!await espera(P,()=>{const b=document.querySelector('#ctEvp [data-evp]');return b&&/Atletismo, CD 12/.test(b.textContent)}),await P.evaluate(()=>(document.querySelector('#ctHojeB')||{}).innerText.slice(0,300)));
await P.click('#ctEvp [data-evp="0"]');
T('escolher mostra a rolagem de Atletismo',!!await espera(P,()=>/Atletismo \(Força \+1, talentosa\)/.test((document.querySelector('#ctHjM')||{}).textContent||'')),await P.evaluate(()=>(document.querySelector('#ctHjM')||{}).textContent));
await P.evaluate(()=>document.querySelector('#ctBar [data-ctg="eu"]').click());await P.waitForTimeout(200);await P.evaluate(()=>document.querySelector('#ctSub [data-ctv="inv"]').click());
T('Força 8: o corpo carrega 21 kg (+10 da mochila = 31)',!!await espera(P,()=>/\/ 31 kg/.test((document.querySelector('#ctroot #ctPt')||{}).textContent||'')),await P.evaluate(()=>(document.querySelector('#ctroot #ctPt')||{}).textContent));
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`per 1.2.127: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
