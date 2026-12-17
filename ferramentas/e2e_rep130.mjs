// 1.2.130 · luta reproduzível: grava uma luta de verdade (cartas, casas, perguntas, turnos) e refaz igual a partir do registro
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_130_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:900,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(600);
await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
await pg.evaluate(()=>{SV.fi=SV.fi||{};['tova','nox'].forEach(k=>{SV.fi[k]={co:5,ag:4,fo:4,st:3,in:4,sa:4};fiApply(k);(SV.deck=SV.deck||{})[k]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5}});['tova','nox'].forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)})});
await pg.click('#go');await pg.waitForTimeout(800);await pg.evaluate(()=>{window.__g0=G;window.__ini=0;const o=repIni;});
// joga: responde perguntas, escolhe casas, usa cartas e passa a vez
let passos=0,cartas=0,casas=0,perg=0;const tentou=new Set();
for(let i=0;i<120&&passos<90;i++){
  const st=await pg.evaluate(()=>{if(!G)return{fim:1};const ov=document.querySelector('#ov');return{ov:!!(ov&&!ov.hidden&&ov.querySelector('button')),pick:!!G.pick,busy:!!G.busy,shown:!!G.shown,cur:G.cur,tn:G.tn,cds:[...document.querySelectorAll('#app .cd[data-i]')].map(x=>x.dataset.i)}});
if(st.fim||st.shown)break;
  if(st.ov){await pg.evaluate(()=>{const o=document.querySelector('#ov');const d=o.querySelector('[data-d]');if(d&&!o.querySelector('.sel'))d.click();const b=o.querySelector('[data-ok]')||o.querySelector('button');if(b)b.click()});perg++;passos++;await pg.waitForTimeout(150);continue}
  if(st.pick){const k=await pg.evaluate(()=>G.pick.list[0]);await pg.evaluate(k=>{const e=document.querySelector('#app .c[data-k="'+k+'"]');if(e)e.click()},k);casas++;passos++;await pg.waitForTimeout(150);continue}
  if(st.busy){await pg.waitForTimeout(150);continue}
  const chave=st.cur+':'+st.tn;const c=st.cds.find(x=>!tentou.has(chave+':'+x));
  if(c!==undefined&&cartas<30){tentou.add(chave+':'+c);await pg.evaluate(i=>{const e=document.querySelector('#app .hd .cd[data-i="'+i+'"]');if(e){e.focus();e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}},c);cartas++;passos++;await pg.waitForTimeout(200);continue}
  await pg.click('#en').catch(()=>{});passos++;await pg.waitForTimeout(250)}
await pg.waitForTimeout(500);
console.log('GID',await pg.evaluate(()=>[window.__g0===G,REC.g===window.__g0,REC.e.length]));const rec=await pg.evaluate(()=>window.__repAtual());const R=JSON.parse(rec);console.log('SEQ',R.e.slice(0,14).map(x=>x.k+':'+(x.l||x.f||'')+(x.k==='a'?'='+JSON.stringify(x.v):'')).join(' '));
T('a luta foi gravada (turnos, cliques e perguntas)',R.e.filter(x=>x.k==='t').length>=3&&R.e.filter(x=>x.k==='c').length>=5&&R.e.filter(x=>x.k==='a').length>=1,{t:R.e.filter(x=>x.k==='t').length,c:R.e.filter(x=>x.k==='c').length,a:R.e.filter(x=>x.k==='a').length,passos,cartas,casas,perg});
T('o registro tem foto do começo, sorteio e mesa final',!!R.ini&&R.st0!=null&&!!R.hf);
T('o menu Mais oferece baixar o registro',await pg.evaluate(()=>{const m=document.querySelector('#app .ac .mais');return !m||!!m.querySelector('#repBx')}));
// sai da luta e reproduz
await pg.evaluate(()=>{G=null;Math.random=LT_RND});
const m=await pg.evaluate(r=>{const x=window.__repRever(r);if(!x&&typeof REPLAY!=='undefined'&&REPLAY)REPLAY.ms=40;return x},rec);
T('a reprodução abre',m==='',m);
let fim=null;for(let i=0;i<240;i++){fim=await pg.evaluate(()=>REPLAY?{fim:REPLAY.fim,div:REPLAY.div,i:REPLAY.i,n:REPLAY.e.length}:null);if(!fim||fim.fim||fim.div)break;await pg.waitForTimeout(500)}
console.log('EST',await pg.evaluate(()=>[G&&G.hide,G&&G.busy,G&&G.pick,G&&G.shown,document.querySelector('#ov').hidden,!!document.querySelector('#en'),document.querySelector('#en')&&repLoc(document.querySelector('#en'))]));T('a reprodução refaz tudo e termina igual à luta original',fim&&fim.fim==='terminou igual à luta original'&&!fim.div,fim);
await pg.screenshot({path:'/tmp/rep130.png'});
T('a barra da reprodução aparece',await pg.evaluate(()=>!!document.querySelector('#repBar')));
// registro adulterado: a reprodução acusa a divergência
await pg.evaluate(()=>{const b=document.querySelector('#repBar [data-rep="sai"]');if(b)b.click()});
const R2=JSON.parse(rec);const ci=R2.e.findIndex(x=>x.k==='c'&&/\.cd/.test(x.l));R2.e[ci].l='#app .cd[data-i="9"]';
await pg.evaluate(r=>{window.__repRever(r);REPLAY.ms=40},JSON.stringify(R2));
let f2=null;for(let i=0;i<240;i++){f2=await pg.evaluate(()=>REPLAY?{fim:REPLAY.fim,div:REPLAY.div}:null);if(!f2||f2.fim!==''||f2.div)break;await pg.waitForTimeout(500)}
T('um registro diferente é acusado (divergiu no passo)',f2&&f2.div&&f2.div.i>=ci,f2);
await pg.evaluate(()=>{const b=document.querySelector('#repBar [data-rep="sai"]');if(b)b.click()});
T('sair da reprodução volta ao início',await pg.evaluate(()=>!G&&!document.querySelector('#repBar')));
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`rep 1.2.130: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
