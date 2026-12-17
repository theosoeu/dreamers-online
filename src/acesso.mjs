/* Dreamers – 1.2.111: entrada por CÓDIGO (sem nada da Cloudflare, para poder ser testada em Node).
 *
 * Cada personagem jogável e o Mestre têm um código FIXO (ex.: LUA7-K2PE-NA9X), gerado pelo Mestre na aba Acessos.
 *  - O código vale em qualquer aparelho até o Mestre trocá-lo ou revogá-lo. O servidor guarda só o hash (registro "acesso:<id>").
 *  - Jogador: o login devolve a CHAVE do personagem, derivada do código. É a mesma chave que a área privada, as anotações e a
 *    Campanha Textual já usam (X-Chave); o hash dela é espelhado em "v:<id>".h. Trocar ou revogar o código derruba os aparelhos.
 *  - Mestre: o login devolve um TOKEN, derivado do código de Mestre. O Banco troca um token válido pela senha do servidor antes de
 *    chamar as outras rotas, então todas as rotas do Mestre continuam iguais. Trocar o código de Mestre derruba os outros aparelhos.
 *  - Recuperação: o segredo MESTRE_SENHA (Cloudflare) também entra como Mestre. É assim a primeira entrada, antes de existir código.
 *  - Tentativas: 8 erros em 10 minutos pelo mesmo endereço bloqueiam novas tentativas até a janela passar (429).
 *
 * Rotas (todas POST, exceto GET /api/acessos):
 *   /api/login              {codigo}           -> {ok, tipo:'j', id, chave} | {ok, tipo:'m', id:'m', token, rec}
 *   /api/login/sessao       X-Chave ou X-Mestre -> {ok, tipo, id} (o jogo confere de tempos em tempos se o acesso continua valendo)
 *   /api/acessos            (Mestre, GET)      -> {ok, acessos:{<id>:{t,u,n}}}
 *   /api/acessos/<id>/gerar (Mestre)           -> {ok, id, codigo[, token]} (o código aparece só nesta resposta)
 *   /api/acessos/<id>/revogar (Mestre)         -> {ok, id}
 */
import { JOG, NPC } from './campanha.mjs';

const SENHA_PADRAO = '7901';
export const ALFA_COD = 'ACDEFHJKMNPRTUVWXY3479'; // 22 símbolos; sem 0/O, 1/I/L, 2/Z, 5/S, 6/G, 8/B
const COD = new RegExp('^[' + ALFA_COD + ']{12}$');
export const LIM_MAX = 8, LIM_JANELA = 10 * 60 * 1000;
const forte = s => typeof s === 'string' && s.length >= 6 && s !== SENHA_PADRAO;
const ig = (a, b) => { a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };
// o mesmo hash de campanha.mjs: o espelho em "v:<id>".h precisa bater com o que a área privada confere
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('dreamers-chave:' + t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const R = (status, corpo) => ({ status, corpo });
const ID = /^[a-z]{2,20}$/;
const idOk = id => id === 'mestre' || (ID.test(id) && !NPC.includes(id));

export const normCodigo = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const fmtCodigo = c => c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8, 12);
export function gerarCodigo() { // ~53 bits; o limite de tentativas impede adivinhar
  const lim = 256 - (256 % ALFA_COD.length); let s = '';
  while (s.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(16))) if (x < lim && s.length < 12) s += ALFA_COD[x % ALFA_COD.length];
  return s;
}
export const chaveDe = async (id, cod) => (await sha('chave:' + id + ':' + cod)).slice(0, 48);
export const tokenDe = async cod => (await sha('mestre:' + cod)).slice(0, 48);

async function registros(store) { const o = {}; for (const [k, v] of await store.list('acesso:')) o[k.slice(7)] = v; return o; }

/* jogador: personagem dono desta chave (ou null). Usado por quem() em campanha.mjs. */
export async function idPorChave(store, chave) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(String(chave || ''))) return null;
  const hk = await sha(String(chave)); let achou = null;
  for (const [id, r] of Object.entries(await registros(store))) if (id !== 'mestre' && r && r.hk && ig(r.hk, hk) && !achou) achou = id;
  return achou;
}
/* Mestre: o cabeçalho X-Mestre vale como Mestre? (senha do servidor ou token do código de Mestre) */
export async function mestreValido(store, cab, senhaReal) {
  if (!cab || !forte(senhaReal)) return false;
  if (ig(cab, senhaReal)) return true;
  if (!/^[a-f0-9]{48}$/.test(cab)) return false;
  const r = await store.get('acesso:mestre');
  return !!(r && r.hk && ig(r.hk, await sha(cab)));
}
/* O Banco chama antes das outras rotas: um token de Mestre válido vira a senha do servidor (as rotas antigas não mudam). */
export async function cabecalhoMestre(store, cab, senhaReal) {
  if (!cab || ig(cab, senhaReal || '')) return cab;
  return (await mestreValido(store, cab, senhaReal)) ? senhaReal : cab;
}

/* ---- limite de tentativas por endereço ---- */
const limK = ip => 'lim:' + String(ip || 'sem-ip').slice(0, 64);
export async function bloqueado(store, ip) {
  const r = await store.get(limK(ip)), agora = Date.now();
  if (!r) return 0;
  if (agora - r.t0 > LIM_JANELA) { await store.del(limK(ip)); return 0; }
  return r.n >= LIM_MAX ? Math.ceil((r.t0 + LIM_JANELA - agora) / 60000) : 0;
}
export async function falhou(store, ip) {
  const k = limK(ip), r = await store.get(k), agora = Date.now();
  await store.put(k, !r || agora - r.t0 > LIM_JANELA ? { n: 1, t0: agora } : { n: r.n + 1, t0: r.t0 });
}
const MSG_LIM = m => R(429, { erro: 'Muitas tentativas erradas. Espere ' + m + ' minuto' + (m > 1 ? 's' : '') + ' e tente de novo.' });

/* espelho da chave na área privada (só personagens que têm área privada) */
async function espelhar(store, id, hk) {
  if (!ID.test(id)) return; // [1.2.116] todo personagem com código tem área privada
  const k = 'v:' + id, rec = await store.get(k);
  if (rec && rec.h === hk && !rec.a) return;
  const n = { ...(rec || { rev: 0, t: Date.now(), por: 'm', ver: '', dados: {} }) };
  if (hk) n.h = hk; else delete n.h;
  delete n.a; delete n.ta;
  await store.put(k, n);
}
async function usou(store, id, r) { const agora = Date.now(); if (agora - (r.u || 0) > 3600000) await store.put('acesso:' + id, { ...r, u: agora, n: (r.n || 0) + 1 }); }

export async function tratarAcesso(store, metodo, caminho, cabM, chave, corpoTxt, senhaReal, ip) {
  if (caminho === '/api/login') {
    if (metodo !== 'POST') return R(405, { erro: 'Método não permitido.' });
    if (!forte(senhaReal)) return R(503, { erro: 'O servidor ainda não tem a senha do Mestre (segredo MESTRE_SENHA, diferente de 7901). Sem ela ninguém entra.' });
    const m = await bloqueado(store, ip); if (m) return MSG_LIM(m);
    let o; try { o = JSON.parse(corpoTxt || '{}'); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
    const bruto = String((o && o.codigo) || '').trim().slice(0, 200);
    if (bruto && ig(bruto, senhaReal)) return R(200, { ok: true, tipo: 'm', id: 'm', token: senhaReal, rec: true });
    const cod = normCodigo(bruto);
    if (COD.test(cod)) {
      const hc = await sha('login:' + cod);
      for (const [id, r] of Object.entries(await registros(store))) {
        if (!r || !r.hc || !ig(r.hc, hc)) continue;
        await usou(store, id, r);
        if (id === 'mestre') return R(200, { ok: true, tipo: 'm', id: 'm', token: await tokenDe(cod), rec: false });
        const K = await chaveDe(id, cod); await espelhar(store, id, r.hk);
        return R(200, { ok: true, tipo: 'j', id, chave: K });
      }
    }
    await falhou(store, ip);
    return R(401, { erro: 'Código não reconhecido. Confira com o Mestre (letras e números, sem 0, 1, O ou I).' });
  }
  if (caminho === '/api/login/sessao') {
    if (metodo !== 'POST') return R(405, { erro: 'Método não permitido.' });
    if (cabM) return (await mestreValido(store, cabM, senhaReal)) ? R(200, { ok: true, tipo: 'm', id: 'm', rec: ig(cabM, senhaReal) }) : R(401, { erro: 'O acesso de Mestre deste aparelho não vale mais.' });
    const id = await idPorChave(store, chave);
    if (!id) return R(401, { erro: 'O acesso deste aparelho não vale mais (o Mestre trocou ou revogou o código).' });
    const r = await store.get('acesso:' + id); await espelhar(store, id, r.hk); await usou(store, id, r);
    return R(200, { ok: true, tipo: 'j', id });
  }
  const ma = caminho.match(/^\/api\/acessos(?:\/([a-z]{2,20})\/(gerar|revogar))?$/);
  if (!ma) return R(404, { erro: 'Caminho desconhecido.' });
  if (!forte(senhaReal)) return R(503, { erro: 'Defina o segredo MESTRE_SENHA (diferente de 7901) no servidor.' });
  if (!(await mestreValido(store, cabM, senhaReal))) return R(401, { erro: 'Só o Mestre.' });
  if (!ma[1]) {
    if (metodo !== 'GET') return R(405, { erro: 'Método não permitido.' });
    const o = {}; for (const [id, r] of Object.entries(await registros(store))) o[id] = { t: r.t || 0, u: r.u || 0, n: r.n || 0 };
    return R(200, { ok: true, acessos: o });
  }
  if (metodo !== 'POST') return R(405, { erro: 'Método não permitido.' });
  const id = ma[1], acao = ma[2];
  if (!idOk(id)) return R(404, { erro: 'Este personagem não entra por código (só os jogáveis e o Mestre).' });
  if (acao === 'revogar') {
    if (id === 'mestre') return R(400, { erro: 'O código de Mestre não se revoga: gere um novo (o antigo deixa de valer na hora).' });
    await store.del('acesso:' + id); await espelhar(store, id, null);
    return R(200, { ok: true, id });
  }
  const todos = await registros(store);
  let cod, hc;
  for (let i = 0; i < 20; i++) { cod = gerarCodigo(); hc = await sha('login:' + cod); if (!Object.values(todos).some(r => r && r.hc === hc)) break; }
  const seg = id === 'mestre' ? await tokenDe(cod) : await chaveDe(id, cod);
  const r = { hc, hk: await sha(seg), t: Date.now(), u: 0, n: 0 };
  await store.put('acesso:' + id, r);
  if (id !== 'mestre') await espelhar(store, id, r.hk);
  return R(200, { ok: true, id, codigo: fmtCodigo(cod), t: r.t, ...(id === 'mestre' ? { token: seg } : {}) });
}
