// 1.2.125 · eventos do Explorar escritos pelo Mestre e sorteados pelo servidor
import { atender } from '../src/banco.mjs';
import { evPode, turnoDe } from '../src/eventos.mjs';
const M = new Map();
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {} };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 400))); };
const api = (met, path, b, h = {}) => atender(store, S, met, new URL('https://x.test' + path), n => h[n] || '', b === undefined ? '' : JSON.stringify(b));
const HM = { 'X-Mestre': S }, D = 24 * 3600e3, w0 = 900 * D + 9 * 3600e3;
const eco = { moedas: { Salus: { cod: 'SLT', ref: .8, taxa: 2 } }, custo: { Salus: { alu: 600, ali: 300, tra: 300 } }, funcoes: [], rcfg: { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'x' }], mult: [1] } };
const ev = (o) => ({ ativo: true, peso: 1, cond: {}, ef: {}, ...o });
let evt = { cfg: { chance: 100 }, lista: [
  ev({ id: 'e1', nome: 'Beco de Carcosa', txt: 'Um velho te oferece um mapa.', cond: { cid: ['carcosa'], repMin: 60 }, ef: { din: 20, item: { n: 'Mapa rasgado', p: .1, v: .1, q: 1 }, marca: [{ k: 'Mapa', d: 1 }] } }),
  ev({ id: 'e2', nome: 'Só em Kouda', txt: 'x', cond: { cid: ['kouda'] } })] };
let r = await api('PUT', '/api/ct/c0', { itens: { time: { base: w0, lastSync: Date.now(), rate: 0 }, eco, evt } }, HM);
T('Mestre grava eventos (item privado evt)', r.status === 200, r);
const fat = { car: { c: { SLT: 100 }, ext: [] }, loc: 'carcosa', rep: { Salus: 50 }, viag: [], inv: { bag: true, items: [], next: 1 } };
await api('PUT', '/api/ct/c0/p', { forcar: true, fatias: { dyuran: { v: fat } } }, HM);
const cd = (await api('POST', '/api/acessos/dyuran/gerar', undefined, HM)).corpo.codigo, ch = (await api('POST', '/api/login', { codigo: cd }, { 'CF-Connecting-IP': '9.9.9.9' })).corpo.chave, HJ = { 'X-Chave': ch };
r = await api('GET', '/api/ct/c0', undefined, HJ); T('jogador não recebe o item dos eventos', r.status === 200 && !(r.corpo.itens || {}).evt, Object.keys(r.corpo.itens || {}));
const sf = () => M.get('ct:c0:s:dyuran').v;
r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ);
T('reputação 50 < 60: o evento não acontece (Explorar normal)', r.corpo.ok && r.corpo.tipo !== 'evento', r.corpo);
M.set('ct:c0:s:dyuran', { ...M.get('ct:c0:s:dyuran'), v: { ...sf(), rep: { Salus: 70 } } });
const sA = sf().car.c.SLT;
r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ);
T('reputação 70 em Carcosa: o evento acontece', r.corpo.ok && r.corpo.tipo === 'evento' && /mapa/.test(r.corpo.txt), r.corpo);
T('efeitos: +20 SLT, item devolvido ao aparelho e marca gravada', Math.abs(sf().car.c.SLT - sA - 20) < .005 && r.corpo.item && r.corpo.item.n === 'Mapa rasgado' && sf().marca.Mapa === 1, [sf().car.c, r.corpo.item, sf().marca]);
T('o diário do dia conta o evento', /Beco de Carcosa/.test(sf().acoes.diario[0].txt), sf().acoes.diario[0]);
// evento com opções e marca como condição; "sempre"
evt.lista.push(ev({ id: 'e3', nome: 'O mapa leva a um porão', txt: 'O mapa aponta um porão trancado.', sempre: true, cond: { cid: ['carcosa'], marca: [{ k: 'Mapa', min: 1 }], unico: true },
  op: [{ txt: 'Arrombar a porta', chance: 100, ok: { txt: 'Lá dentro, um baú.', ef: { din: 50, marca: [{ k: 'Mapa', d: -1 }, { k: 'Porão', d: 1 }] } }, falha: { txt: 'Alarme!', ef: { rep: -5 } } },
       { txt: 'Ir embora', chance: 100, ok: { txt: 'Você deixa para outro dia.' } }] }));
await api('PUT', '/api/ct/c0', { forcar: true, itens: { evt } }, HM);
r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ);
T('"sempre": com a marca Mapa, o evento de continuação vem na hora, com opções', r.corpo.tipo === 'evento' && r.corpo.evento.op.length === 2 && sf().evp && sf().evp.id === 'e3', r.corpo);
T('a resposta já traz a escolha pendente (v.evp)', r.corpo.v && r.corpo.v.evp && r.corpo.v.evp.op[0].txt === 'Arrombar a porta', r.corpo.v);
const n0 = sf().acoes.n;
r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ); T('com escolha pendente não dá para explorar (e não gasta Ação)', !r.corpo.ok && sf().acoes.n === n0, [r.corpo, sf().acoes.n, n0]);
const sB = sf().car.c.SLT;
r = await api('POST', '/api/ct/c0/acao', { tipo: 'evento_escolher', i: 0 }, HJ);
T('escolher "Arrombar": sucesso, +50 e as marcas mudam', r.corpo.ok && r.corpo.deu && /baú/.test(r.corpo.txt) && Math.abs(sf().car.c.SLT - sB - 50) < .005 && !sf().marca.Mapa && sf().marca['Porão'] === 1 && !sf().evp, [r.corpo, sf().marca, sf().car.c]);
T('escolher não gasta Ação', sf().acoes.n === n0);
r = await api('POST', '/api/ct/c0/acao', { tipo: 'evento_escolher', i: 0 }, HJ); T('sem evento pendente, escolher dá erro', !r.corpo.ok);
M.set('ct:c0:s:dyuran', { ...M.get('ct:c0:s:dyuran'), v: { ...sf(), acoes: { n: 6, dia: 901 } } });
r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ);
T('"uma vez por personagem": o porão não volta (e sem a marca Mapa também não)', r.corpo.ok && (r.corpo.tipo !== 'evento' || r.corpo.evento.nome !== 'O mapa leva a um porão'), r.corpo);
// funções puras
const x = { eu: 'dyuran', fat: { loc: 'carcosa', marca: { A: 2 }, evh: { e9: { n: 1, w: w0 } } }, w: w0, pais: 'Salus', rep: 50 };
T('turnos: 9h é manhã, 20h é noite, 3h é madrugada', turnoDe(w0) === 'manha' && turnoDe(900 * D + 20 * 3600e3) === 'noite' && turnoDe(900 * D + 3 * 3600e3) === 'madrugada');
T('condição de turno', evPode({ id: 'a', cond: { turno: ['manha'] } }, x) && !evPode({ id: 'a', cond: { turno: ['noite'] } }, x));
T('condição de país e de personagem', evPode({ id: 'a', cond: { pais: ['Salus'], quem: ['dyuran'] } }, x) && !evPode({ id: 'a', cond: { quem: ['kaz'] } }, x));
T('marca entre mínimo e máximo', evPode({ id: 'a', cond: { marca: [{ k: 'A', min: 2, max: 3 }] } }, x) && !evPode({ id: 'a', cond: { marca: [{ k: 'A', min: 3 }] } }, x) && evPode({ id: 'a', cond: { marca: [{ k: 'B', max: 0 }] } }, x));
T('intervalo em dias desde a última vez', !evPode({ id: 'e9', cond: { espera: 2 } }, x) && evPode({ id: 'e9', cond: { espera: 2 } }, { ...x, w: w0 + 3 * D }));
T('evento desligado não acontece', !evPode({ id: 'a', ativo: false, cond: {} }, x));
// chance 0: nunca (a não ser "sempre")
evt = { cfg: { chance: 0 }, lista: [ev({ id: 'z', nome: 'Z', txt: 'z' })] }; await api('PUT', '/api/ct/c0', { forcar: true, itens: { evt } }, HM);
let qt = 0; for (let i = 0; i < 3; i++) { M.set('ct:c0:s:dyuran', { ...M.get('ct:c0:s:dyuran'), v: { ...sf(), acoes: { n: 6, dia: 901 } } }); r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ); if (r.corpo.tipo === 'evento') qt++; }
T('chance geral 0%: nenhum evento comum acontece', qt === 0);
// dinheiro negativo não deixa o saldo abaixo de zero
evt = { cfg: { chance: 100 }, lista: [ev({ id: 'roubo', nome: 'Batedor de carteira', txt: 'Levaram sua carteira.', ef: { din: -9999 } })] }; await api('PUT', '/api/ct/c0', { forcar: true, itens: { evt } }, HM);
M.set('ct:c0:s:dyuran', { ...M.get('ct:c0:s:dyuran'), v: { ...sf(), acoes: { n: 6, dia: 901 } } });
r = await api('POST', '/api/ct/c0/acao', { tipo: 'explorar' }, HJ); T('perda de dinheiro para no zero', r.corpo.tipo === 'evento' && sf().car.c.SLT === 0, [r.corpo, sf().car.c]);
// o aparelho do jogador e o do Mestre gravam a fatia sem apagar marcas e eventos
M.set('ct:c0:s:dyuran', { ...M.get('ct:c0:s:dyuran'), v: { ...sf(), marca: { 'Porão': 2 }, evh: { e1: { n: 1, w: w0 } }, evp: { id: 'e3', ate: w0 + 9 * D, op: [] } } });
let cur = M.get('ct:c0:s:dyuran'); r = await api('PUT', '/api/ct/c0/p/dyuran', { base: cur.r, v: { inv: { bag: true, items: [], next: 1 }, car: {}, loc: 'carcosa' } }, HJ);
T('jogador grava o inventário sem apagar marcas, histórico e escolha pendente', r.status === 200 && sf().marca['Porão'] === 2 && sf().evh.e1 && sf().evp, [r.status, sf().marca, sf().evh]);
cur = M.get('ct:c0:s:dyuran'); r = await api('PUT', '/api/ct/c0/p', { fatias: { dyuran: { base: cur.r, v: { car: { c: { SLT: 5 } }, loc: 'carcosa' } } } }, HM);
T('Mestre envia a fatia (lote) sem apagar as marcas', r.status === 200 && sf().marca['Porão'] === 2 && sf().evp, [r.corpo, sf().marca]);
cur = M.get('ct:c0:s:dyuran'); r = await api('PUT', '/api/ct/c0/p/dyuran', { base: cur.r, v: { car: { c: { SLT: 6 } }, loc: 'carcosa' } }, HM);
T('Mestre envia a fatia (uma) sem apagar as marcas', r.status === 200 && sf().marca['Porão'] === 2, [r.corpo, sf().marca]);
console.log(`eventos 1.2.125: ${ok} OK, ${falha} falha(s)`); process.exit(falha ? 1 : 0);
