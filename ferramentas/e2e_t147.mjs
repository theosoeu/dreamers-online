// 1.2.147 · Telas do menu (Coleção, Baralho do jogador, Cardbacks, Glossário, Save, Sala, Perícias, Inventário, Anotações) e da campanha (Status, Economia, Estabilidade, Itens, Eventos, Pesadelos, Campanhas)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_147_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const SHOT=process.env.SHOT||'';const sh=async(pg,n)=>{if(SHOT)await pg.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('file://'+F);await pg.waitForTimeout(700);
const J=async()=>{await pg.evaluate(()=>{ROLE='j';SV.me='tova';SV.fi=SV.fi||{};SV.fi.tova={co:6,fo:4,ag:7,st:4,in:5,sa:5};fiAll();homeJ()});await pg.waitForTimeout(250)};
const clk=async id=>{await pg.evaluate(i=>document.getElementById(i).click(),id);await pg.waitForTimeout(350)};
// 37 Coleção
await J();await clk('hpers');await clk('hc');
const co=await pg.evaluate(()=>({n:document.querySelectorAll('.p7mc').length,f:document.querySelectorAll('#p7col [data-p7cf]').length,ul:document.querySelectorAll('.st.co > ul').length}));
T('Coleção: cartas em grade com filtros, sem as listas de texto',co.n>=3&&co.f>=8&&co.ul===0,co);
await pg.evaluate(()=>{const b=[...document.querySelectorAll('[data-p7cf=tp]')].find(x=>/Fardos/.test(x.textContent));b.click()});await pg.waitForTimeout(150);
T('filtro Fardos mostra só fardos',await pg.evaluate(()=>{const L=[...document.querySelectorAll('.p7mc small')].map(s=>s.textContent);return L.length>=1&&L.every(t=>t==='Fardo')}));
await pg.evaluate(()=>{document.querySelector('[data-p7cf=tp].on').click()});await pg.waitForTimeout(100);
const nm1=await pg.evaluate(()=>document.querySelector('.p7mc b').textContent);await pg.fill('#p7cq',nm1);await pg.waitForTimeout(150);
T('busca filtra enquanto digita',await pg.evaluate(n=>{const L=[...document.querySelectorAll('.p7mc b')].map(b=>b.textContent);return L.length>=1&&L.length<document.querySelectorAll('.p7mc').length+1&&L.includes(n)&&document.activeElement.id==='p7cq'},nm1));
await pg.evaluate(()=>document.querySelector('.p7mc').click());await pg.waitForTimeout(300);
T('tocar abre a carta grande',await pg.evaluate(()=>!document.querySelector('#ov').hidden&&!!document.querySelector('#ov .p7big')));
await pg.evaluate(()=>{const b=[...document.querySelectorAll('#ov button')].find(x=>/Fechar/.test(x.textContent));b&&b.click()});await pg.waitForTimeout(500);await pg.fill('#p7cq','');await pg.waitForTimeout(200);await sh(pg,'colecao');
// 38 Baralho do jogador
await J();await clk('hpers');await clk('hdj');
const bj=await pg.evaluate(()=>({bj:!!document.querySelector('.p7bj'),bars:document.querySelectorAll('.p7bar').length,pills:document.querySelectorAll('.p7bj .m5pills,.p7bj [data-m5bf]').length,cont:(document.querySelector('.p7cont')||{}).textContent,num:!!document.querySelector('[data-p7gv="bj:num"]'),fd:!!document.querySelector('[data-p7gv="bj:fd"] li')}));
T('Baralho do jogador: contador, Meus números, gráfico de custo e fardos, sem filtros',bj.bj&&bj.bars===5&&bj.pills===0&&/\/30/.test(bj.cont)&&bj.num&&bj.fd,bj);
const d0=await pg.evaluate(()=>dsz('tova'));const pos=await pg.evaluate(()=>{const b=[...document.querySelectorAll('.p7bj [data-d$=":-1"]')].find(x=>!x.disabled);if(!b)return null;b.click();return b.dataset.d});await pg.waitForTimeout(200);
T('− tira uma carta do baralho',pos&&await pg.evaluate(d=>dsz('tova')===d-1,d0),pos);
await pg.evaluate(()=>{const b=[...document.querySelectorAll('.p7bj [data-d$=":1"]')].find(x=>!x.disabled);b&&b.click()});await pg.waitForTimeout(200);
T('+ põe de volta',await pg.evaluate(d=>dsz('tova')===d,d0));
await pg.evaluate(()=>document.querySelector('.p7bj [data-p7bt]').click());await pg.waitForTimeout(150);
T('tocar no nome mostra o texto da carta',await pg.evaluate(()=>!!document.querySelector('.p7bj .p7ct')));
await sh(pg,'baralho');
// 39 Cardbacks
await J();await clk('hpers');await clk('hcb');
const cb=await pg.evaluate(()=>({g:!!document.querySelector('.p7cbg'),lk:document.querySelectorAll('.p7lk').length,un:cbUnl('tova').length,tot:CBA.length,uso:document.querySelectorAll('.p7uso').length}));
T('Cardbacks: grade com o atual marcado e os trancados apagados',cb.g&&cb.uso===1&&cb.lk===cb.tot-cb.un,cb);
await pg.evaluate(()=>{const b=[...document.querySelectorAll('.p7cbg [data-cbs]')].find(x=>!x.classList.contains('p7uso'));b.click()});await pg.waitForTimeout(200);
T('tocar num verso liberado passa a usar',await pg.evaluate(()=>{const u=document.querySelector('.p7uso');return !!u&&u.dataset.cbs===cbOf('tova')}));
await sh(pg,'cardbacks');
// 40 Glossário
await J();await clk('hgl');
T('Glossário: seis assuntos em ladrilhos',await pg.evaluate(()=>document.querySelectorAll('.p7gls').length===6&&document.querySelector('#ov').hidden));
await pg.evaluate(()=>document.querySelector('[data-p7gl=kw]').click());await pg.waitForTimeout(100);
T('abrir um assunto lista os termos',await pg.evaluate(()=>document.querySelectorAll('.p7glt').length===GLOS.length));
await pg.fill('#p7gq','derrub');await pg.waitForTimeout(100);
T('busca acha em todos os assuntos',await pg.evaluate(()=>/Derrubado/.test(document.querySelector('#p7glb').textContent)));
await sh(pg,'glossario');
// 41 Save
await J();await clk('hs');
const sv=await pg.evaluate(()=>({est:(document.querySelector('.p7est7')||{}).textContent,ac:document.querySelectorAll('.p7acao').length,g:[...document.querySelectorAll('.p7sv details.p7gv')].map(d=>d.dataset.p7gv),old:!!document.querySelector('.p7sv #svt')}));
T('Save: estado no topo, Baixar e Carregar, cópias e apagar em gavetas',sv.ac===2&&/arquivo|navegador/.test(sv.est)&&sv.g.join()==='sv:bak,sv:mais,sv:apaga'&&sv.old,sv);
await pg.evaluate(()=>localStorage.setItem('dreamers.v1.bak',JSON.stringify(SV)));await J();await clk('hs');
T('Cópias automáticas mostra a cópia com Restaurar',await pg.evaluate(()=>!!document.querySelector('[data-p7bak]')));
await sh(pg,'save');
// 42 Sala (Mestre)
await pg.evaluate(()=>{ROLE='m';homeM();LAN.role='m';LAN.st='ok';LAN.code='K7QF2A';LAN.pl={q1:{id:'q1',char:'tova',pts:3,deck:30,own:12,fard:1}};LAN.log=['Tova entrou'];lanUI()});await pg.waitForTimeout(200);
const sa=await pg.evaluate(()=>({cod:(document.querySelector('.p7cod b')||{}).textContent,j:document.querySelectorAll('.p7jr').length,on:document.querySelectorAll('.p7on').length,luta:!!document.querySelector('[data-p7sl=luta]')}));
T('Sala: código grande, jogador com ponto verde e Começar a luta',sa.cod==='K7QF2A'&&sa.j===1&&sa.on===1&&sa.luta,sa);
await pg.evaluate(()=>document.querySelector('[data-p7sj=q1]').click());await pg.waitForTimeout(150);
T('tocar no jogador mostra Dar Estabilidade, Tirar, Roleta e Cardbacks',await pg.evaluate(()=>['ge','gt','gr','gc'].every(k=>document.querySelector('.p7ja [data-'+k+'=q1]'))));
await sh(pg,'sala');await pg.evaluate(()=>{LAN.role=null;LAN.st='off';LAN.pl={}});
// 51 Perícias
await J();await pg.evaluate(()=>{SV.per={tova:{c:{aco:'t',dip:'f',int:'x'},e:{n:'Navegação aérea',d:'x'}}}});await clk('hper');
const p0=await pg.evaluate(()=>({pz:!!document.querySelector('.p7pz'),g:document.querySelectorAll('.p7pg').length,dis:[...document.querySelectorAll('[data-p7r]')].every(b=>b.disabled),t:document.querySelector('.p7pr .p7nv.t')&&document.querySelector('.p7pr .p7nv.t').closest('.p7pr').firstChild.textContent}));
T('Perícias: grupos por atributo, marca talentosa, Rolar desligado fora da sala',p0.pz&&p0.g===6&&p0.dis&&p0.t==='Acrobacia',p0);
await pg.evaluate(()=>{window.__env=[];window.lanSend=m=>window.__env.push(m);LAN.role='j';LAN.st='ok';LAN.masterOn=true;pFicha()});await pg.waitForTimeout(150);
await pg.evaluate(()=>{window.lanSend=m=>window.__env.push(m)});
const sent=await pg.evaluate(()=>{const b=document.querySelector('[data-p7r=aco]');b.click();return window.__env.slice(-1)[0]});
T('Rolar manda a rolagem ao Mestre na hora (sem Mandar para o Mestre)',sent&&sent.data&&sent.data.k==='evq'&&sent.data.a==='livre'&&sent.data.sk==='aco'&&!/Mandar para o Mestre/.test(await pg.evaluate(()=>document.querySelector('.p7pz').textContent+((document.querySelector('#p7sh')||{}).textContent||''))),sent);
await pg.evaluate(()=>lanPlayerMsg({k:'pr7',r:{sk:'aco',cls:'t',d:[4,17],sel:1,mod:1,total:18,t:new Date(2026,11,16,14,32).getTime()}}));await pg.waitForTimeout(150);
const sh1=await pg.evaluate(()=>(document.querySelector('#p7sh')||{}).textContent||'');
T('a folha mostra os dados, o total e o horário em que foi enviada',/17/.test(sh1)&&/= 18/.test(sh1)&&/14:32/.test(sh1),sh1);
await sh(pg,'pericias');await pg.evaluate(()=>{document.querySelector('[data-p7rx]').click();LAN.role=null;LAN.st='off'});
await pg.evaluate(()=>{ROLE='m';SV.me=null;window.__env=[];PEV=null;pNetM({id:'q1',char:'tova'},{k:'evq',a:'livre',sk:'dip'})});await pg.waitForTimeout(100);
const ms=await pg.evaluate(()=>{const m=window.__env.slice(-1)[0];return {to:m&&m.to,k:m&&m.data.k,d:m&&m.data.r.d.length,t:m&&m.data.r.t>0}});
T('Mestre rola (é a autoridade), responde ao jogador com o horário',ms.to==='q1'&&ms.k==='pr7'&&ms.d===2&&ms.t,ms);
await pg.evaluate(()=>{ROLE='m';homeM()});await clk('hper');
T('Mestre vê "Rolagens dos jogadores" com o horário',await pg.evaluate(()=>{const g=document.querySelector('[data-p7gv="pzm:livre"]');return !!g&&/\d\d:\d\d/.test(g.textContent)&&/Diplomacia/.test(g.textContent)}));
// 52 Inventário
await pg.evaluate(()=>{SV.inv={tova:{r:1,notas:'O mapa tem um símbolo de Salus.',it:[{u:'a1',n:'Lanterna dos sonhos',d:'Acende sem fogo.',q:1},{u:'a2',n:'Corda',d:'10 m',q:2}]}}});await J();await clk('hinv');
const iv=await pg.evaluate(()=>({rows:document.querySelectorAll('.p7ib').length,inp:document.querySelectorAll('.p7iv input:not(#p7iq),.p7iv textarea').length,notas:/Salus/.test((document.querySelector('[data-p7gv="iv:notas"]')||{}).textContent||''),lock:!!document.querySelector('.p7lock')}));
T('Inventário: lista só de consulta, notas do Mestre e aviso',iv.rows===2&&iv.inp===0&&iv.notas&&iv.lock,iv);
await pg.evaluate(()=>document.querySelector('[data-p7iv=a1]').click());await pg.waitForTimeout(100);
T('tocar no item mostra a descrição',await pg.evaluate(()=>/Acende sem fogo/.test(document.querySelector('#p7il').textContent)));
await pg.fill('#p7iq','corda');await pg.waitForTimeout(100);T('busca filtra',await pg.evaluate(()=>document.querySelectorAll('.p7ib').length===1));
await sh(pg,'inventario');
// 53 Anotações
await J();await clk('hnt');await pg.evaluate(()=>{const b=document.querySelector('[data-nt=new]');b.click()});await pg.waitForTimeout(200);
const fm=await pg.evaluate(()=>({k:document.querySelector('#nt_k').closest('label').hidden,g:document.querySelector('#nt_g').closest('label').textContent.trim().startsWith('Tags')}));
T('Anotação nova: sem classificação pronta; campo Tags',fm.k&&fm.g,fm);
await pg.evaluate(()=>{document.querySelector('#nt_t').value='O velho conhece a Ordem';document.querySelector('#nt_c').value='Falou no porto.';document.querySelector('#nt_g').value='pista, Carcosa';document.querySelector('[data-nt=save]').click()});await pg.waitForTimeout(400);
const nt=await pg.evaluate(()=>({h:[...document.querySelectorAll('.p7diah')].map(x=>x.textContent),tg:[...document.querySelectorAll('.p7ent .p7tg')].map(x=>x.textContent),cor:!!document.querySelector('.p7ent .p7tg i[style*=background]'),pt:!!document.querySelector('.p7pt'),pls:[...document.querySelectorAll('[data-p7nt]')].map(x=>x.textContent),kf:document.querySelector('#ntkf').hidden}));
T('Diário por dia: a nota aparece em HOJE com as tags e o círculo colorido',nt.h[0]==='HOJE'&&nt.tg.join()==='pista,Carcosa'&&nt.cor&&nt.pt,nt);
T('Filtro por tag em pílulas (sem o seletor de classificação)',nt.pls.join()==='Todas,Carcosa,pista'&&nt.kf,nt);
await sh(pg,'anotacoes');
T('sem erros (menu)',errs.length===0,errs);await pg.context().close()}
// ---------- campanha (sem servidor) ----------
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('file://'+F);await pg.waitForTimeout(700);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(400)};
await pg.evaluate(()=>{ROLE='j';SV.me='dyuran';homeJ()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);await pg.evaluate(()=>{T138.LOC().dyuran='carcosa'});
await pg.evaluate(()=>document.querySelector('#ctBar [data-ctg=hoje]').click());await pg.waitForTimeout(300);
const st=await pg.evaluate(()=>({c:!!document.querySelector('#ctHojeB .st147'),on:(document.querySelector('#ctHojeB .st147on')||{}).textContent,tags:[...document.querySelectorAll('#ctHojeB .st147t .tag')].map(t=>t.textContent),pill:getComputedStyle(document.querySelector('#ctSub [data-ctv=camp][data-j]')).display}));
T('Status: cartão do personagem no topo do Hoje, com Estab. e Reputação',st.c&&st.tags.some(t=>/Estab/.test(t))&&st.tags.some(t=>/Reputação/.test(t))&&st.on==='neste aparelho',st);
T('a aba Conexão sai do menu',st.pill==='none',st);
await pg.evaluate(()=>document.querySelector('#ctHojeB [data-st147]').click());await pg.waitForTimeout(300);
T('tocar no estado de conexão abre a Conexão',await pg.evaluate(()=>!document.querySelector('#ctCamp').hidden));
await go('eu','fic');T('o mesmo cartão aparece no topo da Ficha',await pg.evaluate(()=>document.querySelector('#ctFicB').firstElementChild.classList.contains('st147')));
await sh(pg,'ct_ficha');
// Mestre
await pg.goto('file://'+F);await pg.waitForTimeout(600);await pg.evaluate(()=>{ROLE='m';homeM()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
await go('mestre','eco');
const ec=await pg.evaluate(()=>({r:[...document.querySelectorAll('.eco147r .eco147c')].map(x=>x.textContent),g:document.querySelectorAll('#ctEcoB > details.gv146').length,tab:[...document.querySelectorAll('#ctEcoB > table,#ctEcoB > .pnl table')].length}));
T('Economia: uma moeda por linha; tabelas em gavetas',ec.r.length===4&&ec.g>=2&&ec.tab===0,ec);
await sh(pg,'economia');
await go('mestre','itn');
await pg.evaluate(()=>{document.querySelector('[data-it147=novo]').click()});await pg.waitForTimeout(400);
T('Criar item abre o formulário',await pg.evaluate(()=>document.querySelector('details.gv146[data-gv146^="itn:Novos itens"]').open));
await pg.evaluate(()=>{document.getElementById('ctItnCat').value='Ferramenta';document.getElementById('ctItnL').value='Corda; 8; 2\nLanterna; 12; 0,5';const f=document.getElementById('ctItnF');f.requestSubmit()});await pg.waitForTimeout(400);
const it=await pg.evaluate(()=>({r:[...document.querySelectorAll('.it147r b')].map(x=>x.textContent),pl:[...document.querySelectorAll('[data-it147c]')].map(x=>x.textContent)}));
T('Itens: lista com os itens criados e pílula da categoria',it.r.some(t=>/Corda/.test(t))&&it.r.some(t=>/Lanterna/.test(t))&&it.pl.includes('Ferramenta'),it);
await pg.fill('#it147q','lant');await pg.waitForTimeout(100);{const L=await pg.evaluate(()=>[...document.querySelectorAll('.it147n>b')].map(b=>b.textContent));T('busca filtra a lista',L.length>=1&&L.every(t=>/lant/i.test(t)),L)}
await sh(pg,'itens');
await go('mestre','evt');
const ev=await pg.evaluate(()=>({r:[...document.querySelectorAll('.ev147r b')].map(x=>x.textContent),sw:document.querySelectorAll('.ev147r .sw147').length}));
T('Eventos: lista com chave, incluindo Ícelo parou de se mover',ev.r[0]==='Ícelo parou de se mover'&&ev.sw===ev.r.length,ev);
await pg.evaluate(()=>document.querySelector('[data-ev147=icelo]').click());await pg.waitForTimeout(200);
T('ligar a chave para Ícelo (registro e posição congelada)',await pg.evaluate(()=>!!CT147.TT().icPara&&CT147.TT().log[0].t==='Ícelo parou de se mover.'&&document.querySelector('[data-ev147=icelo]').classList.contains('on')));
await pg.evaluate(()=>document.querySelector('[data-ev147=icelo]').click());await pg.waitForTimeout(150);
T('desligar solta Ícelo',await pg.evaluate(()=>!CT147.TT().icPara));
await sh(pg,'eventos');
await go('mestre','pes');await pg.evaluate(()=>document.querySelector('[data-pscat]').click());await pg.waitForTimeout(300);
const pe=await pg.evaluate(()=>({r:[...document.querySelectorAll('.pe147r small')].map(x=>x.textContent),esc:!!document.querySelector('[data-gv146="pes:escala"] .fauna140')}));
T('Pesadelos: lista com perigo e prêmio; escala numa gaveta',pe.r.length>=1&&/perigo/.test(pe.r[0])&&pe.esc,pe);
await sh(pg,'pesadelos');
await go('eu','camp');
const cp=await pg.evaluate(()=>({ab:[...document.querySelectorAll('[data-cp147ab]')].map(x=>x.textContent),r:document.querySelectorAll('.cp147r').length,at:!!document.querySelector('.cp147r .tag'),sel:!!document.querySelector('#ctCpS')}));
T('Campanhas: abas, lista com a ativa marcada e Nova campanha',cp.ab.join()==='Campanhas,Códigos e entradas'&&cp.r>=1&&cp.at&&cp.sel,cp);
await sh(pg,'campanhas');
await pg.evaluate(()=>document.querySelector('[data-cp147ab=acs]').click());await pg.waitForTimeout(300);
T('a aba Códigos e entradas abre os Acessos',await pg.evaluate(()=>!document.querySelector('#ctAcs').hidden&&!!document.querySelector('#ctAcsB [data-cp147ab=camp]')));
T('sem erros (campanha)',errs.length===0,errs);await pg.context().close()}
// ---------- Estabilidade com servidor (Mestre) ----------
{const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor',api=(met,path,bd,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',bd===undefined?'':JSON.stringify(bd));const HM={'X-Mestre':S};
await api('PUT','/api/ct/c0',{itens:{time:{base:900*864e5,lastSync:Date.now(),rate:0,log:[]}}},HM);
const q=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];q.on('pageerror',e=>errs.push(e.message));q.on('dialog',d=>d.accept());
await q.route('https://dreamers.test/**',async r0=>{const r=r0.request(),u=new URL(r.url());if(u.pathname.startsWith('/api/')){const h=r.headers();const rc=await atender(store,S,r.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),r.postData()||'');return r0.fulfill({status:rc.status||200,contentType:'application/json',body:JSON.stringify(rc.corpo)})}return r0.fulfill({status:200,contentType:'text/html',body:HTML})});
await q.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(()=>{})});
await q.goto('https://dreamers.test/');await q.waitForTimeout(800);
await q.evaluate(async S=>{NV.pw=S;ROLE='m';homeM()},S);await q.evaluate(()=>document.querySelector('#hct').click());await q.waitForTimeout(800);
await q.evaluate(()=>{document.querySelector('#ctBar [data-ctg=mestre]').click();document.querySelector('#ctSub [data-ctv=est]').click()});await q.waitForTimeout(1200);
const es=await q.evaluate(()=>({p:document.querySelectorAll('.es147r').length,ch:document.querySelectorAll('#esP option').length,ped:[...document.querySelectorAll('.es147h')].map(h=>h.textContent),old:[...document.querySelectorAll('#ctEstB h3.ch')].some(h=>/Pedidos esperando/.test(h.textContent)),aj:!!document.querySelector('#ctEstB #esP')}));
T('Estabilidade: placar da mesa com − e + para cada personagem e pedidos em cartões',es.p===es.ch&&es.p>0&&es.ped[0]==='Estabilidade da mesa'&&/Pedidos/.test(es.ped[1])&&!es.old&&es.aj,es);
const fe=await q.evaluate(()=>{const b=document.querySelector('[data-es147$="|1"]'),id=b.dataset.es147.split('|')[0];b.click();return {id,p:document.querySelector('#esP').value,v:document.querySelector('#esV').value}});
T('o + do placar usa o Ajuste do Mestre (personagem e valor certos)',fe.p===fe.id&&fe.v==='1',fe);
SHOT&&await q.screenshot({path:SHOT+'/estabilidade.png',fullPage:true});
T('sem erros (servidor)',errs.filter(e=>!/WebSocket|fetch/i.test(e)).length===0,errs);await q.context().close()}
await b.close();console.log(bad?'FALHAS '+bad+' de '+(ok+bad):'TUDO OK '+ok);process.exit(bad?1:0);
