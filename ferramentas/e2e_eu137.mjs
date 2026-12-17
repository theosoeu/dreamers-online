// 1.2.137 · Eu › Ficha: ficha de RPG (versão 1), Estabilidade pela Inteligência (centro = FIT.es[in], topo = dobro, barra presa em 0..topo), um só Fardo (??????? até 2 cartas, como na luta), sem retrato
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const F='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_137_exp_campanha_textual.html';
const b=await chromium.launch();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x).slice(0,300)))};
const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+F);await pg.waitForTimeout(700);
await pg.evaluate(()=>{SV.fi=SV.fi||{};SV.fi.dyuran={co:4,fo:5,ag:10,st:6,in:4,sa:5};fiAll();ROLE='m';homeM()});
await pg.click('#hct');await pg.waitForTimeout(400);
await pg.evaluate(()=>document.querySelector('#ctBar [data-ctg=eu]').click());await pg.waitForTimeout(400);
T('Ficha é a primeira aba do Eu e abre por padrão',await pg.evaluate(()=>{const v=[...document.querySelectorAll('#ctSub button')].filter(b=>b.offsetParent);const s=document.querySelector('#ctSub button.sel');return v[0]&&v[0].dataset.ctv==='fic'&&s&&s.dataset.ctv==='fic'&&!document.querySelector('#ctFic').hidden}));
const sel=id=>pg.evaluate(id=>{const s=document.querySelector('#ficW');s.value=id;s.dispatchEvent(new Event('change',{bubbles:true}))},id);
await sel('dyuran');await pg.waitForTimeout(250);
const R=await pg.evaluate(()=>({n:document.querySelector('.ficNm').textContent,at:[...document.querySelectorAll('.ficAa')].map(x=>x.textContent),av:[...document.querySelectorAll('.ficAv')].map(x=>x.textContent),sk:document.querySelectorAll('.ficSk').length,nsk:PERK.reduce((a,p)=>a+p[2].length,0),en:document.querySelector('.ficEn').textContent,el:[...document.querySelectorAll('.ficEl span')].map(x=>x.textContent),es:FIT.es[4],ret:!!document.querySelector('.ficPapel .ficRet')}));
T('nome em maiúsculas na ficha',/DYURAN/i.test(R.n),R.n);
T('seis atributos com os valores da ficha',R.at.join()=='DUR,FOR,AGI,EST,INT,SAP'&&R.av.join()=='4,5,10,6,4,5',R);
T('todas as perícias',R.sk===R.nsk&&R.sk>=16,R);
T('Estabilidade: centro = FIT.es[Inteligência], topo = dobro, mínimo 0',R.el.join()==['0',R.es,2*R.es].join()&&R.en==String(R.es),R);
T('sem foto de perfil',!R.ret,R);
// Estabilidade além do topo: número passa, a barra não
const E=await pg.evaluate(()=>{return T137&&typeof T137.estab==='function'?[T137.estab(7,30),T137.estab(7,-3),T137.estab(7,7)]:null});
T('marcador preso entre 0 e o topo (número pode passar)',E&&E[0].pos===1&&E[0].atual===30&&E[1].pos===0&&Math.abs(E[2].pos-.5)<1e-9,E);
T('Fardo único: ??????? com uma carta',await pg.evaluate(()=>document.querySelectorAll('.ficFdW').length===1&&document.querySelector('.ficFdN').textContent==='???????'&&/^FARDO:/.test(document.querySelector('.ficFdW .ficH').textContent)));
await pg.evaluate(()=>{const pk=PL.dyuran[1];SV.fard=SV.fard||{};SV.fard.dyuran=DB.filter(c=>c.pack==pk&&c.ty=='fardo').slice(1,2).map(c=>c.n)});await sel('dyuran');await pg.waitForTimeout(250);
T('com duas cartas o Fardo ganha o nome (como na luta)',await pg.evaluate(()=>document.querySelector('.ficFdN').textContent===FN.dyuran));
T('cartas passivas: ativas pelo nome, trancadas pelo nível',await pg.evaluate(()=>{const c=[...document.querySelectorAll('.ficFd')];return c.filter(x=>x.classList.contains('at')).length===2&&c.filter(x=>x.classList.contains('tr')).every(x=>TIER.includes(x.textContent.trim()))}));
await pg.evaluate(()=>document.querySelector('.ficFd[data-fdt]').click());await pg.waitForTimeout(150);
T('tocar numa carta mostra o texto',await pg.evaluate(()=>{const t=document.querySelector('.ficFdT');return !t.hidden&&/carta passiva/.test(t.textContent)&&t.textContent.length>30}));
T('sem erros',errs.length===0,errs);
await b.close();console.log(`eu137: ${ok} ok, ${bad} falhas`);process.exit(bad?1:0);
