// 1.2.142 · luta no celular, etapa 1: faixa de retratos com vida, ficha numa folha, mão e ações presas embaixo; no computador nada muda
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_142_exp_campanha_textual.html';
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,400)))};
const b=await chromium.launch();
async function luta(w,h){const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.goto('file://'+F);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{['tova','nox','kaz','dyuran'].forEach(k=>{SV.fi[k]={co:4,fo:4,ag:4,st:4,in:4,sa:4}});fiAll();ROLE='m';homeM()});
  await pg.evaluate(()=>document.getElementById('hj').click());await pg.waitForTimeout(400);
  await pg.evaluate(()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('s0','tova');s('s1','kaz')});
  await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(1200);
  for(let i=0;i<5;i++){const ov=await pg.evaluate(()=>{const o=document.getElementById('ov');if(o&&!o.hidden){const b=o.querySelector('button');if(b){b.click();return 1}}return 0});if(!ov)break;await pg.waitForTimeout(400)}
  return {pg,errs}}
{const {pg,errs}=await luta(390,844);
T('Celular: modo da luta no celular ligado, cartões grandes e título escondidos',await pg.evaluate(()=>document.body.classList.contains('lu142')&&getComputedStyle(document.querySelector('#app .pn')).display==='none'&&getComputedStyle(document.querySelector('#app>header')).display==='none'));
const fx=await pg.evaluate(()=>{const hd=document.querySelector('#app section.hd'),ac=document.querySelector('#app div.ac'),r=hd.getBoundingClientRect(),a=ac.getBoundingClientRect();return {hd:getComputedStyle(hd).position,ac:getComputedStyle(ac).position,acBot:Math.round(a.bottom),hdBot:Math.round(r.bottom),acTop:Math.round(a.top),en:!!ac.querySelector('#en'),inApp:!!document.querySelector('#app .hd')&&!!document.querySelector('#app .ac')}});
T('Celular: mão e Encerrar turno presos embaixo, ainda dentro da luta',fx.hd==='fixed'&&fx.ac==='fixed'&&fx.acBot<=844&&fx.acBot>=820&&fx.hdBot<=fx.acTop+2&&fx.en&&fx.inApp,fx);
const bd=await pg.evaluate(()=>{const r=document.querySelector('#app section.bd').getBoundingClientRect(),d=document.getElementById('lu142dk').getBoundingClientRect();return {bot:Math.round(r.bottom),dk:Math.round(d.top)}});
T('Celular: o tabuleiro cabe acima da doca',bd.bot<=bd.dk+2,bd);
T('Celular: faixa de retratos com barrinha de vida',await pg.evaluate(()=>document.querySelectorAll('nav.rl li .lu142v>i').length===2));
T('Celular: linha de quem joga com vida e oniro',await pg.evaluate(()=>{const t=document.querySelector('#lu142dk .lu142vez').textContent;return /Tova/.test(t)&&/\d+\/\d+/.test(t)}));
await pg.evaluate(()=>document.querySelector('nav.rl li:nth-child(2)').click());await pg.waitForTimeout(300);
T('Celular: tocar no retrato abre a ficha dele numa folha',await pg.evaluate(()=>{const s=document.getElementById('lu142sh');return s&&!s.hidden&&/Kaz/.test(s.querySelector('.lu142c').textContent)&&!!s.querySelector('.lu142c .p')}));
await pg.evaluate(()=>{const p=G.pl[1];p.hp=Math.max(1,p.hp-5);render()});await pg.waitForTimeout(200);
T('Celular: a folha continua aberta e atualiza depois de redesenhar',await pg.evaluate(()=>{const s=document.getElementById('lu142sh');return !s.hidden&&new RegExp('Vida '+G.pl[1].hp+'/').test(s.textContent)}));
T('Celular: a barrinha de vida do retrato acompanha',await pg.evaluate(()=>{const i=document.querySelector('nav.rl li[data-lu142="1"] .lu142v>i');return parseFloat(i.style.width)<100}));
await pg.evaluate(()=>document.querySelector('#lu142sh .lu142fe').click());await pg.waitForTimeout(200);
T('Celular: Fechar fecha a folha',await pg.evaluate(()=>document.getElementById('lu142sh').hidden));
await pg.evaluate(()=>document.getElementById('mais').click());await pg.waitForTimeout(150);
T('Celular: Mais abre para cima, acima dos botões',await pg.evaluate(()=>{const m=document.querySelector('#app .ac .mais');if(!m||m.hidden)return false;const r=m.getBoundingClientRect(),a=document.getElementById('en').getBoundingClientRect();return r.bottom<=a.top+2&&r.height>40}));
await pg.evaluate(()=>document.getElementById('mais').click());await pg.waitForTimeout(150);
// jogar uma carta arrastando até o tabuleiro
await pg.evaluate(()=>{const p=G.pl[G.cur];p.hand=[{id:'analisar'}];p.on=Math.max(p.on,3);render()});await pg.waitForTimeout(200);
const c=await pg.evaluate(()=>{const e=document.querySelector('#app .hd .cd[data-i="0"]').getBoundingClientRect(),bb=document.querySelector('#app section.bd').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2,bb.x+bb.width/2,bb.y+bb.height/2]});
const n0=await pg.evaluate(()=>G.log?G.log.length:0);
await pg.mouse.move(c[0],c[1]);await pg.mouse.down();for(let k=1;k<=10;k++){await pg.mouse.move(c[0]+(c[2]-c[0])*k/10,c[1]+(c[3]-c[1])*k/10);await pg.waitForTimeout(20)}await pg.mouse.up();await pg.waitForTimeout(800);
for(let i=0;i<4;i++){const ov=await pg.evaluate(()=>{const o=document.getElementById('ov');if(o&&!o.hidden){const b=o.querySelector('button');if(b){b.click();return 1}}return 0});if(!ov)break;await pg.waitForTimeout(300)}
T('Celular: arrastar a carta da mão até o tabuleiro joga a carta',await pg.evaluate(()=>!G.pl[G.cur].hand.some(c=>c.id==='analisar')||G.pick||G.busy));
await pg.evaluate(()=>{G.pick=null;G.busy=0;render()}).catch(()=>{});
const cur0=await pg.evaluate(()=>G.cur);await pg.evaluate(()=>document.getElementById('en').click());await pg.waitForTimeout(800);
for(let i=0;i<4;i++){const ov=await pg.evaluate(()=>{const o=document.getElementById('ov');if(o&&!o.hidden){const b=o.querySelector('button');if(b){b.click();return 1}}return 0});if(!ov)break;await pg.waitForTimeout(300)}
T('Celular: Encerrar turno passa a vez e a linha de quem joga muda',await pg.evaluate(c0=>G.cur!==c0&&/Kaz/.test(document.querySelector('#lu142dk .lu142vez').textContent),cur0));
await pg.setViewportSize({width:1200,height:900});await pg.waitForTimeout(400);
T('Ao alargar a janela volta o modo de computador',await pg.evaluate(()=>!document.body.classList.contains('lu142')&&!document.getElementById('lu142dk')&&getComputedStyle(document.querySelector('#app .pn')).display!=='none'&&getComputedStyle(document.querySelector('#app section.hd')).position!=='fixed'));
T('Sem erros de página (celular)',errs.length===0,errs);}
{const {pg,errs}=await luta(1280,900);
T('Computador: nada muda',await pg.evaluate(()=>!document.body.classList.contains('lu142')&&!document.getElementById('lu142dk')&&getComputedStyle(document.querySelector('#app .pn')).display!=='none'));
await pg.evaluate(()=>document.querySelector('nav.rl li:nth-child(2)').click());await pg.waitForTimeout(200);
T('Computador: tocar no retrato não abre folha',await pg.evaluate(()=>!document.getElementById('lu142sh')||document.getElementById('lu142sh').hidden));
T('Sem erros de página (computador)',errs.length===0,errs);}
{const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(600);await pg.evaluate(()=>{ROLE='m';homeM()});await pg.evaluate(()=>document.querySelector('#hct').click());await pg.waitForTimeout(500);
await pg.evaluate(()=>{document.querySelector('#ctBar [data-ctg=mestre]').click();document.querySelector('#ctSub [data-ctv=chr]').click()});await pg.waitForTimeout(400);
const R=await pg.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#ctChrB .pnl>div')].map(d=>[d.querySelector('b').textContent,!!d.querySelector('.pk142.ok')])));
T('Personagens do Mestre: check em quem tem pacote com cartas de fardo',R['Damião Santana']&&R['Geronimo D’Ângelo']&&R['Park Seo-Yeon']&&R['Ras']&&!R['Alfredo Esposito']&&!R['Arístonos Lacedamon']&&!R['Richard Lowen'],R);
T('Personagens do Mestre: resumo com a contagem',await pg.evaluate(()=>/\d+ de \d+ com pacote jogável|\d+ personagens · \d+ com pacote jogável/.test(document.getElementById('ctChrB').innerText)));
T('Sem erros de página (lista)',errs.length===0,errs);}
await b.close();console.log(`\n${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
