// 1.2.140 · Arcade em cartões, trabalhos de Onirologia, perigo 0–5, Hospedagem (estadia primeiro + estrelas); com servidor: Desafios em abas com PROCURA-SE, Bolsa com carteira primeiro e folha de compra, Pesquisa por rendimento
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_140_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const b=await chromium.launch();
// ---------- sem servidor ----------
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('file://'+F);await pg.waitForTimeout(700);
await pg.evaluate(()=>{SV.fi=SV.fi||{};['tova','nox','kaz','dyuran','bee'].forEach(k=>{SV.fi[k]=SV.fi[k]||{co:4,fo:4,ag:4,st:4,in:4,sa:4}});fiAll();ROLE='a';home()});await pg.waitForTimeout(300);
T('Arcade: quatro modos em cartões, sem o Jogar antigo nem a descrição',await pg.evaluate(()=>['duelo','maquina','equipes'].every(k=>document.querySelector('[data-arc140='+k+']'))&&/Montar do zero/.test(document.getElementById('hj').textContent)&&document.getElementById('hj').closest('.arc140')&&![...document.querySelectorAll('#app p')].some(p=>/Partida avulsa/.test(p.textContent)&&getComputedStyle(p).display!=='none')));
await pg.evaluate(()=>document.querySelector('[data-arc140=duelo]').click());await pg.waitForTimeout(400);
const du=await pg.evaluate(()=>({np:document.getElementById('np').value,a:document.getElementById('s0').value,b:document.getElementById('s1').value,av:!!document.querySelector('.arc140aviso')}));
T('Duelo rápido: preparação com 2 lutadores sorteados e diferentes',du.np==='2'&&du.a&&du.b&&du.a!==du.b&&du.av,du);
await pg.evaluate(()=>{ROLE='a';home()});await pg.evaluate(()=>document.querySelector('[data-arc140=equipes]').click());await pg.waitForTimeout(400);
T('Em equipes: 4 lutadores em dois times',await pg.evaluate(()=>document.getElementById('np').value==='4'&&['t0','t1','t2','t3'].map(i=>document.getElementById(i).value).join()==='1,1,2,2'));
await pg.evaluate(()=>{ROLE='a';home()});await pg.evaluate(()=>document.querySelector('[data-arc140=maquina]').click());await pg.waitForTimeout(400);
T('Contra a máquina: jogador 2 é máquina difícil',await pg.evaluate(()=>document.getElementById('botd').value==='2'));
await pg.evaluate(()=>{ROLE='a';home()});await pg.click('#hj .arc140x b');await pg.waitForTimeout(400);
T('tocar no texto do cartão Montar do zero abre a preparação',await pg.evaluate(()=>!!document.getElementById('np')));
await pg.evaluate(()=>{localStorage.setItem('dreamers_arc140',JSON.stringify({ids:['tova','nox'],times:[0,0],ar:8,bot:0}));ROLE='a';home()});
T('a última partida aparece para repetir',await pg.evaluate(()=>/Tova/.test((document.querySelector('[data-arc140=rep]')||{}).textContent||'')));
await pg.evaluate(()=>document.querySelector('[data-arc140=rep]').click());await pg.waitForTimeout(400);
T('Repetir prepara a mesma partida',await pg.evaluate(()=>document.getElementById('s0').value==='tova'&&document.getElementById('s1').value==='nox'&&document.getElementById('ar').value==='8'));
// campanha como Mestre
await pg.goto('file://'+F);await pg.waitForTimeout(600);await pg.evaluate(()=>{ROLE='m';homeM()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(400)};
T('Campanha: sem textos descritivos abaixo do nome das telas',await pg.evaluate(()=>[...document.querySelectorAll('#ctroot section>p.sub')].every(p=>getComputedStyle(p).display==='none')));
await go('mestre','eco');
const fn=await pg.evaluate(()=>{const t=document.querySelector('#ctroot').textContent;return {o:/Onirólogo/.test(t),e:/Estudante de Onirologia/.test(t)}});
T('Economia: Onirólogo e Estudante de Onirologia na lista de funções',fn.o&&fn.e,fn);
await go('mestre','pes');
const ps=await pg.evaluate(()=>({f:!!document.querySelector('#ctPesB .fauna140'),pg:[...document.querySelectorAll('#ctPesB .pg140')].map(x=>x.textContent)}));
T('Pesadelos: escala de perigo de 0 a 5 com os nomes',ps.f&&ps.pg.length===6&&ps.pg[0]==='0 · Seja gentil'&&ps.pg[5]==='5 · Sejam salvos',ps);
// Hospedagem do jogador
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.evaluate(()=>{ROLE='j';SV.me='dyuran';homeJ()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
await pg.evaluate(()=>{T138.LOC().dyuran='begston'});await go('cidade','hosp');
const h1=await pg.evaluate(()=>({est:!!document.querySelector('.hs140est'),lugares:document.querySelectorAll('#ctHospB .hs140l').length,estrelas:[...document.querySelectorAll('#ctHospB .hs140l .hs140')].map(x=>x.getAttribute('aria-label'))}));
T('Hospedagem: lugares da cidade com estrelas ao lado do nome',!h1.est&&h1.lugares>=2&&h1.estrelas.length===h1.lugares,h1);
T('o hotel tem mais estrelas que a hospedaria',await pg.evaluate(()=>{const L=[...document.querySelectorAll('#ctHospB .hs140l')].map(x=>[x.querySelector('b').textContent,+x.querySelector('.hs140').getAttribute('aria-label')[0]]);const ho=L.find(x=>/Hotel/.test(x[0])),hs=L.find(x=>/Hospedaria/.test(x[0]));return !ho||!hs||ho[1]>hs[1]}));
await pg.evaluate(()=>{T140.lanca('dyuran','RGL',2000,'teste');const s=document.getElementById('ctHpN');s.value='3';s.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(150);
await pg.evaluate(()=>{T140.hosp140&&0;const c=[...document.querySelectorAll('#ctHospB .hs140l')].find(x=>/Pousada/.test(x.textContent))||document.querySelector('#ctHospB .hs140l');c.querySelector('[data-hpbook]').click()});await pg.waitForTimeout(400);
T('depois de hospedar, a estadia aparece em primeiro lugar',await pg.evaluate(()=>{const e=document.querySelector('.hs140est');return !!e&&/falta/.test(e.textContent)&&e===document.querySelector('#ctHospB').children[1]}),await pg.evaluate(()=>document.querySelector('#ctHospB').textContent.slice(0,300)));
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
await go('cidade','des');t0=Date.now();while(Date.now()-t0<8000){if(await pg.evaluate(()=>!!document.querySelector('.ds140tabs')))break;await pg.waitForTimeout(300)}
T('Desafios em abas: Duelos, Pesadelos e NPCs',await pg.evaluate(()=>[...document.querySelectorAll('.ds140tabs [data-dst140]')].map(b=>b.dataset.dst140).join()==='duelos,pes,npc'));
T('começa em Duelos, com Pesadelos escondidos',await pg.evaluate(()=>!document.querySelector('[data-dsp=duelos]').hidden&&document.querySelector('[data-dsp=pes]').hidden));
await pg.evaluate(()=>document.querySelector('[data-dst140=pes]').click());await pg.waitForTimeout(300);
const cz=await pg.evaluate(()=>[...document.querySelectorAll('.ds140c')].map(c=>({h:c.querySelector('.ds140h').textContent,n:c.querySelector('.ds140nm').textContent,pg:c.querySelector('.ds140pg').textContent,pips:c.querySelectorAll('.ds140pips i.on').length,bt:!!c.querySelector('[data-ds=pedir]')})));
T('Pesadelos como cartazes PROCURA-SE',cz.length===2&&cz.every(c=>c.h==='PROCURA-SE'&&c.bt),cz);
T('perigo de 1 a 5 com o nome (Retirantes 5 · Sejam salvos; Boto pelo catálogo)',(()=>{const r=cz.find(c=>c.n==='Retirantes'),bo=cz.find(c=>c.n==='Boto');return r&&/5 · Sejam salvos/.test(r.pg)&&r.pips===5&&bo&&/perigo 1 · Seja cauteloso/.test(bo.pg)&&bo.pips===1})(),cz);
await pg.evaluate(()=>document.querySelector('.ds140c [data-ds=pedir][data-f=boto]').click());await pg.waitForTimeout(1200);
T('aceitar a caçada pelo cartaz chega ao servidor',[...M.keys()].some(k=>/des/.test(k))&&await pg.evaluate(()=>/caçada|Caçada|aceit/i.test(document.querySelector('#ctDsM').textContent)),await pg.evaluate(()=>document.querySelector('#ctDsM').textContent));
// trabalho por rendimento (direto no servidor, com a chave do aparelho)
const ch=await pg.evaluate(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/chave|pvk|key/i.test(k))return localStorage.getItem(k)}return ''});
const s0=M.get('ct:c0:s:dyuran').v.car.c.SLT;
const rr=await pg.evaluate(async()=>{const r=await fetch('/api/ct/c0/acao',{method:'POST',headers:{'Content-Type':'application/json','X-Chave':(pvChave&&pvChave('dyuran'))||''},body:JSON.stringify({tipo:'trabalhar',modo:'extra'})});return r.json()}).catch(e=>({erro:String(e)}));
T('Estudante de Onirologia: Pesquisa paga pelo teste de Conhecimento',rr.ok&&/Pesquisa: Estudante de Onirologia/.test(rr.msg)&&/Conhecimento/.test(rr.msg)&&M.get('ct:c0:s:dyuran').v.car.c.SLT>s0,rr);
// Bolsa
await go('cidade','bol');t0=Date.now();while(Date.now()-t0<8000){if(await pg.evaluate(()=>!!document.querySelector('.bo140c')))break;await pg.waitForTimeout(300)}
T('Bolsa: carteira primeiro, antes do índice e da lista',await pg.evaluate(()=>{const c=document.querySelector('.bo140c'),l=document.querySelector('.bo140lista');return !!c&&!!l&&(c.compareDocumentPosition(l)&Node.DOCUMENT_POSITION_FOLLOWING)>0}));
T('lista com preço e variação (minigráfico quando há histórico)',await pg.evaluate(()=>{const r=document.querySelectorAll('.bo140r');return r.length>=3&&[...r].every(x=>x.querySelector('.bo140p b')&&x.querySelector('.bo140v'))}));
await pg.evaluate(()=>document.querySelector('.bo140r').click());await pg.waitForTimeout(300);
T('tocar num ativo abre a folha de compra com 1, 5, 10 e Tudo',await pg.evaluate(()=>{const s=document.querySelector('.bo140sh');return !!s&&[...s.querySelectorAll('.bo140q .bo-ch')].map(b=>b.textContent).join()==='1,5,10,Tudo'}));
await pg.evaluate(()=>[...document.querySelectorAll('.bo140q .bo-ch')].find(b=>b.textContent==='5').click());await pg.waitForTimeout(200);
await pg.evaluate(()=>document.querySelector('.bo140sh [data-bo=buy]').click());await pg.waitForTimeout(1500);
T('comprar 5 pela folha: a carteira mostra a posição',await pg.evaluate(()=>/× 5/.test((document.querySelector('.bo140c')||{}).textContent||'')),await pg.evaluate(()=>[(document.querySelector('#ctBoM')||{}).textContent,(document.querySelector('.bo140c')||{}).textContent]));
await pg.screenshot({path:'/tmp/t140_bolsa.png',fullPage:true});
T('sem erros (com servidor)',errs.length===0,errs);
await b.close();console.log(`t140: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
