// 1.2.117 · lutas conduzidas pelo jogador: caçada (1 por dia do mundo), duelos com confirmação, estado salvo, registro e anulação
import assert from 'node:assert/strict';
import { tratarCT } from '../src/ct.mjs';
import { quem } from '../src/campanha.mjs';
const M=new Map();const store={get:async k=>M.get(k),put:async(k,v)=>{M.set(k,v)},del:async k=>{M.delete(k)},list:async p=>[...M.entries()].filter(([k])=>k.startsWith(p))};
const S='senha-forte-1';
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dreamers-chave:'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const CH='chavedodyuran123456',CH2='chavedokaz1234567890',CH3='chavedotova1234567890';
M.set('v:dyuran',{rev:1,t:1,por:'j',dados:{},h:await sha(CH)});M.set('v:kaz',{rev:1,t:1,por:'j',dados:{},h:await sha(CH2)});M.set('v:tova',{rev:1,t:1,por:'j',dados:{},h:await sha(CH3)});
const C='lt',D=24*3600e3,mst=(b,u='')=>tratarCT(store,'PUT','/api/ct/'+C+u,'',S,JSON.stringify(b),S,'',quem);
const ac=(b,ch=CH)=>tratarCT(store,'POST','/api/ct/'+C+'/acao','','',JSON.stringify(b),S,ch,quem);
const acM=b=>tratarCT(store,'POST','/api/ct/'+C+'/acao','',S,JSON.stringify(b),S,'',quem);
const gd=ch=>tratarCT(store,'GET','/api/ct/'+C+'/d','','',null,S,ch,quem);
const sl=id=>M.get('ct:'+C+':s:'+id).v;const est=()=>JSON.parse(JSON.stringify(M.get('ct:'+C+':d')));
let w0=900*D+8*3600e3;
const eco={moedas:{Salus:{cod:'SLT',ref:.8,taxa:2}},custo:{Salus:{alu:600,ali:300,tra:300}},funcoes:[],rcfg:{ini:50,ganho:2,perda:5,faixas:[{min:0,nome:'x'}],mult:[1]}};
const des={npcs:{giroud:{cid:'carcosa'}},pes:[{id:'bamba',nome:'Bamba',cidades:['carcosa'],chance:0,premio:{v:100,rep:3,itens:[{n:'Espora',p:.1,v:.1,q:1}]},punicao:{pct:10,rep:4}}]};
await mst({itens:{time:{base:w0,lastSync:Date.now(),rate:1},eco,des}});
const inv=its=>({bag:true,items:its,next:10});
await mst({forcar:true,fatias:{dyuran:{v:{car:{c:{SLT:500},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([])}},kaz:{v:{car:{c:{SLT:300},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([])}},tova:{v:{car:{c:{SLT:200},ext:[]},loc:'carcosa',rep:50,viag:[],inv:inv([])}}}},'/p');
let ok=0;const T=(n,c,x)=>{assert.ok(c,n+' '+JSON.stringify(x||'').slice(0,300));ok++;console.log('OK  ',n)};
const esperaMin=()=>{const d=est();for(const x of [...d.duelos,...d.pes])if(x.t0)x.t0-=20000;M.set('ct:'+C+':d',d)};
// ---- caçada
let r=await ac({tipo:'pes_pedir',ficha:'bamba'});T('jogador aceita a caçada sem o Mestre',r.corpo.ok&&est().pes[0].estado==='aceito'&&est().pes[0].host==='dyuran',r.corpo);const p1=r.corpo.pes;
r=await gd(CH3);T('outro jogador na cidade vê a caçada aberta (sem a semente)',r.corpo.pes.some(p=>p.id===p1&&p.seed===undefined));
r=await ac({tipo:'pes_pedir',ficha:'bamba',entrar:p1},CH3);T('Tova entra na caçada de Dyuran',r.corpo.ok&&est().pes[0].jog.join()==='dyuran,tova',r.corpo);
r=await ac({tipo:'pes_iniciar',id:p1},CH3);T('só quem aceitou começa a luta',!r.corpo.ok);
r=await ac({tipo:'pes_iniciar',id:p1,sala:'ABCD12'});T('Dyuran começa: o servidor sorteia a semente',r.corpo.ok&&Number.isInteger(r.corpo.seed)&&est().pes[0].sala==='ABCD12',r.corpo);const seed=r.corpo.seed;
r=await ac({tipo:'luta_salvar',id:p1,n:3,estado:'{"G":1}'});T('o aparelho de quem conduz salva o estado da luta',r.corpo.ok);
r=await ac({tipo:'luta_salvar',id:p1,n:2,estado:'{"G":0}'});r=await ac({tipo:'luta_ler',id:p1},CH3);T('estado mais velho não substitui o novo; participante lê',r.corpo.estado==='{"G":1}'&&r.corpo.seed===seed&&r.corpo.sala==='ABCD12',r.corpo);
r=await ac({tipo:'luta_salvar',id:p1,n:4,estado:'{}'},CH3);T('quem não conduz não salva',!r.corpo.ok);
r=await ac({tipo:'luta_ler',id:p1},CH2);T('quem está fora da luta não lê',!r.corpo.ok);
r=await ac({tipo:'pes_resultado',id:p1,res:'vitoria'});T('resultado logo no começo é recusado',!r.corpo.ok&&/começar/.test(r.corpo.erro),r.corpo);
esperaMin();
r=await ac({tipo:'pes_resultado',id:p1,res:'vitoria'},CH3);T('só quem conduz manda o resultado',!r.corpo.ok);
r=await ac({tipo:'pes_resultado',id:p1,res:'vitoria',reg:['Dyuran usa Golpear','Bamba foi derrotado']});
T('quem conduz manda o resultado e o servidor aplica (prêmio para os dois)',r.corpo.ok&&sl('dyuran').car.c.SLT===600&&sl('tova').car.c.SLT===300&&sl('tova').inv.items.some(i=>i.n==='Espora'),r.corpo);
T('registro e diferença guardados; estado da luta apagado',est().pes[0].reg.length===2&&est().pes[0].porJog===1&&est().pes[0].delta.dyuran.c.SLT===100&&!M.get('ct:'+C+':luta:'+p1));
r=await ac({tipo:'pes_pedir',ficha:'bamba'});T('segunda caçada no mesmo dia do mundo é recusada',!r.corpo.ok&&/hoje/.test(r.corpo.erro),r.corpo);
r=await ac({tipo:'pes_pedir',ficha:'bamba'},CH2);T('Kaz ainda pode caçar hoje',r.corpo.ok);await ac({tipo:'pes_cancelar',id:r.corpo.pes},CH2);
r=await ac({tipo:'luta_anular',id:p1});T('jogador não anula',!r.corpo.ok);
r=await acM({tipo:'luta_anular',id:p1});T('Mestre anula: dinheiro, reputação e itens voltam',r.corpo.ok&&sl('dyuran').car.c.SLT===500&&sl('tova').car.c.SLT===200&&!sl('tova').inv.items.some(i=>i.n==='Espora')&&est().pes.find(p=>p.id===p1).estado==='anulado',[r.corpo,sl('tova')]);
r=await acM({tipo:'luta_anular',id:p1});T('não anula duas vezes',!r.corpo.ok);
// próximo dia do mundo
{const t=M.get('ct:'+C+':i:time');t.v.base+=D;M.set('ct:'+C+':i:time',t)}
r=await ac({tipo:'pes_pedir',ficha:'bamba'});T('no dia seguinte do mundo pode caçar de novo',r.corpo.ok,r.corpo);await ac({tipo:'pes_cancelar',id:r.corpo.pes});
// ---- duelo entre jogadores
r=await ac({tipo:'duelo_desafiar',alvo:'kaz',aposta:{din:{SLT:50}}});const d1=r.corpo.duelo;
r=await ac({tipo:'duelo_desafiar',alvo:'tova'});T('vários desafios abertos ao mesmo tempo',r.corpo.ok,r.corpo);const d2=r.corpo.duelo;
r=await ac({tipo:'duelo_responder',id:d1,aceitar:true},CH2);T('Kaz aceita',r.corpo.ok&&/Quem desafiou começa/.test(r.corpo.msg),r.corpo);
r=await ac({tipo:'duelo_iniciar',id:d1},CH2);T('só quem desafiou começa',!r.corpo.ok);
r=await ac({tipo:'duelo_iniciar',id:d1,sala:'SALA99'});T('Dyuran começa a luta',r.corpo.ok&&Number.isInteger(r.corpo.seed),r.corpo);
r=await ac({tipo:'duelo_responder',id:d2,aceitar:true},CH3);r=await ac({tipo:'duelo_iniciar',id:d2});T('não começa outra luta com quem já está lutando',!r.corpo.ok,r.corpo);
esperaMin();
r=await ac({tipo:'duelo_resultado',id:d1,venc:'de',reg:['...']});T('resultado de duelo fica esperando a confirmação do outro',r.corpo.ok&&est().duelos.find(d=>d.id===d1).estado==='confirmar'&&sl('kaz').car.c.SLT===300,r.corpo);
r=await ac({tipo:'duelo_confirmar',id:d1,concordo:true});T('quem mandou não confirma o próprio resultado',!r.corpo.ok);
r=await ac({tipo:'duelo_confirmar',id:d1,concordo:false},CH2);T('Kaz contesta: o Mestre decide',r.corpo.ok&&est().duelos.find(d=>d.id===d1).estado==='contestado');
r=await acM({tipo:'duelo_resultado',id:d1,venc:'de'});T('Mestre decide o contestado: aposta paga',r.corpo.ok&&sl('kaz').car.c.SLT===250&&sl('dyuran').car.c.SLT===550,r.corpo);
// duelo confirmado
r=await ac({tipo:'duelo_iniciar',id:d2});esperaMin();r=await ac({tipo:'duelo_resultado',id:d2,venc:'a',noc:true});
r=await ac({tipo:'duelo_confirmar',id:d2,concordo:true},CH3);T('Tova confirma: vale, com nocaute',r.corpo.ok&&est().duelos.find(d=>d.id===d2).estado==='nocaute',r.corpo);
r=await ac({tipo:'duelo_saida',id:d2,saida:'roubar'},CH3);T('vencedora rouba o nocauteado',r.corpo.ok&&sl('dyuran').car.c.SLT===0&&sl('tova').car.c.SLT===750,r.corpo);
r=await acM({tipo:'luta_anular',id:d2});T('Mestre anula o duelo (inclui o roubo)',r.corpo.ok&&sl('dyuran').car.c.SLT===550&&sl('tova').car.c.SLT===200,[sl('dyuran').car.c,sl('tova').car.c]);
// ---- duelo contra NPC: espera o Mestre; o jogador conduz
r=await ac({tipo:'duelo_desafiar',alvo:'giroud'});const d3=r.corpo.duelo;T('desafio ao NPC espera o Mestre',r.corpo.ok&&est().duelos.find(d=>d.id===d3).estado==='pendente');
r=await ac({tipo:'duelo_iniciar',id:d3});T('não começa sem o Mestre aceitar',!r.corpo.ok);
await acM({tipo:'duelo_responder',id:d3,aceitar:true});r=await ac({tipo:'duelo_iniciar',id:d3});T('depois do Mestre, o jogador conduz a luta contra o NPC',r.corpo.ok,r.corpo);
esperaMin();r=await ac({tipo:'duelo_resultado',id:d3,venc:'de',reg:['x']});T('resultado contra NPC vale direto (com registro para o Mestre rever)',r.corpo.ok&&est().duelos.find(d=>d.id===d3).estado==='fim'&&est().duelos.find(d=>d.id===d3).porJog===1,r.corpo);
console.log(`lutas 1.2.117: ${ok} OK`);
