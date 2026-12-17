// 1.2.128 · registro de ganchos: os Pesadelos novos se registram com nome; momentos e filtros do jogo; gaveta de dados por mecânica
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_128_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(600);
const L=await pg.evaluate(()=>GANCHO.lista());
const por=d=>L.filter(x=>x.dono===d).map(x=>x.alvo).sort().join(',');
T('o núcleo registra os seis momentos',por('nucleo')==='endTurn,fiApply,hurt,moveTo,pan,startTurn',por('nucleo'));
T('Folhas registrou 11 embrulhos',L.filter(x=>x.dono==='folhas').length===11,por('folhas'));
T('Boto registrou 3 (fiApply, endTurn, pan)',por('boto')==='endTurn,fiApply,pan',por('boto'));
T('Retirantes registrou 6',L.filter(x=>x.dono==='retirantes').length===6,por('retirantes'));
T('Fumaça registrou 10',L.filter(x=>x.dono==='fumaca').length===10,por('fumaca'));
T('nenhum campo repetido entre mecânicas',await pg.evaluate(()=>GANCHO.colisoes.length===0),await pg.evaluate(()=>GANCHO.colisoes));
T('um campo repetido é avisado',await pg.evaluate(()=>{GANCHO.campos('teste',['eng']);return GANCHO.colisoes.some(c=>c.campo==='eng'&&c.de==='boto'&&c.e==='teste')}));
T('gaveta de dados com nome próprio',await pg.evaluate(()=>{const p={};GANCHO.dados(p,'x').n=1;GANCHO.dados(p,'y').n=2;return p.m.x.n===1&&p.m.y.n===2}));
// luta rápida para ver os momentos
await pg.evaluate(()=>{window.__ev=[];GANCHO.em('dano','teste',e=>__ev.push('dano:'+e.a));GANCHO.em('turno:inicio','teste',p=>__ev.push('ini:'+(p&&p.id)));GANCHO.filtro('painel','teste',h=>h.replace('</div></div>','<span class="tg teste128">gancho</span></div></div>'))});
await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
await pg.evaluate(()=>{SV.fi=SV.fi||{};['tova','nox'].forEach(k=>{SV.fi[k]={co:5,ag:3,fo:3,st:3,in:4,sa:4};fiApply(k);(SV.deck=SV.deck||{})[k]={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5}});['tova','nox'].forEach((id,i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==id))s.add(new Option(id,id));s.value=id;document.querySelector('#t'+i).value=String(i+1)})});
await pg.click('#go');await pg.waitForTimeout(1200);for(let i=0;i<3;i++){const bt=await pg.$('#ov:not([hidden]) button');if(!bt)break;await bt.click();await pg.waitForTimeout(500)}
T('turno:inicio avisa quem começa',await pg.evaluate(()=>__ev.some(x=>/^ini:(tova|nox)$/.test(x))),await pg.evaluate(()=>__ev));
await pg.evaluate(()=>{const p=G.pl[0],t=G.pl[1];hurt(p,t,3)});
T('dano avisa o valor',await pg.evaluate(()=>__ev.includes('dano:3')),await pg.evaluate(()=>__ev));
T('o filtro do painel entra na tela',await pg.evaluate(()=>{render();return !!document.querySelector('.teste128')}));
T('sem erros de página',errs.length===0,errs);
await b.close();console.log(`ganchos 1.2.128: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
