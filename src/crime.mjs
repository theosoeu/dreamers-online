/* Dreamers 1.2.138 · CRIMES (decisões do usuário em 15/12/2026: "todos" os crimes; a punição "depende do crime").
 *
 * Quatro crimes, cada um com uma perícia, um CD e uma punição própria (tudo editável pelo Mestre no item público 'crm'):
 *   furto       Furtividade contra o CD do país. Leva 1 unidade de um item de loja (do Mestre ou de outro personagem).
 *               Pego: devolve o item, multa de N × o preço (vai para o dono, se a loja é de personagem), perde reputação, procurado +1.
 *   golpe       Enganação contra o CD do país. Ganha alguns dias de custo de vida na moeda local.
 *               Pego: multa em dias de custo de vida, reputação, dias de cadeia, procurado +1.
 *   roubo       Contra outro personagem na mesma cidade. "bolso" = Furtividade contra a Percepção da vítima (anônimo se der certo);
 *               "assalto" = Intimidação contra a Vontade da vítima (rende mais; a vítima sempre sabe quem foi).
 *               Pego: indenização para a vítima, reputação, cadeia, procurado +2.
 *   contrabando Carregar (paga a carga no país de origem) e vender em outro país (lucro maior). O risco é na FRONTEIRA:
 *               ao chegar a uma cidade de outro país, o jogo testa Enganação contra o CD do país. Pego: carga confiscada, multa, reputação, cadeia, procurado +2.
 * PEGO (1.2.138, pedido de 15/12: "opção de fiança para quem falhar um crime ou lutar contra os guardas (figurantes), jogue um dado para definir quantos,
 * o número aumenta com procurado. Ganhando contra os guardas, aumenta o nível de procurado, mas não vão presos. Também pode ter um teste para suborno"):
 * a punição não sai na hora. O personagem fica DETIDO (fat.abd) e escolhe: render-se (punição normal), fiança (paga a multa e a fiança na hora e não
 * vai para a cadeia), suborno (Diplomacia contra o CD do suborno; dando certo paga só a propina e sai livre; dando errado, punição + extra) ou lutar
 * contra os guardas: quantos = 1 dado (guardas.lados) + procurado × guardas.porProc. A luta é conduzida pelo Mestre com Figurantes (ou resolvida
 * nos dados: Corpo-a-corpo contra luta.cd + luta.porGuarda × guardas). Venceu: não vai preso nem paga multa, mas perde a reputação e o procurado
 * sobe mais (luta.procVence). Perdeu: punição + luta.prisPerde dias de cadeia. Sem escolha em 1 dia do mundo, vale "render-se".
 * Comum: gasta 1 Ação; o CD sobe com a segurança do país (seg) e com o nível de "procurado" no país (cada nível soma proc.cd).
 * Multa que não cabe no saldo vira dívida (car.dev), como o aluguel atrasado. Cadeia: fat.cad = { ate, cid, pais, motivo }; preso não age nem viaja;
 * pode pagar fiança (dias restantes × fianca × custo de vida diário). Procurado: fat.proc = { país: { n, w } }, cai 1 nível a cada proc.dias dias.
 * Registro: fat.crm (últimos 20) e o diário do Hoje.
 */
export const CRM_PAD = {
  seg: { 'Salus': 1, 'New Regalo': 0, 'Iwanaga': 3, 'Quedas Brasis': -1 },
  proc: { cd: 2, dias: 7, max: 5 },
  fianca: 2,
  guardas: { lados: 4, porProc: 1, max: 12 },
  suborno: { sk: 'dip', cd: 13, custo: 3, rep: 5, pris: 1 },
  luta: { procVence: 2, prisPerde: 2, sk: 'cac', cd: 8, porGuarda: 2 },
  crimes: {
    furto: { sk: 'fur', cd: 12, rep: 5, multa: 3, pris: 0, proc: 1 },
    golpe: { sk: 'eng', cd: 13, rep: 8, multa: 5, pris: 2, proc: 1, g0: 1, g1: 3 },
    roubo: { sk: 'fur', cd: 0, rep: 10, multa: 5, pris: 3, proc: 2, p0: 5, p1: 15, a0: 10, a1: 25 },
    contra: { sk: 'eng', cd: 12, rep: 10, multa: 4, pris: 2, proc: 2, custo: 2, venda: 6 },
  },
  loja: { barraca: { dias: 7, taxa: 2, cap: 6 }, imovel: { cap: 24 }, cli: { cd: 12, barraca: 1, imovel: 2 }, max: 3 },
};
const num = (v, d, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
export function crmCfg(x) {
  const o = x && typeof x === 'object' ? x : {}, P = CRM_PAD, c = {};
  c.seg = {}; Object.keys(P.seg).forEach(p => { c.seg[p] = num((o.seg || {})[p], P.seg[p], -10, 20); });
  c.proc = { cd: num((o.proc || {}).cd, P.proc.cd, 0, 10), dias: num((o.proc || {}).dias, P.proc.dias, 1, 60), max: num((o.proc || {}).max, P.proc.max, 1, 10) };
  c.fianca = num(o.fianca, P.fianca, 0, 50);
  const sub = (k, a) => { const d = P[k], x = o[k] || {}, r = {}; Object.keys(d).forEach(f => { r[f] = f === 'sk' ? (typeof x.sk === 'string' && /^[a-z]{3}$/.test(x.sk) ? x.sk : d.sk) : num(x[f], d[f], 0, a); }); return r; };
  c.guardas = sub('guardas', 30); c.suborno = sub('suborno', 100); c.luta = sub('luta', 100);
  c.crimes = {}; Object.entries(P.crimes).forEach(([k, d]) => { const s = (o.crimes || {})[k] || {}; c.crimes[k] = {}; Object.entries(d).forEach(([f, v]) => { c.crimes[k][f] = f === 'sk' ? (typeof s.sk === 'string' && /^[a-z]{3}$/.test(s.sk) ? s.sk : v) : num(s[f], v, 0, 100); }); });
  const L = o.loja || {}; c.loja = { barraca: { dias: num((L.barraca || {}).dias, P.loja.barraca.dias, 1, 60), taxa: num((L.barraca || {}).taxa, P.loja.barraca.taxa, 0, 100), cap: num((L.barraca || {}).cap, P.loja.barraca.cap, 1, 50) },
    imovel: { cap: num((L.imovel || {}).cap, P.loja.imovel.cap, 1, 100) }, cli: { cd: num((L.cli || {}).cd, P.loja.cli.cd, 1, 30), barraca: num((L.cli || {}).barraca, P.loja.cli.barraca, 0, 10), imovel: num((L.cli || {}).imovel, P.loja.cli.imovel, 0, 10) }, max: num(L.max, P.loja.max, 1, 10) };
  return c;
}
const D = 24 * 3600e3, r2 = v => Math.round(v * 100) / 100;
/* nível de procurado num país, já com a queda do tempo */
export function procDe(fat, pais, w, cfg) { const x = fat.proc && fat.proc[pais]; if (!x || !(x.n > 0)) return 0; const cai = Number.isFinite(x.w) && Number.isFinite(w) ? Math.floor(Math.max(0, w - x.w) / (cfg.proc.dias * D)) : 0; return Math.max(0, x.n - cai); }
function procSoma(fat, pais, w, cfg, d) { const n = Math.min(cfg.proc.max, procDe(fat, pais, w, cfg) + d); fat.proc = fat.proc || {}; fat.proc[pais] = { n, w }; return n; }
export const cadDe = (fat, w) => fat && fat.cad && Number.isFinite(fat.cad.ate) && (w === null || w === undefined || fat.cad.ate > w) ? fat.cad : null;
const NOME = { furto: 'Furto', golpe: 'Golpe', roubo: 'Roubo', contra: 'Contrabando' };
function registra(fat, w, e) { fat.crm = [{ w, ...e }, ...(fat.crm || [])].slice(0, 20); const d0 = (fat.acoes && fat.acoes.diario) || []; fat.acoes = fat.acoes || {}; fat.acoes.diario = [{ w, tipo: 'crime', txt: NOME[e.crime] + ': ' + e.txt, onde: e.cid }, ...d0].slice(0, 20); }
/* pego: detido até escolher (fat.abd). guardas = 1 dado + procurado × porProc */
function detem(fat, w, cfg, k, pais, cid, cod, multa, motivo, para, rnd) {
  const g = cfg.guardas, n = Math.max(1, Math.min(g.max, 1 + Math.floor(rnd() * g.lados) + Math.round(procDe(fat, pais, w, cfg) * g.porProc)));
  fat.abd = { crime: k, pais, cid, cod, multa: r2(multa), motivo, para: para || null, w, ate: w + D, guardas: n, estado: 'escolha' };
  return 'Detido: escolha em Cidade › Crimes entre render-se, pagar fiança, tentar suborno ou lutar contra ' + n + ' guarda' + (n > 1 ? 's' : '') + '.';
}
const fiancaDe = (H, cfg, eco, abd, dias) => r2(Math.max(0, dias) * cfg.fianca * H.dvDe(eco, abd.pais));
/* aplica a punição do detido. modo: render | fianca (paga e não vai preso) | sub (suborno falhou: extra) | perdeu (luta perdida: extra) | venceu (luta vencida) */
export async function soltaAbd(store, camp, H, fat, eu, w, cfg, rc, eco, modo) {
  const a = fat.abd; if (!a) return ''; const c = cfg.crimes[a.crime], out = []; let pago = 0;
  if (modo === 'venceu') { if (c.rep > 0) { H.repMuda(fat, rc, a.pais, -c.rep); out.push('−' + c.rep + ' de reputação em ' + a.pais); } const n = procSoma(fat, a.pais, w, cfg, c.proc + cfg.luta.procVence); out.push('procurado nível ' + n + ' em ' + a.pais); delete fat.abd; return out.join(', '); }
  if (modo === 'fianca') { const f = fiancaDe(H, cfg, eco, a, c.pris); if (f > 0) { H.lanca(fat.car, eu, a.cod, -f, 'Fiança: ' + a.motivo, w); out.push('fiança de ' + f + ' ' + a.cod); } }
  const pris = modo === 'fianca' ? 0 : c.pris + (modo === 'sub' ? cfg.suborno.pris : 0) + (modo === 'perdeu' ? cfg.luta.prisPerde : 0), rep = c.rep + (modo === 'sub' ? cfg.suborno.rep : 0);
  const multa = a.multa;
  const cod = a.cod, motivo = a.motivo;
  if (multa > 0) { const tem = Math.max(0, H.saldo(fat.car, cod)), pg = r2(Math.min(tem, multa)), dv = r2(multa - pg);
    if (pg > 0) H.lanca(fat.car, eu, cod, -pg, 'Multa: ' + motivo, w);
    if (dv > 0) { fat.car.dev = fat.car.dev || {}; fat.car.dev[cod] = r2((fat.car.dev[cod] || 0) + dv); fat.car.ext = [{ w, id: eu, cod, v: 0, t: 'Multa em dívida: ' + dv + ' ' + cod + ' (' + motivo + ')', srv: 1 }, ...(fat.car.ext || [])].slice(0, 300); }
    out.push('multa de ' + multa + ' ' + cod + (dv > 0 ? ' (' + dv + ' ' + cod + ' viraram dívida)' : '')); pago = pg; }
  if (rep > 0) { H.repMuda(fat, rc, a.pais, -rep); out.push('−' + rep + ' de reputação em ' + a.pais); }
  if (pris > 0) { fat.cad = { ate: w + pris * D, cid: a.cid, pais: a.pais, motivo: a.motivo, w }; out.push(pris + ' dia' + (pris > 1 ? 's' : '') + ' de cadeia'); }
  if (c.proc > 0) { const n = procSoma(fat, a.pais, w, cfg, c.proc); out.push('procurado nível ' + n + ' em ' + a.pais); }
  if (pago > 0 && a.para) { const c2 = await store.get('ct:' + camp + ':s:' + a.para); if (c2) { const f2 = JSON.parse(JSON.stringify(c2.v || {})); f2.car = f2.car || { c: {}, ext: [] }; f2.car.c = f2.car.c || {}; H.lanca(f2.car, a.para, a.cod, pago, 'Indenização: ' + a.motivo, w); await H.gravaFatia(store, camp, a.para, c2, f2); } }
  delete fat.abd; return out.join(', ');
}
export const abdVencido = (fat, w) => !!(fat && fat.abd && fat.abd.estado === 'escolha' && Number.isFinite(w) && w > fat.abd.ate);

/* fronteira do contrabando: chamada na chegada (mundo) ou na venda, se ainda não testou neste país. Devolve texto ou ''. */
export function fronteira(H, fat, eu, w, cfg, ficha, eco, rc, rnd) {
  const ct = fat.ctb, pais = H.CID_PAIS[fat.loc]; if (!ct || !pais || pais === ct.pais || ct.fr === pais) return '';
  const c = cfg.crimes.contra, cd = c.cd + (cfg.seg[pais] || 0) + procDe(fat, pais, w, cfg) * cfg.proc.cd, t = H.rolar(ficha || {}, c.sk, cd, rnd);
  if (t.ok) { ct.fr = pais; const txt = 'A carga passou pela fronteira de ' + pais + ' sem ser vista. [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: 'contra', ok: true, txt, pais, cid: fat.loc }); return txt; }
  const cod = H.codCid(fat.loc, eco), dv = H.dvDe(eco, pais), multa = r2(c.multa * dv); delete fat.ctb;
  const p = detem(fat, w, cfg, 'contra', pais, fat.loc, cod, multa, 'contrabando na fronteira de ' + pais, null, rnd);
  const txt = 'A fiscalização de ' + pais + ' achou o contrabando e confiscou a carga. ' + p + ' [' + H.testeTxt(t) + ']';
  registra(fat, w, { crime: 'contra', ok: false, txt, pais, cid: fat.loc }); return txt;
}

/* ações: crime (furto/golpe/roubo), contra_carregar, contra_vender, crime_fianca (jogador); cad_soltar, proc_zerar (Mestre) */
export async function tratarCrime(store, camp, b, eu, mestre, ctx, H) {
  const erro = t => H.R(200, { ok: false, erro: t }), w = ctx.w, eco = ctx.eco, rc = ctx.rc;
  const cfg = crmCfg(await H.getItem(store, camp, 'crm'));
  const idOk = id => (typeof id === 'string' && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null;
  const carrega = async id => { const c = await store.get('ct:' + camp + ':s:' + id); if (!c) return null; const fat = { ...H.FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) }; fat.car = fat.car || H.FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || []; return { c, fat }; };
  if (b.tipo === 'abd_luta') { // o Mestre registra a luta contra os guardas (ou manda resolver nos dados)
    if (!mestre) return erro('Só o Mestre.'); const pj = idOk(b.pj); if (!pj) return erro('Personagem inválido.'); const X = await carrega(pj); if (!X || !X.fat.abd || X.fat.abd.estado !== 'luta') return erro('Esse personagem não está esperando luta com os guardas.');
    const a = X.fat.abd; let res = b.res, teste = null;
    if (res === 'dados') { const fi = ((await store.get('p:' + pj)) || {}).dados || {}; teste = H.rolar(fi, cfg.luta.sk, cfg.luta.cd + cfg.luta.porGuarda * a.guardas, () => H.real(0, 1)); res = teste.ok ? 'venceu' : 'perdeu'; }
    if (res !== 'venceu' && res !== 'perdeu') return erro('Resultado inválido.');
    const n = a.guardas, out = await soltaAbd(store, camp, H, X.fat, pj, w, cfg, rc, eco, res);
    const txt = (res === 'venceu' ? 'Venceu ' + n + ' guarda' + (n > 1 ? 's' : '') + ' e escapou: ' : 'Perdeu para ' + n + ' guarda' + (n > 1 ? 's' : '') + ': ') + out + '.' + (teste ? ' [' + H.testeTxt(teste) + ']' : '');
    registra(X.fat, w, { crime: a.crime, ok: res === 'venceu', txt, pais: a.pais, cid: a.cid }); await H.gravaFatia(store, camp, pj, X.c, X.fat); return H.R(200, { ok: true, msg: H.nomeDe(pj) + ': ' + txt, res });
  }
  if (b.tipo === 'cad_soltar' || b.tipo === 'proc_zerar') {
    if (!mestre) return erro('Só o Mestre.'); const pj = idOk(b.pj); if (!pj) return erro('Personagem inválido.'); const X = await carrega(pj); if (!X) return erro('Esse personagem ainda não tem fatia no servidor.');
    if (b.tipo === 'cad_soltar') { if (!X.fat.cad) return erro('Não está na cadeia.'); delete X.fat.cad; } else { if (b.pais) { if (X.fat.proc) delete X.fat.proc[b.pais]; } else delete X.fat.proc; }
    await H.gravaFatia(store, camp, pj, X.c, X.fat); return H.R(200, { ok: true, msg: b.tipo === 'cad_soltar' ? pj + ' saiu da cadeia.' : 'Procurado zerado.' });
  }
  if (!eu || mestre) return erro('Só o jogador dono do personagem (com a chave) faz isso.');
  if (!eco || !eco.moedas) return erro('O Mestre ainda não enviou a economia ao servidor.'); if (w === null) return erro('O relógio do mundo ainda não foi enviado ao servidor.');
  const X = await carrega(eu); if (!X) return erro('Este personagem ainda não tem fatia no servidor.'); const fat = X.fat; if (fat.morto) return erro('Este personagem morreu num duelo.');
  const pais = H.CID_PAIS[fat.loc], cid = fat.loc; if (!pais) return erro('Você precisa estar numa cidade.');
  const cod = H.codCid(cid, eco), dv = H.dvDe(eco, pais), real = H.real, rnd = () => real(0, 1);
  const sai = async (msg, extra) => { const n = await H.gravaFatia(store, camp, eu, X.c, fat); return H.R(200, { ok: true, msg, r: n.r, v: { car: fat.car, loc: fat.loc, rep: fat.rep, viag: fat.viag, acoes: fat.acoes, cad: fat.cad || null, proc: fat.proc || null, ctb: fat.ctb || null, crm: fat.crm || null, abd: fat.abd || null }, ...(extra || {}) }); };
  const ficha = ((await store.get('p:' + eu)) || {}).dados || {};
  if (abdVencido(fat, w)) { const out = await soltaAbd(store, camp, H, fat, eu, w, cfg, rc, eco, 'render'); registra(fat, w, { crime: 'abd', ok: false, txt: 'Sem escolha a tempo, a punição foi aplicada: ' + out + '.', pais, cid }); }
  if (b.tipo === 'abd_escolher') {
    const a = fat.abd; if (!a) { await H.gravaFatia(store, camp, eu, X.c, fat); return erro('Você não está detido.'); } if (a.estado !== 'escolha') return erro('Você já escolheu lutar: o Mestre conduz a luta contra os guardas.');
    const c = cfg.crimes[a.crime], dvA = H.dvDe(eco, a.pais), rnd2 = () => real(0, 1); let txt, ok2 = false;
    if (b.op === 'render') txt = 'Você se rendeu: ' + await soltaAbd(store, camp, H, fat, eu, w, cfg, rc, eco, 'render') + '.';
    else if (b.op === 'fianca') { const f = fiancaDe(H, cfg, eco, a, c.pris); if (H.saldo(fat.car, a.cod) < f) return erro('A fiança é de ' + f + ' ' + a.cod + ' (tem ' + H.saldo(fat.car, a.cod) + ').'); txt = 'Fiança paga: ' + await soltaAbd(store, camp, H, fat, eu, w, cfg, rc, eco, 'fianca') + '. Você não vai para a cadeia.'; ok2 = true; }
    else if (b.op === 'suborno') { const s2 = cfg.suborno, v = r2(s2.custo * dvA); if (H.saldo(fat.car, a.cod) < v) return erro('A propina é de ' + v + ' ' + a.cod + ' (tem ' + H.saldo(fat.car, a.cod) + ').');
      const t = H.rolar(ficha, s2.sk, s2.cd + (cfg.seg[a.pais] || 0) + procDe(fat, a.pais, w, cfg) * cfg.proc.cd, rnd2);
      if (t.ok) { H.lanca(fat.car, eu, a.cod, -v, 'Propina', w); delete fat.abd; txt = 'O suborno funcionou: ' + v + ' ' + a.cod + ' e ninguém viu nada. [' + H.testeTxt(t) + ']'; ok2 = true; }
      else txt = 'O guarda recusou a propina e anotou a tentativa: ' + await soltaAbd(store, camp, H, fat, eu, w, cfg, rc, eco, 'sub') + '. [' + H.testeTxt(t) + ']'; }
    else if (b.op === 'lutar') { a.estado = 'luta'; txt = 'Você resiste à prisão: ' + a.guardas + ' guarda' + (a.guardas > 1 ? 's' : '') + ' cercam você. O Mestre conduz a luta.'; ok2 = true; }
    else return erro('Escolha inválida.');
    registra(fat, w, { crime: a.crime, ok: ok2, txt, pais: a.pais, cid: a.cid }); return sai(txt);
  }
  if (fat.abd) return erro(fat.abd.estado === 'luta' ? 'Você está cercado por ' + fat.abd.guardas + ' guardas: espere o Mestre conduzir a luta.' : 'Você foi detido (' + fat.abd.motivo + '): escolha o que fazer em Cidade › Crimes.');
  if (b.tipo === 'crime_fianca') {
    const cad = cadDe(fat, w); if (!cad) return erro('Você não está na cadeia.');
    const cp = H.CID_PAIS[cad.cid] || pais, cc = H.codCid(cad.cid, eco), dias = Math.ceil((cad.ate - w) / D), v = r2(dias * cfg.fianca * H.dvDe(eco, cp));
    if (H.saldo(fat.car, cc) < v) return erro('Fiança de ' + v + ' ' + cc + ' (' + dias + ' dia' + (dias > 1 ? 's' : '') + '); você tem ' + H.saldo(fat.car, cc) + '.');
    H.lanca(fat.car, eu, cc, -v, 'Fiança', w); delete fat.cad; return sai('Fiança paga (' + v + ' ' + cc + '). Você está livre.');
  }
  if (cadDe(fat, w)) return erro('Você está na cadeia até ' + new Date(fat.cad.ate).toISOString().slice(0, 10) + ' (tempo do mundo). Pague a fiança ou espere.');
  const gasta = () => { const ac = H.acoesAtual(fat, w); if (ac.n < 1) return false; fat.acoes = { ...(fat.acoes || {}), n: ac.n - 1, dia: ac.dia }; return true; };
  const semAc = 'Sem Ações hoje: elas renovam na virada do dia do mundo.';
  const cdDe = k => cfg.crimes[k].cd + (cfg.seg[pais] || 0) + procDe(fat, pais, w, cfg) * cfg.proc.cd;

  if (b.tipo === 'contra_carregar') {
    if (fat.ctb) return erro('Você já leva uma carga de contrabando.'); const c = cfg.crimes.contra, v = r2(c.custo * dv); if (!(v > 0)) return erro('Sem custo de vida definido para ' + pais + '.');
    if (H.saldo(fat.car, cod) < v) return erro('A carga custa ' + v + ' ' + cod + ' (tem ' + H.saldo(fat.car, cod) + ').'); if (!gasta()) return erro(semAc);
    H.lanca(fat.car, eu, cod, -v, 'Carga de contrabando', w); fat.ctb = { pais, cid, w, val: v, cod };
    const txt = 'Você carrega uma carga de contrabando em ' + pais + ' (' + v + ' ' + cod + '). Venda em outro país; a fronteira é o risco.';
    registra(fat, w, { crime: 'contra', ok: true, txt, pais, cid }); return sai(txt);
  }
  if (b.tipo === 'contra_vender') {
    const ct = fat.ctb; if (!ct) return erro('Você não leva contrabando.'); if (ct.pais === pais) return erro('A carga precisa ser vendida em outro país (ela saiu de ' + ct.pais + ').');
    if (!gasta()) return erro(semAc);
    if (ct.fr !== pais) { const t = fronteira(H, fat, eu, w, cfg, ficha, eco, rc, rnd); if (!fat.ctb) return sai(t, { pego: true }); }
    const c = cfg.crimes.contra, t = H.rolar(ficha, 'dip', 10, rnd), v = r2(c.venda * dv * (1 + Math.max(0, t.margem) / 20));
    H.lanca(fat.car, eu, cod, v, 'Venda de contrabando', w); delete fat.ctb;
    const txt = 'Carga vendida em ' + H.cidNome(cid) + ': +' + v + ' ' + cod + '. [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: 'contra', ok: true, txt, pais, cid }); return sai(txt, { ganho: v, cod });
  }
  if (b.tipo !== 'crime') return erro('Ação desconhecida.');
  const k = b.crime; if (!cfg.crimes[k] || k === 'contra') return erro('Crime desconhecido.');
  const c = cfg.crimes[k];

  if (k === 'furto') {
    const lpj = b.dono ? await H.getItem(store, camp, 'lpj') : null, loja = b.dono ? null : await H.getItem(store, camp, 'loja');
    const L = b.dono ? ((lpj && lpj.lojas) || []).find(x => x.id === b.lid) : ((loja && loja.lojas) || []).find(x => x.id === b.lid);
    const it = L && (L.itens || []).find(x => x.id === b.iid); if (!L || L.sug || !it || (b.dono && !(it.q > 0))) return erro('Item indisponível.');
    if ((L.cidade || L.cid) !== cid) return erro('Essa loja não fica onde você está.'); if (b.dono && L.dono === eu) return erro('Essa loja é sua.');
    if (!gasta()) return erro(semAc);
    const t = H.rolar(ficha, c.sk, cdDe(k), rnd), preco = r2(+it.preco || 0);
    if (t.ok) {
      if (b.dono) { it.q -= 1; if (it.q <= 0) L.itens = L.itens.filter(x => x !== it); L.vendas = [{ w, quem: '?', n: it.n, q: 1, v: 0, cod, furto: 1 }, ...(L.vendas || [])].slice(0, 30); await H.gravaItem(store, camp, 'lpj', lpj); }
      const txt = 'Você sai de ' + L.nome + ' com 1 × ' + it.n + ' sem pagar. [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: k, ok: true, txt, pais, cid });
      return sai(txt, { item: { n: it.n, p: it.p, v: it.v }, qtd: 1, lpj: b.dono ? lpj : undefined });
    }
    const p = detem(fat, w, cfg, k, pais, cid, cod, r2(c.multa * preco), 'furto em ' + L.nome, b.dono ? L.dono : null, rnd);
    const txt = 'Pego furtando ' + it.n + ' em ' + L.nome + '. ' + p + ' [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: k, ok: false, txt, pais, cid }); return sai(txt, { pego: true });
  }
  if (k === 'golpe') {
    if (!(dv > 0)) return erro('Sem custo de vida definido para ' + pais + '.'); if (!gasta()) return erro(semAc);
    const t = H.rolar(ficha, c.sk, cdDe(k), rnd);
    if (t.ok) { const v = r2(dv * real(c.g0, c.g1) * (1 + Math.max(0, t.margem) / 10)); H.lanca(fat.car, eu, cod, v, 'Golpe', w); const txt = 'O golpe deu certo em ' + H.cidNome(cid) + ': +' + v + ' ' + cod + '. [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: k, ok: true, txt, pais, cid }); return sai(txt, { ganho: v, cod }); }
    const p = detem(fat, w, cfg, k, pais, cid, cod, r2(c.multa * dv), 'golpe em ' + H.cidNome(cid), null, rnd);
    const txt = 'O golpe foi descoberto. ' + p + ' [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: k, ok: false, txt, pais, cid }); return sai(txt, { pego: true });
  }
  if (k === 'roubo') {
    const alvo = idOk(b.alvo); if (!alvo || alvo === eu) return erro('Escolha quem roubar.'); const modo = b.modo === 'assalto' ? 'assalto' : 'bolso';
    const A = await carrega(alvo); if (!A || A.fat.loc !== cid || A.fat.morto) return erro('Essa pessoa não está por perto.'); if (A.fat.preso || cadDe(A.fat, w)) return erro('Essa pessoa não está por perto.');
    if (!gasta()) return erro(semAc);
    const fa = ((await store.get('p:' + alvo)) || {}).dados || {}, sk = modo === 'assalto' ? 'int' : c.sk, sv = modo === 'assalto' ? 'von' : 'per';
    const tv = H.rolar(fa, sv, 10, rnd), cd = Math.max(1, tv.total + (cfg.seg[pais] || 0) + procDe(fat, pais, w, cfg) * cfg.proc.cd + c.cd), t = H.rolar(ficha, sk, cd, rnd);
    const quem = modo === 'assalto' ? H.nomeDe(eu) : 'Alguém';
    if (t.ok) {
      const tem = H.saldo(A.fat.car, cod), pct = (modo === 'assalto' ? real(c.a0, c.a1) : real(c.p0, c.p1)) + Math.max(0, t.margem), v = r2(Math.max(0, Math.min(tem, tem * pct / 100)));
      if (v > 0) { H.lanca(A.fat.car, alvo, cod, -v, (modo === 'assalto' ? 'Assaltado por ' + quem : 'Carteira batida') + ' em ' + H.cidNome(cid), w); H.lanca(fat.car, eu, cod, v, (modo === 'assalto' ? 'Assalto' : 'Carteira batida') + ' (' + H.nomeDe(alvo) + ')', w); }
      registra(A.fat, w, { crime: 'roubo', ok: false, vitima: 1, txt: (modo === 'assalto' ? quem + ' assaltou você' : 'Alguém bateu a sua carteira') + ' em ' + H.cidNome(cid) + (v > 0 ? ': −' + v + ' ' + cod : ', mas não achou nada') + '.', pais, cid });
      await H.gravaFatia(store, camp, alvo, A.c, A.fat);
      const txt = (modo === 'assalto' ? 'Assalto' : 'Carteira batida') + ' em ' + H.nomeDe(alvo) + ': ' + (v > 0 ? '+' + v + ' ' + cod : 'não havia nada') + '. [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: k, ok: true, txt, pais, cid }); return sai(txt, { ganho: v, cod });
    }
    const p = detem(fat, w, cfg, k, pais, cid, cod, r2(c.multa * dv), 'roubo contra ' + H.nomeDe(alvo), alvo, rnd);
    registra(A.fat, w, { crime: 'roubo', ok: false, vitima: 1, txt: H.nomeDe(eu) + ' tentou ' + (modo === 'assalto' ? 'assaltar' : 'bater a carteira de') + ' você em ' + H.cidNome(cid) + ' e foi pego.', pais, cid });
    await H.gravaFatia(store, camp, alvo, A.c, A.fat);
    const txt = 'Pego tentando ' + (modo === 'assalto' ? 'assaltar' : 'bater a carteira de') + ' ' + H.nomeDe(alvo) + '. ' + p + ' [' + H.testeTxt(t) + ']'; registra(fat, w, { crime: k, ok: false, txt, pais, cid }); return sai(txt, { pego: true });
  }
  return erro('Crime desconhecido.');
}
