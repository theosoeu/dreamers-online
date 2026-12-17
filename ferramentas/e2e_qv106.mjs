import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const f='/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html';
const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK   ':'FALHA ')+n+(c?'':' '+JSON.stringify(x).slice(0,300)))};
await pg.goto('file://'+f);await pg.waitForTimeout(800);
await pg.evaluate(()=>{ROLE='m';homeM()});await pg.click('#hct');await pg.waitForTimeout(300);
const go=async(g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();const x=document.querySelector('#ctSub [data-ctv='+v+']');if(x)x.click()},[g,v]);await pg.waitForTimeout(400)};
const sec=()=>pg.evaluate(()=>{const s=[...document.querySelectorAll('#ctroot section')].find(s=>!s.hidden);return{h:Math.round(s.getBoundingClientRect().height),btn:s.querySelectorAll('button').length,txt:s.innerText.replace(/\s+/g,' ')}});
// lojas
await go('cidade','loja');let s=await sec();T('Lojas do Mestre filtradas por cidade',s.btn<200&&s.h<10000,{h:s.h,btn:s.btn});
await pg.fill('#ljFQ','vinho');await pg.waitForTimeout(500);s=await sec();T('busca de loja/item em todas as cidades',/Vinho/.test(s.txt)&&s.btn<600,{btn:s.btn});
T('foco mantido na busca',await pg.evaluate(()=>document.activeElement&&document.activeElement.id==='ljFQ'));
await pg.fill('#ljFQ','');await pg.waitForTimeout(400);await pg.selectOption('#ljFC','carcosa');s=await sec();T('troca de cidade',/Carcosa/.test(s.txt),s.txt.slice(0,200));
await go('cidade','hosp');s=await sec();T('Hospedagem do Mestre filtrada',s.btn<60,{h:s.h,btn:s.btn});
// notícias
await go('mundo','news');s=await sec();T('Notícias abre em Últimas com filtros',/Últimas notícias/.test(s.txt)&&await pg.evaluate(()=>!!document.querySelector('#nwSel')),s.txt.slice(0,200));
await pg.selectOption('#nwFP','Salus');T('filtro por país reduz veículos',await pg.evaluate(()=>document.querySelectorAll('#nwSel option').length)<15);
await pg.selectOption('#nwFP','');
await pg.evaluate(()=>{document.querySelector('#ctNewsB details').open=true});
await pg.selectOption('#ctNiV',{label:'Rádio Regalia FM'});await pg.fill('#ctNiT','Boletim QV');await pg.fill('#ctNiX','teste');await pg.click('#ctNewsI button[type=submit]');await pg.waitForTimeout(300);
s=await sec();T('boletim publicado aparece',/Boletim QV/.test(s.txt),s.txt.slice(0,300));
await pg.selectOption('#nwSel','__ult');s=await sec();T('boletim aparece em Últimas',/Últimas notícias/.test(s.txt)&&/Boletim QV/.test(s.txt));
// header Atualizar escondido no modo local
T('botão Atualizar escondido sem servidor',await pg.evaluate(()=>document.querySelector('#ctSyNow').hidden));
// jogador
const w='dyuran';
await pg.evaluate(w=>{T105.LOC()[w]='begston';ROLE='j';SV.me=w},w);
T('Status escondido para o jogador',await pg.evaluate(()=>{const b=document.querySelector('#ctSub [data-ctv=stat]');return !b||b.hidden||getComputedStyle(b).display==='none'}));
await go('hoje','hoje');s=await sec();T('primeira visita grava o retrato',await pg.evaluate(w=>!!T106.SEEN()[w],w));
await pg.evaluate(w=>{T105B.lanca(w,'RGL',250,'teste');T105.MIS().push({id:'mq',tit:'Entregar cartas',estado:'aberta',vis:'todos',origem:'begston'})},w);
await go('mundo','news');await go('hoje','hoje');s=await sec();
T('Desde a sua última visita mostra novidades',/Desde a sua última visita/.test(s.txt)&&/250/.test(s.txt)&&/Entregar cartas/.test(s.txt),s.txt.slice(0,500));
await pg.click('[data-goto="eu|mis"]');await pg.waitForTimeout(300);T('atalho leva à aba',await pg.evaluate(()=>!document.querySelector('#ctMis').hidden));
await go('hoje','hoje');await pg.click('[data-seen]');await pg.waitForTimeout(200);s=await sec();T('marcar como visto limpa',/Nada novo por enquanto/.test(s.txt),s.txt.slice(0,300));
await go('mundo','trip');T('origem travada no local atual',await pg.evaluate(()=>{const s=document.querySelector('#ctFrom');return s.disabled&&s.options[s.selectedIndex].text==='Begston'}));
T('Montarias recolhidas',await pg.evaluate(()=>!document.querySelector('#ctMons').closest('details').open));
s=await sec();console.log('altura Viagem jogador:',s.h);
await go('mundo','news');s=await sec();T('jogador vê Últimas dos veículos que alcançam Begston',/Últimas notícias/.test(s.txt)&&/Boletim QV/.test(s.txt),s.txt.slice(0,300));
console.log('ERROS',errs);console.log(ok+' OK, '+bad+' falha(s)');await b.close();
