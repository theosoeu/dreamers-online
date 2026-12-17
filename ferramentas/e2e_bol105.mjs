import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const f='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html';
const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1100,height:1300}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x)))};
await pg.goto('file://'+f);await pg.waitForTimeout(800);
await pg.evaluate(()=>{ROLE='m';homeM()});await pg.click('#hct');await pg.waitForTimeout(300);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(500)};
const G=process.argv[2]||'cidade';
await go(G,'bol');
const txt=async()=>(await pg.evaluate(()=>document.querySelector('#ctBolB').innerText)).replace(/\s+/g,' ');
let t=await txt();T('Mestre: abas do Mestre',/Mercado.*Ativo.*Eventos.*Ativos e valores.*Quem tem ações/.test(t),t.slice(0,200));
T('Mercado com índice e 11 ativos',/Índice da Bolsa/.test(t)&&await pg.evaluate(()=>document.querySelectorAll('#boTbl tbody tr').length)===11,t.slice(0,300));
await pg.screenshot({path:'/tmp/b_mer.png',fullPage:true});
// filtros
await pg.click('[data-bo=flt][data-k=tp][data-v=com]');T('filtro commodities',await pg.evaluate(()=>document.querySelectorAll('#boTbl tbody tr').length)===5);
await pg.fill('#boQ','gr');T('busca',await pg.evaluate(()=>document.querySelectorAll('#boTbl tbody tr').length)===1);
await pg.click('[data-bo=limpa]');
// evento: alvo, prévia, disparar agendado e agora
await pg.click('[data-bo=tab][data-v=mev]');const id0=await pg.evaluate(()=>T105B.BL().ativos[0].id);
await pg.click(`[data-bo=alv][data-v=${id0}]`);await pg.click(`[data-bo=alv][data-v=${id0}]`);
t=await txt();T('alvo alterna para desce e mostra prévia',/Ferrovias de Regalo ▼/.test(t)&&/Prévia do impacto/.test(t),t.slice(0,400));
await pg.fill('#boEt','Greve geral');await pg.click('[data-bo=ev]');await pg.waitForTimeout(200);
T('evento disparado (local)',await pg.evaluate(()=>T105B.BL().eventos.length===1&&T105B.BL().eventos[0].alvos[T105B.BL().ativos[0].id]===-1));
const dia=await pg.evaluate(()=>T105B.BL().dia);
await pg.click(`[data-bo=alv][data-v=${id0}]`);await pg.fill('#boEi',String(dia+3));await pg.click('[data-bo=ev]');await pg.waitForTimeout(200);
T('evento agendado',await pg.evaluate(d=>T105B.BL().eventos.some(e=>e.ini===d+3),dia));
await pg.click('[data-bo=set][data-k=calF][data-v=all]');await pg.screenshot({path:'/tmp/b_mev.png',fullPage:true});
await pg.click('[data-bo=tab][data-v=atv]');t=await txt();T('Mestre: tela do ativo com eventos',/Eventos que atingiram este ativo/.test(t)&&/Greve geral/.test(t),t.slice(0,300));
// jogador
const w=await pg.evaluate(()=>T105.W());
await pg.evaluate(w=>{T105.LOC()[w]='begston';ROLE='j';SV.me=w},w);
await pg.evaluate(()=>{});await go(G,'bol');
t=await txt();T('jogador: abas',/Mercado.*Ativo.*Carteira.*Eventos/.test(t),t.slice(0,200));
// dinheiro local
await pg.evaluate(w=>{},w);
const temSaldo=await pg.evaluate(w=>{try{lanca}catch(e){return 'x'}return 1},w);
await pg.click('[data-bo=tab][data-v=mer]');await pg.click('[data-bo=ver]');await pg.waitForTimeout(200);t=await txt();T('jogador: painel Negociar',/Negociar/.test(t)&&/Quantidade/.test(t),t.slice(0,400));
await pg.evaluate(w=>T105B.lanca(w,'RGL',5000,'teste'),w);
await pg.fill('#boQt','5');await pg.click('[data-bo=buy]');await pg.waitForTimeout(200);
const sid=await pg.evaluate(()=>T105B.U().sel);const p0=await pg.evaluate(s=>T105B.BL().ativos.find(a=>a.id===s).preco,sid);
T('compra local debita com corretagem',Math.abs(await pg.evaluate(w=>T105B.bal(w,'RGL'),w)-(5000-p0*5*1.01))<0.02,await pg.evaluate(w=>T105B.bal(w,'RGL'),w));
await pg.click('[data-bo=set][data-k=lado][data-v=v]');await pg.fill('#boQt','2');await pg.click('[data-bo=sell]');await pg.waitForTimeout(200);
T('venda local',await pg.evaluate(w=>T105B.BL().h[w[0]].c[w[1]].q,[w,sid])===3);
await pg.click('[data-bo=tab][data-v=car]');t=await txt();T('carteira: posições e extrato',/Posições/.test(t)&&/Extrato de ordens/.test(t)&&/Compra/.test(t)&&/Venda/.test(t),t.slice(0,500));
await pg.screenshot({path:'/tmp/b_car.png',fullPage:true});
await pg.click('[data-bo=tab][data-v=eve]');t=await txt();T('jogador vê só o evento público já começado',/Greve geral/.test(t)&&(t.match(/Ferrovias de Regalo/g)||[]).length===1,t.slice(0,400));
console.log('ERROS',errs);
console.log(ok+' OK, '+bad+' falha(s)');await b.close();
