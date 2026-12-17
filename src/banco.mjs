/* Dreamers – 1.2.111: roteamento do Banco (o Durable Object da campanha), sem nada da Cloudflare, para os testes usarem o mesmo caminho.
 *  - /api/login e /api/acessos: entrada por código (acesso.mjs).
 *  - Antes das outras rotas, um token de Mestre válido (X-Mestre) vira a senha do servidor; as rotas antigas não mudam.
 *  - POST /api/campanha/mestre (conferência da senha) entra no mesmo limite de tentativas do login. */
import { tratar, quem } from './campanha.mjs';
import { tratarCT } from './ct.mjs';
import { tratarAcesso, cabecalhoMestre, bloqueado, falhou } from './acesso.mjs';
import { tratarSis } from './sistema.mjs'; // [1.2.123] erros, relatos e backup
import { vapid, inscreve, desinscreve, subOk, avisa } from './avisos.mjs'; // [1.2.129] avisos no celular

/* cab(nome) -> valor do cabeçalho; devolve { status, corpo } */
export async function atender(store, senhaReal, metodo, url, cab, corpo) {
  const ip = cab('CF-Connecting-IP') || '';
  const cabM0 = cab('X-Mestre') || '', chave = cab('X-Chave') || '';
  if (url.pathname === '/api/login' || url.pathname.startsWith('/api/login/') || url.pathname === '/api/acessos' || url.pathname.startsWith('/api/acessos/'))
    return tratarAcesso(store, metodo, url.pathname, cabM0, chave, corpo, senhaReal, ip);
  const cabM = await cabecalhoMestre(store, cabM0, senhaReal);
  if (url.pathname.startsWith('/api/push/')) return tratarPush(store, metodo, url.pathname, cabM, chave, corpo, senhaReal);
  if (url.pathname.startsWith('/api/sis/')) { const r = await tratarSis(store, metodo, url.pathname, url.search, cabM, corpo, senhaReal, quem, chave); if (url.pathname === '/api/sis/erro' && metodo === 'POST' && r.status === 200 && /"relato"/.test(corpo)) depois(store, avisa(store, 'mestre', { titulo: 'Relato de problema', texto: 'Alguém mandou um relato. Veja na Mesa › Sistema.', tag: 'relato' })); return r; }
  if (url.pathname.startsWith('/api/ct/')) { const r = await tratarCT(store, metodo, url.pathname, url.search, cabM, corpo, senhaReal, chave, quem); if (metodo === 'POST' && /^\/api\/ct\/[a-z0-9_-]+\/acao$/.test(url.pathname) && r.status === 200 && r.corpo && r.corpo.ok) depois(store, avisosDaAcao(store, url.pathname.split('/')[3], corpo, cabM, chave, senhaReal)); return r; }
  const conf = url.pathname === '/api/campanha/mestre' && metodo === 'POST';
  if (conf) { const m = await bloqueado(store, ip); if (m) return { status: 429, corpo: { erro: 'Muitas tentativas erradas. Espere ' + m + ' minuto(s).' } }; }
  const r = await tratar(store, metodo, url.pathname, cabM, corpo, senhaReal, chave, cab('X-Ativacao') || '');
  if (conf && r.status === 401) await falhou(store, ip);
  return r;
}

/* [1.2.129] avisos no celular ---------------------------------------------------------------------------------------- */
const forteS = s => typeof s === 'string' && s.length >= 6 && s !== '7901';
const igS = (a, b) => { a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };
const depois = (store, p) => { const q = Promise.resolve(p).catch(() => {}); if (store && typeof store.depois === 'function') store.depois(q); return q; };
async function quemPush(store, cabM, chave, senhaReal) { if (forteS(senhaReal) && igS(cabM, senhaReal)) return 'mestre'; if (!chave) return null; try { const q = await quem(store, '', chave, ''); return q && q.id && !q.m ? q.id : null; } catch (e) { return null; } }
async function tratarPush(store, metodo, caminho, cabM, chave, corpo, senhaReal) {
  if (caminho === '/api/push/chave' && metodo === 'GET') { const v = await vapid(store); return { status: 200, corpo: { ok: true, chave: v.pub } }; }
  const q = await quemPush(store, cabM, chave, senhaReal); if (!q) return { status: 401, corpo: { erro: 'Entre com o seu código antes de ativar os avisos.' } };
  let b = {}; try { b = JSON.parse(corpo || '{}'); } catch (e) { return { status: 400, corpo: { erro: 'JSON inválido.' } }; }
  if (caminho === '/api/push/inscrever' && metodo === 'POST') { if (!subOk(b.sub)) return { status: 400, corpo: { erro: 'Inscrição inválida.' } }; const n = await inscreve(store, q, b.sub); return { status: 200, corpo: { ok: true, msg: 'Avisos ativados neste aparelho.', aparelhos: n } }; }
  if (caminho === '/api/push/sair' && metodo === 'POST') { const n = await desinscreve(store, q, b.endpoint); return { status: 200, corpo: { ok: true, msg: 'Avisos desligados neste aparelho.', aparelhos: n } }; }
  if (caminho === '/api/push/teste' && metodo === 'POST') { const n = await avisa(store, q, { titulo: 'Dreamers', texto: 'Os avisos estão funcionando neste aparelho.', tag: 'teste' }); return { status: 200, corpo: { ok: true, msg: n ? 'Aviso de teste enviado.' : 'Nenhum aparelho recebeu (ative os avisos de novo).', enviados: n } }; }
  return { status: 404, corpo: { erro: 'Rota não encontrada.' } };
}
const nomeP = id => id ? id.charAt(0).toUpperCase() + id.slice(1) : '';
/* que ação gera aviso para quem */
export async function avisosDaAcao(store, camp, corpo, cabM, chave, senhaReal) {
  let b; try { b = JSON.parse(corpo); } catch (e) { return; } if (!b || typeof b.tipo !== 'string') return;
  const eu = await quemPush(store, cabM, chave, senhaReal), st = (await store.get('ct:' + camp + ':d')) || {}, A = [];
  const duelo = id => (st.duelos || []).find(d => d.id === id);
  if (b.tipo === 'duelo_desafiar' && eu && eu !== 'mestre') { const d = (st.duelos || []).find(x => x.de === eu && x.a === b.alvo); if (d && d.npc === 'a') A.push(['mestre', 'Desafio a um NPC', nomeP(eu) + ' desafiou ' + nomeP(b.alvo) + '. Responda pela Caixa de entrada.']); else A.push([b.alvo, 'Você foi desafiado', nomeP(eu) + ' desafiou você para um duelo. Veja em Desafios.']); }
  if (b.tipo === 'duelo_npc' && eu === 'mestre') A.push([b.alvo, 'Você foi desafiado', 'O NPC ' + nomeP(b.npc) + ' desafiou você. Veja em Desafios.']);
  if (b.tipo === 'duelo_responder') { const d = duelo(b.id); if (d && d.de && d.de !== eu && !d.npc) A.push([d.de, b.aceitar ? 'Desafio aceito' : 'Desafio recusado', nomeP(d.a) + (b.aceitar ? ' aceitou' : ' recusou') + ' o seu desafio.']); else if (d && d.npc === 'a') A.push([d.de, b.aceitar ? 'Desafio aceito' : 'Desafio recusado', 'O Mestre ' + (b.aceitar ? 'aceitou' : 'recusou') + ' pelo NPC ' + nomeP(d.a) + '.']); }
  if (b.tipo === 'est_pedir' && eu && eu !== 'mestre') A.push(['mestre', 'Pedido de Estabilidade', nomeP(eu) + ' pediu Estabilidade. Responda pela Caixa de entrada.']);
  if (b.tipo === 'est_resp') { const r = (st.est || []).find(x => x.id === b.id); if (r) A.push([r.pj, b.ok ? 'O Mestre aprovou' : 'O Mestre negou', 'Seu pedido de Estabilidade (' + (r.ref || '') + ') foi ' + (b.ok ? 'aprovado.' : 'negado.')]); }
  if (b.tipo === 'pes_pedir' && eu && eu !== 'mestre') A.push(['mestre', 'Pedido de caçada', nomeP(eu) + ' quer caçar um Pesadelo.']);
  if (b.tipo === 'entregar' && eu && eu !== 'mestre') A.push(['mestre', 'Missão entregue', nomeP(eu) + ' entregou uma etapa de missão.']);
  for (const [q, titulo, texto] of A) if (q) await avisa(store, q, { titulo, texto, tag: b.tipo });
}
