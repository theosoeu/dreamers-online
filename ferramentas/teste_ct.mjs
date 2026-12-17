import assert from 'node:assert/strict';
import { tratarCT } from '../src/ct.mjs';
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p))};
const S='senha-forte-1';const call=(m,c,b,hdr='',busca='',senha=S)=>tratarCT(store,m,'/api/ct/'+c,busca,hdr,b?JSON.stringify(b):'',senha);
let r;
r=await call('PUT','c1',{itens:{time:{h:1}}},S,'', '7901');assert.equal(r.status,503,'senha padrão recusada');
r=await call('PUT','c1',{itens:{time:{h:1}}},'errada');assert.equal(r.status,401);
r=await call('PUT','c1',{itens:{time:{h:1},news:[1],car:{c:1},pes:{b:1}}},S);assert.equal(r.status,200);assert.equal(r.corpo.rev,1);assert.equal(r.corpo.gravados,4);
r=await call('GET','c1',null,'');assert.deepEqual(Object.keys(r.corpo.itens).sort(),['news','time']);assert.equal(r.corpo.mestre,false);
r=await call('GET','c1',null,S);assert.deepEqual(Object.keys(r.corpo.itens).sort(),['car','news','pes','time']);assert.equal(r.corpo.mestre,true);
r=await call('GET','c1',null,'','desde=1');assert.deepEqual(r.corpo.itens,{},'sem novidade');
r=await call('PUT','c1',{base:1,itens:{time:{h:2}}},S);assert.equal(r.corpo.rev,2);
r=await call('GET','c1',null,'','desde=1');assert.deepEqual(Object.keys(r.corpo.itens),['time'],'só o que mudou');
r=await call('PUT','c1',{base:1,itens:{time:{h:3}}},S);assert.equal(r.status,409,'conflito');
r=await call('PUT','c1',{base:1,forcar:true,itens:{time:{h:3}}},S);assert.equal(r.status,200);assert.equal(r.corpo.rev,3);
r=await call('PUT','c1',{base:3,itens:{xyz:{}}},S);assert.equal(r.status,400);
r=await call('PUT','c1',{base:3,itens:{time:'texto'}},S);assert.equal(r.status,400);
r=await call('PUT','c1',{base:3,itens:{time:{x:'a'.repeat(300001)}}},S);assert.equal(r.status,413);
r=await call('PUT','c2',{itens:{time:{h:9}}},S);assert.equal(r.status,200);r=await call('GET','c2',null,'');assert.equal(r.corpo.itens.time.v.h,9);r=await call('GET','c1',null,'');assert.equal(r.corpo.itens.time.v.h,3,'campanhas separadas');
r=await tratarCT(store,'GET','/api/ct/C!','','', '',S);assert.equal(r.status,404);
r=await call('GET','c1/uso'.replace('/uso',''),null,S);
r=await tratarCT(store,'GET','/api/ct/c1/uso','',S,'',S);assert.equal(r.status,200);assert.ok(r.corpo.puts>=4);
r=await tratarCT(store,'GET','/api/ct/c1/uso','','x','',S);assert.equal(r.status,401);
r=await call('PUT','c3',{itens:{time:{h:1}}},S);r=await call('PUT','c3',{itens:{time:{h:1}}},S);assert.equal(r.status,409,'segunda gravação sem base em campanha existente');
console.log('ct.mjs: todos os testes OK');
// ---- fatias por personagem ----
import { quem } from '../src/campanha.mjs';
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dreamers-chave:'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const CH='chavedodyuran123456',CH2='chavedokaz1234567890';
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const cf=(m,p,b,mh='',ch='')=>tratarCT(store,m,'/api/ct/c9/p'+p,'',mh,b?JSON.stringify(b):'',S,ch,quem);
r=await cf('GET','/dyuran',null,'','');assert.equal(r.status,401,'sem chave');
r=await cf('GET','/dyuran',null,'','chaveerrada1234567890');assert.equal(r.status,401);
r=await cf('GET','/dyuran',null,'',CH);assert.equal(r.status,200);assert.equal(r.corpo.r,0);
r=await cf('PUT','/dyuran',{base:0,v:{inv:{a:5}}},'',CH);assert.equal(r.status,200);assert.equal(r.corpo.r,1);
r=await cf('PUT','/dyuran',{base:0,v:{inv:{a:9}}},'',CH);assert.equal(r.status,409);assert.equal(r.corpo.v.inv.a,5,'devolve a versão do servidor');
r=await cf('PUT','/dyuran',{base:1,v:{inv:{a:7}}},'',CH);assert.equal(r.corpo.r,2);
r=await cf('GET','/kaz',null,'',CH);assert.equal(r.status,403,'dyuran não lê kaz');
r=await cf('PUT','/kaz',{base:0,v:{c:{}}},'',CH);assert.equal(r.status,403);
r=await cf('GET','/dyuran',null,'',CH2);assert.equal(r.status,403,'kaz não lê dyuran');
r=await cf('GET','/dyuran',null,S);assert.equal(r.corpo.v.inv.a,7,'Mestre lê');
r=await cf('PUT','/dyuran',{base:2,v:{c:{RGL:20}}},S);assert.equal(r.corpo.r,3,'Mestre grava');
r=await cf('GET','/dyuran',null,'',CH);assert.equal(r.corpo.v.c.RGL,20,'dono vê a edição do Mestre');
r=await cf('GET','',null,'',CH);assert.equal(r.status,401,'jogador não usa o lote');
r=await cf('PUT','',{fatias:{dyuran:{base:3,v:{c:{RGL:1}}},kaz:{base:0,v:{c:{}}},'1x':{base:0,v:{}}}},S);assert.equal(r.corpo.res.dyuran.r,4);assert.equal(r.corpo.res.kaz.r,1);assert.equal(r.corpo.res['1x'].erro,'inválida');
r=await cf('PUT','',{fatias:{dyuran:{base:3,v:{c:{}}}}},S);assert.equal(r.corpo.res.dyuran.conflito,true);
r=await cf('GET','',null,S);assert.deepEqual(Object.keys(r.corpo.fatias).sort(),['dyuran','kaz']);
r=await cf('PUT','/dyuran',{base:4,v:{x:'a'.repeat(60001)}},S);assert.equal(r.status,413);
r=await cf('GET','/dyuran',null,'senhaerrada');assert.equal(r.status,401);
// liberar: quem revoga h
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{}});r=await cf('GET','/dyuran',null,'',CH);assert.equal(r.status,401,'chave revogada');
console.log('fatias por personagem: todos os testes OK');

// ---- resetar (1.2.82) ----
{
const rs=(c,b,h=S)=>tratarCT(store,'PUT','/api/ct/'+c+'/resetar','',h,b?JSON.stringify(b):'',S);
const IT={time:{h:1},news:{a:1},miss:[1],loc:{dyuran:'x'},viag:[1],inv:{by:{}},car:{c:{}},rep:{v:1},loja:{l:1},hosp:{e:1},pes:{b:1},chr:{t:1}};
M.set('p:dyuran',{rev:5,t:1,por:'j',dados:{baralho:'X'}});M.set('p:sanah',{rev:2,t:1,por:'m',dados:{pts:9}});
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{inv:{r:3,notas:'n',it:[{u:'a',n:'Faca',d:'',q:1}]},dia:{r:2,e:[{u:'z',t:'T',c:'c',m:1}]}},h:'HASH'});
let r=await call('PUT','r1',{itens:IT},S);assert.equal(r.status,200);
r=await call('PUT','r1/p'.replace('r1/p','r1'),{base:1,itens:{time:{h:2}}},S);
await tratarCT(store,'PUT','/api/ct/r1/p','',S,JSON.stringify({fatias:{dyuran:{base:0,v:{car:{c:{RGL:5},vida:1,dev:null,pay:null,ext:[1]},inv:{x:1},loc:{a:1},rep:50,viag:[{pid:'dyuran'}],extra:'fica'}}}}),S);
const antesP=JSON.stringify([M.get('p:dyuran'),M.get('p:sanah')]);
r=await rs('r1',{cats:['mapa'],confirmar:'não'});assert.equal(r.status,400,'sem confirmação');
r=await rs('r1',{cats:['mapa'],confirmar:'RESETAR'},'errada');assert.equal(r.status,401);
r=await rs('r1',{cats:['xyz'],confirmar:'RESETAR'});assert.equal(r.status,400);
r=await rs('r1',{cats:[],confirmar:'RESETAR'});assert.equal(r.status,400);
r=await tratarCT(store,'PUT','/api/ct/r1/resetar','',S,JSON.stringify({cats:['mapa'],confirmar:'RESETAR'}),'7901');assert.equal(r.status,503);
const rev0=M.get('ct:r1:meta').rev;
r=await rs('r1',{cats:['eventos','mapa','inventario','teste'],confirmar:'RESETAR'});assert.equal(r.status,200);assert.equal(r.corpo.rev,rev0+1);
for(const n of['time','news','miss','loc','viag','inv'])assert.equal(M.has('ct:r1:i:'+n),false,n+' apagado');
for(const n of['car','rep','loja','hosp','pes','chr'])assert.equal(M.has('ct:r1:i:'+n),true,n+' preservado');
const f=M.get('ct:r1:s:dyuran').v;assert.equal(f.loc,null);assert.deepEqual(f.viag,[]);assert.equal(f.inv,null);assert.equal(f.car.c.RGL,5,'carteira da fatia preservada');assert.equal(f.rep,50);assert.equal(f.extra,'fica');assert.equal(M.get('ct:r1:s:dyuran').r,2);
assert.equal(JSON.stringify([M.get('p:dyuran'),M.get('p:sanah')]),antesP,'fichas e baralhos intactos');
assert.equal(M.get('v:dyuran').dados.inv.it.length,3-2,'inv privado intacto sem privinv');
r=await call('GET','r1',null,'','desde='+rev0);assert.equal(r.corpo.rst.cats.includes('mapa'),true);assert.equal(r.corpo.rst.id,M.get('ct:r1:meta').rst.id);
r=await call('GET','r1',null,'','desde='+(rev0+1));assert.ok(r.corpo.rst,'rst vem também sem novidades');
r=await call('PUT','r1',{base:rev0+1,itens:{time:{h:7}}},S);assert.equal(r.status,200);assert.ok(M.get('ct:r1:meta').rst,'gravação normal mantém rst');
r=await rs('r1',{cats:['carteiras','lojas','notas','privinv'],confirmar:'RESETAR'});assert.equal(r.status,200);assert.equal(r.corpo.privinv,1);
for(const n of['car','rep','loja','hosp','pes','chr'])assert.equal(M.has('ct:r1:i:'+n),false,n+' apagado 2');
const f2=M.get('ct:r1:s:dyuran').v;assert.equal(f2.rep,null);assert.deepEqual(f2.car,{c:{},vida:null,dev:null,pay:null,ext:[]});
const pv=M.get('v:dyuran');assert.deepEqual(pv.dados.inv,{r:4,notas:'',it:[]});assert.equal(pv.dados.dia.e.length,1,'diário intacto');assert.equal(pv.h,'HASH','chave intacta');
assert.equal(JSON.stringify([M.get('p:dyuran'),M.get('p:sanah')]),antesP,'fichas e baralhos intactos (2)');
await call('PUT','r2',{itens:{time:{h:1}}},S);r=await rs('r1',{cats:['eventos'],confirmar:'RESETAR'});assert.ok(M.has('ct:r2:i:time'),'outra campanha intacta');
console.log('resetar: todos os testes OK');
}

// ---- fase A (1.2.83): eco público, revisões das fatias, agora ----
{
const c3=(m,c,b,h='',q='')=>tratarCT(store,m,'/api/ct/'+c,q,h,b?JSON.stringify(b):'',S);
let r=await c3('PUT','fa',{itens:{eco:{moedas:{}},car:{c:{}}}},S);assert.equal(r.status,200);
r=await c3('GET','fa',null,'');assert.deepEqual(Object.keys(r.corpo.itens).sort(),['eco'],'eco é público, car não');assert.ok(r.corpo.agora>0);assert.deepEqual(r.corpo.sl,{});
const fa=(m,p,b,mh='')=>tratarCT(store,m,'/api/ct/fa/p'+p,'',mh,b?JSON.stringify(b):'',S,'',quem);
r=await fa('PUT','',{fatias:{dyuran:{base:0,v:{loc:'x'}},kaz:{base:0,v:{loc:'y'}}}},S);assert.equal(r.status,200);
r=await c3('GET','fa',null,'','desde=1');assert.deepEqual(r.corpo.sl,{dyuran:1,kaz:1},'sl vem mesmo sem novidade nos itens');
r=await fa('PUT','',{fatias:{dyuran:{base:1,v:{loc:'z'}}}},S);r=await c3('GET','fa',null,'','desde=1');assert.equal(r.corpo.sl.dyuran,2);assert.equal(r.corpo.sl.kaz,1);
r=await tratarCT(store,'PUT','/api/ct/fa/resetar','',S,JSON.stringify({cats:['mapa','teste'],confirmar:'RESETAR'}),S);assert.equal(r.status,200);assert.equal(M.has('ct:fa:i:eco'),false,'teste apaga eco');
r=await c3('GET','fa',null,'','desde=0');assert.equal(r.corpo.sl.dyuran,3,'reset atualiza revisão da fatia');
console.log('fase A: todos os testes OK');
}
// ---- Fase B (1.2.85): ações validadas no servidor ----
{
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const C='ca';const mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const sl=async id=>(await tratarCT(store,'GET','/api/ct/'+C+'/p/'+id,'',S,'',S,'',quem)).corpo;
const agora=Date.now();
r=await mst({itens:{
  time:{base:1000000,lastSync:agora,rate:1},
  eco:{moedas:{'Salus':{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:1},'Iwanaga':{cod:'IWA',ref:.01,taxa:0},'Quedas Brasis':{cod:'CRZ',ref:.1,taxa:10}},rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'Imperdoável'},{min:1,nome:'Terrível'},{min:21,nome:'Questionável'},{min:41,nome:'Regular'},{min:61,nome:'Confiável'},{min:81,nome:'Exemplar'},{min:100,nome:'Impecável'}],mult:[0,1.5,1,1,1,0.9,0.8]}},
  loja:{lojas:[{id:'l1',nome:'Armazém',cidade:'carcosa',rep:true,itens:[{id:'i1',n:'Corda',preco:10,p:1,v:1}]}]},
  hosp:{est:[{id:'h1',nome:'Pousada',cidade:'carcosa',preco:20,rep:true}],stay:[]},
  miss:[{id:'m1',tit:'Entrega',estado:'aberta',vis:'todos',origem:'*',repMin:30,pen:7,por:null}]}});assert.equal(r.status,200,'seed itens');
r=await mst({forcar:true,fatias:{dyuran:{base:0,v:{car:{c:{SLT:1000,RGL:50},vida:null,dev:null,pay:null,ext:[]},inv:null,loc:'carcosa',rep:70,viag:[]}},kaz:{base:0,v:{car:{c:{RGL:10},ext:[]},loc:'carcosa',rep:10,viag:[]}}}},'/p');assert.equal(r.status,200);
// jogador NÃO consegue gravar dinheiro/reputação/local
r=await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({base:1,v:{car:{c:{SLT:999999}},rep:100,loc:'ouva',viag:[],inv:{it:[1]}}}),S,CH,quem);
assert.equal(r.status,200);assert.equal(r.corpo.v.car.c.SLT,1000,'dinheiro do servidor vence');assert.equal(r.corpo.v.rep,70);assert.equal(r.corpo.v.loc,'carcosa');
let f=await sl('dyuran');assert.equal(f.v.car.c.SLT,1000);assert.deepEqual(f.v.inv,{it:[1]},'inventário o jogador grava');
// sem chave / chave de outro
r=await tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify({tipo:'comprar'}),S,'',quem);assert.equal(r.status,403,'sem chave não age');
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:1},'chaveerrada1234567890');assert.equal(r.status,401);
// comprar: preço × reputação (70 = Confiável, ×1), moeda local de Carcosa (Salus = SLT)
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:3});assert.equal(r.corpo.ok,true);assert.equal(r.corpo.pago,30);assert.equal(r.corpo.v.car.c.SLT,970);assert.equal(r.corpo.item.n,'Corda');assert.equal(r.corpo.v.car.ext[0].srv,1);
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:100});assert.equal(r.corpo.ok,false,'qtd inválida');
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:-5});assert.equal(r.corpo.ok,false);
r=await ac({tipo:'comprar',lid:'lX',iid:'i1',qtd:1});assert.equal(r.corpo.ok,false);
// saldo insuficiente
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:8});assert.equal(r.corpo.ok,true);r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:90});assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/Saldo/);
// local errado
await mst({forcar:true,fatias:{kaz:{base:1,v:{car:{c:{RGL:10},ext:[]},loc:'ouva',rep:10,viag:[]}}}},'/p');
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:1},CH2);assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/não está/);
// reputação 10 (Terrível ×1,5) em Carcosa; kaz volta pra lá
await mst({forcar:true,fatias:{kaz:{base:2,v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:10,viag:[]}}}},'/p');
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:2},CH2);assert.equal(r.corpo.pago,30,'Terrível paga ×1,5: 2×10×1,5');
await mst({forcar:true,fatias:{kaz:{base:3,v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:0,viag:[]}}}},'/p');
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:1},CH2);assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/recusado/,'Imperdoável é recusado');
// hospedar grava a estadia no item público hosp
r=await ac({tipo:'hospedar',eid:'h1',noites:2});assert.equal(r.corpo.ok,true);assert.equal(r.corpo.pago,40);
r=await tratarCT(store,'GET','/api/ct/'+C,'desde=0','','',S);assert.equal(r.corpo.itens.hosp.v.stay.length,1);assert.equal(r.corpo.itens.hosp.v.stay[0].pid,'dyuran');assert.ok(r.corpo.itens.hosp.v.stay[0].fim>r.corpo.itens.hosp.v.stay[0].ini);
r=await ac({tipo:'hospedar',eid:'h1',noites:99});assert.equal(r.corpo.ok,false);
// trocar: SLT→RGL com taxa; Iwanaga recusada; saldo
f=await sl('dyuran');const antesS=f.v.car.c.SLT,antesR=f.v.car.c.RGL;
r=await ac({tipo:'trocar',de:'SLT',para:'RGL',v:10});assert.equal(r.corpo.ok,true);assert.equal(r.corpo.recebeu,+(10*.8/1*(1-.02)).toFixed(2));assert.equal(r.corpo.v.car.c.SLT,antesS-10);
r=await ac({tipo:'trocar',de:'SLT',para:'IWA',v:1});assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/Iwanaga/);
r=await ac({tipo:'trocar',de:'SLT',para:'RGL',v:1e9});assert.equal(r.corpo.ok,false);
r=await ac({tipo:'trocar',de:'SLT',para:'RGL',v:-5});assert.equal(r.corpo.ok,false);
// transferir entre jogadores, com extrato nos dois lados
await mst({forcar:true,fatias:{kaz:{base:4,v:{car:{c:{SLT:5},ext:[]},loc:'carcosa',rep:50,viag:[]}}}},'/p');
r=await ac({tipo:'transferir',para:'kaz',cod:'SLT',v:15,t:'dívida'});assert.equal(r.corpo.ok,true);
let fk=await sl('kaz');assert.equal(fk.v.car.c.SLT,20);assert.match(fk.v.car.ext[0].t,/Recebeu de dyuran/);f=await sl('dyuran');assert.match(f.v.car.ext[0].t,/Enviou a kaz/);
r=await ac({tipo:'transferir',para:'dyuran',cod:'SLT',v:1});assert.equal(r.corpo.ok,false,'a si mesmo');
r=await ac({tipo:'transferir',para:'kaz',cod:'SLT',v:-1});assert.equal(r.corpo.ok,false);
r=await ac({tipo:'transferir',para:'kaz',cod:'SLT',v:1e9});assert.equal(r.corpo.ok,false);
r=await ac({tipo:'transferir',para:'nox',cod:'SLT',v:1});assert.equal(r.corpo.ok,false,'sem carteira');
// missão: aceitar exige reputação mínima; abandonar aplica penalidade da própria missão
r=await ac({tipo:'missao',op:'aceitar',mid:'m1'},CH2);assert.equal(r.corpo.ok,true);
r=await ac({tipo:'missao',op:'aceitar',mid:'m1'});assert.equal(r.corpo.ok,false,'já aceita');
r=await ac({tipo:'missao',op:'abandonar',mid:'m1'});assert.equal(r.corpo.ok,false,'não é dele');
const repKaz=(await sl('kaz')).v.rep;r=await ac({tipo:'missao',op:'abandonar',mid:'m1'},CH2);assert.equal(r.corpo.v.rep.Salus,repKaz-7);assert.equal(r.corpo.v.rep['New Regalo'],repKaz,'só o país da missão cai');
await mst({forcar:true,fatias:{kaz:{base:(await sl('kaz')).r,v:{...(await sl('kaz')).v,rep:5}}}},'/p');
r=await ac({tipo:'missao',op:'aceitar',mid:'m1'},CH2);assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/Reputação/);
// viagem: dono, saldo, uma por vez
const tv=(pid)=>({pid,id:1,from:'Carcosa',to:'Ouvá',days:2,km:100,start:1000000});
r=await ac({tipo:'viagem',tv:tv('kaz'),pagar:{}});assert.equal(r.corpo.ok,false,'viagem de outro');
r=await ac({tipo:'viagem',tv:tv('dyuran'),pagar:{SLT:1e9}});assert.equal(r.corpo.ok,false);
r=await ac({tipo:'viagem',tv:tv('dyuran'),pagar:{SLT:3}});assert.equal(r.corpo.ok,true);assert.equal(r.corpo.v.loc,'viagem');assert.equal(r.corpo.v.viag.length,1);
r=await ac({tipo:'viagem',tv:tv('dyuran'),pagar:{}});assert.equal(r.corpo.ok,false,'já em viagem');
r=await ac({tipo:'comprar',lid:'l1',iid:'i1',qtd:1});assert.equal(r.corpo.ok,false,'em viagem não compra (local viagem)');
// quitar dívidas
{const fd=await sl('dyuran');await mst({forcar:true,fatias:{dyuran:{base:fd.r,v:{...fd.v,car:{...fd.v.car,dev:{SLT:30}}}}}},'/p');}
r=await ac({tipo:'quitar'});assert.equal(r.corpo.ok,true);assert.equal((await sl('dyuran')).v.car.dev,null);
// rolar: dados do servidor
r=await ac({tipo:'rolar',n:5,lados:100});assert.equal(r.corpo.rolou.length,5);assert.ok(r.corpo.rolou.every(x=>x>=1&&x<=100));
r=await tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify({tipo:'rolar',n:3,lados:6}),S,'',quem);assert.equal(r.status,200,'Mestre também rola');
r=await ac({tipo:'inexistente'});assert.equal(r.status,400);
// sem economia/relógio no servidor: recusa em vez de adivinhar
r=await tratarCT(store,'PUT','/api/ct/cb/p','',S,JSON.stringify({fatias:{dyuran:{base:0,v:{car:{c:{SLT:50},ext:[]},loc:'carcosa',rep:50,viag:[]}}}}),S,'',quem);
r=await tratarCT(store,'POST','/api/ct/cb/acao','','',JSON.stringify({tipo:'comprar',lid:'l1',iid:'i1',qtd:1}),S,CH,quem);assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/economia/);
console.log('fase B: todos os testes OK');
}
// ---- Fase C (1.2.86) + semanal e reputação por país (1.2.87): o mundo anda no servidor ----
{
const { tickMundo, _ultimo, cal, diaDe, folhaDe, semIdx, wkv } = await import('../src/mundo.mjs');
const C='cc',D=24*3600e3,agora=Date.now(),r2=v=>Math.round(v*100)/100;
const mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;
const w0=999*D+8*3600e3,wk0=semIdx(w0);
assert.equal(wkv(2000),r2(2000*7/30));
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:500,ali:300,tra:100}},funcoes:[{id:'f1',nome:'Guarda',pais:'Salus',sal:2000}],rcfg:{ini:50,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:agora,rate:1},eco,hosp:{est:[],stay:[]},miss:[{id:'a',estado:'aceita',por:'dyuran',pais:'Salus',prazo:w0-1,pen:8,tit:'A'},{id:'b',estado:'aberta',prazo:w0-5,tit:'B'},{id:'c',estado:'aberta',prazo:w0+10*D,tit:'C'}]}});
await mst({forcar:true,fatias:{
 dyuran:{v:{car:{c:{SLT:2000},vida:{pais:'Salus',alu:1,ali:1,tra:1,uw:wk0-1},dev:null,pay:{fid:'f1',uw:wk0-1},ext:[]},loc:'viagem',rep:60,viag:[{pid:'dyuran',toId:'ouva',start:w0-3*D,days:1,id:7}]}},
 kaz:{v:{car:{c:{SLT:50},vida:{pais:'Salus',alu:1,ali:1,tra:0,uw:wk0-1},dev:null,pay:null,ext:[]},loc:'carcosa',rep:null,viag:[]}},
 nox:{v:{car:{c:{SLT:7},vida:{pais:'Salus',alu:1,ali:0,tra:0,ult:123},dev:null,pay:{fid:'f1',ult:123},ext:[]},loc:'carcosa',rep:null,viag:[]}}}},'/p');
let n=await tickMundo(store,C,agora,true);assert.ok(n>0);
let d=sl('dyuran');assert.equal(d.car.c.SLT,r2(2000+wkv(2000)-wkv(500)-wkv(300)-wkv(100)),'salário e despesas da semana');assert.equal(d.car.pay.uw,wk0);assert.equal(d.car.vida.uw,wk0);
assert.equal(d.loc,'ouva','chegada aplicada');assert.equal(d.viag[0].loc,1);
assert.equal(d.rep.Salus,52,'missão vencida: 60-8 só em Salus');assert.equal(d.rep['New Regalo'],60,'outros países intactos (valor antigo vira todos)');
let k=sl('kaz');assert.equal(k.car.c.SLT,50,'sem saldo para o aluguel: nada debitado');assert.ok(k.car.dev.SLT>0);assert.ok(k.car.ext.some(e=>/Em atraso: Aluguel/.test(e.t)));
let nx=sl('nox');assert.equal(nx.car.pay.uw,wk0,'dados antigos (ult mensal) viram semana atual sem pagar de uma vez');assert.equal(nx.car.c.SLT,7);
const ms=M.get('ct:'+C+':i:miss').v;assert.equal(ms.find(m=>m.id==='a').estado,'vencida');assert.equal(ms.find(m=>m.id==='b').estado,'expirada');assert.equal(ms.find(m=>m.id==='c').estado,'aberta');
// idempotente
const antes=JSON.stringify([sl('dyuran'),sl('kaz'),M.get('ct:'+C+':i:miss').v]);n=await tickMundo(store,C,agora,true);assert.equal(n,0,'segunda vez não muda nada');assert.equal(JSON.stringify([sl('dyuran'),sl('kaz'),M.get('ct:'+C+':i:miss').v]),antes);
// 3 semanas depois: 3 pagamentos
await mst({base:M.get('ct:'+C+':meta').rev,itens:{time:{base:w0,lastSync:agora,rate:1}}});
const s1=sl('dyuran').car.c.SLT;n=await tickMundo(store,C,agora+21*D,true);
assert.equal(sl('dyuran').car.pay.uw,wk0+3);assert.equal(sl('dyuran').car.c.SLT,r2(s1+3*(wkv(2000)-wkv(500)-wkv(300)-wkv(100))),'3 semanas');
// pausado: relógio parado não paga
await mst({base:M.get('ct:'+C+':meta').rev,itens:{time:{base:w0,lastSync:agora,rate:0}}});const s2=sl('dyuran').car.c.SLT;n=await tickMundo(store,C,agora+90*D,true);assert.equal(sl('dyuran').car.c.SLT,s2,'pausado não paga');
// hospedado não paga aluguel
{const f={car:{c:{SLT:5000},vida:{pais:'Salus',alu:1,ali:1,tra:1,uw:wk0-1},pay:null,dev:null,ext:[]}};const ch=folhaDe('x',f,eco,{stay:[{pid:'x',ini:0,fim:w0+999*D}]},w0);assert.ok(ch);assert.equal(f.car.c.SLT,r2(5000-wkv(300)-wkv(100)),'sem aluguel hospedado');}
// via leitura da campanha (preguiçoso)
await mst({base:M.get('ct:'+C+':meta').rev,itens:{time:{base:w0+21*D,lastSync:Date.now(),rate:1}}});
await mst({forcar:true,fatias:{kaz:{v:{...sl('kaz'),car:{...sl('kaz').car,c:{SLT:1000},dev:null,pay:{fid:'f1',uw:semIdx(w0+21*D)-1}}}}}},'/p');_ultimo.clear();
const sk=sl('kaz').car.c.SLT;r=await tratarCT(store,'GET','/api/ct/'+C,'desde=0',S,'',S);assert.equal(r.status,200);assert.equal(sl('kaz').car.c.SLT,r2(sk+wkv(2000)-3*(wkv(500)+wkv(300))),'GET dispara o mundo');
console.log('fase C: todos os testes OK');
}
// ---- Ações do dia (1.2.88) ----
{
const { acoesAtual } = await import('../src/acoes.mjs');const D=24*3600e3;
assert.deepEqual(acoesAtual({},5*D),{n:3,dia:6},'começa com 3');
assert.deepEqual(acoesAtual({acoes:{n:0,dia:7}},6*D),{n:0,dia:7},'mesmo dia: não renova');
assert.deepEqual(acoesAtual({acoes:{n:0,dia:7}},7*D),{n:3,dia:8},'renova 3 no dia seguinte');
assert.deepEqual(acoesAtual({acoes:{n:2,dia:7}},9*D),{n:6,dia:10},'acumula até 6');
assert.deepEqual(acoesAtual({acoes:{n:6,dia:7}},20*D),{n:6,dia:21},'teto 6');
const C='cd',mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});
const w0=100*D+8*3600e3;
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco:{moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},rcfg:{ini:50,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}}}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:null,viag:[]}}}},'/p');
const tv=(id)=>({pid:'dyuran',id,from:'A',to:'B',days:.001,km:1,start:w0,toId:'ouva'});
let r1=await ac({tipo:'viagem',tv:tv(1),pagar:{}},CH);assert.equal(r1.corpo.ok,true);assert.equal(r1.corpo.v.acoes.n,2,'viagem custa 1 Ação');
// termina a viagem (chegada) e viaja de novo até acabar as ações
for(let i=2;i<=4;i++){const f=M.get('ct:cd:s:dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f.v,loc:'carcosa',viag:[]}}}},'/p');const r=await ac({tipo:'viagem',tv:tv(i),pagar:{}},CH);if(i<=3)assert.equal(r.corpo.ok,true,'viagem '+i);else{assert.equal(r.corpo.ok,false);assert.match(r.corpo.erro,/Sem Ações/)}}
// jogador não consegue alterar as próprias Ações
r=await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({base:M.get('ct:cd:s:dyuran').r,v:{inv:null,acoes:{n:6,dia:1}}}),S,CH,quem);assert.equal(r.status,200);assert.equal(M.get('ct:cd:s:dyuran').v.acoes.n,0,'servidor guarda as Ações');
console.log('ações do dia: todos os testes OK');
}
// ---- Trabalhar, explorar e entregar etapa (1.2.89) ----
{
const C='ce',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=500*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[{id:'f1',nome:'Guarda',pais:'Salus',sal:3000},{id:'f2',nome:'Soldado',pais:'Quedas Brasis',sal:2000}],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,miss:[
 {id:'m1',tit:'Três pacotes',estado:'aceita',por:'dyuran',pais:'Salus',cod:'SLT',val:100,etapas:3,prog:0,auto:false},
 {id:'m2',tit:'Recado',estado:'aceita',por:'dyuran',pais:'Salus',cod:'SLT',val:40,etapas:1,prog:0,auto:true},
 {id:'m3',tit:'De outro',estado:'aceita',por:'kaz',pais:'Salus',cod:'SLT',val:40,etapas:1}]}});
const cheio=(extra)=>({v:{car:{c:{SLT:0},ext:[],pay:{fid:'f1',uw:0}},loc:'carcosa',rep:null,viag:[],acoes:{n:6,dia:501},...extra}});
await mst({forcar:true,fatias:{dyuran:cheio()}},'/p');
const dv=(600+300+300)/30;
// bico: pagamento dentro da faixa × DV; custa 1 Ação
let r1=await ac({tipo:'trabalhar',modo:'bico',bico:'carga'});assert.equal(r1.corpo.ok,true);assert.ok(r1.corpo.ganho>=dv*.25*.6-.01&&r1.corpo.ganho<=dv*.40*1.2+.01,'bico na faixa (1.2.127: 60% do mínimo a 120% do máximo, pelo teste) '+r1.corpo.ganho);assert.equal(r1.corpo.v.acoes.n,5);
r1=await ac({tipo:'trabalhar',modo:'bico',bico:'inexistente'});assert.equal(r1.corpo.ok,false);
// 1.2.104: bico de curso superior exige função de curso superior
const sv104=JSON.parse(JSON.stringify(sl('dyuran')));
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,acoes:{n:6,dia:501}}}}},'/p');}
r1=await ac({tipo:'trabalhar',modo:'bico',bico:'aula'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/curso superior/);
await mst({forcar:true,itens:{eco:{...eco,funcoes:[...eco.funcoes,{id:'f9',nome:'Professor',pais:'Salus',sal:3600,sup:1}],trab:{bicos:[{id:'aula',nome:'Aulas',min:.7,max:1,sup:1},{id:'carga',nome:'Carga',min:.25,max:.4}],extra:{pct:.5}}}}});
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,car:{...f.car,pay:{fid:'f9',uw:0}},acoes:{n:6,dia:501}}}}},'/p');}
r1=await ac({tipo:'trabalhar',modo:'bico',bico:'aula'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.ok(r1.corpo.ganho>=dv*.7*.6-.01&&r1.corpo.ganho<=dv*1.2+.01,'bico superior '+r1.corpo.ganho);
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,car:{...f.car,pay:{fid:'f1',uw:0}},acoes:{n:6,dia:501}}}}},'/p');}
await mst({forcar:true,itens:{eco}});
{await mst({forcar:true,fatias:{dyuran:{v:sv104}}},'/p');}

// hora extra: metade do dia de salário, só no país da função e só com função
r1=await ac({tipo:'trabalhar',modo:'extra'});assert.equal(r1.corpo.ok,true);assert.equal(r1.corpo.ganho,1500/30*1,'3000/30×0,5=50');
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,car:{...f.car,pay:{fid:'f2',uw:0}}}}}},'/p');}
r1=await ac({tipo:'trabalhar',modo:'extra'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/país da função/);
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,car:{...f.car,pay:null}}}}},'/p');}
r1=await ac({tipo:'trabalhar',modo:'extra'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/função/);
// Ação não é gasta quando a recusa vem antes (extra sem função): continua 4 (foram 2 gastas)
assert.equal(sl('dyuran').acoes.n,4,'recusas não gastam Ação');
// explorar: sempre registra no diário; resultados possíveis
const vistos=new Set();for(let i=0;i<4;i++){const r=await ac({tipo:'explorar'});assert.equal(r.corpo.ok,true);vistos.add(r.corpo.tipo);}
assert.equal(sl('dyuran').acoes.n,0);assert.equal(sl('dyuran').acoes.diario.length,4,'diário guarda as explorações');
r1=await ac({tipo:'explorar'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/Sem Ações/);r1=await ac({tipo:'trabalhar',modo:'bico',bico:'carga'});assert.equal(r1.corpo.ok,false);
// distribuição da roleta (muitas rodadas, sem custo de Ação)
{let cont={};for(let i=0;i<400;i++){const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,acoes:{n:6,dia:501,diario:[]}}}}},'/p');const r=await ac({tipo:'explorar'});cont[r.corpo.tipo]=(cont[r.corpo.tipo]||0)+1;}
 for(const t of ['nada','item','moeda','noticia','encontro','pista'])assert.ok(cont[t]>0,'roleta sorteia '+t+' '+JSON.stringify(cont));assert.ok(cont.item>cont.pista,'peso: item 25 > pista 10 '+JSON.stringify(cont));}
// entregar etapas: sem automático -> entregue; automático -> paga e dá reputação
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,acoes:{n:6,dia:501}}}}},'/p');}
let e1=await ac({tipo:'entregar',mid:'m1'});assert.equal(e1.corpo.ok,true);assert.equal(e1.corpo.prog,1);assert.equal(e1.corpo.estado,'aceita');
e1=await ac({tipo:'entregar',mid:'m1'});e1=await ac({tipo:'entregar',mid:'m1'});assert.equal(e1.corpo.estado,'entregue','3 etapas: aguarda o Mestre');
e1=await ac({tipo:'entregar',mid:'m1'});assert.equal(e1.corpo.ok,false,'já entregue');
const saldo0=sl('dyuran').car.c.SLT;e1=await ac({tipo:'entregar',mid:'m2'});assert.equal(e1.corpo.estado,'concluida');assert.equal(sl('dyuran').car.c.SLT,saldo0+40,'automática paga');assert.equal(sl('dyuran').rep.Salus,52,'reputação +2 no país da missão');
e1=await ac({tipo:'entregar',mid:'m3'});assert.equal(e1.corpo.ok,false,'missão de outro');
console.log('trabalho, exploração e etapas: todos os testes OK');
}

// ---- Desafios: duelo e Pesadelo (1.2.90) ----
{
const { tickMundo } = await import('../src/mundo.mjs');
const C='cf',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',ch===S?S:'',JSON.stringify(b),S,ch===S?'':ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const gd=(ch)=>tratarCT(store,'GET','/api/ct/'+C+'/d','',ch===S?S:'',null,S,ch===S?'':ch,quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=700*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
const des={rouboRep:-5,fichas:{kaz:{finRep:-15}},pes:[{id:'bamba',nome:'Bamba',cidades:['carcosa'],chance:1,premio:{v:100,rep:3,itens:[{n:'Espora',p:.1,v:.1,q:1}]},punicao:{pct:10,rep:4}}]};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,des}});
const inv=(its)=>({bag:true,items:its,next:10});
await mst({forcar:true,fatias:{
 dyuran:{v:{car:{c:{SLT:500},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([{id:1,n:'Faca',p:1,v:1,q:1,loc:'c'},{id:2,n:'Mapa',p:.1,v:.1,q:2,loc:'g'}])}},
 kaz:{v:{car:{c:{SLT:300,RGL:40},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([{id:1,n:'Espada',p:2,v:2,q:1,loc:'c'},{id:2,n:'Poção',p:.1,v:.1,q:3,loc:'c'},{id:3,n:'Baú',p:5,v:5,q:1,loc:'g'}])}}}},'/p');
// quem está aqui
let r1=await gd(CH);assert.equal(r1.status,200);assert.deepEqual(r1.corpo.aqui,['kaz']);assert.equal(r1.corpo.loc,'carcosa');
r1=await gd('chaveerrada1234567890');assert.equal(r1.status,401);
// recusas
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:9999}}});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/não tem/);
r1=await ac({tipo:'duelo_desafiar',alvo:'dyuran'});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:50},rep:99}});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:50}},itens:[{id:77,q:1}]});assert.equal(r1.corpo.ok,false);
r1=await acM({tipo:'duelo_desafiar',alvo:'kaz'});assert.equal(r1.corpo.ok,false,'Mestre não desafia');
// outra cidade
{const f=sl('kaz');await mst({forcar:true,fatias:{kaz:{v:{...f,loc:'begston'}}}},'/p');}
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/mesma cidade/);
{const f=sl('kaz');await mst({forcar:true,fatias:{kaz:{v:{...f,loc:'carcosa'}}}},'/p');}
// desafio com aposta: 100 SLT, 5 de reputação, a Faca
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:100},rep:5},itens:[{id:1,q:1}]});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));const did=r1.corpo.duelo;
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'});assert.equal(r1.corpo.ok,true,'[1.2.117] vários desafios abertos');await ac({tipo:'duelo_cancelar',id:r1.corpo.duelo});
r1=await ac({tipo:'duelo_responder',id:did,aceitar:true},CH);assert.equal(r1.corpo.ok,false,'quem desafiou não responde');
r1=await ac({tipo:'duelo_responder',id:did,aceitar:true,itens:[{id:1,q:1}]},CH2);assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
r1=await ac({tipo:'duelo_resultado',id:did,venc:'de'},CH);assert.equal(r1.corpo.ok,false,'jogador não registra resultado');
r1=await acM({tipo:'duelo_sala',id:did});assert.equal(r1.corpo.ok,true);
r1=await acM({tipo:'duelo_resultado',id:did,venc:'x'});assert.equal(r1.corpo.ok,false);
// dyuran vence e nocauteia: kaz paga 100 SLT, 5 de reputação e a Espada? não: só a Faca apostada por kaz? (kaz apostou o item #1 = Espada)
r1=await acM({tipo:'duelo_resultado',id:did,venc:'de',noc:true});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.equal(sl('dyuran').car.c.SLT,600);assert.equal(sl('kaz').car.c.SLT,200);
assert.equal(sl('dyuran').rep.Salus,55);assert.equal(sl('kaz').rep.Salus,45);assert.equal(sl('dyuran').rep['New Regalo'],50,'só no país da cidade');
assert.ok(sl('dyuran').inv.items.some(i=>i.n==='Espada'&&i.loc==='g'),'item apostado por kaz foi para o vencedor');assert.ok(!sl('kaz').inv.items.some(i=>i.n==='Espada'));assert.ok(sl('dyuran').inv.items.some(i=>i.n==='Faca'),'Faca (aposta do vencedor) fica com ele');
assert.ok(sl('dyuran').acoes.diario[0].txt.includes('venceu'));
// saída: só o vencedor (ou o Mestre); roubar leva TUDO que está na mochila e todo o dinheiro
r1=await ac({tipo:'duelo_saida',id:did,saida:'roubar'},CH2);assert.equal(r1.corpo.ok,false,'o perdedor não escolhe');
r1=await ac({tipo:'duelo_saida',id:did,saida:'xx'},CH);assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'duelo_saida',id:did,saida:'roubar'},CH);assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.equal(sl('dyuran').car.c.SLT,800);assert.equal(sl('dyuran').car.c.RGL,40);assert.equal(sl('kaz').car.c.SLT,0);assert.equal(sl('kaz').car.c.RGL,0);
assert.ok(sl('dyuran').inv.items.some(i=>i.n==='Poção'&&i.q===3));assert.ok(sl('kaz').inv.items.some(i=>i.n==='Baú'),'guardado fica');assert.ok(!sl('kaz').inv.items.some(i=>i.loc==='c'),'mochila esvaziada');
assert.equal(sl('dyuran').rep.Salus,50,'roubo custou 5 (rouboRep) -> 55-5');
r1=await ac({tipo:'duelo_saida',id:did,saida:'poupar'},CH);assert.equal(r1.corpo.ok,false,'já resolvido');
// segundo duelo: recusado, depois finalizar
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);const did2=r1.corpo.duelo;r1=await ac({tipo:'duelo_responder',id:did2,aceitar:false},CH2);assert.equal(r1.corpo.ok,true);assert.equal(JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).duelos[0].estado,'recusado');
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);const did3=r1.corpo.duelo;await ac({tipo:'duelo_responder',id:did3,aceitar:true},CH2);r1=await acM({tipo:'duelo_resultado',id:did3,venc:'a'});assert.equal(r1.corpo.ok,true,'sem apostas: só registro');
assert.equal(JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).duelos.find(d=>d.id===did3).estado,'fim','sem nocaute termina');
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);const did4=r1.corpo.duelo;await ac({tipo:'duelo_responder',id:did4,aceitar:true},CH2);
r1=await acM({tipo:'duelo_resultado',id:did4,venc:'de',noc:true});assert.equal(r1.corpo.ok,true);
r1=await acM({tipo:'duelo_saida',id:did4,saida:'finalizar'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.ok(sl('kaz').morto&&sl('kaz').morto.por==='dyuran');assert.equal(sl('dyuran').rep.Salus,35,'finRep da ficha do kaz = -15: 50-15');
r1=await ac({tipo:'explorar'},CH2);assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/morreu/);
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);assert.equal(r1.corpo.ok,false,'morto não duela');
// empate não muda nada; cancelar; viagem cancela desafio pendente
{const f=sl('kaz');await mst({forcar:true,fatias:{kaz:{v:{...f,morto:null}}}},'/p');}
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:1}}},CH);assert.equal(r1.corpo.ok,true);const didx=r1.corpo.duelo;r1=await ac({tipo:'duelo_responder',id:didx,aceitar:true},CH2);assert.equal(r1.corpo.ok,false,'kaz sem dinheiro não aceita aposta');await ac({tipo:'duelo_cancelar',id:didx},CH);
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:0}}},CH);const did5=r1.corpo.duelo;assert.ok(did5);
r1=await ac({tipo:'duelo_cancelar',id:did5},CH2);assert.equal(r1.corpo.ok,false,'o desafiado só responde');
r1=await ac({tipo:'duelo_cancelar',id:did5},CH);assert.equal(r1.corpo.ok,true);
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);const did6=r1.corpo.duelo;await ac({tipo:'duelo_responder',id:did6,aceitar:true},CH2);r1=await acM({tipo:'duelo_resultado',id:did6,venc:'empate'});assert.equal(r1.corpo.ok,true);
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);const did7=r1.corpo.duelo;
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,acoes:{n:6,dia:701}}}}},'/p');}
r1=await ac({tipo:'viagem',tv:{pid:'dyuran',id:1,from:'carcosa',to:'ouva',days:1,km:1,start:w0,toId:'ouva'},pagar:{}},CH);assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.equal(JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).duelos.find(d=>d.id===did7).estado,'cancelado','viajar cancela o desafio pendente');
// listagem: jogador vê só o dele; Mestre vê tudo
r1=await gd(CH2);assert.ok(r1.corpo.duelos.every(d=>d.de==='kaz'||d.a==='kaz'));r1=await gd(S);assert.ok(r1.corpo.duelos.length>=6);
// expiração de pedido pendente
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,loc:'carcosa'}}}},'/p');}
r1=await ac({tipo:'duelo_desafiar',alvo:'kaz'},CH);const did8=r1.corpo.duelo;
await mst({forcar:true,itens:{time:{base:w0+5*D,lastSync:Date.now(),rate:1},eco,des}},'');
await tickMundo(store,C,Date.now(),true);assert.equal(JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).duelos.find(d=>d.id===did8).estado,'expirado');
// ---- Pesadelos ----
let st=JSON.parse(JSON.stringify(M.get('ct:'+C+':d')));assert.ok(st.ativos.some(a=>a.ficha==='bamba'&&a.cid==='carcosa'),'Bamba surgiu (chance 1) numa cidade nativa');
const at=st.ativos[0];{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,loc:'carcosa',viag:[]}}}},'/p');}
r1=await gd(CH);assert.ok(r1.corpo.ativos.some(a=>a.id===at.id),'jogador na cidade vê o avistado');
r1=await ac({tipo:'pes_pedir',ficha:'bamba',ativo:at.id},CH);assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));const pid=r1.corpo.pes;
r1=await ac({tipo:'pes_resultado',id:pid,res:'vitoria'},CH);assert.equal(r1.corpo.ok,false,'jogador não registra');
r1=await acM({tipo:'pes_resultado',id:pid,res:'vitoria'});assert.equal(r1.corpo.ok,false,'precisa de sala');
r1=await acM({tipo:'pes_sala',id:pid});assert.equal(r1.corpo.ok,true);
const s0=sl('dyuran').car.c.SLT,rp0=sl('dyuran').rep.Salus;
r1=await acM({tipo:'pes_resultado',id:pid,res:'vitoria'});assert.equal(r1.corpo.ok,true);
assert.equal(sl('dyuran').car.c.SLT,s0+100);assert.equal(sl('dyuran').rep.Salus,rp0+3);assert.ok(sl('dyuran').inv.items.some(i=>i.n==='Espora'));
assert.ok(!JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).ativos.some(a=>a.id===at.id),'vitória remove o avistado');
// derrota: perde 10% do dinheiro e 4 de reputação; Mestre lança direto
r1=await acM({tipo:'pes_lancar',ficha:'bamba',cid:'carcosa',jog:['dyuran','kaz']});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));const pid2=r1.corpo.pes;
const s1=sl('dyuran').car.c.SLT,rp1=sl('dyuran').rep.Salus;
r1=await acM({tipo:'pes_resultado',id:pid2,res:'derrota'});assert.equal(r1.corpo.ok,true);
assert.equal(sl('dyuran').car.c.SLT,Math.round(s1*90)/100);assert.equal(sl('dyuran').rep.Salus,rp1-4);
// fuga não muda nada; caçada pedida sem avistado precisa ser aprovada; quem não está na cidade não entra
r1=await ac({tipo:'pes_pedir',ficha:'bamba'},CH);assert.equal(r1.corpo.ok,false,'[1.2.117] uma caçada por dia do mundo');assert.match(r1.corpo.erro,/hoje/);
r1=await ac({tipo:'pes_pedir',ficha:'bamba'},CH2);assert.equal(r1.corpo.ok,true,'kaz também pode pedir (caçada própria)');const pid3=r1.corpo.pes;
r1=await ac({tipo:'pes_pedir',ficha:'inexistente'},CH);assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'pes_cancelar',id:pid3},CH2);assert.equal(r1.corpo.ok,true);
// ---- NPCs (1.2.90b) ----
{
await mst({forcar:true,itens:{time:{base:w0+5*D,lastSync:Date.now(),rate:1},eco,des:{...des,fichas:{kaz:{finRep:-15},giroud:{finRep:7}},npcs:{giroud:{cid:'carcosa',premio:{v:50,rep:2,itens:[{n:'Medalha',p:.1,v:.1,q:1}]},punicao:{pct:20,rep:3},saque:{v:30,itens:[{n:'Adaga',p:1,v:1,q:1}]}},melisa:{cid:'ouva'}}}}},'');
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{...f,loc:'carcosa',viag:[],car:{...f.car,c:{SLT:1000}},rep:{Salus:50}}}}},'/p');}
r1=await gd(CH);assert.deepEqual(r1.corpo.aquiNpc,['giroud'],'só NPC da mesma cidade');
r1=await ac({tipo:'duelo_desafiar',alvo:'melisa'},CH);assert.equal(r1.corpo.ok,false,'NPC em outra cidade');
r1=await ac({tipo:'duelo_desafiar',alvo:'giroud'},CH);assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));const n1=r1.corpo.duelo;
r1=await ac({tipo:'duelo_responder',id:n1,aceitar:true},CH);assert.equal(r1.corpo.ok,false,'jogador não responde pelo NPC');
r1=await acM({tipo:'duelo_responder',id:n1,aceitar:true});assert.equal(r1.corpo.ok,true);
r1=await acM({tipo:'duelo_resultado',id:n1,venc:'a',noc:true});assert.equal(r1.corpo.ok,true,'NPC (lado a) venceu');
assert.equal(sl('dyuran').car.c.SLT,800,'punição 20%');assert.equal(sl('dyuran').rep.Salus,47);
r1=await ac({tipo:'duelo_saida',id:n1,saida:'poupar'},CH);assert.equal(r1.corpo.ok,false,'NPC venceu: só o Mestre decide');
r1=await acM({tipo:'duelo_saida',id:n1,saida:'poupar'});assert.equal(r1.corpo.ok,true);
// jogador vence, saqueia
r1=await ac({tipo:'duelo_desafiar',alvo:'giroud'},CH);const n2=r1.corpo.duelo;await acM({tipo:'duelo_responder',id:n2,aceitar:true});
r1=await acM({tipo:'duelo_resultado',id:n2,venc:'de',noc:true});assert.equal(r1.corpo.ok,true);
assert.equal(sl('dyuran').car.c.SLT,850,'prêmio 50');assert.equal(sl('dyuran').rep.Salus,49);assert.ok(sl('dyuran').inv.items.some(i=>i.n==='Medalha'));
r1=await ac({tipo:'duelo_saida',id:n2,saida:'roubar'},CH);assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(sl('dyuran').car.c.SLT,880);assert.ok(sl('dyuran').inv.items.some(i=>i.n==='Adaga'));assert.equal(sl('dyuran').rep.Salus,44,'roubo -5');
// finalizar NPC
r1=await ac({tipo:'duelo_desafiar',alvo:'giroud'},CH);const n3=r1.corpo.duelo;await acM({tipo:'duelo_responder',id:n3,aceitar:true});await acM({tipo:'duelo_resultado',id:n3,venc:'de',noc:true});
r1=await ac({tipo:'duelo_saida',id:n3,saida:'finalizar'},CH);assert.equal(r1.corpo.ok,true);assert.equal(sl('dyuran').rep.Salus,53,'44 +2 (prêmio) +7 (finRep da ficha do NPC)');
r1=await gd(CH);assert.deepEqual(r1.corpo.aquiNpc,[],'NPC morto some');
r1=await ac({tipo:'duelo_desafiar',alvo:'giroud'},CH);assert.equal(r1.corpo.ok,false);
// Mestre lança outro NPC contra jogador (precisa de NPC vivo na cidade)
await mst({forcar:true,itens:{time:{base:w0+5*D,lastSync:Date.now(),rate:1},eco,des:{...des,npcs:{giroud:{cid:'carcosa'},haoua:{cid:'carcosa',punicao:{pct:50}}}}}},'');
r1=await acM({tipo:'duelo_npc',npc:'haoua',alvo:'dyuran'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));const n4=r1.corpo.duelo;
r1=await ac({tipo:'duelo_responder',id:n4,aceitar:true},CH);assert.equal(r1.corpo.ok,true);r1=await acM({tipo:'duelo_resultado',id:n4,venc:'de',noc:true});assert.equal(r1.corpo.ok,true);
const sx=sl('dyuran').car.c.SLT;r1=await acM({tipo:'duelo_saida',id:n4,saida:'finalizar'});assert.equal(r1.corpo.ok,true);assert.ok(sl('dyuran').morto,'NPC finalizou o jogador');
}
console.log('desafios (duelo e Pesadelo): todos os testes OK');
}

// ---- Fardo, Confiança e Equipamento (1.2.92) ----
{
const C='cg',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=800*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:19000},ext:[]},loc:'carcosa',rep:50,viag:[]}},kaz:{v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:50,viag:[]}}}},'/p');
M.set('p:dyuran',{rev:3,t:1,por:'j',dados:{fard:['Fardo X','Fardo Y'],pts:5}});M.set('p:kaz',{rev:2,t:1,por:'j',dados:{fard:[],pts:0}});
// confiança: privada e limitada
let r1=await ac({tipo:'confianca',sobre:'kaz',v:150});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'fardo_entregar',para:'kaz',n:'Fardo X'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/confia/,'padrão 50 < 70');
r1=await ac({tipo:'confianca',sobre:'kaz',v:70});assert.equal(r1.corpo.ok,true);assert.equal(sl('dyuran').conf.kaz,70);
r1=await tratarCT(store,'GET','/api/ct/'+C+'/p/dyuran','','','',S,CH2,quem);assert.equal(r1.status,403,'kaz não vê a confiança do dyuran');
r1=await acM({tipo:'confianca',de:'kaz',sobre:'dyuran',v:10});assert.equal(r1.corpo.ok,true);assert.equal(sl('kaz').conf.dyuran,10,'Mestre define');
// entrega: troca de dono
r1=await ac({tipo:'fardo_entregar',para:'kaz',n:'Fardo Inexistente'});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'fardo_entregar',para:'dyuran',n:'Fardo X'});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'fardo_entregar',para:'kaz',n:'Fardo X'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.deepEqual(M.get('p:dyuran').dados.fard,['Fardo Y']);assert.deepEqual(M.get('p:kaz').dados.fdx,['Fardo X']);assert.equal(M.get('p:dyuran').rev,4);assert.equal(M.get('p:dyuran').dados.pts,5,'resto da ficha intacto');
r1=await ac({tipo:'fardo_entregar',para:'kaz',n:'Fardo X'});assert.equal(r1.corpo.ok,false,'já não é dele');
r1=await acM({tipo:'fardo_entregar',para:'kaz',n:'Fardo Y'});assert.equal(r1.corpo.ok,false,'só o jogador entrega');
// outra cidade
{const f=sl('kaz');await mst({forcar:true,fatias:{kaz:{v:{...f,loc:'begston'}}}},'/p');}
r1=await ac({tipo:'fardo_entregar',para:'kaz',n:'Fardo Y'});assert.equal(r1.corpo.ok,false);assert.match(r1.corpo.erro,/mesma cidade/);
// roupas
r1=await ac({tipo:'roupa_comprar',tier:'xx',slot:'tronco',nome:'A'});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'roupa_comprar',tier:'fina',slot:'tronco',nome:''});assert.equal(r1.corpo.ok,false);
const dv=(600+300+300)/30,s0=sl('dyuran').car.c.SLT;
r1=await ac({tipo:'roupa_comprar',tier:'fina',slot:'tronco',nome:'Casaco de lã azul',desc:'longo, gola alta'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(r1.corpo.pago,dv*40);assert.equal(sl('dyuran').car.c.SLT,s0-dv*40);const rid=r1.corpo.rid;
r1=await ac({tipo:'roupa_comprar',tier:'luxo',slot:'cabeca',nome:'Chapéu de seda'});const rid2=r1.corpo.rid;
r1=await ac({tipo:'roupa_comprar',tier:'luxo',slot:'pes',nome:'Botas'});const rid3=r1.corpo.rid;
r1=await ac({tipo:'roupa_comprar',tier:'luxo',slot:'maos',nome:'Luvas'});assert.equal(r1.corpo.ok,false,'sem saldo para a quarta peça cara: '+JSON.stringify(r1.corpo));
r1=await ac({tipo:'roupa_vestir',rid:'nada'});assert.equal(r1.corpo.ok,false);
await ac({tipo:'roupa_vestir',rid});assert.equal(sl('dyuran').eqp.traje,rid,'1.2.126: um traje');
// bônus vale na compra: reputação 50 + 5; teste com missão repMin 55 aceita só vestido
await mst({forcar:true,itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,miss:[{id:'mx',tit:'Gala',estado:'aberta',origem:'*',vis:'todos',pais:'Salus',repMin:55,cod:'SLT',val:10,etapas:1}]}});
r1=await ac({tipo:'roupa_tirar'});assert.equal(r1.corpo.ok,true);r1=await ac({tipo:'missao',mid:'mx',op:'aceitar'});assert.equal(r1.corpo.ok,false,'rep 50 < 55');
await ac({tipo:'roupa_vestir',rid});r1=await ac({tipo:'missao',mid:'mx',op:'aceitar'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo)+' roupa fina +5 → 55');
assert.equal(sl('dyuran').rep.Salus===undefined?50:sl('dyuran').rep.Salus,50,'número guardado não muda');
// teto do bônus
await mst({forcar:true,itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,eqp:{cap:6}}});
await ac({tipo:'roupa_vestir',rid:rid2});await ac({tipo:'roupa_vestir',rid:rid3});assert.equal(sl('dyuran').eqp.traje,rid3,'vestir troca o traje');
const { bonusRoupa } = await import('../src/acoes.mjs');assert.equal(bonusRoupa(sl('dyuran'),{cap:6,tiers:[{id:'fina',bonus:5},{id:'luxo',bonus:9}]}),6,'teto');assert.equal(bonusRoupa(sl('dyuran'),{cap:99,tiers:[{id:'fina',bonus:5},{id:'luxo',bonus:9}]}),9,'1.2.126: só o traje vestido conta');
assert.equal(bonusRoupa({rou:[{id:'a',tier:'fina'},{id:'b',tier:'luxo'}],eqp:{tronco:'a',pes:'b'}},{cap:99,tiers:[{id:'fina',bonus:5},{id:'luxo',bonus:9}]}),9,'roupas vestidas antes da 1.2.126: vale a melhor peça');
// o jogador não consegue gravar roupa nem confiança pela própria fatia
{const f=sl('dyuran');r1=await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({base:M.get('ct:'+C+':s:dyuran').r,v:{inv:null,rou:[],eqp:{},conf:{kaz:100},morto:null}}),S,CH,quem);assert.equal(r1.status,200);assert.equal(sl('dyuran').conf.kaz,70);assert.equal(sl('dyuran').rou.length,3);}
// descartar solta do corpo; Mestre salvando fatia sem os campos não apaga
r1=await ac({tipo:'roupa_descartar',rid:rid3});assert.equal(r1.corpo.ok,true);assert.ok(!sl('dyuran').eqp.traje);
{const f=sl('dyuran');await mst({forcar:true,fatias:{dyuran:{v:{car:f.car,loc:'carcosa',rep:50,viag:[],inv:null}}}},'/p');assert.equal(sl('dyuran').rou.length,2,'Mestre não apaga roupas');assert.equal(sl('dyuran').conf.kaz,70);}
console.log('fardo, confiança e equipamento: todos os testes OK');
}

// ---- Bestiário (1.2.93) ----
{
const C='ch',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=900*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
const des={npcs:{npca:{cid:'carcosa'},npcz:{cid:'ouva'}},pes:[{id:'bamba',nome:'Bamba',cidades:['carcosa'],chance:0,premio:{v:1},punicao:{pct:1},notas:[{t:'Teme o fogo.',auto:true},{t:'Fraqueza: pescoço.'},{t:'Vive em cavernas.'}]}]};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,des}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:50,viag:[]}},kaz:{v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:50,viag:[]}},wilde:{v:{car:{c:{SLT:100},ext:[]},loc:'ouva',rep:50,viag:[]}}}},'/p');
let r1=await ac({tipo:'bes_contar',pes:'bamba',para:'kaz'});assert.equal(r1.corpo.ok,false,'não conhece ainda');
r1=await ac({tipo:'bes_dar',pes:'bamba',para:'dyuran',notas:'todas'});assert.equal(r1.corpo.ok,false,'só o Mestre');
r1=await acM({tipo:'bes_dar',pes:'bamba',para:'dyuran',notas:[1]});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.deepEqual(sl('dyuran').bes.bamba.n,['Fraqueza: pescoço.']);
r1=await acM({tipo:'bes_dar',pes:'bamba',para:'dyuran',notas:[1,2]});assert.deepEqual(sl('dyuran').bes.bamba.n,['Fraqueza: pescoço.','Vive em cavernas.'],'sem duplicar');
r1=await ac({tipo:'bes_contar',pes:'bamba',para:'kaz'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(sl('kaz').bes.bamba.n.length,2);
r1=await ac({tipo:'bes_contar',pes:'bamba',para:'wilde'});assert.equal(r1.corpo.ok,false,'cidade diferente');
r1=await ac({tipo:'bes_contar',pes:'bamba',para:'npcz'});assert.equal(r1.corpo.ok,false,'NPC de outra cidade');
r1=await ac({tipo:'bes_contar',pes:'bamba',para:'npca'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));
assert.equal(JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).npcBes.npca.bamba.n.length,2);
r1=await acM({tipo:'bes_dar',pes:'bamba',para:'npca',notas:'todas'});assert.equal(r1.corpo.ok,true,'Mestre define o que o NPC sabe');
assert.equal(JSON.parse(JSON.stringify(M.get('ct:'+C+':d'))).npcBes.npca.bamba.n.length,3);
r1=await acM({tipo:'bes_npc',pes:'bamba',npc:'npca',para:'wilde'});assert.equal(r1.corpo.ok,false,'jogador longe do NPC');
r1=await acM({tipo:'bes_npc',pes:'bamba',npc:'npcz',para:'wilde'});assert.equal(r1.corpo.ok,false,'npcz não sabe');
await mst({forcar:true,fatias:{wilde:{v:{...sl('wilde'),loc:'carcosa'}}}},'/p');
r1=await acM({tipo:'bes_npc',pes:'bamba',npc:'npca',para:'wilde'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(sl('wilde').bes.bamba.n.length,3);
// o jogador não perde nem sobrescreve o bestiário ao salvar a própria mochila
r1=await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({v:{inv:{items:[]},bes:{x:1}}}),S,CH,quem);
assert.ok(sl('dyuran').bes.bamba,'bes preservado');
// listagem para o jogador não vaza o npcBes
r1=await tratarCT(store,'GET','/api/ct/'+C+'/d','','',null,S,CH,quem);assert.ok(!r1.corpo.npcBes,'jogador não vê npcBes');
}
console.log('bestiário: todos os testes OK');

// ---- Estabilidade e gacha (1.2.96) ----
{
const C='ci',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const gd=(ch,mes)=>tratarCT(store,'GET','/api/ct/'+C+'/d','',mes?S:'',null,S,ch||'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=1000*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,des:{estGanho:0.25}}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:100},ext:[]},loc:'carcosa',rep:50,viag:[]}}}},'/p');
M.set('p:dyuran',{rev:1,t:1,por:'j',dados:{pts:0}});
let r1=await ac({tipo:'est_pedir',ref:'',txt:'x'});assert.equal(r1.corpo.ok,false,'sem gosto');
r1=await ac({tipo:'est_pedir',ref:'Música',txt:'Tocou no bar.'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(sl('dyuran').acoes.n,2,'gasta 1 Ação');
r1=await ac({tipo:'est_resp',id:'e1',ok:true});assert.equal(r1.corpo.ok,false,'só o Mestre');
r1=await acM({tipo:'est_resp',id:'e1',ok:true});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(M.get('p:dyuran').dados.pts,0.25);assert.equal(M.get('p:dyuran').rev,2);
r1=await acM({tipo:'est_resp',id:'e1',ok:true});assert.equal(r1.corpo.ok,false,'já resolvido');
await ac({tipo:'est_pedir',ref:'Vento',txt:'Caminhou.'});r1=await acM({tipo:'est_resp',id:'e2',ok:false,nota:'repetido'});assert.equal(r1.corpo.ok,true);assert.equal(M.get('p:dyuran').dados.pts,0.25,'negado não soma');assert.equal(sl('dyuran').acoes.n,1,'Ação perdida');
r1=await ac({tipo:'est_pedir',ref:'A',txt:'1'});await ac({tipo:'est_pedir',ref:'B',txt:'2'});r1=await ac({tipo:'est_pedir',ref:'C',txt:'3'});assert.equal(r1.corpo.ok,false,'sem Ações');
// ajuste do Mestre e gacha
r1=await acM({tipo:'est_ajuste',pj:'dyuran',v:5,t:'Roleplay'});assert.equal(M.get('p:dyuran').dados.pts,5.25);
r1=await acM({tipo:'est_ajuste',pj:'dyuran',v:-1,t:'Medo'});assert.equal(M.get('p:dyuran').dados.pts,4.25);
r1=await ac({tipo:'gacha_abrir',opts:[]});assert.equal(r1.corpo.ok,false);
r1=await ac({tipo:'gacha_abrir',opts:['c10','c11','c12','c13'],own0:{golpear:3,c5:3}});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(M.get('p:dyuran').dados.pts,1.25,'-3');assert.deepEqual(sl('dyuran').gch.opts,['c10','c11','c12']);assert.deepEqual(M.get('p:dyuran').dados.own,{golpear:3,c5:3},'base da coleção guardada');
r1=await ac({tipo:'gacha_abrir',opts:['c20']});assert.equal(r1.corpo.ok,false,'oferta aberta');
r1=await ac({tipo:'gacha_escolher',id:'c99'});assert.equal(r1.corpo.ok,false,'fora da oferta');
r1=await ac({tipo:'gacha_escolher',id:'c11',n:3,nome:'X'});assert.equal(r1.corpo.ok,true,JSON.stringify(r1.corpo));assert.equal(M.get('p:dyuran').dados.own.c11,3);assert.ok(!sl('dyuran').gch);
r1=await ac({tipo:'gacha_abrir',opts:['c20']});assert.equal(r1.corpo.ok,false,'pontos insuficientes (1,25)');
r1=await gd(CH);assert.equal(r1.corpo.est.length,3);assert.ok(r1.corpo.estLog.length>=5);r1=await gd('',true);assert.ok(r1.corpo.estLog.length>=5);
// o jogador salvando a mochila não apaga a oferta
await ac({tipo:'gacha_abrir',opts:['c1']}).catch(()=>{});
}
console.log('estabilidade e gacha: todos os testes OK');

// ---- Imobiliário (1.2.99) ----
{
const C='cj',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=1000*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:1},Iwanaga:{cod:'IWA',ref:.01,taxa:0}},custo:{},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{RGL:400000,SLT:100000,IWA:9e6},ext:[]},loc:'begston',rep:50,viag:[]}},kaz:{v:{car:{c:{RGL:50000},ext:[]},loc:'begston',rep:50,viag:[]}}}},'/p');
let r=await ac({tipo:'imo_comprar',cid:'begston',tp:'casa',zn:'res',nome:'Casa A'});assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));assert.equal(sl('dyuran').car.c.RGL,345000,'55.000 RGL');assert.equal(sl('dyuran').imo[0].aluguel,1100);
r=await ac({tipo:'imo_comprar',cid:'begston',tp:'loja',zn:'cen',nome:'Loja B'});assert.equal(r.corpo.ok,true);assert.equal(sl('dyuran').imo[1].pago,55000*1.6*2,'New Regalo livre: vários');
r=await ac({tipo:'imo_comprar',cid:'carcosa',tp:'casa',zn:'res',nome:'Casa S'});assert.equal(r.corpo.ok,false,'não está na cidade');
await mst({forcar:true,fatias:{dyuran:{v:{...sl('dyuran'),loc:'carcosa'}}}},'/p');
r=await ac({tipo:'imo_comprar',cid:'carcosa',tp:'casa',zn:'res',nome:'Casa S'});assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));assert.equal(sl('dyuran').imo.find(i=>i.cid==='carcosa').pago,25000);
r=await ac({tipo:'imo_comprar',cid:'carcosa',tp:'kit',zn:'per',nome:'Casa S2'});assert.equal(r.corpo.ok,false,'Salus: 1 por cidade');
await mst({forcar:true,fatias:{dyuran:{v:{...sl('dyuran'),loc:'setor-central'}}}},'/p');
r=await ac({tipo:'imo_comprar',cid:'setor-central',tp:'casa',zn:'res',nome:'X'});assert.equal(r.corpo.ok,false,'Iwanaga proibido');
r=await ac({tipo:'imo_comprar',cid:'begston',tp:'xx',zn:'res',nome:'X'});assert.equal(r.corpo.ok,false,'tipo inválido');
const iA=sl('dyuran').imo[0].id;
r=await ac({tipo:'imo_aluguel',iid:iA,v:1500});assert.equal(sl('dyuran').imo[0].aluguel,1500);
r=await ac({tipo:'imo_receber',pj:'dyuran',iid:iA});assert.equal(r.corpo.ok,false,'jogador não recebe');
const s0=sl('dyuran').car.c.RGL;r=await acM({tipo:'imo_receber',pj:'dyuran',iid:iA,de:'um NPC'});assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));assert.equal(sl('dyuran').car.c.RGL,s0+1500);
// venda entre jogadores
r=await ac({tipo:'imo_oferta',iid:iA,para:'kaz',v:40000});assert.equal(r.corpo.ok,true);
r=await ac({tipo:'imo_aceitar',de:'dyuran',iid:iA},CH2);assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));
assert.equal(sl('kaz').imo.length,1);assert.equal(sl('kaz').car.c.RGL,10000);assert.ok(!sl('dyuran').imo.find(i=>i.id===iA));assert.equal(sl('dyuran').car.c.RGL,s0+1500+40000);
r=await ac({tipo:'imo_aceitar',de:'dyuran',iid:iA},CH2);assert.equal(r.corpo.ok,false,'oferta já usada');
// venda ao mercado 70%
const iB=sl('dyuran').imo.find(i=>i.cid==='begston').id,s1=sl('dyuran').car.c.RGL;r=await ac({tipo:'imo_vender_mercado',iid:iB});assert.equal(r.corpo.ok,true);assert.equal(sl('dyuran').car.c.RGL,s1+Math.round(55000*3.2*0.7*100)/100);
// config do Mestre muda o preço; o jogador salvando a mochila não apaga imo
await mst({base:M.get('ct:'+C+':meta').rev,itens:{imo:{base:{'New Regalo':10000},cid:{begston:2}}}});
r=await ac({tipo:'imo_comprar',cid:'begston',tp:'casa',zn:'res',nome:'Casa C'},CH2);assert.equal(r.corpo.ok,false,'kaz sem saldo? 20.000 > 10.000');
await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({v:{inv:{items:[]}},base:M.get('ct:'+C+':s:dyuran').r}),S,CH,quem);
assert.ok(sl('dyuran').imo.length>=1,'imo preservado');
}
console.log('imobiliário: todos os testes OK');

// ---- Bolsa de New Regalo (1.2.102) ----
{
const C='ck',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const gd=(ch,mes)=>tratarCT(store,'GET','/api/ct/'+C+'/d','',mes?S:'',null,S,ch||'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=1000*D+8*3600e3;const setT=async k=>{const rr=await mst({base:M.get('ct:'+C+':meta').rev,itens:{time:{base:w0+k*D,lastSync:Date.now(),rate:1}}});assert.equal(rr.status,200,JSON.stringify(rr.corpo))};
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:1}},custo:{},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{RGL:10000},ext:[]},loc:'begston',rep:50,viag:[]}}}},'/p');
let r=await gd(CH);assert.equal(r.corpo.bol.ativos.length,11,'lista semeada');assert.deepEqual(r.corpo.bol.eventos,[],'sem eventos ainda');assert.deepEqual(r.corpo.bol.ord,[],'sem ordens ainda');
const A=r.corpo.bol.ativos[0];
r=await ac({tipo:'bol_comprar',id:A.id,qtd:10});assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));assert.equal(sl('dyuran').car.c.RGL,Math.round((10000-A.preco*10*1.01)*100)/100,'preço + 1% de taxa');assert.equal(sl('dyuran').bol.c[A.id].q,10);
r=await ac({tipo:'bol_vender',id:A.id,qtd:11});assert.equal(r.corpo.ok,false,'não tem tanto');
r=await ac({tipo:'bol_vender',id:A.id,qtd:4});assert.equal(r.corpo.ok,true);assert.equal(sl('dyuran').bol.c[A.id].q,6);
r=await ac({tipo:'bol_ativo',nome:'X',tp:'emp',pais:'Salus',preco:10,vol:1});assert.equal(r.corpo.ok,false,'só o Mestre');
await mst({forcar:true,fatias:{dyuran:{v:{...sl('dyuran'),loc:'setor-central'}}}},'/p');
r=await ac({tipo:'bol_comprar',id:A.id,qtd:1});assert.equal(r.corpo.ok,false,'fora de NR/Salus');
await mst({forcar:true,fatias:{dyuran:{v:{...sl('dyuran'),loc:'carcosa'}}}},'/p');
r=await ac({tipo:'bol_comprar',id:A.id,qtd:1});assert.equal(r.corpo.ok,true,'Salus também negocia');
// ativo sem volatilidade + evento alto
r=await acM({tipo:'bol_ativo',nome:'Teste Fixo',tp:'com',preco:100,vol:0});assert.equal(r.corpo.ok,true);
let m=await gd('',true);const T=m.corpo.bol.ativos.find(a=>a.nome==='Teste Fixo');assert.ok(m.corpo.bol.eventos&&m.corpo.bol.cfg.taxa===1);
r=await acM({tipo:'bol_evento',kind:'guerra',grav:'alta',dur:'crise',alvos:{[T.id]:1},titulo:'Teste'});assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));
r=await acM({tipo:'bol_evento',kind:'guerra',grav:'alta',dur:'crise',alvos:{},titulo:'x'});assert.equal(r.corpo.ok,false,'sem alvos');
await setT(1);
m=await gd('',true);assert.equal(m.corpo.bol.ativos.find(a=>a.id===T.id).preco,106,'+6% do evento alto, vol 0');
await setT(2);m=await gd('',true);assert.equal(m.corpo.bol.ativos.find(a=>a.id===T.id).preco,112.36);
const e=m.corpo.bol.eventos[0];r=await acM({tipo:'bol_evento_fim',id:e.id});assert.equal(r.corpo.ok,true);
await setT(3);m=await gd('',true);assert.equal(m.corpo.bol.ativos.find(a=>a.id===T.id).preco,112.36,'evento encerrado');
// apagar ativo com ações é recusado; sem ações, ok
r=await acM({tipo:'bol_ativo_del',id:A.id});assert.equal(r.corpo.ok,false);r=await acM({tipo:'bol_ativo_del',id:T.id});assert.equal(r.corpo.ok,true);
r=await acM({tipo:'bol_cfg',taxa:2,dur:{evento:2,crise:8,catastrofe:20},imp:{baixa:1,media:2,alta:5}});assert.equal(r.corpo.ok,true);r=await acM({tipo:'bol_cfg',taxa:50,dur:{evento:2,crise:8,catastrofe:20},imp:{baixa:1,media:2,alta:5}});assert.equal(r.corpo.ok,false);
// 1.2.105: ordens, volume, eventos agendados e eventos ocultos
{let g=await gd(CH);assert.ok(g.corpo.bol.ord.length>=3,'ordens registradas');assert.equal(g.corpo.bol.ord[0].t,'c');const hA=g.corpo.bol.ativos.find(x=>x.id===A.id).hist;assert.ok(hA.some(h=>h.v>=10),'volume do dia');
 r=await acM({tipo:'bol_ativo',nome:'Teste Ag',tp:'com',preco:50,vol:0});const T2=(await gd('',true)).corpo.bol.ativos.find(a=>a.nome==='Teste Ag');
 const hoje=(await gd('',true)).corpo.bol.dia;
 r=await acM({tipo:'bol_evento',kind:'demanda',grav:'alta',dur:'evento',alvos:{[T2.id]:-1},titulo:'Agendado',ini:hoje+2});assert.match(r.corpo.msg,/agendado/);
 r=await acM({tipo:'bol_evento',kind:'clima',grav:'baixa',dur:'evento',alvos:{[T2.id]:1},titulo:'Secreto',pub:false});assert.equal(r.corpo.ok,true);
 g=await gd(CH);assert.ok(!g.corpo.bol.eventos.some(e=>e.titulo==='Agendado'),'agendado oculto antes de começar');assert.ok(!g.corpo.bol.eventos.some(e=>e.titulo==='Secreto'),'evento oculto');
 await setT(4);m=await gd('',true);assert.ok(m.corpo.bol.ativos.find(a=>a.id===T2.id).preco>50,'só a alta do evento secreto (agendado ainda não começou)');
 await setT(6);m=await gd('',true);assert.ok(m.corpo.bol.ativos.find(a=>a.id===T2.id).preco<50,'agendado começou (queda)');
 g=await gd(CH);assert.ok(g.corpo.bol.eventos.some(e=>e.titulo==='Agendado'),'jogador vê o evento público depois que começa');
 const ag=(await gd('',true)).corpo.bol.eventos.find(e=>e.titulo==='Agendado');assert.ok(ag);}
// 1.2.105: lugares conhecidos no mapa
{let r2_=await acM({tipo:'mapa_lib',w:'dyuran',ids:['lyko','inexistente']});assert.equal(r2_.corpo.ok,true,JSON.stringify(r2_.corpo));assert.deepEqual([...sl('dyuran').mapc].sort(),['carcosa','lyko'],'ids válidos + local atual');
 r2_=await ac({tipo:'mapa_lib',w:'dyuran',ids:[]});assert.equal(r2_.status,403,'só o Mestre');
 await mst({forcar:true,fatias:{dyuran:{v:{...sl('dyuran'),loc:'begston'}}}},'/p');assert.ok(sl('dyuran').mapc.includes('begston'),'novo local entra sozinho');assert.ok(sl('dyuran').mapc.includes('lyko'),'mantém os liberados');
 await mst({forcar:true,fatias:{dyuran:{v:{...sl('dyuran'),loc:'carcosa'}}}},'/p');}
// o jogador salvando a mochila não apaga as ações
await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({v:{inv:{items:[]}},base:M.get('ct:'+C+':s:dyuran').r}),S,CH,quem);assert.ok(sl('dyuran').bol&&sl('dyuran').bol.c[A.id],'bol preservado');
}
console.log('bolsa: todos os testes OK');

// ---- Preso na floresta (1.2.103) ----
{
const C='cl',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=(b)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const w0=1000*D+8*3600e3;
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:1}},custo:{},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco}});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{RGL:10000},ext:[]},loc:'begston',rep:50,viag:[]}},kaz:{v:{car:{c:{RGL:10000},ext:[]},loc:'begston',rep:50,viag:[]}}}},'/p');
let r=await ac({tipo:'pres_prender',char:'dyuran',pes:'osquejaforam',nome:'Os que já foram'});assert.equal(r.status,403,'só o Mestre prende');
r=await acM({tipo:'pres_prender',char:'dyuran',pes:'osquejaforam',nome:'Os que já foram'});assert.equal(r.corpo.ok,true,JSON.stringify(r.corpo));assert.equal(sl('dyuran').preso.pes,'osquejaforam');
r=await acM({tipo:'pres_prender',char:'dyuran',pes:'osquejaforam'});assert.equal(r.corpo.ok,false,'já está preso');
r=await acM({tipo:'pres_prender',char:'naoexiste',pes:'x'});assert.equal(r.corpo.ok,false,'sem ficha');
// preso fica fora do jogo: nenhuma ação passa
for(const t of [{tipo:'comprar',lid:'x',iid:'y',qtd:1},{tipo:'bol_comprar',id:'x',qtd:1},{tipo:'imo_comprar',cid:'begston',tp:'casa',zn:'res',nome:'x'},{tipo:'est_pedir'},{tipo:'pes_pedir'}]){r=await ac(t);assert.equal(r.corpo.ok,false,t.tipo);assert.match(String(r.corpo.erro),/preso na floresta/,t.tipo)}
r=await ac({tipo:'rolar',n:1,lados:6});assert.equal(r.corpo.ok,true,'rolar dados continua');
// o outro jogador segue normal; salvar a mochila não solta o preso
r=await ac({tipo:'bol_comprar',id:'x',qtd:1},CH2);assert.doesNotMatch(String(r.corpo.erro||''),/preso na floresta/);
await tratarCT(store,'PUT','/api/ct/'+C+'/p/dyuran','','',JSON.stringify({v:{inv:{items:[]}},base:M.get('ct:'+C+':s:dyuran').r}),S,CH,quem);assert.ok(sl('dyuran').preso,'preso preservado ao salvar a mochila');
// o Mestre prende o segundo e depois derrota o Pesadelo: solta os dois
r=await acM({tipo:'pres_prender',char:'kaz',pes:'osquejaforam',nome:'Os que já foram'});assert.equal(r.corpo.ok,true);
r=await acM({tipo:'pres_libertar',char:'kaz'});assert.equal(r.corpo.ok,true);assert.ok(!sl('kaz').preso);
r=await acM({tipo:'pres_prender',char:'kaz',pes:'osquejaforam',nome:'Os que já foram'});
r=await acM({tipo:'pres_derrotado',pes:'outro'});assert.equal(r.corpo.ok,true);assert.deepEqual(r.corpo.lib,[],'outro pesadelo não solta');assert.ok(sl('dyuran').preso);
r=await acM({tipo:'pres_derrotado',pes:'osquejaforam'});assert.equal(r.corpo.ok,true);assert.deepEqual(r.corpo.lib.sort(),['dyuran','kaz']);assert.ok(!sl('dyuran').preso&&!sl('kaz').preso);
r=await ac({tipo:'bol_comprar',id:'x',qtd:1});assert.doesNotMatch(String(r.corpo.erro||''),/preso na floresta/,'liberto volta ao jogo');
}
console.log('preso na floresta: todos os testes OK');
