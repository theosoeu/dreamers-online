// 1.2.138 · jogador no navegador com o servidor: lojas em gavetas, comprar de outro personagem, abrir barraca, pôr à venda, Crimes (golpe), destinos desconhecidos como ????
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {atender} from '../src/banco.mjs';
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_138_exp_campanha_textual.html';const HTML=fs.readFileSync(F,'utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const CD=(await api('POST','/api/acessos/dyuran/gerar',undefined,HM)).corpo.codigo,CK=(await api('POST','/api/acessos/kaz/gerar',undefined,HM)).corpo.codigo;
const KK=(await api('POST','/api/login',{codigo:CK},{'CF-Connecting-IP':'7.7.7.7'})).corpo.chave;
for(const id of ['dyuran','kaz'])await api('PUT','/api/campanha/'+id,{dados:{fi:{co:3,ag:8,fo:5,st:8,in:4,sa:4},per:{c:{eng:'t'}},pts:3}},HM);
const eco={rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]},moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:2},Iwanaga:{cod:'IWA',ref:1,taxa:2},'Quedas Brasis':{cod:'CRZ',ref:1,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300},'New Regalo':{alu:600,ali:300,tra:300},Iwanaga:{alu:600,ali:300,tra:300},'Quedas Brasis':{alu:600,ali:300,tra:300}},funcoes:[]};
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco,loja:{lojas:[{id:'L1',nome:'Mercado de Carcosa',cidade:'carcosa',tipo:'mercado',rep:false,itens:[{id:'I1',n:'Corda',preco:20,p:2,v:2},{id:'I2',n:'Cantil',preco:14,p:.3,v:1}]}]}}},HM);
const fat=(loc,c)=>({v:{car:{c,ext:[]},loc,rep:{Salus:50},viag:[],inv:{bag:true,items:[],next:1},acoes:{n:6,dia:901}}});
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:fat('carcosa',{SLT:500}),kaz:fat('carcosa',{SLT:500})}},HM);
const AK=b=>api('POST','/api/ct/c0/acao',b,{'X-Chave':KK}).then(r=>r.corpo);
let r=await AK({tipo:'lpj_abrir',lt:'barraca',nome:'Banca do Kaz'});T('servidor: Kaz abre uma barraca em Carcosa',r.ok,r);
const lk=r.lpj.lojas[0].id;r=await AK({tipo:'lpj_estocar',lid:lk,item:{n:'Peixe seco',p:.5,v:.5},q:4,preco:6});T('servidor: Kaz põe peixe à venda',r.ok,r);
const sal=id=>M.get('ct:c0:s:'+id).v.car.c.SLT;
const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:844}});const pg=await c.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.addInitScript(()=>{window.__syPoll=1500});
await pg.route('https://dreamers.test/**',async q0=>{const q=q0.request(),u=new URL(q.url());if(u.pathname.startsWith('/api/')){const h=q.headers();const rc=await atender(store,S,q.method(),u,n=>n==='CF-Connecting-IP'?'1.1.1.1':(h[n.toLowerCase()]||''),q.postData()||'');return q0.fulfill({status:rc.status||200,contentType:'application/json',body:JSON.stringify(rc.corpo)})}
 return q0.fulfill({status:200,contentType:'text/html',body:HTML})});
await pg.routeWebSocket(/\/ws\//,ws=>{ws.onMessage(m=>{let o;try{o=JSON.parse(m)}catch(e){return}if(o.t==='hello')ws.send(JSON.stringify({t:'welcome',id:1,role:o.role,ips:[]}))})});
await pg.goto('https://dreamers.test/');await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.waitForSelector('#lgc');await pg.fill('#lgc',CD);await pg.click('#ov [data-lg=ok]');await pg.waitForSelector('#ov:not([hidden]) button[data-v="0"]');await pg.click('#ov button[data-v="0"]');await pg.waitForTimeout(800);
await pg.click('#hct');await pg.waitForSelector('#ctroot');
let t0=Date.now(),pr=false;while(Date.now()-t0<15000){pr=await pg.evaluate(()=>T138.LOC().dyuran==='carcosa'&&T138.LPJ().lojas.length===1).catch(()=>false);if(pr)break;await pg.waitForTimeout(400)}
T('o aparelho recebe o local e as lojas dos personagens',pr);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(500)};
await go('cidade','loja');
T('lojas começam fechadas em gavetas',await pg.evaluate(()=>{const g=[...document.querySelectorAll('#ctLoja details.gav')];return g.length>=2&&g.every(d=>!d.open)}));
T('a gaveta mostra quantos itens tem sem abrir',await pg.evaluate(()=>/2 itens/.test(document.querySelector('#ctLoja details.gav[data-gav=L1] summary').textContent)));
await pg.evaluate(()=>document.querySelector('#ctLoja details.gav[data-gav=L1] summary').click());await pg.waitForTimeout(200);
T('dentro: Comprar e Furtar',await pg.evaluate(()=>!!document.querySelector('[data-gav=L1] [data-ljbuy]')&&!!document.querySelector('[data-gav=L1] [data-ljfur]')));
await pg.evaluate(id=>{const d=document.querySelector('[data-gav="p'+id+'"]');d.open=true},lk);await pg.waitForTimeout(150);
T('loja do Kaz aparece com o dono e o estoque',await pg.evaluate(id=>/Kaz/.test(document.querySelector('[data-gav="p'+id+'"] summary').textContent)&&/Peixe seco/.test(document.querySelector('[data-gav="p'+id+'"]').textContent),lk));
const s0=sal('kaz');await pg.evaluate(id=>document.querySelector('[data-gav="p'+id+'"] [data-lpjbuy]').click(),lk);await pg.waitForTimeout(1200);
T('comprar do Kaz: o item vem para o inventário e o dinheiro vai para ele',sal('kaz')===s0+6&&await pg.evaluate(()=>{const v=JSON.parse(localStorage.getItem('dreamers_ct_inv')||'{}');return JSON.stringify(v).includes('Peixe seco')}),[sal('kaz'),s0]);
T('a gaveta aberta continua aberta depois da compra',await pg.evaluate(id=>document.querySelector('[data-gav="p'+id+'"]').open,lk));
// abrir barraca
await pg.evaluate(()=>{const d=document.querySelector('[data-gav=lpjNova]');d.open=true});await pg.fill('#lpjNm','Barraca do Dyuran');await pg.evaluate(()=>document.querySelector('[data-lpjabre]').click());await pg.waitForTimeout(1200);
const minha=await pg.evaluate(()=>T138.LPJ().lojas.find(l=>l.dono==='dyuran'));T('abre a própria barraca',!!minha&&sal('dyuran')<500-6,[minha,sal('dyuran')]);
if(minha){await pg.evaluate(id=>{const d=document.querySelector('[data-gav="p'+id+'"]');d.open=true},minha.id);
 await pg.evaluate(id=>{const s=document.querySelector('[data-lpjinv="'+id+'"]');s.value=s.options[1].value;document.querySelector('[data-lpjp="'+id+'"]').value='9';document.querySelector('[data-lpjest="'+id+'"]').click()},minha.id);await pg.waitForTimeout(1200);
 T('põe o peixe à venda: sai do inventário e entra no estoque',await pg.evaluate(()=>{const l=T138.LPJ().lojas.find(l=>l.dono==='dyuran');return l.itens.length===1&&l.itens[0].preco===9}),await pg.evaluate(()=>T138.LPJ()))}
// crimes
await go('cidade','crm');
T('aba Crimes com golpe, furto, roubo e contrabando',await pg.evaluate(()=>['crmgolpe','crmfurto','crmroubo','crmcontra'].every(k=>document.querySelector('[data-gav='+k+']'))));
await pg.evaluate(()=>{document.querySelector('[data-gav=crmgolpe]').open=true;document.querySelector('[data-crm=golpe]').click()});await pg.waitForTimeout(1300);
T('aplicar golpe: o resultado traz o teste de Enganação',await pg.evaluate(()=>/Enganação/.test(document.querySelector('#crmM').textContent)),await pg.evaluate(()=>document.querySelector('#crmM').textContent));
T('o histórico mostra o golpe',await pg.evaluate(()=>/Golpe/.test(document.querySelector('#ctCrmB').textContent)));
// pego: escolhas do detido
if(await pg.evaluate(()=>!!document.querySelector('.crmAbd [data-crmab=fianca]'))){M.get('ct:c0:s:dyuran').v.car.c.SLT=2000;await pg.evaluate(()=>document.querySelector('[data-crmab=fianca]').click());await pg.waitForTimeout(1300)}
delete M.get('ct:c0:s:dyuran').v.cad;
M.get('ct:c0:s:dyuran').v.proc={Salus:{n:5,w:w0}};M.get('ct:c0:s:dyuran').v.acoes={n:6,dia:901};M.get('ct:c0:s:dyuran').v.car.c.SLT=2000;
await pg.evaluate(()=>{document.querySelector('[data-gav=crmgolpe]').open=true;document.querySelector('[data-crm=golpe]').click()});await pg.waitForTimeout(1300);
T('pego no golpe: painel do detido com as 4 saídas',await pg.evaluate(()=>['render','fianca','suborno','lutar'].every(k=>document.querySelector('[data-crmab='+k+']'))),await pg.evaluate(()=>document.querySelector('#crmM').textContent));
T('procurado 5: pelo menos 6 guardas',await pg.evaluate(()=>{const m=document.querySelector('[data-crmab=lutar]').textContent.match(/(\d+) guarda/);return m&&+m[1]>=6}),await pg.evaluate(()=>document.querySelector('[data-crmab=lutar]').textContent));
T('detido: os crimes ficam bloqueados',await pg.evaluate(()=>document.querySelector('[data-crm=golpe]').disabled));
await pg.screenshot({path:'/tmp/abd_j.png',fullPage:true});
await pg.evaluate(()=>document.querySelector('[data-crmab=fianca]').click());await pg.waitForTimeout(1300);
T('pagar fiança: sai sem cadeia',await pg.evaluate(()=>!document.querySelector('.crmAbd')&&/Fiança paga/.test(document.querySelector('#crmM').textContent)),await pg.evaluate(()=>document.querySelector('#crmM').textContent));
M.get('ct:c0:s:dyuran').v.acoes={n:6,dia:901};
await pg.evaluate(()=>{document.querySelector('[data-gav=crmgolpe]').open=true;document.querySelector('[data-crm=golpe]').click()});await pg.waitForTimeout(1300);
await pg.evaluate(()=>document.querySelector('[data-crmab=lutar]').click());await pg.waitForTimeout(1300);
T('lutar: fica cercado esperando o Mestre',await pg.evaluate(()=>/cercam você/.test(document.querySelector('.crmAbd').textContent)&&!document.querySelector('[data-crmab]')));
r=await api('POST','/api/ct/c0/acao',{tipo:'abd_luta',pj:'dyuran',res:'venceu'},HM).then(x=>x.corpo);T('servidor: o Mestre registra a vitória contra os guardas',r.ok,r);
// viagem
await go('mundo','trip');await pg.waitForTimeout(400);
const op=await pg.evaluate(()=>[...document.querySelectorAll('#ctTo option')].map(o=>o.textContent));
T('destinos desconhecidos aparecem como ????',op.includes('????')&&op.includes('Carcosa')&&!op.includes('Lyko'),op);
T('os ???? vêm depois dos conhecidos',op.indexOf('????')>op.lastIndexOf(op.filter(x=>x!=='????').slice(-1)[0]),op);
await pg.evaluate(()=>{const s=document.querySelector('#ctTo');s.value=[...s.options].find(o=>o.textContent==='????').value;document.querySelector('#ctGo').click()});await pg.waitForTimeout(600);
const res=await pg.evaluate(()=>document.querySelector('#ctRes').textContent);
T('a rota para um ???? não mostra o nome do lugar',/\?\?\?\?/.test(res)&&!['Lyko','Ouvá','Lagou','Kouda'].some(n=>res.includes(n)),res.slice(0,300));
await pg.screenshot({path:'/tmp/crime138.png',fullPage:true});
T('sem erros',errs.length===0,errs);
await b.close();console.log(`crime138: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
