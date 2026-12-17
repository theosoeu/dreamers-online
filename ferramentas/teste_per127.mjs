// 1.2.127 · testes de perícia valendo no jogo (bicos, Explorar, Pistas, opções de evento), marcas pelo Mestre, Ferido e hospedagem
import { atender } from '../src/banco.mjs';
import { rolar, pMod, fracBico } from '../src/pericia.mjs';
const M = new Map();
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {} };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 400))); };
const api = (met, path, b, h = {}) => atender(store, S, met, new URL('https://x.test' + path), n => h[n] || '', b === undefined ? '' : JSON.stringify(b));
const HM = { 'X-Mestre': S }, D = 24 * 3600e3, w0 = 900 * D + 9 * 3600e3;
// regra pura
const seq = a => { let i = 0; return () => a[i++ % a.length]; };
T('modificador: 0 → −3, 5 → 0, 8 → +1, 10 → +3', pMod(0) === -3 && pMod(5) === 0 && pMod(8) === 1 && pMod(10) === 3);
let r = rolar({ fi: { fo: 10 }, per: { c: { atl: 't' } } }, 'atl', 12, seq([0.1, 0.6])); T('talentosa rola 2d20 e fica com o maior', r.d.length === 2 && r.v === 13 && r.total === 16 && r.ok, r);
r = rolar({ fi: { fo: 0 }, per: { c: { atl: 'x' } } }, 'atl', 12, seq([0.9, 0.5, 0.95])); T('Negação rola 3d20 e fica com o menor', r.d.length === 3 && r.v === 11 && r.total === 8 && !r.ok, r);
T('bico: total 3 paga o piso, 18 o teto, a média fica no meio', fracBico(3) === 0 && fracBico(18) === 1 && fracBico(10.5) === 0.5);
// servidor
const eco = { moedas: { Salus: { cod: 'SLT', ref: .8, taxa: 2 } }, custo: { Salus: { alu: 600, ali: 300, tra: 300 } }, funcoes: [], rcfg: { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'x' }], mult: [1] } };
await api('PUT', '/api/ct/c0', { itens: { time: { base: w0, lastSync: Date.now(), rate: 0 }, eco, hosp: { est: [{ id: 'h1', nome: 'Pousada', cidade: 'carcosa', preco: 1 }], stay: [] } } }, HM);
await api('PUT', '/api/campanha/forte', { dados: { pts: 3, fi: { fo: 10, sa: 10, in: 10 }, per: { c: { atl: 't', per: 't', inv: 't' } } } }, HM);
await api('PUT', '/api/campanha/fraco', { dados: { pts: 3, fi: { fo: 0, sa: 0, in: 0 }, per: { c: { atl: 'x', per: 'x', inv: 'x' } } } }, HM);
const fat = { car: { c: { SLT: 1000 }, ext: [] }, loc: 'carcosa', rep: { Salus: 50 }, viag: [], inv: { bag: true, items: [], next: 1 } };
await api('PUT', '/api/ct/c0/p', { forcar: true, fatias: { forte: { v: fat }, fraco: { v: fat } } }, HM);
const chave = async (id, ip) => { const c = (await api('POST', '/api/acessos/' + id + '/gerar', undefined, HM)).corpo.codigo; return { 'X-Chave': (await api('POST', '/api/login', { codigo: c }, { 'CF-Connecting-IP': ip })).corpo.chave }; };
const HF = await chave('forte', '7.7.7.1'), HW = await chave('fraco', '7.7.7.2');
const ac = (b, h) => api('POST', '/api/ct/c0/acao', b, h).then(x => x.corpo), sf = id => M.get('ct:c0:s:' + id).v, cheio = id => { const c = M.get('ct:c0:s:' + id); M.set('ct:c0:s:' + id, { ...c, v: { ...c.v, acoes: { n: 6, dia: 901 } } }); };
let gF = 0, gW = 0, n = 0;
for (let i = 0; i < 12; i++) { cheio('forte'); cheio('fraco'); const a = await ac({ tipo: 'trabalhar', modo: 'bico', bico: 'carga' }, HF), b = await ac({ tipo: 'trabalhar', modo: 'bico', bico: 'carga' }, HW); if (a.ok && b.ok) { gF += a.ganho; gW += b.ganho; n++; } if (i === 0) T('o bico mostra o teste de Atletismo', /Atletismo \(Força \+3, talentosa\)/.test(a.msg) && a.teste && a.teste.k === 'atl', a); }
const dv = 40; T('o forte ganha bem mais no bico de carga que o fraco (12 turnos)', n === 12 && gF / n > dv * 0.36 && gW / n < dv * 0.3 && gF > gW * 1.6, { mediaForte: gF / n, mediaFraco: gW / n });
cheio('forte'); r = await ac({ tipo: 'explorar' }, HF); T('Explorar mostra o teste de Percepção', r.ok && r.testes && r.testes[0].k === 'per' && /Percepção/.test(r.msg), r);
// Pistas: força o resultado pista
await api('PUT', '/api/ct/c0', { forcar: true, itens: { eco: { ...eco, rol: { peso: { pista: 1 }, moeda: { min: .1, max: .3 }, achados: [{ n: 'x', p: 1, v: 1 }], nada: ['n'], noticia: ['n'], encontro: ['e'], pista: ['Um sino toca sozinho de madrugada.'] } } } }, HM);
let pist = 0; for (let i = 0; i < 6; i++) { cheio('forte'); r = await ac({ tipo: 'explorar' }, HF); if (/Pistas/.test(r.msg)) pist++; }
T('pista + Investigação passa: ganha a marca Pistas', (sf('forte').marca || {}).Pistas >= 3 && pist >= 3, [sf('forte').marca, pist]);
let pw = 0; for (let i = 0; i < 4; i++) { cheio('fraco'); r = await ac({ tipo: 'explorar' }, HW); if (/Pistas \(/.test(r.msg)) pw++; } T('o fraco quase nunca junta pistas', pw <= 1, pw);
// opção de evento com teste
await api('PUT', '/api/ct/c0', { forcar: true, itens: { eco, evt: { cfg: { chance: 100 }, lista: [{ id: 'muro', nome: 'O muro', txt: 'Um muro alto.', ativo: true, peso: 1, cond: {}, op: [{ txt: 'Escalar', teste: { sk: 'atl', cd: 12 }, ok: { txt: 'Lá em cima.', ef: { din: 10 } }, falha: { txt: 'Escorrega.', ef: { marca: [{ k: 'Ferido', d: 1 }] } } }] }] } } }, HM);
cheio('forte'); r = await ac({ tipo: 'explorar' }, HF); T('a opção mostra o teste (Atletismo, CD 12)', r.evento && r.evento.op[0].teste && r.evento.op[0].teste.nome === 'Atletismo' && r.evento.op[0].teste.cd === 12, r);
r = await ac({ tipo: 'evento_escolher', i: 0 }, HF); T('o forte escala: o teste decide, não a chance', r.ok && r.teste && r.teste.k === 'atl' && (r.deu === r.teste.ok) && /Atletismo/.test(r.msg), r);
let fer = 0; for (let i = 0; i < 4; i++) { cheio('fraco'); await ac({ tipo: 'explorar' }, HW); const x = await ac({ tipo: 'evento_escolher', i: 0 }, HW); if (x.ok && !x.deu) fer++; }
T('o fraco cai e fica Ferido', fer >= 3 && (sf('fraco').marca || {}).Ferido >= 3, [fer, sf('fraco').marca]);
// luta: Ferido vai junto
{ const st = M.get('ct:c0:d') || { seq: 0, duelos: [], pes: [], ativos: [] }; st.duelos = [{ id: 'd1', de: 'fraco', a: 'forte', cid: 'carcosa', pais: 'Salus', aposta: { din: {}, rep: 0 }, itens: { fraco: [], forte: [] }, estado: 'aceito', t: w0, exp: w0 + 5 * D, log: [] }]; M.set('ct:c0:d', st); }
r = await ac({ tipo: 'duelo_iniciar', id: 'd1', sala: 'ABCD' }, HW); T('o começo da luta diz quantos ferimentos cada um leva (máx. 3)', r.ok && r.eqps.fraco.ferido === 3 && r.eqps.forte.ferido === Math.min(3, +((sf('forte').marca || {}).Ferido || 0)), r);
// Mestre muda marca
const f0 = +((sf('forte').marca || {}).Ferido || 0); r = await ac({ tipo: 'marca_ajuste', pj: 'forte', k: 'Ferido', d: 2 }, HM); T('o Mestre põe uma marca', r.ok && sf('forte').marca.Ferido === f0 + 2, r);
r = await ac({ tipo: 'marca_ajuste', pj: 'forte', k: 'Ferido', d: 1 }, HF); T('jogador não muda marca', !r.ok);
// hospedagem trata
cheio('fraco'); r = await ac({ tipo: 'hospedar', eid: 'h1', noites: 1 }, HW); T('hospedagem trata os ferimentos', r.ok && /ferimentos/.test(r.msg) && !(sf('fraco').marca || {}).Ferido, [r, sf('fraco').marca]);
console.log(`pericia 1.2.127: ${ok} OK, ${falha} falha(s)`); process.exit(falha ? 1 : 0);
