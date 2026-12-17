// 1.2.143 · luta no celular, etapa 2: alvo pelos retratos (só válidos, sem chances), balões de lutador/terreno/marcador, deitado com mão recolhida, câmera nas arenas grandes, fim da luta em linha do tempo com Revanche
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F=process.argv[2]||'/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_143_exp_campanha_textual.html';const SHOT=process.env.SHOT;
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const b=await chromium.launch();
async function luta(w,h,ar='6'){const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.goto('file://'+F);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{['tova','nox','kaz','dyuran'].forEach(k=>{SV.fi[k]={co:4,fo:4,ag:4,st:4,in:4,sa:4}});fiAll();ROLE='m';homeM()});
  await pg.evaluate(()=>document.getElementById('hj').click());await pg.waitForTimeout(400);
  await pg.evaluate(ar=>{const s=(i,v)=>{const e=document.getElementById(i);if(!e)return;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};s('ar',ar);s('np','4');s('s0','tova');s('s1','kaz');s('s2','nox');s('s3','dyuran');s('t0','1');s('t1','2');s('t2','1');s('t3','2');s('ini','0')},ar);
  await pg.evaluate(()=>document.getElementById('go').click());await pg.waitForTimeout(1000);
  const ov=async(rx)=>{for(let i=0;i<10;i++){const r=await pg.evaluate(rx=>{const o=document.getElementById('ov');if(o&&!o.hidden){const bs=[...o.querySelectorAll('button')];const b=bs.find(b=>rx&&new RegExp(rx).test(b.textContent))||bs[0];if(b){b.click();return 1}}return 0},rx);if(!r)break;await pg.waitForTimeout(300)}};
  await ov();return {pg,errs,ov}}
{const {pg,errs,ov}=await luta(390,844);
 await pg.evaluate(()=>{const P=G.pl;P[0].x=2;P[0].y=2;P[1].x=3;P[1].y=2;P[3].x=2;P[3].y=3;P[2].x=0;P[2].y=5;G.cur=0;const p=P[0];p.hand=[{id:'golpear'}];p.on=3;render()});await pg.waitForTimeout(300);
 T('Celular: botões "Alvo:" saem da barra',await pg.evaluate(()=>[...document.querySelectorAll('#app .ac [data-tg]')].every(b=>getComputedStyle(b).display==='none')));
 const hp0=await pg.evaluate(()=>[G.pl[1].hp,G.pl[3].hp]);
 await pg.evaluate(()=>{const e=document.querySelector('#app .hd .cd[data-i="0"]');e.focus();e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});await pg.waitForTimeout(400);
 await ov('Atacar|Sou eu|Passar');await pg.waitForTimeout(400);
 const al=await pg.evaluate(()=>{const o=document.getElementById('lu143al');return o?{rts:[...o.querySelectorAll('.lu143rt b')].map(b=>b.textContent),txt:o.innerText,carta:!!o.querySelector('.lu143cd'),canc:!!o.querySelector('[data-lu143x=cancela]')}:null});
 T('Alvo: só os alvos válidos, com a carta grande',al&&al.rts.join()==='Kaz,Dyuran'&&al.carta,al);
 T('Alvo: sem chance de acerto, distância ou números de vida',al&&!/%|acerto|casa\(s\)|casas|\d+\/\d+/.test(al.txt.replace(/^[\s\S]*?Arraste/,'')),al&&al.txt);
 if(SHOT)await pg.screenshot({path:SHOT+'_alvo.png'});
 const cd=await pg.evaluate(()=>{const c=document.querySelector('#lu143al .lu143cd').getBoundingClientRect(),d=[...document.querySelectorAll('#lu143al .lu143rt')].find(b=>/Dyuran/.test(b.textContent)).querySelector('.lu143av').getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2,d.x+d.width/2,d.y+d.height/2]});
 await pg.mouse.move(cd[0],cd[1]);await pg.mouse.down();for(let k=1;k<=12;k++){await pg.mouse.move(cd[0]+(cd[2]-cd[0])*k/12,cd[1]+(cd[3]-cd[1])*k/12);await pg.waitForTimeout(15)}await pg.mouse.up();await pg.waitForTimeout(700);await ov('Passar|Não|Ok');
 T('Alvo: arrastar a carta até o retrato acerta quem foi escolhido',await pg.evaluate(h=>!document.getElementById('lu143al')&&G.pl[3].hp<h[1]&&G.pl[1].hp===h[0],hp0),await pg.evaluate(()=>[G.pl[1].hp,G.pl[3].hp,G.log.slice(0,4)]));
 // escolha de casa com lutadores (pickTile)
 const pr=pg.evaluate(()=>{window.__r=undefined;pickTile([key(3,2),key(2,3),key(4,4)],'Escolha onde').then(v=>window.__r=v)});await pr;await pg.waitForTimeout(400);
 const al2=await pg.evaluate(()=>{const o=document.getElementById('lu143al');return o?{rts:[...o.querySelectorAll('.lu143rt b')].map(b=>b.textContent),casa:!!o.querySelector('[data-lu143x=casa]'),txt:o.innerText}:null});
 T('Casa com lutadores: retratos de quem está nas casas válidas e opção de casa vazia',al2&&al2.rts.join()==='Kaz,Dyuran'&&al2.casa&&/Escolha onde/.test(al2.txt),al2);
 await pg.evaluate(()=>document.querySelector('#lu143al [data-lu143a="1"]').click());await pg.waitForTimeout(300);
 T('Casa com lutadores: tocar no retrato escolhe a casa dele',await pg.evaluate(()=>window.__r===key(3,2)&&!G.pick&&!document.getElementById('lu143al')));
 await pg.evaluate(()=>{pickTile([key(3,2),key(4,4)],'Outra').then(v=>window.__r2=v)});await pg.waitForTimeout(400);
 await pg.evaluate(()=>document.querySelector('#lu143al [data-lu143x=casa]').click());await pg.waitForTimeout(300);
 T('Casa com lutadores: "Escolher uma casa no tabuleiro" fecha e deixa tocar no tabuleiro',await pg.evaluate(()=>!document.getElementById('lu143al')&&!!G.pick&&!!document.querySelector('#app .c.pk')));
 await pg.evaluate(()=>document.querySelector('#app .c[data-k="'+key(4,4)+'"]').click());await pg.waitForTimeout(300);
 T('Casa com lutadores: a casa tocada vale',await pg.evaluate(()=>window.__r2===key(4,4)&&!G.pick));
 await pg.evaluate(()=>{pickTile([key(3,2)],'Cancelável').then(v=>window.__r3=v)});await pg.waitForTimeout(400);
 await pg.evaluate(()=>document.querySelector('#lu143al [data-lu143x=cancela]').click());await pg.waitForTimeout(300);
 T('Casa com lutadores: Cancelar desiste',await pg.evaluate(()=>window.__r3===false&&!G.pick));
 // escolher personagem (pickChar via ask)
 await pg.evaluate(()=>{ask('Rasgo','Escolha um personagem',G.pl.filter(q=>q.hp>0).map(q=>({t:q.c.nm+' (J'+(q.i+1)+')',v:q.i}))).then(v=>window.__pc=v)});await pg.waitForTimeout(300);
 T('Escolher personagem também usa os retratos',await pg.evaluate(()=>{const o=document.getElementById('lu143al');return !!o&&o.querySelectorAll('.lu143rt').length===G.pl.filter(q=>q.hp>0).length&&!o.querySelector('[data-lu143x=cancela]')}));
 await pg.evaluate(()=>document.querySelector('#lu143al [data-lu143a="2"]').click());await pg.waitForTimeout(200);
 T('Escolher personagem: devolve quem foi tocado',await pg.evaluate(()=>window.__pc===2));
 await pg.evaluate(()=>{ask('Times','Quem?',[{t:'Kaz (J2)',v:1},{t:'Fechar',v:-1}]).then(v=>window.__tm=v)});await pg.waitForTimeout(200);
 T('Perguntas com outros botões continuam normais',await pg.evaluate(()=>!document.getElementById('lu143al')&&!document.getElementById('ov').hidden));
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].pop().click());
 // balões
 await pg.evaluate(()=>{G.t[key(4,4)]={k:'v',o:0,hp:3,id:99,c:key(4,4),lv:0};const q=G.pl[1];q.sur=1;q.tmpArm=2;render()});await pg.waitForTimeout(300);
 await pg.evaluate(()=>document.querySelector('#app .c[data-k="'+key(3,2)+'"] .tk').click());await pg.waitForTimeout(200);
 const bl=await pg.evaluate(()=>{const b=document.getElementById('lu143bl');return b?b.innerText:null});
 T('Balão do lutador: vida e condições',!!bl&&/Kaz/.test(bl)&&/Vida \d+\/\d+/.test(bl)&&/Atrapalhado/.test(bl)&&/Armadura/.test(bl),bl);
 T('Balão do lutador: sem Estabilidade e sem Oniro',!!bl&&!/Estabilidade|Oniro/i.test(bl),bl);
 if(SHOT)await pg.screenshot({path:SHOT+'_balao.png'});
 await pg.evaluate(()=>document.querySelector('#app .c[data-k="'+key(4,4)+'"]').click());await pg.waitForTimeout(200);
 const bt=await pg.evaluate(()=>{const b=document.getElementById('lu143bl');return b?b.innerText:null});
 T('Balão do terreno: nome, dono e o que faz',!!bt&&/Névoa/.test(bt)&&/Tova/.test(bt)&&/alvo/.test(bt),bt);
 await pg.evaluate(()=>{(G.mono=G.mono||[]).push({k:key(5,5),o:0});G.sal=G.sal||{};G.sal[key(5,5)]=2;render()});await pg.waitForTimeout(200);
 await pg.evaluate(()=>document.querySelector('#app .c[data-k="'+key(5,5)+'"]').click());await pg.waitForTimeout(200);
 const bm=await pg.evaluate(()=>{const b=document.getElementById('lu143bl');return b?b.innerText:null});
 T('Balão do marcador: Monólito e Sal explicados',!!bm&&/Monólito/.test(bm)&&/5 de vida/.test(bm)&&/Sal/.test(bm)&&/2 carga/.test(bm),bm);
 await pg.evaluate(()=>document.querySelector('#app .c[data-k="'+key(0,0)+'"]').click());await pg.waitForTimeout(150);
 T('Casa vazia não abre balão',await pg.evaluate(()=>!document.getElementById('lu143bl')));
 // fim da luta
 await pg.evaluate(()=>{G.pl[1].hp=0;render()});await pg.waitForTimeout(100);
 await pg.evaluate(()=>{G.rd=3;hurt(G.pl[0],G.pl[3],999);chk();render()});await pg.waitForTimeout(500);
 const fim=await pg.evaluate(()=>{const o=document.getElementById('ov');return o&&!o.hidden?o.innerText:null});
 T('Fim da luta: linha do tempo com rodadas, quem caiu e por quem',!!fim&&/R1/.test(fim)&&/Kaz cai/.test(fim)&&/Dyuran Tan cai \(Tova Kjaër\)/.test(fim)&&/R3/.test(fim)&&/Fim da luta/.test(fim),fim);
 T('Fim da luta: Estabilidade em etiquetas, Revanche e Voltar',!!fim&&/Estabilidade/.test(fim)&&/Revanche/.test(fim)&&/Voltar/.test(fim),fim);
 if(SHOT)await pg.screenshot({path:SHOT+'_fim.png'});
 await pg.evaluate(()=>[...document.querySelectorAll('#ov button')].find(b=>/Revanche/.test(b.textContent)).click());await pg.waitForTimeout(1500);
 await ov();
 T('Revanche: começa outra luta com os mesmos lutadores e times',await pg.evaluate(()=>G&&!G.shown&&G.n===6&&G.pl.map(p=>p.id).join()==='tova,kaz,nox,dyuran'&&G.pl.map(p=>p.tm).join()==='1,2,1,2'));
 T('Sem erros de página (em pé)',errs.length===0,errs);}
{const {pg,errs,ov}=await luta(844,390,'10');
 T('Deitado: modo deitado com a mão recolhida',await pg.evaluate(()=>document.body.classList.contains('lu143d')&&getComputedStyle(document.querySelector('#app section.hd')).display==='none'&&!!document.querySelector('.lu143mb')));
 T('Deitado: arena grande liga a câmera com minimapa e Ver tudo',await pg.evaluate(()=>LU143.CAM.on&&!!document.getElementById('lu143mm')&&!!document.getElementById('lu143vt')));
 const vis=await pg.evaluate(()=>{const p=G.pl[G.cur],c=document.querySelector('#app .c[data-k="'+key(p.x,p.y)+'"]').getBoundingClientRect(),a=document.querySelector('#app .arw').getBoundingClientRect();return {c:[c.left,c.top,c.right,c.bottom],a:[a.left,a.top,a.right,a.bottom],cel:c.width}});
 T('Câmera: centra em quem joga, com casas grandes',vis.c[0]>=vis.a[0]-2&&vis.c[2]<=vis.a[2]+2&&vis.c[1]>=vis.a[1]-2&&vis.c[3]<=vis.a[3]+2&&vis.cel>=40,vis);
 T('Câmera: pílulas na borda para quem está fora da tela',await pg.evaluate(()=>document.querySelectorAll('.lu143bo').length>=1));
 if(SHOT)await pg.screenshot({path:SHOT+'_deitado.png'});
 await pg.evaluate(()=>document.querySelector('.lu143mb').click());await pg.waitForTimeout(300);
 T('Deitado: tocar em Mão abre a mão',await pg.evaluate(()=>document.body.classList.contains('lu143mao')&&getComputedStyle(document.querySelector('#app section.hd')).display!=='none'));
 const bo=await pg.evaluate(()=>{const b=document.querySelector('.lu143bo');return +b.dataset.lu143c});
 await pg.evaluate(()=>document.querySelector('.lu143bo').click());await pg.waitForTimeout(500);
 T('Câmera: tocar na pílula leva até o lutador',await pg.evaluate(i=>{const p=G.pl[i],c=document.querySelector('#app .c[data-k="'+key(p.x,p.y)+'"]').getBoundingClientRect(),a=document.querySelector('#app .arw').getBoundingClientRect();return c.left>=a.left-2&&c.right<=a.right+2&&c.top>=a.top-2&&c.bottom<=a.bottom+2},bo));
 const x0=await pg.evaluate(()=>{LU143.CAM.segue=false;LU143.camCentra(4,4);return LU143.CAM.y});const a=await pg.evaluate(()=>{const r=document.querySelector('#app .arw').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await pg.mouse.move(a[0],a[1]);await pg.mouse.down();for(let k=1;k<=8;k++){await pg.mouse.move(a[0],a[1]-k*12);await pg.waitForTimeout(10)}await pg.mouse.up();await pg.waitForTimeout(200);
 T('Câmera: arrastar o tabuleiro move a câmera, sem abrir balão',await pg.evaluate(x0=>LU143.CAM.y!==x0&&!document.getElementById('lu143bl'),x0));
 await pg.evaluate(()=>document.getElementById('lu143vt').click());await pg.waitForTimeout(400);
 T('Câmera: Ver tudo mostra a arena inteira',await pg.evaluate(()=>{const b=document.querySelector('#app section.bd').getBoundingClientRect(),a=document.querySelector('#app .arw').getBoundingClientRect();return LU143.CAM.fit&&b.width<=a.width+2&&b.height<=a.height+2&&document.querySelectorAll('.lu143bo').length===0}));
 await pg.evaluate(()=>document.getElementById('lu143vt').click());await pg.waitForTimeout(300);
 T('Câmera: Aproximar volta a centrar',await pg.evaluate(()=>!LU143.CAM.fit));
 const c0=await pg.evaluate(()=>G.cur);await pg.evaluate(()=>{const e=document.getElementById('en');e.click()});await pg.waitForTimeout(800);await ov('Começar|Sou eu|Passar|Não|Manter|Ok|Confirmar');await pg.waitForTimeout(600);
 T('Câmera: na vez seguinte centra no novo lutador',await pg.evaluate(c0=>{if(G.cur===c0)return false;const p=G.pl[G.cur],c=document.querySelector('#app .c[data-k="'+key(p.x,p.y)+'"]').getBoundingClientRect(),a=document.querySelector('#app .arw').getBoundingClientRect();return c.left>=a.left-2&&c.right<=a.right+2&&c.top>=a.top-2&&c.bottom<=a.bottom+2},c0));
 T('Sem erros de página (deitado)',errs.length===0,errs);}
{const {pg,errs}=await luta(390,844,'10');
 T('Em pé com 10×10: cabe sem câmera',await pg.evaluate(()=>!LU143.CAM.on&&!document.getElementById('lu143mm')));
 T('Sem erros de página (10×10 em pé)',errs.length===0,errs);}
{const {pg,errs}=await luta(1280,900);
 T('Computador: sem câmera, sem deitado, botões de alvo visíveis',await pg.evaluate(()=>!LU143.CAM.on&&!document.body.classList.contains('lu143d')&&[...document.querySelectorAll('#app .ac [data-tg]')].some(b=>getComputedStyle(b).display!=='none')));
 await pg.evaluate(()=>{pickTile([key(G.pl[1].x,G.pl[1].y)],'X').then(v=>window.__d=v)});await pg.waitForTimeout(300);
 T('Computador: escolha de casa continua no tabuleiro',await pg.evaluate(()=>!document.getElementById('lu143al')&&!!document.querySelector('#app .c.pk')));
 T('Sem erros de página (computador)',errs.length===0,errs);}
await b.close();console.log(`\n${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
