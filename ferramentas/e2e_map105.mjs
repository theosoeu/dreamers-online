import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const f='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html';
const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:900,height:1100}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x)))};
await pg.goto('file://'+f);await pg.waitForTimeout(800);
console.log('ver',await pg.evaluate(()=>typeof GAME_VER!=='undefined'?GAME_VER:'?'));
await pg.evaluate(()=>{ROLE='m';homeM()});await pg.click('#hct');await pg.waitForTimeout(300);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(700)};
await go('mundo','map');
T('mapa vetorial presente',await pg.evaluate(()=>!!document.querySelector('#ctSt svg.base')&&!document.querySelector('#ctSt > img:not(.bio)')));
T('padrão Sonhador',await pg.evaluate(()=>!document.querySelector('#ctVp').classList.contains('mp-pb')&&document.querySelector('#ctMst').value==='so'));
T('Mestre vê todas as cidades',await pg.evaluate(()=>document.querySelectorAll('#ctSt .m.unk').length===0));
await pg.screenshot({path:'/tmp/m105_cor.png'});
await pg.selectOption('#ctMst','pb');await pg.waitForTimeout(200);
T('troca para preto e branco',await pg.evaluate(()=>document.querySelector('#ctVp').classList.contains('mp-pb')&&localStorage.getItem('dreamers_ct_mst2')==='pb'));
await pg.screenshot({path:'/tmp/m105_pb.png'});
await pg.selectOption('#ctMst','cor');
// painel do Mestre

await pg.evaluate(()=>{const d=document.querySelector('#ctMapc details');d.open=true});
await pg.evaluate(()=>{document.querySelector('[data-mc=cap]').click()});
await pg.evaluate(()=>{document.querySelector('#ctMapc .mcC[value=lyko]').checked=true;document.querySelector('[data-mc=save]').click()});await pg.waitForTimeout(300);
const w=await pg.evaluate(()=>T105.W());
T('Mestre salva lugares do jogador (local)',await pg.evaluate(w=>JSON.stringify(T105.MAPC()[w].sort()),w)===JSON.stringify(['begston','carcosa','convergencia-brasil','lyko','setor-central']),await pg.evaluate(w=>T105.MAPC()[w],w));
// como jogador
await pg.evaluate(w=>{T105.LOC()[w]='viviane';ROLE='j';SV.me=w},w);await go('mundo','map');
const vis=await pg.evaluate(()=>[...document.querySelectorAll('#ctSt .m:not(.unk)')].map(b=>b.dataset.ctid).sort());
T('jogador vê só os conhecidos + local atual',JSON.stringify(vis)===JSON.stringify(['begston','carcosa','convergencia-brasil','lyko','setor-central','viviane']),vis);
T('local atual fica salvo',await pg.evaluate(w=>T105.MAPC()[w].includes('viviane'),w));
await pg.evaluate(w=>{T105.MIS().push({id:'mx',tit:'x',estado:'aceita',por:w,origem:'kouda'})},w);await go('mundo','trip');await go('mundo','map');
T('missão aceita libera o lugar',await pg.evaluate(()=>!document.querySelector('#ctSt .m[data-ctid=kouda]').classList.contains('unk')));
await go('mundo','trip');
const opt=await pg.evaluate(()=>[...document.querySelectorAll('#ctTo option')].filter(o=>!o.hidden).length);
T('viagem só para lugares conhecidos',opt===8,opt);
await go('mundo','map');await pg.screenshot({path:'/tmp/m105_j.png'});
console.log(ok+' OK, '+bad+' falha(s); erros:',errs);await b.close();
