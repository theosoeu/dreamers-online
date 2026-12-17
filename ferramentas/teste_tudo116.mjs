// 1.2.116 · tudo no servidor: qualquer personagem (NPCs, Apotecário…), devaneios trancados só pelo Mestre, dados gerais e do Mestre, CT itn/boll
import { atender } from '../src/banco.mjs';
const M = new Map();
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {} };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 300))); };
const req = (met, path, { h = {}, b, senha = S } = {}) => atender(store, senha, met, new URL('https://x.test' + path), n => h[n] || h[n.toLowerCase()] || '', b === undefined ? '' : JSON.stringify(b));
const HM = { 'X-Mestre': S };
// personagens fora da lista antiga
for (const id of ['giroud', 'jimmy', 'damiao', 'apotecario', 'ras']) { const r = await req('PUT', '/api/campanha/' + id, { h: HM, b: { dados: { pts: { [id]: 3 } } } }); T('Mestre grava ' + id, r.status === 200, r); }
let r = await req('GET', '/api/campanha'); T('lista devolve os novos', ['giroud', 'jimmy', 'damiao', 'apotecario', 'ras'].every(i => r.corpo.pers[i]), Object.keys(r.corpo.pers));
r = await req('PUT', '/api/campanha/giroud', { b: { dados: {} } }); T('sem login não grava NPC', r.status === 401, r);
r = await req('PUT', '/api/campanha/1x', { h: HM, b: { dados: {} } }); T('id inválido: 404', r.status === 404, r);
r = await req('PUT', '/api/campanha/geral', { h: HM, b: { dados: {} } }); T('"geral" não é personagem (rota própria)', r.status === 200 && r.corpo.rev === 1, r);
// Apotecário entra com código e grava a própria fatia e a área privada
r = await req('POST', '/api/acessos/apotecario/gerar', { h: HM }); const ca = r.corpo.codigo;
r = await req('POST', '/api/login', { h: { 'CF-Connecting-IP': '2.2.2.2' }, b: { codigo: ca } }); const ch = r.corpo.chave;
T('Apotecário entra com código', r.status === 200 && r.corpo.id === 'apotecario', r);
const ant = (await req('GET', '/api/campanha/apotecario')).corpo.fatia;
r = await req('PUT', '/api/campanha/apotecario', { h: { 'X-Chave': ch }, b: { dados: { pts: { apotecario: 9 }, per: { c: { Furtividade: 't' } } }, base: ant.rev } });
T('Apotecário grava a própria fatia (com perícias)', r.status === 200, r);
r = await req('PUT', '/api/campanha/jimmy', { h: { 'X-Chave': ch }, b: { dados: {} } }); T('Apotecário não grava outro', r.status === 401, r);
r = await req('PUT', '/api/campanha/apotecario/priv', { h: { 'X-Chave': ch }, b: { dados: { inv: { r: 1, notas: '', it: [] } }, base: 0 } });
T('Apotecário tem área privada (inventário)', r.status === 200, r);
r = await req('GET', '/api/campanha/priv', { h: HM }); T('Mestre vê a área privada do Apotecário', r.status === 200 && r.corpo.privs.apotecario && 'apotecario' in r.corpo.estado, r.corpo.estado);
// devaneios trancados: só o Mestre muda
let f = (await req('GET', '/api/campanha/apotecario')).corpo.fatia;
r = await req('PUT', '/api/campanha/apotecario', { h: HM, b: { dados: { ...f.dados, dvl: ['Túnel'] }, base: f.rev } }); T('Mestre tranca devaneio', r.status === 200, r);
f = (await req('GET', '/api/campanha/apotecario')).corpo.fatia;
r = await req('PUT', '/api/campanha/apotecario', { h: { 'X-Chave': ch }, b: { dados: { ...f.dados, dvl: [] }, base: f.rev } });
f = (await req('GET', '/api/campanha/apotecario')).corpo.fatia;
T('jogador não destranca (o servidor mantém o do Mestre)', r.status === 200 && JSON.stringify(f.dados.dvl) === '["Túnel"]', f.dados);
r = await req('PUT', '/api/campanha/apotecario', { h: { 'X-Chave': ch }, b: { dados: { pts: { apotecario: 1 } }, base: f.rev } });
f = (await req('GET', '/api/campanha/apotecario')).corpo.fatia;
T('jogador que não manda dvl também não apaga', JSON.stringify(f.dados.dvl) === '["Túnel"]', f.dados);
// geral (público) e mdados (Mestre)
r = await req('GET', '/api/campanha/geral'); T('geral: todos leem', r.status === 200 && r.corpo.rev === 1, r);
r = await req('PUT', '/api/campanha/geral', { h: { 'X-Chave': ch }, b: { dados: { camps: {} } } }); T('geral: jogador não grava', r.status === 401, r);
r = await req('PUT', '/api/campanha/geral', { h: HM, b: { dados: { camps: { a: 'c1', l: [{ id: 'c0', nome: 'Teste' }, { id: 'c1', nome: 'Real' }] } }, base: 1 } });
T('geral: Mestre grava a lista de campanhas', r.status === 200 && r.corpo.rev === 2, r);
r = await req('PUT', '/api/campanha/geral', { h: HM, b: { dados: { camps: {} }, base: 1 } }); T('geral: base velha dá 409 com os dados do servidor', r.status === 409 && r.corpo.dados.camps.a === 'c1', r);
r = await req('GET', '/api/campanha/mdados'); T('mdados: só o Mestre lê', r.status === 401, r);
r = await req('GET', '/api/campanha/mdados', { h: { 'X-Chave': ch } }); T('mdados: jogador não lê', r.status === 401, r);
r = await req('PUT', '/api/campanha/mdados', { h: HM, b: { dados: { fg: { fg1: { nome: 'Guarda' } }, estN: 1 }, base: 0 } }); T('mdados: Mestre grava figurantes', r.status === 200, r);
r = await req('GET', '/api/campanha/mdados', { h: HM }); T('mdados: Mestre lê', r.status === 200 && r.corpo.dados.fg.fg1.nome === 'Guarda', r);
r = await req('PUT', '/api/campanha/mdados', { h: HM, b: { dados: { x: 'a'.repeat(700000) } } }); T('mdados: limite de tamanho', r.status === 413, r.status);
// CT: itn (Mestre) e boll (público); fatia CT de personagem novo
r = await req('PUT', '/api/ct/c1', { h: HM, b: { base: 0, itens: { itn: { itens: [1] }, boll: { cfg: { taxa: 1 } } } } }); T('CT: Mestre envia catálogo e Bolsa', r.status === 200, r);
r = await req('GET', '/api/ct/c1?desde=0', { h: { 'X-Chave': ch } }); T('CT: jogador recebe a Bolsa e não o catálogo', r.status === 200 && r.corpo.itens.boll && !r.corpo.itens.itn, Object.keys(r.corpo.itens || {}));
r = await req('PUT', '/api/ct/c1/p/apotecario', { h: { 'X-Chave': ch }, b: { base: 0, v: { car: { c: { SLT: 0 } } } } }); T('CT: Apotecário grava a própria fatia', r.status === 200, r);
console.log(`${ok} OK, ${falha} FALHA`); process.exit(falha ? 1 : 0);
