/* Dreamers – Campanha Textual no servidor (Fase 0). Sem nada da Cloudflare, para poder ser testado em Node.
 *
 * Modelo (Mestre manda, jogadores recebem):
 *  - Cada campanha (id: letras minúsculas, números, _ e -, até 40) guarda um "item" por chave do jogo (time, news, loja, hosp, miss, car, inv, loc, viag, rep, pes, chr, camp).
 *  - SÓ o Mestre grava (X-Mestre = segredo MESTRE_SENHA do servidor, obrigatoriamente diferente de 7901; senão 503).
 *  - Gravação em LOTE: uma requisição PUT leva só os itens que mudaram; o servidor faz 1 escrita por item + 1 do cabeçalho (rev).
 *  - Revisão global por campanha: o PUT traz "base" (a rev que o Mestre viu); se o servidor está adiante, devolve 409 (outro aparelho do Mestre gravou), a não ser que "forcar".
 *  - Leitura: GET /api/ct/<camp>?desde=<rev> devolve só itens mais novos. O Mestre vê tudo; os demais veem apenas os itens PÚBLICOS
 *    (time, news, loja, hosp, miss); pes, chr e os dados pessoais (car, inv, loc, viag, rep) nunca saem para quem não é Mestre.
 *  - Limites: 300 000 caracteres por item, 800 000 por campanha, 40 campanhas.
 *  - GET /api/ct/<camp>/uso (Mestre): contadores desde que o servidor acordou (leituras, gravações, escritas de itens, bytes) para medir a cota gratuita.
 */
import { tratarAcao, listarDes, mapcAjusta, ceuAjusta } from './acoes.mjs';
import { tickMundo } from './mundo.mjs';
export const CT_PUB = ['time', 'news', 'loja', 'hosp', 'miss', 'eco', 'des', 'eqp', 'imo', 'boll', 'mur', 'tab', 'lpj', 'crm', 'npcv']; // [1.2.141] 'npcv': o que o Mestre liberou das fichas de NPC e de quimera · [1.2.138] 'lpj': lojas dos personagens (só o servidor grava) · 'crm': regras de crimes e lojas (o Mestre grava) // [1.2.133] 'tab': tabuleiros da campanha (públicos: qualquer aparelho que conduz a luta usa) // [1.2.124] 'mur': mural (resumos do dia que o Mestre manda a todos) // [1.2.116] 'boll': a Bolsa (cotações) do Mestre // 'eco' (1.2.83): economia e regras de reputação, públicas, para o jogador ver os mesmos preços do Mestre
export const CT_PRIV = ['car', 'inv', 'loc', 'viag', 'rep', 'pes', 'chr', 'camp', 'itn', 'evt']; // [1.2.125] 'evt': eventos do Explorar (só o Mestre lê; o servidor sorteia) // [1.2.116] 'itn': catálogo de itens do Mestre
export const CT_KEYS = [...CT_PUB, ...CT_PRIV];
export const CT_MAX_ITEM = 300000, CT_MAX_CAMP = 800000, CT_MAX_CAMPS = 40;
const SENHA_PADRAO = '7901';
const forte = s => typeof s === 'string' && s.length >= 6 && s !== SENHA_PADRAO;
const ig = (a, b) => { a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };
const USO = { gets: 0, puts: 0, itens: 0, bytes: 0, desde: Date.now() };
const R = (status, corpo) => ({ status, corpo });
/* store = { get(k), put(k,v), list(prefixo) -> [[k,v]] }; retorna { status, corpo } */
export const CT_IDS = ['bee', 'dyuran', 'evory', 'kaz', 'nox', 'sanah', 'seoyeon', 'tova', 'wilde', 'will'];
export const CT_JOG = ['bee', 'dyuran', 'evory', 'kaz', 'nox', 'tova'];
export const CT_MAX_FATIA = 60000;
export const ctId = id => typeof id === 'string' && /^[a-z][a-z0-9_]{1,23}$/.test(id); // [1.2.116] qualquer personagem
/* Fatias por personagem (carteira, inventário, local, reputação): o DONO (chave do personagem, a mesma da área privada) e o Mestre leem e gravam;
 * cada fatia tem revisão própria; gravar com base diferente da revisão do servidor dá 409 (devolve a versão do servidor). */
async function tratarFatia(store, camp, metodo, id, mestre, chave, corpoTxt, quemFn) {
  const K = i => 'ct:' + camp + ':s:' + i;
  const slv = async (i, r) => { const v = (await store.get('ct:' + camp + ':slv')) || {}; v[i] = r; await store.put('ct:' + camp + ':slv', v); }; // revisões de todas as fatias num registro só: o jogo descobre mudanças com 1 leitura
  let eu = null;
  if (!mestre) { const q = quemFn && chave ? await quemFn(store, '', chave, '') : null; eu = q && !q.m ? q.id : null; if (!eu) return R(401, { erro: 'Chave do personagem inválida ou não autorizada pelo Mestre.' }); }
  if (!id) { // lote do Mestre
    if (!mestre) return R(401, { erro: 'Só o Mestre.' });
    if (metodo === 'GET') { const o = {}; for (const [k, v] of await store.list('ct:' + camp + ':s:')) o[k.slice(K('').length)] = v; return R(200, { ok: true, fatias: o }); }
    if (metodo !== 'PUT') return R(405, { erro: 'Método não permitido.' });
    let b; try { b = JSON.parse(corpoTxt); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
    if (!b || typeof b.fatias !== 'object' || !b.fatias || Array.isArray(b.fatias)) return R(400, { erro: 'Dados inválidos.' });
    const res = {};
    for (const [i, f] of Object.entries(b.fatias)) {
      if (!ctId(i) || !f || typeof f.v !== 'object' || !f.v || JSON.stringify(f.v).length > CT_MAX_FATIA) { res[i] = { erro: 'inválida' }; continue; }
      const cur = await store.get(K(i)); const r0 = cur ? cur.r : 0;
      if (!b.forcar && f.base !== r0) { res[i] = { conflito: true, r: r0 }; continue; }
      const vv = { ...f.v }; ['acoes', 'conf', 'rou', 'eqp', 'morto', 'bes', 'gch', 'imo', 'bol', 'preso', 'mapc', 'ceu', 'marca', 'evh', 'evp', 'cad', 'proc', 'ctb', 'crm', 'abd'].forEach(k => { if (vv[k] === undefined && cur && cur.v && cur.v[k] !== undefined) vv[k] = cur.v[k]; }); mapcAjusta(vv); ceuAjusta(vv);
      const n = { r: r0 + 1, t: Date.now(), v: vv }; await store.put(K(i), n); await slv(i, n.r); res[i] = { ok: true, r: n.r };
    }
    return R(200, { ok: true, res });
  }
  if (!ctId(id) || (!mestre && id !== eu)) return R(403, { erro: 'Esta fatia não é sua.' });
  if (metodo === 'GET') { const cur = await store.get(K(id)); return R(200, { ok: true, r: cur ? cur.r : 0, t: cur ? cur.t : 0, v: cur ? cur.v : null }); }
  if (metodo !== 'PUT') return R(405, { erro: 'Método não permitido.' });
  let b; try { b = JSON.parse(corpoTxt); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
  if (!b || typeof b.v !== 'object' || !b.v || Array.isArray(b.v)) return R(400, { erro: 'Dados inválidos.' });
  if (JSON.stringify(b.v).length > CT_MAX_FATIA) return R(413, { erro: 'Fatia grande demais.' });
  const cur = await store.get(K(id)); const r0 = cur ? cur.r : 0;
  if (!(b.forcar && mestre) && b.base !== r0) return R(409, { erro: 'A versão do servidor é mais nova.', r: r0, v: cur ? cur.v : null });
  /* Fase B (1.2.85): o jogador só grava o inventário; carteira, reputação, local e viagens vêm do servidor (ações validadas em /acao) ou do Mestre. */
  let vv = b.v, difere = false;
  if (mestre && cur && cur.v) { vv = { ...b.v }; ['marca', 'evh', 'evp', 'ceu', 'cad', 'proc', 'ctb', 'crm', 'abd'].forEach(k => { if (vv[k] === undefined && cur.v[k] !== undefined) vv[k] = cur.v[k]; }); } // [1.2.125] marcas e eventos ficam
  if (!mestre) { const base = cur && cur.v ? cur.v : {}; vv = { car: base.car || { c: {}, vida: null, dev: null, pay: null, ext: [] }, loc: base.loc === undefined ? null : base.loc, rep: base.rep === undefined ? null : base.rep, viag: base.viag || [], acoes: base.acoes || null, bes: base.bes || null, gch: base.gch || null, imo: base.imo || null, bol: base.bol || null, conf: base.conf || null, rou: base.rou || null, eqp: base.eqp || null, morto: base.morto || null, preso: base.preso || null, mapc: base.mapc || null, ceu: base.ceu || null, cad: base.cad || null, proc: base.proc || null, ctb: base.ctb || null, crm: base.crm || null, abd: base.abd || null, fdx: base.fdx || null, marca: base.marca || null, evh: base.evh || null, evp: base.evp || null, inv: b.v.inv === undefined ? (base.inv || null) : b.v.inv }; difere = ['car', 'loc', 'rep', 'viag'].some(k => JSON.stringify(vv[k]) !== JSON.stringify(b.v[k] === undefined ? null : b.v[k])); }
  const n = { r: r0 + 1, t: Date.now(), v: vv }; await store.put(K(id), n); await slv(id, n.r);
  USO.puts++; USO.itens++; USO.bytes += corpoTxt.length;
  return R(200, { ok: true, r: n.r, t: n.t, ...(difere ? { v: vv } : {}) });
}
export async function tratarCT(store, metodo, caminho, busca, cabMestre, corpoTxt, senhaReal, chave, quemFn) {
  const m = caminho.match(/^\/api\/ct\/([a-z0-9_-]{1,40})(?:(\/uso)|(\/resetar)|(\/acao)|(\/d)|\/p(?:\/([a-z]{2,12}))?)?$/);
  if (!m) return R(404, { erro: 'Rota não encontrada.' });
  const camp = m[1], uso = !!m[2], rst = !!m[3], aca = !!m[4], desf = !!m[5], fat = /\/p(\/|$)/.test(caminho);
  if (!rst && !uso && (metodo === 'GET' || aca || desf)) { try { await tickMundo(store, camp); } catch (e) { /* o mundo nunca derruba a leitura */ } }
  if (desf) { if (metodo !== 'GET') return R(405, { erro: 'Método não permitido.' }); const mst = forte(senhaReal) && ig(cabMestre, senhaReal); if (cabMestre && !mst) return R(401, { erro: 'Senha do Mestre incorreta ou não definida no servidor.' }); let eu = null; if (!mst) { const q = quemFn && chave ? await quemFn(store, '', chave, '') : null; eu = q && !q.m ? q.id : null; if (!eu) return R(401, { erro: 'Chave do personagem inválida ou não autorizada pelo Mestre.' }); } return R(200, await listarDes(store, camp, eu, mst)); }
  if (aca) { const mst = forte(senhaReal) && ig(cabMestre, senhaReal); if (cabMestre && !mst) return R(401, { erro: 'Senha do Mestre incorreta ou não definida no servidor.' }); let eu = null; if (!mst) { const q = quemFn && chave ? await quemFn(store, '', chave, '') : null; eu = q && !q.m ? q.id : null; if (!eu && chave) return R(401, { erro: 'Chave do personagem inválida ou não autorizada pelo Mestre.' }); } return tratarAcao(store, camp, metodo, corpoTxt, eu, mst); }
  if (fat) { const mst = forte(senhaReal) && ig(cabMestre, senhaReal); if (cabMestre && !mst) return R(401, { erro: 'Senha do Mestre incorreta ou não definida no servidor.' }); return tratarFatia(store, camp, metodo, m[6] || '', mst, chave, corpoTxt, quemFn); }
  const mestre = forte(senhaReal) && ig(cabMestre, senhaReal);
  const meta = (await store.get('ct:' + camp + ':meta')) || { rev: 0, t: 0, tam: 0 };
  if (rst) return resetar(store, camp, metodo, mestre, corpoTxt, senhaReal, meta);
  if (uso) {
    if (metodo !== 'GET') return R(405, { erro: 'Método não permitido.' });
    if (!forte(senhaReal)) return R(503, { erro: 'Defina o segredo MESTRE_SENHA (diferente de 7901) no servidor.' });
    if (!mestre) return R(401, { erro: 'Só o Mestre (com a senha) pode.' });
    return R(200, { ok: true, rev: meta.rev, tam: meta.tam, ...USO });
  }
  if (metodo === 'GET') {
    USO.gets++;
    const desde = Math.max(0, parseInt(new URLSearchParams(busca || '').get('desde') || '0', 10) || 0);
    const slm = (await store.get('ct:' + camp + ':slv')) || {}, agora = Date.now();
    if (meta.rev <= desde) return R(200, { ok: true, rev: meta.rev, t: meta.t, itens: {}, mestre, rst: meta.rst || null, sl: slm, agora });
    const itens = {};
    for (const [k, v] of await store.list('ct:' + camp + ':i:')) {
      const nome = k.slice(('ct:' + camp + ':i:').length);
      if (v.r > desde && (mestre || CT_PUB.includes(nome))) itens[nome] = { r: v.r, v: v.v };
    }
    return R(200, { ok: true, rev: meta.rev, t: meta.t, itens, mestre, rst: meta.rst || null, sl: slm, agora });
  }
  if (metodo !== 'PUT') return R(405, { erro: 'Método não permitido.' });
  if (!forte(senhaReal)) return R(503, { erro: 'Defina o segredo MESTRE_SENHA (diferente de 7901) no servidor.' });
  if (!mestre) return R(401, { erro: 'Só o Mestre (com a senha) pode gravar.' });
  if (corpoTxt.length > CT_MAX_CAMP * 2) return R(413, { erro: 'Pedido grande demais.' });
  let b; try { b = JSON.parse(corpoTxt); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
  if (!b || typeof b !== 'object' || Array.isArray(b) || !b.itens || typeof b.itens !== 'object' || Array.isArray(b.itens)) return R(400, { erro: 'Dados inválidos.' });
  const nomes = Object.keys(b.itens).filter(n => n !== 'lpj'); // [1.2.138] 'lpj' só o servidor grava
  if (!nomes.length) return Object.keys(b.itens).length ? R(200, { ok: true, rev: meta.rev, t: meta.t, gravados: 0 }) : R(400, { erro: 'Nada para gravar.' });
  for (const n of nomes) {
    if (!CT_KEYS.includes(n)) return R(400, { erro: 'Item desconhecido: ' + n });
    const v = b.itens[n];
    if (v === null || typeof v !== 'object') return R(400, { erro: 'Item inválido: ' + n });
    if (JSON.stringify(v).length > CT_MAX_ITEM) return R(413, { erro: 'Item grande demais: ' + n });
  }
  if (!b.forcar && Number.isInteger(b.base) ? b.base !== meta.rev : (!b.forcar && meta.rev !== 0)) return R(409, { erro: 'O servidor tem uma versão mais nova (outro aparelho do Mestre gravou).', rev: meta.rev });
  if (meta.rev === 0) { const todas = new Set(); for (const [k] of await store.list('ct:')) { const mm = k.match(/^ct:([a-z0-9_-]+):meta$/); if (mm) todas.add(mm[1]); } if (todas.size >= CT_MAX_CAMPS) return R(413, { erro: 'Limite de campanhas do servidor.' }); }
  const atuais = {}; let tam = 0;
  for (const [k, v] of await store.list('ct:' + camp + ':i:')) { const nome = k.slice(('ct:' + camp + ':i:').length); atuais[nome] = v; }
  const novos = {};
  for (const n of nomes) novos[n] = { r: meta.rev + 1, v: b.itens[n] };
  for (const n of CT_KEYS) { const x = novos[n] || atuais[n]; if (x) tam += JSON.stringify(x.v).length; }
  if (tam > CT_MAX_CAMP) return R(413, { erro: 'Campanha grande demais (' + tam + ' de ' + CT_MAX_CAMP + ').' });
  for (const n of nomes) await store.put('ct:' + camp + ':i:' + n, novos[n]);
  const nm = { rev: meta.rev + 1, t: Date.now(), tam, ...(meta.rst ? { rst: meta.rst } : {}) };
  await store.put('ct:' + camp + ':meta', nm);
  USO.puts++; USO.itens += nomes.length; USO.bytes += corpoTxt.length;
  return R(200, { ok: true, rev: nm.rev, t: nm.t, gravados: nomes.length, tam });
}
/* ===== RESETAR (Mestre): apaga partes do ESTADO do jogo da campanha. Nunca mexe nas fichas/baralhos (registros "p:<personagem>") =====
 * Categorias (o jogo escolhe quais): cada uma apaga itens do mundo e/ou campos das fatias dos personagens.
 *   eventos    -> itens time (relógio e registro), news (notícias), miss (missões)
 *   mapa       -> itens loc (onde cada personagem está), viag (viagens); campos loc e viag das fatias
 *   inventario -> item inv; campo inv das fatias
 *   carteiras  -> itens car, rep; campos car e rep das fatias (dinheiro, dívidas, reputação)
 *   lojas      -> itens loja, hosp (lojas e hospedagens)
 *   notas      -> itens pes, chr (Pesadelos e Personagens do Mestre)
 *   teste      -> item eco (economia e regras de reputação) e o aviso para cada aparelho apagar suas opções de teste locais (mochila de teste, montarias, economia de teste)
 *   privinv    -> (opcional) inventário da ÁREA PRIVADA dos jogadores ("v:<id>".dados.inv). O diário e as chaves de acesso NUNCA são tocados.
 * Depois de apagar, a revisão da campanha sobe e "rst" ({ id, cats }) passa a vir nas leituras: cada aparelho apaga a sua cópia local uma vez. */
export const RST_CATS = ['eventos', 'mapa', 'inventario', 'carteiras', 'lojas', 'notas', 'teste', 'privinv'];
const RST_ITENS = { eventos: ['time', 'news', 'miss', 'mur'], mapa: ['loc', 'viag'], inventario: ['inv'], carteiras: ['car', 'rep'], lojas: ['loja', 'hosp', 'lpj'], notas: ['pes', 'chr'], teste: ['eco'] };
const RST_FAT = { mapa: ['loc', 'viag'], inventario: ['inv'], carteiras: ['car', 'rep'] };
const FAT_VAZIO = { loc: null, viag: [], inv: null, rep: null, car: { c: {}, vida: null, dev: null, pay: null, ext: [] } };
async function resetar(store, camp, metodo, mestre, corpoTxt, senhaReal, meta) {
  if (metodo !== 'PUT') return R(405, { erro: 'Método não permitido.' });
  if (!forte(senhaReal)) return R(503, { erro: 'Defina o segredo MESTRE_SENHA (diferente de 7901) no servidor.' });
  if (!mestre) return R(401, { erro: 'Só o Mestre (com a senha) pode resetar.' });
  let b; try { b = JSON.parse(corpoTxt); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
  if (!b || typeof b !== 'object' || Array.isArray(b) || !Array.isArray(b.cats) || b.confirmar !== 'RESETAR') return R(400, { erro: 'Faltam as categorias ou a confirmação.' });
  const cats = [...new Set(b.cats)];
  if (!cats.length || cats.some(c => !RST_CATS.includes(c))) return R(400, { erro: 'Categoria inválida.' });
  const P = 'ct:' + camp + ':';
  const apagados = [], fat = {}; let priv = 0;
  for (const c of cats) for (const n of (RST_ITENS[c] || [])) { if (await store.get(P + 'i:' + n) !== undefined) apagados.push(n); await store.del(P + 'i:' + n); }
  const campos = new Set(); for (const c of cats) for (const f of (RST_FAT[c] || [])) campos.add(f);
  if (campos.size) for (const [k, v] of await store.list(P + 's:')) {
    const id = k.slice((P + 's:').length), nv = { ...(v.v || {}) };
    for (const f of campos) nv[f] = FAT_VAZIO[f] === null ? null : JSON.parse(JSON.stringify(FAT_VAZIO[f]));
    const n = { r: v.r + 1, t: Date.now(), v: nv }; await store.put(k, n); fat[id] = n.r; const sv = (await store.get(P + 'slv')) || {}; sv[id] = n.r; await store.put(P + 'slv', sv);
  }
  if (cats.includes('privinv')) for (const [k, v] of await store.list('v:')) {
    const ant = v.dados && v.dados.inv; if (!ant) continue;
    await store.put(k, { ...v, rev: v.rev + 1, t: Date.now(), dados: { ...v.dados, inv: { r: (ant.r || 0) + 1, notas: '', it: [] } } }); priv++;
  }
  const rst = { id: Date.now(), cats };
  const nm = { rev: meta.rev + 1, t: Date.now(), tam: 0, rst };
  let tam = 0; for (const [, v] of await store.list(P + 'i:')) tam += JSON.stringify(v.v).length; nm.tam = tam;
  await store.put(P + 'meta', nm);
  return R(200, { ok: true, rev: nm.rev, rst, itens: apagados, fatias: fat, privinv: priv });
}
export const _uso = USO;
