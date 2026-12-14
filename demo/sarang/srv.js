/* Sarang · demo portofolio Kuro Loop.
   Server aplikasi asli (Express + socket.io) dijalankan di dalam browser dengan data dummy.
   Tidak ada data yang dikirim ke mana pun; semuanya hilang saat halaman ditutup. */
(function (G) {
  'use strict';
  // server demo selalu baru saat halaman dibuka, jadi sesi lama tidak berlaku
  try { localStorage.removeItem('token'); } catch (e) {}
  const MODS = {}, CACHE = {};
  const define = (name, fn) => { MODS[name] = fn; };
  const later = (f, ms) => G.setTimeout(f, ms || 0);
  const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  // ---------- util kecil ----------
  const rndHex = (n) => [...G.crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
  function h32(s, seed) { let h = seed >>> 0; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 2654435761); h = (h << 13) | (h >>> 19); } return (h >>> 0).toString(16).padStart(8, '0'); }
  const fakeHash = (s, n) => { let o = ''; for (let i = 0; o.length < n * 2; i++) o += h32(String(s), 0x9e3779b1 + i * 7919); return o.slice(0, n * 2); };
  const hexBuf = (hex) => ({ toString: (enc) => (enc === 'hex' || !enc ? hex : hex), length: hex.length / 2 });


  // enkripsi pesan dummy atas nama anggota lain (cache kunci per pasangan pengirim-penerima,
  // supaya tidak mencampuri cache KC milik akun yang sedang login)
  const PK = new Map();
  async function pairKeyFor(privName, priv, pub) {
    const id = privName + '>' + pub.x + '.' + pub.y;
    if (!PK.has(id)) PK.set(id, (async () => {
      const C = G.crypto.subtle;
      const pk = await C.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y }, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
      const bits = await C.deriveBits({ name: 'ECDH', public: pk }, priv, 256);
      const hk = await C.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
      return C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: new TextEncoder().encode('kc-pair-v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    })());
    return PK.get(id);
  }
  async function encJSON(privName, priv, recips, obj) {
    const C = G.crypto.subtle, raw = G.crypto.getRandomValues(new Uint8Array(32)), iv = G.crypto.getRandomValues(new Uint8Array(12));
    const b64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
    const ck = await C.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
    const ct = await C.encrypt({ name: 'AES-GCM', iv }, ck, new TextEncoder().encode(JSON.stringify(obj)));
    const keys = {};
    for (const [uid, pub] of Object.entries(recips)) {
      const iv2 = G.crypto.getRandomValues(new Uint8Array(12));
      keys[uid] = { iv: b64(iv2), k: b64(await C.encrypt({ name: 'AES-GCM', iv: iv2 }, await pairKeyFor(privName, priv, pub), raw)) };
    }
    return { v: 1, iv: b64(iv), ct: b64(ct), keys };
  }

  // ---------- shim modul Node ----------
  const cryptoShim = {
    randomBytes: (n) => hexBuf(rndHex(n)),
    scryptSync: (pw, salt, n) => hexBuf(fakeHash(pw + '|' + salt, n)),
    randomInt: (a, b) => { if (b === undefined) { b = a; a = 0; } return a + Math.floor(Math.random() * (b - a)); },
    createHash: () => { let s = ''; const o = { update: (x) => { s += String(x); return o; }, digest: () => fakeHash(s, 32) }; return o; },
    createSign: () => ({ update() { return this; }, sign: () => '' }),
  };
  const fsShim = {
    existsSync: () => false, mkdirSync() {}, writeFile: (f, d, cb) => cb && later(() => cb(null)), rename: (a, b, cb) => cb && later(cb),
    writeFileSync() {}, readFileSync() { throw new Error('ENOENT'); }, readdirSync: () => [], copyFileSync() {}, unlinkSync() {},
  };
  const pathShim = { join: (...p) => p.join('/').replace(/\/+/g, '/'), basename: (p) => String(p).split('/').pop(), extname: (p) => { const m = /\.[^./]*$/.exec(p); return m ? m[0] : ''; } };
  const webpushShim = { generateVAPIDKeys: () => ({ publicKey: 'demo', privateKey: 'demo' }), setVapidDetails() {}, sendNotification: () => Promise.resolve() };
  const procShim = { env: { FAMILY_CODE: 'sarang', FAMILY_GROUP: 'Keluarga Sarang' }, on() {}, exit() {} };

  // ---------- mini Express ----------
  function express() {
    const stack = [];
    const add = (method) => (p, ...fns) => {
      if (typeof p === 'function') { fns.unshift(p); p = null; }
      stack.push({ method, path: p, fns, keys: [], re: p ? new RegExp('^' + p.replace(/:(\w+)/g, (m, k) => '([^/]+)') + (method === 'USE' ? '(?:/|$)' : '/?$')) : null, keyNames: p ? (p.match(/:(\w+)/g) || []).map((k) => k.slice(1)) : [] });
      return app;
    };
    const app = { get: add('GET'), post: add('POST'), put: add('PUT'), patch: add('PATCH'), delete: add('DELETE'), use: add('USE'), set() {}, listen() {} };
    app.handle = (req, res) => {
      let i = 0, j = 0;
      const next = (err) => {
        if (res.done) return;
        while (i < stack.length) {
          const L = stack[i];
          if (L.method !== 'USE' && L.method !== req.method) { i++; j = 0; continue; }
          let m = null;
          if (L.re) { m = L.re.exec(req.path); if (!m) { i++; j = 0; continue; } }
          const fn = L.fns[j];
          if (!fn) { i++; j = 0; continue; }
          j++;
          const isErr = fn.length === 4;
          if (!!err !== isErr) continue;
          req.params = {}; L.keyNames.forEach((k, n) => (req.params[k] = decodeURIComponent(m[n + 1])));
          try { const r = isErr ? fn(err, req, res, next) : fn(req, res, next); if (r && r.catch) r.catch((e) => next(e)); } catch (e) { next(e); }
          return;
        }
        if (err) { console.error('[Sarang demo]', err); res.status(500).json({ error: String(err.message || err) }); }
        else res.status(404).json({ error: 'Tidak ditemukan' });
      };
      next();
    };
    return app;
  }
  express.json = () => (req, res, next) => next();
  express.static = () => (req, res, next) => next();

  function makeRes(resolve) {
    const res = { statusCode: 200, headers: {}, done: false,
      status(c) { res.statusCode = c; return res; },
      set(k, v) { res.headers[k] = v; return res; }, setHeader(k, v) { res.headers[k] = v; }, type() { return res; },
      json(o) { res.send(JSON.stringify(o === undefined ? null : o)); },
      send(body) { if (res.done) return; res.done = true; later(() => resolve(mkResponse(res.statusCode, body))); },
      redirect(u) { res.status(302).send(''); },
      end() { res.send(''); } };
    return res;
  }
  function mkResponse(status, body) {
    const isBuf = body instanceof ArrayBuffer;
    return { ok: status >= 200 && status < 300, status, headers: { get: () => null },
      json: async () => JSON.parse(isBuf ? new TextDecoder().decode(body) : body),
      text: async () => (isBuf ? new TextDecoder().decode(body) : String(body)),
      arrayBuffer: async () => (isBuf ? body.slice(0) : new TextEncoder().encode(String(body)).buffer),
      blob: async () => new Blob([body]) };
  }

  // ---------- multer (file terenkripsi disimpan di memori) ----------
  const FILES = {};
  function multer(opts) {
    const st = (opts && opts.storage) || {};
    return { single: (name) => async (req, res, next) => {
      const f = req._form && req._form.get(name);
      if (!f || typeof f === 'string') return next();
      const buf = await f.arrayBuffer();
      const fn = await new Promise((ok) => (st.filename ? st.filename(req, f, (e, n) => ok(n)) : ok(rndHex(16) + '.bin')));
      FILES[fn] = buf; req.file = { filename: fn, size: buf.byteLength };
      next();
    } };
  }
  multer.diskStorage = (o) => o;

  // ---------- socket.io (server + klien di halaman yang sama) ----------
  const ROOMS = {}; // room -> Set(serverSocket)
  const joinRoom = (s, r) => { (ROOMS[r] = ROOMS[r] || new Set()).add(s); s.rooms.add(r); };
  let sid = 0;
  class SrvSocket {
    constructor(io, auth, client) { this.io = io; this.id = 'sk' + (++sid) + rndHex(3); this.handshake = { auth: auth || {} }; this.rooms = new Set(); this.h = {}; this.client = client; joinRoom(this, this.id); }
    on(ev, fn) { (this.h[ev] = this.h[ev] || []).push(fn); }
    join(r) { joinRoom(this, r); }
    leave(r) { if (ROOMS[r]) ROOMS[r].delete(this); this.rooms.delete(r); }
    emit(ev, data) { if (this.client) this.client._recv(ev, data); }
    _fire(ev, data, ack) { (this.h[ev] || []).forEach((fn) => { try { fn(data, ack); } catch (e) { console.error('[Sarang demo]', e); } }); }
    disconnect() { this.rooms.forEach((r) => ROOMS[r] && ROOMS[r].delete(this)); this.rooms.clear(); this._fire('disconnect'); if (this.client) this.client._recv('disconnect'); }
  }
  const target = (rooms) => { const out = new Set(); rooms.forEach((r) => (ROOMS[r] || []).forEach((s) => out.add(s))); return out; };
  class Server {
    constructor() { this.mw = []; this.h = {}; this.sockets = { sockets: new Map() }; }
    use(fn) { this.mw.push(fn); }
    on(ev, fn) { (this.h[ev] = this.h[ev] || []).push(fn); }
    emit(ev, data) { this.sockets.sockets.forEach((s) => s.emit(ev, data)); }
    to(r) { const rooms = [r]; const b = { to: (x) => { rooms.push(x); return b; }, emit: (ev, data) => target(rooms).forEach((s) => s.emit(ev, data)), disconnectSockets: () => target(rooms).forEach((s) => s.disconnect()) }; return b; }
    in(r) { return this.to(r); }
    close() {}
    _connect(client, auth) {
      const s = new SrvSocket(this, auth, client);
      let k = 0;
      const step = (err) => {
        if (err) return client._recv('connect_error', { message: err.message });
        if (k < this.mw.length) return this.mw[k++](s, step);
        this.sockets.sockets.set(s.id, s);
        (this.h.connection || []).forEach((fn) => fn(s));
        client._recv('connect');
      };
      step();
      return s;
    }
  }
  let IO = null;
  const SIO = { Server: class extends Server { constructor() { super(); IO = this; } } };
  const httpShim = { createServer: () => ({ listen: (p, cb) => cb && later(cb), close: (cb) => cb && cb() }) };

  // klien socket.io untuk halaman
  class ClientSocket {
    constructor(opts) { this.h = {}; this.connected = false; this.id = null; this.auth = (opts && opts.auth) || {}; this.io = { on() {}, opts: {} }; READY.then(() => later(() => this.connect(), 60)); }
    connect() { if (this.srv) return this; this.srv = IO._connect(this, this.auth); this.id = this.srv.id; return this; }
    on(ev, fn) { (this.h[ev] = this.h[ev] || []).push(fn); return this; }
    off(ev, fn) { if (!fn) delete this.h[ev]; else this.h[ev] = (this.h[ev] || []).filter((x) => x !== fn); return this; }
    emit(ev, data, ack) {
      const srv = this.srv; if (!srv) return this;
      const d = clone(data);
      later(() => srv._fire(ev, d, typeof ack === 'function' ? (r) => later(() => ack(clone(r))) : undefined));
      if (ev === 'message:send') later(() => G.__SARANG_BOT && G.__SARANG_BOT(d), 900);
      return this;
    }
    _recv(ev, data) {
      if (ev === 'connect') this.connected = true;
      if (ev === 'disconnect') { this.connected = false; this.srv = null; }
      const d = clone(data);
      later(() => (this.h[ev] || []).slice().forEach((fn) => { try { fn(d); } catch (e) { console.error('[Sarang demo]', e); } }));
    }
    disconnect() { if (this.srv) this.srv.disconnect(); return this; }
    close() { return this.disconnect(); }
  }
  G.io = (opts) => new ClientSocket(opts);

  // ---------- require ----------
  const NODE = { express, http: httpShim, 'socket.io': SIO, multer, crypto: cryptoShim, fs: fsShim, path: pathShim, 'web-push': webpushShim };
  function req(name) {
    if (NODE[name]) return NODE[name];
    const k = name.replace(/^\.\//, '').replace(/\.js$/, '');
    if (CACHE[k]) return CACHE[k].exports;
    const module = { exports: {} }; CACHE[k] = module;
    MODS[k](req, module, module.exports, procShim);
    return module.exports;
  }
  // setInterval Node punya .unref()
  const sInt = (f, t) => { const id = G.setInterval(f, t); return { unref() {}, ref() {}, [Symbol.toPrimitive]: () => id }; };
  const sTo = (f, t) => { const id = G.setTimeout(f, t); return { unref() {}, ref() {}, [Symbol.toPrimitive]: () => id }; };
  G.__SARANG = { define, req, sInt, sTo, FILES, encJSON, get io() { return IO; } };

  // ---------- fetch palsu untuk /api, /files, /nagi ----------
  const realFetch = G.fetch ? G.fetch.bind(G) : null;
  let readyRes; const READY = new Promise((r) => (readyRes = r));
  G.__SARANG.ready = readyRes; G.__SARANG.READY = READY;
  G.fetch = async function (input, opts) {
    opts = opts || {};
    const url = typeof input === 'string' ? input : input.url;
    const u = new URL(url, 'http://sarang.demo/');
    if (u.pathname.startsWith('/api/') && url.startsWith('/')) {
      await READY;
      return handleApi(u, opts);
    }
    if (url.startsWith('/files/')) {
      const b = FILES[u.pathname.slice(7)];
      return b ? mkResponse(200, b) : mkResponse(404, '');
    }
    if (url.startsWith('/nagi/')) return realFetch ? realFetch('nagi/' + url.slice(6)) : mkResponse(404, '');
    return realFetch(input, opts);
  };
  function handleApi(u, opts) {
    return new Promise((resolve) => {
      const hdr = {}; Object.entries(opts.headers || {}).forEach(([k, v]) => (hdr[k.toLowerCase()] = v));
      const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
      let body = undefined;
      if (opts.body && !isForm) { try { body = JSON.parse(opts.body); } catch (e) { body = undefined; } }
      const reqo = { method: (opts.method || 'GET').toUpperCase(), path: u.pathname, url: u.pathname + u.search, originalUrl: u.pathname + u.search,
        query: Object.fromEntries(u.searchParams), headers: { host: 'sarang.demo', ...hdr }, body, _form: isForm ? opts.body : null, protocol: 'https', get: (k) => hdr[k.toLowerCase()] };
      later(() => G.__SARANG.app.handle(reqo, makeRes(resolve)), 20 + Math.random() * 60);
    });
  }
})(self);

self.__SARANG_KEYS = [{"username":"demo","name":"Rina (Mama)","avatar":"👩","password":"1fbffddbb21097b3bc992620612e03ce0baa0f2d193ab63b672ebed5eb63935b","pubKey":{"kty":"EC","crv":"P-256","x":"xY5H6WCl4Rcd9j_KBwHSjjPRCqb-hezW7n0km-tw_b8","y":"HITsG-Q-ZfxIC2NFIhw3_SHei_MxI1UmwA7op3RG7GI"},"encPriv":{"iv":"Y+8gdmvguWKg9Oy1","ct":"CupKXWCym0w95PgLrwJ5nOeQTQs+W+eRKiC+ztvOrL/waci7ExTGsX8pBR6fD9ogXDROlxY9ZnpRHNuzpEtfxzwKIggEb2qUti1qJ2CIHYXgsa5nY87VnbWUPt3b0opYilG82eZIQXbKui/vCOCLsGJ6NSHKES9oMx2RTA+D1YtWrUoy2tnc0s8gJ7enNOI1rYoOoouJzWAlccqiTXdsgj4vnuH/OPQ/+B5P3CIFI8BhMRqUiTgWQEdhxu4Ox6ip"},"priv":{"kty":"EC","x":"xY5H6WCl4Rcd9j_KBwHSjjPRCqb-hezW7n0km-tw_b8","y":"HITsG-Q-ZfxIC2NFIhw3_SHei_MxI1UmwA7op3RG7GI","crv":"P-256","d":"LAqSR8uVtq8KmhB4-28HYrUxlQDqRXZwJA6-jxqbj0U"}},{"username":"bima","name":"Bima (Papa)","avatar":"🧔","password":"d6db42888fe02792c545aee917ef0465844fbec2e126a15bd38c292673c34494","pubKey":{"kty":"EC","crv":"P-256","x":"TvsXejrqMT3g2ctLA3_jQskKbQJh6bothy6ziO5ZXCo","y":"8YFCcS8IoctVH705YGxlgEdkaui0hfjC6d7d1f24Tjg"},"encPriv":{"iv":"U29tnlo31e5C4ouw","ct":"v3ES1V72mPAfHEcXd8a4B9Ud2jA6KVl6s8/ERmi8J5suhZfkqWQo/FsHhkKdOpPxHlYUVDq47G9jCNUKigRPH8ax/YCqGDuviM0rrZ3AGKOzTh1Ki1IYrGlhEkElFq6/I4SZUW5IetXPAjhisGB2DPtGCidD+ramiOsVYqM71n2cVS5Ztyp5zUuAl43Es5SAmXKrWNCNqt48zTZGV+iE4Rcz8VdOWYPUa5EJo3J0Qwi1dzt0347WL7gEQ6NOVui3"},"priv":{"kty":"EC","x":"TvsXejrqMT3g2ctLA3_jQskKbQJh6bothy6ziO5ZXCo","y":"8YFCcS8IoctVH705YGxlgEdkaui0hfjC6d7d1f24Tjg","crv":"P-256","d":"Ak7TsAEKEPOugktR-I3qNs-3m_F-VkCk4WY3-v76ybY"}},{"username":"dafa","name":"Dafa","avatar":"👦","password":"7423b1a205f5d293be6ddbf32bbbd3ef55e32bef39c2413e4d7e49e1c817f970","pubKey":{"kty":"EC","crv":"P-256","x":"IjgVz9tc8ADBy7Byl6YhevNkuvULf10kjfGHEmGR52s","y":"M94SSZ85Xjz-cF1OtLP__IEpjGYmoM_BI1CY4DxMtzE"},"encPriv":{"iv":"ucm+ONl0Ks0n5T6Y","ct":"xwZov6+1k0LurAuPAaB1fmG6NhNzIXiu9nTGkMt5Vtd88NbBJ1VopkCvvPCoCnqYddlIuZHjhLJ7zxWJgf+WdI2N0ejtiVD0pGyi/E/a8Ey/4Q56qzHZ8k62IVTwIbGZd9fF2umlwfVTDV5gfqaNVeORzZSBpF1kRo1UPVTV0SxCZ11/vfo7dy3VT1J7qkTWqyn5mp8XvyaYPEHtbeCT7C5jGh8h0NtQM/GItnWGJME8HzB9mg45HwFYn2FBcOo8"},"priv":{"kty":"EC","x":"IjgVz9tc8ADBy7Byl6YhevNkuvULf10kjfGHEmGR52s","y":"M94SSZ85Xjz-cF1OtLP__IEpjGYmoM_BI1CY4DxMtzE","crv":"P-256","d":"0_23RYzWHrgP5qFBR3u2Na88d6ZyUrcrN-vzBeaesZo"}},{"username":"nayla","name":"Nayla","avatar":"👧","password":"9f1589b6a88d72f142315fa478d9a63c0272a7e0424472aa6f5dd39f0a64d080","pubKey":{"kty":"EC","crv":"P-256","x":"dly5VC710-oKRh9D-DnTB4Z26OEyAhuNy2cs5YsyRV4","y":"YBpKNnfyBbUguwggtFZsUOzhYANF8Uz1MMdHti6u_Mc"},"encPriv":{"iv":"g9KqdrvZ9DIDe26q","ct":"JEu2BU/6zIlJCdVV14GSrTKYiSGwtU2imzDH5KGTKnvN9jRjN3OS/Z+V5hVoa7QqgK25Ai58Nq9ZPlefEnNr/1QyrT4n/+dHiMg2OM5KVsW+cQQN9Zxvny0NGqZ+VR805KFyOUnicOHKWvT9ZFasvxMs1uklUBXX8O5O3NhGGzOzq7NJGFyf9DHqd4BMWSPkt1FmuHUoWO13/rdnoJDlZguXjVti8/s42mtRw5EaiaBER3duPFnbMcBsfKg16xoP"},"priv":{"kty":"EC","x":"dly5VC710-oKRh9D-DnTB4Z26OEyAhuNy2cs5YsyRV4","y":"YBpKNnfyBbUguwggtFZsUOzhYANF8Uz1MMdHti6u_Mc","crv":"P-256","d":"HykoBCEl09YySCuABvNWAKP5PjepgZxkvwZhAbA5mE8"}},{"username":"omalina","name":"Oma Lina","avatar":"👵","password":"8dcfde27f82b89c2a19ad8d8d4c6c9dfff3e91d3e5655dda0ba461539a2d840c","pubKey":{"kty":"EC","crv":"P-256","x":"Aj06gro39OKHDiJ_ixJB1xvoDecZIV88xjBkefi_Lqo","y":"ar9S1STnopPs2NA4BKJK1i73Cg8NDcvZdxRA6X1R6BE"},"encPriv":{"iv":"FFsGL1uIVqeszKS9","ct":"/SRLKTsa+wtuei9sMOptVdQcoMJlyFRyWHS+MbOuuRpaVdMMfUeXn5zj5dXJhyIUNhFPlldEmWrSwX0w3RnZT4ajNwM5SUUIg4WCRP0Lz47+MnFJSuUX8QJFL731uBt3uckrF3e4Pw/fjtD/lk/ORPQxD8jemicm+bWVA0unp8MKyoVJeVNT6EsZBhggJEKGbMq1JBR41ikH3KgJTEZzt1RdIYg4HE4PmOkn2tUw2oBue2ilNaOwJb9KltrmL+AC"},"priv":{"kty":"EC","x":"Aj06gro39OKHDiJ_ixJB1xvoDecZIV88xjBkefi_Lqo","y":"ar9S1STnopPs2NA4BKJK1i73Cg8NDcvZdxRA6X1R6BE","crv":"P-256","d":"vOL7umdn1X5CnlGmhSNa_bjX78vdC8S-6TQLRUPgt1Y"}}];
self.__SARANG.define('server', function (require, module, exports, process) { const setInterval = self.__SARANG.sInt, setTimeout = self.__SARANG.sTo, __dirname = '/app';
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const webpush = require('web-push');

const PORT = process.env.PORT || 3000;
const FAMILY_CODE = process.env.FAMILY_CODE || 'keluarga'; // ganti lewat env!
const FAMILY_GROUP = process.env.FAMILY_GROUP || 'Keluarga Kita';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, 'db.json');

// ---------- "database" JSON sederhana (cukup untuk keluarga) ----------
let db = { users: {}, chats: {}, messages: [], tokens: {}, push: {}, events: {}, scores: [] };
if (fs.existsSync(DB_FILE)) db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(DB_FILE + '.tmp', JSON.stringify(db), (e) => { if (!e) fs.rename(DB_FILE + '.tmp', DB_FILE, () => {}); }), 200);
}
const newId = () => crypto.randomBytes(8).toString('hex');
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');

// ---------- Web Push (VAPID) ----------
const VAPID_FILE = path.join(DATA_DIR, 'vapid.json');
let vapid = process.env.VAPID_PUBLIC && process.env.VAPID_PRIVATE ? { publicKey: process.env.VAPID_PUBLIC, privateKey: process.env.VAPID_PRIVATE } : null;
if (!vapid && fs.existsSync(VAPID_FILE)) vapid = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8'));
if (!vapid) { vapid = webpush.generateVAPIDKeys(); fs.writeFileSync(VAPID_FILE, JSON.stringify(vapid)); }
webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@sarang.demo', vapid.publicKey, vapid.privateKey);

let FCM = null; // notifikasi APK Android (fcm.js)
function pushTo(uid, payload) {
  if (FCM) FCM.send(uid, payload);
  const subs = db.push[uid] || [];
  subs.forEach((sub) => {
    webpush.sendNotification(sub, JSON.stringify(payload), { TTL: payload.t === 'call' ? 60 : 3600, urgency: 'high' }).catch((err) => {
      if (err.statusCode === 404 || err.statusCode === 410) {
        db.push[uid] = (db.push[uid] || []).filter((s) => s.endpoint !== sub.endpoint);
        save();
      }
    });
  });
}

// ---------- ICE (STUN/TURN) untuk telepon ----------
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
if (process.env.TURN_URL) ICE.push({ urls: process.env.TURN_URL.split(','), username: process.env.TURN_USER, credential: process.env.TURN_PASS });

// ---------- helpers ----------
const AVATARS = ['🐻','🐰','🦁','🐼','🐸','🦊','🐯','🐨','🐵','🐧','🐱','🐶','🦄','🐥','🐙','🐢',
  '🐹','🐭','🐮','🐷','🐔','🦉','🐝','🦋','🐞','🐬','🐳','🦈','🦒','🐘','🦘','🦥','🦦','🐊','🦖','🦕','🐲',
  '👦','👧','🧒','👨','👩','🧑','👴','👵','👶','🧔','🧕','👸','🤴','🦸‍♂️','🦸‍♀️','🧙‍♂️','🧚‍♀️','🧜‍♀️','👨‍🍳','👩‍🍳','👨‍🚀','👩‍🎓','👨‍💻','👩‍🔬','👮‍♂️','👷',
  '😀','😎','🤩','🥳','🤠','🤖','👽','👻','🎃','🤡','😺',
  '🍓','🍉','🍩','🍦','🧁','🌈','⭐','🌙','☀️','🌸','🌻','🍀','⚽','🎮','🎸','🚀'];
// pilihan tampilan profil (dicek supaya isinya aman)
const PROF = {
  bg: ['#FFD6E0','#FFE8A3','#C8F0D8','#CDEBFA','#E3D7FF','#FFD9B8','#F9F3E6','#FFB3C8','#9BE7C4','#7CCBF2','#B39AF0','#FFCB3D','#FF8A65','#4DB6AC'],
  frame: ['none','pelangi','emas','bintang','hati','bunga','api','es'],
  anim: ['none','loncat','goyang','denyut','putar','melayang','joget'],
  cover: ['langit','pantai','angkasa','taman','pelangi','malam','laut','salju','hutan','permen','kebun','kota'],
};
const sockets = {}; // userId -> Set(socket)
const isOnline = (uid) => !!(sockets[uid] && sockets[uid].size);
const isVisible = (uid) => !!sockets[uid] && [...sockets[uid]].some((s) => s.visible);
let isAdminFn = () => false;
const pubUser = (u) => ({
  id: u.id, username: u.username, name: u.name, avatar: u.avatar || AVATARS[parseInt(u.id.slice(0, 4), 16) % 16],
  admin: isAdminFn(u.id), removed: !!u.removed, oldKeys: u.oldKeys || [],
  bg: u.bg || null, frame: u.frame || 'none', anim: u.anim || 'none', cover: u.cover || 'langit', status: u.status || '',
  pubKey: u.pubKey || null, lastSeen: u.lastSeen || null, online: isOnline(u.id),
});
const selfUser = (u) => ({ ...pubUser(u), encPriv: u.encPriv || null });
const validJwk = (k) => k && k.kty === 'EC' && k.crv === 'P-256' && typeof k.x === 'string' && typeof k.y === 'string' && k.x.length < 100 && k.y.length < 100;
const validWrap = (w) => w && typeof w.iv === 'string' && typeof w.ct === 'string' && w.ct.length < 2000;

let io;
function ensureFamily(uid) {
  let g = Object.values(db.chats).find((c) => c.isFamily);
  if (!g) { g = { id: newId(), type: 'group', isFamily: true, name: FAMILY_GROUP, members: [], createdBy: uid || null }; db.chats[g.id] = g; }
  Object.keys(db.users).forEach((id) => { if (!db.users[id].removed && !g.members.includes(id)) g.members.push(id); });
  save();
  if (io) g.members.forEach((m) => io.to('u:' + m).emit('chat:new', chatFor(g, m)));
}
function chatFor(chat, uid) {
  const msgs = db.messages.filter((m) => m.chatId === chat.id);
  const last = msgs[msgs.length - 1] || null;
  const unread = msgs.filter((m) => m.from !== uid && !m.readBy.includes(uid)).length;
  return { ...chat, last, unread };
}

// ---------- app ----------
const app = express();
const server = http.createServer(app);
io = new Server(server, { maxHttpBufferSize: 2e6 });
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public'), { setHeaders: (res, p) => { if (p.endsWith('sw.js')) res.setHeader('Cache-Control', 'no-cache'); } }));
app.use('/files', express.static(UPLOAD_DIR, { maxAge: '30d' }));

function auth(req, res, next) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  const uid = db.tokens[t];
  if (!uid || !db.users[uid] || db.users[uid].removed) return res.status(401).json({ error: 'Belum login' });
  req.user = db.users[uid]; req.token = t;
  next();
}
function issueToken(userId) { const t = crypto.randomBytes(24).toString('hex'); db.tokens[t] = userId; save(); return t; }

// catatan: "password" yang diterima server adalah kunci-login turunan (PBKDF2 di HP), bukan password asli
app.post('/api/register', (req, res) => {
  const { username, name, password, code, avatar, pubKey, encPriv } = req.body || {};
  if (code !== (db.familyCode || FAMILY_CODE)) return res.status(403).json({ error: 'Kode keluarga salah' });
  if (!/^[a-z0-9_]{3,20}$/i.test(username || '')) return res.status(400).json({ error: 'Username 3-20 karakter (huruf/angka/_)' });
  if (!name || name.length > 40) return res.status(400).json({ error: 'Nama wajib diisi' });
  if (!password || password.length < 32) return res.status(400).json({ error: 'Password tidak valid' });
  if (!validJwk(pubKey) || !validWrap(encPriv)) return res.status(400).json({ error: 'Kunci enkripsi tidak valid' });
  if (Object.values(db.users).some((u) => u.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ error: 'Username sudah dipakai' });
  const salt = crypto.randomBytes(8).toString('hex');
  const user = { id: newId(), username: username.toLowerCase(), name, avatar: AVATARS.includes(avatar) ? avatar : undefined, salt, hash: hashPw(password, salt),
    pubKey: { kty: 'EC', crv: 'P-256', x: pubKey.x, y: pubKey.y }, encPriv: { iv: encPriv.iv, ct: encPriv.ct }, lastSeen: Date.now() };
  db.users[user.id] = user;
  ensureFamily(user.id);
  io.emit('presence', pubUser(user));
  res.json({ token: issueToken(user.id), user: selfUser(user) });
});
app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const u = Object.values(db.users).find((x) => x.username.toLowerCase() === String(username || '').toLowerCase());
  if (!u || hashPw(String(password || ''), u.salt) !== u.hash) return res.status(401).json({ error: 'Username atau password salah' });
  if (u.removed) return res.status(403).json({ error: 'Akun ini sudah dikeluarkan oleh admin keluarga' });
  res.json({ token: issueToken(u.id), user: selfUser(u) });
});
app.post('/api/logout', auth, (req, res) => { delete db.tokens[req.token]; save(); res.json({ ok: true }); });

app.get('/api/me', auth, (req, res) => res.json(selfUser(req.user)));
app.get('/api/avatars', (req, res) => res.json(AVATARS));
// TURN otomatis: Cloudflare (CF_TURN_KEY_ID + CF_TURN_API_TOKEN) atau metered.ca (METERED_APP + METERED_API_KEY)
let iceCache = null, iceAt = 0;
async function fetchTurn() {
  const { CF_TURN_KEY_ID, CF_TURN_API_TOKEN, METERED_APP, METERED_API_KEY } = process.env;
  if (CF_TURN_KEY_ID && CF_TURN_API_TOKEN) {
    const base = `https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(CF_TURN_KEY_ID)}/credentials/`;
    const opt = { method: 'POST', headers: { Authorization: 'Bearer ' + CF_TURN_API_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: 86400 }) };
    let r = await fetch(base + 'generate-ice-servers', opt);
    if (!r.ok) r = await fetch(base + 'generate', opt);
    if (!r.ok) throw new Error('Cloudflare TURN ' + r.status);
    let list = (await r.json()).iceServers;
    list = Array.isArray(list) ? list : [list];
    // browser memblokir port 53
    return list.map((s) => ({ ...s, urls: [].concat(s.urls).filter((u) => !/:53(\?|$)/.test(u)) })).filter((s) => s.urls.length);
  }
  if (METERED_APP && METERED_API_KEY) {
    const r = await fetch(`https://${METERED_APP}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(METERED_API_KEY)}`);
    const list = await r.json();
    if (!Array.isArray(list)) throw new Error('respon metered tidak valid');
    return list;
  }
  return [];
}
app.get('/api/ice', auth, async (req, res) => {
  if (iceCache && Date.now() - iceAt < 3600e3) return res.json(iceCache);
  try {
    const turn = await fetchTurn();
    iceCache = [...ICE, ...turn]; iceAt = Date.now();
    res.json(iceCache);
  } catch (e) { console.warn('TURN gagal:', e.message); res.json(ICE); }
});
app.patch('/api/me', auth, (req, res) => {
  const { avatar, name, status } = req.body || {};
  if (avatar && AVATARS.includes(avatar)) req.user.avatar = avatar;
  for (const k of Object.keys(PROF)) if (req.body && req.body[k] !== undefined && PROF[k].includes(req.body[k])) req.user[k] = req.body[k];
  if (typeof status === 'string') req.user.status = status.trim().slice(0, 60);
  if (name && String(name).trim().length <= 40) req.user.name = String(name).trim();
  save();
  io.emit('presence', pubUser(req.user));
  res.json(selfUser(req.user));
});
app.get('/api/users', auth, (req, res) => res.json(Object.values(db.users).map(pubUser)));

app.get('/api/push/key', (req, res) => res.json({ key: vapid.publicKey }));
app.post('/api/push/subscribe', auth, (req, res) => {
  const sub = req.body;
  if (!sub || typeof sub.endpoint !== 'string' || !sub.keys) return res.status(400).json({ error: 'Langganan tidak valid' });
  // satu endpoint hanya milik satu user
  Object.keys(db.push).forEach((uid) => (db.push[uid] = db.push[uid].filter((s) => s.endpoint !== sub.endpoint)));
  (db.push[req.user.id] = db.push[req.user.id] || []).push({ endpoint: sub.endpoint, keys: sub.keys });
  save();
  res.json({ ok: true });
});
app.post('/api/push/unsubscribe', auth, (req, res) => {
  const ep = req.body && req.body.endpoint;
  db.push[req.user.id] = (db.push[req.user.id] || []).filter((s) => ep && s.endpoint !== ep);
  save();
  res.json({ ok: true });
});

app.get('/api/chats', auth, (req, res) => {
  res.json(Object.values(db.chats).filter((c) => c.members.includes(req.user.id)).map((c) => chatFor(c, req.user.id)));
});
app.post('/api/chats', auth, (req, res) => {
  const { type, members, name } = req.body || {};
  const me = req.user.id;
  const mem = [...new Set([me, ...(members || [])])].filter((id) => db.users[id]);
  if (type === 'dm') {
    if (mem.length !== 2) return res.status(400).json({ error: 'DM harus 2 orang' });
    const ex = Object.values(db.chats).find((c) => c.type === 'dm' && c.members.length === 2 && mem.every((m) => c.members.includes(m)));
    if (ex) return res.json(chatFor(ex, me));
  } else if (!name || mem.length < 2) return res.status(400).json({ error: 'Grup butuh nama dan minimal 2 anggota' });
  const chat = { id: newId(), type: type === 'dm' ? 'dm' : 'group', name: type === 'dm' ? null : String(name).slice(0, 40), members: mem, createdBy: me };
  db.chats[chat.id] = chat;
  save();
  mem.forEach((uid) => io.to('u:' + uid).emit('chat:new', chatFor(chat, uid)));
  res.json(chatFor(chat, me));
});
app.get('/api/chats/:id/messages', auth, (req, res) => {
  const chat = db.chats[req.params.id];
  if (!chat || !chat.members.includes(req.user.id)) return res.status(404).json({ error: 'Chat tidak ada' });
  res.json(db.messages.filter((m) => m.chatId === chat.id).slice(-2000));
});
// server tidak tahu isi lampiran (terenkripsi) — HP yang menyaring mana yang foto
app.get('/api/album', auth, (req, res) => {
  const mine = new Set(Object.values(db.chats).filter((c) => c.members.includes(req.user.id)).map((c) => c.id));
  res.json(db.messages.filter((m) => mine.has(m.chatId) && m.hasFile && m.enc).slice(-400).reverse());
});

// ---------- kalender keluarga (judul terenkripsi; server hanya tahu tanggal untuk pengingat) ----------
const REMIND = ['none', 'h0', 'h1', 'd1', 'd1h0'];
const validEvent = (b) => b && validEnv(b.enc) && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && (!b.time || /^\d{2}:\d{2}$/.test(b.time)) &&
  Number.isFinite(+b.tz) && Math.abs(+b.tz) <= 900 && ['none', 'yearly'].includes(b.repeat) && REMIND.includes(b.remind);
const pubEvent = (e) => ({ id: e.id, from: e.from, enc: e.enc, date: e.date, time: e.time || null, tz: e.tz, repeat: e.repeat, remind: e.remind, createdAt: e.createdAt });
const evFields = (b) => ({ enc: { v: 1, iv: b.enc.iv, ct: b.enc.ct, keys: b.enc.keys }, date: b.date, time: b.time || null, tz: +b.tz, repeat: b.repeat, remind: b.remind });
app.get('/api/events', auth, (req, res) => res.json(Object.values(db.events).map(pubEvent)));
app.post('/api/events', auth, (req, res) => {
  if (!validEvent(req.body)) return res.status(400).json({ error: 'Data acara tidak valid' });
  const e = { id: newId(), from: req.user.id, ...evFields(req.body), createdAt: Date.now(), sent: [] };
  db.events[e.id] = e; save();
  io.emit('event:update', { event: pubEvent(e) });
  res.json(pubEvent(e));
});
app.put('/api/events/:id', auth, (req, res) => {
  const e = db.events[req.params.id];
  if (!e) return res.status(404).json({ error: 'Acara tidak ada' });
  if (e.from !== req.user.id) return res.status(403).json({ error: 'Hanya pembuat acara yang bisa mengubah' });
  if (!validEvent(req.body)) return res.status(400).json({ error: 'Data acara tidak valid' });
  Object.assign(e, evFields(req.body)); e.sent = [];
  save(); io.emit('event:update', { event: pubEvent(e) });
  res.json(pubEvent(e));
});
app.delete('/api/events/:id', auth, (req, res) => {
  const e = db.events[req.params.id];
  if (!e) return res.status(404).json({ error: 'Acara tidak ada' });
  if (e.from !== req.user.id) return res.status(403).json({ error: 'Hanya pembuat acara yang bisa menghapus' });
  delete db.events[e.id]; save();
  io.emit('event:update', { deleted: e.id });
  res.json({ ok: true });
});

// ---------- skor game keluarga ----------
const REACTS = ['❤️', '😂', '👍', '😮', '😢', '🙏', '🔥', '🎉', '👏', '🥰', '😡', '💯'];
const GAMES = ['hewan', 'kata', 'iqro', 'hantu', 'bayang', 'bendera'];
// 🐉 peliharaan keluarga (Nagi si Naga Sarang)
require('./pet')({ app, io, db, save, auth, pushTo });
FCM = require('./fcm')({ app, db, save, auth });
// 👑 admin keluarga, lupa password, backup Google Drive
isAdminFn = require('./admin')({ app, io, db, save, auth, pubUser, selfUser, hashPw, issueToken, validJwk, validWrap, emitToChat, chatFor, DATA_DIR, UPLOAD_DIR, DB_FILE, getCode: () => db.familyCode || FAMILY_CODE }).isAdmin;
// 💰 keuangan keluarga (dashboard dari Google Sheet, khusus akun yang diizinkan admin)
require('./keuangan')({ app, db, save, auth, pubUser, isAdmin: (id) => isAdminFn(id) });

app.get('/api/scores', auth, (req, res) => {
  const since = Date.now() - 40 * 864e5;
  res.json(db.scores.filter((x) => x.ts >= since));
});
app.post('/api/scores', auth, (req, res) => {
  const { g, score, level } = req.body || {};
  if (!GAMES.includes(g) || !Number.isInteger(score) || score < 0 || score > 200) return res.status(400).json({ error: 'Skor tidak valid' });
  const row = { id: newId(), uid: req.user.id, g, score, level: ['mudah', 'sedang', 'sulit'].includes(level) ? level : null, ts: Date.now() };
  db.scores.push(row); if (db.scores.length > 5000) db.scores = db.scores.slice(-5000);
  save(); io.emit('scores:update', row);
  res.json(row);
});
// tolak panggilan langsung dari tombol notifikasi (tanpa membuka aplikasi)
app.post('/api/call/decline', auth, (req, res) => {
  const c = calls[req.body && req.body.callId];
  if (c) declineCall(c, req.user.id);
  res.json({ ok: true });
});

const upload = multer({
  storage: multer.diskStorage({ destination: UPLOAD_DIR, filename: (req, file, cb) => cb(null, newId() + newId() + '.bin') }),
  limits: { fileSize: 62 * 1024 * 1024 },
});
app.post('/api/upload', auth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File kosong' });
  res.json({ url: '/files/' + req.file.filename, size: req.file.size });
});
app.use((err, req, res, next) => res.status(400).json({ error: err.message || 'Error' }));

// ---------- realtime ----------
io.use((socket, next) => {
  const uid = db.tokens[socket.handshake.auth && socket.handshake.auth.token];
  if (!uid || !db.users[uid] || db.users[uid].removed) return next(new Error('unauthorized'));
  socket.userId = uid;
  next();
});
function emitToChat(chat, event, payload) { chat.members.forEach((uid) => io.to('u:' + uid).emit(event, payload)); }
// permainan bareng 2–4 orang (Ular Tangga)
const multi = require('./rooms')({ io, db, save, newId, emitToChat, pubUser });
function validEnv(e) {
  if (!e || typeof e.iv !== 'string' || typeof e.ct !== 'string' || typeof e.keys !== 'object') return false;
  return JSON.stringify(e).length < 400000;
}

// panggilan aktif
const calls = {};
function callInfo(c) {
  const chat = db.chats[c.chatId], u = db.users[c.from];
  return { callId: c.id, chatId: c.chatId, video: c.video, from: c.from, fromName: u.name, fromAv: pubUser(u).avatar, isGroup: chat.type === 'group', chatName: chat.type === 'group' ? chat.name : null };
}
function endCall(c) {
  if (!calls[c.id]) return;
  clearTimeout(c.timer);
  delete calls[c.id];
  const chat = db.chats[c.chatId];
  emitToChat(chat, 'call:end', { callId: c.id });
  // ganti notifikasi dering di HP yang tertutup: "tak terjawab" atau tutup saja
  const caller = db.users[c.from];
  chat.members.filter((m) => m !== c.from && !isVisible(m)).forEach((m) => {
    if (!c.answeredAt && !c.declined.has(m)) pushTo(m, { t: 'missed', callId: c.id, chatId: c.chatId, video: c.video, fromName: caller.name, fromAv: pubUser(caller).avatar, isGroup: chat.type === 'group', chatName: chat.type === 'group' ? chat.name : null });
    else pushTo(m, { t: 'callend', callId: c.id });
  });
  const msg = { id: newId(), chatId: c.chatId, from: c.from, sys: 'call', video: c.video, missed: !c.answeredAt,
    dur: c.answeredAt ? Math.round((Date.now() - c.answeredAt) / 1000) : 0, ts: Date.now(),
    readBy: c.answeredAt ? [...chat.members] : [c.from], deliveredTo: [...chat.members] };
  db.messages.push(msg);
  save();
  emitToChat(chat, 'message:new', msg);
}
function declineCall(c, uid) {
  if (!db.chats[c.chatId].members.includes(uid)) return;
  c.declined.add(uid);
  io.to('u:' + uid).emit('call:handled', { callId: c.id });
  c.parts.forEach((u, sid) => io.to(sid).emit('call:declined', { callId: c.id, uid }));
  const others = db.chats[c.chatId].members.filter((m) => m !== c.from);
  if (!c.answeredAt && others.every((m) => c.declined.has(m))) endCall(c);
}
function leaveCall(socket) {
  const c = calls[socket.callId];
  socket.callId = null;
  if (!c || !c.parts.has(socket.id)) return;
  c.parts.delete(socket.id);
  c.parts.forEach((u, sid) => io.to(sid).emit('call:left', { callId: c.id, sid: socket.id }));
  if (c.parts.size === 0 || (c.answeredAt && c.parts.size <= 1)) endCall(c);
}

io.on('connection', (socket) => {
  const uid = socket.userId;
  socket.join('u:' + uid);
  multi.attach(socket, uid);
  socket.visible = true;
  (sockets[uid] = sockets[uid] || new Set()).add(socket);
  io.emit('presence', pubUser(db.users[uid]));

  // pesan tertunda -> terkirim
  const delivered = [];
  db.messages.forEach((m) => {
    const chat = db.chats[m.chatId];
    if (chat && chat.members.includes(uid) && m.from !== uid && !m.deliveredTo.includes(uid)) { m.deliveredTo.push(uid); delivered.push(m); }
  });
  if (delivered.length) {
    save();
    const byChat = {};
    delivered.forEach((m) => (byChat[m.chatId] = byChat[m.chatId] || []).push(m.id));
    Object.entries(byChat).forEach(([chatId, ids]) => emitToChat(db.chats[chatId], 'msg:delivered', { chatId, userId: uid, ids }));
  }
  // panggilan yang sedang berdering untuk user ini
  Object.values(calls).forEach((c) => {
    const chat = db.chats[c.chatId];
    if (chat.members.includes(uid) && c.from !== uid && !c.answeredAt && !c.declined.has(uid)) socket.emit('call:ring', callInfo(c));
  });

  socket.on('vis', (v) => { socket.visible = !!v; });

  socket.on('message:send', (data, ack) => {
    const chat = db.chats[data && data.chatId];
    if (!chat || !chat.members.includes(uid)) return ack && ack({ error: 'Chat tidak valid' });
    if (!validEnv(data.enc)) return ack && ack({ error: 'Pesan harus terenkripsi' });
    const msg = {
      id: newId(), chatId: chat.id, from: uid, enc: { v: 1, iv: data.enc.iv, ct: data.enc.ct, keys: data.enc.keys }, hasFile: !!data.hasFile, ts: Date.now(),
      readBy: [uid], deliveredTo: [uid, ...chat.members.filter((m) => m !== uid && isOnline(m))],
    };
    db.messages.push(msg);
    save();
    emitToChat(chat, 'message:new', msg);
    ack && ack({ ok: true, id: msg.id });
    // push ke anggota yang tidak sedang membuka aplikasi — isi tetap terenkripsi
    const sender = db.users[uid];
    chat.members.filter((m) => m !== uid && !isVisible(m)).forEach((m) => {
      const k = msg.enc.keys[m];
      const payload = { t: 'msg', chatId: chat.id, isGroup: chat.type === 'group', chatName: chat.type === 'group' ? chat.name : null,
        from: uid, fromName: sender.name, fromAv: pubUser(sender).avatar, senderPub: sender.pubKey, hasFile: msg.hasFile,
        env: k ? { iv: msg.enc.iv, ct: msg.enc.ct, keys: { [m]: k } } : null };
      if (JSON.stringify(payload).length > 3000 && payload.env) delete payload.env.ct; // terlalu panjang -> "Pesan baru"
      pushTo(m, payload);
    });
  });

  socket.on('message:edit', ({ id, enc } = {}, ack) => {
    const m = db.messages.find((x) => x.id === id);
    if (!m || m.from !== uid || m.sys || m.deleted || m.hasFile) return ack && ack({ error: 'Pesan ini tidak bisa diedit' });
    if (!validEnv(enc)) return ack && ack({ error: 'Pesan harus terenkripsi' });
    m.enc = { v: 1, iv: enc.iv, ct: enc.ct, keys: enc.keys }; m.edited = Date.now();
    save(); emitToChat(db.chats[m.chatId], 'message:update', m);
    ack && ack({ ok: true });
  });
  // reaksi emoji ke pesan (hanya emoji dari daftar, satu reaksi per orang per pesan)
  socket.on('message:react', ({ id, emoji } = {}, ack) => {
    const m = db.messages.find((x) => x.id === id), chat = m && db.chats[m.chatId];
    if (!m || m.sys || m.deleted || !chat || !chat.members.includes(uid)) return ack && ack({ error: 'Tidak bisa diberi reaksi' });
    if (emoji && !REACTS.includes(emoji)) return ack && ack({ error: 'Emoji tidak dikenal' });
    m.reacts = m.reacts || {};
    const added = emoji && m.reacts[uid] !== emoji;
    if (added) m.reacts[uid] = emoji; else delete m.reacts[uid];
    save(); emitToChat(chat, 'message:react', { id, chatId: m.chatId, reacts: m.reacts, by: uid, emoji: added ? emoji : null });
    if (added && m.from !== uid && !isVisible(m.from)) {
      const u = db.users[uid];
      pushTo(m.from, { t: 'react', chatId: m.chatId, emoji, fromName: u.name, fromAv: pubUser(u).avatar, isGroup: chat.type === 'group', chatName: chat.type === 'group' ? chat.name : null });
    }
    ack && ack({ ok: true });
  });

  socket.on('message:delete', ({ id } = {}, ack) => {
    const m = db.messages.find((x) => x.id === id);
    if (!m || m.from !== uid || m.sys) return ack && ack({ error: 'Pesan ini tidak bisa dihapus' });
    m.enc = null; m.hasFile = false; m.deleted = Date.now();
    save(); emitToChat(db.chats[m.chatId], 'message:update', m);
    ack && ack({ ok: true });
  });

  socket.on('chat:read', ({ chatId } = {}) => {
    const chat = db.chats[chatId];
    if (!chat || !chat.members.includes(uid)) return;
    const ids = [];
    db.messages.forEach((m) => {
      if (m.chatId === chatId && m.from !== uid && !m.readBy.includes(uid)) {
        m.readBy.push(uid);
        if (!m.deliveredTo.includes(uid)) m.deliveredTo.push(uid);
        ids.push(m.id);
      }
    });
    if (ids.length) { save(); emitToChat(chat, 'chat:read', { chatId, userId: uid, ids }); }
  });

  socket.on('typing', ({ chatId, typing } = {}) => {
    const chat = db.chats[chatId];
    if (!chat || !chat.members.includes(uid)) return;
    chat.members.filter((m) => m !== uid).forEach((m) => io.to('u:' + m).emit('typing', { chatId, userId: uid, typing: !!typing }));
  });

  // ---------- telepon / video call (signaling WebRTC) ----------
  socket.on('call:start', ({ chatId, video } = {}, ack) => {
    const chat = db.chats[chatId];
    if (!chat || !chat.members.includes(uid)) return ack && ack({ error: 'Chat tidak valid' });
    const ex = Object.values(calls).find((c) => c.chatId === chatId);
    if (ex) return ack && ack({ callId: ex.id, video: ex.video, existing: true });
    if (socket.callId) leaveCall(socket);
    const c = { id: newId(), chatId, video: !!video, from: uid, parts: new Map([[socket.id, uid]]), declined: new Set(), answeredAt: null };
    calls[c.id] = c;
    socket.callId = c.id;
    ack && ack({ callId: c.id, video: c.video });
    const info = callInfo(c);
    chat.members.filter((m) => m !== uid).forEach((m) => {
      io.to('u:' + m).emit('call:ring', info);
      if (!isVisible(m)) pushTo(m, { t: 'call', ...info });
    });
    c.timer = setTimeout(() => { if (!c.answeredAt) endCall(c); }, 45000);
  });
  socket.on('call:join', ({ callId } = {}, ack) => {
    const c = calls[callId];
    if (!c || !db.chats[c.chatId].members.includes(uid)) return ack && ack({ error: 'Panggilan sudah selesai' });
    if (socket.callId && socket.callId !== callId) leaveCall(socket);
    const peers = [...c.parts].map(([sid, u]) => ({ sid, uid: u }));
    c.parts.set(socket.id, uid);
    socket.callId = callId;
    if (!c.answeredAt) { c.answeredAt = Date.now(); clearTimeout(c.timer); }
    io.to('u:' + uid).emit('call:handled', { callId, sid: socket.id }); // hentikan dering di perangkat lain
    ack && ack({ ok: true, peers, video: c.video, chatId: c.chatId });
    peers.forEach((p) => io.to(p.sid).emit('call:joined', { callId, sid: socket.id, uid }));
  });
  socket.on('call:decline', ({ callId } = {}) => { const c = calls[callId]; if (c) declineCall(c, uid); });
  socket.on('rtc:signal', ({ callId, to, data } = {}) => {
    const c = calls[callId];
    if (!c || !c.parts.has(socket.id) || !c.parts.has(to)) return;
    io.to(to).emit('rtc:signal', { callId, from: socket.id, uid, data });
  });
  socket.on('call:leave', () => leaveCall(socket));

  socket.on('disconnect', () => {
    leaveCall(socket);
    sockets[uid].delete(socket);
    if (!sockets[uid].size) { db.users[uid].lastSeen = Date.now(); save(); }
    io.emit('presence', pubUser(db.users[uid]));
  });
});

// ---------- pengingat acara ----------
function occStart(date, year, time, tz) {
  const [, m, d] = date.split('-').map(Number), [hh, mm] = time ? time.split(':').map(Number) : [0, 0];
  return Date.UTC(year, m - 1, d, hh, mm) + tz * 60000; // tz = getTimezoneOffset() pembuat (WIB = -420)
}
function reminders(e, now) {
  const out = [], y0 = +e.date.slice(0, 4), yNow = new Date(now - e.tz * 60000).getUTCFullYear();
  const years = e.repeat === 'yearly' ? [yNow - 1, yNow, yNow + 1].filter((y) => y >= y0) : [y0];
  const codes = e.remind === 'd1h0' ? ['d1', 'h0'] : e.remind === 'none' ? [] : [e.remind];
  years.forEach((y) => {
    const start = occStart(e.date, y, e.time, e.tz), day = occStart(e.date, y, null, e.tz);
    codes.forEach((c) => {
      const at = c === 'h0' ? (e.time ? start : day + 7 * 3600e3)
        : c === 'h1' ? (e.time ? start - 3600e3 : day + 6 * 3600e3)
        : (e.time ? start - 24 * 3600e3 : day - 17 * 3600e3); // d1: kemarinnya jam 07.00
      out.push({ key: y + ':' + c, at, code: c, year: y });
    });
  });
  return out;
}
function fireReminders() {
  const now = Date.now(), fam = Object.values(db.chats).find((c) => c.isFamily);
  if (!fam) return;
  Object.values(db.events).forEach((e) => {
    e.sent = e.sent || [];
    reminders(e, now).forEach((r) => {
      if (now < r.at || now - r.at > 6 * 3600e3 || e.sent.includes(r.key)) return;
      e.sent.push(r.key); e.sent = e.sent.slice(-20);
      const whenText = { h0: 'Hari ini', h1: '1 jam lagi', d1: 'Besok' }[r.code] + (e.time && r.code !== 'h1' ? ' pukul ' + e.time : '');
      const msg = { id: newId(), chatId: fam.id, from: e.from, sys: 'event', eventId: e.id, enc: e.enc, year: r.year, whenText, ts: now,
        readBy: [], deliveredTo: fam.members.filter(isOnline) };
      db.messages.push(msg);
      emitToChat(fam, 'message:new', msg);
      const creator = db.users[e.from];
      fam.members.filter((m) => !isVisible(m)).forEach((m) => {
        const k = e.enc.keys[m];
        pushTo(m, { t: 'event', chatId: fam.id, whenText, senderPub: creator && creator.pubKey, env: k ? { iv: e.enc.iv, ct: e.enc.ct, keys: { [m]: k } } : null });
      });
      save();
    });
  });
}
setInterval(fireReminders, 30000);
setTimeout(fireReminders, 5000);

if (Object.keys(db.users).length) ensureFamily();
// matikan dengan rapi saat Railway mengganti versi (SIGTERM): simpan data dulu, lalu keluar normal
function shutdown(sig) {
    try { clearTimeout(saveTimer); fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch (e) { console.error('gagal simpan', e); }
  io.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

globalThis.__SRV = { db, save, newId, sockets, emitToChat, chatFor, pubUser, ensureFamily, app };
server.listen(PORT, () => console.log(`Sarang jalan di http://localhost:${PORT}  (kode keluarga: ${FAMILY_CODE})`));

});
self.__SARANG.define('pet', function (require, module, exports, process) { const setInterval = self.__SARANG.sInt, setTimeout = self.__SARANG.sTo, __dirname = '/app';
// 🐉 Nagi si Naga Sarang — peliharaan bersama satu keluarga (mirip Pou).
// Kebutuhan berkurang seiring waktu; dirawat dengan makan, mandi, main, dan tidur.
// Semua hitungan (koin, XP, level) di server supaya adil.
const MAXLV = 50;
const xpNeed = (lv) => 100 + 20 * (lv - 1); // XP untuk naik dari lv ke lv+1
const DAILY_XP = 800;
const FOODS = {
  nasi: { n: 'Nasi', e: '🍚', c: 5, h: 15 }, apel: { n: 'Apel', e: '🍎', c: 4, h: 10 }, pisang: { n: 'Pisang', e: '🍌', c: 4, h: 10, f: 2 },
  mie: { n: 'Mie', e: '🍜', c: 10, h: 25 }, ayam: { n: 'Ayam goreng', e: '🍗', c: 12, h: 30 }, semangka: { n: 'Semangka', e: '🍉', c: 7, h: 18 },
  susu: { n: 'Susu', e: '🥛', c: 6, h: 12, en: 6 }, kue: { n: 'Kue', e: '🍰', c: 15, h: 20, f: 10 }, permen: { n: 'Permen', e: '🍬', c: 3, h: 5, f: 6, cl: -5 },
  sambal: { n: 'Sambal', e: '🌶️', c: 8, h: 6, f: 15 }, sate: { n: 'Sate', e: '🍢', c: 14, h: 28 }, martabak: { n: 'Martabak', e: '🥞', c: 18, h: 35, f: 5 },
};
// 100 barang toko: slot head (kepala), face (wajah/pipi), neck (leher), back (bawaan), bg (latar)
const I = (slot, list) => list.map(([k, n, e, c, lv, x]) => [k, { n, e, c, slot, ...(lv ? { lv } : {}), ...(x || {}) }]);
const ITEMS = Object.fromEntries([
  ...I('head', [['topi', 'Topi', '🧢', 30], ['tinggi', 'Topi tinggi', '🎩', 50], ['pita', 'Pita', '🎀', 25], ['bunga', 'Bunga', '🌸', 20], ['koboi', 'Topi koboi', '🤠', 60, 5],
    ['mahkota', 'Mahkota', '👑', 150, 10], ['pantai', 'Topi pantai', '👒', 35], ['helm', 'Helm penyelamat', '⛑️', 70, 8], ['helmt', 'Helm tentara', '🪖', 80, 12], ['toga', 'Topi toga', '🎓', 90, 15],
    ['semanggi', 'Daun semanggi', '🍀', 15], ['matahari', 'Bunga matahari', '🌻', 25], ['kembang', 'Kembang sepatu', '🌺', 25], ['stroberi', 'Stroberi', '🍓', 15], ['ceri', 'Ceri', '🍒', 15],
    ['kupu', 'Kupu-kupu', '🦋', 30], ['anakayam', 'Anak ayam', '🐤', 35], ['katak', 'Teman katak', '🐸', 40, 3], ['pelangi', 'Pelangi', '🌈', 110, 20], ['bintang', 'Bintang', '⭐', 90, 18],
    ['bulan', 'Bulan sabit', '🌙', 120, 22], ['api', 'Kobaran api', '🔥', 140, 25], ['petir', 'Petir', '⚡', 160, 30], ['berlian', 'Berlian', '💎', 220, 35], ['planet', 'Planet', '🪐', 260, 40],
    ['labu', 'Labu', '🎃', 30], ['jamur', 'Jamur', '🍄', 20], ['cupcake', 'Kue mangkok', '🧁', 25], ['pinata', 'Piñata', '🪅', 55, 6], ['unicorn', 'Tanduk unicorn', '🦄', 180, 28]]),
  ...I('face', [['kacamata', 'Kacamata hitam', '🕶️', 40], ['kacabaca', 'Kacamata baca', '👓', 30], ['renang', 'Kacamata renang', '🥽', 45, 4], ['topeng', 'Topeng', '🎭', 55, 6],
    ['shati', 'Stiker hati', '💖', 15, 0, { pos: 'cheek' }], ['sbintang', 'Stiker bintang', '⭐', 15, 0, { pos: 'cheek' }], ['sbunga', 'Stiker bunga', '🌼', 15, 0, { pos: 'cheek' }],
    ['sdaun', 'Stiker daun', '🍀', 15, 0, { pos: 'cheek' }], ['skilau', 'Stiker kilau', '✨', 20, 0, { pos: 'cheek' }], ['spusing', 'Stiker pusing', '💫', 20, 0, { pos: 'cheek' }],
    ['spelangi', 'Stiker pelangi', '🌈', 25, 5, { pos: 'cheek' }], ['starget', 'Stiker target', '🎯', 20, 0, { pos: 'cheek' }], ['spermen', 'Stiker permen', '🍬', 15, 0, { pos: 'cheek' }],
    ['skupu', 'Stiker kupu-kupu', '🦋', 25, 0, { pos: 'cheek' }], ['smusik', 'Stiker musik', '🎵', 20, 0, { pos: 'cheek' }]]),
  ...I('neck', [['syal', 'Syal', '🧣', 35], ['pitaleher', 'Pita leher', '🎗️', 20], ['tasbih', 'Tasbih', '📿', 40], ['medali', 'Medali', '🏅', 60, 5], ['emas', 'Medali emas', '🥇', 120, 15],
    ['lencana', 'Lencana', '🎖️', 80, 10], ['dasi', 'Dasi', '👔', 45], ['rompi', 'Rompi oranye', '🦺', 55], ['lonceng', 'Lonceng', '🔔', 30], ['cincin', 'Kalung cincin', '💍', 90, 20],
    ['jimat', 'Jimat', '🪬', 70, 18], ['kalungbunga', 'Kalung bunga', '🌺', 50], ['kerang', 'Kalung kerang', '🐚', 40], ['kunci', 'Kalung kunci', '🔑', 35], ['roset', 'Roset juara', '🏵️', 45]]),
  ...I('back', [['ransel', 'Ransel', '🎒', 45], ['balon', 'Balon', '🎈', 20], ['gitar', 'Gitar', '🎸', 80, 15], ['bola', 'Bola', '⚽', 25], ['basket', 'Bola basket', '🏀', 30],
    ['layangan', 'Layangan', '🪁', 35], ['boneka', 'Boneka', '🧸', 40], ['eskrim', 'Es krim', '🍦', 15], ['lolipop', 'Lolipop', '🍭', 15], ['payung', 'Payung', '🌂', 30],
    ['kristal', 'Bola kristal', '🔮', 120, 25], ['tongkat', 'Tongkat sihir', '🪄', 100, 20], ['piala', 'Piala', '🏆', 150, 30], ['biola', 'Biola', '🎻', 90, 18], ['drum', 'Drum', '🥁', 70, 12],
    ['terompet', 'Terompet', '🎺', 60, 8], ['buku', 'Buku', '📚', 25], ['pensil', 'Pensil', '✏️', 10], ['senter', 'Senter', '🔦', 35], ['skate', 'Skateboard', '🛹', 75, 10],
    ['yoyo', 'Yoyo', '🪀', 20], ['koinobori', 'Bendera ikan', '🎏', 50], ['lampion', 'Lampion', '🏮', 40], ['kipas', 'Kipas', '🪭', 30], ['perisai', 'Perisai', '🛡️', 130, 35]]),
  ...I('bg', [['bgpantai', 'Latar Pantai', '🏖️', 80, 0, { g: 'linear-gradient(#7CCBF2 0 58%,#F7E3A1 58%)', d: ['🌴', '🦀', '🐚', '⛵', '☀️'] }],
    ['bggunung', 'Latar Gunung Bromo', '🌋', 120, 5, { g: 'linear-gradient(#FFD9B8 0 55%,#A1887F 55%)', d: ['🌋', '🐎', '☁️', '🌄', '🌾'] }],
    ['bgangkasa', 'Latar Luar Angkasa', '🚀', 150, 10, { g: 'linear-gradient(#1B1446,#3A2E78)', d: ['🪐', '⭐', '🚀', '🌙', '👽'] }],
    ['bghutan', 'Latar Hutan', '🌳', 80, 0, { g: 'linear-gradient(#C8E6C9 0 60%,#66BB6A 60%)', d: ['🌲', '🍄', '🦊', '🐿️', '🦉'] }],
    ['bglaut', 'Latar Bawah Laut', '🐠', 130, 8, { g: 'linear-gradient(#4FC3F7,#01579B)', d: ['🐠', '🐙', '🫧', '🐢', '🪸'] }],
    ['bgsalju', 'Latar Salju', '⛄', 100, 6, { g: 'linear-gradient(#E3F2FD 0 62%,#FFFFFF 62%)', d: ['⛄', '❄️', '🎿', '❄️', '🌲'] }],
    ['bgsakura', 'Latar Sakura', '🌸', 110, 12, { g: 'linear-gradient(#FFE4EC 0 60%,#C5E1A5 60%)', d: ['🌸', '🌸', '🏯', '🌸', '🍡'] }],
    ['bgpasar', 'Latar Pasar Malam', '🎡', 140, 15, { g: 'linear-gradient(#311B92 0 60%,#5E35B1 60%)', d: ['🎡', '🎠', '🏮', '🍢', '🎆'] }],
    ['bgsawah', 'Latar Sawah', '🌾', 70, 0, { g: 'linear-gradient(#B3E5FC 0 55%,#AED581 55%)', d: ['🌾', '🐃', '🛖', '🐓', '☀️'] }],
    ['bgkota', 'Latar Kota', '🏙️', 90, 3, { g: 'linear-gradient(#FFCCBC 0 62%,#90A4AE 62%)', d: ['🏙️', '🚗', '🚌', '🏢', '🚦'] }],
    ['bggurun', 'Latar Gurun', '🐪', 100, 10, { g: 'linear-gradient(#FFF3C4 0 58%,#F4C27A 58%)', d: ['🐪', '🌵', '☀️', '🏜️', '🦂'] }],
    ['bgpelangi', 'Latar Pelangi', '🌈', 160, 20, { g: 'linear-gradient(135deg,#FFB3C8,#FFE08A,#9BE7C4,#7CCBF2,#B39AF0)', d: ['🌈', '☁️', '🦄', '✨', '💖'] }],
    ['bgcandi', 'Latar Candi', '🛕', 200, 25, { g: 'linear-gradient(#FFE0B2 0 60%,#BCAAA4 60%)', d: ['🛕', '🌴', '🪷', '☀️', '🐘'] }],
    ['bgkebun', 'Latar Kebun Bunga', '🌷', 90, 4, { g: 'linear-gradient(#E1F5FE 0 58%,#C5E1A5 58%)', d: ['🌷', '🌻', '🐝', '🦋', '🌼'] }],
    ['bgistana', 'Latar Istana Naga', '🏰', 300, 50, { g: 'linear-gradient(#FFD54F,#FF8F00)', d: ['🏰', '👑', '💎', '🐉', '✨'] }]]),
]);
// 🏠 Perabot rumah (tahap 2). w = lebar (sumbu x), d = kedalaman (sumbu z) pada rotasi 0
const FURN = {
  kasur: { n: 'Kasur', e: '🛏️', c: 80, w: 1.7, d: 2.35 }, sofa: { n: 'Sofa', e: '🛋️', c: 120, w: 0.9, d: 2.1 },
  kulkas: { n: 'Kulkas', e: '🧊', c: 150, w: 0.92, d: 0.7 }, bak: { n: 'Bak mandi', e: '🛁', c: 140, w: 0.9, d: 1.9 },
  tv: { n: 'TV', e: '📺', c: 110, w: 1.4, d: 0.5 }, rak: { n: 'Rak buku', e: '📚', c: 90, w: 1.2, d: 0.4 },
  meja: { n: 'Meja makan', e: '🍽️', c: 70, w: 1.3, d: 0.8 }, kursi: { n: 'Kursi', e: '🪑', c: 40, w: 0.55, d: 0.55 },
  meja_lampu: { n: 'Meja + lampu', e: '💡', c: 50, w: 0.9, d: 0.9 }, lampu: { n: 'Lampu berdiri', e: '🏮', c: 45, w: 0.4, d: 0.4 },
  tanaman: { n: 'Tanaman', e: '🪴', c: 25, w: 0.6, d: 0.6 }, karpet: { n: 'Karpet', e: '🟠', c: 40, w: 2.4, d: 2.4, flat: true },
};
const FLOOR_STYLES = { kayu: 'Kayu', keramik: 'Keramik', karpet: 'Karpet krem', batu: 'Batu abu', mint: 'Karpet mint' };
const WALL_STYLES = { krem: 'Krem', biru: 'Biru muda', pink: 'Pink', mint: 'Mint', kuning: 'Kuning' };
const FLOOR_COST = [0, 400, 900]; // harga membuka lantai ke-1,2,3
const STAIRS = { x0: 5.35, x1: 6.0, z0: 0.15, z1: 2.35 }; // tangga tetap
const W = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });
const PLANS = [
  { w: 12, d: 9, // lantai 1: ruang tamu, kamar tidur, dapur, kamar mandi (sekat setinggi pinggang, ada pintu)
    walls: [W(5.92, 6.08, 0, 2.7), W(5.92, 6.08, 4.1, 9), W(6, 8.3, 4.42, 4.58), W(9.7, 12, 4.42, 4.58), W(0, 2.2, 5.92, 6.08), W(3.6, 6, 5.92, 6.08)],
    rooms: [{ n: '🛋️ Ruang Tamu', x: 3, z: 0.7 }, { n: '🍳 Dapur', x: 9, z: 0.7 }, { n: '🚿 Kamar Mandi', x: 9, z: 5.2 }, { n: '😴 Kamar Tidur', x: 3, z: 6.55 }] },
  { w: 12, d: 9, // lantai 2: dua kamar anak, ruang santai, balkon, ruang belajar
    walls: [W(3.92, 4.08, 0, 3), W(3.92, 4.08, 4.4, 9), W(0, 1.8, 4.42, 4.58), W(3, 4, 4.42, 4.58), W(8, 10.3, 5.42, 5.58), W(11.5, 12, 5.42, 5.58), W(7.92, 8.08, 5.5, 6.6), W(7.92, 8.08, 7.8, 9)],
    rooms: [{ n: '🧸 Kamar Anak 1', x: 2, z: 0.7 }, { n: '🎨 Kamar Anak 2', x: 2, z: 5.2 }, { n: '🛋️ Ruang Santai', x: 8.5, z: 0.7 }, { n: '🌇 Balkon', x: 6, z: 8.3 }, { n: '📚 Ruang Belajar', x: 10, z: 8.3 }] },
  { w: 12, d: 9, // lantai 3: kamar tamu, ruang hobi, teras atap
    walls: [W(0, 1.8, 5.42, 5.58), W(3, 4.4, 5.42, 5.58), W(4.32, 4.48, 5.5, 6.9), W(4.32, 4.48, 8.1, 9), W(7.5, 9.6, 4.42, 4.58), W(10.8, 12, 4.42, 4.58), W(7.42, 7.58, 4.5, 6.4), W(7.42, 7.58, 7.6, 9)],
    rooms: [{ n: '🛏️ Kamar Tamu', x: 2.2, z: 8.3 }, { n: '🎸 Ruang Hobi', x: 9.8, z: 8.3 }, { n: '🌤️ Teras Atap', x: 6, z: 0.7 }, { n: '🪴 Taman Atap', x: 10, z: 2.5 }] },
];
const PLAN = PLANS[0], planOf = (f) => PLANS[Math.max(0, Math.min(PLANS.length - 1, f | 0))];
const START_ITEMS = [['kasur', 1.5, 7.55, 0], ['kulkas', 11.0, 0.52, 0], ['sofa', 0.62, 4.5, 0], ['tanaman', 2.75, 0.5, 0], ['bak', 10.9, 6.0, 0], ['meja_lampu', 4.4, 8.4, 0], ['karpet', 3.2, 3.5, 0]];
function newHouse() { const h = { v: 3, floors: 1, style: [{ floor: 'kayu', wall: 'krem' }], items: [], nid: 1 }; START_ITEMS.forEach(([t, x, z, r]) => h.items.push({ id: h.nid++, t, f: 0, x, z, r })); return h; }
const box = (it) => { const F = FURN[it.t], odd = it.r % 2, w = odd ? F.d : F.w, d = odd ? F.w : F.d; return { x0: it.x - w / 2, x1: it.x + w / 2, z0: it.z - d / 2, z1: it.z + d / 2 }; };
const hit = (a, b) => a.x0 < b.x1 - 0.02 && a.x1 > b.x0 + 0.02 && a.z0 < b.z1 - 0.02 && a.z1 > b.z0 + 0.02;
function okPlace(h, it) { // di dalam ruangan, tidak menimpa tangga / perabot lain (karpet boleh ditimpa)
  const b = box(it); if (b.x0 < 0.15 || b.z0 < 0.15 || b.x1 > PLAN.w - 0.15 || b.z1 > PLAN.d - 0.15) return false;
  if (!FURN[it.t].flat && (hit(b, { x0: STAIRS.x0, x1: STAIRS.x1, z0: STAIRS.z0, z1: STAIRS.z1 }) || planOf(it.f).walls.some((w) => hit(b, w)))) return false;
  if (FURN[it.t].flat) return true;
  return !h.items.some((o) => o.id !== it.id && o.f === it.f && !FURN[o.t].flat && hit(b, box(o)));
}
function findSpot(h, it) { for (let z = 1.0; z <= PLAN.d - 0.5; z += 0.5) for (let x = 0.8; x <= PLAN.w - 0.5; x += 0.5) { const c = { ...it, x, z, r: 0 }; if (okPlace(h, c)) return c; } return null; }
function migrate(h) { // rumah lama (kamar 6x6) -> denah rumah baru
  if (h.v >= 3) return; const was2 = h.v >= 2; h.v = 3; const mv = { kasur: [1.5, 7.55], kulkas: [11.0, 0.52], bak: [10.9, 6.0] };
  h.items.forEach((it) => { if (!was2 && it.f === 0 && mv[it.t]) { const c = { ...it, x: mv[it.t][0], z: mv[it.t][1], r: 0 }; if (okPlace(h, { ...c, id: -1 }) && !h.items.some((o) => o !== it && o.f === 0 && !FURN[o.t].flat && hit(box(c), box(o)))) { it.x = c.x; it.z = c.z; it.r = 0; } } });
  h.items.forEach((it) => { if (!okPlace(h, it)) { const c = findSpot(h, it); if (c) { it.x = c.x; it.z = c.z; it.r = 0; } } });
}
const STAGES = [[1, 'Bayi Naga', '🐣'], [5, 'Naga Remaja', '🐲'], [10, 'Naga Penjaga', '🛡️'], [20, 'Naga Langit', '☁️'], [30, 'Naga Petir', '⚡'], [40, 'Naga Bintang', '⭐'], [50, 'Naga Legenda Nusantara', '👑']];
const stageOf = (lv) => { let k = 0; STAGES.forEach((x, i) => { if (lv >= x[0]) k = i; }); return k; }; // indeks nama tahap
const visOf = (lv) => (lv >= 40 ? 3 : lv >= 20 ? 2 : lv >= 10 ? 1 : 0); // tahap tampilan 3D: duri, sayap besar, mahkota+aura
const clamp = (x) => Math.max(0, Math.min(100, x));
const QCH = { eat: [['🍗 Beri Nagi makan 2x', 2, 40], ['🍗 Beri Nagi makan 4x', 4, 70], ['🍗 Beri Nagi makan 6x', 6, 100]], bath: [['🛁 Mandikan Nagi', 1, 30], ['🛁 Mandikan Nagi 2x', 2, 50], ['🛁 Mandikan Nagi 3x', 3, 80]], play: [['🎮 Main bareng Nagi 2x', 2, 50], ['🎮 Main bareng Nagi 4x', 4, 80], ['🎮 Main bareng Nagi 6x', 6, 120]], deco: [['🛋️ Tata rumah (beli/geser perabot)', 1, 30], ['🛋️ Tata rumah 3x', 3, 60], ['🛋️ Tata rumah 5x', 5, 100]] };
const QMAP = { feed: 'eat', bath: 'bath', fun: 'play', play: 'play', hbuy: 'deco', hmove: 'deco', hstyle: 'deco' };
const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // tanggal WIB
function quest(p) { const d = today(); if (!p.q || p.q.d !== d) p.q = { d, prog: {}, tier: {} }; if (!p.q.tier) p.q.tier = {}; return p.q; }
const questView = (p) => { const q = quest(p); return Object.keys(QCH).map((k) => { const L = QCH[k], t = q.tier[k] || 0, done = t >= L.length, c = L[Math.min(t, L.length - 1)]; return { id: k, n: done ? c[0] : (t ? '🆕 ' : '') + c[0], need: c[1], r: c[2], prog: Math.min(c[1], q.prog[k] || 0), got: done, tier: t + 1, tiers: L.length }; }); };

module.exports = function pet({ app, io, db, save, auth, pushTo }) {
  function P() {
    if (!db.pet) db.pet = { name: 'Nagi', born: Date.now(), hatch: 0, level: 0, xp: 0, coins: 100, s: { hunger: 80, clean: 80, fun: 80, energy: 80 }, t: Date.now(), sleeping: false, own: [], wear: {}, day: today(), dayXp: 0, log: [], bonus: {} };
    const p = db.pet; if (!p.house) p.house = newHouse(); migrate(p.house);
    p.houses = p.houses || {}; Object.keys(db.users || {}).forEach((u) => { if (db.users[u].removed) return; if (!p.houses[u]) p.houses[u] = newHouse(); migrate(p.houses[u]); });
    return p;
  }
  // kurangi kebutuhan sesuai waktu yang berlalu
  function tick(p) {
    const now = Date.now(), hrs = Math.min(72, (now - p.t) / 3600e3); p.t = now;
    if (p.level === 0) return;
    const s = p.s;
    if (p.sleeping) { s.energy = clamp(s.energy + 25 * hrs); s.hunger = clamp(s.hunger - 2 * hrs); s.clean = clamp(s.clean - 1 * hrs); if (s.energy >= 100) p.sleeping = false; }
    else { s.hunger = clamp(s.hunger - 5 * hrs); s.clean = clamp(s.clean - 3 * hrs); s.fun = clamp(s.fun - 4 * hrs); s.energy = clamp(s.energy - 3 * hrs); }
  }
  const view = (p) => ({ ...p, need: p.level >= MAXLV ? 0 : xpNeed(Math.max(1, p.level)), maxLv: MAXLV, quests: p.level > 0 ? questView(p) : [], foods: FOODS, items: ITEMS, furn: FURN, fstyles: FLOOR_STYLES, wstyles: WALL_STYLES, floorCost: FLOOR_COST, stairs: STAIRS, plan: PLAN, plans: PLANS, stage: visOf(p.level), stageName: (STAGES[stageOf(p.level)] || STAGES[0])[1], houses: Object.fromEntries(Object.entries(p.houses || {}).map(([u, h]) => [u, { name: name(u), house: h }])), now: Date.now() });
  function log(p, uid, t) { p.log.push({ uid, t, ts: Date.now() }); if (p.log.length > 30) p.log = p.log.slice(-30); }
  const HS = (p, a, uid) => (a.h === 'me' && p.houses && p.houses[uid] ? p.houses[uid] : p.house); // rumah keluarga atau rumah pribadi milik sendiri
  function addXp(p, uid, x) {
    if (p.day !== today()) { p.day = today(); p.dayXp = 0; }
    x = Math.max(0, Math.min(x, DAILY_XP - p.dayXp)); if (!x || p.level >= MAXLV) return 0;
    p.dayXp += x; p.xp += x;
    while (p.level < MAXLV && p.xp >= xpNeed(p.level)) {
      const st0 = stageOf(p.level); p.xp -= xpNeed(p.level); p.level++; p.coins += 50;
      log(p, uid, `🎉 Nagi naik ke Level ${p.level}! Bonus 50 koin`);
      const st1 = stageOf(p.level); if (st1 > st0) log(p, uid, `✨ Nagi berevolusi menjadi ${STAGES[st1][1]} ${STAGES[st1][2]}!`);
      io.emit('pet:levelup', { level: p.level, stage: st1, evolved: st1 > st0, stageName: STAGES[st1][1] });
    }
    if (p.level >= MAXLV) p.xp = 0;
    return x;
  }
  const name = (uid) => (db.users[uid] ? db.users[uid].name : '?');

  app.get('/api/pet', auth, (req, res) => {
    const p = P(); tick(p);
    // bonus harian 20 koin per anggota
    const d = today(); p.bonus = p.bonus || {};
    let daily = 0; if (p.level > 0 && p.bonus[req.user.id] !== d) { p.bonus[req.user.id] = d; p.coins += 20; daily = 20; save(); }
    res.json({ ...view(p), daily });
  });
  app.post('/api/pet/act', auth, (req, res) => {
    const p = P(); tick(p);
    const uid = req.user.id, a = req.body || {}, s = p.s, nm = name(uid);
    const fail = (m) => res.status(400).json({ error: m });
    let msg = '', xp = 0;
    if (a.type === 'hatch') {
      if (p.level > 0) return fail('Sudah menetas');
      p.hatch = (p.hatch || 0) + 1;
      if (p.hatch >= 8) { p.level = 1; p.t = Date.now(); log(p, uid, `🐣 ${nm} menetaskan telur! Selamat datang, Nagi!`); msg = 'menetas'; }
    } else if (p.level === 0) return fail('Tetaskan telurnya dulu');
    else if (a.type === 'feed') {
      const f = FOODS[a.food]; if (!f) return fail('Makanan tidak dikenal');
      if (p.sleeping) return fail('Nagi sedang tidur 😴');
      if (s.hunger >= 98) return fail('Nagi sudah kenyang 😋');
      if (p.coins < f.c) return fail('Koin tidak cukup. Main dulu yuk!');
      p.coins -= f.c; const before = s.hunger;
      s.hunger = clamp(s.hunger + f.h); s.fun = clamp(s.fun + (f.f || 0)); s.energy = clamp(s.energy + (f.en || 0)); s.clean = clamp(s.clean + (f.cl || 0) - 2);
      xp = addXp(p, uid, Math.round((s.hunger - before) / 3) + 2);
      log(p, uid, `${f.e} ${nm} memberi ${f.n}${a.food === 'sambal' ? ' — Nagi menyembur api! 🔥' : ''}`); msg = a.food;
    } else if (a.type === 'bath') {
      if (p.sleeping) return fail('Nagi sedang tidur 😴');
      if (s.clean >= 95) return fail('Nagi masih bersih ✨');
      const before = s.clean; s.clean = 100; s.fun = clamp(s.fun + 5);
      xp = addXp(p, uid, Math.round((100 - before) / 4) + 3); log(p, uid, `🛁 ${nm} memandikan Nagi`);
    } else if (a.type === 'play') {
      if (p.sleeping) return fail('Nagi sedang tidur 😴');
      if (s.energy < 10) return fail('Nagi terlalu capek, ajak tidur dulu 😴');
      const sc = Math.max(0, Math.min(80, Math.floor(Number(a.score) || 0)));
      const now = Date.now(); p.lastPlay = p.lastPlay || {};
      if (now - (p.lastPlay[uid] || 0) < 25000) return fail('Tunggu sebentar sebelum main lagi');
      p.lastPlay[uid] = now;
      const coins = sc * 4; p.coins += coins; s.fun = clamp(s.fun + Math.min(40, 10 + sc)); s.energy = clamp(s.energy - 8); s.hunger = clamp(s.hunger - 4);
      xp = addXp(p, uid, Math.min(40, 5 + sc)); log(p, uid, `🎮 ${nm} main Tangkap Buah: ${sc} buah, +${coins} koin`); msg = String(coins);
    } else if (a.type === 'sleep') {
      if (p.sleeping) return fail('Sudah tidur');
      p.sleeping = true; p.sleepStart = Date.now(); p.sleepEnergy = s.energy; log(p, uid, `🌙 ${nm} menidurkan Nagi`);
    } else if (a.type === 'wake') {
      if (!p.sleeping) return fail('Nagi sudah bangun');
      p.sleeping = false; const gained = s.energy - (p.sleepEnergy || s.energy);
      xp = addXp(p, uid, Math.max(0, Math.min(30, Math.round(gained / 3)))); log(p, uid, `☀️ ${nm} membangunkan Nagi`);
    } else if (a.type === 'buy') {
      const it = ITEMS[a.item]; if (!it) return fail('Barang tidak dikenal');
      if (p.own.includes(a.item)) return fail('Sudah punya');
      if (it.lv && p.level < it.lv) return fail(`Terbuka di Level ${it.lv}`);
      if (p.coins < it.c) return fail('Koin tidak cukup');
      p.coins -= it.c; p.own.push(a.item); p.wear[it.slot] = a.item; log(p, uid, `🛍️ ${nm} membelikan ${it.e} ${it.n}`);
    } else if (a.type === 'wear') {
      const it = ITEMS[a.item]; if (!it || !p.own.includes(a.item)) return fail('Belum punya');
      p.wear[it.slot] = p.wear[it.slot] === a.item ? null : a.item;
    } else if (a.type === 'fun') {
      if (p.sleeping) return fail('Nagi sedang tidur 😴');
      if (s.energy < 8) return fail('Nagi terlalu capek, ajak tidur dulu 😴');
      if (s.fun >= 96) return fail('Nagi sudah senang banget 😆');
      const now = Date.now(); p.lastFun = p.lastFun || {}; if (now - (p.lastFun[uid] || 0) < 20000) return fail('Tunggu sebentar ya');
      p.lastFun[uid] = now; const tvv = a.how === 'tv';
      s.fun = clamp(s.fun + (tvv ? 22 : 28)); s.energy = clamp(s.energy - (tvv ? 2 : 6)); s.hunger = clamp(s.hunger - 3);
      xp = addXp(p, uid, tvv ? 6 : 9); log(p, uid, tvv ? `📺 ${nm} mengajak Nagi nonton TV` : `⚽ ${nm} main bola bareng Nagi`);
    } else if (a.type === 'hbuy') {
      const F = FURN[a.t], h = HS(p, a, uid), fl = Math.floor(Number(a.f) || 0); if (!F) return fail('Perabot tidak dikenal');
      if (fl < 0 || fl >= h.floors) return fail('Lantai belum ada');
      if (h.items.filter((o) => o.f === fl).length >= 40) return fail('Lantai ini sudah penuh');
      if (h.items.filter((o) => o.t === a.t).length >= 10) return fail('Maksimal 10 untuk tiap jenis');
      if (p.coins < F.c) return fail('Koin tidak cukup');
      let it = null;
      it = findSpot(h, { id: 0, t: a.t, f: fl, x: 0, z: 0, r: 0 });
      if (!it) return fail('Tidak ada tempat kosong di lantai ini');
      it.id = h.nid++; h.items.push(it); p.coins -= F.c; log(p, uid, `🛋️ ${nm} membeli ${F.e} ${F.n}`); msg = String(it.id);
    } else if (a.type === 'hmove') {
      const h = HS(p, a, uid), it = h.items.find((o) => o.id === Number(a.id)); if (!it) return fail('Perabot tidak ditemukan');
      const c = { ...it, x: Math.round(Number(a.x) * 4) / 4, z: Math.round(Number(a.z) * 4) / 4, r: ((Math.floor(Number(a.r) || 0) % 4) + 4) % 4 };
      if (!isFinite(c.x) || !isFinite(c.z)) return fail('Posisi tidak valid');
      if (!okPlace(h, c)) return fail('Tidak muat di situ');
      it.x = c.x; it.z = c.z; it.r = c.r;
    } else if (a.type === 'hsell') {
      const h = HS(p, a, uid), i = h.items.findIndex((o) => o.id === Number(a.id)); if (i < 0) return fail('Perabot tidak ditemukan');
      const F = FURN[h.items[i].t]; h.items.splice(i, 1); const back = Math.floor(F.c / 2); p.coins += back; log(p, uid, `📦 ${nm} menjual ${F.e} ${F.n} (+${back} koin)`);
    } else if (a.type === 'hfloor') {
      const h = HS(p, a, uid); if (h.floors >= 3) return fail('Rumah sudah maksimal 3 lantai');
      const c = FLOOR_COST[h.floors]; if (p.coins < c) return fail(`Butuh ${c} koin`);
      p.coins -= c; h.floors++; h.style.push({ floor: 'kayu', wall: 'krem' }); log(p, uid, `🏗️ ${nm} membangun Lantai ${h.floors}`);
    } else if (a.type === 'hstyle') {
      const h = HS(p, a, uid), fl = Math.floor(Number(a.f) || 0); if (fl < 0 || fl >= h.floors) return fail('Lantai belum ada');
      const st = h.style[fl], nf = a.floor && FLOOR_STYLES[a.floor] ? a.floor : st.floor, nw = a.wall && WALL_STYLES[a.wall] ? a.wall : st.wall;
      if (nf === st.floor && nw === st.wall) return fail('Sudah dipakai');
      if (p.coins < 20) return fail('Butuh 20 koin'); p.coins -= 20; st.floor = nf; st.wall = nw; log(p, uid, `🎨 ${nm} mengganti dekor Lantai ${fl + 1}`);
    } else if (a.type === 'qclaim') {
      const q = quest(p), L = QCH[a.id]; if (!L) return fail('Tugas tidak dikenal');
      const t = q.tier[a.id] || 0; if (t >= L.length) return fail('Sudah diambil'); const Q = L[t]; if ((q.prog[a.id] || 0) < Q[1]) return fail('Belum selesai');
      q.tier[a.id] = t + 1; p.coins += Q[2]; log(p, uid, `🏅 ${nm} menyelesaikan tugas "${Q[0]}" (+${Q[2]} koin)`); msg = String(Q[2]);
    } else if (a.type === 'rename') {
      const n = String(a.name || '').trim().slice(0, 16); if (!n) return fail('Nama kosong');
      p.name = n; log(p, uid, `✏️ ${nm} memberi nama "${n}"`);
    } else return fail('Aksi tidak dikenal');
    if (QMAP[a.type]) { const q = quest(p); q.prog[QMAP[a.type]] = (q.prog[QMAP[a.type]] || 0) + 1; }
    save(); const v = view(p);
    io.emit('pet:update', v);
    res.json({ ...v, xpGain: xp, msg });
  });
  // 🔔 notifikasi: Nagi butuh perhatian (maks 1 notif tiap 10 menit, jeda 6 jam per kebutuhan, tidak malam hari)
  const NOTE = [['hunger', 25, '🍗 Nagi lapar!', 'Nagi butuh makan. Yuk beri makan dulu!'], ['clean', 20, '🛁 Nagi kotor!', 'Mandikan Nagi yuk, biar wangi lagi.'], ['fun', 20, '🎮 Nagi bosan!', 'Ajak Nagi main bareng, yuk!'], ['energy', 15, '😴 Nagi ngantuk!', 'Nagi capek, tidurkan di kasurnya ya.']];
  function needCheck() {
    try {
      const p = db.pet; if (!p || p.level < 1 || typeof pushTo !== 'function') return;
      tick(p); const hr = new Date(Date.now() + 7 * 3600e3).getUTCHours(); if (hr >= 21 || hr < 6 || p.sleeping) return;
      p.notif = p.notif || {}; const now = Date.now();
      for (const [k, th, title, body] of NOTE) {
        if (p.s[k] < th && now - (p.notif[k] || 0) > 6 * 3600e3) { p.notif[k] = now; Object.keys(db.push || {}).forEach((u) => pushTo(u, { t: 'pet', k, title, body })); save(); break; }
      }
    } catch (e) { /* abaikan */ }
  }
  setInterval(needCheck, 10 * 60e3).unref();
};
module.exports.FOODS = FOODS; module.exports.ITEMS = ITEMS; module.exports.FURN = FURN;

});
self.__SARANG.define('fcm', function (require, module, exports, process) { const setInterval = self.__SARANG.sInt, setTimeout = self.__SARANG.sTo, __dirname = '/app';
// 📲 Notifikasi untuk APK Android (Firebase Cloud Messaging), dengan suara khusus per channel.
// Server ini mengirim lewat FCM HTTP v1 memakai service account di env FIREBASE_SA (isi file JSON-nya).
// Isi pesan tetap terenkripsi, jadi notifikasi APK hanya berisi nama pengirim + "Pesan baru".
const crypto = require('crypto');
module.exports = ({ app, db, save, auth }) => {
  let SA = null;
  try { SA = JSON.parse(process.env.FIREBASE_SA || ''); } catch (e) { SA = null; }
  if (SA && !(SA.client_email && SA.private_key && SA.project_id)) SA = null;
  const T = () => (db.fcm = db.fcm || {});

  app.post('/api/fcm/register', auth, (req, res) => {
    const t = String((req.body || {}).token || '');
    if (t.length < 20 || t.length > 4096) return res.status(400).json({ error: 'Token tidak valid' });
    const all = T();
    Object.keys(all).forEach((u) => { all[u] = all[u].filter((x) => x !== t); });
    all[req.user.id] = (all[req.user.id] || []).concat(t).slice(-5);
    save(); res.json({ ok: true, siap: !!SA });
  });
  app.post('/api/fcm/unregister', auth, (req, res) => {
    const t = String((req.body || {}).token || ''), all = T();
    all[req.user.id] = (all[req.user.id] || []).filter((x) => x !== t);
    save(); res.json({ ok: true });
  });

  let tok = null, exp = 0;
  async function access() {
    if (tok && Date.now() < exp - 60000) return tok;
    const now = Math.floor(Date.now() / 1000);
    const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const un = b({ alg: 'RS256', typ: 'JWT' }) + '.' + b({ iss: SA.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
    const sig = crypto.createSign('RSA-SHA256').update(un).sign(SA.private_key, 'base64url');
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + un + '.' + sig });
    const j = await r.json();
    if (!j.access_token) throw new Error('FCM token gagal');
    tok = j.access_token; exp = Date.now() + (j.expires_in || 3600) * 1000;
    return tok;
  }

  function teks(p) {
    const grup = p.isGroup && p.chatName;
    switch (p.t) {
      case 'msg': return { title: grup ? p.chatName : (p.fromName || 'Keluarga Sarang'), body: (grup ? p.fromName + ': ' : '') + (p.hasFile ? '📎 Mengirim file' : '💬 Pesan baru') };
      case 'react': return { title: p.fromName || 'Keluarga Sarang', body: (p.emoji || '❤️') + ' menanggapi pesanmu' };
      case 'call': return { title: p.fromName || p.name || 'Panggilan masuk', body: p.video ? '📹 Video call masuk' : '📞 Panggilan masuk' };
      case 'missed': return { title: p.fromName || 'Panggilan', body: p.video ? '📵 Video call tak terjawab' : '📵 Panggilan tak terjawab' };
      case 'event': return { title: '📅 Acara keluarga', body: p.whenText || 'Ada acara baru' };
      case 'pet': return { title: p.title || '🐉 Nagi', body: p.body || '' };
      default: return null;
    }
  }

  async function kirim(uid, p) {
    if (!SA) return;
    const list = T()[uid] || [];
    if (!list.length) return;
    const tx = teks(p);
    if (!tx) return;
    const ch = p.t === 'call' ? 'kk_call' : 'kk_pesan';
    const at = await access();
    for (const t of list) {
      const r = await fetch(`https://fcm.googleapis.com/v1/projects/${SA.project_id}/messages:send`, {
        method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { token: t,
          notification: { title: tx.title, body: tx.body },
          data: { t: String(p.t || ''), chatId: String(p.chatId || '') },
          android: { priority: 'high', ttl: p.t === 'call' ? '60s' : '3600s',
            notification: { channel_id: ch, sound: ch, tag: p.chatId ? 'c-' + p.chatId : undefined, default_vibrate_timings: true } } } }),
      });
      if (!r.ok) {
        const e = await r.text();
        if (/UNREGISTERED|registration-token-not-registered|INVALID_ARGUMENT/.test(e)) { T()[uid] = (T()[uid] || []).filter((x) => x !== t); save(); }
      }
    }
  }
  return { siap: () => !!SA, send: (uid, p) => { kirim(uid, p).catch(() => {}); } };
};

});
self.__SARANG.define('admin', function (require, module, exports, process) { const setInterval = self.__SARANG.sInt, setTimeout = self.__SARANG.sTo, __dirname = '/app';
// 👑 Admin keluarga, lupa/ganti password, dan backup otomatis ke Google Drive.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

module.exports = function admin(ctx) {
  const { app, io, db, save, auth, pubUser, selfUser, hashPw, issueToken, validJwk, validWrap, emitToChat, chatFor, DATA_DIR, UPLOAD_DIR, DB_FILE, getCode } = ctx;
  const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
  const users = () => Object.values(db.users);
  // admin pertama: ADMIN_USERNAME di env, kalau tidak ada → akun yang pertama mendaftar
  function admins() {
    if (!Array.isArray(db.adminIds) || !db.adminIds.filter((id) => db.users[id] && !db.users[id].removed).length) {
      const env = (process.env.ADMIN_USERNAME || '').toLowerCase();
      const first = users().find((u) => !u.removed && env && u.username === env) || users().find((u) => !u.removed);
      db.adminIds = first ? [first.id] : [];
    }
    return db.adminIds;
  }
  const isAdmin = (uid) => admins().includes(uid);
  const onlyAdmin = (req, res, next) => (isAdmin(req.user.id) ? next() : res.status(403).json({ error: 'Khusus admin keluarga' }));
  ctx.isAdmin = isAdmin;

  // ---------- ganti password (saat masih login) ----------
  app.post('/api/me/password', auth, (req, res) => {
    const { old, password, encPriv } = req.body || {}, u = req.user;
    if (hashPw(String(old || ''), u.salt) !== u.hash) return res.status(401).json({ error: 'Password lama salah' });
    if (!password || password.length < 32 || !validWrap(encPriv)) return res.status(400).json({ error: 'Data tidak valid' });
    u.salt = crypto.randomBytes(8).toString('hex'); u.hash = hashPw(password, u.salt); u.encPriv = { iv: encPriv.iv, ct: encPriv.ct };
    Object.keys(db.tokens).forEach((t) => { if (db.tokens[t] === u.id && t !== req.token) delete db.tokens[t]; }); // perangkat lain keluar
    save(); res.json({ ok: true });
  });
  // ---------- lupa password: pakai kode dari admin ----------
  app.post('/api/reset', (req, res) => {
    const { username, code, password, pubKey, encPriv } = req.body || {};
    const u = users().find((x) => !x.removed && x.username === String(username || '').toLowerCase());
    const r = u && db.resets && db.resets[u.id];
    if (!r || r.exp < Date.now() || r.hash !== sha(String(code || '').trim() + u.id)) {
      if (r) { r.tries = (r.tries || 0) + 1; if (r.tries >= 5) delete db.resets[u.id]; save(); }
      return res.status(401).json({ error: 'Kode reset salah atau sudah kedaluwarsa. Minta kode baru ke admin.' });
    }
    if (!password || password.length < 32 || !validJwk(pubKey) || !validWrap(encPriv)) return res.status(400).json({ error: 'Data tidak valid' });
    delete db.resets[u.id];
    u.salt = crypto.randomBytes(8).toString('hex'); u.hash = hashPw(password, u.salt);
    if (u.pubKey) u.oldKeys = [...(u.oldKeys || []), { x: u.pubKey.x, y: u.pubKey.y }].slice(-5); // supaya pesan lamanya tetap terbaca anggota lain
    u.pubKey = { kty: 'EC', crv: 'P-256', x: pubKey.x, y: pubKey.y }; u.encPriv = { iv: encPriv.iv, ct: encPriv.ct }; u.keyReset = Date.now();
    Object.keys(db.tokens).forEach((t) => { if (db.tokens[t] === u.id) delete db.tokens[t]; });
    io.to('u:' + u.id).disconnectSockets(true);
    io.emit('presence', pubUser(u)); save();
    res.json({ token: issueToken(u.id), user: selfUser(u) });
  });

  // ---------- panel admin ----------
  app.get('/api/admin', auth, onlyAdmin, (req, res) => {
    res.json({
      members: users().filter((u) => !u.removed).map((u) => ({ ...pubUser(u), admin: isAdmin(u.id), resetActive: !!(db.resets && db.resets[u.id] && db.resets[u.id].exp > Date.now()) })),
      familyCode: getCode(), gdrive: gdStatus(),
    });
  });
  app.post('/api/admin/reset-code', auth, onlyAdmin, (req, res) => {
    const u = db.users[(req.body || {}).uid]; if (!u || u.removed) return res.status(404).json({ error: 'Anggota tidak ada' });
    const code = String(crypto.randomInt(100000, 1000000));
    db.resets = db.resets || {}; db.resets[u.id] = { hash: sha(code + u.id), exp: Date.now() + 30 * 60000, by: req.user.id };
    save(); res.json({ code, exp: db.resets[u.id].exp });
  });
  app.post('/api/admin/role', auth, onlyAdmin, (req, res) => {
    const { uid, admin: on } = req.body || {}; const u = db.users[uid]; if (!u || u.removed) return res.status(404).json({ error: 'Anggota tidak ada' });
    const list = admins();
    if (on) { if (!list.includes(uid)) list.push(uid); }
    else { if (list.length <= 1 && list.includes(uid)) return res.status(400).json({ error: 'Harus ada minimal 1 admin' }); db.adminIds = list.filter((x) => x !== uid); }
    save(); io.emit('presence', pubUser(u)); res.json({ ok: true });
  });
  app.post('/api/admin/remove', auth, onlyAdmin, (req, res) => {
    const u = db.users[(req.body || {}).uid];
    if (!u || u.removed) return res.status(404).json({ error: 'Anggota tidak ada' });
    if (u.id === req.user.id) return res.status(400).json({ error: 'Tidak bisa mengeluarkan diri sendiri' });
    u.removed = true; u.online = false;
    db.adminIds = admins().filter((x) => x !== u.id);
    Object.keys(db.tokens).forEach((t) => { if (db.tokens[t] === u.id) delete db.tokens[t]; });
    if (db.push) delete db.push[u.id];
    Object.values(db.chats).forEach((c) => { if (c.type === 'group' && c.members.includes(u.id)) { c.members = c.members.filter((m) => m !== u.id); c.members.forEach((m) => io.to('u:' + m).emit('chat:new', chatFor(c, m))); } });
    io.to('u:' + u.id).disconnectSockets(true);
    io.emit('presence', pubUser(u)); save(); res.json({ ok: true });
  });
  app.post('/api/admin/code', auth, onlyAdmin, (req, res) => {
    const c = String((req.body || {}).code || '').trim();
    if (c.length < 6 || c.length > 30) return res.status(400).json({ error: 'Kode 6–30 karakter' });
    db.familyCode = c; save(); res.json({ ok: true, familyCode: c });
  });

  // ---------- 💾 BACKUP GOOGLE DRIVE ----------
  // Butuh env: GDRIVE_CLIENT_ID dan GDRIVE_CLIENT_SECRET (OAuth client tipe "Web application").
  // Izin yang diminta hanya "drive.file": aplikasi hanya bisa melihat file yang dibuatnya sendiri.
  const CID = process.env.GDRIVE_CLIENT_ID, CSEC = process.env.GDRIVE_CLIENT_SECRET;
  const G = () => (db.gdrive = db.gdrive || { files: {} });
  let gdBusy = false, gdErr = null, gdProgress = '';
  function gdStatus() {
    const g = G();
    return { configured: !!(CID && CSEC), connected: !!g.refresh, email: g.email || null, last: g.last || null, lastSize: g.lastSize || null, media: Object.keys(g.files || {}).length, busy: gdBusy, progress: gdProgress, error: gdErr };
  }
  const redirectUri = (req) => (process.env.PUBLIC_URL || `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers.host}`) + '/api/gdrive/callback';
  app.post('/api/admin/gdrive/connect', auth, onlyAdmin, (req, res) => {
    if (!CID || !CSEC) return res.status(400).json({ error: 'GDRIVE_CLIENT_ID dan GDRIVE_CLIENT_SECRET belum diisi di Railway' });
    const state = crypto.randomBytes(16).toString('hex'); G().state = { v: state, exp: Date.now() + 10 * 60000, uri: redirectUri(req) }; save();
    const q = new URLSearchParams({ client_id: CID, redirect_uri: redirectUri(req), response_type: 'code', access_type: 'offline', prompt: 'consent', scope: 'https://www.googleapis.com/auth/drive.file openid email', state });
    res.json({ url: 'https://accounts.google.com/o/oauth2/v2/auth?' + q });
  });
  app.get('/api/gdrive/callback', async (req, res) => {
    const g = G(), st = g.state;
    const page = (msg) => res.send(`<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;text-align:center;padding:40px;background:#FFF8EC"><h2>${msg}</h2><p><a href="/">Kembali ke aplikasi</a></p></body>`);
    if (!st || st.v !== req.query.state || st.exp < Date.now()) return page('❌ Sesi kedaluwarsa, coba hubungkan lagi.');
    if (!req.query.code) return page('❌ Izin dibatalkan.');
    try {
      const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: req.query.code, client_id: CID, client_secret: CSEC, redirect_uri: st.uri, grant_type: 'authorization_code' }) });
      const j = await r.json(); if (!j.refresh_token) throw new Error(j.error_description || j.error || 'tidak ada refresh token');
      g.refresh = j.refresh_token; g.access = j.access_token; g.accessExp = Date.now() + (j.expires_in - 60) * 1000; delete g.state;
      try { const p = JSON.parse(Buffer.from(String(j.id_token).split('.')[1], 'base64url').toString()); g.email = p.email; } catch {}
      save(); gdErr = null; page('✅ Google Drive terhubung! Backup pertama dimulai.');
      runBackup('pertama').catch(() => {});
    } catch (e) { page('❌ Gagal menghubungkan: ' + String(e.message).replace(/[<>]/g, '')); }
  });
  app.post('/api/admin/gdrive/disconnect', auth, onlyAdmin, (req, res) => { const g = G(); delete g.refresh; delete g.access; delete g.email; save(); res.json({ ok: true }); });
  async function token() {
    const g = G(); if (!g.refresh) throw new Error('Google Drive belum terhubung');
    if (g.access && g.accessExp > Date.now()) return g.access;
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: CID, client_secret: CSEC, refresh_token: g.refresh, grant_type: 'refresh_token' }) });
    const j = await r.json(); if (!j.access_token) throw new Error('Izin Google Drive kedaluwarsa, hubungkan ulang (' + (j.error || '') + ')');
    g.access = j.access_token; g.accessExp = Date.now() + (j.expires_in - 60) * 1000; return g.access;
  }
  async function gapi(url, opt = {}) {
    const r = await fetch(url, { ...opt, headers: { Authorization: 'Bearer ' + (await token()), ...(opt.headers || {}) } });
    if (!r.ok) throw new Error('Drive ' + r.status + ': ' + (await r.text()).slice(0, 200));
    return r;
  }
  async function folder(name, parent) {
    const meta = { name, mimeType: 'application/vnd.google-apps.folder', ...(parent ? { parents: [parent] } : {}) };
    const r = await gapi('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meta) });
    return (await r.json()).id;
  }
  async function ensureFolders() {
    const g = G();
    const ok = async (id) => { if (!id) return false; try { const r = await gapi(`https://www.googleapis.com/drive/v3/files/${id}?fields=id,trashed`); return !(await r.json()).trashed; } catch { return false; } };
    if (!(await ok(g.root))) { g.root = await folder('Backup Keluarga Sarang'); g.media = null; g.files = {}; }
    if (!(await ok(g.media))) { g.media = await folder('media', g.root); g.files = {}; }
    save();
  }
  async function upload(name, buf, parent, mime) {
    const init = await gapi('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(buf.length) },
      body: JSON.stringify({ name, parents: [parent] }),
    });
    const loc = init.headers.get('location');
    const r = await fetch(loc, { method: 'PUT', headers: { 'Content-Type': mime, 'Content-Length': String(buf.length) }, body: buf });
    if (!r.ok) throw new Error('Upload ' + r.status);
    return (await r.json()).id;
  }
  const stamp = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
  async function runBackup(why) {
    if (gdBusy) throw new Error('Backup sedang berjalan');
    gdBusy = true; gdErr = null; gdProgress = 'menyiapkan…';
    try {
      const g = G(); await ensureFolders();
      // 1) data (semua pesan tetap terenkripsi) + kunci notifikasi
      const copy = JSON.parse(JSON.stringify(db)); delete copy.gdrive; copy.tokens = {}; // token login tidak ikut dibackup
      let vapid = null; try { vapid = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'vapid.json'), 'utf8')); } catch {}
      const buf = Buffer.from(JSON.stringify({ app: 'sarang', v: 1, at: Date.now(), why, db: copy, vapid }));
      gdProgress = 'mengunggah data…';
      await upload(`data-${stamp()}.json`, buf, g.root, 'application/json');
      g.lastSize = buf.length;
      // 2) foto/video/suara baru saja (yang belum pernah dibackup)
      const files = fs.readdirSync(UPLOAD_DIR).filter((f) => !g.files[f]);
      let n = 0;
      for (const f of files) {
        gdProgress = `mengunggah media ${++n}/${files.length}…`;
        const b = fs.readFileSync(path.join(UPLOAD_DIR, f));
        g.files[f] = await upload(f, b, g.media, 'application/octet-stream'); save();
      }
      // 3) simpan 14 backup data terbaru saja
      const list = await (await gapi(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(`'${g.root}' in parents and name contains 'data-' and trashed=false`)}&orderBy=createdTime desc&fields=files(id,name)&pageSize=100`)).json();
      for (const f of (list.files || []).slice(14)) await gapi(`https://www.googleapis.com/drive/v3/files/${f.id}`, { method: 'DELETE' }).catch(() => {});
      g.last = Date.now(); gdProgress = ''; save();
      console.log('backup selesai', why, buf.length, 'byte +', files.length, 'media');
    } catch (e) { gdErr = e.message; gdProgress = ''; console.error('backup gagal', e.message); throw e; }
    finally { gdBusy = false; }
  }
  app.post('/api/admin/gdrive/backup', auth, onlyAdmin, (req, res) => {
    if (!G().refresh) return res.status(400).json({ error: 'Hubungkan Google Drive dulu' });
    runBackup('manual').catch(() => {}); res.json({ ok: true, started: true });
  });
  app.get('/api/admin/gdrive/list', auth, onlyAdmin, async (req, res) => {
    try {
      const g = G(); if (!g.root) return res.json([]);
      const j = await (await gapi(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(`'${g.root}' in parents and name contains 'data-' and trashed=false`)}&orderBy=createdTime desc&fields=files(id,name,size,createdTime)&pageSize=30`)).json();
      res.json(j.files || []);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
  // pulihkan: data diganti dengan isi backup, media yang hilang diunduh lagi
  app.post('/api/admin/gdrive/restore', auth, onlyAdmin, async (req, res) => {
    const id = String((req.body || {}).id || ''); if (!/^[\w-]{1,200}$/.test(id)) return res.status(400).json({ error: 'Pilih backup' });
    if (gdBusy) return res.status(409).json({ error: 'Backup sedang berjalan' });
    gdBusy = true; gdErr = null;
    try {
      const g = G(), keep = JSON.parse(JSON.stringify(g)), me = req.user.id;
      fs.copyFileSync(DB_FILE, DB_FILE + '.sebelum-restore-' + Date.now());
      gdProgress = 'mengunduh data…';
      const data = await (await gapi(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`)).json();
      if (!data || data.app !== 'sarang' || !data.db || !data.db.users) throw new Error('File backup tidak valid');
      const tokens = { ...db.tokens };
      Object.keys(db).forEach((k) => delete db[k]); Object.assign(db, data.db);
      db.tokens = Object.fromEntries(Object.entries(tokens).filter(([, uid]) => db.users[uid])); // yang sedang login tetap login
      db.gdrive = keep;
      if (data.vapid) fs.writeFileSync(path.join(DATA_DIR, 'vapid.json'), JSON.stringify(data.vapid));
      // unduh media yang belum ada
      const have = new Set(fs.readdirSync(UPLOAD_DIR)), miss = Object.entries(keep.files || {}).filter(([f]) => !have.has(f));
      let n = 0;
      for (const [f, fid] of miss) {
        gdProgress = `mengunduh media ${++n}/${miss.length}…`;
        const b = Buffer.from(await (await gapi(`https://www.googleapis.com/drive/v3/files/${fid}?alt=media`)).arrayBuffer());
        if (/^[\w.-]+$/.test(f)) fs.writeFileSync(path.join(UPLOAD_DIR, f), b);
      }
      save(); gdProgress = '';
      io.emit('restored', { by: me });
      res.json({ ok: true, media: miss.length });
    } catch (e) { gdErr = e.message; gdProgress = ''; res.status(500).json({ error: e.message }); }
    finally { gdBusy = false; }
  });
  // jadwal: setiap hari sekitar jam 02.00 WIB
  setInterval(() => {
    const g = G(); if (!g.refresh || gdBusy) return;
    const wib = new Date(Date.now() + 7 * 3600e3), today = wib.toISOString().slice(0, 10);
    if (wib.getUTCHours() >= 2 && g.lastAuto !== today) { g.lastAuto = today; save(); runBackup('harian').catch(() => {}); }
  }, 10 * 60000);
  return { isAdmin };
};

});
self.__SARANG.define('keuangan', function (require, module, exports, process) { const setInterval = self.__SARANG.sInt, setTimeout = self.__SARANG.sTo, __dirname = '/app';
// 💰 Keuangan keluarga — dashboard dari Google Sheet, hanya untuk akun yang diizinkan admin.
// Server ini yang bicara ke Apps Script (KEUANGAN_URL) dengan kunci rahasia (KEUANGAN_KEY);
// kunci tidak pernah dikirim ke HP. Siapa yang boleh membuka diatur admin dan disimpan di db.keuangan.akses.
module.exports = (ctx) => {
  const { app, db, save, auth, isAdmin, pubUser } = ctx;
  const URL_GAS = process.env.KEUANGAN_URL || '', KEY = process.env.KEUANGAN_KEY || '';
  const K = () => (db.keuangan = db.keuangan || { akses: [] });
  const boleh = (uid) => K().akses.includes(uid);
  const onlyBoleh = (req, res, next) => (boleh(req.user.id) ? next() : res.status(403).json({ error: 'Halaman ini hanya untuk akun yang diizinkan admin keluarga' }));
  const onlyAdmin = (req, res, next) => (isAdmin(req.user.id) ? next() : res.status(403).json({ error: 'Khusus admin keluarga' }));
  const siap = () => !!(URL_GAS && KEY);

  let cache = null, cacheAt = 0;
  async function gas(aksi, isi) {
    if (!siap()) throw new Error('Belum tersambung ke Google Sheet (KEUANGAN_URL dan KEUANGAN_KEY belum diisi)');
    let r;
    try {
      r = await fetch(URL_GAS, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kunci: KEY, aksi, isi }), redirect: 'follow', signal: AbortSignal.timeout(30000) });
    } catch (e) { throw new Error('Google Sheet tidak menjawab, coba lagi sebentar'); }
    let j;
    try { j = JSON.parse(await r.text()); } catch (e) { throw new Error('Jawaban Google Sheet tidak terbaca. Cek deployment Apps Script (akses harus "Siapa saja")'); }
    if (j && j.error) throw new Error(j.error);
    return j;
  }
  const kirim = (res, p) => p.then((d) => { cache = d; cacheAt = Date.now(); res.json(d); }).catch((e) => res.status(502).json({ error: e.message }));

  // Halaman dashboard diambil dari Apps Script (aksi 'halaman') dan disimpan sementara di memori,
  // jadi tampilan cukup diperbarui lewat Code.gs tanpa mengubah repo ini.
  let page = null, pageAt = 0;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  app.get('/keuangan.html', async (req, res) => {
    try {
      if (!page || Date.now() - pageAt > 10 * 60000) {
        const j = await gas('halaman');
        if (!j || typeof j.html !== 'string' || j.html.length < 1000) throw new Error('Halaman keuangan belum ada di Apps Script. Tempel Code.gs terbaru lalu deploy versi baru.');
        page = j.html; pageAt = Date.now();
      }
    } catch (e) {
      if (!page) return res.status(502).type('html').send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body style="font-family:system-ui;padding:24px;line-height:1.5"><p>' + esc(e.message) + '</p><p><a href="/">Kembali ke Sarang</a></p>');
    }
    // sisipkan modul dagang (public/keuangan-dagang.js) ke halaman dari Apps Script
    const html = page.includes('keuangan-dagang.js') ? page : page.replace('</body>', '<script src="/keuangan-dagang.js?v=1"></script></body>');
    res.set('Cache-Control', 'no-store').type('html').send(html);
  });

  app.get('/api/keuangan/akses', auth, (req, res) => {
    const admin = isAdmin(req.user.id);
    res.json({
      boleh: boleh(req.user.id), admin, siap: siap(),
      anggota: admin ? Object.values(db.users).filter((u) => !u.removed).map((u) => ({ id: u.id, name: u.name, username: u.username, avatar: pubUser(u).avatar, boleh: boleh(u.id) })) : undefined,
    });
  });
  app.post('/api/keuangan/akses', auth, onlyAdmin, (req, res) => {
    const { uid, boleh: ya } = req.body || {}, u = db.users[uid];
    if (!u || u.removed) return res.status(404).json({ error: 'Anggota tidak ada' });
    const k = K();
    k.akses = k.akses.filter((x) => x !== uid);
    if (ya) k.akses.push(uid);
    save(); res.json({ ok: true });
  });
  app.get('/api/keuangan/data', auth, onlyBoleh, (req, res) => {
    if (cache && Date.now() - cacheAt < 10000) return res.json(cache);
    kirim(res, gas('data'));
  });
  app.post('/api/keuangan/catat', auth, onlyBoleh, (req, res) => {
    const { jenis, isi } = req.body || {};
    if (!isi || typeof isi !== 'object' || !['keluar', 'lembaga'].includes(jenis)) return res.status(400).json({ error: 'Data tidak valid' });
    const jumlah = Number(isi.jumlah);
    if (!(jumlah > 0) || jumlah > 1e10 || !/^\d{4}-\d{2}-\d{2}$/.test(String(isi.tanggal))) return res.status(400).json({ error: 'Jumlah atau tanggal tidak valid' });
    const bersih = { tanggal: String(isi.tanggal), ket: String(isi.ket || '').slice(0, 100), jumlah };
    if (jenis === 'keluar') kirim(res, gas('tambah', { ...bersih, kategori: String(isi.kategori || '') }));
    else kirim(res, gas('hutang', { ...bersih, jenis: String(isi.jenis || '') }));
  });
  // 🛒 usaha dagang: disimpan di server ini (db.keuangan.dagang), bukan di Google Sheet
  const TYD = ['jual', 'modal', 'biaya', 'setor', 'tarik'];
  const DG = () => (K().dagang = K().dagang || []);
  const dgOut = () => ({ rows: DG() });
  app.get('/api/keuangan/dagang', auth, onlyBoleh, (req, res) => res.json(dgOut()));
  app.post('/api/keuangan/dagang', auth, onlyBoleh, (req, res) => {
    const b = req.body || {}, jml = Math.round(Number(b.jml)), hpp = Math.round(Number(b.hpp) || 0);
    if (!TYD.includes(b.ty) || !(jml > 0) || jml > 1e10 || hpp < 0 || hpp > 1e10 || !/^\d{4}-\d{2}-\d{2}$/.test(String(b.tgl))) return res.status(400).json({ error: 'Data dagang tidak valid' });
    const u = db.users[req.user.id] || {};
    const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ty: b.ty, jml, tgl: String(b.tgl), ket: String(b.ket || '').slice(0, 100), t: new Date().toISOString(), oleh: u.name || '' };
    if (b.ty === 'jual') r.hpp = hpp;
    if (b.ty === 'modal') r.src = b.src === 'laba' ? 'laba' : 'uang';
    DG().push(r); if (DG().length > 5000) DG().splice(0, DG().length - 5000);
    save(); res.json(dgOut());
  });
  app.delete('/api/keuangan/dagang/:id', auth, onlyBoleh, (req, res) => {
    const i = DG().findIndex((r) => r.id === req.params.id);
    if (i < 0) return res.status(404).json({ error: 'Catatan tidak ada' });
    DG().splice(i, 1); save(); res.json(dgOut());
  });
  app.post('/api/keuangan/asumsi', auth, onlyBoleh, onlyAdmin, (req, res) => {
    const isi = (req.body || {}).isi, out = {};
    if (!isi || typeof isi !== 'object') return res.status(400).json({ error: 'Data tidak valid' });
    Object.keys(isi).slice(0, 20).forEach((k) => { if (/^[a-zA-Z]{1,20}$/.test(k) && isi[k] !== '' && isFinite(Number(isi[k]))) out[k] = Number(isi[k]); });
    kirim(res, gas('asumsi', out));
  });
};

});
self.__SARANG.define('rooms', function (require, module, exports, process) { const setInterval = self.__SARANG.sInt, setTimeout = self.__SARANG.sTo, __dirname = '/app';
// Permainan bareng 2–4 orang: Ular Tangga.
// Semua aturan, dadu, dan uang dihitung di server supaya adil (tidak bisa dicurangi dari HP).
const crypto = require('crypto');
const roll = () => crypto.randomInt(1, 7);
const pick = (arr) => arr[crypto.randomInt(0, arr.length)];
const COLORS = ['#FF6F91', '#45A9DD', '#5BAE3F', '#F0A500'];

// ---------------- ULAR TANGGA ----------------
const LADDERS = { 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
const SNAKES = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
const ular = {
  min: 2, max: 4,
  init(room) { return { pos: Object.fromEntries(room.players.map((p) => [p.uid, 0])), last: null }; },
  act(room, uid, a, h) {
    const s = room.state, cur = room.players[room.turn];
    if (a.type !== 'roll' || cur.uid !== uid) return 'Bukan giliranmu';
    const d = roll(), from = s.pos[uid];
    let to = from + d, via = null, bounce = false;
    if (to > 100) { to = 200 - to; bounce = true; }
    const mid = to;
    if (LADDERS[to]) { to = LADDERS[to]; via = 'ladder'; } else if (SNAKES[to]) { to = SNAKES[to]; via = 'snake'; }
    s.pos[uid] = to;
    s.last = { uid, d, from, mid, to, via, bounce, n: (s.last ? s.last.n : 0) + 1 };
    const nm = h.name(uid);
    h.log(`${nm} dapat 🎲${d}` + (via === 'ladder' ? ` lalu naik tangga 🪜 ke ${to}!` : via === 'snake' ? ` lalu dimakan ular 🐍 turun ke ${to}` : ` → kotak ${to}`) + (bounce ? ' (memantul)' : ''));
    if (to === 100) return h.finish(uid, `🏆 ${nm} sampai di kotak 100!`);
    if (d === 6) { h.log(`${nm} dapat 6, main lagi! 🎉`); h.resetTimer(); } else h.next();
  },
  auto(room, uid, h) { this.act(room, uid, { type: 'roll' }, h); },
};

module.exports = function rooms({ io, db, save, newId, emitToChat, pubUser }) {
  const GAMES = { ular };
  const NAMES = { ular: 'Ular Tangga' };
  const rooms = {}; // id -> room (di memori; hilang kalau server restart)
  const TURN_MS = { ular: 30000 };
  const summary = (r) => ({ id: r.id, game: r.game, chatId: r.chatId, host: r.host, status: r.status, players: r.players.map((p) => p.uid), winner: r.winner || null, opts: r.opts });
  const META = { ular: { ladders: LADDERS, snakes: SNAKES } };
  const pub = (r) => ({ ...summary(r), players: r.players, turn: r.turn, deadline: r.deadline, state: r.state, log: r.log.slice(-25), result: r.result || null, now: Date.now(), meta: META[r.game] });
  function broadcast(r) {
    io.to('room:' + r.id).emit('room:state', pub(r));
    const chat = db.chats[r.chatId]; if (chat) emitToChat(chat, 'room:info', summary(r));
  }
  function helpers(r) {
    const h = {
      name: (uid) => (db.users[uid] ? db.users[uid].name : '?'),
      log: (t) => { r.log.push({ t, ts: Date.now() }); if (r.log.length > 80) r.log = r.log.slice(-80); },
      resetTimer: () => { r.deadline = Date.now() + TURN_MS[r.game]; },
      next: () => {
        const n = r.players.length; let i = r.turn;
        for (let k = 0; k < n; k++) { i = (i + 1) % n; if (!(r.state.out && r.state.out[r.players[i].uid]) && !r.players[i].left) break; }
        r.turn = i; if (r.state.phase) { r.state.phase = 'roll'; r.state.dbl = 0; }
        h.resetTimer();
      },
      finish: (winner, text, worth) => {
        r.status = 'end'; r.winner = winner; r.deadline = null; r.endedAt = Date.now(); h.log(text);
        r.result = { winner, worth: worth || null };
        r.players.forEach((p) => {
          const row = { id: newId(), uid: p.uid, g: r.game, score: p.uid === winner ? 100 : 25, level: null, ts: Date.now() };
          db.scores.push(row); io.emit('scores:update', row);
        });
        if (db.scores.length > 5000) db.scores = db.scores.slice(-5000);
        save();
      },
    };
    return h;
  }
  function doAct(r, uid, a) {
    const g = GAMES[r.game], h = helpers(r);
    const err = g.act(r, uid, a || {}, h);
    if (!err) broadcast(r);
    return err;
  }
  // giliran yang kelamaan dimainkan otomatis
  setInterval(() => {
    const now = Date.now();
    Object.values(rooms).forEach((r) => {
      if (r.status === 'play' && r.deadline && now > r.deadline) {
        const uid = r.players[r.turn].uid, h = helpers(r);
        h.log(`⏱️ ${h.name(uid)} kelamaan, dimainkan otomatis`);
        try { GAMES[r.game].auto(r, uid, h); } catch (e) { console.error('auto', e); h.next(); }
        if (r.status === 'play' && r.players[r.turn].uid === uid && r.deadline < now) h.next();
        broadcast(r);
      }
      if ((r.status === 'end' && now - r.endedAt > 3600000) || (r.status === 'lobby' && now - r.created > 2 * 3600000)) delete rooms[r.id];
    });
  }, 1000);

  function attach(socket, uid) {
    const member = (chatId) => db.chats[chatId] && db.chats[chatId].members.includes(uid);
    socket.on('room:create', ({ game, chatId, minutes } = {}, ack) => {
      if (!GAMES[game] || !member(chatId)) return ack && ack({ error: 'Tidak bisa membuat permainan' });
      const r = { id: newId(), game, chatId, host: uid, status: 'lobby', players: [{ uid, color: COLORS[0] }], turn: 0, deadline: null, state: null, log: [], created: Date.now(), opts: {} };
      rooms[r.id] = r; socket.join('room:' + r.id);
      helpers(r).log(`🎲 ${db.users[uid].name} membuat ${NAMES[game]}`);
      broadcast(r); ack && ack({ ok: true, room: pub(r) });
    });
    socket.on('room:watch', ({ id } = {}, ack) => {
      const r = rooms[id]; if (!r || !member(r.chatId)) return ack && ack({ error: 'Permainan sudah selesai atau tidak ditemukan' });
      socket.join('room:' + id); ack && ack({ ok: true, room: pub(r) });
    });
    socket.on('room:peek', ({ ids } = {}, ack) => {
      if (!Array.isArray(ids)) return ack && ack({});
      const out = {}; ids.slice(0, 50).forEach((id) => { const r = rooms[id]; out[id] = r && member(r.chatId) ? summary(r) : { id, gone: true }; });
      ack && ack(out);
    });
    socket.on('room:mine', (_, ack) => ack && ack(Object.values(rooms).filter((r) => r.status !== 'end' && member(r.chatId)).map(summary)));
    socket.on('room:join', ({ id } = {}, ack) => {
      const r = rooms[id]; if (!r || !member(r.chatId)) return ack && ack({ error: 'Permainan tidak ditemukan' });
      if (r.status !== 'lobby') return ack && ack({ error: 'Permainan sudah dimulai' });
      if (!r.players.some((p) => p.uid === uid)) {
        if (r.players.length >= GAMES[r.game].max) return ack && ack({ error: 'Pemain sudah penuh (maks 4)' });
        r.players.push({ uid, color: COLORS.find((c) => !r.players.some((p) => p.color === c)) });
        helpers(r).log(`👋 ${db.users[uid].name} ikut bermain`);
      }
      socket.join('room:' + id); broadcast(r); ack && ack({ ok: true, room: pub(r) });
    });
    socket.on('room:leave', ({ id } = {}, ack) => {
      const r = rooms[id]; if (!r) return ack && ack({ ok: true });
      const h = helpers(r), i = r.players.findIndex((p) => p.uid === uid);
      if (i < 0) return ack && ack({ ok: true });
      if (r.status === 'lobby') {
        r.players.splice(i, 1); h.log(`🚪 ${h.name(uid)} keluar`);
        if (!r.players.length) { r.status = 'end'; r.endedAt = Date.now(); h.log('Permainan dibatalkan'); }
        else if (r.host === uid) r.host = r.players[0].uid;
      } else if (r.status === 'play') {
        r.players[i].left = true; h.log(`🚪 ${h.name(uid)} keluar — gilirannya dimainkan otomatis`);
        if (r.players.filter((p) => !p.left).length <= 1) { const w = r.players.find((p) => !p.left); h.finish(w.uid, `🏆 ${h.name(w.uid)} menang karena pemain lain keluar`); }
        else if (r.turn === i) h.next();
      }
      broadcast(r); ack && ack({ ok: true });
    });
    socket.on('room:start', ({ id } = {}, ack) => {
      const r = rooms[id]; if (!r || r.host !== uid || r.status !== 'lobby') return ack && ack({ error: 'Hanya pembuat yang bisa mulai' });
      if (r.players.length < GAMES[r.game].min) return ack && ack({ error: 'Minimal 2 pemain' });
      r.status = 'play'; r.turn = 0; r.state = GAMES[r.game].init(r);
      const h = helpers(r); h.log(`▶️ Permainan dimulai! Giliran pertama: ${h.name(r.players[0].uid)}`); h.resetTimer();
      broadcast(r); ack && ack({ ok: true });
    });
    socket.on('room:act', ({ id, action } = {}, ack) => {
      const r = rooms[id]; if (!r || r.status !== 'play' || !r.players.some((p) => p.uid === uid)) return ack && ack({ error: 'Permainan tidak aktif' });
      const p = r.players.find((x) => x.uid === uid); if (p.left) return ack && ack({ error: 'Kamu sudah keluar' });
      let err; try { err = doAct(r, uid, action); } catch (e) { console.error('room act', e); err = 'Terjadi kesalahan'; }
      ack && ack(err ? { error: err } : { ok: true });
    });
  }
  return { attach };
};
module.exports.LADDERS = LADDERS; module.exports.SNAKES = SNAKES;

});
/* Balasan otomatis anggota keluarga dummy, supaya demo terasa hidup. */
(function (G) {
  const S = G.__SARANG;
  const LINES = {
    bima: ['Siap Ma 👍', 'Oke, nanti Papa kabari lagi ya', 'Mantap! 😄', 'Papa setuju 👌'],
    dafa: ['Hehe oke Ma 😁', 'Siap! Abis ini aku kerjain PR', 'Wkwk iya Ma', 'Aku mau ikut juga!'],
    nayla: ['Iya Mama 🥰', 'Asyiiik 🎉', 'Nayla sayang Mama 💖', 'Oke Ma!'],
    omalina: ['Iya Rin, Oma tunggu ya 😊', 'Alhamdulillah, makasih ya', 'Hati-hati di jalan ya', 'Oma doakan lancar 🤲'],
  };
  const STK = [['🐼', 'Makasih!'], ['🦄', 'Semangat!'], ['💞', 'Love You'], ['🐯', 'Siap!']];
  let n = 0, busy = false;
  G.__SARANG_BOT = async function (d) {
    try {
      const V = G.__SRV, db = V.db, U = S.U; if (!U || busy) return;
      const chat = db.chats[d && d.chatId]; if (!chat) return;
      const meId = U.demo.id;
      const others = Object.keys(U).filter((k) => k !== 'demo' && chat.members.includes(U[k].id));
      if (!others.length) return;
      busy = true;
      const who = others[n++ % others.length], uid = U[who].id;
      // dibaca
      const ids = [];
      db.messages.forEach((m) => { if (m.chatId === chat.id && m.from !== uid && !m.readBy.includes(uid)) { m.readBy.push(uid); if (!m.deliveredTo.includes(uid)) m.deliveredTo.push(uid); ids.push(m.id); } });
      if (ids.length) V.emitToChat(chat, 'chat:read', { chatId: chat.id, userId: uid, ids });
      await new Promise((r) => setTimeout(r, 700));
      S.io.to('u:' + meId).emit('typing', { chatId: chat.id, userId: uid, typing: true });
      await new Promise((r) => setTimeout(r, 1600 + Math.random() * 900));
      const pick = n % 3 === 0 ? { text: '[[stk:' + STK[n % STK.length].join('|') + ']]' } : { text: LINES[who][n % LINES[who].length] };
      const enc = await S.encJSON(who, U[who].priv, S.pubsOf(chat), pick);
      const msg = { id: V.newId(), chatId: chat.id, from: uid, enc, hasFile: false, ts: Date.now(), readBy: [uid], deliveredTo: [...chat.members] };
      db.messages.push(msg);
      S.io.to('u:' + meId).emit('typing', { chatId: chat.id, userId: uid, typing: false });
      V.emitToChat(chat, 'message:new', msg);
    } catch (e) { console.error('[Sarang demo] bot', e); }
    busy = false;
  };
})(self);

/* Isi data dummy keluarga Sarang (semua tokoh fiktif). */
(async function (G) {
  const S = G.__SARANG;
  S.req('./server');
  const V = G.__SRV, db = V.db, app = V.app;
  S.app = app;
  const KEYS = G.__SARANG_KEYS;
  const call = (method, path, body, token) => new Promise((resolve) => {
    const res = { statusCode: 200, done: false, status(c) { res.statusCode = c; return res; }, set() { return res; }, setHeader() {}, type() { return res; },
      json(o) { res.done = true; resolve({ status: res.statusCode, body: o }); }, send(o) { res.done = true; resolve({ status: res.statusCode, body: o }); }, redirect() { res.send(''); }, end() { res.send(''); } };
    app.handle({ method, path, url: path, query: {}, headers: { host: 'sarang.demo', authorization: token ? 'Bearer ' + token : '' }, body, protocol: 'https', get: () => '' }, res);
  });
  try {
    const C = G.crypto.subtle;
    const U = {}; // username -> {id, token, priv, pub}
    for (const k of KEYS) {
      const r = await call('POST', '/api/register', { username: k.username, name: k.name, password: k.password, code: 'sarang', avatar: k.avatar, pubKey: k.pubKey, encPriv: k.encPriv });
      if (r.status !== 200) throw new Error('register ' + k.username + ': ' + JSON.stringify(r.body));
      U[k.username] = { id: r.body.user.id, token: r.body.token, pub: k.pubKey,
        priv: await C.importKey('jwk', k.priv, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']) };
    }
    const prof = { demo: { bg: '#FFD6E0', frame: 'bunga', cover: 'taman', status: 'Masak rendang hari Minggu 🍛' }, bima: { bg: '#CDEBFA', frame: 'bintang', cover: 'pantai', status: 'Kerja dulu ya, nanti telepon' },
      dafa: { bg: '#C8F0D8', frame: 'api', anim: 'loncat', cover: 'angkasa', status: 'Juara Susun Kata 🏆' }, nayla: { bg: '#E3D7FF', frame: 'pelangi', anim: 'goyang', cover: 'pelangi', status: 'Lagi belajar iqro 📖' },
      omalina: { bg: '#FFE8A3', frame: 'emas', cover: 'kebun', status: 'Sayang cucu-cucu Oma 💛' } };
    for (const [u, p] of Object.entries(prof)) await call('PATCH', '/api/me', p, U[u].token);
    // --- Nagi si Naga Sarang (peliharaan keluarga) ---
    await call('GET', '/api/pet', null, U.bima.token);
    if (db.pet) {
      const p = db.pet, nm = (u) => db.users[U[u].id].name, T = Date.now();
      Object.assign(p, { hatch: 8, level: 7, xp: 60, coins: 245, s: { hunger: 62, clean: 74, fun: 81, energy: 58 }, own: ['topi', 'kacamata', 'syal', 'balon', 'bgpantai'], wear: { head: 'topi', neck: 'syal', bg: 'bgpantai' } });
      p.log = [[ 'dafa', 9 * 864e5, '🐣 ' + nm('dafa') + ' menetaskan telur! Selamat datang, Nagi!' ], [ 'nayla', 3 * 864e5, '🍰 ' + nm('nayla') + ' memberi Kue' ],
        [ 'bima', 2 * 864e5, '🛁 ' + nm('bima') + ' memandikan Nagi' ], [ 'omalina', 864e5, '🎉 Nagi naik ke Level 7! Bonus 50 koin' ], [ 'dafa', 3 * 3600e3, '⚽ ' + nm('dafa') + ' mengajak Nagi main bola' ]]
        .map(([u, ago, t]) => ({ uid: U[u].id, t, ts: T - ago }));
    }
    // token pendaftaran tidak dipakai lagi (orang login sendiri dengan akun demo)
    Object.keys(db.tokens).forEach((t) => delete db.tokens[t]);
    const now = Date.now(), MIN = 60e3, H = 3600e3, DAY = 864e5;
    const id = (u) => U[u].id;
    const all = Object.keys(U);
    // obrolan
    const fam = Object.values(db.chats).find((c) => c.isFamily);
    fam.name = 'Keluarga Sarang 🏡';
    const mk = (type, name, members) => { const c = { id: V.newId(), type, name, members: members.map(id), createdBy: id('demo') }; db.chats[c.id] = c; return c; };
    const dmPapa = mk('dm', null, ['demo', 'bima']);
    const dmNayla = mk('dm', null, ['demo', 'nayla']);
    const dmOma = mk('dm', null, ['demo', 'omalina']);
    const grArisan = mk('group', 'Liburan ke Pantai 🏖️', ['demo', 'bima', 'dafa', 'nayla']);
    const pubsOf = (chat) => Object.fromEntries(chat.members.map((m) => [m, Object.values(U).find((x) => x.id === m).pub]));
    const byId = (uid) => Object.values(U).find((x) => x.id === uid);
    async function put(chat, from, ago, payload, extra) {
      const enc = await S.encJSON(from, U[from].priv, pubsOf(chat), payload);
      const ts = now - ago;
      const m = { id: V.newId(), chatId: chat.id, from: id(from), enc, hasFile: !!payload.file, ts, readBy: [...chat.members], deliveredTo: [...chat.members], ...(extra || {}) };
      if (extra && extra.unread) { m.readBy = [id(from)]; delete m.unread; }
      db.messages.push(m);
      return m;
    }
    const stk = (e, t) => ({ text: `[[stk:${e}|${t}]]` });
    // foto dummy digambar di kanvas (tanpa foto orang sungguhan)
    async function photo(emoji, c1, c2, label) {
      try {
        const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480;
        const x = cv.getContext('2d'); if (!x) return null;
        const g = x.createLinearGradient(0, 0, 640, 480); g.addColorStop(0, c1); g.addColorStop(1, c2);
        x.fillStyle = g; x.fillRect(0, 0, 640, 480);
        x.font = '170px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emoji, 320, 215);
        x.font = '600 30px Fredoka, sans-serif'; x.fillStyle = 'rgba(255,255,255,.95)'; x.fillText(label, 320, 410);
        const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png')); if (!blob) return null;
        const e = await KC.encryptFile(await blob.arrayBuffer()), fn = V.newId() + V.newId() + '.bin';
        S.FILES[fn] = e.ct;
        return { url: '/files/' + fn, k: e.k, iv: e.iv, size: blob.size, name: label + '.png', type: 'image/png', w: 640, h: 480 };
      } catch (err) { return null; }
    }
    // --- Grup keluarga ---
    let a = await put(fam, 'omalina', 3 * DAY + 9 * H, stk('🐱', 'Selamat Pagi!'));
    await put(fam, 'bima', 3 * DAY + 8.7 * H, { text: 'Pagi Oma! Sudah sarapan belum? 😊' });
    await put(fam, 'omalina', 3 * DAY + 8.5 * H, { text: 'Sudah, bubur ayam. Nanti sore cucu-cucu main ke rumah Oma ya' });
    await put(fam, 'dafa', 3 * DAY + 8.2 * H, stk('🦁', 'Main Yuk!'));
    const f1 = await photo('🍰', '#FFB3C8', '#FFE08A', 'Kue buatan Oma');
    if (f1) await put(fam, 'omalina', 2 * DAY + 6 * H, { text: 'Oma bikin bolu pandan, siapa mau? 🍰', file: f1 });
    a = await put(fam, 'nayla', 2 * DAY + 5.8 * H, { text: 'Mauuu! Sisain buat Nayla ya Oma 🥺' });
    await put(fam, 'demo', 2 * DAY + 5.5 * H, { text: 'Nanti Mama jemput jam 4 ya, sekalian ambil kuenya 😄' }, { reacts: { [id('omalina')]: '❤️', [id('nayla')]: '🥰' } });
    await put(fam, 'bima', DAY + 13 * H, { text: 'Jangan lupa Sabtu ini kita ke pasar ikan, Dafa ikut?' });
    const q = await put(fam, 'dafa', DAY + 12.8 * H, { text: 'Ikut Pa! Tapi pulangnya beli es krim ya 🍦' });
    await put(fam, 'bima', DAY + 12.5 * H, { text: 'Boleh, kalau PR matematikanya sudah selesai 😁', reply: { id: q.id, from: id('dafa'), prev: 'Ikut Pa! Tapi pulangnya beli es krim ya 🍦' } });
    await put(fam, 'dafa', DAY + 12.4 * H, stk('🐯', 'Siap!'), { reacts: { [id('bima')]: '👍' } });
    const f2 = await photo('🐟', '#7CCBF2', '#4DB6AC', 'Pasar ikan');
    if (f2) await put(fam, 'bima', 5 * H, { text: 'Dapat kakap merah segar 🐟', file: f2 });
    await put(fam, 'demo', 4.6 * H, { text: 'Wah besar! Mama bakar pakai sambal kecap ya nanti malam 🔥' });
    await put(fam, 'omalina', 3 * H, { text: 'Oma ikut makan ya 😋' }, { unread: true });
    await put(fam, 'nayla', 2.2 * H, stk('🎉', 'Hore!'), { unread: true });
    await put(fam, 'dafa', 40 * MIN, { text: '@Mama skor Susun Kata aku 92, kalahin dong 😎', mentions: [id('demo')] }, { unread: true });
    // --- DM Papa ---
    await put(dmPapa, 'bima', DAY + 3 * H, { text: 'Ma, tagihan listrik sudah Papa bayar ya' });
    await put(dmPapa, 'demo', DAY + 2.9 * H, { text: 'Makasih Pa 🙏 Nanti pulang beli galon sekalian ya' });
    await put(dmPapa, 'bima', DAY + 2.8 * H, stk('🐯', 'Siap!'));
    await put(dmPapa, 'bima', 1.5 * H, { text: 'Papa pulang agak telat, ada rapat sampai jam 6' }, { unread: true });
    // --- DM Nayla ---
    await put(dmNayla, 'nayla', 6 * H, { text: 'Ma, besok bawa bekal nasi goreng ya 🍳' });
    await put(dmNayla, 'demo', 5.9 * H, { text: 'Oke sayang, pakai telur mata sapi ya' });
    await put(dmNayla, 'nayla', 5.8 * H, stk('🐰', 'Sayang Mamah'), { reacts: { [id('demo')]: '❤️' } });
    // --- DM Oma ---
    await put(dmOma, 'omalina', 2 * DAY, { text: 'Rina, resep rendang Oma sudah Oma tulis, nanti Oma kasih kertasnya' });
    await put(dmOma, 'demo', 2 * DAY - 10 * MIN, { text: 'Asyik, makasih Ma 🥰' });
    // --- Grup liburan ---
    await put(grArisan, 'bima', 3 * DAY, { text: 'Libur sekolah nanti kita ke pantai 3 hari ya' });
    await put(grArisan, 'nayla', 3 * DAY - 20 * MIN, { text: 'Yeay! Nayla mau bikin istana pasir 🏰' });
    await put(grArisan, 'dafa', 3 * DAY - 15 * MIN, { text: 'Aku mau snorkeling 🤿' });
    await put(grArisan, 'demo', 2 * DAY + 2 * H, { text: 'Mama sudah cek penginapan, ada yang dekat pantai dan ada kolam renang 🏊' });
    await put(grArisan, 'bima', 2 * DAY + 1.5 * H, { text: 'Mantap, booking yang itu saja Ma 👍' }, { reacts: { [id('demo')]: '👍', [id('dafa')]: '🔥' } });
    db.messages.sort((x, y) => x.ts - y.ts);
    // --- Kalender keluarga ---
    const allPubs = Object.fromEntries(Object.values(U).map((x) => [x.id, x.pub]));
    const ymd = (d) => d.toISOString().slice(0, 10);
    const tz = new Date().getTimezoneOffset();
    async function ev(from, daysFromNow, p, opt) {
      const d = new Date(now + daysFromNow * DAY);
      const date = p.kind === 'birthday' ? String(d.getFullYear() - (opt.age || 0)) + ymd(d).slice(4) : ymd(d);
      const e = { id: V.newId(), from: id(from), enc: await S.encJSON(from, U[from].priv, allPubs, p), date, time: opt.time || null, tz,
        repeat: p.kind === 'birthday' ? 'yearly' : 'none', remind: opt.remind || 'd1h0', createdAt: now - 10 * DAY, sent: [] };
      db.events[e.id] = e;
    }
    await ev('demo', 5, { kind: 'birthday', title: 'Ulang tahun Nayla', emoji: '🎂', note: 'Kue cokelat + balon ungu' }, { age: 8 });
    await ev('bima', 2, { kind: 'event', title: 'Ke pasar ikan', emoji: '🐟', note: 'Berangkat pagi biar dapat yang segar' }, { time: '06:30' });
    await ev('demo', 12, { kind: 'event', title: 'Liburan ke pantai', emoji: '🏖️', note: 'Bawa sunblock dan baju ganti' }, { time: '07:00' });
    await ev('omalina', 20, { kind: 'birthday', title: 'Ulang tahun Oma Lina', emoji: '🎂', note: 'Makan malam bersama di rumah Oma' }, { age: 67 });
    await ev('dafa', -3, { kind: 'event', title: 'Lomba sains Dafa', emoji: '🔬', note: 'Juara 2 🏆' }, { time: '08:00' });
    await ev('demo', 0, { kind: 'event', title: 'Arisan keluarga', emoji: '🎉', note: 'Di rumah Oma' }, { time: '16:00', remind: 'h1' });
    // --- Skor game ---
    const G6 = ['hewan', 'kata', 'iqro', 'hantu', 'bayang', 'bendera'];
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const u = all[Math.floor(rnd() * all.length)], g = G6[Math.floor(rnd() * G6.length)];
      db.scores.push({ id: V.newId(), uid: id(u), g, score: Math.round(30 + rnd() * 65), level: ['mudah', 'sedang', 'sulit'][Math.floor(rnd() * 3)], ts: now - Math.floor(rnd() * 12 * DAY) });
    }
    db.scores.push({ id: V.newId(), uid: id('dafa'), g: 'kata', score: 92, level: 'sedang', ts: now - 45 * MIN });
    db.scores.sort((x, y) => x.ts - y.ts);
    // --- yang sedang online & terakhir dilihat ---
    const ghost = (uid) => { (V.sockets[uid] = V.sockets[uid] || new Set()).add({ visible: false, id: 'ghost-' + uid }); };
    ghost(id('bima')); ghost(id('omalina'));
    db.users[id('dafa')].lastSeen = now - 25 * MIN; db.users[id('nayla')].lastSeen = now - 2 * H;
    S.U = U; S.byId = byId; S.pubsOf = pubsOf;
  } catch (e) { console.error('[Sarang demo] seed gagal', e); }
  S.ready();
})(self);
