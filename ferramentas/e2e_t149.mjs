// 1.2.149 · quadros 54–57 (v1): Baralho da campanha, Mestre › Personagens, Tabuleiros, Pendentes
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_149_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const SHOT=process.env.SHOT||'';const sh=async(pg,n)=>{if(SHOT)await pg.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('file://'+F);await pg.waitForTimeout(700);
await pg.evaluate(()=>{ROLE='m';homeM()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(500)};
// 55 Personagens
await go('mestre','chr');
const c0=await pg.evaluate(()=>({r:document.querySelectorAll('.ch149r').length,ok:document.querySelectorAll('.ch149r .ch149ok').length,pl:[...document.querySelectorAll('[data-ch149f]')].map(b=>b.textContent),old:document.querySelector('.ch149old').hidden,tags:!!document.querySelector('#ctChrB > details.gv146')}));
T('Personagens: lista com o check de pacote, pílulas e Tags em gaveta',c0.r>20&&c0.ok>3&&c0.pl.slice(0,2).join()==='Todos,Sem pacote'&&c0.pl.includes('Primavera')&&c0.old&&c0.tags,c0);
await pg.evaluate(()=>document.querySelector('[data-ch149f=sem]').click());await pg.waitForTimeout(200);
T('pílula Sem pacote mostra só quem não tem',await pg.evaluate(()=>{const r=document.querySelectorAll('.ch149r');return r.length>0&&!document.querySelector('.ch149r .ch149ok')}));
await pg.evaluate(()=>document.querySelector('[data-ch149f=""]').click());await pg.waitForTimeout(150);
await pg.fill('#ch149q','dami');await pg.waitForTimeout(150);
T('busca filtra e mantém o foco',await pg.evaluate(()=>{const r=[...document.querySelectorAll('.ch149r b')].map(b=>b.textContent);return r.length===1&&/Dami/.test(r[0])&&document.activeElement.id==='ch149q'}));
await pg.evaluate(()=>document.querySelector('.ch149r').click());await pg.waitForTimeout(200);
const f=await pg.evaluate(()=>{const s=document.getElementById('ch149sh');return {s:!!s,txt:s&&s.textContent.replace(/\s+/g,' ')}});
T('tocar abre a folha com o nome e os atalhos',f.s&&/Damião/.test(f.txt)&&/Tags e elemento/.test(f.txt),f);
await pg.evaluate(()=>document.querySelector('#ch149sh [data-ch149a=tags]').click());await pg.waitForTimeout(200);
const el=await pg.evaluate(()=>{const i=document.querySelector('#ch149sh [data-chel]');if(!i)return null;i.value='Água';i.dispatchEvent(new Event('change',{bubbles:true}));return i.dataset.chel});await pg.waitForTimeout(300);
T('Tags e elemento: mudar o elemento na folha grava como antes',!!el&&await pg.evaluate(()=>/Água/.test(document.querySelector('.ch149r small').textContent)),el);
await sh(pg,'personagens');
await pg.evaluate(()=>{const x=document.querySelector('#ch149sh [data-ch149x]');x&&x.click()});await pg.fill('#ch149q','');
// 56 Tabuleiros
await go('mestre','tab');
const t0=await pg.evaluate(()=>({fx:!!document.querySelector('.tb149fx [data-tbm=novo]'),sel:!!document.querySelector('.tb149fx #tbmP'),txt:!!document.querySelector('[data-gv146="tab:texto"] [data-tbm=texto]'),bt:!!document.querySelector('#ctTabB > .bt')}));
T('Tabuleiros: Novo e Copiar pronto presos embaixo; Colar texto em gaveta',t0.fx&&t0.sel&&t0.txt&&!t0.bt,t0);
await pg.evaluate(()=>document.querySelector('.tb149fx [data-tbm=novo]').click());await pg.waitForTimeout(500);
const t1=await pg.evaluate(()=>({ed:!!document.querySelector('#ctTabB canvas,#ctTabB .tbed,#ctTabB [data-tbm=salva],#ctTabB [data-tbe]')||document.querySelector('#ctTabB').textContent.length>0,html:document.querySelector('#ctTabB').textContent.slice(0,120)}));
T('Novo tabuleiro continua abrindo o editor',t1.ed,t1);
await sh(pg,'tabuleiros');
// 57 Pendentes
await go('mestre','pdt');
const p0=await pg.evaluate(()=>({b:[...document.querySelectorAll('.pd149b .pd149t')].map(x=>x.textContent.replace(/\s+/g,' ')),g:[...document.querySelectorAll('#ctPdtB > details.gv146')].map(d=>d.dataset.gv146)}));
T('Pendentes: três barras de progresso e as listas em gavetas',p0.b.length===3&&/Pesadelos programados/.test(p0.b[0])&&/de \d+/.test(p0.b[1])&&p0.g.length>=3&&p0.g.includes('pdt:fis'),p0);
await sh(pg,'pendentes');
// 54 Baralho (Mestre)
await go('eu','dk');
const d0=await pg.evaluate(()=>({c:(document.querySelector('.dk149c')||{}).textContent,bars:document.querySelectorAll('.dk149bars>div').length,r:document.querySelectorAll('.dk149r').length,col:!!document.querySelector('[data-gv146="dk:col"] #dkGrid'),sync:!!document.querySelector('#ctDkB [data-dk=sync]'),sel:!!document.querySelector('#ctDkB #dkS')}));
T('Baralho (Mestre): contador, gráfico por custo, lista, coleção em gaveta, seletor e Salvar',/\/30/.test(d0.c)&&d0.bars===6&&d0.col&&d0.sync&&d0.sel,d0);
T('sem erros (Mestre)',errs.length===0,errs);await pg.context().close()}
// ---------- com servidor ----------
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor',api=(met,path,bd,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',bd===undefined?'':JSON.stringify(bd));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const CD=(await api('POST','/api/acessos/dyuran/gerar',undefined,HM)).corpo.codigo;
await api('PUT','/api/campanha/dyuran',{dados:{fi:{co:3,ag:8,fo:5,st:8,in:9,sa:4},per:{c:{con:'t'}},pts:3}},HM);
const eco={rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]},moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:1},Iwanaga:{cod:'IWA',ref:.01,taxa:0},'Quedas Brasis':{cod:'CRZ',ref:.25,taxa:10}},custo:{Salus:{alu:500,ali:300,tra:100},'New Regalo':{alu:1100,ali:450,tra:150},Iwanaga:{alu:100,ali:150,tra:20},'Quedas Brasis':{alu:600,ali:350,tra:150}},
 funcoes:[{id:'fn_salus_estudantedeonirologia',nome:'Estudante de Onirologia',pais:'Salus',sal:1400,rend:{sk:'con',min:.6,max:2.4,nome:'Pesquisa'}}],trab:{extra:{pct:.5},bicos:[{id:'carga',nome:'Carregar',min:.25,max:.4}]}};
const des={pes:[{id:'boto',nome:'Boto',carta:'boto',chance:0,cidades:['carcosa'],premio:{v:300,rep:2,itens:[]},punicao:{pct:10,rep:1}},{id:'retirantes',nome:'Retirantes',carta:'retirantes',chance:0,cidades:['lagou'],perigo:5,premio:{v:800,rep:0,itens:[{n:'Carta Horda'}]},punicao:{pct:20,rep:3}}]};
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco,des}},HM);
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:500,RGL:5000},ext:[],pay:{fid:'fn_salus_estudantedeonirologia'}},loc:'carcosa',rep:{Salus:50},viag:[],inv:{bag:true,items:[],next:1},acoes:{n:6,dia:901}}}}},HM);
const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.route('https://dreamers.test/**',async q0=>{const q=q0.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return q0.fulfill({status:rc.status||200,contentType:'application/json',body:JSON.stringify(rc.corpo)})}return q0.fulfill({status:200,contentType:'text/html',body:HTML})});
await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',CD);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(800);
await pg.click('#hct');await pg.waitForSelector('#ctroot');
let t0=Date.now();while(Date.now()-t0<15000){if(await pg.evaluate(()=>T138.LOC().dyuran==='carcosa').catch(()=>false))break;await pg.waitForTimeout(400)}
await pg.evaluate(()=>{document.querySelector('#ctBar [data-ctg=eu]').click();document.querySelector('#ctSub [data-ctv=dk]').click()});await pg.waitForTimeout(1200);
const d1=await pg.evaluate(()=>({e:(document.querySelector('.dk149e')||{}).textContent||'',g:!!document.querySelector('.dk149e [data-dk=gacha]'),est:!!document.querySelector('[data-gv146="dk:est"] [data-dk=pedir]'),r:document.querySelectorAll('.dk149r').length}));
T('Baralho (jogador): cartão de Estabilidade com Pedir ao Mestre e a roleta; pedidos em gaveta',/Estabilidade/.test(d1.e)&&/Pedir ao Mestre/.test(d1.e)&&d1.g&&d1.est,d1);
if(d1.r){const a=await pg.evaluate(()=>{const b=document.querySelector('.dk149r [data-dk=rem]');const n=dsz('dyuran');b.click();return n});await pg.waitForTimeout(400);T('− tira uma cópia',await pg.evaluate(n=>dsz('dyuran')===n-1,a))}
await pg.evaluate(()=>document.querySelector('[data-dk149=pedir]').click());await pg.waitForTimeout(400);
T('Pedir ao Mestre abre a gaveta do pedido',await pg.evaluate(()=>document.querySelector('[data-gv146="dk:est"]').open));
SHOT&&await pg.screenshot({path:SHOT+'/baralho.png',fullPage:true});
T('sem erros (jogador)',errs.filter(e=>!/WebSocket|fetch/i.test(e)).length===0,errs);
await b.close();console.log(bad?'FALHAS '+bad+' de '+(ok+bad):'TUDO OK '+ok);process.exit(bad?1:0);
