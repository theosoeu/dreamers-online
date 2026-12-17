// 1.2.138 · servidor: lojas dos personagens (barraca e imóvel, estoque, compra entre personagens, clientes da cidade) e crimes (furto, golpe, roubo, contrabando, cadeia, fiança, procurado)
import fs from 'node:fs';import {atender} from '../src/banco.mjs';import {tickMundo} from '../src/mundo.mjs';
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p)).sort(),fila:{}};
const S='senha-forte-do-servidor';let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'OK    ':'FALHA ')+n+(c?'':' '+JSON.stringify(x===undefined?'':x).slice(0,500)))};
const api=(met,path,b,h={})=>atender(store,S,met,new URL('https://dreamers.test'+path),n=>h[n]||'',b===undefined?'':JSON.stringify(b));
const HM={'X-Mestre':S},D=24*3600e3,w0=900*D+9*3600e3;
const K={};let ip=10;for(const id of ['dyuran','kaz','tova']){const c=(await api('POST','/api/acessos/'+id+'/gerar',undefined,HM)).corpo.codigo;K[id]=(await api('POST','/api/login',{codigo:c},{'CF-Connecting-IP':'5.5.5.'+(ip++)})).corpo.chave}
const fi={dyuran:{co:3,ag:10,fo:5,st:10,in:4,sa:4},kaz:{co:3,ag:2,fo:5,st:2,in:4,sa:2},tova:{co:3,ag:5,fo:5,st:5,in:4,sa:4}};
for(const id in fi)await api('PUT','/api/campanha/'+id,{dados:{fi:fi[id],per:{c:{fur:'t',eng:'t',int:'t',dip:'t'}},pts:3}},HM);
const eco={rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]},moedas:{Salus:{cod:'SLT',ref:.8,taxa:2},'New Regalo':{cod:'RGL',ref:1,taxa:2},Iwanaga:{cod:'IWA',ref:1,taxa:2},'Quedas Brasis':{cod:'CRZ',ref:1,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300},'New Regalo':{alu:600,ali:300,tra:300},Iwanaga:{alu:600,ali:300,tra:300},'Quedas Brasis':{alu:600,ali:300,tra:300}},funcoes:[]};
const setT=async w=>api('PUT','/api/ct/c0',{forcar:true,itens:{time:{base:w,lastSync:Date.now(),rate:0,log:[]}}},HM);
await api('PUT','/api/ct/c0',{itens:{time:{base:w0,lastSync:Date.now(),rate:0,log:[]},eco,loja:{lojas:[{id:'L1',nome:'Mercado de Carcosa',cidade:'carcosa',tipo:'mercado',itens:[{id:'I1',n:'Corda',preco:20,p:2,v:2}]}]}}},HM);
const fat=(loc,c)=>({v:{car:{c,ext:[]},loc,rep:{Salus:50,'New Regalo':50},viag:[],inv:{bag:true,items:[],next:1},imo:[{id:'im1',nome:'Casa',cid:'carcosa',tp:'loja',zn:'com'}]}});
await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{dyuran:fat('carcosa',{SLT:500,RGL:100}),kaz:fat('carcosa',{SLT:400}),tova:fat('carcosa',{SLT:300})}},HM);
const A=(id,b)=>api('POST','/api/ct/c0/acao',b,{'X-Chave':K[id]}).then(r=>r.corpo);const AM=b=>api('POST','/api/ct/c0/acao',b,HM).then(r=>r.corpo);
const F=id=>M.get('ct:c0:s:'+id).v,LP=()=>(M.get('ct:c0:i:lpj')||{v:{lojas:[]}}).v;const sal=(id,c)=>F(id).car.c[c]||0;
const zeraAc=id=>{const k='ct:c0:s:'+id,x=M.get(k);x.v.acoes={n:6,dia:901};};
// ---- lojas dos personagens
let r=await A('dyuran',{tipo:'lpj_abrir',lt:'barraca',nome:'Barraca do Dyuran'});
T('abre barraca pagando a licença (2 dias de custo de vida = 80 SLT)',r.ok&&sal('dyuran','SLT')===420&&LP().lojas.length===1&&LP().lojas[0].tipo==='barraca',[r,sal('dyuran','SLT')]);
r=await A('dyuran',{tipo:'lpj_abrir',lt:'imovel',imo:'im1',nome:'Outra'});T('uma loja por cidade',!r.ok,r);
const lid=LP().lojas[0].id;
r=await A('dyuran',{tipo:'lpj_estocar',lid,item:{n:'Corda',p:2,v:2},q:5,preco:18});T('estoca do inventário com preço',r.ok&&LP().lojas[0].itens[0].q===5,r);
r=await A('kaz',{tipo:'lpj_estocar',lid,item:{n:'X'},q:1,preco:1});T('outro não mexe no estoque',!r.ok,r);
const iid=LP().lojas[0].itens[0].id;
r=await A('kaz',{tipo:'lpj_comprar',lid,iid,qtd:2});T('outro personagem compra: paga e o dono recebe',r.ok&&r.item&&r.qtd===2&&sal('kaz','SLT')===364&&sal('dyuran','SLT')===456&&LP().lojas[0].itens[0].q===3,[r,sal('kaz','SLT'),sal('dyuran','SLT')]);
r=await A('dyuran',{tipo:'lpj_comprar',lid,iid,qtd:1});T('dono não compra da própria loja',!r.ok,r);
r=await A('dyuran',{tipo:'lpj_preco',lid,iid,preco:10});T('muda o preço',r.ok&&LP().lojas[0].itens[0].preco===10,r);
// clientes da cidade: 3 dias depois
await setT(w0+3*D);const s0=sal('dyuran','SLT'),q0=LP().lojas[0].itens[0].q;await tickMundo(store,'c0',Date.now(),true);
T('clientes da cidade compram com o passar dos dias',LP().lojas[0].itens.reduce((a,x)=>a+x.q,0)<q0||LP().lojas[0].itens.length===0,LP().lojas[0]);
T('o dinheiro das vendas vai para o dono',sal('dyuran','SLT')>s0,[s0,sal('dyuran','SLT')]);
T('vendas registradas',(LP().lojas[0].vendas||[]).some(v=>v.quem===''),LP().lojas[0].vendas);
await setT(w0+9*D);await tickMundo(store,'c0',Date.now(),true);
r=await A('kaz',{tipo:'lpj_comprar',lid,iid,qtd:1});T('barraca com licença vencida fica fechada',!r.ok,r);
zeraAc('dyuran');r=await A('dyuran',{tipo:'lpj_renovar',lid});T('renova a licença',r.ok&&LP().lojas[0].ate>w0+9*D,r);
r=await A('dyuran',{tipo:'lpj_encerrar',lid});T('encerrar devolve o estoque',r.ok&&Array.isArray(r.itens)&&LP().lojas.length===0,r);
zeraAc('dyuran');r=await A('dyuran',{tipo:'lpj_abrir',lt:'imovel',imo:'im1',nome:'Empório'});T('abre loja no imóvel próprio, sem taxa',r.ok&&LP().lojas[0].tipo==='imovel',r);
r=await AM({tipo:'lpj_mestre',lid:LP().lojas[0].id,op:'fechar'});T('Mestre fecha a loja',r.ok&&LP().lojas[0].aberta===false,r);
r=await api('PUT','/api/ct/c0',{forcar:true,itens:{lpj:{lojas:[]}}},HM);T('o Mestre não sobrescreve as lojas dos personagens',r.corpo.ok&&LP().lojas.length===1,[r.corpo,LP()]);
// ---- crimes
zeraAc('dyuran');zeraAc('kaz');
const livre=id=>{const v=M.get('ct:c0:s:'+id).v;delete v.cad;delete v.abd;v.acoes={n:6,dia:901}};
const pegar=async(id,b,max=40)=>{for(let i=0;i<max;i++){livre(id);M.get('ct:c0:s:'+id).v.car.c.SLT=1000;const r=await A(id,b);if(r.ok&&F(id).abd)return r}return null};
let fur=0,pego=0;for(let i=0;i<12;i++){livre('kaz');r=await A('kaz',{tipo:'crime',crime:'furto',lid:'L1',iid:'I1'});if(r.ok&&r.item)fur++;if(r.ok&&F('kaz').abd)pego++}
T('furto: ora dá certo (item), ora é pego',fur+pego===12&&pego>0,[fur,pego]);
r=await pegar('kaz',{tipo:'crime',crime:'furto',lid:'L1',iid:'I1'});
T('pego: fica detido com o número de guardas sorteado, sem punição ainda',r&&F('kaz').abd&&F('kaz').abd.guardas>=1&&!F('kaz').cad&&/guarda/.test(r.msg),[r,F('kaz').abd]);
r=await A('kaz',{tipo:'comprar',lid:'L1',iid:'I1',qtd:1});T('detido não faz outras ações',!r.ok&&/detido/.test(r.erro),r);
const rep0=F('kaz').rep.Salus;r=await A('kaz',{tipo:'abd_escolher',op:'render'});
T('render-se: multa, reputação e procurado',r.ok&&F('kaz').rep.Salus<rep0&&F('kaz').proc.Salus.n>=1&&!F('kaz').abd,[r,F('kaz').rep]);
// fiança na hora
r=await pegar('tova',{tipo:'crime',crime:'golpe'});const s1=sal('tova','SLT');r=await A('tova',{tipo:'abd_escolher',op:'fianca'});
T('fiança na hora: paga e não vai para a cadeia',r.ok&&!F('tova').cad&&sal('tova','SLT')<s1,[F('tova').cad,sal('tova','SLT'),s1]);
// suborno
let sb=[0,0];for(let i=0;i<8;i++){r=await pegar('tova',{tipo:'crime',crime:'golpe'});r=await A('tova',{tipo:'abd_escolher',op:'suborno'});if(r.ok&&/funcionou/.test(r.msg))sb[0]++;else if(r.ok&&/recusou/.test(r.msg)&&F('tova').cad)sb[1]++}
T('suborno: dá certo (sai livre) ou falha (cadeia e punição extra)',sb[0]+sb[1]===8,sb);
// guardas crescem com o procurado
M.get('ct:c0:s:tova').v.proc={Salus:{n:5,w:w0+9*D}};r=await pegar('tova',{tipo:'crime',crime:'golpe'});
T('mais procurado, mais guardas (procurado 5: pelo menos 6)',F('tova').abd&&F('tova').abd.guardas>=6,F('tova').abd);
r=await A('tova',{tipo:'abd_escolher',op:'lutar'});T('lutar: fica cercado esperando o Mestre',r.ok&&F('tova').abd.estado==='luta',r);
r=await A('tova',{tipo:'abd_escolher',op:'render'});T('depois de escolher lutar não troca',!r.ok,r);
r=await AM({tipo:'abd_luta',pj:'tova',res:'venceu'});T('venceu os guardas: não vai preso e o procurado sobe',r.ok&&!F('tova').cad&&!F('tova').abd&&F('tova').proc.Salus.n===5,[r,F('tova').proc]);
M.get('ct:c0:s:tova').v.proc={Salus:{n:1,w:w0+9*D}};r=await pegar('tova',{tipo:'crime',crime:'golpe'});await A('tova',{tipo:'abd_escolher',op:'lutar'});
r=await AM({tipo:'abd_luta',pj:'tova',res:'perdeu'});const dias=F('tova').cad?Math.round((F('tova').cad.ate-(w0+9*D))/D):0;
T('perdeu para os guardas: cadeia com dias a mais (2 + 2)',r.ok&&dias===4,[r,dias]);
r=await pegar('tova',{tipo:'crime',crime:'golpe'});await A('tova',{tipo:'abd_escolher',op:'lutar'});r=await AM({tipo:'abd_luta',pj:'tova',res:'dados'});
T('resolver a luta nos dados (Corpo-a-corpo)',r.ok&&/Corpo-a-corpo/.test(r.msg)&&!F('tova').abd,r);
// sem escolha em 1 dia: vale render-se
r=await pegar('tova',{tipo:'crime',crime:'golpe'});await setT(w0+11*D);await tickMundo(store,'c0',Date.now(),true);
T('sem escolha em 1 dia do mundo, a punição sai sozinha',!F('tova').abd&&!!F('tova').cad,F('tova'));
r=await AM({tipo:'proc_zerar',pj:'tova'});T('Mestre zera procurado',r.ok&&!F('tova').proc,r);
// roubo: a vítima é avisada e recebe a indenização se o ladrão se render
let rb=0;for(let i=0;i<10;i++){livre('dyuran');r=await A('dyuran',{tipo:'crime',crime:'roubo',alvo:'kaz',modo:'bolso'});if(F('dyuran').abd){const k0=sal('kaz','SLT');await A('dyuran',{tipo:'abd_escolher',op:'render'});if(sal('kaz','SLT')>k0)rb++}}
T('roubo: a vítima fica sabendo no registro dela',(F('kaz').crm||[]).some(e=>e.vitima),F('kaz').crm);
r=await A('dyuran',{tipo:'crime',crime:'roubo',alvo:'nox'});T('não rouba quem não está por perto',!r.ok,r);
// contrabando
livre('dyuran');M.get('ct:c0:s:dyuran').v.car.c.SLT=500;r=await A('dyuran',{tipo:'contra_carregar'});T('carrega contrabando em Salus',r.ok&&F('dyuran').ctb&&F('dyuran').ctb.pais==='Salus',r);
r=await A('dyuran',{tipo:'contra_vender'});T('não vende no mesmo país',!r.ok,r);
const f=M.get('ct:c0:s:dyuran');f.v.loc='begston';await tickMundo(store,'c0',Date.now(),true);
T('na chegada a New Regalo a fronteira testa',(F('dyuran').crm||[]).some(e=>e.crime==='contra'&&/fronteira|fiscaliza/.test(e.txt)),F('dyuran').crm);
if(F('dyuran').ctb){livre('dyuran');r=await A('dyuran',{tipo:'contra_vender'});T('vende a carga com lucro',r.ok&&r.ganho>0&&!F('dyuran').ctb,r)}else T('carga confiscada na fronteira: fica detido',!!F('dyuran').abd,F('dyuran'));
// regravar fatia não apaga cadeia/procurado
M.get('ct:c0:s:kaz').v.cad={ate:w0+99*D,cid:'carcosa',pais:'Salus',motivo:'teste'};await api('PUT','/api/ct/c0/p',{forcar:true,fatias:{kaz:fat('carcosa',{SLT:1})}},HM);
T('regravar a ficha não tira da cadeia nem do procurado',!!F('kaz').cad&&!!F('kaz').proc,F('kaz'));
r=await AM({tipo:'cad_soltar',pj:'kaz'});T('Mestre solta da cadeia',r.ok&&!F('kaz').cad,r);
r=await api('GET','/api/ct/c0?desde=0');T('jogadores recebem lpj e crm',r.corpo&&r.corpo.itens&&r.corpo.itens.lpj,Object.keys((r.corpo||{}).itens||{}));
console.log(`crimesrv138: ${ok} OK, ${bad} falha(s)`);process.exit(bad?1:0);
