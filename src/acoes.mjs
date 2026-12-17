/* Dreamers – Campanha Textual, Fase B (1.2.85): AÇÕES DO JOGADOR VALIDADAS NO SERVIDOR.
 *
 * O aparelho do jogador deixa de gravar dinheiro, reputação, local e viagens. Ele PEDE uma ação (POST /api/ct/<camp>/acao) e o servidor
 * confere (quem é, onde está, preço, saldo, reputação), aplica na fatia do personagem e devolve o resultado. O jogador só ainda grava o inventário.
 * Ações: comprar, hospedar, trocar, transferir, quitar, missao (aceitar/abandonar), viagem (iniciar), rolar (dados do servidor).
 * Limites assumidos (documentados): o preço da PASSAGEM de uma viagem e o trajeto são calculados no aparelho (a rede de rotas está só no cliente);
 * o servidor confere dono, saldo, valores positivos e tamanho, mas não recalcula a rota. Folha, prazos e chegadas continuam no aparelho do Mestre (Fase C).
 */
import CID_PAIS from './cid_pais.mjs';
import TAB from './tabelas.mjs';
import { evSorteia, evAplica, evTexto, evLista } from './eventos.mjs'; // [1.2.125] eventos do Explorar
import { rolar, testeTxt, PER_BICO, pagaBico, PSK } from './pericia.mjs'; // [1.2.127] testes de perícia
import { tratarCrime, crmCfg, cadDe, fronteira, abdVencido, soltaAbd } from './crime.mjs'; // [1.2.138] crimes
import { tratarLpj, lpjTick } from './lpj.mjs'; // [1.2.138] lojas dos personagens
import { CID_NOME, PJ_NOME } from './nomes.mjs';
const R = (status, corpo) => ({ status, corpo });
const r2 = v => Math.round(v * 100) / 100;
const MAX_EXT = 300, D = 24 * 3600e3;
const aleat = (n) => { const a = new Uint32Array(n); (globalThis.crypto || {}).getRandomValues ? globalThis.crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.floor(Math.random() * 4294967296)); return a; };
export const COD_PAIS = { SLT: 'Salus', RGL: 'New Regalo', IWA: 'Iwanaga', CRZ: 'Quedas Brasis' };
const FAT_VAZIA = () => ({ car: { c: {}, vida: null, dev: null, pay: null, ext: [] }, inv: null, loc: null, rep: null, viag: [] });
const CT_IDS_L = ['bee', 'dyuran', 'evory', 'kaz', 'nox', 'sanah', 'seoyeon', 'tova', 'wilde', 'will'];
const getItem = async (store, camp, n) => { const x = await store.get('ct:' + camp + ':i:' + n); return x ? x.v : null; };
/* 1.2.105: lugares do mapa conhecidos por jogador (fat.mapc = ids de cidades). Padrão: as capitais; o local atual entra sozinho. */
const MAPC_CAPS = ['carcosa', 'begston', 'convergencia-brasil', 'setor-central'];
export function mapcAjusta(v) { if (!v || typeof v !== 'object') return v; const m = Array.isArray(v.mapc) ? v.mapc.filter(x => CID_PAIS[x]) : MAPC_CAPS.slice(); if (v.loc && CID_PAIS[v.loc] && !m.includes(v.loc)) m.push(v.loc); v.mapc = [...new Set(m)]; return v; }
/* 1.2.135: céu de nuvens do mapa. fat.ceu = blocos abertos para o personagem ('salus','qb','nr','iw','templo').
   O país onde o personagem está entra sozinho (passar pessoalmente abre o país); o Templo só o Mestre abre. */
export const CEU_BLOCOS = ['salus', 'qb', 'nr', 'iw', 'templo'];
const CEU_PB = { 'Salus': 'salus', 'Quedas Brasis': 'qb', 'New Regalo': 'nr', 'Iwanaga': 'iw' };
export function ceuAjusta(v) { if (!v || typeof v !== 'object') return v; const c = Array.isArray(v.ceu) ? v.ceu.filter(x => CEU_BLOCOS.includes(x)) : []; const b = v.loc && CEU_PB[CID_PAIS[v.loc]]; if (b && !c.includes(b)) c.push(b); v.ceu = [...new Set(c)]; return v; }
async function gravaFatia(store, camp, id, cur, v) {
  mapcAjusta(v); ceuAjusta(v);
  const K = 'ct:' + camp + ':s:' + id, n = { r: (cur ? cur.r : 0) + 1, t: Date.now(), v };
  await store.put(K, n);
  const sv = (await store.get('ct:' + camp + ':slv')) || {}; sv[id] = n.r; await store.put('ct:' + camp + ':slv', sv);
  return n;
}
async function gravaItem(store, camp, nome, valor) {
  const metaK = 'ct:' + camp + ':meta', meta = (await store.get(metaK)) || { rev: 0, t: 0, tam: 0 };
  const rev = meta.rev + 1; await store.put('ct:' + camp + ':i:' + nome, { r: rev, v: valor });
  await store.put(metaK, { ...meta, rev, t: Date.now() });
}
const lanca = (car, id, cod, v, t, w) => { car.c = car.c || {}; car.c[cod] = r2((car.c[cod] || 0) + v); car.ext = [{ w, id, cod, v: r2(v), t, srv: 1 }, ...(car.ext || [])].slice(0, MAX_EXT); };
const saldo = (car, cod) => ((car && car.c) || {})[cod] || 0;
/* "agora" do mundo, igual ao jogo: base + (tempo real - última sincronização) × velocidade */
const mundoAgora = T => (T && Number.isFinite(T.base) && Number.isFinite(T.lastSync)) ? T.base + (Date.now() - T.lastSync) * (T.rate === undefined ? 1 : T.rate) : null;
export const PAISES_REP = ['Salus', 'New Regalo', 'Iwanaga', 'Quedas Brasis'];
/* Reputação por país (1.2.87): fat.rep pode ser número (antigo: vale para todos os países), objeto {país: valor} ou nulo (todos no valor inicial). */
export const repMapa = (x, rc) => { const ini = rc.ini === undefined ? 50 : rc.ini, o = {}; PAISES_REP.forEach(p => { o[p] = (x && typeof x === 'object') ? (x[p] === undefined ? ini : x[p]) : (typeof x === 'number' ? x : ini); }); return o; };
export const repDe = (fat, rc, pais) => { const m = repMapa(fat.rep, rc); if (pais && m[pais] !== undefined) return m[pais]; const v = Object.values(m); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); };
export const repMuda = (fat, rc, pais, d) => { const m = repMapa(fat.rep, rc); m[pais] = Math.max(0, Math.min(100, Math.round(m[pais] + d))); fat.rep = m; };
const multDe = (rv, rc) => { let k = 0; (rc.faixas || []).forEach((x, i) => { if (rv >= x.min) k = i; }); const m = (rc.mult || [])[k]; return m === undefined ? 1 : m; };
const faixaNome = (rv, rc) => { let r = (rc.faixas || [{ nome: '?' }])[0]; (rc.faixas || []).forEach(x => { if (rv >= x.min) r = x; }); return r.nome; };
const codCid = (cid, eco) => { const p = CID_PAIS[cid]; return p && eco.moedas && eco.moedas[p] ? eco.moedas[p].cod : 'RGL'; };
export const _fat = FAT_VAZIA;
/* Ações do dia (1.2.88): 3 por dia do mundo, acumulando até 6. Renovam na virada do dia do mundo. Quem controla é o servidor. */
export const ACO_DIA = 3, ACO_MAX = 6;
export const acoesAtual = (fat, w) => { const hoje = Math.floor(w / D) + 1, a = fat.acoes; if (!a || !Number.isFinite(a.n) || !Number.isFinite(a.dia)) return { n: ACO_DIA, dia: hoje }; return { n: Math.min(ACO_MAX, Math.max(a.n, Math.min(ACO_MAX, a.n + ACO_DIA * Math.max(0, hoje - a.dia)))), dia: Math.max(a.dia, hoje) }; };

/* [1.2.138] ajudas passadas aos módulos de crimes e lojas dos personagens (sem import circular) */
const realH = (min, max) => { const a = aleat(1); return min + (max - min) * (a[0] / 4294967296); };
export const HLP = { R, FAT_VAZIA, CID_PAIS, getItem, gravaItem, gravaFatia, lanca, saldo, repMuda, repDe, codCid, acoesAtual, rolar, testeTxt, real: realH,
  dvDe: (eco, pais) => { const c = ((eco && eco.custo) || {})[pais]; return c ? (c.alu + c.ali + c.tra) / 30 : 0; },
  cidNome: id => CID_NOME[id] || id || '?', nomeDe: id => PJ_NOME[id] || id };
export { lpjTick, crmCfg, fronteira, abdVencido, soltaAbd };

/* ===== 1.2.90 DESAFIOS: duelo entre personagens da mesma cidade e luta contra Pesadelo =====
 * Estado em ct:<camp>:d  { seq, duelos[], pes[], ativos[], dia }. Regras (decisões do Mestre, 07/12/2026):
 *  - Duelo: só na mesma cidade (nenhum viajando). Aposta combinada: dinheiro (por moeda), reputação, itens, ou nada. O perdedor paga ao vencedor.
 *  - Nocaute: o vencedor escolhe poupar, roubar (todo o dinheiro e tudo da mochila, não só o que foi apostado; custa reputação, valor do Mestre em des.rouboRep)
 *    ou finalizar (morte definitiva; reputação do vencedor muda pelo valor da ficha do perdedor: des.fichas[id].finRep).
 *  - Pesadelo: o Mestre lança, ou ele surge sozinho (1 sorteio por dia do mundo) nas cidades nativas da ficha, ou jogadores pedem a caçada de um específico.
 *    Cada ficha (des.pes[]) tem prêmio e punição. A luta roda no aparelho do Mestre (sala das cartas); ele registra o resultado e o servidor aplica.
 * Os números padrão são PLACEHOLDERS (pendencias/textos_placeholder_campanha_textual.md). */
const KD = camp => 'ct:' + camp + ':d';
const DES_PAD = { rouboRep: -5, finRep: -10, pes: [], surgir: true, expPed: 2, expAc: 3 };
export const estadoDes = async (store, camp) => { const x = await store.get(KD(camp)); return { seq: 0, duelos: [], pes: [], ativos: [], dia: 0, npcMortos: {}, npcBes: {}, est: [], estLog: [], ...(x && typeof x === 'object' ? x : {}) }; };
const cfgDes = async (store, camp) => { const x = await getItem(store, camp, 'des'); return { ...DES_PAD, ...(x && typeof x === 'object' ? x : {}) }; };
const invNovo = () => ({ bag: true, items: [], next: 1 });
const invAdd = (fat, it, q, loc) => { const inv = (fat.inv && Array.isArray(fat.inv.items)) ? fat.inv : (fat.inv = invNovo()); if (typeof inv.next !== 'number') inv.next = 1 + inv.items.reduce((m, i) => Math.max(m, i.id || 0), 0); const l = loc || 'g', ex = inv.items.find(i => i.n === it.n && i.p === it.p && i.v === it.v && i.loc === l); if (ex) ex.q += q; else inv.items.push({ id: inv.next++, n: it.n, p: it.p, v: it.v, q, loc: l }); };
const diario = (fat, w, tipo, txt, onde) => { if (!fat.acoes || !Number.isFinite(fat.acoes.n)) fat.acoes = { ...(fat.acoes || {}), ...acoesAtual(fat, w) }; fat.acoes.diario = [{ w, tipo, txt, onde }, ...(fat.acoes.diario || [])].slice(0, 20); };
export const ABERTO_D = ['pendente', 'aceito', 'sala', 'confirmar', 'contestado', 'nocaute'], ABERTO_P = ['pedido', 'aceito', 'sala'];
/* [1.2.117] lutas iniciadas por jogador rodam no aparelho dele: semente do servidor, estado salvo a cada turno, resultado com registro;
 * duelo entre jogadores só vale com a confirmação do outro; o Mestre revê e pode anular (desfaz dinheiro, reputação, itens e morte). */
const KL = (camp, id) => 'ct:' + camp + ':luta:' + id;
const LUTA_MIN_MS = 15000, LUTA_MAX_EST = 300000, REG_MAX = 600;
const regLimpo = l => (Array.isArray(l) ? l : []).slice(0, REG_MAX).map(x => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').slice(0, 220));
const semente = () => { const a = new Uint32Array(1); (globalThis.crypto || {}).getRandomValues ? globalThis.crypto.getRandomValues(a) : (a[0] = Math.floor(Math.random() * 4294967295)); return a[0] >>> 0; };
const salaOk = c => typeof c === 'string' && /^[A-Z0-9]{4,12}$/.test(c) ? c : null;
const apostaLimpa = (a) => {
  a = a && typeof a === 'object' ? a : {}; const din = {};
  for (const [c, v] of Object.entries(a.din || {})) { const n = +v; if (!(n > 0)) continue; if (!COD_PAIS[c] || !Number.isFinite(n) || n > 1e6) return 'Moeda ou valor da aposta inválidos.'; din[c] = r2(n); }
  const rep = Math.round(+a.rep || 0); if (rep < 0 || rep > 50) return 'A aposta de reputação vai de 0 a 50.';
  return { din, rep };
};
const itensLimpos = (l) => { if (l == null) return []; if (!Array.isArray(l) || l.length > 20) return null; const o = []; for (const x of l) { const id = Math.round(+x.id), q = Math.round(+x.q || 1); if (!(id >= 1) || !(q >= 1 && q <= 999)) return null; if (o.some(y => y.id === id)) return null; o.push({ id, q }); } return o; };
const comNome = (fat, l) => l.map(x => { const it = ((fat.inv && fat.inv.items) || []).find(i => i.id === x.id); return { ...x, n: it ? String(it.n).slice(0, 60) : '?' }; });
const confereLado = (fat, nome, din, itens) => {
  for (const [c, v] of Object.entries(din)) if (saldo(fat.car, c) < v) return nome + ' não tem ' + v + ' ' + c + ' (tem ' + saldo(fat.car, c) + ').';
  for (const x of itens) { const it = ((fat.inv && fat.inv.items) || []).find(i => i.id === x.id); if (!it || it.q < x.q) return nome + ' não tem o item #' + x.id + ' na quantidade apostada.'; }
  return '';
};
export async function tratarDes(store, camp, b, eu, mestre, ctx) {
  const { eco, w, rc, cur0 } = ctx; void cur0;
  const erro = (t) => R(200, { ok: false, erro: t });
  if (!mestre && !eu) return R(403, { erro: 'Só o jogador dono do personagem (com a chave) ou o Mestre.' });
  if (w === null) return erro('O relógio do mundo ainda não foi enviado ao servidor.');
  const cfg = await cfgDes(store, camp), st = await estadoDes(store, camp), F = {};
  const car = async (id) => { if (F[id]) return F[id]; const c = await store.get('ct:' + camp + ':s:' + id); if (!c) return null; const fat = { ...FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) }; fat.car = fat.car || FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || []; return (F[id] = { cur: c, fat }); };
  const salva = async () => { for (const [id, x] of Object.entries(F)) await gravaFatia(store, camp, id, await store.get('ct:' + camp + ':s:' + id), x.fat); await store.put(KD(camp), st); };
  const noId = (id) => (id && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null;
  const dp = (id) => st.duelos.find(d => d.id === id), pp = (id) => st.pes.find(d => d.id === id);
  // [1.2.117] fotografia antes de aplicar um resultado: depois guarda a diferença (dinheiro, reputação, itens, morte) para o Mestre poder anular
  let FOTO = null;
  const fotoDe = (fat) => ({ c: { ...((fat.car && fat.car.c) || {}) }, rep: repMapa(fat.rep, rc), it: Object.fromEntries((((fat.inv && fat.inv.items) || [])).map(i => [i.n + '|' + i.p + '|' + i.v + '|' + i.loc, i.q])), morto: fat.morto || null });
  const fotografa = async (rec, ids) => { const a = {}; for (const id of ids) { const X = await car(id); if (X) a[id] = fotoDe(X.fat); } FOTO = { rec, a }; };
  const calcDelta = () => { if (!FOTO) return; const dl = {}; for (const [id, a] of Object.entries(FOTO.a)) { const X = F[id]; if (!X) continue; const b2 = fotoDe(X.fat), x = { c: {}, rep: {}, it: {}, morto: null };
      for (const k of new Set([...Object.keys(a.c), ...Object.keys(b2.c)])) { const v = r2((b2.c[k] || 0) - (a.c[k] || 0)); if (v) x.c[k] = v; }
      for (const k of Object.keys(b2.rep)) { const v = (b2.rep[k] || 0) - (a.rep[k] || 0); if (v) x.rep[k] = v; }
      for (const k of new Set([...Object.keys(a.it), ...Object.keys(b2.it)])) { const v = (b2.it[k] || 0) - (a.it[k] || 0); if (v) x.it[k] = v; }
      if (!a.morto && b2.morto) x.morto = true; dl[id] = x; }
    const ant = FOTO.rec.delta || {}, nov = { ...ant };
    for (const [id, x] of Object.entries(dl)) { const o = ant[id]; if (!o) { nov[id] = x; continue; } const m = { c: { ...o.c }, rep: { ...o.rep }, it: { ...o.it }, morto: o.morto || x.morto };
      for (const [k, v] of Object.entries(x.c)) m.c[k] = r2((m.c[k] || 0) + v); for (const [k, v] of Object.entries(x.rep)) m.rep[k] = (m.rep[k] || 0) + v; for (const [k, v] of Object.entries(x.it)) m.it[k] = (m.it[k] || 0) + v; nov[id] = m; }
    FOTO.rec.delta = nov; FOTO = null; };
  const fim = async (msg, extra) => { calcDelta(); await salva(); return R(200, { ok: true, msg, ...(extra || {}) }); };
  const moedaDe = (cid) => { const p = CID_PAIS[cid], m = p && eco && eco.moedas && eco.moedas[p]; return m ? m.cod : null; };
  const tipo = b.tipo;
  const npcs = (cfg.npcs && typeof cfg.npcs === 'object') ? cfg.npcs : {}, ehNpc = (id) => !!(id && npcs[id]), npcVivo = (id) => ehNpc(id) && !(st.npcMortos || {})[id];
  const semNpc = (d) => { const pj = d.npc === 'a' ? d.de : d.a, np = d.npc === 'a' ? d.a : d.de; return { pj, np }; };

  if (tipo === 'duelo_desafiar') {
    if (mestre || !eu) return erro('Só um jogador desafia.'); const alvo = noId(b.alvo); if (!alvo || alvo === eu) return erro('Escolha outro personagem.');
    if (ehNpc(alvo)) {
      const A = await car(eu); if (!A || A.fat.morto) return erro('Sem ficha ativa.'); if (!npcVivo(alvo)) return erro('Esse NPC não está disponível.');
      if (!CID_PAIS[A.fat.loc] || npcs[alvo].cid !== A.fat.loc) return erro('Esse NPC não está na sua cidade.');
      if (st.duelos.some(d => d.estado === 'sala' && (d.de === eu || d.a === eu || d.de === alvo || d.a === alvo))) return erro('Você ou o NPC estão numa luta agora.');
      const d = { id: 'd' + (++st.seq), de: eu, a: alvo, npc: 'a', cid: A.fat.loc, pais: CID_PAIS[A.fat.loc], aposta: { din: {}, rep: 0 }, itens: { [eu]: [], [alvo]: [] }, estado: 'pendente', t: w, exp: w + cfg.expPed * D, log: [] };
      st.duelos = [d, ...st.duelos].slice(0, 100); return fim(eu + ' desafiou o NPC ' + alvo + '. O Mestre responde.', { duelo: d.id });
    }
    const A = await car(eu), B = await car(alvo); if (!A || !B) return erro('O adversário ainda não tem ficha no servidor.');
    if (A.fat.morto || B.fat.morto) return erro('Personagem morto não duela.');
    if (!CID_PAIS[A.fat.loc] || A.fat.loc !== B.fat.loc) return erro('Os dois precisam estar na mesma cidade.');
    if (st.duelos.some(d => d.estado === 'sala' && (d.de === eu || d.a === eu || d.de === alvo || d.a === alvo))) return erro('Um dos dois está numa luta agora.');
    const ap = apostaLimpa(b.aposta); if (typeof ap === 'string') return erro(ap); const it = itensLimpos(b.itens); if (!it) return erro('Itens da aposta inválidos.');
    const ce = confereLado(A.fat, eu, ap.din, it); if (ce) return erro(ce);
    const d = { id: 'd' + (++st.seq), de: eu, a: alvo, cid: A.fat.loc, pais: CID_PAIS[A.fat.loc], aposta: ap, itens: { [eu]: comNome(A.fat, it), [alvo]: [] }, estado: 'pendente', t: w, exp: w + cfg.expPed * D, log: [] };
    st.duelos = [d, ...st.duelos].slice(0, 100);
    return fim(eu + ' desafiou ' + alvo + '.', { duelo: d.id });
  }
  if (tipo === 'duelo_npc') {
    if (!mestre) return erro('Só o Mestre lança um NPC contra um jogador.'); const np = noId(b.npc), al = noId(b.alvo); if (!npcVivo(np)) return erro('NPC indisponível.');
    const B = await car(al); if (!B || B.fat.morto) return erro('O jogador não tem ficha ativa.'); if (!CID_PAIS[B.fat.loc] || npcs[np].cid !== B.fat.loc) return erro('O NPC e o jogador precisam estar na mesma cidade.');
    if (st.duelos.some(d => ABERTO_D.includes(d.estado) && (d.de === al || d.a === al || d.de === np || d.a === np))) return erro('Um dos dois já está em um desafio aberto.');
    const d = { id: 'd' + (++st.seq), de: np, a: al, npc: 'de', cid: B.fat.loc, pais: CID_PAIS[B.fat.loc], aposta: { din: {}, rep: 0 }, itens: { [np]: [], [al]: [] }, estado: 'pendente', t: w, exp: w + cfg.expPed * D, log: [{ w, t: 'O NPC ' + np + ' desafiou ' + al + '.' }] };
    st.duelos = [d, ...st.duelos].slice(0, 100); return fim('NPC lançado contra ' + al + '.', { duelo: d.id });
  }
  if (tipo === 'duelo_responder' && b.id && dp(b.id) && dp(b.id).npc === 'a') {
    const d = dp(b.id); if (!mestre || d.estado !== 'pendente') return erro('Só o Mestre responde pelo NPC.');
    if (!b.aceitar) { d.estado = 'recusado'; d.log.unshift({ w, t: 'O Mestre recusou pelo NPC.' }); return fim('Desafio recusado.'); }
    const A = await car(d.de); if (!A || A.fat.loc !== d.cid || !npcVivo(d.a) || npcs[d.a].cid !== d.cid) { d.estado = 'cancelado'; return fim('Mudou de cidade ou o NPC não está mais ali: cancelado.'); }
    d.estado = 'aceito'; d.exp = w + cfg.expAc * D; d.log.unshift({ w, t: 'O Mestre aceitou pelo NPC.' }); return fim('Desafio aceito. ' + d.de + ' começa a luta no aparelho dele.');
  }
  if (tipo === 'duelo_responder' && b.id && dp(b.id) && dp(b.id).npc === 'de') {
    const d = dp(b.id); if (d.estado !== 'pendente' || d.a !== eu) return erro('Desafio indisponível.');
    if (!b.aceitar) { d.estado = 'recusado'; d.log.unshift({ w, t: d.a + ' recusou o NPC.' }); return fim('Desafio recusado.'); }
    const B = await car(d.a); if (!B || B.fat.loc !== d.cid || !npcVivo(d.de) || npcs[d.de].cid !== d.cid) { d.estado = 'cancelado'; return fim('Mudou de cidade ou o NPC não está mais ali: cancelado.'); }
    d.estado = 'aceito'; d.exp = w + cfg.expAc * D; d.log.unshift({ w, t: d.a + ' aceitou.' }); return fim('Desafio aceito. Quem desafiou começa a luta no aparelho dele.');
  }
  if (tipo === 'duelo_responder') {
    const d = dp(b.id); if (!d || d.estado !== 'pendente' || d.a !== eu) return erro('Desafio indisponível.');
    if (!b.aceitar) { d.estado = 'recusado'; d.log.unshift({ w, t: d.a + ' recusou.' }); return fim('Desafio recusado.'); }
    const A = await car(d.de), B = await car(d.a); if (!A || !B || A.fat.loc !== d.cid || B.fat.loc !== d.cid) { d.estado = 'cancelado'; return fim('Os dois não estão mais na mesma cidade: desafio cancelado.'); }
    const it = itensLimpos(b.itens); if (!it) return erro('Itens da aposta inválidos.');
    let ce = confereLado(B.fat, d.a, d.aposta.din, it) || confereLado(A.fat, d.de, d.aposta.din, d.itens[d.de]); if (ce) return erro(ce);
    d.itens[d.a] = comNome(B.fat, it); d.estado = 'aceito'; d.exp = w + cfg.expAc * D; d.log.unshift({ w, t: d.a + ' aceitou.' });
    return fim('Desafio aceito. Quem desafiou começa a luta no aparelho dele.');
  }
  if (tipo === 'duelo_cancelar') {
    const d = dp(b.id); if (!d || !ABERTO_D.includes(d.estado) || d.estado === 'nocaute') return erro('Desafio indisponível.');
    if (!mestre && !(d.de === eu && d.estado === 'pendente')) return erro('Só quem desafiou (antes de aceitar) ou o Mestre cancela.');
    d.estado = 'cancelado'; d.log.unshift({ w, t: 'Cancelado' + (mestre ? ' pelo Mestre.' : '.') }); return fim('Desafio cancelado.');
  }
  /* [1.2.117] quem desafiou (ou o jogador, contra NPC) começa a luta no próprio aparelho */
  const hostDe = d => d.npc ? semNpc(d).pj : d.de;
  if (tipo === 'duelo_iniciar') {
    const d = dp(b.id); if (!d || d.estado !== 'aceito') return erro('O desafio não está aceito.'); const h = hostDe(d);
    if (!mestre && eu !== h) return erro('Quem começa a luta é ' + h + '.');
    if (st.duelos.some(x => x !== d && x.estado === 'sala' && [x.de, x.a].some(i => i === d.de || i === d.a))) return erro('Um dos dois está em outra luta agora.');
    d.estado = 'sala'; d.host = h; d.seed = semente(); d.t0 = Date.now(); d.sala = salaOk(b.sala); d.exp = w + cfg.expAc * D; d.log.unshift({ w, t: 'Luta começou no aparelho de ' + h + '.' });
    const eqps = {}; for (const i of [d.de, d.a]) { const X = await car(i); if (X) eqps[i] = eqpLuta(X.fat); } // [1.2.126] cada um luta com o que equipou
    return fim('Luta começou.', { seed: d.seed, duelo: d.id, eqps, fdLuta: (await cfgEqp(store, camp)).fardoLuta !== false });
  }
  if (tipo === 'duelo_confirmar') {
    const d = dp(b.id); if (!d || d.estado !== 'confirmar' || !d.prop) return erro('Não há resultado para confirmar.');
    const outro = d.prop.por === d.de ? d.a : d.de; if (!mestre && eu !== outro) return erro('Quem confirma é ' + outro + '.');
    if (!b.concordo) { d.estado = 'contestado'; d.log.unshift({ w, t: outro + ' não confirmou o resultado: o Mestre decide.' }); return fim('Resultado contestado: o Mestre decide.'); }
    b.venc = d.prop.venc; b.noc = d.prop.noc; b.__aplicar = 1; d.log.unshift({ w, t: outro + ' confirmou o resultado.' });
  }
  if (tipo === 'duelo_sala') {
    if (!mestre) return erro('Só o Mestre abre a sala.'); const d = dp(b.id); if (!d || d.estado !== 'aceito') return erro('Desafio não está aceito.');
    d.estado = 'sala'; d.log.unshift({ w, t: 'Sala aberta pelo Mestre.' }); return fim('Sala marcada como aberta.');
  }
  if (tipo === 'duelo_resultado' || (tipo === 'duelo_confirmar' && b.__aplicar)) {
    const d = dp(b.id); if (!d || !['aceito', 'sala', 'confirmar', 'contestado'].includes(d.estado)) return erro('Desafio não está em luta.');
    if (!mestre && !b.__aplicar) { // [1.2.117] o aparelho que conduziu manda o resultado
      if (d.estado !== 'sala' || eu !== d.host) return erro('Só quem conduz a luta (ou o Mestre) manda o resultado.');
      if (Date.now() - (d.t0 || 0) < LUTA_MIN_MS) return erro('A luta acabou de começar.');
      if (!['de', 'a', 'empate'].includes(b.venc)) return erro('Diga quem venceu (de, a ou empate).');
      d.reg = regLimpo(b.reg); d.porJog = 1; await store.del(KL(camp, d.id));
      if (!d.npc) { d.prop = { venc: b.venc, noc: !!b.noc, por: eu, t: Date.now() }; d.estado = 'confirmar'; d.log.unshift({ w, t: eu + ' mandou o resultado: ' + (b.venc === 'empate' ? 'empate' : d[b.venc] + ' venceu') + '. Falta ' + (eu === d.de ? d.a : d.de) + ' confirmar.' }); return fim('Resultado enviado: falta o outro jogador confirmar.'); }
    }
    if (mestre && !b.__aplicar) await store.del(KL(camp, d.id));
    await fotografa(d, [d.de, d.a].filter(i => !(d.npc && i === semNpc(d).np)));
    if (b.venc === 'empate') { d.estado = 'empate'; d.log.unshift({ w, t: 'Empate: nada muda.' }); [d.de, d.a].forEach(() => 0); return fim('Empate registrado.'); }
    if (b.venc !== 'de' && b.venc !== 'a') return erro('Diga quem venceu (de, a ou empate).');
    if (d.npc) {
      const { pj, np } = semNpc(d), vid0 = d[b.venc], ganhou = vid0 === pj, X = await car(pj); if (!X) return erro('Falta a ficha do jogador no servidor.');
      const f = npcs[np] || {}, cod = moedaDe(d.cid), partes = [];
      if (ganhou) {
        const pr = f.premio || {}, v = +pr.v > 0 && cod ? r2(+pr.v) : 0; if (v > 0) { lanca(X.fat.car, pj, cod, v, 'Prêmio: ' + np, w); partes.push('+' + v + ' ' + cod); }
        if (+pr.rep) { repMuda(X.fat, rc, d.pais, +pr.rep); partes.push('reputação ' + (pr.rep > 0 ? '+' : '') + pr.rep); }
        (pr.itens || []).slice(0, 10).forEach(it => { if (it && it.n) { invAdd(X.fat, { n: String(it.n).slice(0, 60), p: +it.p || 0, v: +it.v || 0 }, Math.max(1, Math.round(+it.q || 1)), 'g'); partes.push('+' + (it.q || 1) + '× ' + it.n); } });
      } else {
        const pu = f.punicao || {}, pct = Math.max(0, Math.min(100, +pu.pct || 0)); if (pct > 0 && cod) { const v = r2(saldo(X.fat.car, cod) * pct / 100); if (v > 0) { lanca(X.fat.car, pj, cod, -v, 'Derrota para ' + np, w); partes.push('−' + v + ' ' + cod); } }
        if (+pu.rep) { repMuda(X.fat, rc, d.pais, -Math.abs(+pu.rep)); partes.push('reputação −' + Math.abs(+pu.rep)); }
      }
      d.venc = vid0; d.perd = vid0 === d.de ? d.a : d.de; d.estado = b.noc ? 'nocaute' : 'fim';
      const t = (ganhou ? pj + ' venceu o NPC ' + np : 'O NPC ' + np + ' venceu ' + pj) + (partes.length ? ' (' + partes.join(', ') + ')' : '') + (b.noc ? ' · ' + d.perd + ' foi nocauteado.' : '.');
      d.log.unshift({ w, t }); diario(X.fat, w, 'duelo', t, d.cid); return fim('Resultado registrado.' + (b.noc ? ' Falta decidir o nocauteado.' : ''));
    }
    const vid = d[b.venc], pid = b.venc === 'de' ? d.a : d.de, V = await car(vid), P = await car(pid); if (!V || !P) return erro('Falta a ficha de um dos dois no servidor.');
    const onde = d.cid, ap = d.aposta, pagos = [];
    for (const [c, v] of Object.entries(ap.din)) { const p = r2(Math.min(saldo(P.fat.car, c), v)); if (p > 0) { lanca(P.fat.car, pid, c, -p, 'Duelo perdido para ' + vid, w); lanca(V.fat.car, vid, c, p, 'Duelo vencido contra ' + pid, w); pagos.push(p + ' ' + c); } }
    const tom = []; for (const x of (d.itens[pid] || [])) { const inv = P.fat.inv, it = inv && (inv.items || []).find(i => i.id === x.id); if (!it) continue; const q = Math.min(x.q, it.q); it.q -= q; if (it.q <= 0) inv.items = inv.items.filter(i => i !== it); invAdd(V.fat, it, q, 'g'); tom.push(q + '× ' + it.n); }
    if (ap.rep > 0) { repMuda(V.fat, rc, d.pais, ap.rep); repMuda(P.fat, rc, d.pais, -ap.rep); }
    const resumo = vid + ' venceu ' + pid + (pagos.length ? ' · dinheiro: ' + pagos.join(', ') : '') + (tom.length ? ' · itens: ' + tom.join(', ') : '') + (ap.rep ? ' · reputação ±' + ap.rep : '');
    d.venc = vid; d.perd = pid; d.estado = b.noc ? 'nocaute' : 'fim'; d.log.unshift({ w, t: resumo + (b.noc ? ' · ' + pid + ' foi nocauteado.' : '.') });
    diario(V.fat, w, 'duelo', 'Duelo: você venceu ' + pid + '.' + (b.noc ? ' Escolha o que fazer com ele.' : ''), onde); diario(P.fat, w, 'duelo', 'Duelo: você perdeu para ' + vid + '.', onde);
    return fim('Resultado registrado.' + (b.noc ? ' O vencedor escolhe o que fazer com o nocauteado.' : ''));
  }
  if (tipo === 'duelo_saida') {
    const d = dp(b.id); if (!d || d.estado !== 'nocaute') return erro('Não há nocauteado aguardando.');
    await fotografa(d, [d.de, d.a].filter(i => !(d.npc && i === semNpc(d).np)));
    if (!mestre && eu !== d.venc) return erro('Só o vencedor escolhe (ou o Mestre por ele).');
    if (d.npc) {
      const { pj, np } = semNpc(d), pjVenceu = d.venc === pj, X = await car(pj); if (!X) return erro('Falta a ficha do jogador.');
      if (!pjVenceu && !mestre) return erro('Quando o NPC vence, só o Mestre decide.');
      const saida = b.saida, f = npcs[np] || {}, cod = moedaDe(d.cid); let txt;
      if (saida === 'poupar') txt = pjVenceu ? pj + ' poupou o NPC ' + np + '.' : 'O NPC ' + np + ' poupou ' + pj + '.';
      else if (saida === 'roubar') {
        if (pjVenceu) { const sq = f.saque || {}, partes = []; const v = +sq.v > 0 && cod ? r2(+sq.v) : 0; if (v > 0) { lanca(X.fat.car, pj, cod, v, 'Saque do NPC ' + np, w); partes.push('+' + v + ' ' + cod); }
          (sq.itens || []).slice(0, 10).forEach(it => { if (it && it.n) { invAdd(X.fat, { n: String(it.n).slice(0, 60), p: +it.p || 0, v: +it.v || 0 }, Math.max(1, Math.round(+it.q || 1)), 'g'); partes.push('+' + (it.q || 1) + '× ' + it.n); } });
          const pen = Number.isFinite(+cfg.rouboRep) ? +cfg.rouboRep : DES_PAD.rouboRep; repMuda(X.fat, rc, d.pais, pen); txt = pj + ' saqueou o NPC ' + np + ' (' + (partes.join(', ') || 'nada') + ') · reputação ' + (pen > 0 ? '+' : '') + pen + '.'; }
        else { const din = []; Object.keys(X.fat.car.c || {}).forEach(c => { const p = r2(saldo(X.fat.car, c)); if (p > 0) { lanca(X.fat.car, pj, c, -p, 'Roubado pelo NPC ' + np, w); din.push(p + ' ' + c); } }); const inv = X.fat.inv, n0 = inv && inv.items ? inv.items.filter(i => i.loc === 'c').length : 0; if (inv && inv.items) inv.items = inv.items.filter(i => i.loc !== 'c'); txt = 'O NPC ' + np + ' roubou ' + pj + ' (' + (din.join(', ') || 'sem dinheiro') + '; ' + n0 + ' tipo(s) de item da mochila).'; }
      } else if (saida === 'finalizar') {
        if (pjVenceu) { const fr = (cfg.fichas || {})[np], pen = fr && Number.isFinite(+fr.finRep) ? +fr.finRep : DES_PAD.finRep; repMuda(X.fat, rc, d.pais, pen); st.npcMortos = { ...(st.npcMortos || {}), [np]: { w, por: pj, duelo: d.id } }; txt = pj + ' finalizou o NPC ' + np + ' · reputação ' + (pen > 0 ? '+' : '') + pen + '.'; }
        else { X.fat.morto = { w, por: np, duelo: d.id }; txt = 'O NPC ' + np + ' finalizou ' + pj + ': morte definitiva.'; }
      } else return erro('Escolha poupar, roubar ou finalizar.');
      d.saida = saida; d.estado = 'fim'; d.log.unshift({ w, t: txt }); diario(X.fat, w, 'duelo', txt, d.cid); return fim(txt);
    }
    const V = await car(d.venc), P = await car(d.perd); if (!V || !P) return erro('Falta a ficha de um dos dois.');
    const saida = b.saida, pais = d.pais; let txt;
    if (saida === 'poupar') { txt = d.venc + ' poupou ' + d.perd + '.'; }
    else if (saida === 'roubar') {
      const din = []; Object.keys(P.fat.car.c || {}).forEach(c => { const p = r2(saldo(P.fat.car, c)); if (p > 0) { lanca(P.fat.car, d.perd, c, -p, 'Roubado por ' + d.venc, w); lanca(V.fat.car, d.venc, c, p, 'Roubo de ' + d.perd, w); din.push(p + ' ' + c); } });
      const itl = []; const inv = P.fat.inv; if (inv && Array.isArray(inv.items)) { const levar = inv.items.filter(i => i.loc === 'c'); inv.items = inv.items.filter(i => i.loc !== 'c'); levar.forEach(i => { invAdd(V.fat, i, i.q, 'g'); itl.push(i.q + '× ' + i.n); }); }
      const pen = Number.isFinite(+cfg.rouboRep) ? +cfg.rouboRep : DES_PAD.rouboRep; repMuda(V.fat, rc, pais, pen);
      txt = d.venc + ' roubou ' + d.perd + ' (' + (din.join(', ') || 'sem dinheiro') + '; ' + (itl.join(', ') || 'sem itens na mochila') + ') · reputação ' + (pen > 0 ? '+' : '') + pen + ' em ' + pais + '.';
    } else if (saida === 'finalizar') {
      const f = (cfg.fichas || {})[d.perd], pen = f && Number.isFinite(+f.finRep) ? +f.finRep : DES_PAD.finRep; repMuda(V.fat, rc, pais, pen);
      P.fat.morto = { w, por: d.venc, duelo: d.id }; txt = d.venc + ' finalizou ' + d.perd + ': morte definitiva · reputação ' + (pen > 0 ? '+' : '') + pen + ' em ' + pais + '.';
    } else return erro('Escolha poupar, roubar ou finalizar.');
    d.saida = saida; d.estado = 'fim'; d.log.unshift({ w, t: txt }); diario(V.fat, w, 'duelo', txt, d.cid); diario(P.fat, w, 'duelo', txt, d.cid);
    return fim(txt);
  }
  /* ---- Pesadelos ---- */
  const ficha = (id) => (cfg.pes || []).find(x => x.id === id);
  if (tipo === 'pes_pedir') {
    if (mestre || !eu) return erro('Só um jogador pede.'); const f = ficha(b.ficha); if (!f) return erro('Pesadelo desconhecido.');
    const A = await car(eu); if (!A || A.fat.morto) return erro('Sem ficha ativa.'); if (!CID_PAIS[A.fat.loc]) return erro('Você precisa estar numa cidade.');
    if (st.pes.some(p => ABERTO_P.includes(p.estado) && p.jog.includes(eu))) return erro('Você já está em uma caçada aberta.');
    const hoje = Math.floor(w / D); if (st.pes.some(p => p.jog.includes(eu) && p.estado !== 'cancelado' && (p.entW || {})[eu] !== undefined && Math.floor(p.entW[eu] / D) === hoje)) return erro('Você já aceitou uma caçada hoje (dia do mundo). Amanhã tem outra.');
    if (b.entrar) { const j = st.pes.find(p => p.id === b.entrar && p.estado === 'aceito' && p.cid === A.fat.loc); if (!j) return erro('Essa caçada não está aberta na sua cidade.'); if (j.jog.length >= 8) return erro('Caçada cheia.'); j.jog.push(eu); j.entW = { ...(j.entW || {}), [eu]: w }; j.log.unshift({ w, t: eu + ' entrou na caçada.' }); return fim('Você entrou na caçada de ' + j.host + '.', { pes: j.id }); }
    let at = b.ativo ? st.ativos.find(x => x.id === b.ativo) : null; if (b.ativo && (!at || at.cid !== A.fat.loc)) return erro('Esse Pesadelo não está na sua cidade.');
    if (at && at.ficha !== f.id) return erro('Pesadelo diferente do avistado.');
    const j = at && st.pes.find(p => p.estado === 'aceito' && p.ativo === at.id);
    if (j) { j.jog.push(eu); j.entW = { ...(j.entW || {}), [eu]: w }; j.log.unshift({ w, t: eu + ' entrou na caçada.' }); return fim('Você entrou na caçada de ' + j.host + '.', { pes: j.id }); }
    // [1.2.117] o jogador aceita a caçada sem esperar o Mestre (uma por dia do mundo) e conduz a luta no aparelho dele
    const p = { id: 'p' + (++st.seq), ficha: f.id, nome: f.nome, cid: A.fat.loc, pais: CID_PAIS[A.fat.loc], jog: [eu], host: eu, entW: { [eu]: w }, ativo: at ? at.id : null, estado: 'aceito', t: w, exp: w + cfg.expAc * D, log: [{ w, t: eu + (at ? ' aceitou enfrentar o Pesadelo avistado.' : ' aceitou caçar ' + f.nome + '.') }] };
    st.pes = [p, ...st.pes].slice(0, 60); return fim('Caçada aceita. Comece a luta quando o grupo estiver pronto.', { pes: p.id });
  }
  if (tipo === 'pes_lancar') {
    if (!mestre) return erro('Só o Mestre lança.'); const f = ficha(b.ficha); if (!f) return erro('Pesadelo desconhecido.'); const cid = String(b.cid || ''); if (!CID_PAIS[cid]) return erro('Escolha uma cidade.');
    const jog = (Array.isArray(b.jog) ? b.jog : []).map(noId).filter(Boolean).slice(0, 8); if (!jog.length) return erro('Escolha ao menos um personagem.');
    for (const j of jog) { const x = await car(j); if (!x || x.fat.morto) return erro(j + ' não tem ficha ativa.'); }
    const at = b.ativo ? st.ativos.find(x => x.id === b.ativo) : null;
    const p = { id: 'p' + (++st.seq), ficha: f.id, nome: f.nome, cid, pais: CID_PAIS[cid], jog, ativo: at ? at.id : null, estado: 'sala', t: w, exp: w + cfg.expAc * D, log: [{ w, t: 'O Mestre lançou ' + f.nome + ' em ' + cid + '.' }] };
    st.pes = [p, ...st.pes].slice(0, 60); return fim(f.nome + ' lançado.', { pes: p.id });
  }
  if (tipo === 'pes_iniciar') {
    const p = pp(b.id); if (!p || p.estado !== 'aceito') return erro('A caçada não está aceita.'); if (!mestre && eu !== p.host) return erro('Quem começa a luta é ' + p.host + '.');
    p.estado = 'sala'; p.seed = semente(); p.t0 = Date.now(); p.sala = salaOk(b.sala); p.exp = w + cfg.expAc * D; p.log.unshift({ w, t: 'Luta começou no aparelho de ' + p.host + '.' });
    const eqps = {}; for (const i of p.jog || []) { const X = await car(i); if (X) eqps[i] = eqpLuta(X.fat); } // [1.2.126]
    return fim('Luta começou.', { seed: p.seed, pes: p.id, eqps, fdLuta: (await cfgEqp(store, camp)).fardoLuta !== false });
  }
  if (tipo === 'pes_sala') {
    if (!mestre) return erro('Só o Mestre.'); const p = pp(b.id); if (!p || !['pedido', 'aceito'].includes(p.estado)) return erro('Pedido indisponível.');
    p.estado = 'sala'; p.exp = w + cfg.expAc * D; p.log.unshift({ w, t: 'Aprovado: sala aberta.' }); return fim('Caçada aprovada.');
  }
  if (tipo === 'pes_cancelar') {
    const p = pp(b.id); if (!p || !ABERTO_P.includes(p.estado)) return erro('Indisponível.'); if (!mestre && !(['pedido', 'aceito'].includes(p.estado) && p.jog[0] === eu)) return erro('Só quem aceitou (antes de começar a luta) ou o Mestre.');
    p.estado = 'cancelado'; p.log.unshift({ w, t: 'Cancelado.' }); await store.del(KL(camp, p.id)); return fim('Caçada cancelada.');
  }
  if (tipo === 'pes_resultado') {
    const p = pp(b.id); if (!p || p.estado !== 'sala') return erro('A caçada não está em luta.');
    if (!mestre) { if (eu !== p.host) return erro('Só quem conduz a luta (ou o Mestre) manda o resultado.'); if (Date.now() - (p.t0 || 0) < LUTA_MIN_MS) return erro('A luta acabou de começar.'); p.reg = regLimpo(b.reg); p.porJog = 1; }
    const f = ficha(p.ficha) || {}, res = b.res; if (!['vitoria', 'derrota', 'fuga'].includes(res)) return erro('Resultado: vitoria, derrota ou fuga.');
    await store.del(KL(camp, p.id)); await fotografa(p, p.jog);
    const cod = moedaDe(p.cid), linhas = [];
    // [1.2.119] Malandro Marinho (Boto): roubos acumulados na luta (2% a 10% cada, todas as moedas), só quando a ficha da caçada é o Boto
    const rb = (b.roubo && typeof b.roubo === 'object' && (f.carta === 'boto' || p.ficha === 'boto')) ? b.roubo : null;
    for (const id of p.jog) {
      const X = await car(id); if (!X) continue; const partes = [];
      { const L = rb && Array.isArray(rb[id]) ? rb[id].slice(0, 300).map(Number).filter(x => Number.isInteger(x) && x >= 2 && x <= 10) : [];
        if (L.length) { const fr = 1 - L.reduce((a, x) => a * (1 - x / 100), 1), din = [];
          Object.keys(X.fat.car.c || {}).forEach(c => { const v = r2(saldo(X.fat.car, c) * fr); if (v > 0) { lanca(X.fat.car, id, c, -v, 'Malandro Marinho: roubado pelo Boto (' + L.length + 'x)', w); din.push('−' + v + ' ' + c); } });
          partes.push('Boto roubou ' + (fr * 100).toFixed(1) + '%' + (din.length ? ' (' + din.join(', ') + ')' : '')); } }
      if (res === 'vitoria') {
        const pr = f.premio || {}; const v = +pr.v > 0 && cod ? r2(+pr.v) : 0; if (v > 0) { lanca(X.fat.car, id, cod, v, 'Prêmio: ' + p.nome, w); partes.push('+' + v + ' ' + cod); }
        if (+pr.rep) { repMuda(X.fat, rc, p.pais, +pr.rep); partes.push('reputação ' + (pr.rep > 0 ? '+' : '') + pr.rep); }
        (pr.itens || []).slice(0, 10).forEach(it => { if (it && it.n) { invAdd(X.fat, { n: String(it.n).slice(0, 60), p: +it.p || 0, v: +it.v || 0 }, Math.max(1, Math.round(+it.q || 1)), 'g'); partes.push('+' + (it.q || 1) + '× ' + it.n); } });
      } else if (res === 'derrota') {
        const pu = f.punicao || {}, pct = Math.max(0, Math.min(100, +pu.pct || 0)); if (pct > 0 && cod) { const v = r2(saldo(X.fat.car, cod) * pct / 100); if (v > 0) { lanca(X.fat.car, id, cod, -v, 'Derrota: ' + p.nome, w); partes.push('−' + v + ' ' + cod); } }
        if (+pu.rep) { repMuda(X.fat, rc, p.pais, -Math.abs(+pu.rep)); partes.push('reputação −' + Math.abs(+pu.rep)); }
      }
      X.fat.bes = mescla(X.fat.bes, p.ficha, p.nome, notasAuto(f), w);
      const t = p.nome + ': ' + (res === 'vitoria' ? 'vitória' : res === 'derrota' ? 'derrota' : 'fuga') + (partes.length ? ' (' + partes.join(', ') + ')' : ''); diario(X.fat, w, 'pesadelo', t, p.cid); linhas.push(id + ': ' + (partes.join(', ') || 'nada'));
    }
    p.estado = 'fim'; p.res = res; p.log.unshift({ w, t: res + ' · ' + linhas.join(' | ') }); if (res === 'vitoria' && p.ativo) { p.ativoCopia = st.ativos.find(x => x.id === p.ativo) || null; st.ativos = st.ativos.filter(x => x.id !== p.ativo); }
    return fim('Resultado registrado.');
  }
  /* [1.2.117] estado da luta guardado a cada turno (para retomar se o aparelho cair) e anulação pelo Mestre */
  const lutaDe = id => dp(id) || pp(id);
  if (tipo === 'luta_salvar') {
    const L = lutaDe(b.id); if (!L || L.estado !== 'sala') return erro('A luta não está em andamento.'); if (!mestre && eu !== L.host) return erro('Só quem conduz a luta salva.');
    if (typeof b.estado !== 'string' || b.estado.length > LUTA_MAX_EST) return erro('Estado da luta grande demais.');
    const n = Math.max(0, Math.round(+b.n || 0)), cur = await store.get(KL(camp, L.id)); if (cur && cur.n > n) return R(200, { ok: true, msg: 'Já havia um estado mais novo.', n: cur.n });
    await store.put(KL(camp, L.id), { n, t: Date.now(), estado: b.estado }); if (salaOk(b.sala) && b.sala !== L.sala) { L.sala = b.sala; await store.put(KD(camp), st); }
    return R(200, { ok: true, n });
  }
  if (tipo === 'luta_ler') {
    const L = lutaDe(b.id); if (!L) return erro('Luta desconhecida.'); const part = L.jog ? L.jog : [L.de, L.a]; if (!mestre && !part.includes(eu)) return erro('Você não está nessa luta.');
    const cur = await store.get(KL(camp, L.id)); return R(200, { ok: true, estado: cur ? cur.estado : null, n: cur ? cur.n : 0, seed: L.seed, sala: L.sala || null });
  }
  if (tipo === 'luta_rep_salvar') { // [1.2.130] registro reproduzível (semente + jogadas) mandado por quem conduziu a luta
    const L = lutaDe(b.id); if (!L) return erro('Luta desconhecida.'); if (!mestre && eu !== L.host) return erro('Só quem conduziu a luta manda o registro.');
    if (typeof b.rep !== 'string' || b.rep.length > 400000) return erro('Registro grande demais.'); try { const x = JSON.parse(b.rep); if (!x || x.v !== 1 || !Array.isArray(x.e)) return erro('Registro inválido.'); } catch (e) { return erro('Registro inválido.'); }
    await store.put('ct:' + camp + ':rep:' + L.id, { t: Date.now(), rep: b.rep }); L.temRep = 1; await store.put(KD(camp), st); return R(200, { ok: true, msg: 'Registro da luta guardado.' });
  }
  if (tipo === 'luta_rep_ler') {
    const L = lutaDe(b.id); if (!L) return erro('Luta desconhecida.'); const part = L.jog ? L.jog : [L.de, L.a]; if (!mestre && !part.includes(eu)) return erro('Você não está nessa luta.');
    const x = await store.get('ct:' + camp + ':rep:' + L.id); return x ? R(200, { ok: true, rep: x.rep }) : erro('Essa luta não tem registro (foi antes da 1.2.130 ou o aparelho não mandou).');
  }
  if (tipo === 'luta_anular') {
    if (!mestre) return erro('Só o Mestre anula.'); const L = lutaDe(b.id); if (!L || !L.delta || L.anulado) return erro('Nada a anular nessa luta.');
    for (const [id, x] of Object.entries(L.delta)) { const X = await car(id); if (!X) continue;
      for (const [cod, v] of Object.entries(x.c || {})) lanca(X.fat.car, id, cod, -v, 'Anulado pelo Mestre: ' + (L.nome || 'duelo ' + L.id), w);
      for (const [pais, v] of Object.entries(x.rep || {})) repMuda(X.fat, rc, pais, -v);
      for (const [k, q] of Object.entries(x.it || {})) { const [n, pp2, vv, loc] = k.split('|'); if (q > 0) { const inv = X.fat.inv, it = inv && (inv.items || []).find(i => i.n === n && String(i.p) === pp2 && String(i.v) === vv && i.loc === loc); if (it) { it.q -= Math.min(q, it.q); if (it.q <= 0) inv.items = inv.items.filter(i => i !== it); } } else if (q < 0) invAdd(X.fat, { n, p: +pp2 || 0, v: +vv || 0 }, -q, loc || 'g'); }
      if (x.morto && X.fat.morto) delete X.fat.morto;
      diario(X.fat, w, L.jog ? 'pesadelo' : 'duelo', 'O Mestre anulou o resultado de ' + (L.nome || 'um duelo') + '.', L.cid); }
    if (L.jog && L.res === 'vitoria' && L.ativoCopia) st.ativos = [L.ativoCopia, ...st.ativos];
    if (!L.jog && L.npc && L.saida === 'finalizar' && st.npcMortos && st.npcMortos[semNpc(L).np]) delete st.npcMortos[semNpc(L).np];
    L.anulado = 1; L.estado = 'anulado'; L.log.unshift({ w, t: 'O Mestre anulou o resultado.' }); return fim('Resultado anulado.');
  }
  return erro('Ação de desafio desconhecida.');
}
/* Visão para o aparelho: o Mestre vê tudo; o jogador vê só o que é dele e quem está na mesma cidade. */
/* ---- Bolsa de New Regalo (1.2.102) ----
 * Estado só no servidor (ct:<camp>:b): ativos (empresas e commodities, tudo em RGL), eventos do Mestre e config.
 * Sorteio diário no bolTick (1 vez por dia do mundo); ações do jogador em fat.bol = { c: { <ativo>: { q, custo } } }. */
const BK = camp => 'ct:' + camp + ':b';
const BOL_SEMENTE = [
  ['Ferrovias de Regalo', 'emp', 'New Regalo', 120, 2], ['Mineradora de Cliffster', 'emp', 'New Regalo', 85, 5], ['Gazeta de Viviane', 'emp', 'New Regalo', 40, 2],
  ['Banco Mútuo de Carcosa', 'emp', 'Salus', 150, 2], ['Estaleiros de Lagou', 'emp', 'Salus', 70, 5], ['Vinhedos de Kouda', 'emp', 'Salus', 55, 2],
  ['Grãos', 'com', '', 20, 4], ['Metais', 'com', '', 90, 4], ['Tecidos', 'com', '', 35, 4], ['Madeira', 'com', '', 25, 4], ['Combustível', 'com', '', 45, 4]];
const BOL_PAD = () => ({ cfg: { taxa: 1, dur: { evento: 3, crise: 10, catastrofe: 30 }, imp: { baixa: 1, media: 3, alta: 6 } }, seq: 0, dia: 0, ativos: [], eventos: [] });
const bolDias = (st, ev) => Math.max(1, Math.round(+st.cfg.dur[ev.dur]) || 1);
const bolFimEv = (st, ev) => ev.enc !== undefined ? ev.enc : ev.ini + bolDias(st, ev);
async function bolEstado(store, camp, w) {
  let st = await store.get(BK(camp)), mud = false;
  if (!st) { st = BOL_PAD(); mud = true; }
  const d0 = BOL_PAD(); st.cfg = { ...d0.cfg, ...st.cfg, dur: { ...d0.cfg.dur, ...(st.cfg || {}).dur }, imp: { ...d0.cfg.imp, ...(st.cfg || {}).imp } };
  const hoje = w === null ? null : Math.floor(w / D);
  if (hoje !== null) {
    if (!st.ativos.length && !st.semeado) { st.semeado = 1; BOL_SEMENTE.forEach(([nome, tipo, pais, preco, vol]) => st.ativos.push({ id: 'b' + (++st.seq), nome, tipo, pais, preco, vol, hist: [{ d: hoje, p: preco }] })); st.dia = hoje; mud = true; }
    else if (!st.dia) { st.dia = hoje; st.ativos.forEach(a => { if (!a.hist.length) a.hist.push({ d: hoje, p: a.preco }); }); mud = true; }
    else if (hoje > st.dia) {
      for (let d = Math.max(st.dia + 1, hoje - 29); d <= hoje; d++) {
        for (const a of st.ativos) {
          let ev = 0; for (const e of st.eventos) if (e.ini <= d && d < bolFimEv(st, e) && e.alvos[a.id]) ev += e.alvos[a.id] * (+st.cfg.imp[e.grav] || 0);
          const r = (aleat(1)[0] / 4294967296 * 2 - 1) * (+a.vol || 0);
          a.preco = Math.max(1, r2(a.preco * (1 + (r + ev) / 100))); a.hist.push({ d, p: a.preco }); if (a.hist.length > 120) a.hist.shift();
        }
      }
      st.dia = hoje; st.eventos = st.eventos.filter(e => bolFimEv(st, e) > hoje - 120 || e.ini > hoje); mud = true;
    }
  }
  if (mud) await store.put(BK(camp), st);
  return st;
}
export async function bolTick(store, camp, w) { try { await bolEstado(store, camp, w); } catch (e) { /* a bolsa nunca derruba o mundo */ } }
export async function bolVisao(store, camp, eu, mestre, w) {
  const st = await bolEstado(store, camp, w), pub = a => ({ id: a.id, nome: a.nome, tipo: a.tipo, pais: a.pais, preco: a.preco, vol: a.vol, hist: a.hist.slice(-120) });
  if (mestre) { const tenho = {}; for (const [k, x] of await store.list('ct:' + camp + ':s:')) { const id = k.slice(('ct:' + camp + ':s:').length); if (x.v && x.v.bol && x.v.bol.c && Object.keys(x.v.bol.c).length) tenho[id] = x.v.bol.c; } return { ativos: st.ativos.map(pub), eventos: st.eventos.map(e => ({ ...e, fim: bolFimEv(st, e) })), cfg: st.cfg, dia: st.dia, tenho }; }
  const c = eu ? await store.get('ct:' + camp + ':s:' + eu) : null;
  return { ativos: st.ativos.map(pub), cfg: { taxa: st.cfg.taxa }, dia: st.dia, tenho: (c && c.v && c.v.bol && c.v.bol.c) || {}, ord: (c && c.v && c.v.bol && c.v.bol.o) || [],
    eventos: st.eventos.filter(e => e.pub !== false && e.ini <= st.dia).map(e => ({ id: e.id, kind: e.kind, titulo: e.titulo, ini: e.ini, fim: bolFimEv(st, e), alvos: Object.keys(e.alvos) })) };
}
export async function tratarBol(store, camp, b, eu, mestre, ctx) {
  const { w } = ctx, tipo = b.tipo, erro = (t) => R(200, { ok: false, erro: t });
  if (w === null) return erro('O relógio do mundo ainda não foi enviado ao servidor.');
  const st = await bolEstado(store, camp, w), hoje = Math.floor(w / D), tx = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const salva = async (msg, extra) => { await store.put(BK(camp), st); return R(200, { ok: true, msg, ...(extra || {}) }); };
  if (['bol_ativo', 'bol_ativo_del', 'bol_evento', 'bol_evento_fim', 'bol_cfg'].includes(tipo)) {
    if (!mestre) return erro('Só o Mestre.');
    if (tipo === 'bol_ativo') {
      const nome = tx(b.nome, 40), tp = b.tp === 'com' ? 'com' : 'emp', pais = tp === 'com' ? '' : (['New Regalo', 'Salus'].includes(b.pais) ? b.pais : ''), preco = r2(+b.preco), vol = +b.vol;
      if (nome.length < 2) return erro('Dê um nome ao ativo.'); if (tp === 'emp' && !pais) return erro('Empresa: escolha New Regalo ou Salus.');
      if (!(preco >= 1 && preco <= 1e7)) return erro('Preço de 1 a 10.000.000 RGL.'); if (!(vol >= 0 && vol <= 50)) return erro('Volatilidade de 0 a 50%.');
      if (b.id) { const a = st.ativos.find(x => x.id === b.id); if (!a) return erro('Ativo não encontrado.'); const mudou = a.preco !== preco; Object.assign(a, { nome, tipo: tp, pais, preco, vol }); if (mudou) { const u = a.hist[a.hist.length - 1]; if (u && u.d === hoje) u.p = preco; else a.hist.push({ d: hoje, p: preco }); } return salva('Ativo salvo.'); }
      if (st.ativos.length >= 60) return erro('Limite de 60 ativos.');
      st.ativos.push({ id: 'b' + (++st.seq), nome, tipo: tp, pais, preco, vol, hist: [{ d: hoje, p: preco }] }); return salva('Ativo criado.');
    }
    if (tipo === 'bol_ativo_del') {
      const a = st.ativos.find(x => x.id === b.id); if (!a) return erro('Ativo não encontrado.');
      for (const [k, x] of await store.list('ct:' + camp + ':s:')) if (x.v && x.v.bol && x.v.bol.c && x.v.bol.c[a.id] && x.v.bol.c[a.id].q > 0) return erro('Há jogadores com ações deste ativo. Elas precisam ser vendidas antes.');
      st.ativos = st.ativos.filter(x => x !== a); st.eventos.forEach(e => { delete e.alvos[a.id]; }); return salva('Ativo removido.');
    }
    if (tipo === 'bol_evento') {
      const tp = ['noticias', 'clima', 'guerra', 'demanda'].includes(b.kind) ? b.kind : null, gv = ['baixa', 'media', 'alta'].includes(b.grav) ? b.grav : null, du = ['evento', 'crise', 'catastrofe'].includes(b.dur) ? b.dur : null, alvos = {};
      for (const [id, s] of Object.entries(b.alvos || {})) if (st.ativos.some(a => a.id === id) && (+s === 1 || +s === -1)) alvos[id] = +s;
      if (!tp || !gv || !du) return erro('Escolha tipo, gravidade e duração.'); if (!Object.keys(alvos).length) return erro('Marque ao menos um ativo (sobe ou desce).');
      if (st.eventos.filter(e => bolFimEv(st, e) > hoje).length >= 40) return erro('Muitos eventos ativos ou agendados.');
      const ini = Number.isInteger(+b.ini) && +b.ini > hoje && +b.ini <= hoje + 365 ? +b.ini : hoje;
      st.eventos.unshift({ id: 'e' + (++st.seq), kind: tp, grav: gv, dur: du, ini, alvos, titulo: tx(b.titulo, 60), pub: b.pub !== false }); return salva(ini > hoje ? 'Evento agendado para o dia ' + ini + '.' : 'Evento disparado: vale a partir do próximo sorteio.');
    }
    if (tipo === 'bol_evento_fim') { const e = st.eventos.find(x => x.id === b.id); if (!e) return erro('Evento não encontrado.'); if (e.ini > hoje) { st.eventos = st.eventos.filter(x => x !== e); return salva('Evento agendado cancelado.'); } e.enc = hoje; return salva('Evento encerrado.'); }
    if (tipo === 'bol_cfg') {
      const tx2 = +b.taxa; if (!(tx2 >= 0 && tx2 <= 20)) return erro('Taxa de 0 a 20%.');
      const dur = {}, imp = {}; for (const k of ['evento', 'crise', 'catastrofe']) { const n = Math.round(+(b.dur || {})[k]); if (!(n >= 1 && n <= 365)) return erro('Duração de 1 a 365 dias.'); dur[k] = n; }
      for (const k of ['baixa', 'media', 'alta']) { const n = +(b.imp || {})[k]; if (!(n >= 0 && n <= 50)) return erro('Impacto de 0 a 50%.'); imp[k] = n; }
      st.cfg = { taxa: tx2, dur, imp }; return salva('Valores salvos.');
    }
  }
  if (!eu || mestre) return erro('Só o jogador dono do personagem (com a chave) negocia.');
  const K = 'ct:' + camp + ':s:' + eu, cur = await store.get(K), fat = { ...FAT_VAZIA(), ...(cur ? JSON.parse(JSON.stringify(cur.v)) : {}) };
  fat.car = fat.car || FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || [];
  if (fat.morto) return erro('Este personagem morreu num duelo.');
  const eco = await getItem(store, camp, 'eco'); if (!eco || !eco.moedas || !eco.moedas['New Regalo']) return erro('O Mestre ainda não enviou a economia ao servidor.');
  const cod = eco.moedas['New Regalo'].cod, pa = CID_PAIS[fat.loc];
  if (pa !== 'New Regalo' && pa !== 'Salus') return erro('A bolsa só funciona com o personagem em New Regalo ou em Salus (local: ' + (fat.loc || 'não definido') + ').');
  const a = st.ativos.find(x => x.id === b.id); if (!a) return erro('Ativo indisponível.');
  const q = Math.round(+b.qtd); if (!(q >= 1 && q <= 9999)) return erro('Escolha de 1 a 9.999 ações.');
  fat.bol = fat.bol && fat.bol.c ? fat.bol : { c: {}, o: [] }; const pos = fat.bol.c[a.id] || { q: 0, custo: 0 };
  const valor = r2(a.preco * q), taxa = r2(valor * (+st.cfg.taxa || 0) / 100), n = (m, x) => R(200, { ok: true, msg: m, r: x.r, v: { car: fat.car, bol: fat.bol } });
  const regOrd = async (t, tot) => { fat.bol.o = [{ d: hoje, t, id: a.id, n: a.nome, q, p: a.preco, tot, tx: taxa }, ...(fat.bol.o || [])].slice(0, 150); const u = a.hist[a.hist.length - 1]; if (u && u.d === hoje) u.v = (u.v || 0) + q; else a.hist.push({ d: hoje, p: a.preco, v: q }); await store.put(BK(camp), st); };
  if (tipo === 'bol_comprar') {
    const tot = r2(valor + taxa); if (saldo(fat.car, cod) < tot) return erro('Saldo insuficiente: precisa de ' + tot + ' ' + cod + ' (tem ' + saldo(fat.car, cod) + ').');
    lanca(fat.car, eu, cod, -tot, 'Bolsa: compra de ' + q + ' × ' + a.nome + ' a ' + a.preco, w);
    fat.bol.c[a.id] = { q: pos.q + q, custo: r2(pos.custo + tot) }; await regOrd('c', tot); const x = await gravaFatia(store, camp, eu, cur, fat); return n('Compra feita: ' + q + ' × ' + a.nome + ' por ' + tot + ' ' + cod + ' (taxa ' + taxa + ').', x);
  }
  if (tipo === 'bol_vender') {
    if (pos.q < q) return erro('Você só tem ' + pos.q + ' ação(ões) de ' + a.nome + '.');
    const rec = r2(valor - taxa); lanca(fat.car, eu, cod, rec, 'Bolsa: venda de ' + q + ' × ' + a.nome + ' a ' + a.preco, w);
    const resto = pos.q - q; if (resto > 0) fat.bol.c[a.id] = { q: resto, custo: r2(pos.custo * resto / pos.q) }; else delete fat.bol.c[a.id]; await regOrd('v', rec);
    const x = await gravaFatia(store, camp, eu, cur, fat); return n('Venda feita: ' + q + ' × ' + a.nome + ' por ' + rec + ' ' + cod + ' (taxa ' + taxa + ').', x);
  }
  return erro('Ação desconhecida.');
}

export async function listarDes(store, camp, eu, mestre) {
  const st = await estadoDes(store, camp), bolV = await bolVisao(store, camp, eu, mestre, mundoAgora(await getItem(store, camp, 'time'))).catch(() => null);
  if (mestre) return { ok: true, duelos: st.duelos, pes: st.pes, ativos: st.ativos, npcMortos: st.npcMortos || {}, npcBes: st.npcBes || {}, est: (st.est || []).slice(0, 60), estLog: (st.estLog || []).slice(0, 120), bol: bolV };
  const c = await store.get('ct:' + camp + ':s:' + eu), loc = c && c.v ? c.v.loc : null, aqui = [];
  if (loc && CID_PAIS[loc]) for (const [k, x] of await store.list('ct:' + camp + ':s:')) { const id = k.slice(('ct:' + camp + ':s:').length); if (id !== eu && x.v && x.v.loc === loc && !x.v.morto) aqui.push(id); }
  const cfgN = await cfgDes(store, camp), aquiNpc = loc && CID_PAIS[loc] ? Object.entries(cfgN.npcs || {}).filter(([id, n]) => n && n.cid === loc && !(st.npcMortos || {})[id]).map(([id]) => id) : [];
  return { ok: true, loc, aqui, aquiNpc, duelos: st.duelos.filter(d => d.de === eu || d.a === eu), pes: st.pes.filter(p => p.jog.includes(eu) || (p.estado === 'aceito' && loc && p.cid === loc)).map(p => p.jog.includes(eu) ? p : { ...p, seed: undefined, reg: undefined }), ativos: loc ? st.ativos.filter(a => a.cid === loc) : [], est: (st.est || []).filter(x => x.pj === eu).slice(0, 20), estLog: (st.estLog || []).filter(x => x.id === eu).slice(0, 40), gch: (c && c.v && c.v.gch) || null, bol: bolV };
}
/* Chamado pelo mundo (1 vez por requisição, no máximo 1/30 s): expira pedidos e faz surgir Pesadelos (1 sorteio por dia do mundo, até 2 dias de atraso). */
export async function desTick(store, camp, w) {
  const st = await estadoDes(store, camp); let mud = false;
  st.duelos.forEach(d => { if (['pendente', 'aceito'].includes(d.estado) && d.exp < w) { d.estado = 'expirado'; mud = true; } });
  st.pes.forEach(p => { if (['pedido', 'aceito', 'sala'].includes(p.estado) && p.exp < w) { p.estado = 'expirado'; mud = true; } });
  const n0 = st.ativos.length; st.ativos = st.ativos.filter(a => a.exp >= w); if (st.ativos.length !== n0) mud = true;
  const hoje = Math.floor(w / D) + 1;
  if (st.dia !== hoje) {
    const cfg = await cfgDes(store, camp), dias = st.dia ? Math.min(2, Math.max(0, hoje - st.dia)) : 1;
    if (cfg.surgir !== false) for (let k = 0; k < dias; k++) for (const f of (cfg.pes || [])) {
      const ch = Math.max(0, Math.min(1, +f.chance || 0)), cs = (f.cidades || []).filter(c => CID_PAIS[c]); if (!(ch > 0) || !cs.length) continue;
      if (st.ativos.some(a => a.ficha === f.id)) continue; const a = aleat(2);
      if (a[0] / 4294967296 < ch) { st.ativos.push({ id: 'a' + (++st.seq), ficha: f.id, nome: f.nome, cid: cs[a[1] % cs.length], w, exp: w + 2 * D }); }
    }
    st.dia = hoje; mud = true;
  }
  if (mud) await store.put(KD(camp), st);
  return mud ? 1 : 0;
}
async function cancelaDuelosDe(store, camp, id, w) {
  const st = await estadoDes(store, camp); let mud = false;
  st.duelos.forEach(d => { if (['pendente', 'aceito'].includes(d.estado) && (d.de === id || d.a === id)) { d.estado = 'cancelado'; d.log.unshift({ w, t: 'Cancelado: ' + id + ' viajou.' }); mud = true; } });
  st.pes.forEach(p => { if (p.estado === 'pedido' && p.jog.includes(id)) { p.jog = p.jog.filter(x => x !== id); if (!p.jog.length) p.estado = 'cancelado'; mud = true; } });
  if (mud) await store.put(KD(camp), st);
}


/* ===== 1.2.92 FARDO, CONFIANÇA E EQUIPAMENTO =====
 * Confiança: cada personagem guarda, em segredo (só ele e o Mestre veem), quanto confia nos outros (0 a 100, padrão 50): fatia.conf[id].
 * Fardo: troca de dono. A entrega só vale se QUEM ENTREGA confia em QUEM RECEBE no limiar (padrão 70). Só Fardos desbloqueados (lista fard da ficha); o primeiro, grátis, não sai.
 *   O Fardo sai de p:<quem entrega>.dados.fard e entra em p:<quem recebe>.dados.fdx (o jogo lê fdx junto dos Fardos do pacote do personagem).
 * Equipamento: 6 posições. Roupas têm poucas faixas (tiers) com bônus de reputação em público; o jogador compra e descreve a peça. Tudo fica no servidor
 *   (fatia.rou = peças compradas, fatia.eqp = o que está vestido), então ninguém inventa um bônus. A soma dos bônus vestidos (até o teto) entra na reputação usada
 *   em lojas, hospedagem e missões; o número guardado da reputação não muda.
 * Os valores padrão são PLACEHOLDERS (pendencias/textos_placeholder_campanha_textual.md). */
export const SLOTS_EQ = ['cabeca', 'tronco', 'pernas', 'pes', 'maos', 'acessorio']; // posições antigas (até 1.2.125): só para ler roupas vestidas antes
/* [1.2.126] dois espaços de equipamento: fardo (um dos Fardos do personagem) e ferr (a ferramenta onírica, um objeto do inventário). Roupa: um traje vestido. */
export const SLOTS2 = ['fardo', 'ferr'];
export const eqpLuta = (fat) => { const e = fat && fat.eqp || {}; return { fardo: typeof e.fardo === 'string' ? e.fardo : null, ferr: e.ferr && e.ferr.n ? { n: e.ferr.n } : null, ferido: Math.max(0, Math.min(3, +((fat && fat.marca) || {}).Ferido || 0)) }; }; // [1.2.127] ferido: −2 de Vida por ferimento no começo da luta
export const EQP_PAD = { lim: 70, cap: 20, pad: 50, tiers: [{ id: 'simples', nome: 'Simples', bonus: 0, dv: 1 }, { id: 'boa', nome: 'Boa', bonus: 2, dv: 10 }, { id: 'fina', nome: 'Fina', bonus: 5, dv: 40 }, { id: 'luxo', nome: 'Luxuosa', bonus: 9, dv: 150 }] };
const cfgEqp = async (store, camp) => { const x = await getItem(store, camp, 'eqp'); return { ...EQP_PAD, ...(x && typeof x === 'object' && !Array.isArray(x) ? x : {}), tiers: (x && Array.isArray(x.tiers) && x.tiers.length ? x.tiers : EQP_PAD.tiers) }; };
export const bonusRoupa = (fat, ec) => { const rou = fat.rou || [], eq = fat.eqp || {}, bn = it => { const ti = it && (ec.tiers || []).find(x => x.id === it.tier); return ti ? +ti.bonus || 0 : 0; };
  let t = 0; if (eq.traje) t = bn(rou.find(r => r.id === eq.traje)); else for (const sl of SLOTS_EQ) t = Math.max(t, bn(rou.find(r => r.id === eq[sl]))); // [1.2.126] um traje; antes valia a melhor peça vestida
  return Math.max(0, Math.min(+ec.cap || 0, t)); };
export async function tratarCorpo(store, camp, b, eu, mestre, ctx) {
  const { eco, w, rc } = ctx, erro = (t) => R(200, { ok: false, erro: t }), tipo = b.tipo, F = {};
  const ec = await cfgEqp(store, camp);
  const car = async (id) => { if (F[id]) return F[id]; const c = await store.get('ct:' + camp + ':s:' + id); if (!c) return null; const fat = { ...FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) }; fat.car = fat.car || FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || []; return (F[id] = { cur: c, fat }); };
  const salva = async () => { for (const [id, x] of Object.entries(F)) await gravaFatia(store, camp, id, await store.get('ct:' + camp + ':s:' + id), x.fat); };
  const ok = async (msg, extra) => { await salva(); return R(200, { ok: true, msg, ...(extra || {}) }); };
  const noId = (id) => (id && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null;
  if (!mestre && !eu) return R(403, { erro: 'Só o jogador dono do personagem (com a chave) ou o Mestre.' });
  if (tipo === 'confianca') {
    const quem = mestre ? noId(b.de) : eu, sobre = noId(b.sobre), v = Math.round(+b.v); if (!quem || !sobre || sobre === quem) return erro('Escolha outro personagem.'); if (!(v >= 0 && v <= 100)) return erro('A confiança vai de 0 a 100.');
    const A = await car(quem); if (!A) return erro('Esse personagem ainda não tem ficha no servidor.'); A.fat.conf = { ...(A.fat.conf || {}), [sobre]: v }; return ok('Confiança salva.');
  }
  if (tipo === 'fardo_entregar') {
    if (mestre || !eu) return erro('Só o jogador entrega o próprio Fardo.'); const para = noId(b.para), n = String(b.n || '').slice(0, 80); if (!para || para === eu) return erro('Escolha outro personagem.');
    const A = await car(eu), B = await car(para); if (!A || !B) return erro('Falta a ficha de um dos dois no servidor.'); if (A.fat.morto || B.fat.morto) return erro('Personagem morto não entrega nem recebe.');
    if (!CID_PAIS[A.fat.loc] || A.fat.loc !== B.fat.loc) return erro('Os dois precisam estar na mesma cidade.');
    const c = (A.fat.conf || {})[para], conf = c === undefined ? ec.pad : c; if (conf < ec.lim) return erro('Você ainda não confia o bastante em ' + para + ' (precisa de ' + ec.lim + ', tem ' + conf + ').');
    const pa = await store.get('p:' + eu), pb = await store.get('p:' + para); if (!pa || !pb) return erro('A ficha de um dos dois não está no servidor (o jogo precisa ter sincronizado as fichas).');
    const fa = Array.isArray(pa.dados && pa.dados.fard) ? pa.dados.fard : []; if (!fa.includes(n)) return erro('Esse Fardo não está desbloqueado em ' + eu + ' (o primeiro Fardo, grátis, não sai).');
    const fb = Array.isArray(pb.dados && pb.dados.fdx) ? pb.dados.fdx : [], fbs = Array.isArray(pb.dados && pb.dados.fard) ? pb.dados.fard : []; if (fb.includes(n) || fbs.includes(n)) return erro(para + ' já tem esse Fardo.');
    await store.put('p:' + eu, { ...pa, rev: pa.rev + 1, t: Date.now(), por: 'm', dados: { ...pa.dados, fard: fa.filter(x => x !== n) } });
    if (A.fat.eqp && A.fat.eqp.fardo === n) { A.fat.eqp = { ...A.fat.eqp }; delete A.fat.eqp.fardo; } // [1.2.126] o Fardo entregue sai do espaço
    await store.put('p:' + para, { ...pb, rev: pb.rev + 1, t: Date.now(), por: 'm', dados: { ...pb.dados, fdx: [...fb, n] } });
    const t = eu + ' entregou o Fardo ' + n + ' a ' + para + '.'; diario(A.fat, w === null ? Date.now() : w, 'fardo', t, A.fat.loc); diario(B.fat, w === null ? Date.now() : w, 'fardo', t, B.fat.loc);
    return ok(t);
  }
  if (tipo === 'roupa_comprar') {
    if (mestre || !eu) return erro('Só o jogador compra a própria roupa.'); if (!eco || !eco.moedas) return erro('O Mestre ainda não enviou a economia ao servidor.'); if (w === null) return erro('O relógio do mundo ainda não foi enviado ao servidor.');
    const A = await car(eu); if (!A || A.fat.morto) return erro('Sem ficha ativa.'); if (!CID_PAIS[A.fat.loc]) return erro('Você precisa estar numa cidade.');
    const ti = ec.tiers.find(x => x.id === b.tier); if (!ti) return erro('Escolha uma faixa de roupa.'); const slot = 'traje';
    const nome = String(b.nome || '').trim().slice(0, 40), desc = String(b.desc || '').trim().slice(0, 200); if (!nome) return erro('Dê um nome à peça.'); if ((A.fat.rou || []).length >= 30) return erro('Muitas peças guardadas (máximo 30). Descarte alguma.');
    const pais = CID_PAIS[A.fat.loc], moeda = eco.moedas[pais], cu = (eco.custo || {})[pais]; if (!moeda || !cu) return erro('Esta cidade não tem moeda ou custo de vida definidos.');
    const dv = (cu.alu + cu.ali + cu.tra) / 30, rv = Math.min(100, repDe(A.fat, rc, pais) + bonusRoupa(A.fat, ec)), m = multDe(rv, rc); if (!(m > 0)) return erro('Atendimento recusado: reputação ' + rv + ' em ' + pais + '.');
    const v = r2(dv * (+ti.dv || 0) * m); if (saldo(A.fat.car, moeda.cod) < v) return erro('Saldo insuficiente: a peça custa ' + v + ' ' + moeda.cod + ' (tem ' + saldo(A.fat.car, moeda.cod) + ').');
    lanca(A.fat.car, eu, moeda.cod, -v, 'Roupa (' + ti.nome + '): ' + nome, w); const rid = 'r' + Date.now().toString(36) + (A.fat.rou || []).length;
    A.fat.rou = [...(A.fat.rou || []), { id: rid, nome, desc, tier: ti.id, slot, w }]; return ok('Peça comprada: ' + nome + ' (' + ti.nome + ').', { rid, pago: v, cod: moeda.cod });
  }
  if (tipo === 'roupa_vestir' || tipo === 'roupa_tirar' || tipo === 'roupa_descartar') {
    if (mestre || !eu) return erro('Só o jogador mexe na própria roupa.'); const A = await car(eu); if (!A) return erro('Sem ficha no servidor.'); A.fat.eqp = { ...(A.fat.eqp || {}) };
    if (tipo === 'roupa_tirar') { const tem = A.fat.eqp.traje || SLOTS_EQ.some(k => A.fat.eqp[k]); if (!tem) return erro('Nenhum traje vestido.'); delete A.fat.eqp.traje; SLOTS_EQ.forEach(k => delete A.fat.eqp[k]); return ok('Traje tirado.'); }
    const it = (A.fat.rou || []).find(x => x.id === b.rid); if (!it) return erro('Peça não encontrada.');
    if (tipo === 'roupa_vestir') { SLOTS_EQ.forEach(k => delete A.fat.eqp[k]); A.fat.eqp.traje = it.id; return ok('Vestiu ' + it.nome + '.'); }
    A.fat.rou = A.fat.rou.filter(x => x.id !== it.id); Object.keys(A.fat.eqp).forEach(k => { if (A.fat.eqp[k] === it.id) delete A.fat.eqp[k]; }); return ok('Peça descartada.');
  }
  if (tipo === 'equipar' || tipo === 'desequipar') { // [1.2.126] Fardo e ferramenta onírica
    if (mestre || !eu) return erro('Só o jogador equipa o próprio personagem.'); const A = await car(eu); if (!A) return erro('Sem ficha no servidor.'); if (A.fat.morto) return erro('Personagem morto.');
    if (!SLOTS2.includes(b.slot)) return erro('Espaço inválido.'); A.fat.eqp = { ...(A.fat.eqp || {}) };
    if (tipo === 'desequipar') { if (!A.fat.eqp[b.slot]) return erro('Nada equipado aí.'); delete A.fat.eqp[b.slot]; return ok(b.slot === 'fardo' ? 'Fardo guardado.' : 'Ferramenta guardada.'); }
    if (b.slot === 'fardo') {
      const n = String(b.n || '').trim().slice(0, 80); if (!n) return erro('Escolha um Fardo.');
      const pa = await store.get('p:' + eu), fd = [...((pa && pa.dados && pa.dados.fard) || []), ...((pa && pa.dados && pa.dados.fdx) || [])];
      if (!b.base && !fd.includes(n)) return erro('Esse Fardo não é seu.'); // o primeiro Fardo (do pacote do personagem) vem com base: o servidor não guarda os pacotes
      A.fat.eqp.fardo = n; return ok('Fardo equipado: ' + n + '.');
    }
    const items = (A.fat.inv && Array.isArray(A.fat.inv.items)) ? A.fat.inv.items : [], it = items.find(x => x.id === +b.iid);
    if (!it) return erro('Esse objeto não está no seu inventário (sincronize e tente de novo).');
    A.fat.eqp.ferr = { iid: it.id, n: String(it.n).slice(0, 60) }; return ok('Ferramenta onírica equipada: ' + it.n + '.');
  }
  return erro('Ação desconhecida.');
}


/* ===== 1.2.93 BESTIÁRIO =====
 * Cada Pesadelo (ficha em des.pes[]) pode ter NOTAS escritas pelo Mestre: des.pes[i].notas = [{ t: texto, auto: bool }].
 * Quem interage com um Pesadelo (qualquer resultado registrado pelo Mestre) ganha a entrada no Bestiário com as notas "auto". O Mestre libera outras notas (bes_dar).
 * Conhecimento é copiado, não perdido: jogador conta a outro jogador ou a um NPC na MESMA cidade (bes_contar, sem custo); o Mestre manda um NPC contar a um jogador (bes_npc).
 * Guardado na fatia do personagem: bes[pesId] = { nome, n: [textos], w }. Conhecimento dos NPCs fica no estado dos desafios (npcBes). */
const mescla = (bes, pesId, nome, textos, w) => { bes = { ...(bes || {}) }; const e = { nome, n: [], w, ...(bes[pesId] || {}) }; e.n = [...(e.n || [])]; e.nome = nome || e.nome; (textos || []).forEach(t => { t = String(t || '').slice(0, 600); if (t && !e.n.includes(t)) e.n.push(t); }); bes[pesId] = e; return bes; };
export const notasAuto = (f) => (f && Array.isArray(f.notas) ? f.notas : []).filter(x => x && x.auto && x.t).map(x => String(x.t));
export async function tratarBes(store, camp, b, eu, mestre, ctx) {
  const { w } = ctx, erro = (t) => R(200, { ok: false, erro: t }), tipo = b.tipo, F = {};
  const cfg = await cfgDes(store, camp), st = await estadoDes(store, camp), npcs = (cfg.npcs && typeof cfg.npcs === 'object') ? cfg.npcs : {};
  const car = async (id) => { if (F[id]) return F[id]; const c = await store.get('ct:' + camp + ':s:' + id); if (!c) return null; const fat = { ...FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) }; return (F[id] = { cur: c, fat }); };
  const salva = async () => { for (const [id, x] of Object.entries(F)) await gravaFatia(store, camp, id, await store.get('ct:' + camp + ':s:' + id), x.fat); await store.put(KD(camp), st); };
  const ok = async (msg) => { await salva(); return R(200, { ok: true, msg }); };
  const noId = (id) => (id && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null, ehNpc = (id) => !!(id && npcs[id]);
  if (!mestre && !eu) return R(403, { erro: 'Só o jogador dono do personagem (com a chave) ou o Mestre.' });
  const fch = (cfg.pes || []).find(x => x.id === b.pes);
  const saber = async (id) => ehNpc(id) ? ((st.npcBes || {})[id] || {}) : ((await car(id)) || { fat: {} }).fat.bes || {};
  const grava = async (id, pesId, nome, textos) => { if (ehNpc(id)) { st.npcBes = { ...(st.npcBes || {}) }; st.npcBes[id] = mescla(st.npcBes[id], pesId, nome, textos, w); return true; } const X = await car(id); if (!X) return false; X.fat.bes = mescla(X.fat.bes, pesId, nome, textos, w); return true; };
  if (tipo === 'bes_dar') {
    if (!mestre) return erro('Só o Mestre libera notas.'); if (!fch) return erro('Pesadelo desconhecido.'); const para = noId(b.para); if (!para) return erro('Escolha quem recebe.');
    const todas = (fch.notas || []).map(x => String(x.t || '')).filter(Boolean), tx = b.notas === 'todas' ? todas : (Array.isArray(b.notas) ? b.notas.map(i => todas[+i]).filter(Boolean) : []);
    if (!(await grava(para, fch.id, fch.nome, tx))) return erro('Esse personagem ainda não tem ficha no servidor.'); return ok('Notas liberadas para ' + para + '.');
  }
  if (tipo === 'bes_contar') {
    if (mestre || !eu) return erro('Só um jogador conta o que sabe.'); const para = noId(b.para); if (!para || para === eu) return erro('Escolha outro personagem ou NPC.');
    const A = await car(eu); if (!A || A.fat.morto) return erro('Sem ficha ativa.'); const e = (A.fat.bes || {})[b.pes]; if (!e) return erro('Você não conhece esse Pesadelo.');
    if (!CID_PAIS[A.fat.loc]) return erro('Você precisa estar numa cidade.');
    if (ehNpc(para)) { if (npcs[para].cid !== A.fat.loc || (st.npcMortos || {})[para]) return erro('Esse NPC não está na sua cidade.'); }
    else { const B = await car(para); if (!B || B.fat.morto) return erro('Esse personagem não tem ficha ativa.'); if (B.fat.loc !== A.fat.loc) return erro('Os dois precisam estar na mesma cidade.'); }
    await grava(para, b.pes, e.nome, e.n); return ok('Você contou o que sabe sobre ' + e.nome + ' a ' + para + '.');
  }
  if (tipo === 'bes_npc') {
    if (!mestre) return erro('Só o Mestre manda um NPC contar.'); const np = noId(b.npc), para = noId(b.para); if (!ehNpc(np)) return erro('NPC desconhecido.');
    const e = ((st.npcBes || {})[np] || {})[b.pes]; if (!e) return erro('Esse NPC não conhece esse Pesadelo.'); const B = await car(para); if (!B || B.fat.morto) return erro('O jogador não tem ficha ativa.'); if (B.fat.loc !== npcs[np].cid) return erro('O jogador não está na cidade do NPC.');
    await grava(para, b.pes, e.nome, e.n); return ok(np + ' contou o que sabe sobre ' + e.nome + ' a ' + para + '.');
  }
  return erro('Ação desconhecida.');
}


/* ===== 1.2.96 ESTABILIDADE E GACHA =====
 * Ganho: o jogador gasta 1 Ação e pede (est_pedir); o Mestre aprova (est_resp) e soma cfg.estGanho (0,25) à Estabilidade acumulada
 * (p:<id>.dados.pts, a mesma do jogo); negado, a Ação se perde. Extrato em st.estLog. O Mestre ajusta à mão (est_ajuste: perdas por roleplay).
 * Gacha: o cliente sorteia até 3 cartas do pool do personagem (o servidor não tem o banco de cartas) e abre a oferta (gacha_abrir, -3 pontos);
 * a oferta fica na fatia (fat.gch) para não se perder ao recarregar; gacha_escolher põe 1 na coleção (p:<id>.dados.own); as outras se perdem. */
const r4 = x => Math.round(x * 10000) / 10000;
/* ---- Imobiliário (1.2.99) ----
 * Catálogo público (item 'imo'): preço = base do país × tipo × zona × fator da cidade; aluguel sugerido = base/50 × os mesmos multiplicadores.
 * Imóveis do jogador ficam na fatia (fat.imo). Sem renda automática: o Mestre confirma cada recebimento (imo_receber). */
export const IMO_PAD = {
  base: { 'New Regalo': 55000, Salus: 25000, 'Quedas Brasis': 30000 },
  regra: { 'New Regalo': 'livre', Salus: 'um', 'Quedas Brasis': 'livre', Iwanaga: 'proibido' },
  tipos: [{ id: 'kit', n: 'Kitnet', m: 0.5 }, { id: 'casa', n: 'Casa', m: 1 }, { id: 'loja', n: 'Loja', m: 1.6 }, { id: 'galp', n: 'Galpão', m: 2.2 }],
  zonas: [{ id: 'per', n: 'Periferia', m: 0.6 }, { id: 'res', n: 'Residencial', m: 1 }, { id: 'com', n: 'Comercial', m: 1.4 }, { id: 'cen', n: 'Centro', m: 2 }],
  cid: {}, venda: 0.7, divAlu: 50,
};
export const imoCfg = (x) => { const o = x && typeof x === 'object' ? x : {}; return { ...IMO_PAD, ...o, base: { ...IMO_PAD.base, ...(o.base || {}) }, regra: { ...IMO_PAD.regra, ...(o.regra || {}) }, tipos: Array.isArray(o.tipos) && o.tipos.length ? o.tipos : IMO_PAD.tipos, zonas: Array.isArray(o.zonas) && o.zonas.length ? o.zonas : IMO_PAD.zonas, cid: o.cid && typeof o.cid === 'object' ? o.cid : {} }; };
export const imoPreco = (cfg, cid, tipo, zona) => {
  const pa = CID_PAIS[cid], base = +cfg.base[pa], t = cfg.tipos.find(x => x.id === tipo), z = cfg.zonas.find(x => x.id === zona), f = cfg.cid[cid] === undefined ? 1 : +cfg.cid[cid];
  if (!pa || !(base > 0) || !t || !z || !(f > 0)) return null;
  const k = t.m * z.m * f; return { preco: r2(base * k), alu: r2(base / (cfg.divAlu > 0 ? cfg.divAlu : 50) * k), pais: pa };
};
export async function tratarImo(store, camp, b, eu, mestre, ctx) {
  const erro = (t) => R(200, { ok: false, erro: t }), tipo = b.tipo, w = ctx.w;
  const eco = await getItem(store, camp, 'eco'); if (!eco || !eco.moedas) return erro('O Mestre ainda não enviou a economia ao servidor.');
  const cfg = imoCfg(await getItem(store, camp, 'imo'));
  const tx = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const idOk = (id) => (typeof id === 'string' && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null; // [1.2.116] qualquer personagem
  const carrega = async (id) => { const c = await store.get('ct:' + camp + ':s:' + id); const fat = { ...FAT_VAZIA(), ...(c ? JSON.parse(JSON.stringify(c.v || {})) : {}) }; fat.car = fat.car || FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || []; if (!Array.isArray(fat.imo)) fat.imo = []; return { c, fat }; };
  const pode = (fat, id, cid) => { const rg = cfg.regra[CID_PAIS[cid]] || 'livre'; if (rg === 'proibido') return 'Comprar imóveis em ' + CID_PAIS[cid] + ' é proibido.'; if (rg === 'um' && fat.imo.some(i => i.cid === cid)) return id + ' já tem um imóvel nessa cidade (limite de 1 por jogador em ' + CID_PAIS[cid] + ').'; return ''; };
  const sai = async (id, x, msg, extra) => { await gravaFatia(store, camp, id, x.c, x.fat); return R(200, { ok: true, msg, v: { car: x.fat.car, imo: x.fat.imo }, ...(extra || {}) }); };
  if (tipo === 'imo_receber') {
    if (!mestre) return erro('Só o Mestre confirma recebimentos.');
    const pj = idOk(b.pj); if (!pj) return erro('Personagem inválido.'); const x = await carrega(pj), im = x.fat.imo.find(i => i.id === b.iid); if (!im) return erro('Imóvel não encontrado.');
    const v = r2(b.v === undefined || b.v === '' || b.v === null ? im.aluguel : +b.v); if (!(v > 0) || v > 1e8) return erro('Valor inválido.');
    lanca(x.fat.car, pj, im.cod, v, 'Aluguel: ' + im.nome + (b.de ? ' (pago por ' + tx(b.de, 40) + ')' : ''), w);
    return sai(pj, x, 'Aluguel de ' + v + ' ' + im.cod + ' creditado a ' + pj + '.');
  }
  if (!eu || mestre) return erro('Só o jogador dono do personagem (com a chave) faz isso.');
  const x = await carrega(eu); if (x.fat.morto) return erro('Este personagem morreu num duelo.');
  if (tipo === 'imo_comprar') {
    const cid = String(b.cid || ''), p = imoPreco(cfg, cid, b.tp, b.zn); if (!p) return erro('Combinação de cidade, tipo e zona indisponível.');
    if (x.fat.loc !== cid) return erro(eu + ' não está nessa cidade (local: ' + (x.fat.loc || 'não definido') + ').');
    const e = pode(x.fat, eu, cid); if (e) return erro(e);
    const nome = tx(b.nome, 40); if (nome.length < 2) return erro('Dê um nome ao imóvel.'); if (x.fat.imo.length >= 40) return erro('Limite de 40 imóveis.');
    const cod = codCid(cid, eco); if (saldo(x.fat.car, cod) < p.preco) return erro('Saldo insuficiente: precisa de ' + p.preco + ' ' + cod + ' (tem ' + saldo(x.fat.car, cod) + ').');
    lanca(x.fat.car, eu, cod, -p.preco, 'Imóvel comprado: ' + nome, w);
    x.fat.imo.push({ id: 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), nome, tp: b.tp, zn: b.zn, cid, pago: p.preco, cod, aluguel: p.alu, t: w });
    return sai(eu, x, 'Imóvel comprado.', { pago: p.preco, cod });
  }
  if (tipo === 'imo_aceitar') {
    const de = idOk(b.de); if (!de || de === eu) return erro('Vendedor inválido.');
    const s = await carrega(de), si = s.fat.imo.find(i => i.id === b.iid); if (!si || !si.oferta || si.oferta.para !== eu) return erro('Não há oferta desse imóvel para você.');
    const e = pode(x.fat, eu, si.cid); if (e) return erro(e);
    const v = si.oferta.v; if (saldo(x.fat.car, si.cod) < v) return erro('Saldo insuficiente: precisa de ' + v + ' ' + si.cod + ' (tem ' + saldo(x.fat.car, si.cod) + ').');
    lanca(x.fat.car, eu, si.cod, -v, 'Imóvel comprado de ' + de + ': ' + si.nome, w); lanca(s.fat.car, de, si.cod, v, 'Imóvel vendido a ' + eu + ': ' + si.nome, w);
    s.fat.imo = s.fat.imo.filter(i => i !== si); const { oferta, ...novo } = si; void oferta; novo.pago = v; novo.t = w; x.fat.imo.push(novo);
    await gravaFatia(store, camp, de, s.c, s.fat); return sai(eu, x, 'Imóvel comprado.', { pago: v, cod: si.cod });
  }
  const im = x.fat.imo.find(i => i.id === b.iid);
  if (!im) return erro('Imóvel não encontrado.');
  if (tipo === 'imo_aluguel') { const v = r2(+b.v); if (!(v >= 0) || v > 1e8) return erro('Valor inválido.'); im.aluguel = v; return sai(eu, x, 'Aluguel atualizado.'); }
  if (tipo === 'imo_vender_mercado') {
    const v = r2(im.pago * (cfg.venda > 0 && cfg.venda <= 1 ? cfg.venda : 0.7)); lanca(x.fat.car, eu, im.cod, v, 'Imóvel vendido ao mercado: ' + im.nome, w);
    x.fat.imo = x.fat.imo.filter(i => i !== im); return sai(eu, x, 'Vendido ao mercado por ' + v + ' ' + im.cod + '.');
  }
  if (tipo === 'imo_oferta') {
    const v = r2(+b.v || 0); if (!(v > 0)) { delete im.oferta; return sai(eu, x, 'Oferta cancelada.'); }
    const para = idOk(b.para); if (!para || para === eu) return erro('Escolha outro personagem.'); if (v > 1e9) return erro('Valor inválido.');
    im.oferta = { para, v }; return sai(eu, x, 'Oferta enviada a ' + para + '.');
  }
  return erro('Ação desconhecida.');
}

export async function tratarEst(store, camp, b, eu, mestre, ctx) {
  const { w } = ctx, erro = (t) => R(200, { ok: false, erro: t }), tipo = b.tipo;
  const cfg = await cfgDes(store, camp), st = await estadoDes(store, camp);
  const ganho = Number.isFinite(+cfg.estGanho) && +cfg.estGanho > 0 ? Math.min(10, +cfg.estGanho) : 0.25, custo = Number.isFinite(+cfg.gachaCusto) && +cfg.gachaCusto >= 0 ? +cfg.gachaCusto : 3;
  const idOk = id => (id && /^[a-z]{2,12}$/.test(id)) ? id : null, tx = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const log = (id, v, t) => { st.estLog = [{ w, id, v: r4(v), t: tx(t, 160) }, ...(st.estLog || [])].slice(0, 400); };
  const sheet = async id => { const pa = await store.get('p:' + id); return pa && pa.dados && typeof pa.dados === 'object' ? pa : null; };
  const grava = async (id, pa, dados) => store.put('p:' + id, { ...pa, rev: pa.rev + 1, t: Date.now(), por: 'm', dados });
  const semFicha = 'A ficha deste personagem ainda não está no servidor (o jogo precisa ter sincronizado as fichas).';
  if (tipo === 'est_pedir' || tipo === 'gacha_abrir' || tipo === 'gacha_escolher') {
    if (mestre || !eu) return erro('Só o jogador dono do personagem faz isto.');
    if (w === null) return erro('O relógio do mundo ainda não foi iniciado.');
    const K = 'ct:' + camp + ':s:' + eu, cur = await store.get(K), fat = { ...FAT_VAZIA(), ...(cur ? JSON.parse(JSON.stringify(cur.v || {})) : {}) };
    if (fat.morto) return erro('Este personagem morreu num duelo.');
    const pa = await sheet(eu); const salva = async (msg, extra) => { const n = await gravaFatia(store, camp, eu, cur, fat); await store.put(KD(camp), st); return R(200, { ok: true, msg, r: n.r, ...(extra || {}) }); };
    if (tipo === 'est_pedir') {
      const kind = b.kind === 'objetivo' ? 'objetivo' : 'gosto', ref = tx(b.ref, 80), txt = tx(b.txt, 400);
      if (!ref) return erro('Escolha o gosto ou objetivo da ficha.'); if (!txt) return erro('Conte o que o personagem fez.');
      if ((st.est || []).filter(x => x.pj === eu && x.estado === 'pendente').length >= 3) return erro('Você já tem 3 pedidos esperando o Mestre.');
      const ac = acoesAtual(fat, w); if (ac.n < 1) return erro('Sem Ações hoje: elas renovam na virada do dia do mundo.');
      fat.acoes = { ...(fat.acoes || {}), n: ac.n - 1, dia: ac.dia }; fat.acoes.diario = [{ w, tipo: 'estabilidade', txt: 'Pedido de Estabilidade: ' + ref, onde: fat.loc }, ...((fat.acoes.diario) || [])].slice(0, 20);
      st.seq = (st.seq || 0) + 1; st.est = [{ id: 'e' + st.seq, pj: eu, kind, ref, txt, w, estado: 'pendente' }, ...(st.est || [])].slice(0, 300);
      return salva('Pedido enviado ao Mestre. A Ação foi gasta.');
    }
    if (!pa) return erro(semFicha);
    const ptsAtual = +pa.dados.pts || 0;
    if (tipo === 'gacha_abrir') {
      if (fat.gch && Array.isArray(fat.gch.opts) && fat.gch.opts.length) return erro('Você já tem uma oferta aberta: escolha uma carta.');
      const op = Array.isArray(b.opts) ? [...new Set(b.opts.map(x => String(x)))].filter(x => /^[A-Za-z0-9_-]{1,40}$/.test(x)).slice(0, 3) : [];
      if (!op.length) return erro('Não há cartas disponíveis para sortear.');
      if (ptsAtual + 1e-9 < custo) return erro('Estabilidade insuficiente (custa ' + custo + ').');
      const dados = { ...pa.dados, pts: r4(Math.max(0, ptsAtual - custo)) };
      const o0 = b.own0 && typeof b.own0 === 'object' && !Array.isArray(b.own0) ? b.own0 : null;
      if (!dados.own && o0 && Object.keys(o0).length <= 600) { dados.own = {}; for (const [k, v] of Object.entries(o0)) if (/^[A-Za-z0-9_-]{1,40}$/.test(k) && Number.isInteger(+v) && +v >= 1 && +v <= 30) dados.own[k] = +v; }
      await grava(eu, pa, dados); fat.gch = { opts: op, w }; log(eu, -custo, 'Gacha de carta');
      return salva('Oferta aberta: escolha 1 carta.', { pts: dados.pts });
    }
    if (tipo === 'gacha_escolher') {
      const g = fat.gch; if (!g || !Array.isArray(g.opts)) return erro('Não há oferta aberta.'); const id = String(b.id || ''); if (!g.opts.includes(id)) return erro('Essa carta não está na oferta.');
      const o0 = b.own0 && typeof b.own0 === 'object' && !Array.isArray(b.own0) ? b.own0 : null; let own = pa.dados.own;
      if (!own && o0) { own = {}; for (const [k, v] of Object.entries(o0)) if (/^[A-Za-z0-9_-]{1,40}$/.test(k) && Number.isInteger(+v) && +v >= 1 && +v <= 30) own[k] = +v; }
      if (!own) return erro('A coleção ainda não está no servidor; abra a tela do baralho e tente de novo.');
      const n = Math.max(1, Math.min(5, Math.round(+b.n) || 3)); await grava(eu, pa, { ...pa.dados, own: { ...own, [id]: Math.max(n, +own[id] || 0) } });
      delete fat.gch; log(eu, 0, 'Carta escolhida no gacha: ' + tx(b.nome, 60)); return salva('Carta adicionada à coleção.');
    }
  }
  if (tipo === 'est_resp') {
    if (!mestre) return erro('Só o Mestre aprova.'); const r = (st.est || []).find(x => x.id === b.id && x.estado === 'pendente'); if (!r) return erro('Pedido indisponível.');
    if (b.ok) { const pa = await sheet(r.pj); if (!pa) return erro(semFicha); const v = ganho; await grava(r.pj, pa, { ...pa.dados, pts: r4((+pa.dados.pts || 0) + v) }); r.estado = 'aprovado'; r.v = v; log(r.pj, v, 'Aprovado: ' + r.ref); }
    else { r.estado = 'negado'; log(r.pj, 0, 'Negado: ' + r.ref + (b.nota ? ' (' + tx(b.nota, 80) + ')' : '')); }
    r.w2 = w; r.nota = tx(b.nota, 160); await store.put(KD(camp), st); return R(200, { ok: true, msg: b.ok ? 'Aprovado: +' + ganho + ' ponto(s).' : 'Negado (a Ação se perde).' });
  }
  if (tipo === 'est_ajuste') {
    if (!mestre) return erro('Só o Mestre ajusta.'); const pj = idOk(b.pj), v = +b.v; if (!pj || !Number.isFinite(v) || v === 0 || Math.abs(v) > 100) return erro('Informe o personagem e um valor entre -100 e 100.');
    const pa = await sheet(pj); if (!pa) return erro(semFicha); const novo = r4(Math.max(0, (+pa.dados.pts || 0) + v)); await grava(pj, pa, { ...pa.dados, pts: novo });
    log(pj, v, tx(b.t, 120) || 'Ajuste do Mestre'); await store.put(KD(camp), st); return R(200, { ok: true, msg: 'Estabilidade de ' + pj + ': ' + novo });
  }
  return erro('Ação desconhecida.');
}

/* eu: id do personagem; quemEhMestre: o Mestre pode agir em nome de um personagem (b.id), mas só em rolar */
/* ===== 1.2.103 · Preso na floresta (Os que já foram) =====
 * Regra de campanha: quem olha nos olhos do pesadelo fica preso: sai do jogo (nenhuma ação) até o Pesadelo ser derrotado por quem NÃO foi preso.
 * Só o Mestre prende, liberta ou marca o Pesadelo como derrotado (liberta todos os presos por ele). Estado: fatia do personagem (fat.preso). */
export async function tratarMapa(store, camp, b, mestre) {
  if (!mestre) return R(403, { erro: 'Só o Mestre libera lugares no mapa.' });
  const id = (b.w && /^[a-z]{2,12}$/.test(b.w)) ? b.w : null; if (!id) return R(200, { ok: false, erro: 'Escolha o personagem.' });
  if (!Array.isArray(b.ids)) return R(200, { ok: false, erro: 'Lista de lugares inválida.' });
  const K = 'ct:' + camp + ':s:' + id, cur = await store.get(K); if (!cur) return R(200, { ok: false, erro: 'Esse personagem ainda não tem ficha no servidor.' });
  const fat = { ...FAT_VAZIA(), ...JSON.parse(JSON.stringify(cur.v || {})) }; fat.mapc = b.ids.filter(x => CID_PAIS[x]);
  const n = await gravaFatia(store, camp, id, cur, fat); return R(200, { ok: true, msg: 'Lugares conhecidos atualizados.', mapc: fat.mapc, r: n.r });
}
export async function tratarCeu(store, camp, b, mestre) {
  if (!mestre) return R(403, { erro: 'Só o Mestre abre ou fecha as nuvens do mapa.' });
  const id = (b.w && /^[a-z]{2,12}$/.test(b.w)) ? b.w : null; if (!id) return R(200, { ok: false, erro: 'Escolha o personagem.' });
  if (!Array.isArray(b.ids)) return R(200, { ok: false, erro: 'Lista de países inválida.' });
  const K = 'ct:' + camp + ':s:' + id, cur = await store.get(K); if (!cur) return R(200, { ok: false, erro: 'Esse personagem ainda não tem ficha no servidor.' });
  const fat = { ...FAT_VAZIA(), ...JSON.parse(JSON.stringify(cur.v || {})) }; fat.ceu = b.ids.filter(x => CEU_BLOCOS.includes(x));
  const n = await gravaFatia(store, camp, id, cur, fat); return R(200, { ok: true, msg: 'Nuvens do mapa atualizadas.', ceu: fat.ceu, r: n.r });
}
export async function tratarPres(store, camp, b, eu, mestre, ctx) {
  const erro = (t) => R(200, { ok: false, erro: t });
  if (!mestre) return R(403, { erro: 'Só o Mestre prende ou liberta personagens.' });
  const w = ctx && ctx.w !== null && ctx.w !== undefined ? ctx.w : Date.now(), pref = 'ct:' + camp + ':s:';
  const noId = (id) => (id && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null;
  const carrega = async (id) => { const c = await store.get(pref + id); if (!c) return null; return { cur: c, fat: { ...FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) } }; };
  if (b.tipo === 'pres_prender') {
    const id = noId(b.char); if (!id) return erro('Escolha o personagem.');
    const X = await carrega(id); if (!X) return erro('Esse personagem ainda não tem ficha no servidor.'); if (X.fat.morto) return erro('Personagem morto.'); if (X.fat.preso) return erro('Já está preso.');
    const pes = String(b.pes || 'osquejaforam').replace(/[^a-z0-9_]/gi, '').slice(0, 30) || 'osquejaforam', nome = String(b.nome || 'Os que já foram').slice(0, 60);
    X.fat.preso = { w, pes, nome }; await gravaFatia(store, camp, id, X.cur, X.fat);
    return R(200, { ok: true, msg: id + ' ficou preso na floresta (' + nome + ').' });
  }
  if (b.tipo === 'pres_libertar') {
    const id = noId(b.char); if (!id) return erro('Escolha o personagem.');
    const X = await carrega(id); if (!X || !X.fat.preso) return erro('Esse personagem não está preso.');
    delete X.fat.preso; await gravaFatia(store, camp, id, X.cur, X.fat); return R(200, { ok: true, msg: id + ' foi libertado.' });
  }
  if (b.tipo === 'pres_derrotado') {
    const pes = String(b.pes || '').replace(/[^a-z0-9_]/gi, '').slice(0, 30); if (!pes) return erro('Escolha o Pesadelo.');
    const lib = [];
    for (const [k, x] of await store.list(pref)) { const id = k.slice(pref.length); if (x && x.v && x.v.preso && x.v.preso.pes === pes) { const X = await carrega(id); if (X) { delete X.fat.preso; await gravaFatia(store, camp, id, X.cur, X.fat); lib.push(id); } } }
    return R(200, { ok: true, msg: lib.length ? 'Pesadelo derrotado: ' + lib.join(', ') + ' ' + (lib.length > 1 ? 'foram libertados.' : 'foi libertado.') : 'Pesadelo derrotado: ninguém estava preso por ele.', lib });
  }
  return erro('Ação desconhecida.');
}

export async function tratarAcao(store, camp, metodo, corpoTxt, eu, mestre) {
  if (metodo !== 'POST' && metodo !== 'PUT') return R(405, { erro: 'Método não permitido.' });
  let b; try { b = JSON.parse(corpoTxt); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
  if (!b || typeof b !== 'object' || typeof b.tipo !== 'string') return R(400, { erro: 'Ação inválida.' });
  if (eu && !mestre && b.tipo !== 'rolar' && !b.tipo.startsWith('pres_')) { // 1.2.103: preso na floresta = removido do jogo até o Pesadelo ser derrotado
    const cp = await store.get('ct:' + camp + ':s:' + eu);
    if (cp && cp.v && cp.v.preso) return R(200, { ok: false, erro: eu + ' está preso na floresta (' + (cp.v.preso.nome || 'Pesadelo') + ') e fora do jogo até o Pesadelo ser derrotado por quem não foi preso.' });
  }
  if (eu && !mestre && !['rolar', 'crime_fianca', 'abd_escolher'].includes(b.tipo) && !b.tipo.startsWith('pres_')) { // [1.2.138] na cadeia não se age nem se viaja (só a fiança)
    const cp = await store.get('ct:' + camp + ':s:' + eu), wc = mundoAgora(await getItem(store, camp, 'time'));
    if (cp && cp.v && cadDe(cp.v, wc)) return R(200, { ok: false, erro: eu + ' está na cadeia (' + (cp.v.cad.motivo || 'crime') + '). Pague a fiança em Cidade › Crimes ou espere sair.' });
    if (cp && cp.v && cp.v.abd && !abdVencido(cp.v, wc) && !(b.tipo === 'abd_escolher' || b.tipo === 'crime' || b.tipo.startsWith('contra_'))) return R(200, { ok: false, erro: eu + (cp.v.abd.estado === 'luta' ? ' está cercado por ' + cp.v.abd.guardas + ' guardas: o Mestre conduz a luta.' : ' foi detido (' + (cp.v.abd.motivo || 'crime') + '): escolha o que fazer em Cidade › Crimes.') });
  }
  if (b.tipo === 'crime' || b.tipo.startsWith('contra_') || ['crime_fianca', 'cad_soltar', 'proc_zerar', 'abd_escolher', 'abd_luta'].includes(b.tipo) || b.tipo.startsWith('lpj_')) { // [1.2.138]
    const ec8 = await getItem(store, camp, 'eco'), w8 = mundoAgora(await getItem(store, camp, 'time'));
    const rc8 = (ec8 && ec8.rcfg) || { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'Regular' }], mult: [1] };
    return (b.tipo.startsWith('lpj_') ? tratarLpj : tratarCrime)(store, camp, b, eu, mestre, { w: w8, eco: ec8, rc: rc8 }, HLP);
  }
  if (b.tipo === 'mapa_lib') return tratarMapa(store, camp, b, mestre);
  if (b.tipo === 'ceu_lib') return tratarCeu(store, camp, b, mestre);
  if (b.tipo.startsWith('pres_')) return tratarPres(store, camp, b, eu, mestre, { w: mundoAgora(await getItem(store, camp, 'time')) });
  if (b.tipo === 'rolar') { // dados do servidor (qualquer jogador autorizado ou o Mestre)
    const n = Math.max(1, Math.min(50, Math.round(+b.n || 1))), l = Math.max(2, Math.min(1000, Math.round(+b.lados || 100)));
    const a = aleat(n), out = []; for (let i = 0; i < n; i++) out.push(1 + (a[i] % l));
    return R(200, { ok: true, rolou: out, lados: l, t: Date.now() });
  }
  if (['est_pedir', 'est_resp', 'est_ajuste', 'gacha_abrir', 'gacha_escolher'].includes(b.tipo)) {
    const T3 = await getItem(store, camp, 'time');
    return tratarEst(store, camp, b, eu, mestre, { w: mundoAgora(T3) });
  }
  if (['bol_comprar', 'bol_vender', 'bol_ativo', 'bol_ativo_del', 'bol_evento', 'bol_evento_fim', 'bol_cfg'].includes(b.tipo)) {
    const T5 = await getItem(store, camp, 'time');
    return tratarBol(store, camp, b, eu, mestre, { w: mundoAgora(T5) });
  }
  if (['imo_comprar', 'imo_aluguel', 'imo_vender_mercado', 'imo_oferta', 'imo_aceitar', 'imo_receber'].includes(b.tipo)) {
    const T4 = await getItem(store, camp, 'time'), w4 = mundoAgora(T4);
    return tratarImo(store, camp, b, eu, mestre, { w: w4 === null ? Date.now() : w4 });
  }
  if (['bes_dar', 'bes_contar', 'bes_npc'].includes(b.tipo)) {
    const T2 = await getItem(store, camp, 'time');
    return tratarBes(store, camp, b, eu, mestre, { w: mundoAgora(T2) === null ? Date.now() : mundoAgora(T2) });
  }
  if (['confianca', 'fardo_entregar', 'roupa_comprar', 'roupa_vestir', 'roupa_tirar', 'roupa_descartar', 'equipar', 'desequipar'].includes(b.tipo)) {
    const eco1 = await getItem(store, camp, 'eco'), T1 = await getItem(store, camp, 'time'), w1 = mundoAgora(T1);
    const rc1 = (eco1 && eco1.rcfg) || { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'Regular' }], mult: [1] };
    return tratarCorpo(store, camp, b, eu, mestre, { eco: eco1, w: w1, rc: rc1 });
  }
  if (b.tipo.startsWith('duelo_') || b.tipo.startsWith('pes_') || b.tipo.startsWith('luta_')) {
    const eco0 = await getItem(store, camp, 'eco'), T0 = await getItem(store, camp, 'time'), w0 = mundoAgora(T0);
    const rc0 = (eco0 && eco0.rcfg) || { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'Regular' }], mult: [1] };
    return tratarDes(store, camp, b, eu, mestre, { eco: eco0, w: w0, rc: rc0 });
  }
  if (b.tipo === 'marca_ajuste') { // [1.2.127] o Mestre (ou um encontro de viagem rolado no aparelho dele) muda uma marca
    if (!mestre) return R(200, { ok: false, erro: 'Só o Mestre.' }); const pj = String(b.pj || ''); if (!/^[a-z][a-z0-9_]{1,23}$/.test(pj)) return R(200, { ok: false, erro: 'Personagem inválido.' });
    const k = String(b.k || '').trim().slice(0, 40), d = Math.round(+b.d) || 0, Kp = 'ct:' + camp + ':s:' + pj, c0 = await store.get(Kp); if (!c0) return R(200, { ok: false, erro: 'Esse personagem ainda não tem fatia no servidor.' }); if (!k || !d) return R(200, { ok: false, erro: 'Marca ou valor inválidos.' });
    const f0 = JSON.parse(JSON.stringify(c0.v || {})); f0.marca = f0.marca || {}; const v = Math.max(0, Math.min(99, (+f0.marca[k] || 0) + d)); if (v) f0.marca[k] = v; else delete f0.marca[k];
    await gravaFatia(store, camp, pj, c0, f0); return R(200, { ok: true, msg: k + ': ' + v + '.', v });
  }
  if (!eu) return R(403, { erro: 'Só o jogador dono do personagem (com a chave) pode pedir esta ação.' });
  const K = 'ct:' + camp + ':s:' + eu, cur = await store.get(K), fat = { ...FAT_VAZIA(), ...(cur ? JSON.parse(JSON.stringify(cur.v)) : {}) };
  fat.car = fat.car || FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || [];
  if (fat.morto) return R(200, { ok: false, erro: 'Este personagem morreu num duelo.' });
  const eco = await getItem(store, camp, 'eco'), T = await getItem(store, camp, 'time'), w = mundoAgora(T);
  const eqc = await cfgEqp(store, camp), bonR = bonusRoupa(fat, eqc);
  const rc = (eco && eco.rcfg) || { ini: 50, ganho: 2, perda: 5, faixas: [{ min: 0, nome: 'Regular' }], mult: [1] };
  const termina = async (msg, extra) => { const n = await gravaFatia(store, camp, eu, cur, fat); return R(200, { ok: true, msg, r: n.r, v: { car: fat.car, loc: fat.loc, rep: fat.rep, viag: fat.viag, acoes: fat.acoes, evp: fat.evp || null, cad: fat.cad || null, proc: fat.proc || null, ctb: fat.ctb || null, crm: fat.crm || null, abd: fat.abd || null, imo: fat.imo || null }, ...(extra || {}) }); };
  const erro = (t) => R(200, { ok: false, erro: t });
  const nome = eu;
  const preciso = () => (!eco || !eco.moedas) ? 'O Mestre ainda não enviou a economia ao servidor.' : (w === null ? 'O relógio do mundo ainda não foi enviado ao servidor.' : '');

  if (b.tipo === 'comprar') {
    const pr = preciso(); if (pr) return erro(pr);
    const loja = await getItem(store, camp, 'loja'), L = loja && (loja.lojas || []).find(x => x.id === b.lid), it = L && (L.itens || []).find(x => x.id === b.iid), qtd = Math.round(+b.qtd);
    if (!L || L.sug || !it) return erro('Item indisponível.');
    if (fat.loc !== L.cidade) return erro(nome + ' não está nessa cidade (local: ' + (fat.loc || 'não definido') + ').');
    if (!(qtd >= 1 && qtd <= 99)) return erro('Escolha de 1 a 99 unidades.');
    const pa = CID_PAIS[L.cidade], rv = Math.min(100, repDe(fat, rc, pa) + bonR), m = L.rep === false ? 1 : multDe(rv, rc); if (!(m > 0)) return erro('Atendimento recusado: reputação ' + rv + ' em ' + pa + ' (' + faixaNome(rv, rc) + ').');
    const cod = codCid(L.cidade, eco), v = r2(it.preco * qtd * m);
    if (saldo(fat.car, cod) < v) return erro('Saldo insuficiente: precisa de ' + v + ' ' + cod + ' (tem ' + saldo(fat.car, cod) + ').');
    lanca(fat.car, eu, cod, -v, 'Compra: ' + qtd + ' × ' + it.n + ' (' + L.nome + ')', w);
    return termina('Compra feita.', { item: { n: it.n, p: it.p, v: it.v }, qtd, cod, pago: v });
  }
  if (b.tipo === 'hospedar') {
    const pr = preciso(); if (pr) return erro(pr);
    const h = await getItem(store, camp, 'hosp') || { est: [], stay: [] }, e = (h.est || []).find(x => x.id === b.eid), noites = Math.round(+b.noites);
    if (!e || e.sug) return erro('Estabelecimento indisponível.');
    if (fat.loc !== e.cidade) return erro(nome + ' não está nessa cidade (local: ' + (fat.loc || 'não definido') + ').');
    if (!(noites >= 1 && noites <= 60)) return erro('Escolha de 1 a 60 noites.');
    const pa = CID_PAIS[e.cidade], rv = Math.min(100, repDe(fat, rc, pa) + bonR), m = e.rep === false ? 1 : multDe(rv, rc); if (!(m > 0)) return erro('Atendimento recusado: reputação ' + rv + ' em ' + pa + ' (' + faixaNome(rv, rc) + ').');
    const cod = codCid(e.cidade, eco), v = r2(e.preco * noites * m);
    if (saldo(fat.car, cod) < v) return erro('Saldo insuficiente: precisa de ' + v + ' ' + cod + ' (tem ' + saldo(fat.car, cod) + ').');
    lanca(fat.car, eu, cod, -v, 'Hospedagem: ' + e.nome + ' (' + noites + (noites === 1 ? ' noite' : ' noites') + ')', w);
    h.stay = [{ id: 's' + Date.now(), est: e.id, nome: e.nome, pid: eu, ini: w, fim: w + noites * D, pago: v, cod, noites }, ...(h.stay || [])].slice(0, 100);
    await gravaItem(store, camp, 'hosp', h);
    const fer = fat.marca && fat.marca.Ferido; if (fer) delete fat.marca.Ferido; // [1.2.127] descansar numa hospedagem trata os ferimentos
    return termina('Hospedagem confirmada.' + (fer ? ' Os ferimentos foram tratados.' : ''), { pago: v, cod });
  }
  if (b.tipo === 'trocar') {
    const pr = preciso(); if (pr) return erro(pr);
    const pa = COD_PAIS[b.de], pb = COD_PAIS[b.para], v = +b.v;
    if (!pa || !pb || b.de === b.para || !(v > 0) || !Number.isFinite(v)) return erro('Troca inválida.');
    if (pa === 'Iwanaga' || pb === 'Iwanaga') return erro('Iwanaga é isolada: não há câmbio.');
    if (saldo(fat.car, b.de) < v) return erro('Saldo insuficiente em ' + b.de + ': tem ' + saldo(fat.car, b.de) + '.');
    const ma = eco.moedas[pa], mb = eco.moedas[pb], taxa = Math.max(ma.taxa, mb.taxa), got = r2(v * ma.ref / mb.ref * (1 - taxa / 100));
    lanca(fat.car, eu, b.de, -v, 'Troca para ' + b.para, w); lanca(fat.car, eu, b.para, got, 'Troca de ' + b.de + ' (taxa ' + taxa + '%)', w);
    return termina('Trocou ' + v + ' ' + b.de + ' por ' + got + ' ' + b.para + '.', { recebeu: got, taxa });
  }
  if (b.tipo === 'transferir') {
    const v = +b.v, para = String(b.para || '');
    if (!COD_PAIS[b.cod] || !(v > 0) || !Number.isFinite(v)) return erro('Valor ou moeda inválidos.');
    if (para === eu) return erro('Escolha outra pessoa.');
    const kb = 'ct:' + camp + ':s:' + para, cb = await store.get(kb);
    if (!cb) return erro('Esse personagem ainda não tem carteira no servidor.');
    if (saldo(fat.car, b.cod) < v) return erro('Saldo insuficiente: tem ' + saldo(fat.car, b.cod) + ' ' + b.cod + '.');
    const ww = w === null ? Date.now() : w, nota = String(b.t || '').slice(0, 80);
    lanca(fat.car, eu, b.cod, -v, 'Enviou a ' + para + (nota ? ': ' + nota : ''), ww);
    const fb = JSON.parse(JSON.stringify(cb.v)); fb.car = fb.car || FAT_VAZIA().car; lanca(fb.car, para, b.cod, v, 'Recebeu de ' + eu + (nota ? ': ' + nota : ''), ww);
    await gravaFatia(store, camp, para, cb, fb);
    return termina('Enviado.', { para });
  }
  if (b.tipo === 'quitar') {
    const d = fat.car.dev; if (!d || !Object.keys(d).length) return erro('Sem atrasos.');
    const ww = w === null ? Date.now() : w;
    Object.keys(d).forEach(cod => { const p = r2(Math.min(saldo(fat.car, cod), d[cod])); if (p > 0) { lanca(fat.car, eu, cod, -p, 'Quitação de atrasos', ww); d[cod] = r2(d[cod] - p); } if (d[cod] <= 0) delete d[cod]; });
    if (!Object.keys(d).length) fat.car.dev = null;
    return termina('Quitação feita.');
  }
  if (b.tipo === 'missao') {
    const pr = preciso(); if (pr) return erro(pr);
    const mis = await getItem(store, camp, 'miss'); const arr = Array.isArray(mis) ? mis : (mis && Array.isArray(mis.v) ? mis.v : null);
    if (!arr) return erro('Não há missões no servidor.');
    const m = arr.find(x => x.id === b.mid); if (!m) return erro('Missão não encontrada.');
    if (b.op === 'aceitar') {
      if (m.estado !== 'aberta' || !(m.vis === 'todos' || m.vis === eu)) return erro('Missão indisponível.');
      if (!(m.origem === '*' || fat.loc === m.origem || m.veic)) return erro('Você não está no local desta missão.');
      const pm = m.pais || CID_PAIS[fat.loc] || 'New Regalo';
      if (Math.min(100, repDe(fat, rc, pm) + bonR) < (m.repMin || 0)) return erro('Reputação insuficiente em ' + pm + ' (mínimo ' + (m.repMin || 0) + ').');
      m.estado = 'aceita'; m.por = eu; m.acw = w; if (CID_PAIS[m.origem]) { mapcAjusta(fat); if (!fat.mapc.includes(m.origem)) fat.mapc.push(m.origem); }
    } else if (b.op === 'abandonar') {
      if (m.estado !== 'aceita' || m.por !== eu) return erro('Você não aceitou esta missão.');
      const pen = m.pen == null ? rc.perda : m.pen; repMuda(fat, rc, m.pais || CID_PAIS[fat.loc] || 'New Regalo', -pen);
      m.estado = 'aberta'; m.por = null;
    } else return erro('Operação inválida.');
    await gravaItem(store, camp, 'miss', Array.isArray(mis) ? arr : { ...mis, v: arr });
    return termina(b.op === 'aceitar' ? 'Missão aceita.' : 'Missão abandonada.');
  }
  if (b.tipo === 'viagem') {
    const tv = b.tv, pag = b.pagar || {};
    if (!tv || typeof tv !== 'object' || tv.pid !== eu || !(tv.days > 0) || !(tv.km >= 0) || JSON.stringify(tv).length > 20000) return erro('Viagem inválida.');
    if (fat.loc === 'viagem' || (fat.viag || []).some(t => t && !t.fin)) return erro('Já há uma viagem em andamento.');
    if (w === null) return erro('O relógio do mundo ainda não foi enviado ao servidor.');
    const ac = acoesAtual(fat, w); if (ac.n < 1) return erro('Sem Ações hoje: elas renovam na virada do dia do mundo (3 por dia, acumulando até ' + ACO_MAX + ').');
    for (const [cod, v] of Object.entries(pag)) { if (!COD_PAIS[cod] || !(v > 0) || !Number.isFinite(v) || v > 100000) return erro('Passagem inválida.'); if (saldo(fat.car, cod) < v) return erro('Saldo insuficiente de ' + cod + ': precisa de ' + v + ' (tem ' + saldo(fat.car, cod) + ').'); }
    const ww = w === null ? Date.now() : w;
    Object.entries(pag).forEach(([cod, v]) => lanca(fat.car, eu, cod, -v, 'Passagem: ' + String(tv.from || '').slice(0, 40) + ' → ' + String(tv.to || '').slice(0, 40), ww));
    fat.viag = [{ ...tv, start: tv.start }, ...(fat.viag || [])].slice(0, 5); fat.loc = 'viagem'; fat.acoes = { ...(fat.acoes || {}), n: ac.n - 1, dia: ac.dia };
    await cancelaDuelosDe(store, camp, eu, w);
    return termina('Viagem iniciada.');
  }
  const dvDe = (pais) => { const c = (eco.custo || {})[pais]; return c ? (c.alu + c.ali + c.tra) / 30 : 0; };
  const gastaAcao = () => { if (w === null) return null; const ac = acoesAtual(fat, w); if (ac.n < 1) return null; fat.acoes = { ...(fat.acoes || {}), n: ac.n - 1, dia: ac.dia }; return ac; };
  const semAcao = () => 'Sem Ações hoje: elas renovam na virada do dia do mundo (' + ACO_DIA + ' por dia, acumulando até ' + ACO_MAX + ').';
  const sorteia = (n) => { const a = aleat(1); return a[0] % n; };
  const real = (min, max) => { const a = aleat(1); return min + (max - min) * (a[0] / 4294967296); };
  const tab = { trab: (eco.trab && eco.trab.bicos) ? eco.trab : TAB.trab, rol: (eco.rol && eco.rol.peso) ? eco.rol : TAB.rol };
  if (b.tipo === 'trabalhar') {
    const pr = preciso(); if (pr) return erro(pr);
    if (fat.loc === 'viagem' || !CID_PAIS[fat.loc]) return erro('Você precisa estar numa cidade para trabalhar.');
    const pais = CID_PAIS[fat.loc], moeda = eco.moedas[pais]; if (!moeda) return erro('Esta cidade não tem moeda definida.');
    if (!gastaAcao()) return erro(semAcao());
    let v, nome, teste = null;
    if (b.modo === 'extra') {
      const p = fat.car.pay, f = p && (eco.funcoes || []).find(x => x.id === p.fid);
      if (!f) return erro('Hora extra só para quem está na folha com uma função.');
      if (f.pais !== pais) return erro('A hora extra só vale no país da função (' + f.pais + ').');
      if (f.rend && PSK[f.rend.sk]) { // [1.2.140] função paga por rendimento (Estudante de Onirologia): teste da perícia decide quanto do dia de salário
        const pa = await store.get('p:' + eu); teste = rolar((pa && pa.dados) || {}, f.rend.sk, 10, () => real(0, 1));
        v = r2(f.sal / 30 * pagaBico({ min: +f.rend.min || 0.6, max: +f.rend.max || 2.4 }, teste.total)); nome = (f.rend.nome || 'Rendimento') + ': ' + f.nome;
      } else { v = r2(f.sal / 30 * (tab.trab.extra ? tab.trab.extra.pct : 0.5)); nome = 'Hora extra: ' + f.nome; }
    } else {
      const bc = (tab.trab.bicos || []).find(x => x.id === b.bico); if (!bc) return erro('Escolha um bico da lista.');
      { const pp = fat.car.pay, ff = pp && (eco.funcoes || []).find(x => x.id === pp.fid); if (bc.sup && !(ff && ff.sup)) return erro('Este bico exige curso superior: só quem está na folha com uma função de curso superior pode fazê-lo.'); }
      const dv = dvDe(pais); if (!(dv > 0)) return erro('Sem custo de vida definido para ' + pais + '.');
      const sk = bc.per || PER_BICO[bc.id], pa = sk && PSK[sk] ? await store.get('p:' + eu) : null; // [1.2.127] o teste da perícia decide quanto da faixa o bico paga
      if (pa && pa.dados) { teste = rolar(pa.dados, sk, 10, () => real(0, 1)); v = r2(dv * pagaBico(bc, teste.total)); } else v = r2(dv * real(bc.min, bc.max));
      nome = 'Bico: ' + bc.nome;
    }
    lanca(fat.car, eu, moeda.cod, v, nome, w);
    return termina(nome + ': +' + v + ' ' + moeda.cod + '.' + (teste ? ' ' + testeTxt(teste) + '.' : ''), { ganho: v, cod: moeda.cod, teste });
  }
  if (b.tipo === 'evento_escolher') { // [1.2.125] escolha de um evento com opções (não gasta Ação)
    const p = fat.evp; if (!p) return erro('Não há evento esperando escolha.');
    if (w !== null && p.ate <= w) { fat.evp = null; await gravaFatia(store, camp, eu, cur, fat); return erro('O evento passou: ninguém escolheu a tempo.'); }
    const evt = await getItem(store, camp, 'evt'), e = evLista(evt).find(x => x.id === p.id), i = Math.round(+b.i), o = e && Array.isArray(e.op) ? e.op.filter(x => x && x.txt)[i] : null;
    if (!e || !o) { fat.evp = null; await gravaFatia(store, camp, eu, cur, fat); return erro('O Mestre mudou este evento; ele foi cancelado.'); }
    const pais = CID_PAIS[fat.loc] || null, moeda = pais && eco && eco.moedas ? eco.moedas[pais] : null, ch = o.chance == null ? 100 : Math.max(0, Math.min(100, +o.chance));
    let teste = null; if (o.teste && PSK[o.teste.sk]) { const pa = await store.get('p:' + eu); teste = rolar((pa && pa.dados) || {}, o.teste.sk, o.teste.cd, () => real(0, 1)); } // [1.2.127] opção com teste de perícia
    const deu = teste ? teste.ok : real(0, 100) < ch, res = (deu ? o.ok : o.falha) || {}, ww = w === null ? Date.now() : w;
    const r0 = evAplica(res.ef, { eu, fat, w: ww, pais, moeda, rc, nome: e.nome }, { lanca, saldo, repMuda });
    const txt = evTexto(res.txt || (deu ? 'Deu certo.' : 'Não deu certo.'), r0) + (teste ? ' [' + testeTxt(teste) + ']' : '');
    fat.evp = null; const d0 = (fat.acoes && fat.acoes.diario) || []; fat.acoes = fat.acoes || {}; fat.acoes.diario = [{ w: ww, tipo: 'evento', txt: String(e.nome || 'Evento') + ' · ' + o.txt + ': ' + txt, onde: fat.loc }, ...d0].slice(0, 20);
    return termina(txt, { tipo: 'evento', txt, deu, item: r0.item, chance: !teste && ch < 100 ? ch : undefined, teste });
  }
  if (b.tipo === 'explorar') {
    const pr = preciso(); if (pr) return erro(pr);
    if (!CID_PAIS[fat.loc]) return erro('Você precisa estar numa cidade para explorar.');
    const pais = CID_PAIS[fat.loc], moeda = eco.moedas[pais];
    if (fat.evp && fat.evp.ate > w) return erro('Você tem um evento esperando a sua escolha no Hoje.');
    if (!gastaAcao()) return erro(semAcao());
    { // [1.2.125] eventos do Mestre
      const evt = await getItem(store, camp, 'evt'), rnd = () => real(0, 1);
      const ctx = { eu, fat, w, pais, moeda, rc, rep: Math.min(100, repDe(fat, rc, pais) + bonR) }, e = evt ? evSorteia(evt, ctx, rnd) : null;
      if (e) {
        fat.evh = fat.evh || {}; const h0 = fat.evh[e.id] || { n: 0 }; fat.evh[e.id] = { n: (h0.n || 0) + 1, w };
        const ops = (Array.isArray(e.op) ? e.op : []).filter(o => o && o.txt).slice(0, 3);
        const d0 = (fat.acoes && fat.acoes.diario) || [];
        if (ops.length) {
          fat.evp = { id: e.id, nome: String(e.nome || 'Evento').slice(0, 80), txt: String(e.txt || '').slice(0, 2000), w, ate: w + 2 * D, op: ops.map((o, i) => ({ i, txt: String(o.txt).slice(0, 120), chance: Math.max(0, Math.min(100, o.chance == null ? 100 : +o.chance)), teste: o.teste && PSK[o.teste.sk] ? { sk: o.teste.sk, nome: PSK[o.teste.sk].n, cd: Math.max(1, Math.min(40, Math.round(+o.teste.cd) || 10)) } : null })) };
          fat.acoes.diario = [{ w, tipo: 'evento', txt: fat.evp.nome + ': escolha pendente', onde: fat.loc }, ...d0].slice(0, 20);
          return termina(fat.evp.txt || fat.evp.nome, { tipo: 'evento', txt: fat.evp.txt, evento: { nome: fat.evp.nome, op: fat.evp.op } });
        }
        const o = evAplica(e.ef, { ...ctx, nome: e.nome }, { lanca, saldo, repMuda }), txt = evTexto(e.txt || e.nome, o);
        fat.acoes.diario = [{ w, tipo: 'evento', txt: String(e.nome || 'Evento') + ': ' + txt, onde: fat.loc }, ...d0].slice(0, 20);
        return termina(txt, { tipo: 'evento', txt, evento: { nome: e.nome }, item: o.item });
      }
    }
    const peso = tab.rol.peso, tot = Object.values(peso).reduce((a, x) => a + x, 0); let tipo = 'nada';
    const sorteiaTipo = () => { let sorte = sorteia(tot), t = 'nada'; for (const [k, x] of Object.entries(peso)) { if (sorte < x) { t = k; break; } sorte -= x; } return t; };
    const paE = await store.get('p:' + eu), fichaE = paE && paE.dados ? paE.dados : null, testes = []; // [1.2.127] Percepção: quem nota mais tem uma segunda chance
    tipo = sorteiaTipo();
    if (fichaE) { const tp = rolar(fichaE, 'per', 12, () => real(0, 1)); testes.push(tp); if (tp.ok && tipo === 'nada') tipo = sorteiaTipo(); }
    const pk = (arr) => arr[sorteia(arr.length)]; let txt, item = null, ganho = null;
    if (tipo === 'item') { const pp = fat.car && fat.car.pay, ff = pp && (eco.funcoes || []).find(x => x.id === pp.fid), pool = (tab.rol.achados || []).filter(x => !x.sup || (ff && ff.sup)); const a = pk(pool.length ? pool : tab.rol.achados); item = { n: a.n, p: a.p, v: a.v }; txt = 'Você encontra: ' + a.n + '.'; }
    else if (tipo === 'moeda') { const dv = dvDe(pais); if (moeda && dv > 0) { ganho = r2(dv * real(tab.rol.moeda.min, tab.rol.moeda.max)); lanca(fat.car, eu, moeda.cod, ganho, 'Achado ao explorar', w); txt = 'Você encontra algumas moedas esquecidas: +' + ganho + ' ' + moeda.cod + '.'; } else { tipo = 'nada'; txt = pk(tab.rol.nada); } }
    else txt = pk(tab.rol[tipo] || tab.rol.nada);
    if (tipo === 'pista' && fichaE) { const ti = rolar(fichaE, 'inv', 12, () => real(0, 1)); testes.push(ti); if (ti.ok) { fat.marca = fat.marca || {}; fat.marca.Pistas = Math.min(99, (+fat.marca.Pistas || 0) + 1); txt += ' Você junta isso às suas Pistas (' + fat.marca.Pistas + ').'; } } // [1.2.127]
    const d = (fat.acoes && fat.acoes.diario) || []; fat.acoes.diario = [{ w, tipo, txt, onde: fat.loc }, ...d].slice(0, 20);
    return termina(txt + (testes.length ? ' [' + testes.map(testeTxt).join(' · ') + ']' : ''), { tipo, txt, item, ganho, testes });
  }
  if (b.tipo === 'entregar') {
    const pr = preciso(); if (pr) return erro(pr);
    const mis = await getItem(store, camp, 'miss'); const arr = Array.isArray(mis) ? mis : (mis && Array.isArray(mis.v) ? mis.v : null);
    const m = arr && arr.find(x => x.id === b.mid); if (!m) return erro('Missão não encontrada.');
    if (m.estado !== 'aceita' || m.por !== eu) return erro('Você não está com esta missão em andamento.');
    if (!gastaAcao()) return erro(semAcao());
    const et = Math.max(1, Math.round(m.etapas || 1)); m.prog = Math.min(et, (m.prog || 0) + 1); let fim = false;
    if (m.prog >= et) {
      if (m.auto && m.cod && COD_PAIS[m.cod] && m.val > 0) {
        m.estado = 'concluida'; m.fim = w; lanca(fat.car, eu, m.cod, r2(m.val), 'Missão concluída: ' + m.tit, w);
        repMuda(fat, rc, m.pais || CID_PAIS[fat.loc] || 'New Regalo', rc.ganho === undefined ? 2 : rc.ganho); fim = true;
      } else m.estado = 'entregue';
    }
    await gravaItem(store, camp, 'miss', Array.isArray(mis) ? arr : { ...mis, v: arr });
    return termina(fim ? 'Última etapa entregue: missão concluída e paga.' : m.estado === 'entregue' ? 'Última etapa entregue. Falta o Mestre conferir e pagar.' : 'Etapa ' + m.prog + ' de ' + et + ' entregue.', { prog: m.prog, etapas: et, estado: m.estado });
  }
  return R(400, { erro: 'Ação desconhecida: ' + b.tipo });
}
