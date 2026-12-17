import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html';
const b=await chromium.launch();let bad=0;const errs=[];
for(const id of ['jimmy']){
 const pg=await b.newPage();pg.on('pageerror',e=>errs.push(id+': '+e.message));
 await pg.goto(HTML);await pg.waitForTimeout(500);await pg.click('#lgE');await pg.click('#ov [data-lgp=tova]');await pg.click('#harc');await pg.waitForTimeout(250);await pg.click('#hj');await pg.waitForTimeout(300);
 await pg.evaluate(id=>{window.ask=(t,s,bs)=>{if(t=='Fim da batalha'){window.__fim=s;return new Promise(()=>{})}const p=bs.find(x=>/Passar/.test(x.t));return Promise.resolve(p?p.v:bs[0].v)};SV.fi=SV.fi||{};Object.keys(CH).forEach(k=>{SV.fi[k]={co:5,ag:3,fo:3,st:3,in:4,sa:4};fiApply(k)});SV.deck.bee={golpear:10,esquivar:5,bloquear:5,mover:5,analisar:5};
  CH.jimmy=Object.assign(CH.jimmy,{hp:20,on:5,es:3,dm:2,esq:30,bl:[50,10],mv:2,an:'r'});SV.deck.jimmy={golpear:8,esquivar:4,bloquear:4,mover:4,analisar:2,[T108.ID['Sentenciar']]:3,[T108.ID['Sede']]:2,[T108.ID['Intocável']]:2,[T108.ID['Sadismo']]:1};
  [['bee'],[id]].forEach(([v],i)=>{const s=document.querySelector('#s'+i);if(![...s.options].some(o=>o.value==v))s.add(new Option(v,v));s.value=v;document.querySelector('#t'+i).value=String(i+1)});BOT=2},id);
 await pg.click('#go');await pg.waitForTimeout(900);
 await pg.evaluate(()=>{document.getElementById('ov').hidden=true;G.hide=0;render()});
 let turnos=0;const todos=new Set();
 for(let n=0;n<40;n++){
  const r=await pg.evaluate(async()=>{if(!G||G.shown)return 'fim';const p=cur();if(p.bot){await new Promise(r=>setTimeout(r,2500));return 'bot'}const e=G.pl[1];if(e.hp>0&&p.hp>0){p.hand=[{id:'golpear'},{id:'mover'}];p.on=10;delete p.uniq;if(cheb(p,e)>1){const k=reach(p,2).sort((a,b)=>cheb(xy(a),e)-cheb(xy(b),e))[0];if(k)moveTo(p,k)}p.tgt=1;await Promise.race([useCard(p,0,null),new Promise(r=>setTimeout(r,2000))])}p.hand=[];p.face=[0,-1];G.busy=0;await endTurn();return 'humano'});
  if(r=='fim')break;turnos++;(await pg.evaluate(()=>G?G.log.slice(0,10):[])).forEach(l=>todos.add(l));
 }
 const res=await pg.evaluate(()=>({fim:window.__fim||null,rd:G&&G.rd,hp:G&&G.pl.map(p=>p.c.nm+':'+p.hp),log:(G?G.log:[]).slice(0,10)}));
 console.log(id,'turnos',turnos,res.fim,JSON.stringify(res.hp));console.log('  jogadas:',[...todos].filter(l=>/ usa |Soberba|Sadismo|Intocável/.test(l)).slice(-14).join(' | '));await pg.close()}
console.log('erros:',errs.length?errs:'nenhum');await b.close();
