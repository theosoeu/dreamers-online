// 1.2.126 · dois espaços: Fardo e ferramenta onírica; um traje; a luta da campanha leva o equipado
import { atender } from '../src/banco.mjs';
const M = new Map();
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {} };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 400))); };
const api = (met, path, b, h = {}) => atender(store, S, met, new URL('https://x.test' + path), n => h[n] || '', b === undefined ? '' : JSON.stringify(b));
const HM = { 'X-Mestre': S }, D = 24 * 3600e3, w0 = 900 * D + 9 * 3600e3;
const eco = { moedas: { Salus: { cod: 'SLT', ref: .8, taxa: 2 } }, custo: { Salus: { alu: 600, ali: 300, tra: 300 } }, funcoes: [], rcfg: { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'x' }], mult: [1] } };
await api('PUT', '/api/ct/c0', { itens: { time: { base: w0, lastSync: Date.now(), rate: 0 }, eco } }, HM);
for (const id of ['dyuran', 'kaz']) await api('PUT', '/api/campanha/' + id, { dados: { pts: 3, fard: id === 'dyuran' ? ['Peso do Mundo'] : [] } }, HM);
const fat = { car: { c: { SLT: 5000 }, ext: [] }, loc: 'carcosa', rep: { Salus: 50 }, viag: [], inv: { bag: true, items: [{ id: 7, n: 'Lanterna dos sonhos', p: .5, v: .5, q: 1, loc: 'g' }], next: 8 } };
await api('PUT', '/api/ct/c0/p', { forcar: true, fatias: { dyuran: { v: fat }, kaz: { v: { ...fat, inv: null } } } }, HM);
const chave = async id => { const c = (await api('POST', '/api/acessos/' + id + '/gerar', undefined, HM)).corpo.codigo; return { 'X-Chave': (await api('POST', '/api/login', { codigo: c }, { 'CF-Connecting-IP': '8.8.8.' + id.length })).corpo.chave }; };
const HD = await chave('dyuran'), HK = await chave('kaz');
const ac = (b, h = HD) => api('POST', '/api/ct/c0/acao', b, h).then(r => r.corpo), sf = id => M.get('ct:c0:s:' + id).v;
let r = await ac({ tipo: 'equipar', slot: 'cabeca', n: 'x' }); T('só existem os espaços fardo e ferr', !r.ok, r);
r = await ac({ tipo: 'equipar', slot: 'fardo', n: 'Fardo de outro' }); T('não equipa Fardo que não é seu', !r.ok && /não é seu/.test(r.erro), r);
r = await ac({ tipo: 'equipar', slot: 'fardo', n: 'Peso do Mundo' }); T('equipa um Fardo desbloqueado', r.ok && sf('dyuran').eqp.fardo === 'Peso do Mundo', r);
r = await ac({ tipo: 'equipar', slot: 'fardo', n: 'Primeiro Fardo', base: true }); T('o primeiro Fardo (do pacote) entra com base', r.ok && sf('dyuran').eqp.fardo === 'Primeiro Fardo', r);
r = await ac({ tipo: 'equipar', slot: 'ferr', iid: 99 }); T('ferramenta precisa estar no inventário', !r.ok, r);
r = await ac({ tipo: 'equipar', slot: 'ferr', iid: 7 }); T('equipa a ferramenta onírica', r.ok && sf('dyuran').eqp.ferr.n === 'Lanterna dos sonhos', r);
r = await ac({ tipo: 'equipar', slot: 'fardo', n: 'x' }, HM); T('o Mestre não equipa pelo jogador', !r.ok);
// traje
r = await ac({ tipo: 'roupa_comprar', tier: 'fina', nome: 'Casaco' }); const r1 = r.rid; T('roupa sem posição do corpo', r.ok, r);
r = await ac({ tipo: 'roupa_comprar', tier: 'boa', nome: 'Vestido' }); const r2 = r.rid;
await ac({ tipo: 'roupa_vestir', rid: r1 }); await ac({ tipo: 'roupa_vestir', rid: r2 }); T('vestir troca o traje (um só)', sf('dyuran').eqp.traje === r2 && sf('dyuran').eqp.fardo === 'Primeiro Fardo' && sf('dyuran').eqp.ferr, sf('dyuran').eqp);
r = await ac({ tipo: 'roupa_tirar' }); T('tirar o traje não mexe no Fardo nem na ferramenta', r.ok && !sf('dyuran').eqp.traje && sf('dyuran').eqp.fardo && sf('dyuran').eqp.ferr, sf('dyuran').eqp);
// luta: quem luta leva o equipado
{ const st = M.get('ct:c0:d') || { seq: 0, duelos: [], pes: [], ativos: [] }; st.duelos = [{ id: 'd1', de: 'dyuran', a: 'kaz', cid: 'carcosa', pais: 'Salus', aposta: { din: {}, rep: 0 }, itens: { dyuran: [], kaz: [] }, estado: 'aceito', t: w0, exp: w0 + 5 * D, log: [] }]; M.set('ct:c0:d', st); }
r = await ac({ tipo: 'duelo_iniciar', id: 'd1', sala: 'ABCD' });
T('começar o duelo devolve o equipado de cada um', r.ok && r.eqps && r.eqps.dyuran.fardo === 'Primeiro Fardo' && r.eqps.dyuran.ferr.n === 'Lanterna dos sonhos' && r.eqps.kaz && r.eqps.kaz.fardo === null && r.fdLuta === true, r);
// desequipar
r = await ac({ tipo: 'desequipar', slot: 'ferr' }); T('guardar a ferramenta', r.ok && !sf('dyuran').eqp.ferr, r);
r = await ac({ tipo: 'desequipar', slot: 'ferr' }); T('guardar de novo avisa que não há nada', !r.ok);
// Mestre pode desligar "só o Fardo equipado" na luta
await api('PUT', '/api/ct/c0', { forcar: true, itens: { eqp: { fardoLuta: false } } }, HM);
{ const st = M.get('ct:c0:d'); st.duelos[0].estado = 'aceito'; M.set('ct:c0:d', st); }
r = await ac({ tipo: 'duelo_iniciar', id: 'd1', sala: 'ABCE' }); T('com a opção desligada a luta avisa fdLuta false', r.ok && r.fdLuta === false, r);
// entregar o Fardo equipado tira do espaço
await ac({ tipo: 'equipar', slot: 'fardo', n: 'Peso do Mundo' });
await ac({ tipo: 'confianca', sobre: 'kaz', v: 90 });
{ const st = M.get('ct:c0:d'); st.duelos[0].estado = 'fim'; M.set('ct:c0:d', st); }
r = await ac({ tipo: 'fardo_entregar', para: 'kaz', n: 'Peso do Mundo' }); T('entregar o Fardo equipado tira ele do espaço', r.ok && !sf('dyuran').eqp.fardo, [r, sf('dyuran').eqp]);
console.log(`equipamento 1.2.126: ${ok} OK, ${falha} falha(s)`); process.exit(falha ? 1 : 0);
