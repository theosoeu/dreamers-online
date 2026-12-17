// 1.2.146 · Telas Mundo e Eu: Notícias v3, Tempo v2 (Ícelo pode parar), Bestiário v1, Carteira v1, Imóveis v1, Inventário v3, Equipamentos v2 (sem Confiança), Missões v3
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_146_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const SHOT=process.env.SHOT||'';
const sh=async(pg,n)=>{if(SHOT)await pg.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('file://'+F);await pg.waitForTimeout(700);
await pg.evaluate(()=>{ROLE='m';homeM()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(400)};
// jornais e notícias
await pg.evaluate(()=>{const N=T146X.NEWS(),w=T146X.now();N.veic.forEach(v=>v.sug=false);const v0=N.veic[0],v1=N.veic[1];v0.cidades=v0.cidades||[];v0.cidades.push('carcosa');v1.cidades=v1.cidades||[];v1.cidades.push('carcosa');
  N.itens.push({id:'nA',veic:v0.id,tit:'Feira das Marés abre amanhã',txt:'Barracas no porto.',w:w-3600e3},{id:'nB',veic:v1.id,tit:'Trem atrasado em Begston',txt:'Linha norte parada.',w:w-60e3},{id:'nC',veic:v0.id,tit:'Notícia velha',txt:'x',w:w-3*24*3600e3});T146X.saveNews()});
await go('mundo','news');
const nm=await pg.evaluate(()=>({rows:[...document.querySelectorAll('#ctNewsB .nw146r')].map(r=>r.querySelector('b').textContent),pills:document.querySelectorAll('#ctNewsB [data-nw146f]').length,ger:!!document.querySelector('#ctNewsB > details')}));
T('Notícias (Mestre): linha do tempo da mais nova para a mais antiga',nm.rows[0]==='Trem atrasado em Begston'&&nm.rows[1]==='Feira das Marés abre amanhã'&&nm.rows[2]==='Notícia velha',nm);
T('Notícias (Mestre): pílulas Tudo + jornais e o Gerenciar jornais mantido',nm.pills>=3&&nm.ger,nm);
// tempo
await go('mundo','time');await pg.waitForTimeout(400);
const tp=await pg.evaluate(()=>({r:!!document.querySelector('#tp146 .tp146r'),q:document.querySelectorAll('#tp146 .tp146q').length,t:document.querySelector('#tp146 .tp146t').textContent,m:!document.querySelector('.tp146m').hidden,rate:document.querySelectorAll('.tp146m [data-ctrate]').length,log:!!document.querySelector('#ctTime details #ctLog')}));
T('Tempo: roda com as quatro estações e o relógio no centro',tp.r&&tp.q===4,tp);
T('Tempo: texto "Ícelo visita o/a ESTAÇÃO"',/^Ícelo (visita (o (Verão|Outono|Inverno)|a Primavera)|segue para (o|a) )/.test(tp.t),tp.t);
T('Tempo: controles do Mestre numa gaveta própria; registro numa gaveta',tp.m&&tp.rate===4&&tp.log,tp);
const p0=await pg.evaluate(()=>T146X.ic(T146X.now()).pos);
await pg.evaluate(()=>document.querySelector('[data-tp146=ic]').click());await pg.waitForTimeout(400);
const pa=await pg.evaluate(()=>({t:document.querySelector('#tp146 .tp146t').textContent,par:!!document.querySelector('.tp146i.par'),log:T146X.TT().log[0].t,ic:T146X.ic(T146X.now()+40*24*3600e3).txt,bt:document.querySelector('[data-tp146=ic]').textContent}));
T('Evento do Mestre: Ícelo parou de se mover (tela, registro e posição congelada)',/^Ícelo parou de se mover\./.test(pa.t)&&pa.par&&pa.log==='Ícelo parou de se mover.'&&pa.ic==='Ícelo parou de se mover.'&&/volta/.test(pa.bt),pa);
const fz=await pg.evaluate(()=>{const a=T146X.ic(T146X.now()+5*24*3600e3).pos,b=T146X.ic(T146X.now()+50*24*3600e3).pos;return JSON.stringify(a)===JSON.stringify(b)});T('parada: a posição de Ícelo não muda com o tempo',fz);
await pg.evaluate(()=>document.querySelector('[data-tp146=ic]').click());await pg.waitForTimeout(300);
const rv=await pg.evaluate(()=>({log:T146X.TT().log[0].t,t:document.querySelector('#tp146 .tp146t').textContent,off:T146X.TT().icOff>=0,par:T146X.TT().icPara}));
T('Ícelo volta a se mover e continua de onde parou',rv.log==='Ícelo volta a se mover.'&&!/parou/.test(rv.t)&&rv.off&&!rv.par,rv);
await sh(pg,'mestre_tempo');
// jogador
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.evaluate(()=>{ROLE='j';SV.me='dyuran';homeJ()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
await pg.evaluate(()=>{T138.LOC().dyuran='carcosa'});
await pg.evaluate(()=>{const k=Object.keys(localStorage).filter(k=>/nwlido/.test(k));k.forEach(x=>localStorage.removeItem(x))});
await go('mundo','news');
await pg.evaluate(()=>{const N=T146X.NEWS();N.itens.push({id:'nD',veic:N.veic[0].id,tit:'Recém-chegada',txt:'Texto completo da notícia.',w:T146X.now()});T146X.saveNews();T146X.ren.news()});
const nj=await pg.evaluate(()=>({top:document.querySelector('.nw146t').textContent,dots:document.querySelectorAll('.nw146n').length,ger:!!document.querySelector('#ctNewsB > details')}));
T('Notícias (jogador): 1 nova desde a última visita, com ponto azul',/1 nova/.test(nj.top)&&nj.dots===1&&!nj.ger,nj);
await pg.evaluate(()=>document.querySelector('[data-nw146a=nD]').click());await pg.waitForTimeout(200);
const nx=await pg.evaluate(()=>({x:(document.querySelector('.nw146r.ab .nw146x')||{}).textContent,dots:document.querySelectorAll('.nw146n').length}));
T('tocar abre o texto e marca como lida',nx.x==='Texto completo da notícia.'&&nx.dots===0,nx);
await pg.evaluate(()=>{const p=[...document.querySelectorAll('[data-nw146f]')][2];p&&p.click()});await pg.waitForTimeout(200);
T('pílula de um jornal filtra a lista',await pg.evaluate(()=>{const n=document.querySelectorAll('.nw146r').length;return n>=1&&n<4}));
await sh(pg,'noticias');
// tempo (jogador): sem controles
await go('mundo','time');await pg.waitForTimeout(400);
T('Tempo (jogador): sem os controles do Mestre',await pg.evaluate(()=>document.querySelector('.tp146m').hidden&&!!document.querySelector('#tp146 .tp146r')));
await sh(pg,'tempo');
// carteira
await pg.evaluate(()=>{T140.lanca('dyuran','RGL',2000,'Salário');});await go('eu','car');await pg.waitForTimeout(300);
const cr=await pg.evaluate(()=>({tiles:document.querySelectorAll('#ctCarB .car146m').length,first:(document.querySelector('#ctCarB > details.gv146')||{}).dataset,hoje:(document.querySelector('[data-gv146="car:hoje"]')||{}).open,gv:[...document.querySelectorAll('#ctCarB > details.gv146')].map(d=>d.dataset.gv146)}));
T('Carteira: moedas em ladrilhos, Hoje aberto primeiro, demais em gavetas',cr.tiles===4&&cr.hoje===true&&cr.gv[0]==='car:hoje'&&cr.gv.length>=4,cr);
T('Carteira: lançamento de hoje aparece em Hoje',await pg.evaluate(()=>/Salário/.test(document.querySelector('[data-gv146="car:hoje"]').textContent)));
await sh(pg,'carteira');
// inventário
await go('eu','inv');await pg.waitForTimeout(300);
const f0=await pg.evaluate(()=>({m:!!document.querySelector('.inv146m'),add:!!document.querySelector('#inv146add #ctAdd')}));
T('Inventário: cartão da mochila e o formulário de adicionar numa gaveta',f0.m&&f0.add,f0);
await pg.evaluate(()=>{document.querySelector('[data-gv146="inv:add"]').open=true;const f=document.getElementById('ctAdd');const set=(sel,v)=>{const e=f.querySelector(sel);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};
  const ins=[...f.querySelectorAll('input')];ins[0].value='Lanterna';ins.slice(1).forEach(i=>{if(i.type==='number')i.value=i.value||'1'});f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))});await pg.waitForTimeout(300);
const iv=await pg.evaluate(()=>({rows:[...document.querySelectorAll('#inv146 .inv146l .inv146n b')].map(b=>b.textContent),items:T146X.INV().items.map(i=>i.n)}));
T('adicionar item pelo formulário de sempre: aparece na lista',iv.rows.includes('Lanterna'),iv);
await pg.evaluate(()=>[...document.querySelectorAll('#inv146 [data-inv146a]')].find(b=>/Lanterna/.test(b.textContent)).click());await pg.waitForTimeout(200);
const ac=await pg.evaluate(()=>[...document.querySelectorAll('.inv146ac [data-cta]')].map(b=>b.dataset.cta));
T('tocar no item mostra −, +, Guardar e Remover',['dec','inc','mv','rm'].every(k=>ac.includes(k)),ac);
await pg.evaluate(()=>document.querySelector('.inv146ac [data-cta=inc]').click());await pg.waitForTimeout(200);
T('o + aumenta a quantidade',await pg.evaluate(()=>T146X.INV().items.find(i=>i.n==='Lanterna').q===2));
await pg.evaluate(()=>{[...document.querySelectorAll('#inv146 [data-inv146a]')].find(b=>/Lanterna/.test(b.textContent)).getAttribute('aria-expanded')==='true'||[...document.querySelectorAll('#inv146 [data-inv146a]')].find(b=>/Lanterna/.test(b.textContent)).click()});await pg.waitForTimeout(100);
await pg.evaluate(()=>document.querySelector('.inv146ac [data-cta=mv]').click());await pg.waitForTimeout(200);
T('Guardar leva o item para a gaveta Guardado',await pg.evaluate(()=>/Lanterna/.test(document.querySelector('[data-gv146="inv:g"]').textContent)&&!/Lanterna/.test(document.querySelector('#inv146 .inv146l').textContent)));
await pg.fill('#inv146q','xyz');await pg.waitForTimeout(150);
T('busca filtra e mantém o foco no campo',await pg.evaluate(()=>document.activeElement&&document.activeElement.id==='inv146q'&&/Guardado/.test(document.querySelector('[data-gv146="inv:g"] summary').textContent)&&!/Lanterna/.test(document.querySelector('[data-gv146="inv:g"]').textContent)));
await pg.fill('#inv146q','');await sh(pg,'inventario');
// missões
await pg.evaluate(()=>{const M=T146X.MIS();M.push({id:'mx1',tit:'Levar cartas ao farol',cat:'entrega',val:300,cod:'SLT',origem:'carcosa',vis:'todos',estado:'aberta',w:T146X.now(),prazo:T146X.now()+5*24*3600e3},{id:'mx2',tit:'Caçar ratos',cat:'serviços',val:100,cod:'SLT',origem:'carcosa',vis:'todos',estado:'aceita',por:'dyuran',w:T146X.now()})});
await go('eu','mis');await pg.waitForTimeout(300);
const ms=await pg.evaluate(()=>({h:(document.querySelector('.mi146h')||{}).textContent,p:[...document.querySelectorAll('.mi146p b')].map(b=>b.textContent),suas:(document.querySelector('[data-gv146="mis:suas"]')||{}).textContent||''}));
T('Missões: mural da cidade com o papel aberto',/^Mural de /.test(ms.h)&&ms.p.includes('Levar cartas ao farol')&&!ms.p.includes('Caçar ratos'),ms);
T('Suas missões em gaveta com a aceita em andamento',/1 em andamento/.test(ms.suas)&&/Caçar ratos/.test(ms.suas),ms.suas.slice(0,200));
await pg.evaluate(()=>document.querySelector('[data-mi146=mx1]').click());await pg.waitForTimeout(200);
T('tocar no papel mostra o cartão com Aceitar',await pg.evaluate(()=>!!document.querySelector('.mi146d [data-misac=mx1]')));
await sh(pg,'missoes');
T('sem erros (sem servidor)',errs.length===0,errs);await pg.context().close()}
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
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(900)};
// bestiário
await pg.evaluate(()=>{const C=T138.CORPO();C.dyuran=C.dyuran||{};C.dyuran.bes={boto:{nome:'Boto',n:1,notas:'Vive no rio.'}};T146X.ren.best()});
await go('mundo','bes');await pg.evaluate(()=>{const C=T138.CORPO();C.dyuran=C.dyuran||{};C.dyuran.bes={boto:{nome:'Boto',n:1}};T146X.ren.best()});await pg.waitForTimeout(300);
const bs=await pg.evaluate(()=>[...document.querySelectorAll('.be146c')].map(c=>({t:c.querySelector('.be146t').textContent,n:c.querySelector('b').textContent,s:c.querySelector('small').textContent,des:c.classList.contains('des')})));
T('Bestiário: cartaz PROCURA-SE do Boto com só elemento e perigo',bs.some(c=>c.t==='PROCURA-SE'&&c.n==='Boto'&&/perigo ●○○○○/.test(c.s)),bs);
T('Bestiário: o desconhecido fica como cartaz sem nome e sem "não encontrado"',bs.some(c=>c.des&&c.t==='DESCONHECIDO'&&c.n==='?')&&!/não encontrado/i.test(JSON.stringify(bs)),bs);
SHOT&&await pg.screenshot({path:SHOT+'/bestiario.png',fullPage:true});
// imóveis
await go('eu','imo');await pg.waitForTimeout(500);
const im=await pg.evaluate(()=>({p:[...document.querySelectorAll('#ctImoB [data-im146]')].map(b=>b.dataset.im146),vis:[...document.querySelectorAll('#ctImoB .imo146p')].filter(p=>!p.hidden).length}));
T('Imóveis: pílulas e uma seção por vez',im.p.includes('comprar')&&im.vis===1,im);
if(im.p.includes('comprar')){await pg.evaluate(()=>document.querySelector('[data-im146=comprar]').click());await pg.waitForTimeout(200);T('trocar de pílula mostra Comprar',await pg.evaluate(()=>!!document.querySelector('[data-im146=comprar].on')&&[...document.querySelectorAll('#ctImoB .imo146p')].filter(p=>!p.hidden).length===1))}
SHOT&&await pg.screenshot({path:SHOT+'/imoveis.png',fullPage:true});
// equipamentos
await go('eu','corpo');await pg.waitForTimeout(500);
const eq=await pg.evaluate(()=>({s:[...document.querySelectorAll('.eq146l .eq146r[data-slot]')].map(x=>x.dataset.slot).join(),bag:!!document.querySelector('.eq146l .eq146bag [data-eq146=bag]'),conf:/Confiança/.test(document.querySelector('#ctCorpoB').textContent),sel:(()=>{const e=document.getElementById('eqFd');return !!e&&e.offsetParent!==null})()}));
T('Equipamentos: lista com Fardo, Ferramenta onírica e Mochila',eq.s==='fardo,ferr'&&eq.bag,eq);
T('Equipamentos: sem a seção Confiança para o jogador',!eq.conf,eq);
T('o seletor de Fardo continua à mão na linha',eq.sel,eq);
await pg.evaluate(()=>document.querySelector('[data-eq146=bag]').click());await pg.waitForTimeout(300);
T('Mochila leva ao Inventário',await pg.evaluate(()=>!!document.querySelector('#inv146')&&document.querySelector('#ctInv').offsetParent!==null));
await go('eu','corpo');await pg.waitForTimeout(400);
SHOT&&await pg.screenshot({path:SHOT+'/equipamentos.png',fullPage:true});
T('sem erros (com servidor)',errs.filter(e=>!/WebSocket|fetch/i.test(e)).length===0,errs);
await b.close();console.log(bad?'FALHAS '+bad+' de '+(ok+bad):'TUDO OK '+ok);process.exit(bad?1:0);
