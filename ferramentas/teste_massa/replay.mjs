import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
import fs from 'node:fs';
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_'+(process.env.V||'150')+'_exp_campanha_textual.html';
const seed=+process.argv[2];const F=process.argv[3]||'res.jsonl';
const r0=fs.readFileSync(F,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)).find(r=>r.cfg.seed==seed);
const c=r0.cfg;
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1000,height:800}});
await pg.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=function(f,ms,...a){return st(f,0,...a)}});
await pg.goto(HTML);await pg.waitForTimeout(400);
await pg.evaluate(()=>{ROLE='m';try{homeM()}catch(e){}});await pg.evaluate(()=>document.getElementById('hj')&&document.getElementById('hj').click());await pg.waitForTimeout(150);
await pg.addScriptTag({content:fs.readFileSync('harness.js','utf8')});
await pg.evaluate(()=>{MS.disc=false;window.LL=[];window.HK=()=>{if(G&&G.log&&!G.log.__h){G.log.__h=1;const u=G.log.unshift,pu=G.log.push;G.log.unshift=function(...a){a.forEach(t=>LL.push((G.rd||0)+'| '+String(t).replace(/<[^>]+>/g,'')));return u.apply(this,a)}}}});
await pg.evaluate(()=>{const _b=botPlay;botPlay=async function(p){const e=op(p);const h0=p.hand.map(h=>h.id).join(',');const pos=p.x+','+p.y+'>'+e.x+','+e.y;const on=p.on;await _b.apply(this,arguments);LL.push((G.rd||0)+'# '+p.id+' on'+on+' '+pos+' dk'+p.deck.length+' ['+h0+'] -> ['+p.hand.map(h=>h.id).join(',')+'] bj'+p._bj+' bf'+JSON.stringify(p._bf||{}))}});
await pg.evaluate(x=>{MS.start(x);HK()},c);
for(let i=0;i<1500;i++){await pg.waitForTimeout(40);const st=await pg.evaluate(()=>{HK();return MS.poll()});if(st.st=='fim')break}
const info=await pg.evaluate(()=>({pl:G.pl.map(p=>({id:p.id,hp:p.hp,mhp:p.mhp,on:p.c.on,dm:p.c.dm,esq:p.c.esq,bl:p.c.bl,mv:p.c.mv,f:(p.fardos||[]).map(f=>f.n||f)})),LL}));
console.log(c.a,c.b,'arena',c.arena,JSON.stringify(info.pl));console.log(JSON.stringify(c.deckA),'\n',JSON.stringify(c.deckB));
const N=+(process.env.N||120);console.log(info.LL.slice(0,N).join('\n'));await b.close();
