/* Dreamers – 1.2.123: sistema (erros do jogo, relatos e backup da campanha inteira). Sem nada da Cloudflare, para os testes.
 *  - POST /api/sis/erro      qualquer aparelho do site manda um erro automático ou um relato ("Relatar problema").
 *  - GET  /api/sis/erro      só o Mestre: lista (mais novos primeiro).   DELETE /api/sis/erro  só o Mestre: limpa (ou ?id= um só).
 *  - GET  /api/sis/backup    só o Mestre: tudo o que o servidor guarda (menos registros de tentativas e a lista de erros).
 *  - POST /api/sis/restaurar só o Mestre, com {backup, confirmar:'RESTAURAR'}: apaga e regrava. Códigos de acesso e sessões ATUAIS ficam como estão. */
const R = (status, corpo) => ({ status, corpo });
const SENHA_PADRAO = '7901';
const forte = s => typeof s === 'string' && s.length >= 6 && s !== SENHA_PADRAO;
const ig = (a, b) => { a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };
export const ERR_MAX = 200, ERR_TAM = 4000;
export const SEM_BACKUP = ['lim:', 'sys:'];                       // não entram no arquivo
export const INTOCADOS = ['acesso:', 'login:', 'mestre:', 'chave:', 'ativacao:', 'lim:', 'sys:', 'push:']; // [1.2.129] avisos: aparelhos e chave VAPID de agora ficam // a restauração não mexe
const corta = (s, n) => String(s == null ? '' : s).slice(0, n);

export async function tratarSis(store, metodo, caminho, busca, cabM, corpoTxt, senhaReal, quemFn, chave) {
  const mestre = forte(senhaReal) && ig(cabM, senhaReal);
  if (caminho === '/api/sis/erro') {
    if (metodo === 'POST') {
      let b; try { b = JSON.parse(corpoTxt || '{}'); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
      if (corpoTxt.length > 12000) return R(413, { erro: 'Relato grande demais.' });
      let quem = mestre ? 'Mestre' : '';
      if (!quem && chave && quemFn) { try { const q = await quemFn(store, '', chave, ''); if (q && q.id) quem = q.id; } catch (e) {} }
      const tipo = b.tipo === 'relato' ? 'relato' : 'erro';
      const e = { t: Date.now(), tipo, quem: quem || corta(b.quem, 30) + (quem ? '' : ' (sem chave)'), v: corta(b.v, 20), tela: corta(b.tela, 120),
        msg: corta(b.msg, 500), pilha: corta(b.pilha, 1500), txt: corta(b.txt, 2000), ua: corta(b.ua, 160), log: Array.isArray(b.log) ? b.log.slice(-30).map(x => corta(x, 200)) : [] };
      if (tipo === 'relato' && !e.txt.trim() && !e.msg) return R(400, { erro: 'Conte o que aconteceu.' });
      if (tipo === 'erro' && !e.msg) return R(400, { erro: 'Erro sem mensagem.' });
      const L = (await store.get('sys:erros')) || [];
      const ig2 = tipo === 'erro' ? L.find(x => x.tipo === 'erro' && x.msg === e.msg && x.tela === e.tela && x.v === e.v && e.t - (x.u || x.t) < 6 * 3600e3) : null;
      if (ig2) { ig2.n = (ig2.n || 1) + 1; ig2.u = e.t; if (e.quem && !(ig2.quens || []).includes(e.quem)) ig2.quens = [...(ig2.quens || [ig2.quem]), e.quem].slice(0, 10); }
      else { e.id = e.t.toString(36) + Math.random().toString(36).slice(2, 6); e.n = 1; L.push(e); while (L.length > ERR_MAX) L.shift(); }
      await store.put('sys:erros', L);
      return R(200, { ok: true, msg: tipo === 'relato' ? 'Relato enviado ao Mestre. Obrigado!' : 'Erro registrado.' });
    }
    if (!mestre) return R(401, { erro: 'Só o Mestre.' });
    if (metodo === 'GET') { const L = (await store.get('sys:erros')) || []; return R(200, { ok: true, erros: L.slice().reverse() }); }
    if (metodo === 'DELETE') {
      const id = new URLSearchParams(busca || '').get('id');
      if (id) { const L = ((await store.get('sys:erros')) || []).filter(x => x.id !== id); await store.put('sys:erros', L); return R(200, { ok: true, msg: 'Removido.' }); }
      await store.put('sys:erros', []); return R(200, { ok: true, msg: 'Lista limpa.' });
    }
    return R(405, { erro: 'Método não permitido.' });
  }
  if (caminho === '/api/sis/backup') {
    if (!mestre) return R(401, { erro: 'Só o Mestre.' });
    if (metodo !== 'GET') return R(405, { erro: 'Método não permitido.' });
    const chaves = {};
    for (const [k, v] of await store.list('')) if (!SEM_BACKUP.some(p => k.startsWith(p))) chaves[k] = v;
    return R(200, { ok: true, backup: { dreamers: 'backup', v: 1, t: Date.now(), n: Object.keys(chaves).length, chaves } });
  }
  if (caminho === '/api/sis/restaurar') {
    if (!mestre) return R(401, { erro: 'Só o Mestre.' });
    if (metodo !== 'POST') return R(405, { erro: 'Método não permitido.' });
    let b; try { b = JSON.parse(corpoTxt || '{}'); } catch (e) { return R(400, { erro: 'JSON inválido.' }); }
    if (b.confirmar !== 'RESTAURAR') return R(400, { erro: 'Falta a confirmação RESTAURAR.' });
    const bk = b.backup;
    if (!bk || bk.dreamers !== 'backup' || !bk.chaves || typeof bk.chaves !== 'object') return R(400, { erro: 'Este arquivo não é um backup do Dreamers.' });
    const novas = Object.entries(bk.chaves).filter(([k]) => typeof k === 'string' && k.length < 200 && !INTOCADOS.some(p => k.startsWith(p)));
    let apagadas = 0, gravadas = 0; const atual = new Map();
    for (const [k, v] of await store.list('')) if (!INTOCADOS.some(p => k.startsWith(p))) { atual.set(k, v); await store.del(k); apagadas++; }
    for (let [k, v] of novas) {
      // revisões sempre sobem: assim os aparelhos que já tinham uma versão mais nova percebem que precisam baixar a restaurada
      const c = atual.get(k);
      if (v && typeof v === 'object' && !Array.isArray(v)) for (const f of ['rev', 'r']) if (typeof v[f] === 'number') {
        const cr = c && typeof c[f] === 'number' ? c[f] : 0; if (cr >= v[f]) v = { ...v, [f]: cr + 1 };
      }
      await store.put(k, v); gravadas++;
    }
    return R(200, { ok: true, msg: 'Campanha restaurada: ' + gravadas + ' registros gravados (' + apagadas + ' apagados antes). Códigos de acesso não mudaram.', gravadas, apagadas });
  }
  return R(404, { erro: 'Rota não encontrada.' });
}
