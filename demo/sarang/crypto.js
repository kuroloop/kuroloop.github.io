// Enkripsi end-to-end Sarang — dipakai halaman & service worker.
// Skema: tiap anggota punya kunci ECDH P-256. Kunci pribadi hanya ada di HP (IndexedDB);
// server hanya menyimpan salinan yang terkunci password (server tidak pernah tahu password asli).
// Tiap pesan dienkripsi AES-GCM dengan kunci acak, lalu kunci itu dibungkus untuk tiap anggota chat.
(function (G) {
  const C = G.crypto.subtle, te = new TextEncoder(), td = new TextDecoder();
  const rnd = (n) => G.crypto.getRandomValues(new Uint8Array(n));
  const b64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const ITER = 150000;
  const norm = (u) => String(u || '').trim().toLowerCase();

  async function pwBase(pw) { return C.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveBits', 'deriveKey']); }
  // kunci untuk login (dikirim ke server) — beda salt dengan kunci pembuka, jadi server tidak bisa menurunkan kunci pembuka
  async function authKey(username, pw) {
    const bits = await C.deriveBits({ name: 'PBKDF2', salt: te.encode('kc-auth:' + norm(username)), iterations: ITER, hash: 'SHA-256' }, await pwBase(pw), 256);
    return hex(bits);
  }
  async function encKey(username, pw) {
    return C.deriveKey({ name: 'PBKDF2', salt: te.encode('kc-enc:' + norm(username)), iterations: ITER, hash: 'SHA-256' }, await pwBase(pw), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function genKeys() {
    const kp = await C.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const j = await C.exportKey('jwk', kp.publicKey);
    return { privateKey: kp.privateKey, pubKey: { kty: j.kty, crv: j.crv, x: j.x, y: j.y } };
  }
  async function wrapPriv(priv, aes) {
    const jwk = await C.exportKey('jwk', priv), iv = rnd(12);
    const ct = await C.encrypt({ name: 'AES-GCM', iv }, aes, te.encode(JSON.stringify(jwk)));
    return { iv: b64(iv), ct: b64(ct) };
  }
  async function unwrapPriv(w, aes, extractable) {
    const jwk = JSON.parse(td.decode(await C.decrypt({ name: 'AES-GCM', iv: unb64(w.iv) }, aes, unb64(w.ct))));
    delete jwk.key_ops; delete jwk.ext;
    return C.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, !!extractable, ['deriveBits']); // biasanya tidak bisa diekspor (kecuali saat ganti password)
  }
  const pairCache = new Map();
  async function pairKey(priv, pubJwk) {
    const id = pubJwk.x + '.' + pubJwk.y;
    if (pairCache.has(id)) return pairCache.get(id);
    const p = (async () => {
      const pub = await C.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pubJwk.x, y: pubJwk.y }, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
      const bits = await C.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
      const hk = await C.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
      return C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: te.encode('kc-pair-v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    })();
    pairCache.set(id, p);
    return p;
  }
  // recips: { uid: pubJwk }
  async function encryptJSON(priv, recips, obj) {
    const raw = rnd(32), iv = rnd(12);
    const ck = await C.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
    const ct = await C.encrypt({ name: 'AES-GCM', iv }, ck, te.encode(JSON.stringify(obj)));
    const keys = {};
    for (const [uid, pub] of Object.entries(recips)) {
      if (!pub) continue;
      const iv2 = rnd(12);
      keys[uid] = { iv: b64(iv2), k: b64(await C.encrypt({ name: 'AES-GCM', iv: iv2 }, await pairKey(priv, pub), raw)) };
    }
    return { v: 1, iv: b64(iv), ct: b64(ct), keys };
  }
  async function decryptJSON(priv, senderPub, env, uid) {
    const k = env && env.keys && env.keys[uid];
    if (!k || !senderPub) throw new Error('nokey');
    const raw = await C.decrypt({ name: 'AES-GCM', iv: unb64(k.iv) }, await pairKey(priv, senderPub), unb64(k.k));
    const ck = await C.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    return JSON.parse(td.decode(await C.decrypt({ name: 'AES-GCM', iv: unb64(env.iv) }, ck, unb64(env.ct))));
  }
  async function encryptFile(buf) {
    const raw = rnd(32), iv = rnd(12);
    const k = await C.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
    return { k: b64(raw), iv: b64(iv), ct: await C.encrypt({ name: 'AES-GCM', iv }, k, buf) };
  }
  async function decryptFile(kb64, ivb64, buf) {
    const k = await C.importKey('raw', unb64(kb64), 'AES-GCM', false, ['decrypt']);
    return C.decrypt({ name: 'AES-GCM', iv: unb64(ivb64) }, k, buf);
  }
  const EMO = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🐤','🦆','🦉','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐢','🐙','🐠','🐳','🍎','🍌','🍉','🍇','🍓','🍒','🍍','🥕','🌽','🍪','🍩','🍦','🎂','🍭','⚽','🏀','🎈','🎁','🚗','🚀','✈️','🚲','⛵','🌈','⭐','🌙','☀️','🌸','🌻','🍀','🎵','🔔'];
  async function fingerprint(pub) {
    if (!pub) return '❔';
    const h = new Uint8Array(await C.digest('SHA-256', te.encode(pub.x + '.' + pub.y)));
    return [...h.slice(0, 8)].map((b) => EMO[b % 64]).join('');
  }
  function preview(p) {
    if (!p) return '🔒 Pesan terkunci';
    if (p.deleted) return '🚫 Pesan dihapus';
    if (p.loc) return '📍 ' + (p.text || 'Lokasi dibagikan');
    if (p.game) { const n = { hewan: 'Tebak Suara Hewan', kata: 'Susun Kata', iqro: 'Iqro', hantu: 'Rumah Hantu Sarang', bayang: 'Tebak Bayangan', bendera: 'Tebak Bendera', ular: 'Ular Tangga', juragan: 'Juragan Nusantara' }[p.game.g] || 'Game'; if (p.game.kind === 'room') return '🎲 Ajakan main ' + n + ' (2–4 orang)'; return p.game.kind === 'result' ? '🏆 Hasil ' + n + ': ' + p.game.score + ' vs ' + p.game.vsScore : '🎮 Tantangan ' + n + ' · skor ' + p.game.score; }
    if (p.file) { const t = p.file.type || ''; const dd = p.file.dur ? ' (' + Math.floor(p.file.dur / 60) + ':' + String(Math.round(p.file.dur % 60)).padStart(2, '0') + ')' : ''; if (t.startsWith('video/')) return '🎬 Video' + dd; return t.startsWith('audio/') ? '🎤 Pesan suara' + (p.file.dur ? ' (' + Math.floor(p.file.dur / 60) + ':' + String(Math.round(p.file.dur % 60)).padStart(2, '0') + ')' : '') : /^coretan/.test(p.file.name) ? '🖍️ Coretan' : t.startsWith('image/') ? '📷 Foto' : '📎 ' + p.file.name; }
    const s = /^\[\[stk:(.+?)\|(.+?)\]\]$/.exec(p.text || '');
    return s ? s[1] + ' Stiker "' + s[2] + '"' : p.text || '';
  }
  // Penyimpanan sementara di memori (demo: sesi selalu baru)
  const MEM = new Map();
  async function idbGet(k) { return MEM.get(k); }
  async function idbSet(k, v) { MEM.set(k, v); }
  async function idbDel(k) { MEM.delete(k); }

  G.KC = { authKey, encKey, genKeys, wrapPriv, unwrapPriv, encryptJSON, decryptJSON, encryptFile, decryptFile, fingerprint, preview, idbGet, idbSet, idbDel, b64, unb64 };
})(self);
