/* Dreamers – Campanha Textual, Fase C (1.2.86): O MUNDO ANDA NO SERVIDOR.
 * Antes, só o aparelho do Mestre fazia a folha (salário e despesas), os prazos de missão e as chegadas de viagem.
 * Agora o servidor faz isso sozinho, de forma "preguiçosa": a cada requisição à campanha (no máximo 1 vez por 30 s), ele confere o relógio do mundo
 * e aplica o que venceu. É idempotente: cada pagamento guarda o último mês pago (ult) na própria fatia do personagem, então repetir não paga duas vezes.
 */
import { _fat, repMuda, desTick, bolTick, HLP, lpjTick, crmCfg, fronteira, abdVencido, soltaAbd } from './acoes.mjs';
const CPAIS = id => HLP.CID_PAIS[id];
const H = 3600e3, D = 24 * H, r2 = v => Math.round(v * 100) / 100;
const leap = y => (y - 1) % 4 === 0;
const MESD = y => [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function cal(d) { let n = Math.max(0, d - 1), ano = 14; for (;;) { const L = leap(ano) ? 366 : 365; if (n < L) break; n -= L; ano++; } const md = MESD(ano); let mes = 0, r = n; while (r >= md[mes]) { r -= md[mes]; mes++; } return { dia: r + 1, mes, ano }; }
export const diaDe = w => Math.floor(w / D) + 1;
export const SEM = 7, semIdx = w => Math.floor((diaDe(w) - 1) / SEM), wkv = v => r2(v * SEM / 30); // 1.2.87: folha semanal (valor do catálogo = por mês de 30 dias)
const VIDA_N = { alu: 'Aluguel', ali: 'Alimentação', tra: 'Transporte público' };
const ULTIMO = new Map(); // camp -> última vez (ms reais) que o mundo andou, para não andar a cada requisição
export const _ultimo = ULTIMO;
const lanca = (car, id, cod, v, t, w) => { car.c = car.c || {}; car.c[cod] = r2((car.c[cod] || 0) + v); car.ext = [{ w, id, cod, v: r2(v), t, srv: 1 }, ...(car.ext || [])].slice(0, 300); };
const bal = (car, cod) => (car.c || {})[cod] || 0;

/* aplica folha de UM personagem (modifica fat). Retorna true se mudou. */
export function folhaDe(id, fat, eco, hosp, w) {
  const idx = semIdx(w); let chg = false; const car = fat.car;
  const p = car.pay;
  if (p) {
    if (p.uw === undefined) { p.uw = idx; chg = true; }
    else {
      if (idx < p.uw) { p.uw = idx; chg = true; }
      const f = (eco.funcoes || []).find(x => x.id === p.fid);
      if (!f || !(eco.moedas || {})[f.pais]) { if (p.uw !== idx) { p.uw = idx; chg = true; } }
      else { const n = Math.min(idx - p.uw, 12); for (let i = 0; i < n; i++) lanca(car, id, eco.moedas[f.pais].cod, wkv(f.sal), 'Salário: ' + f.nome + ' (semana)', w); if (idx > p.uw) { p.uw = idx; chg = true; } }
    }
  }
  const v = car.vida;
  if (v) {
    if (v.uw === undefined) { v.uw = idx; chg = true; }
    else {
      if (idx < v.uw) { v.uw = idx; chg = true; }
      const n = Math.min(idx - v.uw, 12), m = (eco.moedas || {})[v.pais], cu = (eco.custo || {})[v.pais];
      if (n > 0) {
        if (!m || !cu) v.uw = idx;
        else {
          const hosped = ((hosp && hosp.stay) || []).some(s => s.pid === id && s.ini <= w && s.fim > w);
          for (let i = 0; i < n; i++) ['alu', 'ali', 'tra'].forEach(k => {
            if (!v[k]) return; if (k === 'alu' && hosped) return; const val = wkv(cu[k]); if (!(val > 0)) return;
            if (bal(car, m.cod) >= val) lanca(car, id, m.cod, -val, VIDA_N[k] + ' (semana)', w);
            else { car.dev = car.dev || {}; car.dev[m.cod] = r2((car.dev[m.cod] || 0) + val); car.ext = [{ w, id, cod: m.cod, v: 0, t: 'Em atraso: ' + VIDA_N[k] + ' (' + val + ' ' + m.cod + ')', srv: 1 }, ...(car.ext || [])].slice(0, 300); }
          });
          v.uw = idx;
        }
        chg = true;
      }
    }
  }
  return chg;
}
/* chegadas de viagem de UM personagem */
export function chegadasDe(fat, w) { let chg = false; (fat.viag || []).forEach(tv => { if (tv && tv.pid && !tv.loc && w >= tv.start + tv.days * D) { fat.loc = tv.toId || null; tv.loc = 1; chg = true; } }); return chg; }

export async function tickMundo(store, camp, agora = Date.now(), forcar = false) {
  if (!forcar && agora - (ULTIMO.get(camp) || 0) < 30000) return 0;
  ULTIMO.set(camp, agora);
  const P = 'ct:' + camp + ':', tm = await store.get(P + 'i:time'), ec = await store.get(P + 'i:eco'); if (!tm || !ec) return 0;
  const T = tm.v, eco = ec.v; if (!T || !Number.isFinite(T.base) || !Number.isFinite(T.lastSync)) return 0;
  const w = T.base + (agora - T.lastSync) * (T.rate === undefined ? 1 : T.rate);
  const hh = await store.get(P + 'i:hosp'), hosp = hh ? hh.v : { stay: [] };
  let mud = 0;
  const sv = (await store.get(P + 'slv')) || {};
  for (const [k, cur] of await store.list(P + 's:')) {
    const id = k.slice((P + 's:').length), fat = { ..._fat(), ...JSON.parse(JSON.stringify(cur.v || {})) }; fat.car = fat.car || _fat().car; if (fat.morto) continue;
    const a = folhaDe(id, fat, eco, hosp, w), b = chegadasDe(fat, w);
    let c = false; if (fat.ctb && fat.ctb.pais && CPAIS(fat.loc) && CPAIS(fat.loc) !== fat.ctb.pais && fat.ctb.fr !== CPAIS(fat.loc)) { // [1.2.138] contrabando: a fronteira testa na chegada
      try { const fi = ((await store.get('p:' + id)) || {}).dados || {}; fronteira(HLP, fat, id, w, crmCfg((await store.get(P + 'i:crm') || {}).v), fi, eco, eco.rcfg || { ini: 50 }, () => HLP.real(0, 1)); c = true; } catch (e) { /* nunca derruba o mundo */ } }
    if (abdVencido(fat, w)) { try { const cf = crmCfg((await store.get(P + 'i:crm') || {}).v), out = await soltaAbd(store, camp, HLP, fat, id, w, cf, eco.rcfg || { ini: 50 }, eco, 'render'); fat.crm = [{ w, crime: 'abd', ok: false, txt: 'Sem escolha a tempo, a punição foi aplicada: ' + out + '.' }, ...(fat.crm || [])].slice(0, 20); c = true; } catch (e) { /* nunca derruba o mundo */ } } // [1.2.138] detido que não escolheu
    if (a || b || c) { const n = { r: cur.r + 1, t: Date.now(), v: fat }; await store.put(k, n); sv[id] = n.r; mud++; }
  }
  if (mud) await store.put(P + 'slv', sv);
  try { await desTick(store, camp, w); } catch (e) { /* desafios nunca derrubam o mundo */ }
  try { await bolTick(store, camp, w); } catch (e) { /* a bolsa nunca derruba o mundo */ }
  try { mud += await lpjTick(store, camp, w, HLP); } catch (e) { /* as lojas dos personagens nunca derrubam o mundo */ }
  // prazos de missão
  const mm = await store.get(P + 'i:miss');
  if (mm) {
    const arr = Array.isArray(mm.v) ? mm.v : (mm.v && Array.isArray(mm.v.v) ? mm.v.v : null); let mchg = false; const rc = eco.rcfg || { ini: 50, perda: 5 };
    if (arr) for (const m of arr) {
      if (!m.prazo || w <= m.prazo) continue;
      if (m.estado === 'aceita') {
        const k = m.por ? P + 's:' + m.por : null, cur = k ? await store.get(k) : null;
        if (m.por && !cur) continue; // sem a fatia do personagem ainda: espera, para não perder a penalidade
        m.estado = 'vencida'; mchg = true;
        if (m.por) { if (cur) { const fat = JSON.parse(JSON.stringify(cur.v || {})); const pen = m.pen == null ? rc.perda : m.pen; repMuda(fat, rc, m.pais || 'New Regalo', -pen); const n = { r: cur.r + 1, t: Date.now(), v: fat }; await store.put(k, n); const s2 = (await store.get(P + 'slv')) || {}; s2[m.por] = n.r; await store.put(P + 'slv', s2); mud++; } }
      } else if (m.estado === 'aberta') { m.estado = 'expirada'; mchg = true; }
    }
    if (mchg) { const meta = (await store.get(P + 'meta')) || { rev: 0, t: 0, tam: 0 }, rev = meta.rev + 1; await store.put(P + 'i:miss', { r: rev, v: mm.v }); await store.put(P + 'meta', { ...meta, rev, t: Date.now() }); mud++; }
  }
  return mud;
}
