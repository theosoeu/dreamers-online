// 1.2.111 · entrada por código: login, sessão, acessos (gerar/revogar), token de Mestre, limite de tentativas, gravação exige login
import { atender } from '../src/banco.mjs';
import { normCodigo, ALFA_COD } from '../src/acesso.mjs';
const M = new Map();
const store = { get: async k => M.get(k), put: async (k, v) => { M.set(k, v); }, del: async k => { M.delete(k); }, list: async p => [...M.entries()].filter(([k]) => k.startsWith(p)).sort(), fila: {} };
const S = 'senha-forte-do-servidor';
let ok = 0, falha = 0; const T = (n, c, x) => { c ? ok++ : falha++; console.log((c ? 'OK    ' : 'FALHA ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 300))); };
const req = (met, path, { h = {}, b, senha = S } = {}) => atender(store, senha, met, new URL('https://x.test' + path), n => h[n] || h[n.toLowerCase()] || '', b === undefined ? '' : JSON.stringify(b));
const login = (codigo, ip = '1.1.1.1') => req('POST', '/api/login', { h: { 'CF-Connecting-IP': ip }, b: { codigo } });

let r = await login(S, '9.9.9.9', { senha: '7901' });
r = await req('POST', '/api/login', { b: { codigo: 'x' }, senha: '7901' }); T('sem senha forte no servidor: login 503', r.status === 503, r);
r = await login(S); T('recuperação: senha do servidor entra como Mestre', r.status === 200 && r.corpo.tipo === 'm' && r.corpo.rec === true && r.corpo.token === S, r);
r = await req('GET', '/api/acessos'); T('acessos sem Mestre: 401', r.status === 401, r);
r = await req('GET', '/api/acessos', { h: { 'X-Mestre': S } }); T('acessos vazio', r.status === 200 && Object.keys(r.corpo.acessos).length === 0, r);
// Mestre gera o próprio código
r = await req('POST', '/api/acessos/mestre/gerar', { h: { 'X-Mestre': S } });
const cm = r.corpo.codigo, tk = r.corpo.token;
T('código de Mestre no formato XXXX-XXXX-XXXX sem símbolos ambíguos', /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(cm) && [...normCodigo(cm)].every(c => ALFA_COD.includes(c)) && !/[015OIL2ZSB8G6]/.test(normCodigo(cm)), cm);
T('servidor guarda só o hash', !JSON.stringify([...M.values()]).includes(normCodigo(cm)) && !JSON.stringify([...M.values()]).includes(tk));
r = await login(cm.toLowerCase().replace(/-/g, ' ')); T('código de Mestre entra (minúsculas e espaços aceitos)', r.status === 200 && r.corpo.tipo === 'm' && r.corpo.token === tk && !r.corpo.rec, r);
r = await req('POST', '/api/login/sessao', { h: { 'X-Mestre': tk } }); T('sessão do Mestre confere', r.status === 200 && r.corpo.tipo === 'm', r);
r = await req('POST', '/api/campanha/mestre', { h: { 'X-Mestre': tk } }); T('token de Mestre vale nas rotas antigas (POST mestre)', r.status === 200 && r.corpo.forte, r);
r = await req('PUT', '/api/ct/c0', { h: { 'X-Mestre': tk }, b: { itens: { time: { a: 1 } }, base: 0 } }); T('token de Mestre grava na Campanha Textual', r.status === 200, r);
r = await req('PUT', '/api/campanha/sanah', { h: { 'X-Mestre': tk }, b: { dados: { x: 1 } } }); T('token de Mestre grava NPC', r.status === 200, r);
// códigos dos jogadores
r = await req('POST', '/api/acessos/dyuran/gerar', { h: { 'X-Mestre': tk } }); const cd = r.corpo.codigo; T('gera código do Dyuran', r.status === 200 && /-/.test(cd) && !r.corpo.token, r);
r = await req('POST', '/api/acessos/sanah/gerar', { h: { 'X-Mestre': tk } }); T('NPC não recebe código', r.status === 404, r);
r = await req('POST', '/api/acessos/kaz/gerar', { h: { 'X-Mestre': 'errada' } }); T('gerar sem Mestre: 401', r.status === 401, r);
r = await req('PUT', '/api/campanha/dyuran', { b: { dados: { deck: [1] } } }); T('gravar fatia de jogável SEM login: 401', r.status === 401, r);
r = await login(cd); const K = r.corpo.chave; T('código do Dyuran entra como Dyuran com a chave', r.status === 200 && r.corpo.tipo === 'j' && r.corpo.id === 'dyuran' && /^[a-f0-9]{48}$/.test(K), r);
r = await login(cd); T('o mesmo código vale em outro aparelho (mesma chave)', r.corpo.chave === K);
r = await req('PUT', '/api/campanha/dyuran', { h: { 'X-Chave': K }, b: { dados: { deck: [1] } } }); T('com a chave grava a própria fatia', r.status === 200, r);
r = await req('PUT', '/api/campanha/kaz', { h: { 'X-Chave': K }, b: { dados: { deck: [1] } } }); T('a chave do Dyuran não grava o Kaz', r.status === 401, r);
r = await req('GET', '/api/campanha/dyuran/priv', { h: { 'X-Chave': K } }); T('a chave abre a área privada (espelho v:)', r.status === 200, r);
r = await req('GET', '/api/campanha/notas', { h: { 'X-Chave': K } }); T('a chave abre as anotações', r.status === 200, r);
r = await req('GET', '/api/ct/c0/p/dyuran', { h: { 'X-Chave': K } }); T('a chave abre a fatia da Campanha Textual', r.status === 200, r);
r = await req('POST', '/api/login/sessao', { h: { 'X-Chave': K } }); T('sessão do jogador confere', r.status === 200 && r.corpo.id === 'dyuran', r);
// liberar pelo caminho antigo não quebra: o login refaz o espelho
await req('PUT', '/api/campanha/dyuran/liberar', { h: { 'X-Mestre': tk } });
r = await req('POST', '/api/login/sessao', { h: { 'X-Chave': K } }); T('sessão refaz o espelho depois de "liberar" antigo', r.status === 200);
r = await req('GET', '/api/campanha/dyuran/priv', { h: { 'X-Chave': K } }); T('área privada volta a abrir', r.status === 200, r);
r = await req('GET', '/api/acessos', { h: { 'X-Mestre': tk } }); T('lista de acessos com Mestre e Dyuran, uso registrado', r.corpo.acessos.dyuran && r.corpo.acessos.mestre && r.corpo.acessos.dyuran.u > 0 && !JSON.stringify(r.corpo).includes('hc'), r);
// trocar e revogar
r = await req('POST', '/api/acessos/dyuran/gerar', { h: { 'X-Mestre': tk } }); const cd2 = r.corpo.codigo;
r = await login(cd); T('código antigo deixa de valer depois de trocar', r.status === 401, r);
r = await req('POST', '/api/login/sessao', { h: { 'X-Chave': K } }); T('aparelho com a chave antiga cai', r.status === 401, r);
r = await req('PUT', '/api/campanha/dyuran', { h: { 'X-Chave': K }, b: { dados: { deck: [2] } } }); T('chave antiga não grava', r.status === 401, r);
r = await login(cd2); const K2 = r.corpo.chave; T('código novo entra', r.status === 200 && K2 !== K);
r = await req('POST', '/api/acessos/dyuran/revogar', { h: { 'X-Mestre': tk } }); T('revogar', r.status === 200, r);
r = await req('POST', '/api/login/sessao', { h: { 'X-Chave': K2 } }); T('revogado: sessão cai', r.status === 401);
r = await req('GET', '/api/campanha/dyuran/priv', { h: { 'X-Chave': K2 } }); T('revogado: área privada fecha', r.status === 403, r);
r = await login(cd2, '2.2.2.2'); T('revogado: código não entra', r.status === 401);
r = await req('POST', '/api/acessos/mestre/revogar', { h: { 'X-Mestre': tk } }); T('código de Mestre não se revoga (só troca)', r.status === 400);
// trocar o código de Mestre derruba o token antigo; a senha do servidor continua valendo
r = await req('POST', '/api/acessos/mestre/gerar', { h: { 'X-Mestre': tk } }); const tk2 = r.corpo.token;
r = await req('POST', '/api/login/sessao', { h: { 'X-Mestre': tk } }); T('token antigo do Mestre cai', r.status === 401);
r = await req('PUT', '/api/ct/c0', { h: { 'X-Mestre': tk }, b: { itens: { time: { a: 2 } }, base: 1 } }); T('token antigo não grava', r.status === 401, r);
r = await req('POST', '/api/login/sessao', { h: { 'X-Mestre': tk2 } }); T('token novo vale', r.status === 200);
r = await req('POST', '/api/login/sessao', { h: { 'X-Mestre': S } }); T('senha do servidor sempre vale (recuperação)', r.status === 200 && r.corpo.rec);
// limite de tentativas
for (let i = 0; i < 8; i++) await login('AAAA-AAAA-AAAA', '3.3.3.3');
r = await login(cm, '3.3.3.3'); T('8 erros: bloqueia até o código certo (429)', r.status === 429 && /minuto/.test(r.corpo.erro), r);
r = await login(cm, '4.4.4.4'); T('outro endereço não é bloqueado', r.status === 200 || r.status === 401);
const lk = [...M.keys()].find(k => k === 'lim:3.3.3.3'); M.set(lk, { ...M.get(lk), t0: Date.now() - 11 * 60000 });
r = await req('POST', '/api/login', { h: { 'CF-Connecting-IP': '3.3.3.3' }, b: { codigo: S } }); T('janela de 10 min passa: libera', r.status === 200, r);
for (let i = 0; i < 8; i++) await req('POST', '/api/campanha/mestre', { h: { 'X-Mestre': 'chute' + i, 'CF-Connecting-IP': '5.5.5.5' } });
r = await req('POST', '/api/campanha/mestre', { h: { 'X-Mestre': S, 'CF-Connecting-IP': '5.5.5.5' } }); T('conferência de senha antiga também tem limite', r.status === 429, r);
// personagem jogável novo (fora da lista do servidor) recebe código
r = await req('POST', '/api/acessos/lumi/gerar', { h: { 'X-Mestre': tk2 } }); T('personagem jogável novo recebe código', r.status === 200, r);
r = await login(r.corpo.codigo, '6.6.6.6'); T('e entra com ele', r.status === 200 && r.corpo.id === 'lumi', r);
console.log(`\n${ok} OK, ${falha} FALHA`); process.exit(falha ? 1 : 0);
