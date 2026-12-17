import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const f='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_135_exp_campanha_textual.html';const OUT=process.env.OUT||'/tmp';
const b=await chromium.launch();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x)))};
async function abre(ceu,w=900,h=1100){const ctx=await b.newContext({viewport:{width:w,height:h}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 await pg.addInitScript(c=>{try{localStorage.setItem('dreamers_ceu',c)}catch(e){}},ceu);await pg.goto('file://'+f);await pg.waitForTimeout(700);
 await pg.evaluate(()=>{ROLE='m';homeM()});await pg.click('#hct');await pg.waitForTimeout(300);return [pg,errs,ctx]}
const go=async(pg,g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();if(v)document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(700)};
let [pg,errs,ctx]=await abre('dia');
// interface
T('tema do dia aplicado',await pg.evaluate(()=>document.documentElement.dataset.ceu==='dia'&&getComputedStyle(document.documentElement).getPropertyValue('--u-sky').trim()==='#97ADDD'));
T('cabeçalho sem o roxo forte',await pg.evaluate(()=>!/74, 63, 159|75, 63, 160/.test(getComputedStyle(document.querySelector('#ctroot .pb')).backgroundColor)&&getComputedStyle(document.querySelector('#ctroot .pb')).backgroundImage.includes('svg')),await pg.evaluate(()=>getComputedStyle(document.querySelector('#ctroot .pb')).backgroundColor));
T('botão principal em tinta azul-escura',await pg.evaluate(()=>{const x=document.createElement('button');x.className='pri';document.querySelector('#ctroot').appendChild(x);const c=getComputedStyle(x).backgroundColor;x.remove();return c})==='rgb(29, 33, 71)');
T('aba escolhida da barra no ladrilho do céu',await pg.evaluate(()=>getComputedStyle(document.querySelector('#ctBar button.sel')).backgroundColor)==='rgb(238, 240, 251)');
await pg.setViewportSize({width:390,height:844});await go(pg,'hoje');await pg.screenshot({path:OUT+'/ui_dia_hoje.png'});await pg.setViewportSize({width:900,height:1100});
// mapa: Mestre vê tudo
await go(pg,'mundo','map');const w=await pg.evaluate(()=>T105.W());console.log('personagem',w);
T('Mestre vê o mapa sem nuvens',await pg.evaluate(()=>!document.querySelector('#ctSt svg.ceu')&&!document.querySelector('#ctVp').classList.contains('ceuOn')));
T('Frente fora da nuvem do Templo (mais alta e a leste)',await pg.evaluate(()=>{const e=document.querySelector('#ctSt .m[data-ctid=frente]');return parseFloat(e.style.left)>59&&parseFloat(e.style.top)<41}),await pg.evaluate(()=>document.querySelector('#ctSt .m[data-ctid=frente]').style.cssText));
T('painel Nuvens do mapa para o Mestre',await pg.evaluate(()=>!!document.querySelector('#ctCeuP .ceuC[value=templo]')));
// ver como o jogador
await pg.evaluate(w=>{T105.LOC()[w]='carcosa'},w);
await pg.evaluate(()=>{const c=document.querySelector('#ceuVer');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(400);
T('ver como: nuvens aparecem',await pg.evaluate(()=>!!document.querySelector('#ctSt svg.ceu')&&document.querySelector('#ctVp').classList.contains('ceuOn')));
T('país do local atual (Salus) aberto',await pg.evaluate(w=>[...T135.ceuAbertos(w)].join(),w)==='salus');
T('nuvens de Salus não estão no céu',await pg.evaluate(()=>{const N=T135.CEU_N;return [...document.querySelectorAll('#ctSt svg.ceu [data-ci]')].every(g=>N[+g.dataset.ci][4]!=='salus')}));
T('nome dos países fechados escondido, Salus à vista',await pg.evaluate(()=>{const P=[...document.querySelectorAll('#ctSt .pais')];const s=P.find(e=>e.textContent==='Salus'),q=P.find(e=>e.textContent==='Quedas Brasis');return !s.classList.contains('ceuOc')&&q.classList.contains('ceuOc')}));
T('Templo escondido por uma nuvem branca só',await pg.evaluate(()=>{const N=T135.CEU_N;const t=N.map((n,i)=>[n,i]).filter(([n])=>n[4]==='templo');const g=document.querySelector('#ctSt svg.ceu [data-ci="'+t[0][1]+'"] g');return t.length===1&&g&&g.getAttribute('fill')==='#FFFFFF'&&document.querySelector('#ctVp').classList.contains('tplOc')}));
T('furo do céu com o formato de Salus',await pg.evaluate(()=>{const m=document.querySelector('#ceuM path');return !!m&&m.getAttribute('d')===document.querySelector('#ctSt svg.base path.pS').getAttribute('d')}));
// ponto: capital conhecida em país fechado aparece por cima das nuvens
T('capital conhecida de país fechado vira ponto',await pg.evaluate(()=>{const e=document.querySelector('#ctSt .m[data-ctid=begston]');return !e.classList.contains('unk')&&e.classList.contains('ceuP')}));
await pg.screenshot({path:OUT+'/mapa_salus.png'});
// o grupo chega a New Regalo: país abre com animação
await pg.evaluate(w=>{T105.LOC()[w]='begston';T135.ceuMapa()},w);await pg.waitForTimeout(60);
T('New Regalo abre e anima a saída',await pg.evaluate(()=>document.querySelectorAll('#ctSt svg.ceu .ceuSaiE,#ctSt svg.ceu .ceuSaiD').length>0&&!!document.querySelector('#ceuM path.ceuAbre')));
await pg.waitForTimeout(400);await pg.screenshot({path:OUT+'/mapa_anima.png'});await pg.waitForTimeout(2400);
T('depois de abrir, Salus continua aberta',await pg.evaluate(w=>[...T135.ceuAbertos(w)].sort().join(),w)==='nr,salus');
await pg.screenshot({path:OUT+'/mapa_nr.png'});
T('vizinhas não cobrem os países abertos',await pg.evaluate(()=>{const sv=document.querySelector('#ctSt svg.ceu');const pt=sv.createSVGPoint();const P=[...document.querySelectorAll('#ctSt svg.base path.pS,#ctSt svg.base path.pN')];
  // amostra pontos dentro dos dois países e confere que nenhuma nuvem fica por cima
  let ruins=0,tot=0;for(let y=20;y<980;y+=24)for(let x=20;x<980;x+=24){pt.x=x;pt.y=y;if(!P.some(p=>p.isPointInFill(pt)))continue;tot++;
    for(const g of sv.querySelectorAll('[data-ci].ceuN')){const m=g.getCTM();const tr=getComputedStyle(g).transform;const M=new DOMMatrix(tr==='none'?undefined:tr);const q=new DOMPoint(x,y).matrixTransform(M.inverse());
      if([...g.querySelectorAll('circle,rect')].some(e=>{const p2=sv.createSVGPoint();p2.x=q.x;p2.y=q.y;return e.isPointInFill(p2)})){ruins++;break}}}
  return tot>40&&ruins<=Math.ceil(tot*.02)}),'');
// Mestre abre o Templo para o jogador
await pg.evaluate(()=>{document.querySelector('#ctCeuP details').open=true;document.querySelector('#ctCeuP .ceuC[value=templo]').checked=true;document.querySelector('[data-ceu=save]').click()});await pg.waitForTimeout(400);
T('Mestre abre o Templo (fica salvo)',await pg.evaluate(w=>T135.CEUL()[w].includes('templo'),w));
await pg.evaluate(()=>{const c=document.querySelector('#ceuVer');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(200);
T('desligar "ver como" volta ao mapa do Mestre',await pg.evaluate(()=>!document.querySelector('#ctSt svg.ceu')));
// como jogador
await pg.evaluate(w=>{ROLE='j';SV.me=w},w);await go(pg,'mundo','map');
T('jogador vê as nuvens do próprio céu',await pg.evaluate(()=>!!document.querySelector('#ctSt svg.ceu')));
T('jogador vê quais países já abriu',await pg.evaluate(()=>/Países sem nuvens: Salus, New Regalo, Templo de Morfeu/.test(document.querySelector('#ctCeuP').textContent)),await pg.evaluate(()=>document.querySelector('#ctCeuP')&&document.querySelector('#ctCeuP').textContent));
T('sem erros',errs.length===0,errs);await ctx.close();
// outros horários
for(const c of ['amanhecer','pordosol','noite']){[pg,errs,ctx]=await abre(c,390,844);
  T('tema '+c,await pg.evaluate(c=>document.documentElement.dataset.ceu===c&&getComputedStyle(document.documentElement).getPropertyValue('--u-sky').trim()===MN_CEUS[c].sky,c));
  await pg.screenshot({path:OUT+'/ui_'+c+'_hoje.png'});T('sem erros ('+c+')',errs.length===0,errs);await ctx.close()}
[pg,errs,ctx]=await abre('noite');await go(pg,'mundo','map');const w2=await pg.evaluate(()=>T105.W());await pg.evaluate(w=>{T105.LOC()[w]='kouda';T135.ver(w)},w);await pg.waitForTimeout(300);
await pg.screenshot({path:OUT+'/mapa_noite.png'});
T('céu da noite no mapa',await pg.evaluate(()=>(document.querySelector('#ctSt svg.ceu > rect')||{getAttribute:()=>'sem'}).getAttribute('fill')==='#283060'),await pg.evaluate(()=>(document.querySelector('#ctSt svg.ceu > rect')||{getAttribute:()=>'sem'}).getAttribute('fill')));await ctx.close();
await b.close();console.log(`ceu135: ${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
