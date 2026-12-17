/* Dreamers – núcleo da sala online (sem nada da Cloudflare, para poder ser testado em Node).
 *
 * Mesmo protocolo da sala LAN (hello, welcome, deny, roster, room, to, msg), com diferenças pensadas para a internet:
 *  - cada sala tem o próprio código (vem na URL: /ws/CODIGO), então vários grupos usam o mesmo servidor sem se misturar;
 *  - Mestre e jogadores mandam um token do aparelho (tok) no hello; quem volta (reconexão) precisa do mesmo token,
 *    então ninguém assume a conexão de outra pessoa só sabendo o código;
 *  - o servidor manda {t:'ping'} a cada 25 s e o jogo responde {t:'pong'}; quem some por mais de 80 s é desconectado.
 * O servidor só repassa mensagens: não conhece as regras do jogo (o Mestre roda toda a regra).
 */
export const MAXMSG = 1 << 20, MAXCLI = 40, PING_MS = 25000, SILENCIO_MS = 80000, HELLO_MS = 10000;

export class Nucleo {
  /* io = { enviar(cliente, objeto), fechar(cliente) } fornecido por quem hospeda o núcleo */
  constructor(code, io) {
    this.code = code; this.n = { entrada: 0, saida: 0, bytes: 0, desde: Date.now() }; // contadores para medir a cota (mensagens recebidas contam 20:1 como requisições)
    const env = io.enviar; this.io = Object.assign({}, io, { enviar: (c, o) => { this.n.saida++; env(c, o); } });
    this.cl = new Map(); this.prox = 1;
    this.mestre = null; this.mtok = '';
  }
  novo(extra = {}) {
    if (this.cl.size >= MAXCLI) return null;
    const agora = Date.now();
    const c = Object.assign({ id: this.prox++, ok: false, role: null, char: null, tok: '', visto: agora, criado: agora }, extra);
    this.cl.set(c.id, c);
    return c;
  }
  vazio() { return this.cl.size === 0; }
  jogadores() { return [...this.cl.values()].filter(c => c.role === 'j' && c.ok); }
  roster() { return { t: 'roster', list: this.jogadores().map(c => ({ id: c.id, char: c.char })) }; }
  avisarSala() { this.jogadores().forEach(c => this.io.enviar(c, { t: 'room', master: !!this.mestre })); }
  recusar(c, why) { this.io.enviar(c, { t: 'deny', why }); this.io.fechar(c); }

  /* a conexão acabou (fechou, deu erro ou foi varrida) */
  sair(c) {
    if (!c || !this.cl.has(c.id)) return;
    this.cl.delete(c.id);
    if (c === this.mestre) { this.mestre = null; this.avisarSala(); }
    else if (c.ok && c.role === 'j' && this.mestre) this.io.enviar(this.mestre, this.roster());
  }

  /* chegou texto de um cliente */
  mensagem(c, txt) {
    if (!c || !this.cl.has(c.id) || typeof txt !== 'string' || txt.length > MAXMSG) return;
    c.visto = Date.now(); this.n.entrada++; this.n.bytes += txt.length;
    let m = null;
    try { m = JSON.parse(txt); } catch (e) { return; }
    if (!m || typeof m !== 'object' || m.t === 'pong') return;
    if (!c.ok) return this.apresentar(c, m);
    if (m.t !== 'to') return;
    if (c.role === 'j') {
      if (this.mestre) this.io.enviar(this.mestre, { t: 'msg', from: c.id, data: m.data });
    } else if (c.role === 'm') {
      if (m.to === 'all') this.jogadores().forEach(p => this.io.enviar(p, { t: 'msg', from: c.id, data: m.data }));
      else { const p = this.cl.get(+m.to); if (p && p.ok && p.role === 'j') this.io.enviar(p, { t: 'msg', from: c.id, data: m.data }); }
    }
  }

  apresentar(c, m) {
    if (m.t !== 'hello') return;
    const tok = String(m.tok || '');
    if (tok.length < 8 || tok.length > 64) return this.recusar(c, 'Aparelho sem identificação. Recarregue a página.');
    if (m.role === 'm') {
      if (this.mtok && this.mtok !== tok) return this.recusar(c, 'Esta sala já pertence a outro Mestre.');
      if (this.mestre) { const v = this.mestre; this.mestre = null; this.cl.delete(v.id); this.io.fechar(v); } // o Mestre voltou: troca a conexão antiga
      this.mtok = tok; this.mestre = c; c.role = 'm'; c.ok = true; c.tok = tok;
      this.io.enviar(c, { t: 'welcome', id: c.id, role: 'm', ips: [], port: 443 });
      this.io.enviar(c, this.roster());
      this.avisarSala();
    } else if (m.role === 'j') {
      const ch = String(m.char || '');
      if (!this.mestre) return this.recusar(c, 'O Mestre ainda não criou a sala.');
      if (!/^[a-z]{2,20}$/.test(ch)) return this.recusar(c, 'Personagem inválido.');
      const velho = this.jogadores().find(p => p.char === ch);
      if (velho) {
        if (velho.tok !== tok) return this.recusar(c, 'Esse personagem já está na sala.');
        this.cl.delete(velho.id); this.io.fechar(velho); // o jogador voltou: troca a conexão antiga
      }
      c.role = 'j'; c.char = ch; c.ok = true; c.tok = tok;
      this.io.enviar(c, { t: 'welcome', id: c.id, role: 'j', ips: [], port: 443 });
      this.io.enviar(c, { t: 'room', master: true });
      this.io.enviar(this.mestre, this.roster());
    } else this.recusar(c, 'Papel inválido.');
  }

  /* chamado a cada PING_MS: derruba quem não se apresentou ou sumiu, e manda o ping aos demais */
  varrer(agora = Date.now()) {
    for (const c of [...this.cl.values()]) {
      if ((!c.ok && agora - c.criado > HELLO_MS) || agora - c.visto > SILENCIO_MS) { this.sair(c); this.io.fechar(c); continue; }
      if (c.ok) this.io.enviar(c, { t: 'ping' });
    }
  }
}
