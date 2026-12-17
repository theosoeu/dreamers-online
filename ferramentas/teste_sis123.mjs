// 1.2.123 · erros automáticos, relatos ("Relatar problema") e backup/restauração da campanha inteira
import { atender } from '../src/banco.mjs';
const M = new Map();
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {} };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 300))); };
const req = (met, path, { h = {}, b, senha = S } = {}) => atender(store, senha, met, new URL('https://x.test' + path), n => h[n] || h[n.toLowerCase()] || '', b === undefined ? '' : JSON.stringify(b));
const HM = { 'X-Mestre': S };
// dados de campanha
await req('PUT', '/api/campanha/bee', { h: HM, b: { dados: { pts: { bee: 5 } } } });
r0: { const r = await req('POST', '/api/acessos/bee/gerar', { h: HM }); var cb = r.corpo.codigo; }
let r = await req('POST', '/api/login', { h: { 'CF-Connecting-IP': '3.3.3.3' }, b: { codigo: cb } }); const ch = r.corpo.chave;
r = await req('POST', '/api/sis/erro', { b: { tipo: 'erro', msg: 'TypeError: x is undefined', tela: 'Campanha › Hoje', v: '1.2.123', pilha: 'at f (a.js:1)' } });
T('qualquer aparelho registra erro', r.status === 200, r);
r = await req('POST', '/api/sis/erro', { h: { 'X-Chave': ch }, b: { tipo: 'erro', msg: 'TypeError: x is undefined', tela: 'Campanha › Hoje', v: '1.2.123' } });
r = await req('GET', '/api/sis/erro', { h: HM });
T('erro repetido vira contador (2) e guarda quem', r.corpo.erros.length === 1 && r.corpo.erros[0].n === 2 && (r.corpo.erros[0].quens || []).includes('bee'), r.corpo.erros);
r = await req('POST', '/api/sis/erro', { h: { 'X-Chave': ch }, b: { tipo: 'relato', txt: 'A carta sumiu da mão', tela: 'Luta', v: '1.2.123', log: ['a', 'b'] } });
T('relato com chave', r.status === 200, r);
r = await req('POST', '/api/sis/erro', { b: { tipo: 'relato', txt: '' } }); T('relato vazio é recusado', r.status === 400, r);
r = await req('GET', '/api/sis/erro'); T('jogador não lê a lista', r.status === 401, r);
r = await req('GET', '/api/sis/erro', { h: HM }); const rel = r.corpo.erros[0];
T('Mestre vê o relato primeiro, com quem mandou e o registro', rel.tipo === 'relato' && rel.quem === 'bee' && rel.log.length === 2, rel);
for (let i = 0; i < 230; i++) await req('POST', '/api/sis/erro', { b: { tipo: 'erro', msg: 'erro ' + i, tela: 't', v: '1' } });
r = await req('GET', '/api/sis/erro', { h: HM }); T('lista limitada a 200', r.corpo.erros.length === 200, r.corpo.erros.length);
r = await req('DELETE', '/api/sis/erro?id=' + r.corpo.erros[0].id, { h: HM }); r = await req('GET', '/api/sis/erro', { h: HM }); T('Mestre remove um', r.corpo.erros.length === 199);
r = await req('DELETE', '/api/sis/erro', { h: HM }); r = await req('GET', '/api/sis/erro', { h: HM }); T('Mestre limpa a lista', r.corpo.erros.length === 0);
// backup
M.set('ct:c0:i:time', { r: 1, v: { t0: 5 } }); M.set('ct:c0:s:bee', { rev: 1, d: { car: 10 } });
r = await req('GET', '/api/sis/backup'); T('backup só para o Mestre', r.status === 401);
r = await req('GET', '/api/sis/backup', { h: HM }); const bk = r.corpo.backup;
T('backup traz a campanha, as fichas e os códigos, sem registros de tentativas', bk.dreamers === 'backup' && bk.chaves['ct:c0:i:time'] && bk.chaves['p:bee'] && Object.keys(bk.chaves).some(k => k.startsWith('acesso:')) && !Object.keys(bk.chaves).some(k => k.startsWith('lim:') || k.startsWith('sys:')), Object.keys(bk.chaves));
// estraga e restaura
M.set('ct:c0:i:time', { r: 9, v: { t0: 999 } }); M.delete('ct:c0:s:bee'); M.set('ct:lixo:meta', { rev: 1 });
r = await req('POST', '/api/sis/restaurar', { h: HM, b: { backup: bk } }); T('restaurar sem confirmar é recusado', r.status === 400, r);
r = await req('POST', '/api/sis/restaurar', { h: HM, b: { backup: { x: 1 }, confirmar: 'RESTAURAR' } }); T('arquivo errado é recusado', r.status === 400, r);
r = await req('POST', '/api/sis/restaurar', { h: { 'X-Chave': ch }, b: { backup: bk, confirmar: 'RESTAURAR' } }); T('jogador não restaura', r.status === 401, r);
r = await req('POST', '/api/sis/restaurar', { h: HM, b: { backup: bk, confirmar: 'RESTAURAR' } });
T('restaura tudo como estava (revisão sobe para os aparelhos baixarem)', r.status === 200 && M.get('ct:c0:i:time').v.t0 === 5 && M.get('ct:c0:i:time').r === 10 && M.get('ct:c0:s:bee') && !M.has('ct:lixo:meta'), [r.corpo, M.get('ct:c0:i:time')]);
r = await req('GET', '/api/campanha/bee', { h: { 'X-Chave': ch } }); T('o código da Bee continua valendo depois da restauração', r.status === 200, r);
console.log(`sistema 1.2.123: ${ok} OK, ${falha} falha(s)`); process.exit(falha ? 1 : 0);
