/* Dreamers 1.2.129 · avisos no celular (Web Push) sem biblioteca: criptografia aes128gcm (RFC 8291) e assinatura VAPID (RFC 8292) com Web Crypto.
 * O par de chaves VAPID é gerado uma vez e guardado no banco ('push:vapid'); o celular de cada pessoa guarda a inscrição em 'push:sub:<quem>' (até 5 aparelhos).
 * quem = id do personagem, ou 'mestre'. Avisos falhos com 404/410 apagam a inscrição. */
const cs = globalThis.crypto.subtle, te = new TextEncoder();
export const b64u = u8 => { let s = ''; const b = u8 instanceof Uint8Array ? u8 : new Uint8Array(u8); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const ub64 = s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const cat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, len) => new Uint8Array(await cs.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await cs.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), len * 8));
const pubJwk = raw => ({ kty: 'EC', crv: 'P-256', x: b64u(raw.slice(1, 33)), y: b64u(raw.slice(33, 65)) });
/* cifra a mensagem para uma inscrição; chaveAS e sal só nos testes (vetor da RFC 8291) */
export async function cifra(texto, p256dh, auth, teste) {
  const ua = ub64(p256dh), au = ub64(auth), pl = typeof texto === 'string' ? te.encode(texto) : texto;
  let asPriv, asPub;
  if (teste) { asPub = ub64(teste.pub); asPriv = await cs.importKey('jwk', { ...pubJwk(asPub), d: teste.priv }, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']); }
  else { const kp = await cs.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']); asPriv = kp.privateKey; asPub = new Uint8Array(await cs.exportKey('raw', kp.publicKey)); }
  const uaKey = await cs.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await cs.deriveBits({ name: 'ECDH', public: uaKey }, asPriv, 256));
  const ikm = await hkdf(au, ecdh, cat(te.encode('WebPush: info\0'), ua, asPub), 32);
  const sal = teste ? ub64(teste.sal) : globalThis.crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sal, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(sal, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const ct = new Uint8Array(await cs.encrypt({ name: 'AES-GCM', iv: nonce }, await cs.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(pl, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return cat(sal, rs, new Uint8Array([65]), asPub, ct);
}
/* chaves VAPID (geradas uma vez) */
export async function vapid(store) {
  let v = await store.get('push:vapid'); if (v && v.pub && v.jwk) return v;
  const kp = await cs.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  v = { jwk: await cs.exportKey('jwk', kp.privateKey), pub: b64u(new Uint8Array(await cs.exportKey('raw', kp.publicKey))), t: Date.now() };
  await store.put('push:vapid', v); return v;
}
export async function vapidCab(v, endpoint, sub) {
  const aud = new URL(endpoint).origin, cab = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), corpo = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: sub || 'mailto:dreamers@example.com' })));
  const k = await cs.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const ass = new Uint8Array(await cs.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(cab + '.' + corpo)));
  return 'vapid t=' + cab + '.' + corpo + '.' + b64u(ass) + ', k=' + v.pub;
}
export const subOk = s => s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 600 && s.keys && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';
export async function inscreve(store, quem, sub) {
  const K = 'push:sub:' + quem, L = ((await store.get(K)) || []).filter(x => x.endpoint !== sub.endpoint);
  L.unshift({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, t: Date.now() }); await store.put(K, L.slice(0, 5)); return L.length;
}
export async function desinscreve(store, quem, endpoint) { const K = 'push:sub:' + quem, L = ((await store.get(K)) || []).filter(x => !endpoint || x.endpoint !== endpoint); await store.put(K, L); return L.length; }
/* manda um aviso a alguém (todos os aparelhos dela); nunca lança erro */
export async function avisa(store, quem, msg, envia) {
  try {
    const L = (await store.get('push:sub:' + quem)) || []; if (!L.length) return 0;
    const v = await vapid(store), corpo = JSON.stringify({ titulo: String(msg.titulo || 'Dreamers').slice(0, 80), texto: String(msg.texto || '').slice(0, 240), url: msg.url || '/', tag: msg.tag || '' });
    const f = envia || globalThis.fetch; let n = 0; const ruins = [];
    for (const s of L) {
      try {
        const body = await cifra(corpo, s.keys.p256dh, s.keys.auth);
        const r = await f(s.endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'normal', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: await vapidCab(v, s.endpoint) }, body });
        if (r && (r.status === 404 || r.status === 410)) ruins.push(s.endpoint); else if (r && r.status < 300) n++;
      } catch (e) { /* um aparelho falho não impede os outros */ }
    }
    if (ruins.length) await store.put('push:sub:' + quem, L.filter(x => !ruins.includes(x.endpoint)));
    return n;
  } catch (e) { return 0; }
}
