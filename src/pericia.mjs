/* Dreamers 1.2.127 · testes de perícia no servidor (mesma regra da rolagem do jogo, pRoll/pEval):
 * valor do atributo (0 a 10) → modificador −3 a +3; classe da perícia: normal 1d20, talentosa 2d20 (o maior), fraca 2d20 (o menor), Negação 3d20 (o menor).
 * total = dado + modificador; passa se total ≥ CD. Atributos e classes vêm da ficha (p:<id>.dados.fi e .per.c). */
export const PERK = [['co', 'Durabilidade', [['res', 'Resistência'], ['tol', 'Tolerância']]], ['fo', 'Força', [['cac', 'Corpo-a-corpo'], ['atl', 'Atletismo']]], ['ag', 'Agilidade', [['aco', 'Acrobacia'], ['fur', 'Furtividade'], ['pon', 'Pontaria'], ['ref', 'Reflexos']]], ['st', 'Estilo', [['eng', 'Enganação'], ['dip', 'Diplomacia'], ['int', 'Intimidação']]], ['in', 'Inteligência', [['con', 'Conhecimento'], ['tat', 'Táticas'], ['inv', 'Investigação']]], ['sa', 'Sapiência', [['sex', 'Sexto-sentido'], ['per', 'Percepção'], ['von', 'Vontade']]]];
export const PSK = {}; PERK.forEach(([p, pn, L]) => L.forEach(([k, n]) => { PSK[k] = { k, n, p, pn }; }));
const PDN = { n: 1, t: 2, f: 2, x: 3 }, PCL = { n: 'normal', t: 'talentosa', f: 'fraca', x: 'Negação' };
export const pMod = v => { v = Math.max(0, Math.min(10, Math.floor(+v) || 0)); return v === 0 ? -3 : v <= 2 ? -2 : v <= 4 ? -1 : v <= 6 ? 0 : v <= 8 ? 1 : v === 9 ? 2 : 3; };
export const atrDe = (dados, a) => { const f = (dados && dados.fi) || {}; return Math.max(0, Math.min(10, Math.floor(+f[a]) || 0)); };
export const clsDe = (dados, k) => { const c = dados && dados.per && dados.per.c && dados.per.c[k]; return PDN[c] ? c : 'n'; };
/* rnd() devolve 0 ≤ x < 1 */
export function rolar(dados, k, cd, rnd) {
  const s = PSK[k]; if (!s) return null; const val = atrDe(dados, s.p), mod = pMod(val), cls = clsDe(dados, k), n = PDN[cls];
  const d = Array.from({ length: n }, () => 1 + Math.floor(rnd() * 20)), v = cls === 't' ? Math.max(...d) : (cls === 'f' || cls === 'x') ? Math.min(...d) : d[0];
  const c = Math.max(1, Math.min(40, Math.round(+cd) || 10)), total = v + mod;
  return { k, nome: s.n, atr: s.pn, val, mod, cls, d, v, total, cd: c, ok: total >= c, margem: total - c };
}
const sg = m => m >= 0 ? '+' + m : '−' + (-m);
export const testeTxt = r => r ? r.nome + ' (' + r.atr + ' ' + sg(r.mod) + (r.cls !== 'n' ? ', ' + PCL[r.cls] : '') + '): ' + (r.d.length > 1 ? '[' + r.d.join(', ') + '] → ' : '') + r.v + ' ' + sg(r.mod) + ' = ' + r.total + ' contra ' + r.cd + ' · ' + (r.ok ? 'sucesso' : 'falha') : '';
/* bicos: perícia de cada um (o Mestre pode trocar pondo "per" no bico) */
export const PER_BICO = { carga: 'atl', entrega: 'aco', limpeza: 'res', bracal: 'atl', cozinha: 'tol', colheita: 'res', pesca: 'per', guarda: 'sex', copia: 'con', musica: 'dip', mensageiro: 'aco', construcao: 'atl', aula: 'con', consulta: 'con', contab: 'tat', traducao: 'con', projeto: 'tat', parecer: 'inv', farmacia: 'con' };
/* quanto o bico paga: o teste anda numa faixa mais larga que a do bico (60% do mínimo até 120% do máximo).
 * total 3 ou menos = piso, 18 ou mais = teto; quem tira a média (≈10) recebe perto do meio da faixa, como antes. */
export const fracBico = total => Math.max(0, Math.min(1, (total - 3) / 15));
export const pagaBico = (bc, total) => { const lo = bc.min * 0.6, hi = bc.max * 1.2; return lo + (hi - lo) * fracBico(total); };
