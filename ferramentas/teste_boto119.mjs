// 1.2.119 · Malandro Marinho: o roubo do Boto acumulado na luta é cobrado da carteira (todas as moedas) no resultado da caçada
import assert from 'node:assert/strict';
import { tratarCT } from '../src/ct.mjs';
import { quem } from '../src/campanha.mjs';
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p))};
const S='senha-forte-1';
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dreamers-chave:'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const CH='chavedodyuran123456',CH2='chavedokaz1234567890',CH3='chavedotova1234567890';
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});M.set('v:tova',{rev:1,t:1,por:'j',dados:{},h:await sha(CH3)});
let C='bt',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=b=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const gd=ch=>tratarCT(store,'GET','/api/ct/'+C+'/d','','',null,S,ch,quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const est=()=>JSON.parse(JSON.stringify(M.get('ct:'+C+':d')));
let w0=900*D+8*3600e3;
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},Iwanaga:{cod:'IWA',ref:1,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
const des={npcs:{giroud:{cid:'carcosa'}},pes:[{id:'boto',nome:'Boto',carta:'boto',cidades:['carcosa'],chance:0,premio:{v:0},punicao:{pct:0}},{id:'bamba',nome:'Bamba',cidades:['carcosa'],chance:0,premio:{v:100,rep:3,itens:[{n:'Espora',p:.1,v:.1,q:1}]},punicao:{pct:10,rep:4}}]};
async function prepara(c){C=c;
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,des}});
const inv=its=>({bag:true,items:its,next:10});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:500,IWA:100},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([])}},kaz:{v:{car:{c:{SLT:300},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([])}},tova:{v:{car:{c:{SLT:200},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([])}}}},'/p');
}
await prepara('bt');
let ok=0;const T=(n,c,x)=>{assert.ok(c,n+' '+JSON.stringify(x||'').slice(0,300));ok++;console.log('OK  ',n)};
const esperaMin=()=>{const d=est();for(const x of [...d.duelos,...d.pes])if(x.t0)x.t0-=20000;M.set('ct:'+C+':d',d)};

let r=await ac({tipo:'pes_pedir',ficha:'boto'});const p1=r.corpo.pes;T('caçada ao Boto aceita',r.corpo.ok,r.corpo);
r=await ac({tipo:'pes_iniciar',id:p1,sala:'ABCD12'});T('luta começa',r.corpo.ok,r.corpo);esperaMin();
r=await ac({tipo:'pes_resultado',id:p1,res:'vitoria',reg:['x'],roubo:{dyuran:[10,10,50,'a'],kaz:[5]}});
T('roubo 10% + 10% (compostos = 19%) em todas as moedas; valores fora de 2–10 ignorados',r.corpo.ok&&sl('dyuran').car.c.SLT===405&&sl('dyuran').car.c.IWA===81,[r.corpo,sl('dyuran').car.c]);
T('quem não estava na caçada não perde nada',sl('kaz').car.c.SLT===300);
T('extrato e registro mostram o roubo',sl('dyuran').car.ext.some(e=>/Malandro Marinho/.test(e.t))&&/Boto roubou 19\.0%/.test(est().pes.find(p=>p.id===p1).log[0].t),est().pes.find(p=>p.id===p1).log[0]);
r=await acM({tipo:'luta_anular',id:p1});T('Mestre anula: o roubo volta',r.corpo.ok&&sl('dyuran').car.c.SLT===500&&sl('dyuran').car.c.IWA===100,sl('dyuran').car.c);
await prepara('bt2');
r=await ac({tipo:'pes_pedir',ficha:'bamba'});const p2=r.corpo.pes;await ac({tipo:'pes_iniciar',id:p2,sala:'ABCD13'});esperaMin();
r=await ac({tipo:'pes_resultado',id:p2,res:'derrota',reg:['x'],roubo:{dyuran:[10]}});
T('roubo mandado numa caçada que não é do Boto é ignorado',r.corpo.ok&&sl('dyuran').car.c.SLT===450&&sl('dyuran').car.c.IWA===100,[r.corpo,sl('dyuran').car.c]);
console.log(`boto 1.2.119: ${ok} OK`);
