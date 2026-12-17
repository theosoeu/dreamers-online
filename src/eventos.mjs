/* Dreamers 1.2.125 · eventos do Explorar (estilo Fallen London): o Mestre escreve uma vez as condições, o texto e o que acontece;
 * o servidor sorteia quando o jogador explora. Item 'evt' da campanha (privado do Mestre): { cfg:{chance}, lista:[evento] }.
 * evento = { id, nome, txt, ativo, peso, sempre, cond:{cid[],pais[],repMin,repMax,turno[],quem[],marca[{k,min,max}],unico,espera},
 *            ef:{din,rep,item:{n,p,v,q},marca[{k,d}]}, op:[{txt,chance,ok:{txt,ef},falha:{txt,ef}}] }
 * Marcas (as "qualidades" do Fallen London) ficam na fatia do personagem: fat.marca = { nome: número }. Histórico: fat.evh = { id: {n,w} }. */
const H = 3600e3, D = 24 * H;
export const EV_CHANCE = 35, EV_MAX = 200;
export const TURNOS = { madrugada: [0, 6], manha: [6, 12], tarde: [12, 18], noite: [18, 24] };
export const turnoDe = w => { const h = Math.floor((((w % D) + D) % D) / H); return Object.keys(TURNOS).find(k => h >= TURNOS[k][0] && h < TURNOS[k][1]); };
const num = x => (x === null || x === undefined || x === '' || !Number.isFinite(+x)) ? null : +x;
const lista = x => Array.isArray(x) ? x.filter(v => typeof v === 'string' && v) : [];
export function evLista(evt) { const L = evt && Array.isArray(evt.lista) ? evt.lista : Array.isArray(evt) ? evt : []; return L.filter(e => e && typeof e === 'object' && e.id).slice(0, EV_MAX); }
export function evChance(evt) { const c = num(evt && evt.cfg && evt.cfg.chance); return c === null ? EV_CHANCE : Math.max(0, Math.min(100, c)); }
/* contexto: { eu, fat, w, pais, rep (reputação no país atual, já com bônus) } */
export function evPode(e, x) {
  if (!e || e.ativo === false) return false;
  const c = e.cond || {};
  const cid = lista(c.cid); if (cid.length && !cid.includes(x.fat.loc)) return false;
  const pa = lista(c.pais); if (pa.length && !pa.includes(x.pais)) return false;
  const rmin = num(c.repMin), rmax = num(c.repMax); if (rmin !== null && x.rep < rmin) return false; if (rmax !== null && x.rep > rmax) return false;
  const tu = lista(c.turno); if (tu.length && !tu.includes(turnoDe(x.w))) return false;
  const qu = lista(c.quem); if (qu.length && !qu.includes(x.eu)) return false;
  const mc = x.fat.marca || {};
  for (const m of (Array.isArray(c.marca) ? c.marca : [])) { if (!m || !m.k) continue; const v = +mc[m.k] || 0, a = num(m.min), b = num(m.max); if (a !== null && v < a) return false; if (b !== null && v > b) return false; }
  const h = (x.fat.evh || {})[e.id];
  if (h && c.unico) return false;
  const es = num(c.espera); if (h && es && x.w - (h.w || 0) < es * D) return false;
  return true;
}
/* sorteio: primeiro os "sempre" elegíveis (o de maior peso); senão a chance geral e depois o peso */
export function evSorteia(evt, x, rnd) {
  const L = evLista(evt).filter(e => evPode(e, x)); if (!L.length) return null;
  const sem = L.filter(e => e.sempre); if (sem.length) return sem.sort((a, b) => (+b.peso || 1) - (+a.peso || 1))[0];
  if (rnd() * 100 >= evChance(evt)) return null;
  const tot = L.reduce((s, e) => s + Math.max(0.1, +e.peso || 1), 0); let r = rnd() * tot;
  for (const e of L) { r -= Math.max(0.1, +e.peso || 1); if (r < 0) return e; } return L[L.length - 1];
}
/* aplica os efeitos na fatia; devolve { linhas, item } (o item entra pelo aparelho do jogador, como no Explorar) */
export function evAplica(ef, x, f) {
  const out = { linhas: [], item: null }; if (!ef || typeof ef !== 'object') return out;
  const din = num(ef.din);
  if (din && x.moeda) { let v = Math.round(din * 100) / 100; if (v < 0) v = -Math.min(-v, f.saldo(x.fat.car, x.moeda.cod)); if (v) { f.lanca(x.fat.car, x.eu, x.moeda.cod, v, 'Evento: ' + String(x.nome || '').slice(0, 50), x.w); out.linhas.push((v > 0 ? '+' : '−') + Math.abs(v) + ' ' + x.moeda.cod); } }
  const rp = num(ef.rep); if (rp && x.pais) { f.repMuda(x.fat, x.rc, x.pais, rp); out.linhas.push('reputação em ' + x.pais + ' ' + (rp > 0 ? '+' : '') + rp); }
  const it = ef.item; if (it && it.n) { const q = Math.max(1, Math.min(99, Math.round(+it.q || 1))); out.item = { n: String(it.n).slice(0, 60), p: Math.max(0, +it.p || 0), v: Math.max(0, +it.v || 0), q }; out.linhas.push('+' + q + '× ' + out.item.n); }
  for (const m of (Array.isArray(ef.marca) ? ef.marca : [])) { if (!m || !m.k) continue; const d = num(m.d); if (!d) continue; const k = String(m.k).slice(0, 40); x.fat.marca = x.fat.marca || {}; const v = (+x.fat.marca[k] || 0) + d; if (v <= 0) delete x.fat.marca[k]; else x.fat.marca[k] = v; }
  return out;
}
export const evTexto = (t, o) => String(t || '').slice(0, 2000) + (o.linhas.length ? ' (' + o.linhas.join(', ') + ')' : '');
