/* Dreamers 1.2.138 · LOJAS DOS PERSONAGENS (decisões do usuário em 15/12/2026: "pode abrir como imóvel ou barraquinha";
 * compram "outros personagens e clientes da cidade").
 *
 * Item público 'lpj' { lojas: [...] }, gravado SÓ pelo servidor (o PUT do Mestre ignora 'lpj'). Cada loja:
 *   { id, dono, cid, nome, tipo: 'barraca'|'imovel', imo, ate (barraca: licença até), aberta, itens: [{ id, n, p, v, q, preco }], vendas: [...], dia }
 * Abrir: na cidade onde o personagem está, 1 Ação. Barraca paga a licença (taxa × custo de vida diário do país) por N dias; imóvel usa um imóvel
 * do personagem naquela cidade (Eu › Imóveis), sem taxa. Capacidade (tipos de item): barraca menor, imóvel maior. Até "max" lojas por personagem, 1 por cidade.
 * Estoque: o aparelho tira o item do inventário e manda {n,p,v} (o inventário é do jogador, como na compra); retirar/encerrar devolvem os itens.
 * Outros personagens compram na mesma cidade, na moeda do país; o dinheiro cai na carteira do dono.
 * Clientes da cidade: uma vez por dia do mundo (lpjTick), o dono rola Diplomacia contra o CD dos clientes: clientes = base (barraca/imóvel)
 * + sucesso (1 + margem/4) + reputação (≥70: +1; <30: −1). Cada cliente escolhe um item em estoque e compra se o preço for razoável:
 * chance = 1,3 − preço/referência (referência = menor preço do mesmo item nas lojas do Mestre; sem referência, 50%), entre 5% e 95%.
 */
import { crmCfg } from './crime.mjs';
const D = 24 * 3600e3, r2 = v => Math.round(v * 100) / 100;
const tx = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
export const lpjAberta = (l, w) => !!l && l.aberta !== false && (l.tipo !== 'barraca' || (Number.isFinite(l.ate) && l.ate > w));
const novoId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);

export async function tratarLpj(store, camp, b, eu, mestre, ctx, H) {
  const erro = t => H.R(200, { ok: false, erro: t }), w = ctx.w, eco = ctx.eco;
  const cfg = crmCfg(await H.getItem(store, camp, 'crm')).loja;
  const lpj = (await H.getItem(store, camp, 'lpj')) || { lojas: [] }; lpj.lojas = Array.isArray(lpj.lojas) ? lpj.lojas : [];
  const idOk = id => (typeof id === 'string' && /^[a-z][a-z0-9_]{1,23}$/.test(id)) ? id : null;
  const carrega = async id => { const c = await store.get('ct:' + camp + ':s:' + id); if (!c) return null; const fat = { ...H.FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) }; fat.car = fat.car || H.FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || []; return { c, fat }; };
  const L = lpj.lojas.find(x => x.id === b.lid);
  if (b.tipo === 'lpj_mestre') {
    if (!mestre) return erro('Só o Mestre.'); if (!L) return erro('Loja não encontrada.');
    if (b.op === 'fechar') L.aberta = false; else if (b.op === 'abrir') L.aberta = true; else if (b.op === 'remover') lpj.lojas = lpj.lojas.filter(x => x !== L); else return erro('Operação inválida.');
    await H.gravaItem(store, camp, 'lpj', lpj); return H.R(200, { ok: true, msg: b.op === 'remover' ? 'Loja removida.' : b.op === 'fechar' ? 'Loja fechada pelo Mestre (o dono ainda retira o estoque).' : 'Loja reaberta.', lpj });
  }
  if (!eu || mestre) return erro('Só o jogador dono do personagem (com a chave) faz isso.');
  if (!eco || !eco.moedas) return erro('O Mestre ainda não enviou a economia ao servidor.'); if (w === null) return erro('O relógio do mundo ainda não foi enviado ao servidor.');
  const X = await carrega(eu); if (!X) return erro('Este personagem ainda não tem fatia no servidor.'); const fat = X.fat; if (fat.morto) return erro('Este personagem morreu num duelo.');
  const cid = fat.loc, pais = H.CID_PAIS[cid];
  const salva = async (msg, extra, gravaFat) => { await H.gravaItem(store, camp, 'lpj', lpj); let r; if (gravaFat) r = (await H.gravaFatia(store, camp, eu, X.c, fat)).r; return H.R(200, { ok: true, msg, lpj, ...(gravaFat ? { r, v: { car: fat.car, loc: fat.loc, rep: fat.rep, viag: fat.viag, acoes: fat.acoes } } : {}), ...(extra || {}) }); };
  const minha = () => { if (!L || L.dono !== eu) return 'Essa loja não é sua.'; return ''; };
  const naCidade = () => L && L.cid === cid ? '' : 'Você precisa estar em ' + H.cidNome(L ? L.cid : '') + ' para isso.';
  const gasta = () => { const ac = H.acoesAtual(fat, w); if (ac.n < 1) return false; fat.acoes = { ...(fat.acoes || {}), n: ac.n - 1, dia: ac.dia }; return true; };

  if (b.tipo === 'lpj_abrir') {
    if (!pais) return erro('Você precisa estar numa cidade.');
    const minhas = lpj.lojas.filter(x => x.dono === eu); if (minhas.length >= cfg.max) return erro('Limite de ' + cfg.max + ' lojas por personagem.'); if (minhas.some(x => x.cid === cid)) return erro('Você já tem uma loja nesta cidade.');
    const nome = tx(b.nome, 40); if (nome.length < 2) return erro('Dê um nome à loja.');
    const tipo = b.lt === 'imovel' ? 'imovel' : 'barraca', cod = H.codCid(cid, eco); let imo = null, ate = null, taxa = 0;
    if (tipo === 'imovel') { const im = (fat.imo || []).find(i => i.id === b.imo && i.cid === cid); if (!im) return erro('Escolha um imóvel seu nesta cidade (Eu › Imóveis).'); if (lpj.lojas.some(x => x.imo === im.id)) return erro('Esse imóvel já tem uma loja.'); imo = im.id; }
    else { taxa = r2(cfg.barraca.taxa * H.dvDe(eco, pais)); if (H.saldo(fat.car, cod) < taxa) return erro('A licença da barraca custa ' + taxa + ' ' + cod + ' por ' + cfg.barraca.dias + ' dias (tem ' + H.saldo(fat.car, cod) + ').'); ate = w + cfg.barraca.dias * D; }
    if (!gasta()) return erro('Sem Ações hoje: elas renovam na virada do dia do mundo.');
    if (taxa > 0) H.lanca(fat.car, eu, cod, -taxa, 'Licença de barraca: ' + nome, w);
    lpj.lojas.push({ id: novoId('p'), dono: eu, cid, nome, tipo, imo, ate, aberta: true, itens: [], vendas: [], dia: Math.floor(w / D) + 1, w });
    return salva((tipo === 'barraca' ? 'Barraca' : 'Loja') + ' aberta em ' + H.cidNome(cid) + '.', null, true);
  }
  if (b.tipo === 'lpj_renovar') {
    const e = minha() || naCidade(); if (e) return erro(e); if (L.tipo !== 'barraca') return erro('Só barracas pagam licença.');
    const cod = H.codCid(L.cid, eco), taxa = r2(cfg.barraca.taxa * H.dvDe(eco, H.CID_PAIS[L.cid])); if (H.saldo(fat.car, cod) < taxa) return erro('A licença custa ' + taxa + ' ' + cod + ' (tem ' + H.saldo(fat.car, cod) + ').');
    H.lanca(fat.car, eu, cod, -taxa, 'Licença de barraca: ' + L.nome, w); L.ate = Math.max(L.ate || 0, w) + cfg.barraca.dias * D; return salva('Licença renovada por ' + cfg.barraca.dias + ' dias.', null, true);
  }
  if (b.tipo === 'lpj_estocar') {
    const e = minha() || naCidade(); if (e) return erro(e); const it = b.item || {}, n = tx(it.n, 60), q = Math.round(+b.q), preco = r2(+b.preco);
    if (!n || !(q >= 1 && q <= 999) || !(preco >= 0 && preco <= 1e7)) return erro('Item, quantidade (1 a 999) ou preço inválidos.');
    const p = Math.max(0, Math.min(1000, +it.p || 0)), v = Math.max(0, Math.min(1000, +it.v || 0)), ex = L.itens.find(x => x.n === n);
    if (ex) { ex.q += q; ex.preco = preco; } else { const cap = L.tipo === 'imovel' ? cfg.imovel.cap : cfg.barraca.cap; if (L.itens.length >= cap) return erro('A ' + (L.tipo === 'imovel' ? 'loja' : 'barraca') + ' comporta ' + cap + ' tipos de item.'); L.itens.push({ id: novoId('e'), n, p, v, q, preco }); }
    return salva(q + ' × ' + n + ' no estoque.');
  }
  if (b.tipo === 'lpj_preco') { const e = minha(); if (e) return erro(e); const it = L.itens.find(x => x.id === b.iid), preco = r2(+b.preco); if (!it || !(preco >= 0 && preco <= 1e7)) return erro('Item ou preço inválido.'); it.preco = preco; return salva('Preço de ' + it.n + ': ' + preco + '.'); }
  if (b.tipo === 'lpj_retirar') {
    const e = minha() || naCidade(); if (e) return erro(e); const it = L.itens.find(x => x.id === b.iid), q = Math.round(+b.q); if (!it || !(q >= 1)) return erro('Item inválido.');
    const qq = Math.min(q, it.q); it.q -= qq; if (it.q <= 0) L.itens = L.itens.filter(x => x !== it); return salva(qq + ' × ' + it.n + ' de volta ao inventário.', { item: { n: it.n, p: it.p, v: it.v }, qtd: qq });
  }
  if (b.tipo === 'lpj_encerrar') {
    const e = minha() || naCidade(); if (e) return erro(e); const its = L.itens.map(x => ({ n: x.n, p: x.p, v: x.v, q: x.q })); lpj.lojas = lpj.lojas.filter(x => x !== L);
    return salva(L.nome + ' encerrada.' + (its.length ? ' O estoque voltou ao inventário.' : ''), { itens: its });
  }
  if (b.tipo === 'lpj_comprar') {
    if (!L || !lpjAberta(L, w)) return erro('Essa loja está fechada.'); if (L.dono === eu) return erro('Essa loja é sua.'); if (L.cid !== cid) return erro('Essa loja não fica onde você está.');
    const it = L.itens.find(x => x.id === b.iid), q = Math.round(+b.qtd); if (!it || !(it.q > 0)) return erro('Item esgotado.'); if (!(q >= 1 && q <= 99)) return erro('Escolha de 1 a 99 unidades.');
    const qq = Math.min(q, it.q), cod = H.codCid(L.cid, eco), v = r2(it.preco * qq); if (H.saldo(fat.car, cod) < v) return erro('Saldo insuficiente: precisa de ' + v + ' ' + cod + ' (tem ' + H.saldo(fat.car, cod) + ').');
    const O = await carrega(L.dono); if (!O) return erro('O dono da loja não está no servidor.');
    H.lanca(fat.car, eu, cod, -v, 'Compra: ' + qq + ' × ' + it.n + ' (' + L.nome + ')', w); if (v > 0) H.lanca(O.fat.car, L.dono, cod, v, 'Venda: ' + qq + ' × ' + it.n + ' para ' + H.nomeDe(eu) + ' (' + L.nome + ')', w);
    await H.gravaFatia(store, camp, L.dono, O.c, O.fat);
    it.q -= qq; if (it.q <= 0) L.itens = L.itens.filter(x => x !== it); L.vendas = [{ w, quem: eu, n: it.n, q: qq, v, cod }, ...(L.vendas || [])].slice(0, 30);
    return salva('Compra feita: ' + qq + ' × ' + it.n + ' por ' + v + ' ' + cod + '.', { item: { n: it.n, p: it.p, v: it.v }, qtd: qq, pago: v, cod }, true);
  }
  return erro('Ação desconhecida.');
}

/* clientes da cidade: uma vez por dia do mundo, no máximo 7 dias de atraso por vez */
export async function lpjTick(store, camp, w, H) {
  const P = 'ct:' + camp + ':', it = await store.get(P + 'i:lpj'); if (!it || !it.v || !Array.isArray(it.v.lojas) || !it.v.lojas.length) return 0;
  const eco = (await store.get(P + 'i:eco') || {}).v, loja = (await store.get(P + 'i:loja') || {}).v; if (!eco || !eco.moedas) return 0;
  const cfg = crmCfg((await store.get(P + 'i:crm') || {}).v).loja, rc = eco.rcfg || { ini: 50 }, lpj = it.v, hoje = Math.floor(w / D) + 1;
  const ref = (cid, n) => { let a = null, b = null; ((loja && loja.lojas) || []).forEach(l => { if (l.sug) return; (l.itens || []).forEach(x => { if (x.n !== n || !(x.preco > 0)) return; const v = +x.preco; if (l.cidade === cid) a = a === null ? v : Math.min(a, v); b = b === null ? v : Math.min(b, v); }); }); return a !== null ? a : b; };
  const rnd = () => H.real(0, 1); let mud = 0; const fats = {};
  for (const L of lpj.lojas) {
    if (!Number.isFinite(L.dia)) { L.dia = hoje; mud = 1; continue; }
    if (L.dia >= hoje) continue;
    const dias = Math.min(7, hoje - L.dia); L.dia = hoje; mud = 1;
    if (L.aberta === false || !L.itens.length) continue;
    if (!fats[L.dono]) { const c = await store.get(P + 's:' + L.dono); if (!c) continue; const fat = { ...H.FAT_VAZIA(), ...JSON.parse(JSON.stringify(c.v || {})) }; fat.car = fat.car || H.FAT_VAZIA().car; fat.car.c = fat.car.c || {}; fat.car.ext = fat.car.ext || []; fats[L.dono] = { c, fat, ficha: ((await store.get('p:' + L.dono)) || {}).dados || {}, mud: false }; }
    const F = fats[L.dono], pais = H.CID_PAIS[L.cid], cod = H.codCid(L.cid, eco), rv = H.repDe(F.fat, rc, pais);
    for (let d = 0; d < dias; d++) {
      const wd = w - (dias - 1 - d) * D; if (L.tipo === 'barraca' && !(L.ate > wd)) break; if (!L.itens.length) break;
      const t = H.rolar(F.ficha, 'dip', cfg.cli.cd, rnd); let n = (L.tipo === 'imovel' ? cfg.cli.imovel : cfg.cli.barraca) + (t.ok ? 1 + Math.floor(t.margem / 4) : 0) + (rv >= 70 ? 1 : rv < 30 ? -1 : 0);
      for (let i = 0; i < n && L.itens.length; i++) {
        const x = L.itens[Math.floor(rnd() * L.itens.length)], rf = ref(L.cid, x.n), ch = rf ? Math.max(0.05, Math.min(0.95, 1.3 - x.preco / rf)) : 0.5; if (rnd() >= ch) continue;
        x.q -= 1; const v = r2(x.preco); if (x.q <= 0) L.itens = L.itens.filter(y => y !== x);
        if (v > 0) { H.lanca(F.fat.car, L.dono, cod, v, 'Venda: 1 × ' + x.n + ' para um cliente (' + L.nome + ')', wd); F.mud = true; }
        L.vendas = [{ w: wd, quem: '', n: x.n, q: 1, v, cod }, ...(L.vendas || [])].slice(0, 30);
      }
    }
  }
  for (const [id, F] of Object.entries(fats)) if (F.mud) await H.gravaFatia(store, camp, id, F.c, F.fat);
  if (mud) await H.gravaItem(store, camp, 'lpj', lpj);
  return mud;
}
