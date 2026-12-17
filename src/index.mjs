/* Dreamers – servidor online (Cloudflare Worker + Durable Object).
 * Um único Worker serve o jogo (pasta public/) e as salas em tempo real (/ws/CODIGO).
 * Cada código de sala é um Durable Object próprio, que repassa as mensagens entre o Mestre e os jogadores. */
import { DurableObject } from 'cloudflare:workers';
import { Nucleo, PING_MS } from './nucleo.mjs';
import { atender } from './banco.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) { // campanha guardada no site (Durable Object único)
      const origem0 = request.headers.get('Origin');
      if (origem0) {
        let ok0 = false;
        try { ok0 = new URL(origem0).host === url.host; } catch (e) {}
        if (!ok0) return new Response(JSON.stringify({ erro: 'Origem não permitida.' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
      }
      return env.BANCO.get(env.BANCO.idFromName('campanha')).fetch(request);
    }
    const mu = url.pathname.match(/^\/uso\/([A-Za-z0-9]{4,12})$/); // contadores de mensagens da sala (só o Mestre, com a senha forte do servidor)
    if (mu) {
      const forte = typeof env.MESTRE_SENHA === 'string' && env.MESTRE_SENHA.length >= 6 && env.MESTRE_SENHA !== '7901';
      let okM = forte && request.headers.get('X-Mestre') === env.MESTRE_SENHA;
      if (forte && !okM && request.headers.get('X-Mestre')) { // [1.2.111] token do código de Mestre: o Banco confere
        try { const r = await env.BANCO.get(env.BANCO.idFromName('campanha')).fetch(new Request(url.origin + '/api/login/sessao', { method: 'POST', headers: { 'X-Mestre': request.headers.get('X-Mestre') } })); const j = await r.json(); okM = r.status === 200 && j.tipo === 'm'; } catch (e) {}
      }
      if (!okM) return new Response(JSON.stringify({ erro: 'Só o Mestre (senha forte definida no servidor).' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
      return env.SALA.get(env.SALA.idFromName(mu[1].toUpperCase())).fetch(request);
    }
    const m = url.pathname.match(/^\/ws\/([A-Za-z0-9]{4,12})$/);
    if (!m) return new Response('Dreamers: servidor online em funcionamento.\n', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Esperava uma conexão WebSocket.', { status: 426 });
    const origem = request.headers.get('Origin');
    if (origem) { // só aceita o próprio site (outros sites não podem usar o seu servidor)
      let ok = false;
      try { ok = new URL(origem).host === url.host; } catch (e) {}
      if (!ok) return new Response('Origem não permitida.', { status: 403 });
    }
    const code = m[1].toUpperCase();
    return env.SALA.get(env.SALA.idFromName(code)).fetch(request);
  }
};

export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.nucleo = null; this.timer = null; }

  fetch(request) {
    if (new URL(request.url).pathname.startsWith('/uso/')) {
      const n = this.nucleo ? this.nucleo.n : { entrada: 0, saida: 0, bytes: 0, desde: 0 };
      return new Response(JSON.stringify({ ok: true, ...n, clientes: this.nucleo ? this.nucleo.cl.size : 0 }), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    const code = new URL(request.url).pathname.split('/').pop().toUpperCase();
    if (!this.nucleo) this.nucleo = new Nucleo(code, {
      enviar: (c, o) => { try { c.ws.send(JSON.stringify(o)); } catch (e) {} },
      fechar: c => { try { c.ws.close(1000, 'fim'); } catch (e) {} }
    });
    const par = new WebSocketPair(), cli = par[0], srv = par[1];
    srv.accept();
    const c = this.nucleo.novo({ ws: srv });
    if (!c) {
      try { srv.send(JSON.stringify({ t: 'deny', why: 'Sala cheia.' })); srv.close(1000, 'cheia'); } catch (e) {}
      return new Response(null, { status: 101, webSocket: cli });
    }
    srv.addEventListener('message', ev => this.nucleo.mensagem(c, ev.data));
    const fim = () => { this.nucleo.sair(c); this.parar(); };
    srv.addEventListener('close', fim);
    srv.addEventListener('error', fim);
    if (!this.timer) this.timer = setInterval(() => { this.nucleo.varrer(); this.parar(); }, PING_MS);
    return new Response(null, { status: 101, webSocket: cli });
  }

  parar() { if (this.timer && this.nucleo.vazio()) { clearInterval(this.timer); this.timer = null; } }
}

/* Banco da campanha: um único Durable Object (armazenamento SQLite) com uma fatia por personagem. */
export class Banco extends DurableObject {
  async fetch(request) {
    const url = new URL(request.url);
    const store = {
      get: k => this.ctx.storage.get(k),
      put: (k, v) => this.ctx.storage.put(k, v),
      del: k => this.ctx.storage.delete(k),
      list: async pre => [...(await this.ctx.storage.list({ prefix: pre })).entries()],
      depois: p => { try { this.ctx.waitUntil(p); } catch (e) {} }, // [1.2.129] avisos saem depois da resposta
      fila: this.ctx.storage // [v308] identidade ESTÁVEL desta instância: o `store` é recriado a cada requisição; a fila de gravações de notas não pode depender dele
    };
    const corpo = (request.method === 'PUT' || request.method === 'POST') ? await request.text() : '';
    const r = await atender(store, this.env.MESTRE_SENHA, request.method, url, n => request.headers.get(n), corpo);
    return new Response(JSON.stringify(r.corpo), { status: r.status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
}
