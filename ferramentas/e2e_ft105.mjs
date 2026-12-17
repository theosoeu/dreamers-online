import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';import {tratarCT} from './pkg4/src/ct.mjs';import {quem} from './pkg4/src/campanha.mjs';
const HTML=fs.readFileSync('/mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_111_exp_campanha_textual.html','utf8');
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p))};const S='senha-forte-1';
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dreamers-chave:'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const CH='chavedodyuran1234567',CH2='chavedokaz1234567890';M.set('p:dyuran',{rev:1,t:1,por:'j',dados:{}});M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const b=await chromium.launch();const errs=[];
async function novo(){const c=await b.newContext({viewport:{width:1000,height:900}});const pg=await c.newPage();await pg.addInitScript(()=>{window.__syPoll=1500});pg.on('pageerror',e=>errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | ')));pg.on('dialog',d=>d.accept());
 await pg.route('https://dreamers.test/**',async r=>{const u=new URL(r.request().url());if(u.pathname.startsWith('/api/ct/')){const h=r.request().headers();const rc=await tratarCT(store,r.request().method(),u.pathname,u.search,h['x-mestre']||'',r.request().postData()||'',S,h['x-chave']||'',quem);return r.fulfill({status:rc.status,contentType:'application/json',body:JSON.stringify(rc.corpo)})}if(u.pathname==='/api/campanha'&&r.request().method()==='GET'){const P={};for(const [k,v] of M)if(k.startsWith('p:'))P[k.slice(2)]={rev:v.rev,dados:v.dados};return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,pers:P})})}
 if(u.pathname.startsWith('/api/campanha/')&&r.request().method()==='PUT'){const id=u.pathname.split('/').pop(),cur=M.get('p:'+id),body=JSON.parse(r.request().postData());if(cur&&body.base!==cur.rev)return r.fulfill({status:409,contentType:'application/json',body:JSON.stringify({ok:false})});const rev=(cur?cur.rev:0)+1;M.set('p:'+id,{rev,t:Date.now(),por:'j',dados:body.dados});return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,rev})})}
 return r.fulfill({status:200,contentType:'text/html',body:HTML})});
 await pg.goto('https://dreamers.test/');return pg}
const msg=async pg=>(await pg.textContent('#ctSyM')).replace(/\s+/g,' ');
const abrir=async(pg,role,me)=>{await pg.evaluate(([r,me])=>{ROLE='m';homeM();if(me)SV.me=me;ROLE=r},[role,me]);await pg.evaluate(()=>{ROLE==='m'&&0});await pg.click('#hct');await pg.evaluate(()=>document.querySelector('[data-ctv=camp]').click());await pg.waitForTimeout(250)};
const ls=(pg,k)=>pg.evaluate(k=>localStorage.getItem(k),k);
const wal=async(pg,id,add)=>{await pg.evaluate(([id,add])=>{const c=JSON.parse(localStorage.getItem('dreamers_ct_car')||'{"c":{},"ext":[],"pay":{}}');c.c=c.c||{};c.c[id]=c.c[id]||{};c.c[id].RGL=(c.c[id].RGL||0)+add;c.ext=c.ext||[];c.ext.unshift({w:Date.now(),id,cod:'RGL',v:add,t:'teste'});localStorage.setItem('dreamers_ct_car',JSON.stringify(c))},[id,add]);await pg.reload()};

const ls2=(pg,k)=>pg.evaluate(k=>localStorage.getItem(k),k);

const sl=id=>(M.get('ct:c0:s:'+id)||{v:null}).v;
M.set('p:dyuran',{rev:1,t:1,por:'j',dados:{fard:['Céu Estrelado'],pts:2}});M.set('p:kaz',{rev:1,t:1,por:'j',dados:{fard:[],pts:0}});


const acM=(o)=>tratarCT(store,'POST','/api/ct/c0/acao','',S,JSON.stringify(o),S,'',quem);
const m=await novo();
await m.evaluate(()=>{localStorage.setItem('dreamers_ct_eco',JSON.stringify({moedas:{'New Regalo':{cod:'RGL',ref:1,taxa:1},Salus:{cod:'SLT',ref:.8,taxa:2}}}));localStorage.setItem('dreamers_ct_loc',JSON.stringify({dyuran:'begston'}));localStorage.setItem('dreamers_ct_car',JSON.stringify({c:{dyuran:{RGL:300000}},ext:[],pay:{},vida:{},dev:{}}))});
await m.reload();await abrir(m,'m');await m.evaluate(()=>{NV.pw='senha-forte-1';window.__mk=1});await m.waitForTimeout(3000);
const j=await novo();await j.evaluate(CH=>{localStorage.setItem('dreamers.chaves',JSON.stringify({dyuran:CH}))},CH);
await abrir(j,'j','dyuran');await j.evaluate(()=>{ROLE='j';window.__mk=1});await j.waitForTimeout(4500);

const go=async(pg,g,v)=>{await pg.evaluate(([g,v])=>{document.querySelector('#ctBar [data-ctg='+g+']').click();document.querySelector('#ctSub [data-ctv='+v+']').click()},[g,v]);await pg.waitForTimeout(1500)};
await m.waitForTimeout(2500);
await go(j,'cidade','bol');await j.waitForTimeout(2500);
console.log('Bolsa (jogador):',JSON.stringify((await j.evaluate(()=>document.querySelector('#ctBolB').innerText)).replace(/\s+/g,' ').slice(0,330)));
console.log('linhas de ativo:',await j.locator('#boTbl tbody tr').count());
await j.click('[data-bo=ver] >> nth=0');await j.waitForTimeout(500);await j.fill('#boQt','5');await j.click('[data-bo=buy]');await j.waitForTimeout(2500);
console.log('msg:',(await j.textContent('#ctBoM')).trim(),'| no servidor:',JSON.stringify(sl('dyuran').bol).slice(0,300),'| saldo RGL:',sl('dyuran').car.c.RGL);
await j.click('[data-bo=tab][data-v=car]');await j.waitForTimeout(800);
console.log('Carteira:',JSON.stringify((await j.evaluate(()=>document.querySelector('#ctBolB').innerText)).replace(/\s+/g,' ').slice(0,420)));
await go(m,'cidade','bol');await m.waitForTimeout(3000);
console.log('Mestre vê:',JSON.stringify((await m.evaluate(()=>document.querySelector('#ctBolB').innerText)).replace(/\s+/g,' ').slice(0,200)));
await m.click('[data-bo=tab][data-v=mev]');await m.click('[data-bo=alv] >> nth=0');await m.fill('#boEt','Teste servidor');await m.click('[data-bo=ev]');await m.waitForTimeout(2500);
console.log('evento msg:',(await m.textContent('#ctBoM')).trim());
await m.click('[data-bo=tab][data-v=mqt]');await m.waitForTimeout(500);console.log('Quem tem:',JSON.stringify((await m.evaluate(()=>document.querySelector('#ctBolB').innerText)).replace(/\s+/g,' ').slice(0,200)));
{const g=await tratarCT(store,'GET','/api/ct/c0/d','','',null,S,CH,quem);console.log('API jogador eventos:',JSON.stringify(g.corpo.bol&&g.corpo.bol.eventos));}
await j.waitForTimeout(20000);await j.click('[data-bo=tab][data-v=eve]');await j.waitForTimeout(500);console.log('Jogador eventos:',JSON.stringify((await j.evaluate(()=>document.querySelector('#ctBolB').innerText)).replace(/\s+/g,' ').slice(0,260)));
console.log('ERROS:',errs.length?errs:'nenhum');await b.close();
