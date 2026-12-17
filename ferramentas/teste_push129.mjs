// 1.2.129 · avisos no celular: chave VAPID, inscrição, cifra (RFC 8291, conferida com o exemplo da RFC), assinatura e gatilhos das ações
import { atender } from '../src/banco.mjs';
import { cifra, b64u, ub64 } from '../src/avisos.mjs';
const cs = crypto.subtle, te = new TextEncoder(), td = new TextDecoder();
const M = new Map(); const pend = [];
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {}, depois: p => pend.push(p) };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 400))); };
const api = (met, path, b, h = {}) => atender(store, S, met, new URL('https://x.test' + path), n => h[n] || '', b === undefined ? '' : JSON.stringify(b));
const HM = { 'X-Mestre': S }, D = 24 * 3600e3, w0 = 900 * D + 9 * 3600e3;
// exemplo da RFC 8291 (seção 5)
const rfc = await cifra('When I grow up, I want to be a watermelon', 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', 'BTBZMqHH6r4Tts7J_aSIgg', { pub: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', priv: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw', sal: 'DGv6ra1nlYgDCS1FRnbzlw' });
T('cifra igual ao exemplo da RFC 8291', b64u(rfc) === 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
// um "celular" de mentira: par ECDH + auth, decifra como o navegador
async function celular(endpoint) { const kp = await cs.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = new Uint8Array(await cs.exportKey('raw', kp.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
  return { sub: { endpoint, keys: { p256dh: b64u(pub), auth: b64u(auth) } }, async abre(body) { body = new Uint8Array(body); const sal = body.slice(0, 16), asPub = body.slice(21, 86), ct = body.slice(86);
    const hk = async (s, i, info, l) => new Uint8Array(await cs.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: s, info }, await cs.importKey('raw', i, 'HKDF', false, ['deriveBits']), l * 8));
    const ecdh = new Uint8Array(await cs.deriveBits({ name: 'ECDH', public: await cs.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, kp.privateKey, 256));
    const cat = (...a) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let k = 0; a.forEach(x => { o.set(x, k); k += x.length; }); return o; };
    const ikm = await hk(auth, ecdh, cat(te.encode('WebPush: info\0'), pub, asPub), 32), cek = await hk(sal, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), n = await hk(sal, ikm, te.encode('Content-Encoding: nonce\0'), 12);
    const pt = new Uint8Array(await cs.decrypt({ name: 'AES-GCM', iv: n }, await cs.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), ct)); return JSON.parse(td.decode(pt.slice(0, pt.length - 1))); } }; }
const env = []; let resposta = 201; globalThis.fetch = async (u, o) => { env.push({ u, o }); return { status: resposta }; };
const espera = async () => { await Promise.all(pend.splice(0)); };
let r = await api('GET', '/api/push/chave'); const pubV = r.corpo.chave; T('chave pública VAPID (65 bytes)', r.status === 200 && ub64(pubV).length === 65, r);
r = await api('GET', '/api/push/chave'); T('a chave não muda', r.corpo.chave === pubV);
const eco = { moedas: { Salus: { cod: 'SLT', ref: .8, taxa: 2 } }, custo: { Salus: { alu: 600, ali: 300, tra: 300 } }, funcoes: [], rcfg: { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'x' }], mult: [1] } };
await api('PUT', '/api/ct/c0', { itens: { time: { base: w0, lastSync: Date.now(), rate: 0 }, eco, des: { npcs: { giroud: { cid: 'carcosa' } } } } }, HM);
for (const id of ['dyuran', 'kaz']) await api('PUT', '/api/campanha/' + id, { dados: { pts: 3, fi: { co: 3, ag: 3, fo: 5, st: 3, in: 4, sa: 4 } } }, HM);
const fat = { car: { c: { SLT: 500 }, ext: [] }, loc: 'carcosa', rep: { Salus: 50 }, viag: [], inv: { bag: true, items: [], next: 1 } };
await api('PUT', '/api/ct/c0/p', { forcar: true, fatias: { dyuran: { v: fat }, kaz: { v: fat } } }, HM);
const chave = async (id, ip) => { const c = (await api('POST', '/api/acessos/' + id + '/gerar', undefined, HM)).corpo.codigo; return { 'X-Chave': (await api('POST', '/api/login', { codigo: c }, { 'CF-Connecting-IP': ip })).corpo.chave }; };
const HD = await chave('dyuran', '6.6.6.1'), HK = await chave('kaz', '6.6.6.2');
const cK = await celular('https://push.exemplo/kaz'), cM = await celular('https://push.exemplo/mestre'), cD = await celular('https://push.exemplo/dyuran');
r = await api('POST', '/api/push/inscrever', { sub: cK.sub }); T('sem código não inscreve', r.status === 401);
r = await api('POST', '/api/push/inscrever', { sub: { endpoint: 'http://x', keys: {} } }, HK); T('inscrição inválida é recusada', r.status === 400);
r = await api('POST', '/api/push/inscrever', { sub: cK.sub }, HK); T('Kaz ativa os avisos', r.status === 200 && M.get('push:sub:kaz').length === 1, r);
await api('POST', '/api/push/inscrever', { sub: cM.sub }, HM); await api('POST', '/api/push/inscrever', { sub: cD.sub }, HD);
T('o Mestre fica como "mestre"', M.get('push:sub:mestre').length === 1);
// gatilhos
r = await api('POST', '/api/ct/c0/acao', { tipo: 'duelo_desafiar', alvo: 'kaz', aposta: { din: {}, rep: 0 }, itens: [] }, HD); await espera();
const ultimo = () => env[env.length - 1];
T('desafio manda aviso ao desafiado', r.corpo.ok && ultimo() && ultimo().u === cK.sub.endpoint, [r.corpo, env.map(x => x.u)]);
const msg = await cK.abre(ultimo().o.body); T('o celular decifra a mensagem', msg.titulo === 'Você foi desafiado' && /Dyuran desafiou você/.test(msg.texto), msg);
const h = ultimo().o.headers; T('cabeçalhos do Web Push (aes128gcm, TTL, VAPID)', h['Content-Encoding'] === 'aes128gcm' && h.TTL === '86400' && /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=/.test(h.Authorization), h);
{ const [cab, corpo, ass] = h.Authorization.slice(8).split(', k=')[0].split('.'); const k = await cs.importKey('raw', ub64(pubV), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const okv = await cs.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, ub64(ass), te.encode(cab + '.' + corpo)), jw = JSON.parse(td.decode(ub64(corpo)));
  T('assinatura VAPID confere com a chave pública e aponta para o serviço de push', okv && jw.aud === 'https://push.exemplo' && jw.exp > Date.now() / 1000, jw); }
const did = M.get('ct:c0:d').duelos[0].id;
r = await api('POST', '/api/ct/c0/acao', { tipo: 'duelo_responder', id: did, aceitar: true, itens: [] }, HK); await espera();
T('aceitar o desafio avisa quem desafiou', r.corpo.ok && ultimo().u === cD.sub.endpoint && (await cD.abre(ultimo().o.body)).titulo === 'Desafio aceito', r.corpo);
r = await api('POST', '/api/ct/c0/acao', { tipo: 'est_pedir', kind: 'gosto', ref: 'Música', txt: 'Tocou.' }, HD); await espera();
T('pedido de Estabilidade avisa o Mestre', r.corpo.ok && ultimo().u === cM.sub.endpoint && (await cM.abre(ultimo().o.body)).titulo === 'Pedido de Estabilidade');
const eid = M.get('ct:c0:d').est[0].id;
r = await api('POST', '/api/ct/c0/acao', { tipo: 'est_resp', id: eid, ok: true }, HM); await espera();
T('aprovação avisa o jogador', r.corpo.ok && ultimo().u === cD.sub.endpoint && (await cD.abre(ultimo().o.body)).titulo === 'O Mestre aprovou');
const n0 = env.length; await api('POST', '/api/sis/erro', { tipo: 'relato', txt: 'Bug', tela: 'x', v: '1' }, HD); await espera();
T('relato de problema avisa o Mestre', env.length === n0 + 1 && ultimo().u === cM.sub.endpoint);
// aparelho que sumiu (410) é apagado
resposta = 410; await api('POST', '/api/push/teste', {}, HK); resposta = 201;
T('inscrição vencida (410) sai da lista', (M.get('push:sub:kaz') || []).length === 0, M.get('push:sub:kaz'));
r = await api('POST', '/api/push/sair', { endpoint: cD.sub.endpoint }, HD); T('desligar os avisos', r.corpo.ok && M.get('push:sub:dyuran').length === 0);
console.log(`avisos 1.2.129: ${ok} OK, ${falha} falha(s)`); process.exit(falha ? 1 : 0);
