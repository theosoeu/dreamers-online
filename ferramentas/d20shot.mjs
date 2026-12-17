import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const HTML='file:///mnt/user-data/outputs/Dreamers_prototipo_de_combate_1_2_122_exp_campanha_textual.html';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:700,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(HTML);await pg.waitForTimeout(600);
const set=(o)=>pg.evaluate(o=>{ROLE='m';const sk=Object.keys(PSK)[0];PEV=Object.assign({id:Object.keys(PL)[0],nome:'Bee Valerys',sk,pn:'Agilidade',val:4,mod:2,diff:12,cls:'t',by:'m'},o);pRolUI()},o);
await set({st:'ready'});await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/d20/a_ready.png'});
await set({st:'rolling'});for(const t of [100,250,400]){await pg.waitForTimeout(t==100?100:150);await pg.screenshot({path:`/tmp/d20/b_roll${t}.png`})}
await set({st:'done',d:[20,7],sel:0,v:20,total:22,ok:true});for(const t of [150,450,1100,2200]){await pg.waitForTimeout(t==150?150:t-[150,450,1100][[450,1100,2200].indexOf(t)]);await pg.screenshot({path:`/tmp/d20/c_done${t}.png`})}
await pg.evaluate(()=>pRolUI());await pg.waitForTimeout(200);await pg.screenshot({path:'/tmp/d20/d_rerender.png'});
await set({st:'done',cls:'x',d:[1,14,9],sel:0,v:1,total:3,ok:false});await pg.waitForTimeout(1800);await pg.screenshot({path:'/tmp/d20/e_nat1.png'});
console.log('erros',errs);await b.close();
