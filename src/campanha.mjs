/* Dreamers – campanha guardada no site (sem nada da Cloudflare, para poder ser testada em Node).
 *
 * O site guarda uma "fatia" por personagem (pontos, cartas, baralho, fardos, devaneios, cardback...).
 *  - Ler é livre: qualquer um que abra o site recebe as fatias (o jogador só usa a do personagem dele).
 *  - [1.2.111] Escrever a fatia de um personagem jogável pede a chave DELE (X-Chave, que o jogo recebe ao entrar com o código
 *    do personagem; ver acesso.mjs) ou o Mestre. Todos os que entram de Dyuran veem o mesmo (vale a última gravação).
 *  - Escrever a fatia dos personagens do Mestre (Sanah, Seo-Yeon, Wilde, Will) pede a senha do Mestre.
 *  - O Mestre, com a senha, pode escrever qualquer fatia.
 *
 * [exp diário] ÁREA PRIVADA por personagem jogável (inventário e diário), em registros SEPARADOS das fatias (chave "v:<id>"):
 *  - NUNCA aparece em GET /api/campanha (que continua devolvendo só as fatias "p:").
 *  - Ler e gravar exige a chave do personagem (X-Chave, 16 a 64 letras/números/_/-), só aceita depois que o MESTRE autorizar:
 *    PUT /api/campanha/<id>/autorizar (Mestre) devolve UM código de ativação (20 símbolos, uso único, vale 72 h; só o hash fica guardado);
 *    PUT /api/campanha/<id>/ativar (jogador: X-Ativacao + X-Chave nova) liga a chave ao personagem. Personagem livre NÃO pode ser reivindicado.
 *  - PUT /api/campanha/<id>/liberar (Mestre) revoga a chave E o código pendente na hora, sem apagar dados nem revisões.
 *  - O Mestre (X-Mestre) lê todos (GET /api/campanha/priv) e grava qualquer um. Essas operações EXIGEM que o segredo MESTRE_SENHA
 *    esteja definido e seja diferente de 7901 (senão 503): a senha padrão está no HTML e qualquer um a conhece.
 *  - POST /api/campanha/mestre confere a senha no servidor (usado pelo jogo online ao entrar na Área do Mestre).
 *  - Gravações conferem de novo (rev, dono, código) antes de gravar, para uma requisição em andamento não desfazer a liberação.
 *  - Cada parte (inv, dia) tem revisão própria "r": o site recusa (409) uma parte mais antiga do que a que já guarda.
 */
import { idPorChave } from './acesso.mjs';
export const IDS = ['bee', 'dyuran', 'evory', 'kaz', 'nox', 'sanah', 'seoyeon', 'tova', 'wilde', 'will'];
export const NPC = ['sanah', 'seoyeon', 'wilde', 'will'];
export const JOG = IDS.filter(i => !NPC.includes(i)); // bee dyuran evory kaz nox tova
export const MAXFATIA = 200000;
/* [1.2.116] qualquer personagem do jogo (NPCs do Mestre, Apotecário, Jimmy, Damião, os que vierem): o servidor não guarda mais uma lista fixa.
 * Quem grava continua controlado: o Mestre grava tudo; um jogador só grava o personagem do código dele. */
export const PID = /^[a-z][a-z0-9_]{1,23}$/;
export const RESERV = ['notas', 'priv', 'mestre', 'geral', 'mdados', 'ctlista'];
export const idValido = id => typeof id === 'string' && PID.test(id) && !RESERV.includes(id);
export const MAXGERAL = 100000, MAXMDADOS = 600000;
export const MAXPRIV = 200000;
const CHAVE = /^[A-Za-z0-9_-]{16,64}$/;
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('dreamers-chave:' + t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const str = (x, n) => typeof x === 'string' && x.length <= n;
/* confere o formato (os limites são os do jogo); devolve texto de erro ou '' */
export function conferirPriv(d) {
  if (!obj(d)) return 'Dados inválidos.';
  const inv = d.inv, dia = d.dia;
  if (inv !== undefined) {
    if (!obj(inv) || !int(inv.r, 0, 1e9) || !str(inv.notas, 2000) || !Array.isArray(inv.it) || inv.it.length > 100) return 'Inventário inválido.';
    for (const x of inv.it) if (!obj(x) || !str(x.u, 40) || !str(x.n, 60) || !x.n || !str(x.d, 400) || !int(x.q, 1, 99999)) return 'Item de inventário inválido.';
  }
  if (dia !== undefined) {
    if (!obj(dia) || !int(dia.r, 0, 1e9) || !Array.isArray(dia.e) || dia.e.length > 40) return 'Diário inválido.';
    for (const x of dia.e) {
      if (!obj(x) || !str(x.u, 40) || !str(x.t, 80) || !x.t || !str(x.c, 3000) || !int(x.m, 0, 1e15)) return 'Entrada de diário inválida.';
      if (x.k !== undefined && !KS.includes(x.k)) return 'Classificação inválida.'; /* [exp notas] campos opcionais das anotações privadas */
      if (x.g !== undefined && !str(x.g, 30)) return 'Categoria inválida.';
      if (x.l !== undefined && !linksOk(x.l)) return 'Vínculos inválidos.';
    }
  }
  return '';
}
const pub = v => ({ rev: v.rev, t: v.t, por: v.por, dados: v.dados || {} }); // nunca inclui h (hash da chave) nem a (hash do código)
export const SENHA_PADRAO = '7901'; // a mesma senha do Mestre que já está no jogo; pode ser trocada com o segredo MESTRE_SENHA

const ig = (a, b) => { // comparação de texto sem parar no primeiro erro
  a = String(a || ''); b = String(b || '');
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
};

/* store = { get(chave), put(chave, valor), list(prefixo) -> [[chave, valor]] }; retorna { status, corpo } */
export const EXP_ATIV = 72 * 3600 * 1000; // validade do código de ativação (72 h)
const ALFA = 'abcdefghjkmnpqrstuvwxyz23456789'; // 31 símbolos, sem letras ambíguas
const gerarCodigo = () => [...crypto.getRandomValues(new Uint8Array(20))].map(x => ALFA[x % ALFA.length]).join(''); // ~99 bits
const CODIGO = /^[a-z2-9]{20}$/;
const forte = s => typeof s === 'string' && s.length >= 6 && s !== SENHA_PADRAO; // senha configurada no servidor e diferente da padrão
const MSG_FRACA = 'A área privada só funciona com a senha do Mestre definida no servidor (segredo MESTRE_SENHA diferente de 7901).';
const flags = v => ({ dono: !!(v && v.h), pendente: !!(v && v.a && Date.now() - (v.ta || 0) <= EXP_ATIV) });
const mesmo = (a, b) => (a ? a.rev : -1) === (b ? b.rev : -1) && ((a && a.h) || '') === ((b && b.h) || '') && ((a && a.a) || '') === ((b && b.a) || '');
/* grava só se o registro continua igual ao que foi lido (rev, dono e código): impede que uma requisição em andamento desfaça uma liberação */
async function gravar(store, k, antes, novo) { const cur = await store.get(k); if (!mesmo(cur, antes)) return false; await store.put(k, novo); return true; }
const NEG = { status: 403, corpo: { erro: 'Código de ativação inválido, usado ou expirado.' } };
/* [v307/v308] Serialização das GRAVAÇÕES de notas. gravar() sozinho (ler, comparar, gravar) não é atômico: duas requisições que leem a mesma revisão
 * antes de qualquer put() passam ambas na comparação e a última sobrescreve a primeira (nota perdida, duas respostas 200 com a mesma revisão).
 * Toda gravação de notas entra numa fila e só começa quando a anterior terminou (ler+validar+gravar, inclusive o "revelar", que toca ms e dc).
 * [v308] A fila NÃO pode ser indexada pelo objeto `store` recebido: o Banco (index.mjs) monta um `store` novo a CADA requisição, então cada requisição
 * caía numa fila própria e nada era serializado. A identidade da fila é `store.fila`: um objeto estável que o Banco fornece (o armazenamento do
 * Durable Object, o mesmo em todas as requisições da instância). Se o adaptador não fornecer `fila`, usa-se uma fila ÚNICA do módulo (mais lenta,
 * porém correta; nunca a identidade do wrapper). O gravar() continua conferindo a revisão como segunda camada (outra instância → 409).
 * Leituras (GET) não entram na fila. */
const FILAS = new WeakMap(); let filaGeral = Promise.resolve();
const identFila = store => { const f = store && store.fila; return f !== null && (typeof f === 'object' || typeof f === 'function') ? f : null; };
function exclusivo(store, fn) {
  const ch = identFila(store);
  const antes = ch ? (FILAS.get(ch) || Promise.resolve()) : filaGeral;
  const r = antes.then(fn, fn), fim = r.then(() => {}, () => {});
  if (ch) FILAS.set(ch, fim); else filaGeral = fim;
  return r;
}


/* ===== [exp notas] Anotações e diário de campanha (compartilhadas e do Mestre) =====
 * Coleções em registros PRÓPRIOS (nunca em GET /api/campanha, nunca nas fatias p: nem na área privada v:):
 *   n:eq = anotações da equipe (Mestre e jogadores com chave ativada leem e criam; qualquer um edita; só o autor ou o Mestre exclui)
 *   n:dc = diário da campanha, só entradas PÚBLICAS (todos os participantes leem; só o Mestre grava)
 *   n:ms = notas do Mestre e entradas de diário ainda secretas (só o Mestre lê e grava; "revelar" move uma entrada secreta para n:dc)
 * A identidade do autor vem da chave verificada no servidor (X-Chave -> personagem), nunca do corpo da requisição.
 * Cada nota tem versão "v": editar/excluir exige "base" igual à versão atual, senão 409 com a nota atual (sem sobrescrita silenciosa). */
export const KS = ['', 'f', 's', 'p']; // '', fato confirmado, suspeita, pista não verificada
export const NT_MAX = { eq: 60, dc: 100, ms: 100 };
const NID = /^[A-Za-z0-9_-]{6,40}$/;
const linksOk = l => Array.isArray(l) && l.length <= 8 && l.every(x => obj(x) && typeof x.t === 'string' && 'pnlq'.includes(x.t) && x.t.length === 1 && typeof x.i === 'string' && x.i.length >= 1 && x.i.length <= 40 && ((x.t !== 'p' && x.t !== 'n') || /^[\w-]{1,40}$/.test(x.i)));
/* devolve {nota} só com os campos que o cliente pode mandar, ou {erro} */
export function sanNota(x, escopo) {
  if (!obj(x)) return { erro: 'Nota inválida.' };
  if (typeof x.t !== 'string' || !x.t.trim() || x.t.length > 80) return { erro: 'Título obrigatório (até 80 caracteres).' };
  if (x.c !== undefined && !str(x.c, 2000)) return { erro: 'Texto até 2000 caracteres.' };
  if (x.k !== undefined && !KS.includes(x.k)) return { erro: 'Classificação inválida.' };
  if (x.g !== undefined && !str(x.g, 30)) return { erro: 'Categoria até 30 caracteres.' };
  if (x.s !== undefined && !str(x.s, 40)) return { erro: 'Sessão até 40 caracteres.' };
  if (x.l !== undefined && !linksOk(x.l)) return { erro: 'Vínculos inválidos (máximo 8).' };
  const n = { t: x.t.trim(), c: x.c || '', k: x.k || '', g: (x.g || '').trim(), s: (x.s || '').trim(), l: x.l || [] };
  if (escopo === 'ms') { if (x.tp !== undefined && x.tp !== 'n' && x.tp !== 'd') return { erro: 'Tipo inválido.' }; n.tp = x.tp === 'd' ? 'd' : 'n'; }
  return { nota: n };
}
const colVazia = () => ({ rev: 0, seq: 0, e: [] });
const outraKey = k => 'n:' + k;
/* quem é: {m:true} (Mestre com senha forte), {id} (jogador com chave ativada), {fraca:true} ou null */
export async function quem(store, cabM, chave, senhaReal) {
  if (cabM) {
    if (!ig(cabM, senhaReal || SENHA_PADRAO)) return null;
    return forte(senhaReal) ? { m: true, id: 'm' } : { fraca: true };
  }
  if (!CHAVE.test(String(chave || ''))) return null;
  const ac = await idPorChave(store, chave); // [1.2.111] chave que veio do código do personagem
  if (ac) return { m: false, id: ac };
  const hk = await sha(String(chave));
  let achou = null;
  for (const [kk, r] of await store.list('v:')) { const i = kk.slice(2); if (r && r.h && ig(r.h, hk) && !achou) achou = i; }
  return achou ? { m: false, id: achou } : null;
}
const vis = (x, m) => { const o = { ...x }; if (!m) delete o.tp; return o; };
async function tratarNotas(store, metodo, escopo, cabM, chave, corpoTxt, senhaReal) {
  const q = await quem(store, cabM, chave, senhaReal);
  if (q && q.fraca) return { status: 503, corpo: { erro: MSG_FRACA } };
  if (!q) return { status: cabM || chave ? 403 : 401, corpo: { erro: 'Acesso às anotações negado (chave de personagem ativada ou senha do Mestre).' } };
  if (metodo === 'GET') {
    if (escopo === 'ms') {
      if (!q.m) return { status: 403, corpo: { erro: 'Só o Mestre lê estas notas.' } };
      return { status: 200, corpo: { ok: true, ms: (await store.get(outraKey('ms'))) || colVazia() } };
    }
    if (escopo === 'eq' || escopo === 'dc') return { status: 200, corpo: { ok: true, [escopo]: (await store.get(outraKey(escopo))) || colVazia() } };
    return { status: 200, corpo: { ok: true, eq: (await store.get(outraKey('eq'))) || colVazia(), dc: (await store.get(outraKey('dc'))) || colVazia() } };
  }
  if (metodo !== 'PUT' || !escopo) return { status: 405, corpo: { erro: 'Método não permitido.' } };
  if (escopo === 'ms' && !q.m) return { status: 403, corpo: { erro: 'Só o Mestre mexe nestas notas.' } };
  if (escopo === 'dc' && !q.m) return { status: 403, corpo: { erro: 'Só o Mestre escreve no diário da campanha.' } };
  if (typeof corpoTxt !== 'string' || corpoTxt.length > 20000) return { status: 413, corpo: { erro: 'Dados grandes demais.' } };
  let o; try { o = JSON.parse(corpoTxt); } catch (e) { return { status: 400, corpo: { erro: 'JSON inválido.' } }; }
  if (!obj(o) || !['add', 'edit', 'del', 'revelar'].includes(o.op)) return { status: 400, corpo: { erro: 'Operação inválida.' } };
  if (o.op === 'revelar' && escopo !== 'ms') return { status: 400, corpo: { erro: 'Só se revela uma entrada secreta do Mestre.' } };
  if (typeof o.u !== 'string' || !NID.test(o.u)) return { status: 400, corpo: { erro: 'Identificador da nota inválido.' } };
  const k = outraKey(escopo), col = (await store.get(k)) || colVazia(), agora = Date.now();
  const e = col.e.slice(), i = e.findIndex(x => x.u === o.u), x = i >= 0 ? e[i] : null;
  const conflito = () => ({ status: 409, corpo: { erro: 'Outra pessoa alterou esta nota antes de você.', atual: x ? vis(x, q.m) : null, rev: col.rev } });
  let nova, resp = {};
  if (o.op === 'add') {
    if (x) return { status: 409, corpo: { erro: 'Já existe uma nota com este identificador.', atual: vis(x, q.m), rev: col.rev } };
    if (e.length >= NT_MAX[escopo]) return { status: 400, corpo: { erro: 'Limite de ' + NT_MAX[escopo] + ' notas nesta área.' } };
    const s = sanNota(o.nota, escopo); if (s.erro) return { status: 400, corpo: { erro: s.erro } };
    nova = { ...s.nota, u: o.u, a: q.id, e: q.id, o: agora, m: agora, v: 1, n: col.seq + 1 };
    e.push(nova); resp.nota = vis(nova, q.m);
    col.seq = col.seq + 1;
  } else {
    if (!x) return { status: 404, corpo: { erro: 'Nota não encontrada (pode ter sido excluída).', atual: null, rev: col.rev } };
    if (!int(o.base, 1, 1e9) || o.base !== x.v) return conflito();
    if (o.op === 'edit') {
      const s = sanNota(o.nota, escopo); if (s.erro) return { status: 400, corpo: { erro: s.erro } };
      const tp = escopo === 'ms' ? s.nota.tp : undefined;
      nova = { ...x, ...s.nota, u: x.u, a: x.a, o: x.o, n: x.n, e: q.id, m: agora, v: x.v + 1 };
      if (escopo !== 'ms') delete nova.tp; else nova.tp = tp;
      e[i] = nova; resp.nota = vis(nova, q.m);
    } else if (o.op === 'del') {
      if (escopo === 'eq' && !q.m && x.a !== q.id) return { status: 403, corpo: { erro: 'Só o autor da nota ou o Mestre pode excluí-la.' } };
      e.splice(i, 1); resp.removido = o.u;
    } else { // revelar: ms -> dc
      if (x.tp !== 'd') return { status: 400, corpo: { erro: 'Só entradas de diário podem ser reveladas (notas do Mestre ficam secretas).' } };
      const dk = outraKey('dc'), dst = await store.get(dk), dcol = dst || colVazia();
      if (dcol.e.length >= NT_MAX.dc) return { status: 400, corpo: { erro: 'O diário da campanha está cheio (' + NT_MAX.dc + ').' } };
      if (dcol.e.some(y => y.u === x.u)) return { status: 409, corpo: { erro: 'Esta entrada já está no diário público.' } };
      const pub1 = { ...x, a: 'm', e: 'm', m: agora, v: 1, n: dcol.seq + 1 }; delete pub1.tp;
      const dn = { rev: dcol.rev + 1, seq: dcol.seq + 1, e: [...dcol.e, pub1] };
      if (JSON.stringify(dn).length > MAXPRIV) return { status: 413, corpo: { erro: 'Dados grandes demais.' } };
      if (!(await gravar(store, dk, dst, dn))) return { status: 409, corpo: { erro: 'O diário mudou durante a operação; tente de novo.' } };
      e.splice(i, 1); resp.removido = o.u; resp.nota = pub1;
    }
  }
  const novo = { rev: col.rev + 1, seq: col.seq, e };
  if (JSON.stringify(novo).length > MAXPRIV) return { status: 413, corpo: { erro: 'Dados grandes demais.' } };
  const antes = col.rev ? col : undefined;
  if (!(await gravar(store, k, antes, novo))) return { status: 409, corpo: { erro: 'As notas mudaram durante a gravação; tente de novo.', atual: null, rev: col.rev } };
  return { status: 200, corpo: { ok: true, rev: novo.rev, ...resp } };
}

async function tratarPriv(store, metodo, id, acao, cabM, chave, corpoTxt, senhaReal, ativacao) {
  const mestreOk = !!cabM && ig(cabM, senhaReal || SENHA_PADRAO);
  if (acao === 'mestre') {
    if (metodo !== 'POST') return { status: 405, corpo: { erro: 'Método não permitido.' } };
    if (!mestreOk) return { status: 401, corpo: { erro: 'Senha incorreta.' } };
    return { status: 200, corpo: { ok: true, forte: forte(senhaReal) } };
  }
  if (mestreOk && !forte(senhaReal)) return { status: 503, corpo: { erro: MSG_FRACA } };
  const mestre = mestreOk;
  if (acao === 'todos') {
    if (metodo !== 'GET') return { status: 405, corpo: { erro: 'Método não permitido.' } };
    if (!mestre) return { status: 401, corpo: { erro: 'Só o Mestre (com a senha) lê todos.' } };
    const privs = {}, estado = {};
    for (const [k, v] of await store.list('v:')) privs[k.slice(2)] = pub(v);
    for (const i of new Set([...JOG, ...Object.keys(privs)])) estado[i] = flags(privs[i] ? await store.get('v:' + i) : null);
    return { status: 200, corpo: { ok: true, privs, estado } };
  }
  if (!idValido(id)) return { status: 404, corpo: { erro: 'Personagem sem área privada.' } };
  const k = 'v:' + id;
  if (acao === 'autorizar' || acao === 'liberar') {
    if (metodo !== 'PUT') return { status: 405, corpo: { erro: 'Método não permitido.' } };
    if (!mestre) return { status: 401, corpo: { erro: 'Só o Mestre (com a senha) pode.' } };
    const rec = await store.get(k);
    if (acao === 'liberar') {
      if (rec && (rec.h || rec.a)) { const n = { ...rec }; delete n.h; delete n.a; delete n.ta; if (!(await gravar(store, k, rec, n))) return { status: 409, corpo: { erro: 'O registro mudou durante a operação; tente de novo.' } }; }
      return { status: 200, corpo: { ok: true, id } };
    }
    if (rec && rec.h) return { status: 409, corpo: { erro: 'Este personagem já tem dono; libere o acesso antes de gerar um novo código.' } };
    const codigo = gerarCodigo(), ta = Date.now();
    const n = { ...(rec || { rev: 0, t: ta, por: 'm', ver: '', dados: {} }), a: await sha('ativacao:' + id + ':' + codigo), ta };
    if (!(await gravar(store, k, rec, n))) return { status: 409, corpo: { erro: 'O registro mudou durante a operação; tente de novo.' } };
    return { status: 200, corpo: { ok: true, id, codigo, expira: ta + EXP_ATIV } };
  }
  if (acao === 'ativar') {
    if (metodo !== 'PUT') return { status: 405, corpo: { erro: 'Método não permitido.' } };
    if (!CHAVE.test(String(chave || ''))) return { status: 401, corpo: { erro: 'Chave inválida.' } };
    if (!CODIGO.test(String(ativacao || ''))) return NEG;
    const ha = await sha('ativacao:' + id + ':' + ativacao), hk = await sha(String(chave));
    const rec = await store.get(k);
    if (!rec || !rec.a || rec.h || Date.now() - (rec.ta || 0) > EXP_ATIV || !ig(rec.a, ha)) return NEG;
    const n = { ...rec, h: hk }; delete n.a; delete n.ta;
    if (!(await gravar(store, k, rec, n))) return NEG;
    return { status: 200, corpo: { ok: true, id } };
  }
  if (metodo !== 'GET' && metodo !== 'PUT') return { status: 405, corpo: { erro: 'Método não permitido.' } };
  const hk = !mestre && CHAVE.test(String(chave || '')) ? await sha(String(chave)) : null;
  if (!mestre && !hk) return { status: 401, corpo: { erro: 'Falta a chave deste personagem.' } };
  const rec = await store.get(k);
  if (!mestre) {
    if (!rec || !rec.h) return { status: 403, corpo: { erro: 'Este personagem ainda não foi ativado pelo Mestre. Peça um código de ativação.' } };
    if (!ig(rec.h, hk)) return { status: 403, corpo: { erro: 'Chave não autorizada para este personagem (ela pode ter sido revogada).' } };
  }
  if (metodo === 'GET') return { status: 200, corpo: { ok: true, id, priv: rec ? pub(rec) : null } };
  if (typeof corpoTxt !== 'string' || corpoTxt.length > MAXPRIV) return { status: 413, corpo: { erro: 'Dados grandes demais.' } };
  let o; try { o = JSON.parse(corpoTxt); } catch (e) { return { status: 400, corpo: { erro: 'JSON inválido.' } }; }
  if (!obj(o)) return { status: 400, corpo: { erro: 'Faltam os dados.' } };
  const e = conferirPriv(o.dados);
  if (e) return { status: 400, corpo: { erro: e } };
  const antR = rec ? rec.rev : 0;
  if (o.base !== undefined && (+o.base || 0) !== antR) return { status: 409, corpo: { erro: 'Outro aparelho gravou antes.', rev: antR } };
  const ant = rec && rec.dados ? rec.dados : {};
  for (const p of ['inv', 'dia']) if (ant[p] && o.dados[p] && o.dados[p].r < ant[p].r) return { status: 409, corpo: { erro: 'A parte "' + p + '" enviada é mais antiga que a do site.', rev: antR } };
  const dados = { ...ant };
  for (const p of ['inv', 'dia']) if (o.dados[p] !== undefined) dados[p] = o.dados[p];
  const nova = { rev: antR + 1, t: Date.now(), por: mestre ? 'm' : 'j', ver: String(o.ver || '').slice(0, 12), dados };
  if (rec && rec.h) nova.h = rec.h;
  if (rec && rec.a) { nova.a = rec.a; nova.ta = rec.ta; }
  if (!(await gravar(store, k, rec, nova))) return { status: 409, corpo: { erro: 'O acesso ou os dados mudaram durante a gravação; tente de novo.' } };
  return { status: 200, corpo: { ok: true, id, rev: nova.rev, t: nova.t } };
}

/* [1.2.116] /api/campanha/geral: lista de campanhas da Campanha Textual e a ativa (todos leem, só o Mestre grava).
 * /api/campanha/mdados: dados do Mestre que não são de um personagem (figurantes, opções de partida, preferências) — só o Mestre. */
async function tratarGeral(store, metodo, nome, cabM, corpoTxt, senhaReal) {
  const mestre = !!cabM && ig(cabM, senhaReal || SENHA_PADRAO) && forte(senhaReal);
  const k = 'g:' + nome, max = nome === 'geral' ? MAXGERAL : MAXMDADOS;
  if (metodo === 'GET') {
    if (nome === 'mdados' && !mestre) return { status: 401, corpo: { erro: 'Só o Mestre.' } };
    const v = await store.get(k);
    return { status: 200, corpo: { ok: true, rev: v ? v.rev : 0, t: v ? v.t : 0, dados: v ? v.dados : null } };
  }
  if (metodo !== 'PUT') return { status: 405, corpo: { erro: 'Método não permitido.' } };
  if (!mestre) return { status: 401, corpo: { erro: 'Só o Mestre (com a senha) grava.' } };
  if (typeof corpoTxt !== 'string' || corpoTxt.length > max) return { status: 413, corpo: { erro: 'Dados grandes demais.' } };
  let o; try { o = JSON.parse(corpoTxt); } catch (e) { return { status: 400, corpo: { erro: 'JSON inválido.' } }; }
  if (!obj(o) || !obj(o.dados)) return { status: 400, corpo: { erro: 'Faltam os dados.' } };
  const ant = await store.get(k), rev = ant ? ant.rev : 0;
  if (o.base !== undefined && (+o.base || 0) !== rev) return { status: 409, corpo: { erro: 'Outro aparelho do Mestre gravou antes.', rev, dados: ant ? ant.dados : null } };
  const nova = { rev: rev + 1, t: Date.now(), dados: o.dados };
  await store.put(k, nova);
  return { status: 200, corpo: { ok: true, rev: nova.rev, t: nova.t } };
}
export async function tratar(store, metodo, caminho, cabecalhoMestre, corpoTxt, senhaReal, cabecalhoChave, cabecalhoAtivacao) {
  const mn = caminho.match(/^\/api\/campanha\/notas(?:\/(eq|dc|ms))?$/); // [exp notas] antes das rotas de personagem ('notas' não é um id)
  if (mn) return metodo === 'GET' ? tratarNotas(store, metodo, mn[1] || null, cabecalhoMestre, cabecalhoChave, corpoTxt, senhaReal) : exclusivo(store, () => tratarNotas(store, metodo, mn[1] || null, cabecalhoMestre, cabecalhoChave, corpoTxt, senhaReal));
  if (caminho === '/api/campanha/ctlista') { // [1.2.141] campanhas da Campanha Textual que têm dados no site (para recuperar uma que saiu da lista) — só o Mestre
    if (metodo !== 'GET') return { status: 405, corpo: { erro: 'Método não permitido.' } };
    if (!(cabecalhoMestre && ig(cabecalhoMestre, senhaReal || SENHA_PADRAO) && forte(senhaReal))) return { status: 401, corpo: { erro: 'Só o Mestre (com a senha).' } };
    const camps = [];
    for (const [k, v] of await store.list('ct:')) { const m = k.match(/^ct:([a-z0-9_-]+):meta$/); if (m && v && v.rev > 0) camps.push({ id: m[1], rev: v.rev, t: v.t || 0, tam: v.tam || 0 }); }
    camps.sort((a, b) => (b.t || 0) - (a.t || 0));
    return { status: 200, corpo: { ok: true, camps } };
  }
  const mg = caminho.match(/^\/api\/campanha\/(geral|mdados)$/); // [1.2.116] dados gerais da campanha (públicos) e dados do Mestre
  if (mg) return exclusivo(store, () => tratarGeral(store, metodo, mg[1], cabecalhoMestre, corpoTxt, senhaReal));
  const mp = caminho.match(/^\/api\/campanha\/(?:(priv|mestre)|([a-z][a-z0-9_]{1,23})\/(priv|liberar|autorizar|ativar))$/);
  if (mp) return tratarPriv(store, metodo, mp[1] ? null : mp[2], mp[1] ? (mp[1] === 'mestre' ? 'mestre' : 'todos') : mp[3], cabecalhoMestre, cabecalhoChave, corpoTxt, senhaReal, cabecalhoAtivacao);
  const m = caminho.match(/^\/api\/campanha(?:\/([a-z][a-z0-9_]{1,23}))?$/);
  if (!m) return { status: 404, corpo: { erro: 'Caminho desconhecido.' } };
  const id = m[1] || null;
  if (metodo === 'GET') {
    if (!id) {
      const pers = {};
      for (const [k, v] of await store.list('p:')) pers[k.slice(2)] = v;
      return { status: 200, corpo: { ok: true, pers, agora: Date.now() } };
    }
    if (!idValido(id)) return { status: 404, corpo: { erro: 'Personagem desconhecido.' } };
    const v = await store.get('p:' + id);
    return { status: 200, corpo: { ok: true, id, fatia: v || null } };
  }
  if (metodo === 'PUT' && id) {
    if (!idValido(id)) return { status: 404, corpo: { erro: 'Personagem desconhecido.' } };
    const mestre = ig(cabecalhoMestre, senhaReal || SENHA_PADRAO) && !!cabecalhoMestre;
    if (NPC.includes(id) && !mestre) return { status: 401, corpo: { erro: 'Só o Mestre (com a senha) grava este personagem.' } };
    if (!mestre) { const q = await quem(store, '', cabecalhoChave, ''); if (!q || q.id !== id) return { status: 401, corpo: { erro: 'Entre com o código deste personagem para gravar.' } }; } // [1.2.111]
    if (typeof corpoTxt !== 'string' || corpoTxt.length > MAXFATIA) return { status: 413, corpo: { erro: 'Dados grandes demais.' } };
    let o; try { o = JSON.parse(corpoTxt); } catch (e) { return { status: 400, corpo: { erro: 'JSON inválido.' } }; }
    if (!o || typeof o.dados !== 'object' || o.dados === null || Array.isArray(o.dados)) return { status: 400, corpo: { erro: 'Faltam os dados.' } };
    const ant = await store.get('p:' + id);
    // [1.2.116] devaneios trancados (dvl) são do Mestre: o jogador não muda
    if (!mestre) { const dv = ant && ant.dados ? ant.dados.dvl : undefined; if (dv === undefined) delete o.dados.dvl; else o.dados.dvl = dv; }
    if (ant && o.base !== undefined && (+o.base || 0) !== ant.rev) return { status: 409, corpo: { erro: 'Outro aparelho gravou antes.', rev: ant.rev } };
    // [1.2.151] nada que já está no site some por uma gravação que não o traz (ex.: aparelho que perdeu o save grava só o baralho e apagava a ficha)
    const dados = (o.zerar && mestre) || !(ant && ant.dados && typeof ant.dados === 'object' && !Array.isArray(ant.dados)) ? o.dados : { ...ant.dados, ...o.dados }; // zerar: o Mestre resetou a ficha de propósito
    const nova = { rev: (ant ? ant.rev : 0) + 1, t: Date.now(), por: mestre ? 'm' : 'j', ver: String(o.ver || '').slice(0, 12), dados };
    await store.put('p:' + id, nova);
    const fundiu = dados !== o.dados && ant && ant.dados && typeof ant.dados === 'object' ? Object.keys(ant.dados).filter(c => !(c in o.dados)) : [];
    return { status: 200, corpo: { ok: true, id, rev: nova.rev, t: nova.t, ...(fundiu.length ? { fundiu, dados } : {}) } };
  }
  return { status: 405, corpo: { erro: 'Método não permitido.' } };
}
