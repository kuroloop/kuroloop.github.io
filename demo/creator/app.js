(function () {
'use strict';

/* ================= util ================= */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var rp = function (n) { return 'Rp' + Math.round(n || 0).toLocaleString('id-ID'); };
var rpk = function (n) {
  n = n || 0; var a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e6) return s + 'Rp' + (a / 1e6).toFixed(2).replace('.', ',').replace(/,?0+$/, '') + ' jt';
  if (a >= 1e3) return s + 'Rp' + Math.round(a / 1e3) + ' rb';
  return s + 'Rp' + a;
};
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('lumi_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('lumi_' + k, JSON.stringify(v)); } catch (e) {} },
  del: function (k) { try { localStorage.removeItem('lumi_' + k); } catch (e) {} }
};
var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
var HARI_P = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var D = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
var ds = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
var weekStart = function (d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var k = (x.getDay() + 6) % 7; return addDays(x, -k); };
var dShort = function (d) { return d.getDate() + ' ' + BULAN[d.getMonth()]; };
var initials = function (s) { s = String(s || '?').replace(/LUMI$/i, ''); return (s.slice(0, 2)).toUpperCase(); };
var toMin = function (t) { var p = String(t || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); };
var fmtMin = function (m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); };

/* ================= icons ================= */
var IC = {
  home: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.5 5 2.5-5 2.5z"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  move: '<path d="M5 12h14M15 8l4 4-4 4"/>',
  chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
  shirt: '<path d="M8 3 4 6v4l3-1v12h10V9l3 1V6l-4-3c0 2-2 3-4 3S8 5 8 3z"/>',
  pin: '<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  dn: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  live: '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4"/>',
  cam: '<path d="M3 8h3l2-3h8l2 3h3v11H3z"/><circle cx="12" cy="13" r="4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  ops: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  fire: '<path d="M12 21c-4 0-7-2.7-7-6.5 0-3 2-5 3.5-6.5.3 1.6 1.2 2.7 2.3 3C10.5 7.5 12.5 4.5 15 3c-.4 2.6.8 4.4 2.2 6 1.1 1.3 1.8 2.9 1.8 4.9C19 18.2 16 21 12 21z"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
};
var ic = function (n, s, w) { return '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; };

/* ================= sound (Web Audio, tanpa file) ================= */
var Sound = (function () {
  var ctx = null, on = store.get('sound', true);
  function ac() { if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(freq, dur, type, vol, slide, delay) {
    var c = ac(); if (!c || !on) return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, from, to, vol) {
    var c = ac(); if (!c || !on) return;
    var n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  function buzz(ms) { if (on && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  return {
    unlock: function () { ac(); },
    tap: function () { tone(1400, 0.05, 'sine', 0.08, 700); buzz(6); },
    nav: function () { tone(620, 0.07, 'triangle', 0.12, 900); tone(1240, 0.06, 'sine', 0.06, null, 0.05); buzz(8); },
    toggle: function () { tone(660, 0.06, 'sine', 0.05); tone(990, 0.08, 'sine', 0.05, null, 0.06); buzz(8); },
    success: function () { tone(660, 0.12, 'sine', 0.06); tone(880, 0.12, 'sine', 0.06, null, 0.09); tone(1320, 0.2, 'sine', 0.05, null, 0.18); buzz([10, 40, 10]); },
    error: function () { tone(180, 0.18, 'square', 0.035, 120); buzz([30, 30, 30]); },
    whoosh: function (dark) { noise(0.55, dark ? 2400 : 300, dark ? 250 : 2600, 0.1); },
    drag: function () { tone(300, 0.03, 'triangle', 0.03); },
    open: function () { tone(440, 0.09, 'sine', 0.045, 660); },
    close: function () { tone(660, 0.08, 'sine', 0.04, 420); },
    login: function () { tone(110, 0.5, 'sawtooth', 0.03, 55); noise(0.6, 600, 120, 0.06); tone(220, 0.25, 'sine', 0.05, null, 0.2); },
    get on() { return on; },
    set on(v) { on = !!v; store.set('sound', on); }
  };
})();

/* ================= state ================= */
var S = {
  token: store.get('token', null), profile: store.get('profile', null), data: null, page: store.get('page', 'home'),
  dark: store.get('dark', false), kasW: 'bca', kasF: 'all', dir: 'out', lapM: 'in', lapR: 12, lapSel: -1,
  plDay: null, plCat: 'all', calM: null, calMode: 'in', calSel: null, fw: 'bca', lapTab: 'uang', smP: 'youtube', ytM: 'subs', ytSort: 'views', igM: 'reach', igSort: 'views', ytTgt: store.get('ytTgt', 3), per: (function (v) { return v === 'wnow' || v === 'mnow' || !v ? 'm:' + ds(new Date()).slice(0, 7) : v; })(store.get('per', '')), crewSel: -1, mSize: 'L', lokF: 'all', lokQ: '', tlFilter: 'all'
};
var PAGES = [
  ['home', 'Beranda', 'home'], ['planner', 'Kalender', 'cal'], ['laporan', 'Laporan', 'chart'], ['kas', 'Kas', 'wallet'],
  ['crew', 'Crew', 'users'], ['merch', 'Merch', 'shirt'], ['lokasi', 'Lokasi', 'pin']
];
document.documentElement.classList.toggle('dark', !!S.dark);
document.documentElement.lang = store.get('lang', 'id');

/* ================= server ================= */
function call(fn) {
  var args = Array.prototype.slice.call(arguments, 1);
  return new Promise(function (res, rej) {
    google.script.run.withSuccessHandler(function (r) {
      if (r && r.ver) verCheck(r.ver, r.appUrl);
      res(r);
    }).withFailureHandler(function (e) {
      var msg = (e && e.message) || String(e);
      if (/Script function not found/i.test(msg)) ping();
      if (msg.indexOf('SESSION_EXPIRED') >= 0) { logoutLocal('Sesi habis, silakan masuk lagi.'); }
      rej(new Error(msg));
    })[fn].apply(null, args);
  });
}

/* ================= notifikasi versi baru ================= */
var UPD = { base: '', shown: false, url: window.PAGE_URL || '' };
function verCheck(v, url) {
  if (url) UPD.url = url;
  if (!v) return;
  if (!UPD.base) { UPD.base = v; return; }
  if (v === UPD.base || UPD.shown) return;
  UPD.shown = true;
  var el = document.createElement('div');
  el.className = 'updbar'; el.setAttribute('role', 'alert');
  el.innerHTML = '<div><b>Versi baru sistem tersedia.</b><span>Muat ulang agar memakai pembaruan terbaru.</span></div>' +
    '<a class="btn red" target="_top" href="' + esc(UPD.url || '#') + '" data-upd="1">Muat ulang sekarang</a>';
  document.body.appendChild(el);
  Sound.open();
}
var lastPing = 0;
function ping() {
  lastPing = Date.now();
  try { google.script.run.withSuccessHandler(function (r) { if (r) verCheck(r.ver, r.appUrl); }).withFailureHandler(function () {}).apiPing(); } catch (e) {}
}
setInterval(function () { if (!document.hidden) ping(); }, 90000 + Math.floor(Math.random() * 15000));
document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastPing > 60000) ping(); });
document.addEventListener('click', function (ev) {
  var ig = ev.target.closest('[data-upd-ig]');
  if (ig) { if (ig.getAttribute('href') === '#') { ev.preventDefault(); toast('Sebentar, link sedang disiapkan...'); return; } var wi = null; try { wi = window.open(ig.href, '_top'); } catch (e3) {} if (wi) ev.preventDefault(); return; }
  var el = ev.target.closest('[data-upd]'); if (!el) return;
  if (window.IN_PWA) { ev.preventDefault(); try { window.top.postMessage({ lumi: 'reload' }, '*'); } catch (e4) {} return; }
  var url = UPD.url || el.getAttribute('href');
  if (!url || url === '#') return;
  var w = null;
  try { w = window.open(url, '_top'); } catch (e2) {}
  if (w) ev.preventDefault();
});

/* ================= model ================= */
function catOf(label, isIn) {
  var k = String(label || '').toLowerCase();
  if (/operasional|tendem/.test(k)) return 'Biaya operasional';
  if (/gaji/.test(k)) return 'Gaji tim';
  if (/tarik tunai/.test(k)) return 'Tarik tunai';
  if (/pinjem|pinjam|tsc/.test(k)) return 'Pinjaman';
  if ((/(^|\s)(wd|tf ke|transfer ke)|^bca$|ke bca/.test(k) || /^tf (ke )?(bca|dika|raka)/.test(k)) && !isIn) return 'Transfer internal';
  if (/dana/.test(k) && isIn) return 'Dari DANA';
  if (/wd|tiktok/.test(k)) return 'WD TikTok';
  if (/baju|kaos|bahan|jahit|benang/.test(k)) return 'Merch';
  if (/lokasi/.test(k)) return 'Lokasi';
  if (/dupa|minyak|darah|kembang/.test(k)) return 'Ritual';
  if (/kuota|pulsa|mifi|by\.u|simpati|capcut|promote/.test(k)) return 'Kuota & alat';
  if (/makan|kopi|baso|cimol|rokok|warung/.test(k)) return 'Konsumsi';
  if (/bensin|etoll|e-toll|gocar|grab|parkir|mobil/.test(k)) return 'Transport';
  if (/^tf|viewer|viewrs|saweran|masuk|pemasukan/.test(k) && isIn) return 'TF viewers';
  if (/saldo awal/.test(k)) return 'Saldo awal';
  return isIn ? 'Masuk lain' : 'Lain-lain';
}
var M = {};
function model() {
  var d = S.data; M = {};
  var rows = function (arr, w) { return (arr || []).map(function (r) { return { date: r[0], label: r[1], inn: r[2], out: r[3], saldo: r[4], note: r[5], row: r[6], w: w, cat: catOf(r[1], r[2] > 0) }; }); };
  M.bca = rows(d.bca, 'bca'); M.dana = rows(d.dana, 'dana');
  var dated = M.bca.filter(function (r) { return r.date; });
  M.last = dated.length ? D(dated[dated.length - 1].date) : new Date();
  M.today = D(d.today);
  M.ws = weekStart(M.last);
  M.saldoBca = M.bca.length ? M.bca[M.bca.length - 1].saldo : 0;
  M.saldoDana = M.dana.length ? M.dana[M.dana.length - 1].saldo : 0;
  M.weeks = [];
  for (var i = 23; i >= 0; i--) { var s = addDays(M.ws, -7 * i); M.weeks.push(agg(s, addDays(s, 7))); }
  M.cw = M.weeks[23]; M.pw = M.weeks[22];
  var mset = {}; M.bca.forEach(function (r) { if (r.date) mset[r.date.slice(0, 7)] = 1; }); mset[ds(M.today).slice(0, 7)] = 1;
  M.monthKeys = Object.keys(mset).sort().reverse();
  M.months = M.monthKeys.slice().reverse().slice(-12).map(function (k) { var s = D(k + '-01'); var m = agg(s, new Date(s.getFullYear(), s.getMonth() + 1, 1)); m.key = k; return m; });
  M.P = periodAgg(S.per);
  M.planner = (d.planner || []).map(function (r) { return { date: r[0], start: String(r[1] || ''), end: String(r[2] || ''), title: r[3], cat: String(r[4] || 'ops').toLowerCase(), who: String(r[5] || ''), status: String(r[6] || 'booked').toLowerCase(), lokasi: r[7], row: r[r.length - 1], checklist: r.length >= 14 ? String(r[8] || '').split('|').filter(Boolean) : [], gift: r.length >= 14 ? +r[9] || 0 : 0, biaya: r.length >= 14 ? +r[10] || 0 : 0, viewers: r.length >= 14 ? r[11] : '', pnote: r.length >= 14 ? r[12] : '' }; });
  M.lokasi = (d.lokasi || []).map(function (r) { return { name: r[0], area: r[1], st: String(r[2] || 'plan').toLowerCase(), lvl: +r[3] || 0, cost: +r[4] || 0, inc: +r[5] || 0, views: r[6], last: r[7], fav: r[8] === true || String(r[8]).toUpperCase() === 'TRUE', note: r[9], row: r[r.length - 1] }; });
  M.merch = (d.merch || []).map(function (r) { return { name: r[0], price: +r[1] || 0, S: +r[2] || 0, M: +r[3] || 0, L: +r[4] || 0, XL: +r[5] || 0, row: r[r.length - 1] }; });
  M.mlog = (d.merchLog || []).map(function (r) { return { date: r[0], name: r[1], size: r[2], qty: +r[3] || 1, buyer: r[4], val: +r[5] || 0, note: r[6] }; });
  M.mcost = M.bca.concat(M.dana).filter(function (r) { return r.out && /bahan|jahit|benang|baju|kaos|sablon/i.test(r.label); });
  M.sm = (d.sosmed || []).map(function (r) { return { date: r[0], p: String(r[1] || '').toLowerCase(), followers: +r[2] || 0, views: +r[3] || 0, count: +r[4] || 0, src: r[5], note: r[6] }; }).filter(function (x) { return x.date; }).sort(function (x, y) { return x.date.localeCompare(y.date); });
  M.smTop = (d.sosmedTop || []).map(function (r) { return { p: String(r[0] || '').toLowerCase(), id: r[1], title: r[2], date: r[3], views: +r[4] || 0, likes: +r[5] || 0, comments: +r[6] || 0, reach: +r[7] || 0, saves: +r[8] || 0, shares: +r[9] || 0, link: r[10], thumb: r[11], dur: +r[13] || 0, hour: String(r[14] || '') }; });
  M.smSt = d.sosmedStatus || { yt: {}, ig: {} };
  M.ytAn = d.ytAn || null;
  M.igAn = d.igAn && d.igAn.media ? d.igAn : null;
  M.crew = (d.crew || []).map(function (r) { return { user: r[0], name: r[1] }; });
}

var BULAN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function agg(s, e) {
  var w = { start: s, end: e, inn: 0, out: 0, tendem: 0, gaji: 0, tarik: 0, tarikN: 0, tendemN: 0, cats: {}, srcs: {} };
  M.bca.forEach(function (r) {
    if (!r.date || r.cat === 'Saldo awal') return; var x = D(r.date); if (x < s || x >= e) return;
    w.inn += r.inn; w.out += r.out;
    if (r.out) w.cats[r.cat] = (w.cats[r.cat] || 0) + r.out;
    if (r.inn) w.srcs[r.cat] = (w.srcs[r.cat] || 0) + r.inn;
    if (r.cat === 'Biaya operasional') { w.tendem += r.out; w.tendemN++; }
    if (r.cat === 'Gaji tim') w.gaji += r.out;
    if (r.cat === 'Tarik tunai') { w.tarik += r.out; w.tarikN++; }
  });
  return w;
}
/* periode: 'wnow' minggu ini, 'mnow' bulan ini, 'm:YYYY-MM' bulan tertentu, 'all' semua */
function periodAgg(key) {
  var t = M.today, s, e, name, label;
  if (key === 'wnow') { s = weekStart(t); e = addDays(s, 7); name = 'minggu ini'; label = dShort(s) + ' – ' + dShort(addDays(s, 6)); }
  else if (key === 'all') { s = new Date(2000, 0, 1); e = addDays(t, 1); var f = M.bca.filter(function (r) { return r.date; })[0]; name = 'semua periode'; label = (f ? dShort(D(f.date)) + ' ' + D(f.date).getFullYear() : '') + ' – sekarang'; }
  else {
    var k = key === 'mnow' ? ds(t).slice(0, 7) : String(key).slice(2);
    s = D(k + '-01'); e = new Date(s.getFullYear(), s.getMonth() + 1, 1);
    name = key === 'mnow' ? 'bulan ini' : BULAN[s.getMonth()] + ' ' + s.getFullYear();
    label = BULAN_P[s.getMonth()] + ' ' + s.getFullYear();
  }
  var p = agg(s, e); p.key = key; p.name = name; p.label = label; p.days = Math.round((Math.min(e, addDays(t, 1)) - s) / 864e5);
  return p;
}
function perBar(i) {
  var lab = S.per === 'all' ? 'Semua' : M.P.label;
  return '<div class="perbar rise" style="--i:' + (i || 1) + '"><button type="button" class="perbtn" data-act="perOpen">' + ic('cal', 15) + '<span>Periode</span><b>' + lab + '</b>' + ic('chev', 14) + '</button></div>';
}
function perSheet() {
  var years = {}; M.monthKeys.forEach(function (k) { years[k.slice(0, 4)] = 1; }); years[String(M.today.getFullYear())] = 1;
  var cur = S.per === 'all' ? '' : (S.per.indexOf('m:') === 0 ? S.per.slice(2) : ds(M.today).slice(0, 7));
  var html = '<h2>Pilih periode</h2>' + Object.keys(years).sort().reverse().map(function (y) {
    return '<div style="font-size:13px;color:var(--mut);margin:14px 2px 8px">' + y + '</div><div class="mgrid">' + BULAN.map(function (b, i) {
      var k = y + '-' + ('0' + (i + 1)).slice(-2), has = M.monthKeys.indexOf(k) >= 0;
      return '<button type="button" data-act="per" data-v="m:' + k + '" class="' + (k === cur ? 'on' : '') + '"' + (has ? '' : ' disabled') + '>' + b + '</button>';
    }).join('') + '</div>';
  }).join('') + '<button type="button" class="btn ' + (S.per === 'all' ? '' : 'ghost') + ' block" data-act="per" data-v="all" style="margin-top:16px">Semua periode</button>';
  openSheet(html);
}

/* ================= bahasa (ID / EN) ================= */
var LANG = store.get('lang', 'id');
var EN_PHRASES = [
  ['Masuk ke markas Lumi Kreasi', 'Enter the Lumi Kreasi HQ'], ['Selamat malam', 'Good evening'], ['MASUK', 'SIGN IN'],
  ['Username atau password salah.', 'Wrong username or password.'], ['Isi username dan password.', 'Enter your username and password.'],
  ['Terlalu banyak percobaan. Coba lagi 10 menit lagi.', 'Too many attempts. Try again in 10 minutes.'], ['Sesi habis, silakan masuk lagi.', 'Session expired, please sign in again.'],
  ['Lumi Kreasi · dashboard internal', 'Lumi Kreasi · internal dashboard'],
  ['Versi baru sistem tersedia.', 'A new version is available.'], ['Muat ulang agar memakai pembaruan terbaru.', 'Reload to use the latest update.'], ['Muat ulang sekarang', 'Reload now'],
  ['Jadwal + uang dalam satu tampilan', 'Schedule + money in one view'], ['Tambah jadwal di tanggal ini', 'Add schedule on this date'], ['Transaksi hari ini', "Today's transactions"],
  ['Uang masuk & keluar · BCA + DANA', 'Money in & out · BCA + DANA'], ['Bagaimana konten jadi uang · BCA', 'How content turns into money · BCA'],
  ['Gaji tetap & biaya operasional', 'Profit share & operational cost'], ['Stok di satu tempat', 'Stock in one place'], ['Database tempat syuting', 'Shooting location database'],
  ['Ke mana uangnya', 'Where the money went'], ['Transaksi terakhir', 'Latest transactions'], ['Catat cepat', 'Quick entry'], ['Catat transaksi', 'Add transaction'],
  ['Pilih sumber dana BCA atau DANA', 'Choose BCA or DANA as the source'], ['Simpan ke sheet', 'Save to sheet'], ['Saldo baris terakhir di sheet', 'Balance on the last sheet row'],
  ['Hari ini di lapangan', 'Today in the field'], ['Geser kartu untuk ubah jam', 'Drag a card to change the time'], ['Belum ada jadwal hari ini.', 'No schedule today.'],
  ['Belum ada jadwal berikutnya.', 'Nothing scheduled next.'], ['Tambah jadwal', 'Add schedule'], ['Setelah itu', 'After that'], ['Berikutnya', 'Up next'], ['Malam kamu', 'Your night'],
  ['Ketuk batang untuk lihat angkanya', 'Tap a bar to read it'], ['Ketuk batang untuk detail', 'Tap a bar for details'], ['Per minggu (Senin–Minggu)', 'Per week (Mon–Sun)'],
  ['Biaya per lokasi', 'Cost per location'], ['Biaya dibanding pemasukan live; lokasi yang rugi tampil merah', 'Cost vs live income; loss-making locations show red'],
  ['Minggu terbaik', 'Best week'], ['Minggu terakhir', 'Latest week'], ['Bulan terbaik', 'Best month'], ['Bulan terakhir', 'Latest month'],
  ['minggu sebelumnya', 'weeks before'], ['bulan sebelumnya', 'months before'], ['[belum ada pembanding]', '[no comparison yet]'],
  ['Dibayar ke crew', 'Paid to crew'], ['Biaya operasional per hari', 'Operational cost per day'], ['Log biaya operasional', 'Operational cost log'], ['Bayar biaya operasional', 'Pay operational cost'], ['Biaya operasional', 'Operational cost'], ['Dibayar per pengeluaran', 'Paid per expense'], ['pembayaran', 'payments'], ['Gajian tanpa nama', 'Unnamed payout'],
  ['Tarif beda-beda; tulis nama crew & lokasi di kolom Catatan', 'Rates vary; write crew name & location in the Notes column'],
  ['Tulis "gajian dika" / "gajian raka"', 'Write "gajian dika" / "gajian raka"'], ['Dibayar per pengeluaran', 'Paid per expense'], ['Bagi hasil', 'Profit share'],
  ['Terjual tercatat', 'Recorded sales'], ['Modal produksi', 'Production cost'], ['Sisa stok', 'Stock left'], ['Penjualan terakhir', 'Latest sales'],
  ['Pilih ukuran, lalu + / −', 'Pick a size, then + / −'], ['Catat terjual', 'Record sale'], ['Selisih jual − modal', 'Sales − cost'], ['Bahan, jahit, benang, restock', 'Fabric, sewing, thread, restock'],
  ['Cari lokasi, kota, juru kunci...', 'Search location, city, caretaker...'], ['Level seram', 'Scare level'], ['Masuk live', 'Live income'], ['Lokasi baru', 'New location'],
  ['Belum ada lokasi. Tambah dari tombol di atas, atau isi sheet LUMI_LOKASI.', 'No locations yet. Add one above or fill the LUMI_LOKASI sheet.'], ['Tidak ada yang cocok.', 'No matches.'],
  ['Checklist bawaan', 'Packing checklist'], ['Setelah selesai (diisi nanti)', 'After it ends (fill later)'], ['Tandai selesai', 'Mark done'], ['Ubah hasil', 'Edit result'],
  ['Sedang berjalan', 'In progress'], ['Sudah lewat', 'Past'], ['Jadwal baru', 'New schedule'], ['Ubah jadwal', 'Edit schedule'], ['Geser jadwal', 'Move schedule'],
  ['Password saat ini', 'Current password'], ['Password baru', 'New password'], ['Wajib untuk menyimpan', 'Required to save'], ['Kosongkan jika tidak diganti', 'Leave empty to keep'],
  ['Suara nyala', 'Sound on'], ['Suara mati', 'Sound off'], ['Keluar akun', 'Sign out'], ['Keluar', 'Out'], ['Profil tersimpan', 'Profile saved'], ['Data terbaru dimuat', 'Latest data loaded'],
  ['Data terakhir', 'Last data'], ['Saldo minimum', 'Minimum balance'], ['Sumber dana', 'Source of funds'], ['sumber dana', 'source of funds'], ['Masuk ke', 'Into'], ['Keluar dari', 'Out of'],
  ['Minggu ini', 'This week'], ['minggu ini', 'this week'], ['Bulan ini', 'This month'], ['bulan ini', 'this month'], ['Semua periode', 'All time'], ['semua periode', 'all time'],
  ['Hari ini', 'Today'], ['hari ini', 'today'], ['sekarang', 'now'], ['Pilih periode', 'Choose period'], ['Periode', 'Period'], ['Pertumbuhan YouTube & Instagram', 'YouTube & Instagram growth'], ['Keuangan', 'Finance'], ['Pertumbuhan', 'Growth'],
  ['Hubungkan Instagram', 'Connect Instagram'], ['Isi manual dulu', 'Enter manually for now'], ['Isi / koreksi angka manual', 'Enter / correct numbers manually'], ['Ambil data', 'Fetch data'],
  ['Token Instagram aktif · tidak kedaluwarsa', 'Instagram token active · never expires'], ['Token Instagram kedaluwarsa — tempel token baru lewat menu sheet', 'Instagram token expired — paste a new one via the sheet menu'], [' — perbarui lewat menu sheet', ' — renew via the sheet menu'], ['Token Instagram habis', 'Instagram token expires in'], ['hari lagi', 'days'],
  ['Insight akun', 'Account insights'], ['Jangkauan', 'Reach'], ['Followers baru', 'New followers'], ['Akun berinteraksi', 'Accounts engaged'], ['Kunjungan profil', 'Profile visits'], ['Interaksi', 'Interactions'], ['Klik link bio', 'Bio link clicks'],
  ['dibanding 30 hari sebelumnya', 'vs previous 30 days'], ['30 hari terakhir', 'last 30 days'], ['Skor konten', 'Content scores'], ['Disimpan+share', 'Saves+shares'], ['Terbaru', 'Newest'], ['rata-rata akun', 'account average'], ['konten terbaru', 'latest posts'], ['menampilkan', 'showing'],
  ['Reels vs Post', 'Reels vs Posts'], ['paling laku', 'top format'], ['konten terakhir', 'latest posts'], ['median per konten', 'median per post'], ['Jadwal posting terbaik', 'Best posting time'], ['Jam posting (WIB)', 'Posting hour (WIB)'],
  ['Followers online per jam (WIB)', 'Followers online by hour (WIB)'], ['puncak', 'peak'], ['Posting 1–2 jam sebelum puncak supaya konten sudah naik saat followers paling banyak online.', 'Post 1–2 hours before the peak so content is already climbing when most followers are online.'],
  ['Audiens', 'Audience'], ['akun terdata', 'accounts measured'], ['Kota teratas', 'Top cities'], ['Usia', 'Age'], ['Laki-laki', 'Male'], ['Perempuan', 'Female'], ['Tidak diketahui', 'Unknown'], ['Buka di Instagram', 'Open in Instagram'], ['Rata-rata ditonton', 'Avg watch time'], ['Lagi naik!', 'Trending!'], ['di atas', 'above'], ['Disimpan', 'Saved'], ['Share', 'Shares'], ['Format', 'Format'], ['Posting', 'Posted'], ['hari lalu', 'days ago'],
  ['Konten terbaik', 'Top content'], ['urut views', 'sorted by views'], ['Total views', 'Total views'], ['Views naik', 'Views gained'], ['Jumlah konten', 'Content count'], ['Update terakhir', 'Last update'],
  ['belum terhubung', 'not connected'], ['menunggu data', 'waiting for data'], ['otomatis', 'auto'], ['komentar', 'comments'], ['disimpan', 'saves'], ['belum ada data di', 'no data in'], ['belum ada data', 'no data yet'],
  ['Pemasukan', 'Income'], ['Pengeluaran', 'Expenses'], ['Gaji tim', 'Team pay'], ['Gaji & biaya operasional', 'Pay & operational cost'], ['Tarik tunai', 'Cash withdrawal'], ['tarik tunai', 'cash withdrawal'],
  ['Crew harian', 'Daily crew'], ['bayar crew harian', 'daily crew payments'], ['Gajian', 'Payout'], ['Gaji', 'Pay'],
  ['Password disimpan dalam bentuk acak (hash) di sheet LUMI_USERS, jadi tidak bisa ditampilkan ulang. Ganti di sini kapan saja.', 'Passwords are stored hashed in the LUMI_USERS sheet. Change yours here any time.'],
  ['Nama pembeli', 'Buyer name'], ['Pembeli', 'Buyer'], ['ukuran', 'size'], ['Stok', 'Stock'], ['habis', 'sold out'], ['menipis', 'low'], ['Masuk lain', 'Other income'], ['Lain-lain', 'Other'], ['Transfer internal', 'Internal transfer'], ['Dari DANA', 'From DANA'], ['Kuota & alat', 'Data & gear'],
  ['Konsumsi', 'Food & drink'], ['Ritual', 'Ritual'], ['Pinjaman', 'Loan'], ['Operasional', 'Operations'], ['Shooting', 'Shooting'], ['Upload', 'Upload'],
  ['Beranda', 'Home'], ['Kalender', 'Calendar'], ['Laporan', 'Reports'], ['Kas', 'Cash'], ['Lokasi', 'Locations'], ['Merch', 'Merch'], ['Crew', 'Crew'],
  ['Gabungan', 'Combined'], ['Semua', 'All'], ['Saya', 'Mine'], ['Masuk', 'In'], ['Sudah', 'Done'], ['Rencana', 'Planned'], ['Favorit', 'Favourite'], ['Selesai', 'Done'],
  ['Jadwal', 'Schedule'], ['Tambah', 'Add'], ['Catat', 'Add'], ['Jual', 'Sell'], ['Simpan', 'Save'], ['Ubah', 'Edit'], ['Geser', 'Move'], ['Batal', 'Undo'], ['Lihat', 'View'],
  ['Nominal', 'Amount'], ['Kategori', 'Category'], ['Keterangan', 'Description'], ['Catatan', 'Notes'], ['Tanggal', 'Date'], ['Judul', 'Title'], ['Mulai', 'Start'], ['Orang', 'People'],
  ['Status', 'Status'], ['Biaya', 'Cost'], ['Penonton', 'Viewers'], ['Hasil', 'Result'], ['Saldo', 'Balance'], ['Total', 'Total'], ['Tim', 'Team'], ['agenda', 'events'],
  ['Belum ada agenda.', 'No events yet.'], ['Belum ada penjualan.', 'No sales yet.'], ['Belum ada.', 'None yet.'], ['Tidak ada transaksi.', 'No transactions.'],
  ['Belum ada pengeluaran di periode ini.', 'No expenses in this period.'], ['dipakai untuk apa? Isi kolom Catatan.', 'used for what? Fill the Notes column.'],
  ['Tersimpan', 'Saved'], ['Jadwal tersimpan', 'Schedule saved'], ['Lokasi tersimpan', 'Location saved'], ['Transaksi', 'Transaction'],
  ['Sepi', 'Quiet'], ['Ramai', 'Busy'], ['pemasukan BCA', 'BCA income'], ['pengeluaran BCA', 'BCA expenses'], ['jam terjadwal', 'scheduled hours'], ['Jam terjadwal', 'Scheduled hours'],
  ['masuk', 'in'], ['keluar', 'out'], ['terakhir', 'last'], ['Dalam', 'In'], ['jam', 'h'], ['mnt', 'min'], ['hari', 'days'],
  ['Senin', 'Monday'], ['Selasa', 'Tuesday'], ['Rabu', 'Wednesday'], ['Kamis', 'Thursday'], ['Jumat', 'Friday'], ['Sabtu', 'Saturday'], ['Minggu', 'Sunday'],
  ['Januari', 'January'], ['Februari', 'February'], ['Maret', 'March'], ['Mei', 'May'], ['Juni', 'June'], ['Juli', 'July'], ['Agustus', 'August'], ['Oktober', 'October'], ['Desember', 'December'],
  ['Sen', 'Mon'], ['Sel', 'Tue'], ['Rab', 'Wed'], ['Kam', 'Thu'], ['Jum', 'Fri'], ['Sab', 'Sat'], ['Min', 'Sun'], ['Agu', 'Aug'], ['Okt', 'Oct'], ['Des', 'Dec']
];
EN_PHRASES.sort(function (x, y) { return y[0].length - x[0].length; });
var EN_RE = EN_PHRASES.map(function (p) { return [new RegExp('(^|[^A-Za-zÀ-ÿ])' + p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^A-Za-zÀ-ÿ])', 'g'), p[1]]; });
function tr(s) {
  if (LANG !== 'en' || !s || !/[A-Za-z]/.test(s) || /^[\s−+\-]*Rp ?[\d.,]+( jt| rb)?\s*$/.test(s)) return s;
  var keep = [];
  EN_RE.forEach(function (p) { s = s.replace(p[0], function (m, pre) { keep.push(p[1]); return pre + '\u0001' + (keep.length - 1) + '\u0002'; }); });
  return s.replace(/\u0001(\d+)\u0002/g, function (_, i) { return keep[+i]; });
}
function trNode(root) {
  if (LANG !== 'en' || !root) return;
  if (root.nodeType === 3) { if (!root.__tr) { var t = tr(root.nodeValue); if (t !== root.nodeValue) root.nodeValue = t; root.__tr = 1; } return; }
  if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE' || root.tagName === 'SELECT') {
    if (root.tagName === 'SELECT') $$('option', root).forEach(function (o) { o.textContent = tr(o.textContent); });
    return;
  }
  ['placeholder', 'aria-label', 'title'].forEach(function (at) { var v = root.getAttribute && root.getAttribute(at); if (v) root.setAttribute(at, tr(v)); });
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) { if (!n.__tr && n.parentNode && n.parentNode.tagName !== 'SCRIPT' && n.parentNode.tagName !== 'STYLE' && !n.parentNode.closest('[data-notr]')) { var t2 = tr(n.nodeValue); if (t2 !== n.nodeValue) n.nodeValue = t2; n.__tr = 1; } }
    else {
      ['placeholder', 'aria-label', 'title'].forEach(function (at) { var v2 = n.getAttribute(at); if (v2) n.setAttribute(at, tr(v2)); });
      if (n.tagName === 'SELECT') $$('option', n).forEach(function (o) { if (!o.__tr) { o.textContent = tr(o.textContent); o.__tr = 1; } });
    }
  }
}
new MutationObserver(function (ms) { if (LANG !== 'en') return; ms.forEach(function (m) { m.addedNodes.forEach(trNode); if (m.type === 'characterData') { m.target.__tr = 0; trNode(m.target); } }); })
  .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
function setLang(l) {
  LANG = l; store.set('lang', l); document.documentElement.lang = l;
  Sound.toggle();
  var open = !!$('.sheet'); closeSheet(true);
  renderShell(false); $('#tb').innerHTML = ''; syncTabbar(); trNode(document.body);
  if (open && S.token) profileSheet();
}
function langSwitch(extraStyle) {
  return '<div class="langsw" role="group" aria-label="Bahasa" data-notr style="' + (extraStyle || '') + '"><button type="button" data-act="lang" data-v="id" class="' + (LANG === 'id' ? 'on' : '') + '">ID</button><button type="button" data-act="lang" data-v="en" class="' + (LANG === 'en' ? 'on' : '') + '">EN</button></div>';
}

/* ================= jam ================= */
function nowHM() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
setInterval(function () { $$('[data-clock]').forEach(function (el) { el.textContent = nowHM(); }); }, 10000);

/* ================= theme ================= */
function setTheme(next, ev) {
  var x = ev && ev.clientX != null ? ev.clientX : innerWidth - 40, y = ev && ev.clientY != null ? ev.clientY : 30;
  Sound.whoosh(next);
  var apply = function () { S.dark = next; store.set('dark', next); document.documentElement.classList.toggle('dark', next); renderShell(false); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
  var t = document.startViewTransition(apply);
  var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  t.ready.then(function () {
    document.documentElement.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] },
      { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  }).catch(function () {});
}

/* ================= toast & sheet ================= */
var toastT = null;
function toast(msg, undo) {
  var el = $('#toast'); if (!el) return;
  el.innerHTML = ic('check', 15, 2.2) + '<span class="msg">' + esc(msg) + '</span>' + (undo ? '<button type="button" data-act="undo">Batal</button>' : '');
  el._undo = undo || null;
  el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('show'); el._undo = null; }, 4500);
}
function openSheet(html, onMount) {
  closeSheet(true);
  var sc = document.createElement('div'); sc.className = 'scrim'; sc.dataset.act = 'closeSheet';
  var sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div class="grab"></div>' + html;
  document.body.appendChild(sc); document.body.appendChild(sh);
  requestAnimationFrame(function () { requestAnimationFrame(function () { sc.classList.add('show'); sh.classList.add('show'); }); });
  Sound.open();
  if (onMount) onMount(sh);
  var f = sh.querySelector('input'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 350);
}
function closeSheet(silent) {
  var sc = $('.scrim'), sh = $('.sheet'); if (!sh) return;
  if (!silent) Sound.close();
  sc.classList.remove('show'); sh.classList.remove('show');
  setTimeout(function () { sc.remove(); sh.remove(); }, silent ? 0 : 420);
}

/* ================= count-up ================= */
function countUp(root) {
  $$('[data-count]', root).forEach(function (el) {
    var to = +el.dataset.count, fmt = el.dataset.fmt || 'rp', start = performance.now(), dur = 700;
    var f = function (v) { return fmt === 'rpk' ? rpk(v) : fmt === 'n' ? Math.round(v).toLocaleString('id-ID') : rp(v); };
    function step(now) { var p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (el.dataset.pre || '') + f(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  });
}

/* ================= shell ================= */
function header() {
  var p = S.profile || {};
  return '<header class="hdr">' +
    '<button type="button" data-act="go" data-p="home" aria-label="Lumi Kreasi, ke Beranda"><img src="' + (S.dark ? LUMI_LOGO.dark : LUMI_LOGO.light) + '" alt="Lumi Kreasi"></button>' +
    '<div class="hdr-r">' + '<span class="hclock"><b data-clock>' + nowHM() + '</b> WIB</span>' +
    '<button type="button" class="ibtn" data-act="theme" aria-label="Ganti tema">' + ic(S.dark ? 'sun' : 'moon', 17) + '</button>' +
    '<button type="button" class="ibtn inv" data-act="refresh" aria-label="Muat ulang data">' + ic('refresh', 17) + '</button>' +
    '<button type="button" class="me" data-act="profile" aria-label="Profil ' + esc(p.username) + '"><i>' + esc(initials(p.username)) + '</i>' + esc(p.username || '') + '</button>' +
    '</div></header>';
}
function tabbar() {
  var idx = 0; PAGES.forEach(function (p, i) { if (p[0] === S.page) idx = i; });
  return '<nav class="tabbar" aria-label="Menu" style="--i:' + idx + '"><img class="tb-logo" src="' + (S.dark ? LUMI_LOGO.light : LUMI_LOGO.dark) + '" alt="Lumi Kreasi"><div class="tb-links"><span class="ind"></span>' +
    PAGES.map(function (p) { return '<a href="#" data-act="go" data-p="' + p[0] + '" class="' + (p[0] === S.page ? 'on' : '') + '"' + (p[0] === S.page ? ' aria-current="page"' : '') + '>' + ic(p[2], 19) + p[1] + '</a>'; }).join('') + '</div></nav>';
}
function renderShell(enter) {
  var app = $('#app');
  if (!S.token) { app.innerHTML = loginView(); bindLogin(); $('#tb') && ($('#tb').innerHTML = ''); return; }
  if (!S.data) { app.innerHTML = '<div class="page">' + header() + '<div style="display:flex;flex-direction:column;gap:10px;margin-top:24px"><div class="skel" style="height:44px;width:60%"></div><div class="skel" style="height:120px"></div><div class="grid2" style="margin:0"><div class="skel" style="height:96px"></div><div class="skel" style="height:96px"></div></div><div class="skel" style="height:260px"></div></div></div>'; syncTabbar(); return; }
  var html = VIEWS[S.page] ? VIEWS[S.page]() : '';
  app.innerHTML = '<div class="page' + (enter ? ' enter' : '') + '">' + header() + html + '</div>';
  syncTabbar();
  var pg = $('.page', app);
  if (enter) { countUp(pg); setTimeout(function () { pg.classList.remove('enter'); }, 1400); }
  $$('.seg', app).forEach(segThumb);
  if (S.page === 'home') bindTimeline();
  var igA = $('#igConnect');
  if (igA) call('igAuthUrl', S.token).then(function (u) { igA.href = u; }).catch(function (er) { igA.outerHTML = '<div class="sub neg">' + esc(er.message) + '</div>'; });
}
function syncTabbar() {
  var tb = $('#tb'); if (!tb.querySelector('.tabbar')) { tb.innerHTML = tabbar(); return; }
  var idx = 0; PAGES.forEach(function (x, i) { if (x[0] === S.page) idx = i; });
  $('.tabbar').style.setProperty('--i', idx);
  var lg = $('.tabbar .tb-logo'); if (lg) lg.src = S.dark ? LUMI_LOGO.light : LUMI_LOGO.dark;
  $$('.tabbar a').forEach(function (a) { var on = a.dataset.p === S.page; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
function rerender() { renderShell(false); }
function go(p) {
  if (p === S.page) { Sound.tap(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  Sound.nav();
  var idx = 0; PAGES.forEach(function (x, i) { if (x[0] === p) idx = i; });
  var tbar = $('.tabbar'); if (tbar) tbar.style.setProperty('--i', idx);
  $$('.tabbar a').forEach(function (a) { a.classList.toggle('on', a.dataset.p === p); });
  var pg = $('.page');
  if (pg) { pg.style.transition = 'opacity .16s, transform .16s'; pg.style.opacity = '0'; pg.style.transform = 'translateY(6px)'; }
  setTimeout(function () { S.page = p; store.set('page', p); window.scrollTo(0, 0); renderShell(true); }, 150);
}
function segThumb(seg) {
  var on = $('button.on', seg), th = $('.thumb', seg); if (!on || !th) return;
  th.style.width = on.offsetWidth + 'px'; th.style.transform = 'translateX(' + (on.offsetLeft - 4) + 'px)';
}
function seg(key, opts, cur) {
  return '<div class="seg" role="tablist"><span class="thumb"></span>' + opts.map(function (o) { return '<button type="button" role="tab" aria-selected="' + (o[0] === cur) + '" class="' + (o[0] === cur ? 'on' : '') + '" data-act="set" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
}
function chips(key, opts, cur) {
  return '<div class="chips hs">' + opts.map(function (o) { return '<button type="button" class="' + (o[0] === cur ? 'on' : '') + '" data-act="set" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
}
function ttl(h, p, btn, act) {
  return '<section class="ttl rise" style="--i:0"><div><h1>' + h + '</h1><p>' + p + '</p></div>' + (btn ? '<button type="button" class="btn" data-act="' + act + '">' + ic('plus', 15, 2) + btn + '</button>' : '') + '</section>';
}
var WM = function () { return '<img class="wm" src="' + LUMI_LOGO.dark + '" alt="" aria-hidden="true">'; };
var weekLabel = function (w) { return dShort(w.start) + ' – ' + dShort(addDays(w.start, 6)); };

/* ================= charts ================= */
function lineChart(vals, labels, yfmt) {
  var fit = !!yfmt;
  yfmt = yfmt || function (v) { return (v / 1e6).toFixed(1).replace('.', ',') + ' jt'; };
  var hi = Math.max.apply(null, vals.concat([1])), lo0 = Math.min.apply(null, vals);
  var lo = fit ? Math.max(0, lo0 - Math.max((hi - lo0) * 0.25, hi * 0.002, 1)) : 0;
  var W = 326, H = 180, L = 34, max = fit ? hi + Math.max((hi - lo) * 0.12, 1) : hi * 1.12;
  var X = function (i) { return L + i * (W - L - 6) / Math.max(1, vals.length - 1); }, Y = function (v) { return 8 + (H - 20) * (1 - (v - lo) / (max - lo)); };
  var p = vals.map(function (v, i) { return [X(i), Y(v)]; });
  var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
  for (var i = 0; i < p.length - 1; i++) {
    var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ' C' + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + ' ' + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + ' ' + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + ' ' + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1);
  }
  var base = H - 12, area = d + ' L' + p[p.length - 1][0].toFixed(1) + ' ' + base + ' L' + p[0][0].toFixed(1) + ' ' + base + ' Z';
  var ticks = fit ? [0, .33, .66, 1].map(function (f) { return lo + (max - lo) * f; }) : [0, .33, .66, 1].map(function (f) { return max / 1.12 * f; });
  var grid = ticks.map(function (v) { return 'M' + L + ' ' + Y(v).toFixed(1) + ' H' + W; }).join(' ');
  var step = Math.max(1, Math.ceil(vals.length / 6));
  return '<div class="chart"><svg viewBox="0 0 326 180" preserveAspectRatio="none" role="img" aria-label="Grafik garis per minggu"><path d="' + grid + '" fill="none" stroke="var(--grid)" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><path class="area" d="' + area + '" fill="var(--area)"/><path class="line" d="' + d + '" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" style="--len:900" vector-effect="non-scaling-stroke"/></svg>' +
    ticks.map(function (v) { return '<span class="yl" style="top:' + (Y(v) - 7).toFixed(1) + 'px">' + (v === 0 && !fit ? '0' : yfmt(v)) + '</span>'; }).join('') +
    labels.map(function (l, i) { return (i % step === (vals.length - 1) % step) ? '<span class="xl" style="left:' + (X(i) / W * 100).toFixed(2) + '%">' + l + '</span>' : ''; }).join('') + '</div>';
}
function barChart(vals, labels, sel, key, gap) {
  var max = Math.max.apply(null, vals.concat([1])) * 1.1;
  return '<div class="bars" style="gap:' + (gap || 6) + 'px">' + vals.map(function (v, i) { return '<button type="button" class="' + (i === sel ? 'on' : '') + '" data-act="set" data-k="' + key + '" data-v="' + i + '" aria-label="' + labels[i] + ', ' + rp(v) + '"><span style="height:' + Math.max(2, v / max * 100) + '%;--i:' + i + '"></span></button>'; }).join('') + '</div>' +
    '<div class="blabels" style="gap:' + (gap || 6) + 'px">' + labels.map(function (l, i) { return '<span class="' + (i === sel ? 'on' : '') + '">' + l + '</span>'; }).join('') + '</div>';
}
function spark(vals) {
  if (vals.length < 2) return '';
  var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), r = (mx - mn) || 1;
  var pts = vals.map(function (v, i) { return (2 + i * 100 / (vals.length - 1)).toFixed(1) + ',' + (40 - (v - mn) / r * 34).toFixed(1); });
  return '<svg width="104" height="44" viewBox="0 0 104 44" fill="none" aria-hidden="true" style="position:relative"><polyline class="line" points="' + pts.join(' ') + '" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="--len:260"/></svg>';
}

/* ================= views ================= */
var CAT_IC = { live: 'live', shoot: 'cam', edit: 'edit', upload: 'upload', ops: 'ops' };
var VIEWS = {};

VIEWS.home = function () {
  var w = M.P, today = M.today, tds = ds(today);
  var todays = M.planner.filter(function (p) { return p.date === tds; });
  var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  var upcoming = M.planner.filter(function (p) { return p.date > tds || (p.date === tds && toMin(p.start) >= nowMin); })
    .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
  var next = upcoming[0], after = upcoming.slice(1, 3);
  var liveToday = todays.filter(function (p) { return p.cat === 'live'; })[0];
  var saldoHist = M.bca.slice(-14).map(function (r) { return r.saldo; });
  var h = ttl('Beranda', HARI_P[today.getDay()] + ' ' + today.getDate() + ' ' + BULAN[today.getMonth()] + ' ' + today.getFullYear() + ' · <b class="clock" data-clock>' + nowHM() + '</b> WIB · ' + todays.length + ' agenda hari ini' + (w.tarikN ? ' · <u>' + w.tarikN + 'x tarik tunai ' + w.name + '</u>' : ''));
  h += '<div class="rise" style="--i:1;display:flex;gap:8px;margin-top:14px">' +
    (liveToday ? '<div style="display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:var(--surf2);border:1px solid var(--line);font-size:13px"><span class="live-dot"></span><b style="font-weight:600">Live ' + esc(liveToday.start) + '</b></div>' : '') +
    '<button type="button" class="btn" style="flex:1" data-act="catat">' + ic('plus', 15, 2) + 'Catat transaksi</button></div>' + perBar(1);
  h += '<section class="grid2">' +
    '<div class="hero span2 rise" style="--i:2;display:flex;justify-content:space-between;align-items:flex-end">' + WM() + '<div style="position:relative"><div class="l">Saldo BCA</div><div class="v" data-count="' + M.saldoBca + '">' + rp(M.saldoBca) + '</div><div class="s">Data terakhir ' + dShort(M.last) + '</div></div>' + spark(saldoHist) + '</div>' +
    kpi('Masuk · ' + w.name, w.inn, w.label, 3, 'pos') +
    kpi('Gaji &amp; biaya operasional', w.gaji + w.tendem, 'Gaji ' + rpk(w.gaji) + ' · ' + w.name, 3) +
    kpi('Tarik tunai', w.tarik, w.tarikN + 'x · ' + w.name, 4) +
    kpi('Biaya operasional · ' + w.name, w.tendem, w.tendemN + 'x pembayaran', 4) + '</section>';
  if (M.sm.length) {
    h += '<section class="card rise" style="--i:5"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Sosmed</h2><button type="button" class="btn ghost" data-act="goSm" style="height:34px;padding:0 12px;font-size:12.5px">Detail' + ic('chev', 14) + '</button></div><div class="grid2" style="margin-top:10px">' +
      ['youtube', 'instagram'].map(function (p) { var st = smStat(p); return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="display:flex;align-items:center;gap:6px;font-size:12px">' + ic(PLAT[p][1], 14) + PLAT[p][0] + '</div><div style="font-size:20px;font-weight:600;margin-top:4px">' + (st.last ? nfmt(st.end.followers) : '—') + '</div><div style="font-size:11.5px;margin-top:2px" class="' + (st.last && st.delta < 0 ? 'neg' : 'pos') + '">' + (st.last ? (st.delta >= 0 ? '+' : '−') + nfmt(Math.abs(st.delta)) + ' · ' + w.name : '<span style="color:var(--mut)">belum ada data</span>') + '</div></div>'; }).join('') + '</div></section>';
  }
  h += timelineCard(todays);
  h += '<section class="hero rise" style="--i:6;margin-top:12px;border-radius:24px">' + '<div style="display:flex;justify-content:space-between;align-items:flex-start;position:relative"><div><h2>Berikutnya</h2><div class="sub" style="color:#9A9A9A">Malam kamu, ' + esc((S.profile || {}).username || '') + '</div></div><span style="width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(255,255,255,.15);margin-top:4px"></span></div>';
  if (next) {
    h += '<div style="position:relative;margin-top:14px;background:#151515;border:1px solid #262626;border-radius:18px;padding:16px"><div style="font-size:12.5px;color:#A5A5A5">' + relTime(next) + '</div><div style="font-size:23px;font-weight:600;letter-spacing:-.4px;margin-top:6px">' + esc(next.title) + '</div><div style="display:flex;align-items:center;gap:6px;font-size:12.5px;color:#A5A5A5;margin-top:5px">' + ic('pin', 13) + esc(next.start) + '–' + esc(next.end) + (next.lokasi ? ' · ' + esc(next.lokasi) : '') + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><div style="display:flex">' + next.who.split(/[,·]/).filter(Boolean).slice(0, 3).map(function (n, i) { return '<span style="width:30px;height:30px;border-radius:50%;background:' + (i ? '#3A3A3A' : '#fff') + ';color:' + (i ? '#fff' : '#000') + ';font-size:10.5px;font-weight:600;display:flex;align-items:center;justify-content:center;border:2px solid #151515;margin-left:' + (i ? -8 : 0) + 'px">' + esc(initials(n.trim())) + '</span>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:8px"><button type="button" data-act="delay" data-row="' + next.row + '" style="border:1px solid #333;color:#fff;font-size:13px;padding:8px 13px;border-radius:999px">+15 mnt</button><button type="button" data-act="go" data-p="planner" style="background:#fff;color:#000;font-size:13px;font-weight:500;padding:8px 15px;border-radius:999px">Buka</button></div></div></div>';
    if (after.length) h += '<div style="position:relative;font-size:12.5px;color:#8A8A8A;margin:16px 0 4px">Setelah itu</div>' + after.map(function (a) { return '<div style="position:relative;display:flex;align-items:center;gap:14px;padding:12px 0;border-top:1px solid #222"><span style="font-size:14px;font-weight:600;width:50px">' + (a.date === tds ? esc(a.start) : HARI[D(a.date).getDay()] + ' ' + D(a.date).getDate()) + '</span><div style="flex:1"><div style="font-size:14px;font-weight:500">' + esc(a.title) + '</div><div style="font-size:12px;color:#8A8A8A;margin-top:2px">' + esc(a.who) + '</div></div>' + ic('chev', 15) + '</div>'; }).join('');
  } else {
    h += '<div class="empty" style="position:relative;color:#9A9A9A">Belum ada jadwal berikutnya.<br><button type="button" class="btn" data-act="addPlan" style="margin-top:12px;background:#fff;color:#000">' + ic('plus', 15, 2) + 'Tambah jadwal</button></div>';
  }
  return h + '</section>';
};
function kpi(l, v, s, i, cls) { return '<div class="kpi rise" style="--i:' + i + '"><div class="l">' + l + '</div><div class="v ' + (cls || '') + '" data-count="' + v + '" data-fmt="rpk">' + rpk(v) + '</div><div class="s">' + s + '</div></div>'; }
function relTime(p) {
  var now = new Date(), t = D(p.date); t.setHours(0, toMin(p.start), 0, 0);
  var m = Math.round((t - now) / 60000);
  var dur = toMin(p.end) - toMin(p.start); if (dur <= 0) dur += 1440;
  if (p.status === 'done') return 'Selesai';
  if (m < 0 && -m <= dur) return 'Sedang berjalan';
  if (m < 0) { var ago = Math.floor(-m / 1440); return ago >= 1 ? 'Sudah lewat ' + ago + ' hari' : 'Sudah lewat'; }
  if (m < 60) return 'Dalam ' + m + ' mnt';
  if (m < 1440) return 'Dalam ' + Math.floor(m / 60) + ' jam ' + (m % 60) + ' mnt';
  return HARI_P[t.getDay()] + ', ' + dShort(t);
}

/* timeline Beranda (bisa digeser) */
var PXM = 80 / 60;
function timelineCard(items) {
  var h = '<section class="card wide rise" style="--i:5;padding:16px 0 14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;padding:0 16px;gap:10px"><div><h2>Hari ini di lapangan</h2><div class="sub">Geser kartu untuk ubah jam · ' + fmtMin(new Date().getHours() * 60 + new Date().getMinutes()) + ' sekarang</div></div>' +
    '<div style="flex:none">' + seg('tlFilter', [['all', 'Semua'], ['mine', 'Saya']], S.tlFilter) + '</div></div>';
  var me = String((S.profile || {}).username || '').replace(/LUMI$/i, '').toLowerCase();
  if (S.tlFilter === 'mine') items = items.filter(function (p) { return p.who.toLowerCase().indexOf(me) >= 0; });
  if (!items.length) return h + '<div class="empty">Belum ada jadwal hari ini.<br><button type="button" class="btn" data-act="addPlan" style="margin-top:12px">' + ic('plus', 15, 2) + 'Tambah jadwal</button></div></section>';
  var people = [];
  items.forEach(function (p) { var k = p.who.split(/[,·]/)[0].trim() || '-'; if (people.indexOf(k) < 0) people.push(k); });
  var mins = items.map(function (p) { return toMin(p.start); });
  var base = Math.max(0, Math.floor((Math.min.apply(null, mins) - 30) / 60) * 60);
  var hours = []; for (var m = base; m <= base + 9 * 60; m += 60) hours.push(m);
  var x = function (mm) { return (mm - base) * PXM + 14; };
  var nowM = new Date().getHours() * 60 + new Date().getMinutes();
  h += '<div class="tl"><div class="tl-names" style="padding-left:16px">' + people.map(function (n, i) { return '<div><span class="av ' + (i % 2 ? '' : 'inv') + '" style="width:28px;height:28px;font-size:10.5px">' + esc(initials(n)) + '</span>' + esc(n) + '</div>'; }).join('') + '</div>' +
    '<div class="tl-scroll hs"><div class="tl-in" style="width:' + (9 * 80 + 40) + 'px"><div class="tl-hours">' + hours.map(function (m) { return '<span style="left:' + x(m) + 'px">' + fmtMin(m) + '</span>'; }).join('') +
    (nowM >= base && nowM <= base + 540 ? '<span class="tl-now" style="left:' + x(nowM) + 'px">' + fmtMin(nowM) + '</span>' : '') + '</div>' +
    '<div class="tl-grid" style="height:' + people.length * 48 + 'px">' + hours.map(function (m) { return '<span class="vl" style="left:' + x(m) + 'px"></span>'; }).join('') +
    people.map(function (_, i) { return '<span class="hl" style="top:' + (i + 1) * 48 + 'px"></span>'; }).join('') +
    (nowM >= base && nowM <= base + 540 ? '<span class="nowl" style="left:' + x(nowM) + 'px"></span>' : '') +
    items.map(function (p) {
      var k = people.indexOf(p.who.split(/[,·]/)[0].trim() || '-'), s = toMin(p.start), e = toMin(p.end); if (e <= s) e += 1440;
      return '<div class="blk ' + (p.status === 'done' ? 'done' : p.status === 'pencil' ? 'pencil' : 'booked') + '" data-row="' + p.row + '" data-s="' + s + '" data-e="' + e + '" data-base="' + base + '" style="left:' + x(s) + 'px;top:' + (k * 48 + 7) + 'px;width:' + Math.max(76, (e - s) * PXM) + 'px"><span class="ic">' + ic(p.status === 'done' ? 'check' : (CAT_IC[p.cat] || 'ops'), 13, 2) + '</span><span style="overflow:hidden;text-overflow:ellipsis">' + esc(p.title) + '</span></div>';
    }).join('') + '</div></div></div></div>' +
    '<div class="legend" style="padding:0 16px"><span><i style="background:var(--inv)"></i>Jadwal</span><span><i style="border:1px solid var(--lineS)"></i>Rencana</span><span><i style="background:var(--done)"></i>Selesai</span></div></section>';
  return h;
}
function bindTimeline() {
  $$('.blk').forEach(function (b) {
    var sx = 0, startLeft = 0, moved = false, lastStep = 0;
    b.addEventListener('pointerdown', function (e) {
      sx = e.clientX; startLeft = parseFloat(b.style.left); moved = false; lastStep = 0;
      b.setPointerCapture(e.pointerId); b.classList.add('drag'); Sound.tap();
    });
    b.addEventListener('pointermove', function (e) {
      if (!b.classList.contains('drag')) return;
      var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true;
      var step = Math.round(dx / (15 * PXM));
      if (step !== lastStep) { lastStep = step; Sound.drag(); }
      b.style.left = (startLeft + step * 15 * PXM) + 'px';
    });
    var end = function () {
      if (!b.classList.contains('drag')) return;
      b.classList.remove('drag');
      if (!moved || !lastStep) { b.style.left = startLeft + 'px'; return; }
      movePlan(+b.dataset.row, lastStep * 15, function () { b.style.left = startLeft + 'px'; });
    };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  });
}
function movePlan(row, delta, revert) {
  var p = M.planner.filter(function (x) { return x.row === row; })[0]; if (!p) return;
  var old = [p.start, p.end];
  p.start = fmtMin(toMin(p.start) + delta); p.end = fmtMin(toMin(p.end) + delta);
  var raw = S.data.planner.filter(function (r) { return r[r.length - 1] === row; })[0]; if (raw) { raw[1] = p.start; raw[2] = p.end; }
  Sound.success();
  rerender();
  toast(p.title + ' → ' + p.start, function () {
    p.start = old[0]; p.end = old[1]; if (raw) { raw[1] = old[0]; raw[2] = old[1]; }
    rerender(); call('movePlanner', S.token, row, old[0], old[1]).catch(function () {});
  });
  call('movePlanner', S.token, row, p.start, p.end).catch(function (e) { p.start = old[0]; p.end = old[1]; if (raw) { raw[1] = old[0]; raw[2] = old[1]; } if (revert) revert(); rerender(); Sound.error(); toast(e.message); });
}

var CAT_NAME = { live: 'Live', shoot: 'Shooting', edit: 'Edit', upload: 'Upload', ops: 'Operasional' };
var CHECK_ITEMS = ['Dupa', 'Senter + baterai', 'Kuota / MiFi', 'Izin lokasi', 'Kamera + powerbank'];
function dayMoney(k) {
  var inn = 0, out = 0, tx = [];
  M.bca.forEach(function (r) { if (r.date !== k || r.cat === 'Saldo awal') return; inn += r.inn; out += r.out; tx.push(r); });
  M.dana.forEach(function (r) { if (r.date !== k || r.cat === 'Saldo awal') return; tx.push(r); });
  return { inn: inn, out: out, tx: tx };
}
var short = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + 'jt' : Math.round(n / 1000) + 'rb'; };
VIEWS.planner = function () {
  if (!S.calM) S.calM = ds(M.today).slice(0, 7);
  if (!S.calSel) S.calSel = ds(M.today);
  var y = +S.calM.slice(0, 4), mo = +S.calM.slice(5, 7) - 1;
  var first = new Date(y, mo, 1), start = weekStart(first), last = new Date(y, mo + 1, 0);
  var nWeeks = Math.ceil(((last - start) / 864e5 + 1) / 7);
  var cells = [], max = 0;
  for (var i = 0; i < nWeeks * 7; i++) {
    var d = addDays(start, i), k = ds(d), mny = dayMoney(k), evs = M.planner.filter(function (p) { return p.date === k; });
    var hrs = evs.reduce(function (s, p) { var x = toMin(p.end) - toMin(p.start); return s + (x < 0 ? x + 1440 : x) / 60; }, 0);
    var v = S.calMode === 'in' ? mny.inn : S.calMode === 'out' ? mny.out : hrs;
    if (d.getMonth() === mo && v > max) max = v;
    cells.push({ d: d, k: k, v: v, evs: evs, inm: d.getMonth() === mo });
  }
  var heat = function (v) {
    if (!v) return '';
    var a = 0.14 + 0.76 * Math.min(1, v / (max || 1));
    return S.calMode === 'out' ? 'background:rgba(127,127,127,' + (a * 0.8).toFixed(2) + ');' : 'background:rgba(195,23,15,' + a.toFixed(2) + ');color:#fff;';
  };
  var tk = ds(M.today);
  var h = ttl('Kalender', 'Jadwal + uang dalam satu tampilan', 'Jadwal', 'addPlan');
  h += '<section class="card cal-card rise" style="--i:1"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:20px;font-weight:600">' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][mo] + ' ' + y + '</div>' +
    '<div style="display:flex;gap:6px"><button type="button" class="ibtn" data-act="calNav" data-d="-1" aria-label="Bulan sebelumnya">' + ic('left', 15) + '</button>' + (S.calM !== tk.slice(0, 7) ? '<button type="button" class="ibtn" data-act="calToday" aria-label="Kembali ke hari ini" style="width:auto;padding:0 12px;border-radius:999px;font-size:12.5px">Hari ini</button>' : '') + '<button type="button" class="ibtn" data-act="calNav" data-d="1" aria-label="Bulan berikutnya">' + ic('chev', 15) + '</button></div></div>' +
    '<div style="margin-top:12px">' + seg('calMode', [['in', 'Pemasukan'], ['out', 'Pengeluaran'], ['jadwal', 'Jadwal']], S.calMode) + '</div>' +
    '<div class="cal-dow">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
    '<div class="cal-grid" id="calGrid">' + cells.map(function (c, i) {
      var lab = !c.v ? '' : S.calMode === 'jadwal' ? c.evs.length + ' agenda' : short(c.v);
      var dots = c.evs.slice(0, 3).map(function (p) { return '<i class="cdot ' + p.cat + '"></i>'; }).join('');
      return '<button type="button" class="cal-cell' + (c.inm ? '' : ' out') + (c.k === S.calSel ? ' sel' : '') + (c.k === tk ? ' today' : '') + '" data-act="calPick" data-k="' + c.k + '" style="' + heat(c.inm ? c.v : 0) + '--i:' + i + '" aria-label="' + c.d.getDate() + ' ' + BULAN[c.d.getMonth()] + (lab ? ', ' + lab : '') + '"><span class="n">' + c.d.getDate() + '</span><span class="dots">' + dots + '</span><span class="v">' + (c.inm ? lab : '') + '</span></button>';
    }).join('') + '</div>' +
    '<div class="cal-scale">Sepi' + [0.15, 0.35, 0.55, 0.75, 0.9].map(function (x) { return '<i style="background:' + (S.calMode === 'out' ? 'rgba(127,127,127,' + x * 0.8 + ')' : 'rgba(195,23,15,' + x + ')') + '"></i>'; }).join('') + 'Ramai · ' + (S.calMode === 'in' ? 'pemasukan BCA' : S.calMode === 'out' ? 'pengeluaran BCA' : 'jam terjadwal') + '</div>' +
    '<div class="leg2">' + Object.keys(CAT_NAME).map(function (k) { return '<span><i class="cdot ' + k + '"></i>' + CAT_NAME[k] + '</span>'; }).join('') + '</div></section>';
  h += '<div id="calDay">' + calDay() + '</div>';
  return h;
};
function calDay() {
  var k = S.calSel, d = D(k), mny = dayMoney(k), evs = M.planner.filter(function (p) { return p.date === k; }).sort(function (x, y) { return x.start.localeCompare(y.start); });
  var net = mny.inn - mny.out;
  var h = '<section class="card rise" style="--i:2"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>' + HARI_P[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() + (k === ds(M.today) ? ' · <span data-clock>' + nowHM() + '</span>' : '') + '</h2><div class="sub">' + evs.length + ' agenda · masuk ' + rpk(mny.inn) + ' · keluar ' + rpk(mny.out) + '</div></div>' +
    (mny.inn || mny.out ? '<span class="num ' + (net >= 0 ? 'pos' : 'neg') + '" style="font-size:13px;font-weight:600;white-space:nowrap">' + (net >= 0 ? '+' : '−') + rpk(Math.abs(net)) + '</span>' : '') + '</div>';
  h += evs.length ? evs.map(function (p) {
    return '<button type="button" class="row" data-act="planDetail" data-row="' + p.row + '" style="width:100%;text-align:left"><span style="width:4px;align-self:stretch;border-radius:2px;flex:none" class="cbar ' + p.cat + '"></span><div style="width:46px;flex:none;font-size:14px;font-weight:600">' + esc(p.start) + '</div><div style="flex:1;min-width:0"><div class="t" style="' + (p.status === 'done' ? 'text-decoration:line-through;opacity:.6' : '') + '">' + esc(p.title) + '</div><div class="m">' + esc(p.who) + (p.lokasi ? ' · ' + esc(p.lokasi) : '') + '</div></div>' + ic('chev', 15) + '</button>';
  }).join('') : '<div class="empty" style="padding:14px 8px">Belum ada agenda.</div>';
  h += '<button type="button" class="btn ghost" data-act="addPlan" style="width:100%;margin-top:10px;height:44px">' + ic('plus', 15, 2) + 'Tambah jadwal di tanggal ini</button>';
  if (mny.tx.length) h += '<div style="font-size:12.5px;color:var(--mut);margin:16px 0 2px">Transaksi hari ini</div>' + mny.tx.map(function (r) { var inn = r.inn > 0; return '<div class="row" style="padding:9px 0"><span class="wtag ' + r.w + '">' + (r.w === 'dana' ? 'DANA' : 'BCA') + '</span><div style="flex:1;min-width:0;font-size:13.5px">' + esc(r.label) + '<span style="color:var(--mut)"> · ' + r.cat + '</span></div><span class="num ' + (inn ? 'pos' : '') + '" style="font-size:13.5px;font-weight:600">' + (inn ? '+' : '−') + rp(inn ? r.inn : r.out) + '</span></div>'; }).join('');
  return h + '</section>';
}
function planDetail(p) {
  if (!p) return;
  var d = D(p.date), dur = toMin(p.end) - toMin(p.start); if (dur <= 0) dur += 1440;
  var lok = M.lokasi.filter(function (l) { return l.name && p.lokasi && String(l.name).toLowerCase() === String(p.lokasi).toLowerCase(); })[0];
  var st = p.status === 'done' ? 'Selesai' : p.status === 'pencil' ? 'Rencana' : 'Jadwal';
  var crew = p.who.split(/[,·]/).map(function (x) { return x.trim(); }).filter(Boolean);
  openSheet('<div style="display:flex;justify-content:space-between;align-items:center"><span class="catpill ' + p.cat + '">' + (CAT_NAME[p.cat] || 'Agenda').toUpperCase() + ' · ' + st + '</span><button type="button" class="ibtn" data-act="closeSheet" aria-label="Tutup">' + ic('x', 15) + '</button></div>' +
    '<div style="font-size:26px;font-weight:600;letter-spacing:-.5px;margin-top:12px">' + esc(p.title) + '</div>' +
    '<div class="sub" style="font-size:13.5px">' + HARI_P[d.getDay()] + ', ' + d.getDate() + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][d.getMonth()] + ' ' + d.getFullYear() + ' · ' + esc(p.start) + ' – ' + esc(p.end) + ' (' + (Math.round(dur / 6) / 10).toString().replace('.', ',') + ' jam)</div>' +
    '<div class="grid2" style="margin-top:14px"><div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:11.5px">Lokasi</div><div style="font-size:14px;font-weight:600;margin-top:3px">' + esc(p.lokasi || '[belum diisi]') + '</div>' + (lok ? '<div style="display:flex;gap:3px;margin-top:6px">' + [1, 2, 3, 4, 5].map(function (x) { return '<i style="width:14px;height:5px;border-radius:3px;background:' + (x <= lok.lvl ? 'var(--blood)' : 'var(--track)') + '"></i>'; }).join('') + '</div>' : '') + '</div>' +
    '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:11.5px">Mulai</div><div style="font-size:14px;font-weight:600;margin-top:3px">' + relTime(p) + '</div></div></div>' +
    '<div style="font-size:12px;color:var(--mut);margin:14px 0 6px">Crew</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + (crew.length ? crew.map(function (c) { return '<span style="display:inline-flex;align-items:center;gap:6px;background:var(--surf2);border:1px solid var(--line);border-radius:999px;padding:4px 10px 4px 4px;font-size:12.5px"><span class="av inv" style="width:24px;height:24px;font-size:10px">' + esc(initials(c)) + '</span>' + esc(c) + '</span>'; }).join('') : '<span class="sub">[belum diisi]</span>') + '</div>' +
    '<div style="font-size:12px;color:var(--mut);margin:14px 0 6px">Checklist bawaan</div><div class="chk">' + CHECK_ITEMS.map(function (t) { var on = p.checklist.indexOf(t) >= 0; return '<button type="button" data-act="chk" data-row="' + p.row + '" data-t="' + esc(t) + '" class="' + (on ? 'on' : '') + '"><i>' + (on ? ic('check', 12, 2.4) : '') + '</i>' + esc(t) + '</button>'; }).join('') + '</div>' +
    '<div style="font-size:12px;color:var(--mut);margin:14px 0 6px">' + (p.status === 'done' ? 'Hasil' : 'Setelah selesai (diisi nanti)') + '</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">' + [['Gift / WD', p.gift ? rpk(p.gift) : '—'], ['Biaya', p.biaya ? rpk(p.biaya) : '—'], ['Penonton', p.viewers || '—']].map(function (x) { return '<div class="kpi" style="background:var(--surf2);padding:10px"><div class="l" style="font-size:11px">' + x[0] + '</div><div style="font-size:14px;font-weight:600;margin-top:2px">' + esc(x[1]) + '</div></div>'; }).join('') + '</div>' +
    (p.pnote ? '<div class="sub" style="margin-top:10px">Catatan: ' + esc(p.pnote) + '</div>' : '') +
    '<div style="display:flex;gap:8px;margin-top:16px"><button type="button" class="btn ghost" data-act="editPlan" data-row="' + p.row + '" style="flex:1;height:46px">' + ic('edit', 15) + 'Ubah</button><button type="button" class="btn ghost" data-act="movePlanSheet" data-row="' + p.row + '" style="flex:1;height:46px">' + ic('move', 15) + 'Geser</button><button type="button" class="btn" data-act="donePlan" data-row="' + p.row + '" style="flex:1.4;height:46px">' + ic('check', 15, 2) + (p.status === 'done' ? 'Ubah hasil' : 'Tandai selesai') + '</button></div>');
}
function doneSheet(p) {
  openSheet('<h2>Hasil: ' + esc(p.title) + '</h2><div class="sub">Isi setelah selesai, lalu tersimpan di LUMI_PLANNER</div><form class="form" data-form="done" data-row="' + p.row + '" novalidate>' +
    '<label class="fld">Gift / WD<input name="gift" inputmode="numeric" data-money="1" value="' + (p.gift ? 'Rp ' + p.gift.toLocaleString('id-ID') : '') + '" placeholder="Rp 0"></label>' +
    '<label class="fld">Biaya<input name="biaya" inputmode="numeric" data-money="1" value="' + (p.biaya ? 'Rp ' + p.biaya.toLocaleString('id-ID') : '') + '" placeholder="Rp 0"></label>' +
    '<label class="fld">Penonton<input name="viewers" inputmode="numeric" value="' + esc(p.viewers || '') + '" placeholder="mis. 1.200"></label>' +
    '<label class="fld">Catatan<input name="pnote" value="' + esc(p.pnote || '') + '"></label>' +
    '<div class="err" role="alert"></div><button type="submit" class="btn block">Simpan &amp; tandai selesai</button></form>');
}
function savePlanExtra(p, extra, okMsg) {
  var raw = S.data.planner.filter(function (r) { return r[r.length - 1] === p.row; })[0];
  return call('plannerExtra', S.token, p.row, extra).then(function (d) { applyData(d); if (okMsg) toast(okMsg); return d; });
}

var nfmt = function (n) { n = +n || 0; var a = Math.abs(n); if (a >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' jt'; if (a >= 1e4) return (n / 1e3).toFixed(1).replace('.', ',').replace(',0', '') + ' rb'; return Math.round(n).toLocaleString('id-ID'); };
var PLAT = { youtube: ['YouTube', 'yt', 'subscriber'], instagram: ['Instagram', 'ig', 'followers'] };
function smSeries(p) { return M.sm.filter(function (x) { return x.p === p; }); }
function smStat(p) {
  var s = smSeries(p), P = M.P, last = s[s.length - 1] || null;
  if (!last) return { last: null };
  var inP = s.filter(function (x) { var d = D(x.date); return S.per === 'all' || (d >= P.start && d < P.end); });
  var endRow = inP[inP.length - 1] || last;
  var before = s.filter(function (x) { return D(x.date) < P.start; });
  var startRow = S.per === 'all' ? s[0] : (before[before.length - 1] || inP[0] || endRow);
  return { last: last, end: endRow, start: startRow, delta: endRow.followers - startRow.followers, dViews: endRow.views - startRow.views, n: inP.length };
}
function smCard(p, i) {
  var st = smStat(p), info = PLAT[p], ok = p === 'youtube' ? M.smSt.yt && M.smSt.yt.ok : M.smSt.ig && M.smSt.ig.connected;
  var badge = st.last ? (st.last.src === 'manual' ? 'manual' : 'otomatis') : (ok ? 'menunggu data' : 'belum terhubung');
  return '<button type="button" class="kpi rise smcard ' + (S.smP === p ? 'on' : '') + '" data-act="set" data-k="smP" data-v="' + p + '" style="--i:' + i + ';text-align:left">' +
    '<div style="display:flex;justify-content:space-between;align-items:center"><span class="l" style="display:flex;align-items:center;gap:6px">' + ic(info[1], 16) + info[0] + '</span><span class="stag ' + (st.last ? 'ok' : '') + '">' + badge + '</span></div>' +
    '<div class="v num" style="font-size:26px">' + (st.last ? nfmt(st.end.followers) : '—') + '</div>' +
    '<div class="s">' + (!st.last ? info[2] : !st.n && S.per !== 'all' ? 'belum ada data di ' + M.P.name + ' · terakhir ' + dShort(D(st.last.date)) : '<span class="' + (st.delta >= 0 ? 'pos' : 'neg') + '" style="font-weight:600">' + (st.delta >= 0 ? '+' : '−') + nfmt(Math.abs(st.delta)) + '</span> ' + info[2] + ' · ' + M.P.name) + '</div></button>';
}
function sosmedView() {
  var p = S.smP, info = PLAT[p], s = smSeries(p), st = smStat(p), status = M.smSt;
  var h = perBar(2) + '<section class="grid2">' + smCard('youtube', 2) + smCard('instagram', 2) + '</section>';
  if (p === 'instagram' && !(status.ig && status.ig.connected)) {
    h += '<section class="card rise" style="--i:3;border:1px dashed var(--lineS)"><h2>Hubungkan Instagram</h2><div class="sub">' +
      (status.ig && status.ig.configured ? 'Login ke akun IG Lumi Kreasi lalu klik Izinkan. Setelah itu data diambil otomatis tiap pagi.' : 'Tempel token Instagram lewat menu sheet <b>Lumi Dashboard › Tempel token Instagram</b>.') + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' + (status.ig && status.ig.configured ? '<a class="btn red" id="igConnect" target="_top" href="#" data-upd-ig="1">' + ic('link', 15) + 'Hubungkan Instagram</a>' : '') +
      '<button type="button" class="btn ghost" data-act="smManual">' + ic('edit', 15) + 'Isi manual dulu</button></div>' +
      (status.redirect ? '<div class="sub" style="margin-top:10px;word-break:break-all">Redirect URI untuk Meta: <code>' + esc(status.redirect) + '</code></div>' : '') + '</section>';
  }
  var err = p === 'youtube' ? status.yt && status.yt.err : status.ig && status.ig.err;
  if (p === 'instagram' && status.ig && status.ig.connected && !err && status.ig.exp != null) {
    var dl = status.ig.expDays, warn = status.ig.exp && dl <= 14;
    h += '<div class="sub rise" style="--i:3;margin:2px 4px 10px;display:flex;align-items:center;gap:6px;' + (warn ? 'color:var(--red)' : '') + '">' + ic(warn ? 'alert' : 'link', 14) +
      (!status.ig.exp ? 'Token Instagram aktif · tidak kedaluwarsa' : dl > 0 ? 'Token Instagram habis ' + dl + ' hari lagi' + (warn ? ' — perbarui lewat menu sheet' : '') : 'Token Instagram kedaluwarsa — tempel token baru lewat menu sheet') + '</div>';
  }
  if (err) h += '<section class="card rise" style="--i:3;border-color:var(--red)"><div style="display:flex;gap:10px;align-items:flex-start"><span class="neg">' + ic('alert', 18) + '</span><div class="sub" style="margin:0;color:var(--text)">' + esc(err) + '</div></div></section>';
  if (p === 'youtube') return h + ytView(st);
  if (M.igAn) return h + igView(st);
  if (status.ig && status.ig.anErr) h += '<div class="annote rise" style="--i:3">' + ic('alert', 15) + '<div><b>Insight Instagram gagal diambil:</b> ' + esc(status.ig.anErr) + '</div></div>';
  var ser = s.filter(function (x) { var d = D(x.date); return S.per === 'all' || (d >= addDays(M.P.start, -1) && d < M.P.end); });
  if (ser.length < 2) ser = s.slice(-30);
  h += '<section class="card rise" style="--i:4"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>Pertumbuhan ' + info[2] + '</h2><div class="sub">' + info[0] + ' · ' + M.P.label + '</div></div>' +
    '<button type="button" class="btn ghost" data-act="smRefresh" style="height:36px;padding:0 12px;font-size:12.5px">' + ic('refresh', 14) + 'Ambil data</button></div>' +
    (ser.length >= 2 ? lineChart(ser.map(function (x) { return x.followers; }), ser.map(function (x) { return dShort(D(x.date)); }), nfmt)
      : '<div class="empty">' + (ser.length === 1 ? 'Baru ada 1 data (' + dShort(D(ser[0].date)) + '). Grafik muncul setelah data hari berikutnya masuk.' : 'Belum ada data. Tekan <b>Ambil data</b> atau isi manual.') + '</div>') +
    (st.last ? '<div class="grid2" style="margin-top:12px">' + [['Total views', nfmt(st.end.views)], ['Views naik', (st.dViews >= 0 ? '+' : '−') + nfmt(Math.abs(st.dViews))], ['Jumlah konten', nfmt(st.end.count)], ['Update terakhir', dShort(D(st.last.date))]].map(function (x) { return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:12px">' + x[0] + '</div><div style="font-size:17px;font-weight:600;margin-top:3px">' + x[1] + '</div></div>'; }).join('') + '</div>' : '') +
    '<button type="button" class="btn ghost" data-act="smManual" style="width:100%;margin-top:12px;height:42px">' + ic('edit', 15) + 'Isi / koreksi angka manual</button></section>';
  var top = M.smTop.filter(function (x) { return x.p === p; });
  var inPer = top.filter(function (x) { if (S.per === 'all' || !x.date) return true; var d = D(x.date); return d >= M.P.start && d < M.P.end; });
  var list = (inPer.length ? inPer : top).slice().sort(function (x, y) { return y.views - x.views || y.likes - x.likes; }).slice(0, 8);
  h += '<section class="card rise" style="--i:5"><h2>Konten terbaik</h2><div class="sub">' + (inPer.length ? M.P.label : 'Konten terbaru (belum ada di periode ini)') + ' · urut views</div>' +
    (list.length ? list.map(function (x, i) {
      return '<a class="row" href="' + esc(x.link || '#') + '" target="_blank" rel="noopener"><span class="rank">' + (i + 1) + '</span>' +
        (x.thumb ? '<img class="thumb" src="' + esc(x.thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '<span class="thumb">' + ic(info[1], 18) + '</span>') +
        '<div style="flex:1;min-width:0"><div class="t" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.title) + '</div><div class="m">' + (x.date ? dShort(D(x.date)) + ' · ' : '') + nfmt(x.views) + ' views · ' + nfmt(x.likes) + ' likes · ' + nfmt(x.comments) + ' komentar' + (x.reach ? ' · reach ' + nfmt(x.reach) : '') + (x.saves ? ' · ' + nfmt(x.saves) + ' disimpan' : '') + '</div></div>' + ic('chev', 15) + '</a>';
    }).join('') : '<div class="empty">Belum ada data konten.</div>') + '</section>';
  return h;
}

/* ================= Instagram lanjutan ================= */
var IG_TYPE = { reel: 'Reels', foto: 'Foto', carousel: 'Carousel', video: 'Video' };
function igPosts() {
  var A = M.igAn, t = M.today;
  var ps = (A.media || []).filter(function (x) { return x.type !== 'story'; }).map(function (x) {
    var age = Math.max(1, Math.round((t - D(x.d)) / 864e5)), inter = x.likes + x.comments + x.saves + x.shares;
    return Object.assign({}, x, { age: age, inter: inter, er: x.reach ? inter / x.reach * 100 : 0, vpd: x.views / age });
  });
  var old = ps.filter(function (x) { return x.age >= 3; });
  ps.med = medianOf((old.length ? old : ps).map(function (x) { return x.views; }));
  ps.forEach(function (x) { x.viral = ps.med > 0 && x.views >= ps.med * 2; });
  return ps;
}
function igDelta(a, b) {
  if (!b) return '';
  var d = (a - b) / b * 100;
  return ' <span class="' + (d >= 0 ? 'pos' : 'neg') + '" style="font-size:11px">' + (d >= 0 ? '▲' : '▼') + pctTxt(Math.abs(d), 0) + '%</span>';
}
function igView(st) {
  var A = M.igAn, status = M.smSt.ig || {}, posts = igPosts(), h = '';
  var inP = function (dstr) { if (S.per === 'all') return true; var d = D(dstr); return d >= M.P.start && d < M.P.end; };
  var viral = posts.filter(function (x) { return x.viral && x.age <= 14; }).sort(function (a, b) { return b.views - a.views; });
  if (viral.length) h += '<section class="card rise ytviral" style="--i:3;grid-column:1/-1"><div style="display:flex;gap:10px;align-items:center"><span class="fire">' + ic('fire', 20) + '</span><div style="flex:1;min-width:0"><div style="font-weight:600">Lagi naik!</div><div class="sub" style="margin:0">' + viral.slice(0, 2).map(function (x) { return '“' + esc(x.t.slice(0, 40)) + '” ' + nfmt(x.views) + ' views'; }).join(' · ') + ' · 2x di atas rata-rata akun</div></div><button type="button" class="btn ghost" data-act="igPost" data-id="' + esc(viral[0].id) + '" style="height:36px;padding:0 12px;font-size:12.5px">Lihat</button></div></section>';

  var dl = A.daily || [], T = A.tot || {}, P = A.prev || {};
  h += '<section class="card rise" style="--i:4"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>Insight akun</h2><div class="sub">Instagram · 30 hari terakhir · dibanding 30 hari sebelumnya</div></div>' +
    '<button type="button" class="btn ghost" data-act="smRefresh" style="height:36px;padding:0 12px;font-size:12.5px">' + ic('refresh', 14) + 'Ambil data</button></div>';
  if (dl.length >= 2) {
    h += '<div style="margin-top:12px">' + seg('igM', [['reach', 'Jangkauan'], ['fol', 'Followers baru']], S.igM) + '</div>' +
      lineChart(dl.map(function (r) { return S.igM === 'fol' ? r[2] : r[1]; }), dl.map(function (r) { return dShort(D(r[0])); }), nfmt);
  }
  var newF = dl.reduce(function (a, r) { return a + r[2]; }, 0);
  var k = [['Views', T.views, P.views], ['Akun berinteraksi', T.accounts_engaged, P.accounts_engaged], ['Kunjungan profil', T.profile_views, P.profile_views], ['Interaksi', T.total_interactions, P.total_interactions], ['Klik link bio', T.website_clicks, P.website_clicks], ['Followers baru', newF, null]];
  h += '<div class="grid2" style="margin-top:12px">' + k.filter(function (x) { return x[1] != null; }).map(function (x) { return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:12px">' + x[0] + '</div><div style="font-size:17px;font-weight:600;margin-top:3px">' + nfmt(x[1] || 0) + igDelta(x[1] || 0, x[2]) + '</div></div>'; }).join('') + '</div>';
  if (status.anErr) h += '<div class="annote">' + ic('alert', 15) + '<div>' + esc(status.anErr) + '</div></div>';
  h += '<button type="button" class="btn ghost" data-act="smManual" style="width:100%;margin-top:12px;height:42px">' + ic('edit', 15) + 'Isi / koreksi angka manual</button></section>';

  var sorters = { views: function (a, b) { return b.views - a.views; }, eng: function (a, b) { return b.er - a.er; }, saves: function (a, b) { return (b.saves + b.shares) - (a.saves + a.shares); }, baru: function (a, b) { return b.d.localeCompare(a.d); } };
  var inPer = posts.filter(function (x) { return inP(x.d); }), list = (inPer.length >= 3 ? inPer : posts).slice().sort(sorters[S.igSort] || sorters.views).slice(0, 10);
  h += '<section class="card rise" style="--i:5"><h2>Skor konten</h2><div class="sub">' + (inPer.length >= 3 ? inPer.length + ' konten di ' + M.P.label : (inPer.length ? inPer.length + ' konten di ' + M.P.label + ' · ' : '') + 'menampilkan ' + posts.length + ' konten terbaru') + ' · rata-rata akun ' + nfmt(posts.med) + ' views</div>' +
    '<div style="margin-top:12px">' + seg('igSort', [['views', 'Views'], ['eng', 'Engagement'], ['saves', 'Disimpan+share'], ['baru', 'Terbaru']], S.igSort) + '</div>' +
    (list.length ? list.map(function (x, i) {
      return '<button type="button" class="row" data-act="igPost" data-id="' + esc(x.id) + '" style="width:100%;text-align:left"><span class="rank">' + (i + 1) + '</span>' +
        '<span class="thumbw">' + (x.thumb ? '<img class="thumb" src="' + esc(x.thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '<span class="thumb">' + ic('ig', 18) + '</span>') + '<em>' + (IG_TYPE[x.type] || x.type) + '</em></span>' +
        '<div style="flex:1;min-width:0"><div class="t" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.t) + '</div>' +
        '<div class="m">' + (x.viral ? '<span class="vtag hot">' + ic('fire', 11, 2) + 'Viral</span>' : '') + dShort(D(x.d)) + ' · ' + nfmt(x.views) + ' views · reach ' + nfmt(x.reach) + ' · <b>eng ' + pctTxt(x.er) + '%</b>' + (x.saves ? ' · ' + nfmt(x.saves) + ' disimpan' : '') + (x.shares ? ' · ' + nfmt(x.shares) + ' share' : '') + '</div></div>' + ic('chev', 15) + '</button>';
    }).join('') : '<div class="empty">Belum ada data konten.</div>') + '</section>';

  var types = ['reel', 'carousel', 'foto', 'video'].map(function (ty) { return [ty, posts.filter(function (x) { return x.type === ty; })]; }).filter(function (g) { return g[1].length; });
  if (types.length) {
    var bestT = types.reduce(function (a, g) { return medianOf(g[1].map(function (x) { return x.views; })) > medianOf(a[1].map(function (x) { return x.views; })) ? g : a; }, types[0]);
    h += '<section class="card rise" style="--i:6"><h2>Reels vs Post</h2><div class="sub">' + posts.length + ' konten terakhir · median per konten · paling laku: <b>' + IG_TYPE[bestT[0]] + '</b></div><div class="grid2" style="margin-top:12px">' +
      types.map(function (g) { var md = medianOf(g[1].map(function (x) { return x.views; })), er = medianOf(g[1].map(function (x) { return x.er; })), rc = medianOf(g[1].map(function (x) { return x.reach; })); return '<div class="kpi" style="background:var(--surf2);padding:12px' + (g === bestT ? ';outline:1.5px solid var(--text)' : '') + '"><div class="l" style="font-size:12px">' + IG_TYPE[g[0]] + ' · ' + g[1].length + ' konten</div><div style="font-size:20px;font-weight:700;margin-top:3px">' + nfmt(md) + '</div><div class="s">views · reach ' + nfmt(rc) + ' · eng ' + pctTxt(er) + '%</div></div>'; }).join('') + '</div></section>';
  }

  var old = posts.filter(function (x) { return x.age >= 3; }), on = A.online || [];
  if (old.length >= 5 || on.length) {
    h += '<section class="card rise" style="--i:7"><h2>Jadwal posting terbaik</h2>';
    if (old.length >= 5) {
      var byDay = [1, 2, 3, 4, 5, 6, 0].map(function (d) { var g = old.filter(function (x) { return D(x.d).getDay() === d; }); return [HARI[d], g.length ? medianOf(g.map(function (x) { return x.views; })) : 0, g.length]; });
      var bestD = byDay.reduce(function (a, b, i) { return b[1] > byDay[a][1] ? i : a; }, 0);
      var SLOT = [['Dini hari', 0, 6], ['Pagi', 6, 11], ['Siang', 11, 15], ['Sore', 15, 18], ['Malam', 18, 22], ['Larut', 22, 24]];
      var bySlot = SLOT.map(function (sl) { var g = old.filter(function (x) { return x.h >= sl[1] && x.h < sl[2]; }); return [sl[0] + ' ' + ('0' + sl[1]).slice(-2) + '–' + ('0' + sl[2] % 24).slice(-2), g.length ? medianOf(g.map(function (x) { return x.views; })) : 0, g.length]; }).filter(function (r) { return r[2]; });
      var bestS = bySlot.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, ['', -1]);
      var mx = Math.max.apply(null, byDay.map(function (z) { return z[1]; }).concat([1])) * 1.1;
      h += '<div class="sub">Median views dari ' + old.length + ' konten (umur ≥3 hari). Terbaik: <b>' + byDay[bestD][0] + '</b>' + (bestS[0] ? ' · <b>' + bestS[0].split(' ')[0] + '</b>' : '') + '</div>' +
        '<div class="bars" style="height:120px">' + byDay.map(function (r, i) { return '<button type="button" class="' + (i === bestD ? 'on' : '') + '" aria-label="' + r[0] + ' ' + nfmt(r[1]) + ' views"><span style="height:' + Math.max(2, r[1] / mx * 100) + '%;--i:' + i + '"></span></button>'; }).join('') + '</div>' +
        '<div class="blabels">' + byDay.map(function (r, i) { return '<span class="' + (i === bestD ? 'on' : '') + '">' + r[0] + '<br><small>' + r[2] + 'x</small></span>'; }).join('') + '</div>' +
        (bySlot.length ? '<div style="font-size:12px;color:var(--mut);margin:14px 0 4px">Jam posting (WIB)</div>' + hbars(bySlot.map(function (r) { return [r[0] + ' · ' + r[2] + ' konten', r[1], r[0] === bestS[0]]; }), nfmt) : '');
    }
    if (on.length) {
      var om = Math.max.apply(null, on.map(function (r) { return r[1]; }).concat([1])), peak = on.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, on[0]);
      var wib = function (hh) { return (hh + 15) % 24; }, ordered = on.slice().sort(function (a, b) { return wib(a[0]) - wib(b[0]); });
      h += '<div style="font-size:12px;color:var(--mut);margin:16px 0 4px">Followers online per jam (WIB) · puncak <b style="color:var(--text)">' + ('0' + wib(peak[0])).slice(-2) + '.00</b> · ' + nfmt(peak[1]) + ' akun</div>' +
        '<div class="bars" style="height:90px;gap:2px">' + ordered.map(function (r, i) { return '<button type="button" class="' + (r === peak ? 'on' : '') + '" aria-label="' + wib(r[0]) + '.00 ' + r[1] + ' followers"><span style="height:' + Math.max(2, r[1] / om * 100) + '%;--i:' + i + '"></span></button>'; }).join('') + '</div>' +
        '<div class="blabels" style="font-size:10px">' + ordered.map(function (r) { var w = wib(r[0]); return '<span class="' + (r === peak ? 'on' : '') + '">' + (w % 3 === 0 ? w : '') + '</span>'; }).join('') + '</div>' +
        '<div class="sub" style="margin-top:8px">Posting 1–2 jam sebelum puncak supaya konten sudah naik saat followers paling banyak online.</div>';
    }
    h += '</section>';
  }

  if ((A.age && A.age.length) || (A.city && A.city.length)) {
    var ages = {}, gen = { M: 0, F: 0, U: 0 }, tot = 0;
    (A.age || []).forEach(function (r) { ages[r[0]] = (ages[r[0]] || 0) + r[2]; gen[r[1]] = (gen[r[1]] || 0) + r[2]; tot += r[2]; });
    tot = tot || 1;
    var ageRows = ['13-17', '18-24', '25-34', '35-44', '45-54', '55-64', '65+'].filter(function (a) { return ages[a]; }).map(function (a) { return [a.replace('-', '–') + ' th', ages[a] / tot * 100]; });
    var topA = ageRows.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, ['', 0]); ageRows.forEach(function (r) { r[2] = r[0] === topA[0]; });
    var ct = (A.city || []).reduce(function (s0, r) { return s0 + r[1]; }, 0) || 1;
    h += '<section class="card rise" style="--i:8"><h2>Audiens</h2><div class="sub">Followers Instagram · ' + nfmt(tot) + ' akun terdata</div>' +
      (ageRows.length ? '<div class="gbar"><i style="width:' + (gen.M / tot * 100) + '%"></i><i style="width:' + (gen.F / tot * 100) + '%"></i></div><div class="glab"><span>Laki-laki ' + pctTxt(gen.M / tot * 100) + '%</span><span>Perempuan ' + pctTxt(gen.F / tot * 100) + '%</span>' + (gen.U ? '<span>Tidak diketahui ' + pctTxt(gen.U / tot * 100) + '%</span>' : '') + '</div>' +
        '<div style="font-size:12px;color:var(--mut);margin:14px 0 4px">Usia</div>' + hbars(ageRows, function (v) { return pctTxt(v) + '%'; }) : '') +
      ((A.city || []).length ? '<div style="font-size:12px;color:var(--mut);margin:14px 0 4px">Kota teratas</div>' + hbars(A.city.slice(0, 6).map(function (r, i) { return [String(r[0]).split(',')[0], r[1] / ct * 100, i === 0]; }), function (v) { return pctTxt(v) + '%'; }) : '') + '</section>';
  }
  return h;
}
function igPostSheet(id) {
  var ps = igPosts(), x = ps.filter(function (v) { return v.id === id; })[0]; if (!x) return;
  var ratio = ps.med ? x.views / ps.med : 0;
  var stats = [['Views', nfmt(x.views)], ['Reach', nfmt(x.reach)], ['Engagement', pctTxt(x.er) + '%'], ['Likes', nfmt(x.likes)], ['Komentar', nfmt(x.comments)], ['Disimpan', nfmt(x.saves)], ['Share', nfmt(x.shares)], ['Format', IG_TYPE[x.type] || x.type]];
  if (x.watch) stats.push(['Rata-rata ditonton', pctTxt(x.watch) + ' dtk']);
  openSheet((x.thumb ? '<img src="' + esc(x.thumb) + '" alt="" referrerpolicy="no-referrer" style="width:100%;max-height:360px;object-fit:cover;border-radius:14px;margin-bottom:12px">' : '') +
    '<h2 style="font-size:17px;line-height:1.3">' + esc(x.t) + '</h2><div class="sub">Posting ' + dShort(D(x.d)) + ' · ' + ('0' + x.h).slice(-2) + '.00 WIB · ' + x.age + ' hari lalu' + (ratio ? ' · <b class="' + (ratio >= 1 ? 'pos' : 'neg') + '">' + pctTxt(ratio, 1) + 'x</b> rata-rata akun' : '') + '</div>' +
    '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:14px">' + stats.map(function (s) { return '<div class="kpi" style="background:var(--surf2);padding:10px"><div class="l" style="font-size:11px">' + s[0] + '</div><div style="font-size:14px;font-weight:600;margin-top:2px">' + s[1] + '</div></div>'; }).join('') + '</div>' +
    '<a class="btn block" href="' + esc(x.link) + '" target="_blank" rel="noopener" style="margin-top:16px">' + ic('ext', 15) + 'Buka di Instagram</a>');
}

/* ================= YouTube lanjutan ================= */
var YT_TRAFFIC = { YT_SEARCH: 'Penelusuran YouTube', BROWSE: 'Beranda / Browse', SUBSCRIBER: 'Feed subscriber', SHORTS: 'Feed Shorts', RELATED_VIDEO: 'Video yang disarankan', EXT_URL: 'Luar YouTube', NO_LINK_OTHER: 'Langsung / lainnya', PLAYLIST: 'Playlist', YT_CHANNEL: 'Halaman channel', NOTIFICATION: 'Notifikasi', YT_OTHER_PAGE: 'Halaman YouTube lain', END_SCREEN: 'Layar akhir', HASHTAGS: 'Hashtag', SOUND_PAGE: 'Halaman suara', LIVE_REDIRECT: 'Redirect live', CAMPAIGN_CARD: 'Kartu kampanye', ANNOTATION: 'Anotasi', ADVERTISING: 'Iklan', VIDEO_REMIXES: 'Remix', IMMERSIVE_LIVE: 'Live imersif' };
var YT_AGE = { 'age13-17': '13–17', 'age18-24': '18–24', 'age25-34': '25–34', 'age35-44': '35–44', 'age45-54': '45–54', 'age55-64': '55–64', 'age65-': '65+' };
function medianOf(a) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
function durTxt(sec) { if (!sec) return '—'; var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = Math.round(sec % 60); return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
function pctTxt(v, d) { return (v || 0).toFixed(d == null ? 1 : d).replace('.', ','); }
function regionName(c) { try { return new Intl.DisplayNames([LANG === 'en' ? 'en' : 'id'], { type: 'region' }).of(c); } catch (e) { return c; } }
function hbars(rows, fmt) {
  var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
  return '<div class="hbars">' + rows.map(function (r, i) {
    return '<div class="hb' + (r[2] ? ' on' : '') + '"><div class="hb-top"><span>' + esc(r[0]) + '</span><b>' + fmt(r[1]) + '</b></div><div class="hb-track"><i style="width:' + Math.max(2, r[1] / max * 100).toFixed(1) + '%;--i:' + i + '"></i></div></div>';
  }).join('') + '</div>';
}
function ytVids() {
  var t = M.today, an = {};
  ((M.ytAn && M.ytAn.video) || []).forEach(function (r) { an[r[0]] = { views90: r[1], avd: r[2], avp: r[3], min: r[4], subs: r[5] }; });
  var v = M.smTop.filter(function (x) { return x.p === 'youtube' && x.date; }).map(function (x) {
    var age = Math.max(1, Math.round((t - D(x.date)) / 864e5));
    return Object.assign({}, x, { age: age, vpd: x.views / age, eng: x.views ? (x.likes + x.comments) / x.views * 100 : 0, short: x.dur > 0 && x.dur <= 180, an: an[x.id] || null });
  });
  var med = medianOf(v.map(function (x) { return x.vpd; }));
  v.forEach(function (x) { x.hot = med > 0 && x.vpd >= med * 1.5; x.viral = med > 0 && x.age <= 7 && x.vpd >= med * 2; });
  v.med = med;
  return v;
}
function ytAnRows() {
  var a = M.ytAn; if (!a || !a.daily || !a.daily.length) return null;
  var rows = a.daily.map(function (r) { return { d: r[0], views: r[1], min: r[2], avd: r[3], gain: r[4], lost: r[5] }; });
  var rev = {}; (a.revenue || []).forEach(function (r) { rev[r[0]] = r[1]; });
  rows.forEach(function (r) { r.rev = rev[r.d] || 0; });
  return rows;
}
function ytView(st) {
  var h = '', status = M.smSt.yt || {}, vids = ytVids(), rows = ytAnRows();
  var inP = function (dstr) { if (S.per === 'all') return true; var d = D(dstr); return d >= M.P.start && d < M.P.end; };
  var viral = vids.filter(function (x) { return x.viral; }).sort(function (a, b) { return b.vpd - a.vpd; });
  if (viral.length) h += '<section class="card rise ytviral" style="--i:3;grid-column:1/-1"><div style="display:flex;gap:10px;align-items:center"><span class="fire">' + ic('fire', 20) + '</span><div style="flex:1;min-width:0"><div style="font-weight:600">Lagi naik!</div><div class="sub" style="margin:0">' + viral.slice(0, 2).map(function (x) { return '“' + esc(x.title.slice(0, 40)) + '” ' + nfmt(x.vpd) + ' views/hari'; }).join(' · ') + ' · 2x di atas rata-rata channel</div></div><button type="button" class="btn ghost" data-act="ytVid" data-id="' + esc(viral[0].id) + '" style="height:36px;padding:0 12px;font-size:12.5px">Lihat</button></div></section>';
  var pr = rows ? rows.filter(function (r) { return inP(r.d); }) : [];
  if (rows && pr.length < 2) pr = rows.slice(-28);
  h += '<section class="card rise" style="--i:4"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>Pertumbuhan channel</h2><div class="sub">YouTube · ' + (rows ? (pr.length === rows.length ? '90 hari terakhir' : M.P.label) + ' · YouTube Analytics' : M.P.label) + '</div></div>' +
    '<button type="button" class="btn ghost" data-act="smRefresh" style="height:36px;padding:0 12px;font-size:12.5px">' + ic('refresh', 14) + 'Ambil data</button></div>';
  if (rows) {
    h += '<div style="margin-top:12px">' + seg('ytM', [['subs', 'Subscriber'], ['views', 'Views'], ['watch', 'Jam tonton']], S.ytM) + '</div>';
    var labels = pr.map(function (r) { return dShort(D(r.d)); }), vals;
    if (S.ytM === 'subs') {
      var cur = st.last ? st.last.followers : 0, after = 0, idx = rows.indexOf(pr[pr.length - 1]);
      for (var i = rows.length - 1; i > idx; i--) after += rows[i].gain - rows[i].lost;
      var end = cur - after; vals = []; var run = end;
      for (var j = pr.length - 1; j >= 0; j--) { vals.unshift(run); run -= pr[j].gain - pr[j].lost; }
    } else if (S.ytM === 'views') vals = pr.map(function (r) { return r.views; });
    else vals = pr.map(function (r) { return r.min / 60; });
    h += lineChart(vals, labels, S.ytM === 'watch' ? function (v) { return nfmt(v) + ' j'; } : nfmt);
    var sum = function (k) { return pr.reduce(function (a, r) { return a + r[k]; }, 0); };
    var vSum = sum('views'), avd = vSum ? pr.reduce(function (a, r) { return a + r.avd * r.views; }, 0) / vSum : 0, net = sum('gain') - sum('lost');
    var k4 = [['Views', nfmt(vSum)], ['Jam tonton', nfmt(sum('min') / 60) + ' jam'], ['Durasi tonton rata-rata', durTxt(avd)], ['Subscriber bersih', (net >= 0 ? '+' : '−') + nfmt(Math.abs(net)) + ' <span class="sub" style="font-size:11px">(+' + nfmt(sum('gain')) + ' / −' + nfmt(sum('lost')) + ')</span>']];
    if (M.ytAn.revOk) k4.push(['Estimasi pendapatan', 'US$ ' + sum('rev').toFixed(2).replace('.', ',')]);
    h += '<div class="grid2" style="margin-top:12px">' + k4.map(function (x) { return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:12px">' + x[0] + '</div><div style="font-size:17px;font-weight:600;margin-top:3px">' + x[1] + '</div></div>'; }).join('') + '</div>';
  } else {
    var s = smSeries('youtube'), ser = s.filter(function (x) { var d = D(x.date); return S.per === 'all' || (d >= addDays(M.P.start, -1) && d < M.P.end); });
    if (ser.length < 2) ser = s.slice(-30);
    h += ser.length >= 2 ? lineChart(ser.map(function (x) { return x.followers; }), ser.map(function (x) { return dShort(D(x.date)); }), nfmt)
      : '<div class="empty">' + (ser.length === 1 ? 'Baru ada 1 data (' + dShort(D(ser[0].date)) + '). Grafik muncul setelah data hari berikutnya masuk, atau langsung terisi 90 hari kalau YouTube Analytics aktif.' : 'Belum ada data. Tekan <b>Ambil data</b>.') + '</div>';
    if (st.last) h += '<div class="grid2" style="margin-top:12px">' + [['Total views', nfmt(st.end.views)], ['Views naik', (st.dViews >= 0 ? '+' : '−') + nfmt(Math.abs(st.dViews))], ['Jumlah konten', nfmt(st.end.count)], ['Update terakhir', dShort(D(st.last.date))]].map(function (x) { return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:12px">' + x[0] + '</div><div style="font-size:17px;font-weight:600;margin-top:3px">' + x[1] + '</div></div>'; }).join('') + '</div>';
  }
  if (!rows || status.anErr) h += '<div class="annote">' + ic('alert', 15) + '<div><b>YouTube Analytics belum aktif.</b> ' + esc(status.anErr || 'Tekan Ambil data setelah Services › YouTube Analytics API ditambahkan.') + '</div></div>';
  h += '<button type="button" class="btn ghost" data-act="smManual" style="width:100%;margin-top:12px;height:42px">' + ic('edit', 15) + 'Isi / koreksi angka manual</button></section>';

  var sorters = { views: function (a, b) { return b.views - a.views; }, vpd: function (a, b) { return b.vpd - a.vpd; }, eng: function (a, b) { return b.eng - a.eng; }, baru: function (a, b) { return b.date.localeCompare(a.date); } };
  var inPer = vids.filter(function (x) { return inP(x.date); }), list = (inPer.length >= 3 ? inPer : vids).slice().sort(sorters[S.ytSort] || sorters.views).slice(0, 10);
  h += '<section class="card rise" style="--i:5"><h2>Skor video</h2><div class="sub">' + (inPer.length >= 3 ? inPer.length + ' video di ' + M.P.label : (inPer.length ? inPer.length + ' video di ' + M.P.label : 'Belum ada upload di ' + M.P.label) + ' · menampilkan ' + vids.length + ' video terbaru') + ' · rata-rata channel ' + nfmt(vids.med) + ' views/hari</div>' +
    '<div style="margin-top:12px">' + seg('ytSort', [['views', 'Views'], ['vpd', 'Per hari'], ['eng', 'Engagement'], ['baru', 'Terbaru']], S.ytSort) + '</div>' +
    (list.length ? list.map(function (x, i) {
      return '<button type="button" class="row" data-act="ytVid" data-id="' + esc(x.id) + '" style="width:100%;text-align:left"><span class="rank">' + (i + 1) + '</span>' +
        '<span class="thumbw">' + (x.thumb ? '<img class="thumb" src="' + esc(x.thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '<span class="thumb">' + ic('yt', 18) + '</span>') + (x.dur ? '<em>' + (x.short ? 'Shorts' : durTxt(x.dur)) + '</em>' : '') + '</span>' +
        '<div style="flex:1;min-width:0"><div class="t" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.title) + '</div>' +
        '<div class="m">' + (x.viral ? '<span class="vtag hot">' + ic('fire', 11, 2) + 'Viral</span>' : x.hot ? '<span class="vtag">' + ic('fire', 11, 2) + 'Naik</span>' : '') + dShort(D(x.date)) + ' · ' + nfmt(x.views) + ' views · <b>' + nfmt(x.vpd) + '/hari</b> · eng ' + pctTxt(x.eng) + '%' + (x.an && x.an.avp ? ' · tonton ' + pctTxt(x.an.avp, 0) + '%' : '') + '</div></div>' + ic('chev', 15) + '</button>';
    }).join('') : '<div class="empty">Belum ada data video.</div>') + '</section>';

  var withDur = vids.filter(function (x) { return x.dur; });
  if (withDur.length) {
    var grp = [['Shorts', withDur.filter(function (x) { return x.short; })], ['Video panjang', withDur.filter(function (x) { return !x.short; })]];
    h += '<section class="card rise" style="--i:6"><h2>Shorts vs video panjang</h2><div class="sub">' + withDur.length + ' video terakhir · median views per video</div><div class="grid2" style="margin-top:12px">' +
      grp.map(function (g) { var md = medianOf(g[1].map(function (x) { return x.views; })), eng = medianOf(g[1].map(function (x) { return x.eng; })); return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:12px">' + g[0] + ' · ' + g[1].length + ' video</div><div style="font-size:20px;font-weight:700;margin-top:3px">' + (g[1].length ? nfmt(md) : '—') + '</div><div class="s">views/video · eng ' + (g[1].length ? pctTxt(eng) : '—') + '%</div></div>'; }).join('') + '</div></section>';
  }

  var old = vids.filter(function (x) { return x.age >= 3; });
  if (old.length >= 5) {
    var byDay = [1, 2, 3, 4, 5, 6, 0].map(function (d) { var g = old.filter(function (x) { return D(x.date).getDay() === d; }); return [HARI[d], g.length ? medianOf(g.map(function (x) { return x.views; })) : 0, g.length]; });
    var bestD = byDay.reduce(function (a, b, i) { return b[1] > byDay[a][1] ? i : a; }, 0);
    var SLOT = [['Dini hari', 0, 6], ['Pagi', 6, 11], ['Siang', 11, 15], ['Sore', 15, 18], ['Malam', 18, 22], ['Larut', 22, 24]];
    var bySlot = SLOT.map(function (sl) { var g = old.filter(function (x) { var hh = parseInt(x.hour, 10); return x.hour && hh >= sl[1] && hh < sl[2]; }); return [sl[0] + ' ' + ('0' + sl[1]).slice(-2) + '–' + ('0' + sl[2] % 24).slice(-2), g.length ? medianOf(g.map(function (x) { return x.views; })) : 0, g.length]; }).filter(function (r) { return r[2]; });
    var bestS = bySlot.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, ['', -1]);
    h += '<section class="card rise" style="--i:7"><h2>Jadwal upload terbaik</h2><div class="sub">Median views dari ' + old.length + ' video (umur ≥3 hari). Terbaik: <b>' + byDay[bestD][0] + '</b>' + (bestS[0] ? ' · <b>' + bestS[0].split(' ')[0] + '</b>' : '') + '</div>' +
      '<div class="bars" style="height:120px">' + byDay.map(function (r, i) { var mx = Math.max.apply(null, byDay.map(function (z) { return z[1]; }).concat([1])) * 1.1; return '<button type="button" class="' + (i === bestD ? 'on' : '') + '" aria-label="' + r[0] + ' ' + nfmt(r[1]) + ' views"><span style="height:' + Math.max(2, r[1] / mx * 100) + '%;--i:' + i + '"></span></button>'; }).join('') + '</div>' +
      '<div class="blabels">' + byDay.map(function (r, i) { return '<span class="' + (i === bestD ? 'on' : '') + '">' + r[0] + '<br><small>' + r[2] + 'x</small></span>'; }).join('') + '</div>' +
      (bySlot.length ? '<div style="font-size:12px;color:var(--mut);margin:14px 0 4px">Jam upload (WIB)</div>' + hbars(bySlot.map(function (r) { return [r[0] + ' · ' + r[2] + ' video', r[1], r[0] === bestS[0]]; }), nfmt) : '') + '</section>';
  }

  var wk0 = addDays(M.today, -((M.today.getDay() + 6) % 7)), weeks = [];
  for (var w = 7; w >= 0; w--) { var a0 = addDays(wk0, -7 * w), a1 = addDays(a0, 7); weeks.push([a0, vids.filter(function (x) { var d = D(x.date); return d >= a0 && d < a1; }).length]); }
  var hit = weeks.slice(0, 7).filter(function (x) { return x[1] >= S.ytTgt; }).length, mxw = Math.max(S.ytTgt, Math.max.apply(null, weeks.map(function (x) { return x[1]; }))) * 1.15;
  h += '<section class="card rise" style="--i:8"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>Konsistensi upload</h2><div class="sub">8 minggu terakhir · ' + hit + ' dari 7 minggu penuh capai target</div></div>' +
    '<div class="stepper"><button type="button" data-act="ytTgt" data-d="-1" aria-label="Kurangi target">−</button><span>' + S.ytTgt + '/mgg</span><button type="button" data-act="ytTgt" data-d="1" aria-label="Tambah target">+</button></div></div>' +
    '<div class="bars tgt" style="height:120px;--tgt:' + (S.ytTgt / mxw * 100).toFixed(1) + '%">' + weeks.map(function (x, i) { return '<button type="button" class="' + (x[1] >= S.ytTgt ? 'on' : '') + '" aria-label="' + x[1] + ' video"><span style="height:' + Math.max(2, x[1] / mxw * 100) + '%;--i:' + i + '"></span></button>'; }).join('') + '</div>' +
    '<div class="blabels">' + weeks.map(function (x, i) { return '<span class="' + (x[1] >= S.ytTgt ? 'on' : '') + '">' + (i === 7 ? 'Ini' : x[0].getDate() + '/' + (x[0].getMonth() + 1)) + '<br><small>' + x[1] + '</small></span>'; }).join('') + '</div></section>';

  var A = M.ytAn;
  if (A && A.traffic && A.traffic.length) {
    var tt = A.traffic.reduce(function (s0, r) { return s0 + r[1]; }, 0) || 1;
    h += '<section class="card rise" style="--i:9"><h2>Sumber traffic</h2><div class="sub">28 hari terakhir · ' + nfmt(tt) + ' views</div>' + hbars(A.traffic.slice(0, 7).map(function (r, i) { return [YT_TRAFFIC[r[0]] || r[0], r[1] / tt * 100, i === 0]; }), function (v) { return pctTxt(v) + '%'; }) + '</section>';
  }
  if (A && ((A.age && A.age.length) || (A.country && A.country.length))) {
    var ages = {}, gen = { male: 0, female: 0, user_specified: 0 };
    (A.age || []).forEach(function (r) { ages[r[0]] = (ages[r[0]] || 0) + r[2]; gen[r[1]] = (gen[r[1]] || 0) + r[2]; });
    var ageRows = Object.keys(YT_AGE).filter(function (k) { return ages[k]; }).map(function (k) { return [YT_AGE[k] + ' th', ages[k]]; });
    var topAge = ageRows.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, ['', 0]);
    ageRows.forEach(function (r) { r[2] = r[0] === topAge[0]; });
    var ct = (A.country || []).reduce(function (s0, r) { return s0 + r[1]; }, 0) || 1;
    h += '<section class="card rise" style="--i:10"><h2>Penonton</h2><div class="sub">90 hari terakhir</div>' +
      (ageRows.length ? '<div class="gbar"><i style="width:' + gen.male + '%"></i><i style="width:' + gen.female + '%"></i></div><div class="glab"><span>Laki-laki ' + pctTxt(gen.male) + '%</span><span>Perempuan ' + pctTxt(gen.female) + '%</span></div>' +
        '<div style="font-size:12px;color:var(--mut);margin:14px 0 4px">Usia</div>' + hbars(ageRows, function (v) { return pctTxt(v) + '%'; }) : '') +
      ((A.country || []).length ? '<div style="font-size:12px;color:var(--mut);margin:14px 0 4px">Negara · 28 hari</div>' + hbars(A.country.slice(0, 6).map(function (r, i) { return [regionName(r[0]), r[1] / ct * 100, i === 0]; }), function (v) { return pctTxt(v) + '%'; }) : '') + '</section>';
  }
  return h;
}
function ytVidSheet(id) {
  var x = ytVids().filter(function (v) { return v.id === id; })[0]; if (!x) return;
  var stats = [['Views', nfmt(x.views)], ['Views/hari', nfmt(x.vpd)], ['Engagement', pctTxt(x.eng) + '%'], ['Likes', nfmt(x.likes)], ['Komentar', nfmt(x.comments)], ['Durasi', x.short ? 'Shorts · ' + durTxt(x.dur) : durTxt(x.dur)]];
  if (x.an) stats.push(['Rata-rata ditonton', durTxt(x.an.avd) + ' (' + pctTxt(x.an.avp, 0) + '%)'], ['Jam tonton 90h', nfmt(x.an.min / 60) + ' jam'], ['Subscriber dari video', '+' + nfmt(x.an.subs)]);
  var ratio = ytVids().med ? x.vpd / ytVids().med : 0;
  openSheet((x.thumb ? '<img src="' + esc(x.thumb.replace('mqdefault', 'hqdefault')) + '" alt="" referrerpolicy="no-referrer" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin-bottom:12px">' : '') +
    '<h2 style="font-size:17px;line-height:1.3">' + esc(x.title) + '</h2><div class="sub">Upload ' + dShort(D(x.date)) + (x.hour ? ' · ' + esc(x.hour) + ' WIB' : '') + ' · ' + x.age + ' hari lalu' + (ratio ? ' · <b class="' + (ratio >= 1 ? 'pos' : 'neg') + '">' + pctTxt(ratio, 1) + 'x</b> rata-rata channel' : '') + '</div>' +
    '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:14px">' + stats.map(function (s) { return '<div class="kpi" style="background:var(--surf2);padding:10px"><div class="l" style="font-size:11px">' + s[0] + '</div><div style="font-size:14px;font-weight:600;margin-top:2px">' + s[1] + '</div></div>'; }).join('') + '</div>' +
    '<div style="font-size:12px;color:var(--mut);margin:16px 0 0">Pertumbuhan views</div><div id="vdChart"><div class="skel" style="height:150px;margin-top:10px"></div></div>' +
    '<a class="btn block" href="' + esc(x.link) + '" target="_blank" rel="noopener" style="margin-top:16px">' + ic('ext', 15) + 'Buka di YouTube</a>', function (sh) {
    call('ytVideoDetail', S.token, id).then(function (r) {
      var box = sh.querySelector('#vdChart'); if (!box) return;
      var hs = r.hist || [];
      box.innerHTML = hs.length >= 2 ? lineChart(hs.map(function (z) { return z[1]; }), hs.map(function (z) { return dShort(D(z[0])); }), nfmt) + '<div class="sub" style="margin-top:6px">+' + nfmt(hs[hs.length - 1][1] - hs[0][1]) + ' views dalam ' + hs.length + ' hari tercatat</div>'
        : '<div class="empty">Riwayat views tercatat mulai hari ini. Grafik muncul setelah 2 hari data.</div>';
    }).catch(function (e) { var box = sh.querySelector('#vdChart'); if (box) box.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  });
}
function smManualSheet() {
  var p = S.smP, info = PLAT[p], last = smSeries(p).slice(-1)[0];
  openSheet('<h2>Isi angka ' + info[0] + '</h2><div class="sub">Disimpan per tanggal di sheet LUMI_SOSMED. Tanggal yang sama akan ditimpa.</div><form class="form" data-form="sm" novalidate>' +
    '<label class="fld">' + (p === 'youtube' ? 'Subscriber' : 'Followers') + '<input name="followers" inputmode="numeric" value="' + (last ? last.followers : '') + '" required></label>' +
    '<label class="fld">' + (p === 'youtube' ? 'Total views channel' : 'Views 30 hari (dari Insights, opsional)') + '<input name="views" inputmode="numeric" value="' + (last ? last.views : '') + '"></label>' +
    '<label class="fld">Jumlah ' + (p === 'youtube' ? 'video' : 'post') + '<input name="count" inputmode="numeric" value="' + (last ? last.count : '') + '"></label>' +
    '<label class="fld">Tanggal<input name="date" type="date" value="' + ds(M.today) + '"></label>' +
    '<label class="fld">Catatan<input name="note" placeholder="opsional"></label>' +
    '<div class="err" role="alert"></div><button type="submit" class="btn block">Simpan</button></form>');
}

VIEWS.laporan = function () {
  if (S.lapTab === 'sosmed') return ttl('Laporan', 'Pertumbuhan YouTube &amp; Instagram', '', '') + '<div class="rise" style="--i:1;margin-top:16px">' + seg('lapTab', [['uang', 'Keuangan'], ['sosmed', 'Sosmed']], S.lapTab) + '</div>' + sosmedView();
  var keys = { in: ['Pemasukan', 'inn'], out: ['Pengeluaran', 'out'], tendem: ['Biaya operasional', 'tendem'], gaji: ['Gaji tim', 'gaji'] };
  var monthly = S.lapR === 'bln', k = keys[S.lapM], n = monthly ? Math.min(6, M.months.length) : S.lapR, ws = monthly ? M.months.slice(-n) : M.weeks.slice(-n), prev = monthly ? M.months.slice(-2 * n, -n) : M.weeks.slice(-2 * n, -n);
  var vals = ws.map(function (w) { return w[k[1]]; }), labels = ws.map(function (w) { return monthly ? BULAN[w.start.getMonth()] : dShort(w.start); });
  var wl = function (w) { return monthly ? BULAN_P[w.start.getMonth()] + ' ' + w.start.getFullYear() : weekLabel(w); };
  var sum = vals.reduce(function (a, b) { return a + b; }, 0), psum = prev.reduce(function (a, w) { return a + w[k[1]]; }, 0);
  var bi = 0; vals.forEach(function (v, i) { if (v > vals[bi]) bi = i; });
  var sel = S.lapSel < 0 || S.lapSel >= n ? n - 1 : S.lapSel;
  var delta = psum > 0 ? Math.round((sum - psum) / psum * 100) : null;
  var h = ttl('Laporan', 'Bagaimana konten jadi uang · BCA', 'Export', 'export') + '<div class="rise" style="--i:1;margin-top:16px">' + seg('lapTab', [['uang', 'Keuangan'], ['sosmed', 'Sosmed']], S.lapTab) + '</div>';
  h += '<div class="rise" style="--i:1;margin-top:16px">' + seg('lapM', [['in', 'Pemasukan'], ['out', 'Pengeluaran'], ['tendem', 'Biaya operasional'], ['gaji', 'Gaji tim']], S.lapM) + '</div>';
  h += '<div class="rise" style="--i:1;display:flex;justify-content:flex-end;margin-top:8px"><div style="width:280px">' + seg('lapR', [['6', '6 minggu'], ['12', '12 minggu'], ['bln', 'Per bulan']], String(S.lapR)) + '</div></div>';
  h += '<section class="grid2"><div class="hero span2 rise" style="--i:2">' + WM() + '<div class="l">Total · ' + k[0] + '</div><div class="v" data-count="' + sum + '" data-fmt="rpk">' + rpk(sum) + '</div><div style="display:flex;align-items:center;gap:8px;margin-top:10px;position:relative">' +
    (delta == null ? '<span class="pillchip">[belum ada pembanding]</span>' : '<span class="pillchip" style="background:' + (delta >= 0 ? '#1F3A2A;color:#8FE0AE' : '#3A1F1F;color:#FF9A8F') + '">' + (delta >= 0 ? '↑ ' : '↓ ') + Math.abs(delta) + '%</span><span style="font-size:12px;color:#9A9A9A">vs ' + n + (monthly ? ' bulan' : ' minggu') + ' sebelumnya</span>') + '</div></div>' +
    kpi(monthly ? 'Bulan terbaik' : 'Minggu terbaik', vals[bi], wl(ws[bi]), 3) + kpi(monthly ? 'Bulan terakhir' : 'Minggu terakhir', vals[n - 1], wl(ws[n - 1]), 3) + '</section>';
  h += '<section class="card rise" style="--i:4"><h2>' + k[0] + '</h2><div class="sub">' + (monthly ? 'Per bulan' : 'Per minggu (Senin–Minggu)') + '</div>' + lineChart(vals, labels) + '</section>';
  h += '<section class="card rise" style="--i:5"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h2>' + (monthly ? 'Per bulan' : 'Per minggu') + '</h2><div class="sub">Ketuk batang untuk lihat angkanya</div></div><div style="text-align:right"><div style="font-size:18px;font-weight:600">' + rp(vals[sel]) + '</div><div style="font-size:11.5px;color:var(--mut)">' + wl(ws[sel]) + '</div></div></div>' +
    barChart(vals, ws.map(function (w) { return monthly ? BULAN[w.start.getMonth()] : String(w.start.getDate()); }), sel, 'lapSel', n > 6 ? 6 : 12) + '</section>';
  var locs = M.lokasi.filter(function (l) { return l.cost || l.inc; });
  h += '<section class="card rise" style="--i:6"><h2>Biaya per lokasi</h2><div class="sub">Biaya dibanding pemasukan live; lokasi yang rugi tampil merah</div>' +
    (locs.length ? locs.map(function (l) { var r = l.inc ? l.cost / l.inc : 9; var bad = r > 1; return '<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span style="font-weight:500">' + esc(l.name) + '</span><span class="' + (bad ? 'neg' : '') + '" style="font-weight:600">' + (l.inc ? Math.round(r * 100) + '%' : '[belum ada pemasukan]') + '</span></div><div class="track" style="margin-top:7px"><span style="width:' + Math.min(100, r * 100) + '%;background:' + (bad ? 'var(--red)' : 'var(--inv)') + '"></span></div><div style="font-size:11.5px;color:var(--mut);margin-top:5px">Biaya ' + rpk(l.cost) + ' · masuk ' + rpk(l.inc) + '</div></div>'; }).join('')
      : '<div class="empty">Isi biaya &amp; pemasukan di menu Lokasi (sheet LUMI_LOKASI) supaya bagian ini muncul.</div>') + '</section>';
  return h;
};

VIEWS.kas = function () {
  var w = M.P, wallet = S.kasW;
  var saldo = wallet === 'bca' ? M.saldoBca : wallet === 'dana' ? M.saldoDana : M.saldoBca + M.saldoDana;
  var name = { bca: 'BCA', dana: 'DANA', all: 'gabungan' }[wallet];
  var h = ttl('Kas', 'Uang masuk &amp; keluar · BCA + DANA', 'Catat', 'catat');
  h += '<div class="rise" style="--i:1;margin-top:16px">' + seg('kasW', [['bca', 'BCA'], ['dana', 'DANA'], ['all', 'Gabungan']], wallet) + '</div>' + perBar(1);
  h += '<section class="grid2"><div class="hero span2 rise" style="--i:2">' + WM() + '<div class="l">Saldo ' + name + '</div><div class="v" data-count="' + saldo + '">' + rp(saldo) + '</div><div class="s">' + (wallet === 'all' ? 'BCA ' + rpk(M.saldoBca) + ' + DANA ' + rpk(M.saldoDana) : 'Saldo baris terakhir di sheet') + '</div></div>' +
    kpi('Masuk · ' + w.name, w.inn, w.label + ' · BCA', 3, 'pos') + kpi('Keluar · ' + w.name, w.out, w.label + ' · BCA', 3) + '</section>';
  var cats = Object.keys(w.cats).map(function (k) { return [k, w.cats[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  var cmax = cats.length ? cats[0][1] : 1;
  var srcs = Object.keys(w.srcs).map(function (k) { return [k, w.srcs[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4);
  h += '<section class="card rise" style="--i:4"><h2>Ke mana uangnya</h2><div class="sub">Pengeluaran BCA, ' + w.label + '</div>' +
    (cats.length ? cats.map(function (c) { return '<div style="margin-top:13px"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span style="font-weight:500">' + c[0] + '</span><span class="num" style="font-weight:600">' + rpk(c[1]) + '</span></div><div class="track" style="margin-top:6px"><span style="width:' + (c[1] / cmax * 100).toFixed(1) + '%;background:' + (c[0] === 'Tarik tunai' ? 'var(--blood)' : 'var(--inv)') + '"></span></div></div>'; }).join('') : '<div class="empty">Belum ada pengeluaran di periode ini.</div>') +
    (srcs.length ? '<div class="grid2" style="margin-top:16px">' + srcs.map(function (s) { return '<div class="kpi" style="background:var(--surf2);padding:12px"><div class="l" style="font-size:12px">' + s[0] + '</div><div style="font-size:17px;font-weight:600;margin-top:3px">' + rpk(s[1]) + '</div></div>'; }).join('') + '</div>' : '') + '</section>';
  if (w.tarikN) h += '<section class="rise" style="--i:4;margin-top:12px;background:var(--surf2);border:1px dashed var(--lineS);border-radius:24px;padding:16px;display:flex;gap:12px;align-items:center"><span style="width:40px;height:40px;border-radius:50%;background:var(--blood);color:#fff;display:flex;align-items:center;justify-content:center;flex:none">' + ic('alert', 18, 2) + '</span><div style="flex:1"><div style="font-size:14px;font-weight:600">' + w.tarikN + 'x tarik tunai · ' + w.name + '</div><div style="font-size:12px;color:var(--mut);margin-top:2px">' + rpk(w.tarik) + ' dipakai untuk apa? Isi kolom Catatan.</div></div><button type="button" class="btn" data-act="set" data-k="kasF" data-v="tarik">Lihat</button></section>';
  var rows = wallet === 'bca' ? M.bca : wallet === 'dana' ? M.dana : M.bca.concat(M.dana).filter(function (r) { return r.cat !== 'Transfer internal' && r.cat !== 'Dari DANA'; });
  rows = rows.filter(function (r) { if (r.cat === 'Saldo awal') return false; if (S.per === 'all') return true; if (!r.date) return false; var x = D(r.date); return x >= w.start && x < w.end; });
  var f = S.kasF;
  var list = rows.filter(function (r) { return f === 'all' || (f === 'in' ? r.inn > 0 : f === 'out' ? r.out > 0 : r.cat === 'Tarik tunai'); }).slice(-40).reverse();
  h += '<section class="card rise" style="--i:5"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Transaksi terakhir</h2><span class="sub" style="margin:0">' + name + '</span></div>' +
    chips('kasF', [['all', 'Semua'], ['in', 'Masuk'], ['out', 'Keluar'], ['tarik', 'Tarik tunai']], f) +
    '<div style="margin-top:6px">' + (list.length ? list.map(function (r) {
      var inn = r.inn > 0, sw = r.cat === 'Transfer internal' || r.cat === 'Dari DANA', dt = r.date ? D(r.date) : null;
      return '<div class="row"><span class="av" style="background:' + (inn ? 'var(--inv)' : 'var(--chip)') + ';color:' + (inn ? 'var(--invText)' : 'var(--text)') + '">' + ic(sw ? 'swap' : inn ? 'up' : 'dn', 15, 2) + '</span><div style="flex:1;min-width:0"><div class="t">' + esc(r.label) + '</div><div class="m"><span class="wtag ' + r.w + '">' + (r.w === 'dana' ? 'DANA' : 'BCA') + '</span>' + (dt ? dShort(dt) : '[tanpa tanggal]') + ' · ' + r.cat + (r.note ? ' · ' + esc(r.note) : '') + '</div></div><span class="num ' + (inn ? 'pos' : '') + '" style="font-size:14px;font-weight:600;white-space:nowrap">' + (inn ? '+' : '−') + rp(inn ? r.inn : r.out) + '</span></div>';
    }).join('') : '<div class="empty">Tidak ada transaksi.</div>') + '</div></section>';
  h += '<section class="card rise" style="--i:6"><h2>Catat cepat</h2><div class="sub">Langsung masuk ke sheet ' + (wallet === 'dana' ? 'DANA' : 'BCA') + '</div>' + catatForm(wallet === 'dana' ? 'dana' : 'bca') + '</section>';
  return h;
};
var CATS_OUT = ['Biaya operasional', 'Gaji tim', 'Tarik tunai', 'Lokasi', 'Ritual', 'Kuota & alat', 'Transport', 'Konsumsi', 'Merch', 'Transfer internal', 'Lain-lain'];
var CATS_IN = ['TF viewers', 'WD TikTok', 'Dari DANA', 'Merch', 'Masuk lain'];
function catatForm(wallet) {
  wallet = wallet || S.fw || 'bca'; S.fw = wallet;
  var cats = S.dir === 'in' ? CATS_IN : CATS_OUT;
  var sal = wallet === 'dana' ? M.saldoDana : M.saldoBca;
  return '<form class="form" data-form="catat" data-wallet="' + wallet + '" novalidate>' + seg('dir', [['out', 'Keluar'], ['in', 'Masuk']], S.dir) +
    '<div class="fld">' + (S.dir === 'in' ? 'Masuk ke' : 'Keluar dari') + ' (sumber dana)' + seg('fw', [['bca', 'BCA'], ['dana', 'DANA']], wallet) + '<span style="font-size:12px;color:var(--mut)">Saldo ' + (wallet === 'dana' ? 'DANA' : 'BCA') + ' sekarang ' + rp(sal) + '</span></div>' +
    '<label class="fld">Nominal<input name="amount" inputmode="numeric" autocomplete="off" placeholder="Rp 0" required style="font-size:18px;font-weight:600"></label>' +
    '<label class="fld">Kategori<select name="category">' + cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
    '<label class="fld">Keterangan<input name="label" placeholder="mis. biaya operasional, tf viewers" autocomplete="off"></label>' +
    '<label class="fld">Catatan<input name="note" placeholder="mis. nama crew, lokasi, dipakai untuk apa" autocomplete="off"></label>' +
    '<label class="fld">Tanggal<input name="date" type="date" value="' + ds(M.today) + '"></label>' +
    '<div class="err" role="alert"></div><button type="submit" class="btn block">Simpan ke sheet</button></form>';
}

VIEWS.crew = function () {
  var w = M.P;
  var h = ttl('Crew', 'Gaji tetap &amp; biaya operasional', 'Bayar biaya operasional', 'payTendem') + perBar(1);
  h += '<section class="grid2"><div class="hero span2 rise" style="--i:1">' + WM() + '<div class="l">Dibayar ke crew · ' + w.label + '</div><div class="v" data-count="' + (w.gaji + w.tendem) + '" data-fmt="rpk">' + rpk(w.gaji + w.tendem) + '</div><div style="display:flex;gap:8px;margin-top:10px;position:relative"><span class="pillchip">Gaji ' + rpk(w.gaji) + '</span><span class="pillchip">Biaya operasional ' + rpk(w.tendem) + '</span></div></div></section>';
  var lastGaji = function (key) { var r = M.bca.filter(function (x) { return x.cat === 'Gaji tim' && x.label.toLowerCase().indexOf(key) >= 0; }).pop(); return r; };
  var inP = function (r) { if (!r.date) return false; var x = D(r.date); return x >= w.start && x < w.end; };
  var team = M.crew.map(function (c) { var key = c.name.toLowerCase(); var mine = M.bca.filter(function (x) { return x.cat === 'Gaji tim' && inP(x) && x.label.toLowerCase().indexOf(key) >= 0; }); var tot = mine.reduce(function (s, x) { return s + x.out; }, 0); var r = lastGaji(key); return { ini: initials(c.user), name: c.user, role: 'Bagi hasil · ' + w.name, val: rpk(tot), note: r && r.date ? 'terakhir ' + dShort(D(r.date)) : '[belum ada]' }; });
  var noName = M.bca.filter(function (x) { return x.cat === 'Gaji tim' && inP(x) && !/dika|raka/i.test(x.label); }).reduce(function (s, x) { return s + x.out; }, 0);
  if (noName) team.push({ ini: '?', name: 'Gajian tanpa nama', role: 'Tulis "gajian dika" / "gajian raka"', val: rpk(noName), note: w.name, alt: true });
  team.push({ ini: 'CR', name: 'Biaya operasional', role: 'Dibayar per pengeluaran', val: rpk(w.tendem), note: w.tendemN + 'x · ' + w.name, alt: true });
  h += '<section class="card rise" style="--i:2"><h2>Tim</h2>' + team.map(function (m, i) { return '<div class="row"><span class="av ' + (m.alt ? '' : 'inv') + '" style="width:40px;height:40px">' + esc(m.ini) + '</span><div style="flex:1;min-width:0"><div class="t" style="font-weight:600">' + esc(m.name) + '</div><div class="m">' + m.role + '</div></div><div style="text-align:right"><div class="num" style="font-size:14px;font-weight:600">' + m.val + '</div><div style="font-size:11.5px;color:var(--mut)">' + m.note + '</div></div></div>'; }).join('') + '</section>';
  var nd = S.per === 'all' ? 0 : Math.round((w.end - w.start) / 864e5), days = [];
  for (var i = 0; i < nd; i++) { var d = addDays(w.start, i), k = ds(d); days.push([nd > 7 ? String(d.getDate()) : HARI[d.getDay()], d, M.bca.filter(function (r) { return r.cat === 'Biaya operasional' && r.date === k; }).reduce(function (a, r) { return a + r.out; }, 0)]); }
  if (!days.length) { var ws0 = weekStart(M.today); for (var j = 0; j < 7; j++) { var d2 = addDays(ws0, j), k2 = ds(d2); days.push([HARI[d2.getDay()], d2, M.bca.filter(function (r) { return r.cat === 'Biaya operasional' && r.date === k2; }).reduce(function (a, r) { return a + r.out; }, 0)]); } }
  if (S.crewSel >= days.length) S.crewSel = -1;
  var sel = S.crewSel < 0 ? days.reduce(function (b, x, i) { return x[2] > days[b][2] ? i : b; }, 0) : S.crewSel;
  h += '<section class="card rise" style="--i:3"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h2>Biaya operasional per hari</h2><div class="sub">Ketuk batang untuk detail</div></div><div style="text-align:right"><div style="font-size:18px;font-weight:600">' + rp(days[sel][2]) + '</div><div style="font-size:11.5px;color:var(--mut)">' + HARI_P[days[sel][1].getDay()] + ', ' + dShort(days[sel][1]) + '</div></div></div>' +
    barChart(days.map(function (x) { return x[2]; }), days.map(function (x, i) { return days.length > 7 && i % 3 && i !== days.length - 1 ? '' : x[0]; }), sel, 'crewSel', days.length > 7 ? 2 : 10) + '</section>';
  var log = M.bca.concat(M.dana).filter(function (r) { return r.cat === 'Biaya operasional' && (S.per === 'all' || inP(r)); }).slice(-31).reverse();
  h += '<section class="card rise" style="--i:4"><h2>Log biaya operasional</h2><div class="sub">Tarif beda-beda; tulis nama crew &amp; lokasi di kolom Catatan</div>' + log.map(function (r) { var dt = r.date ? D(r.date) : null; return '<div class="row"><div style="width:46px;flex:none"><div style="font-size:14px;font-weight:600">' + (dt ? dt.getDate() : '–') + '</div><div style="font-size:11px;color:var(--mut)">' + (dt ? BULAN[dt.getMonth()] : '') + '</div></div><div style="flex:1;min-width:0"><div class="t">' + (r.note ? esc(r.note) : '[nama crew belum diisi]') + '</div><div class="m">' + (r.w === 'dana' ? 'DANA' : 'BCA') + '</div></div><span class="num" style="font-size:14px;font-weight:600">' + rp(r.out) + '</span></div>'; }).join('') + '</section>';
  return h;
};

VIEWS.merch = function () {
  var p = M.merch[0];
  var sold = M.mlog.reduce(function (a, r) { return a + r.qty; }, 0), soldV = M.mlog.reduce(function (a, r) { return a + r.val; }, 0);
  var cost = M.mcost.reduce(function (a, r) { return a + r.out; }, 0);
  var stock = p ? p.S + p.M + p.L + p.XL : 0;
  var h = ttl('Merch', 'Stok di satu tempat', 'Jual', 'sell');
  h += '<section class="grid2"><div class="hero span2 rise" style="--i:1">' + WM() + '<div class="l">Terjual tercatat</div><div class="v">' + sold + ' pcs · ' + rpk(soldV) + '</div><div class="s">Dari sheet LUMI_MERCH_LOG</div></div>' +
    kpi('Modal produksi', cost, 'Bahan, jahit, benang, restock', 2) + '<div class="kpi rise" style="--i:2"><div class="l">Sisa stok</div><div class="v">' + stock + ' pcs</div><div class="s">' + (p ? esc(p.name) : '[belum ada produk]') + '</div></div></section>';
  if (p) {
    h += '<section class="card rise" style="--i:3"><div style="display:flex;gap:14px;align-items:center"><div style="width:84px;height:84px;border-radius:18px;background:#0B0B0B;display:flex;align-items:center;justify-content:center;flex:none;overflow:hidden"><img src="' + LUMI_LOGO.dark + '" alt="" style="width:78px"></div><div style="flex:1"><div style="font-size:16px;font-weight:600">' + esc(p.name) + '</div><div style="font-size:13px;color:var(--mut);margin-top:2px">' + rp(p.price) + ' / pcs</div><div style="font-size:12px;color:var(--mut);margin-top:6px">Pilih ukuran, lalu + / −</div></div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:14px">' + ['S', 'M', 'L', 'XL'].map(function (z) { var on = z === S.mSize, q = p[z]; return '<button type="button" data-act="set" data-k="mSize" data-v="' + z + '" style="border:1px solid ' + (on ? 'var(--inv)' : 'var(--line)') + ';background:' + (on ? 'var(--inv)' : 'var(--surf2)') + ';color:' + (on ? 'var(--invText)' : q === 0 ? 'var(--red)' : 'var(--text)') + ';border-radius:16px;padding:10px 0;display:flex;flex-direction:column;align-items:center;gap:2px"><span style="font-size:13px;font-weight:600">' + z + '</span><span class="num" style="font-size:20px;font-weight:600">' + q + '</span><span style="font-size:10.5px;opacity:.7">' + (q === 0 ? 'habis' : q <= 2 ? 'menipis' : 'ada') + '</span></button>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn ghost" data-act="stock" data-d="-1" aria-label="Kurangi stok" style="flex:1;height:46px;font-size:20px">−</button><button type="button" class="btn" data-act="sell" style="flex:2;height:46px">Catat terjual (' + S.mSize + ')</button><button type="button" class="btn ghost" data-act="stock" data-d="1" aria-label="Tambah stok" style="flex:1;height:46px;font-size:20px">+</button></div></section>';
  }
  h += '<section class="card rise" style="--i:4"><h2>Penjualan terakhir</h2>' + (M.mlog.length ? M.mlog.slice(-8).reverse().map(function (r) { return '<div class="row"><span class="av">' + esc(initials(r.buyer || '?')) + '</span><div style="flex:1"><div class="t">' + esc(r.buyer || 'Pembeli') + '</div><div class="m">' + (r.date ? dShort(D(r.date)) : '') + (r.size ? ' · ' + esc(r.size) : '') + (r.note ? ' · ' + esc(r.note) : '') + '</div></div><span class="num pos" style="font-size:14px;font-weight:600">+' + rp(r.val) + '</span></div>'; }).join('') : '<div class="empty">Belum ada penjualan.</div>') + '</section>';
  h += '<section class="card rise" style="--i:5"><h2>Modal produksi</h2>' + (M.mcost.length ? M.mcost.map(function (r) { return '<div class="row" style="justify-content:space-between"><span style="font-size:14px">' + esc(r.label) + ' <span style="color:var(--mut);font-size:12px">· ' + (r.date ? dShort(D(r.date)) : '') + '</span></span><span class="num" style="font-weight:600">' + rp(r.out) + '</span></div>'; }).join('') : '<div class="empty">Belum ada.</div>') +
    '<div style="display:flex;justify-content:space-between;padding-top:12px;font-size:14px;font-weight:600"><span>Selisih jual − modal</span><span class="num ' + (soldV - cost < 0 ? 'neg' : 'pos') + '">' + (soldV - cost < 0 ? '−' : '+') + rp(Math.abs(soldV - cost)) + '</span></div></section>';
  return h;
};

VIEWS.lokasi = function () {
  var L = M.lokasi;
  var h = ttl('Lokasi', 'Database tempat syuting', 'Tambah', 'addLok');
  h += '<label class="rise" style="--i:1;margin-top:16px;display:flex;align-items:center;gap:10px;height:48px;border-radius:999px;background:var(--surf2);border:1px solid var(--line);padding:0 16px;color:var(--mut)">' + ic('search', 16) + '<span class="sr">Cari lokasi</span><input id="lokQ" value="' + esc(S.lokQ) + '" placeholder="Cari lokasi, kota, juru kunci..." style="flex:1;border:none;background:transparent;color:var(--text);font-size:15px;outline:none"></label>';
  h += '<div class="rise" style="--i:1">' + chips('lokF', [['all', 'Semua'], ['done', 'Sudah'], ['plan', 'Rencana'], ['fav', 'Favorit']], S.lokF) + '</div>';
  h += '<section class="rise" style="--i:2;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">' + [['Sudah', L.filter(function (l) { return l.st === 'done'; }).length], ['Rencana', L.filter(function (l) { return l.st !== 'done'; }).length], ['Favorit', L.filter(function (l) { return l.fav; }).length]].map(function (x) { return '<div class="kpi" style="padding:12px 14px"><div class="l" style="font-size:12px">' + x[0] + '</div><div style="font-size:22px;font-weight:600;margin-top:4px">' + x[1] + '</div></div>'; }).join('') + '</section>';
  h += '<div id="lokList" class="lok-grid">' + lokList() + '</div>';
  return h;
};
function lokList() {
  var q = S.lokQ.toLowerCase();
  var shown = M.lokasi.filter(function (l) { return (S.lokF === 'all' || (S.lokF === 'fav' ? l.fav : S.lokF === 'done' ? l.st === 'done' : l.st !== 'done')) && (!q || (l.name + ' ' + l.area + ' ' + l.note).toLowerCase().indexOf(q) >= 0); });
  if (!M.lokasi.length) return '<section class="card"><div class="empty">Belum ada lokasi. Tambah dari tombol di atas, atau isi sheet LUMI_LOKASI.</div></section>';
  if (!shown.length) return '<section class="card"><div class="empty">Tidak ada yang cocok.</div></section>';
  return shown.map(function (l, i) {
    return '<article class="card rise" style="--i:' + (3 + i) + '"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="min-width:0"><div style="font-size:16px;font-weight:600">' + esc(l.name) + '</div><div class="sub">' + esc(l.area) + '</div></div><span style="flex:none;font-size:11.5px;font-weight:600;border-radius:999px;padding:4px 10px;background:' + (l.st === 'done' ? 'var(--inv)' : 'var(--chip)') + ';color:' + (l.st === 'done' ? 'var(--invText)' : 'var(--text)') + '">' + (l.st === 'done' ? 'Sudah' : 'Rencana') + '</span></div>' +
      '<div style="display:flex;align-items:center;gap:6px;margin-top:10px"><span style="font-size:12px;color:var(--mut)">Level seram</span>' + [1, 2, 3, 4, 5].map(function (k) { return '<span style="width:16px;height:6px;border-radius:3px;background:' + (k <= l.lvl ? 'var(--blood)' : 'var(--track)') + '"></span>'; }).join('') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">' + [['Biaya', l.cost ? rpk(l.cost) : '—'], ['Masuk live', l.inc ? rpk(l.inc) : '—'], ['Views', l.views || '—']].map(function (x) { return '<div style="background:var(--surf2);border:1px solid var(--line);border-radius:14px;padding:10px"><div style="font-size:11px;color:var(--mut)">' + x[0] + '</div><div style="font-size:14px;font-weight:600;margin-top:2px">' + esc(x[1]) + '</div></div>'; }).join('') + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:12.5px;color:var(--mut)"><span>' + (l.last ? 'Terakhir ' + esc(typeof l.last === 'string' && /^\d{4}-/.test(l.last) ? dShort(D(l.last)) : l.last) : esc(l.note || '')) + '</span><button type="button" data-act="fav" data-row="' + l.row + '" style="border:1px solid var(--line);background:' + (l.fav ? 'var(--inv)' : 'var(--surf2)') + ';color:' + (l.fav ? 'var(--invText)' : 'var(--text)') + ';border-radius:999px;padding:6px 12px;font-size:12.5px">' + (l.fav ? 'Favorit' : '+ Favorit') + '</button></div></article>';
  }).join('');
}

/* ================= sheets (form) ================= */
function profileSheet() {
  var p = S.profile || {};
  openSheet('<div style="display:flex;align-items:center;gap:12px"><span class="av inv" style="width:52px;height:52px;font-size:16px">' + esc(initials(p.username)) + '</span><div><div style="font-size:19px;font-weight:600">' + esc(p.username) + '</div><div class="sub" style="margin:0">' + esc(p.name || '') + ' · ' + esc(p.role || '') + '</div></div></div>' +
    '<form class="form" data-form="profile" novalidate style="margin-top:18px">' +
    '<label class="fld">Username<input name="username" value="' + esc(p.username) + '" autocomplete="username" maxlength="24"></label>' +
    '<label class="fld">Password saat ini<span class="pw"><input name="currentPassword" type="password" autocomplete="current-password" placeholder="Wajib untuk menyimpan"><button type="button" data-act="eye" aria-label="Tampilkan password">' + ic('eye', 17) + '</button></span></label>' +
    '<label class="fld">Password baru<span class="pw"><input name="newPassword" type="password" autocomplete="new-password" placeholder="Kosongkan jika tidak diganti"><button type="button" data-act="eye" aria-label="Tampilkan password">' + ic('eye', 17) + '</button></span></label>' +
    '<div class="err" role="alert"></div><button type="submit" class="btn block">Simpan</button></form>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><span style="font-size:13.5px;font-weight:500">Bahasa / Language</span>' + langSwitch() + '</div>' + '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn ghost" data-act="sound" style="flex:1;height:46px">' + ic(Sound.on ? 'volume' : 'mute', 16) + 'Suara ' + (Sound.on ? 'nyala' : 'mati') + '</button><button type="button" class="btn ghost" data-act="logout" style="flex:1;height:46px;color:var(--red)">' + ic('logout', 16) + 'Keluar akun</button></div>' +
    '<p style="font-size:11.5px;color:var(--mut);margin:14px 2px 0;line-height:1.5">Password disimpan dalam bentuk acak (hash) di sheet LUMI_USERS, jadi tidak bisa ditampilkan ulang. Ganti di sini kapan saja.</p>');
}
function planSheet(p) {
  p = p || {};
  openSheet('<h2>' + (p.row ? 'Ubah jadwal' : 'Jadwal baru') + '</h2><form class="form" data-form="plan" data-row="' + (p.row || '') + '" novalidate>' +
    '<label class="fld">Judul<input name="title" value="' + esc(p.title || '') + '" placeholder="mis. Live TikTok" required></label>' +
    '<div class="grid2" style="margin:0"><label class="fld">Tanggal<input name="date" type="date" value="' + esc(p.date || S.plDay || ds(M.today)) + '"></label><label class="fld">Kategori<select name="cat">' + [['live', 'Live'], ['shoot', 'Shooting'], ['edit', 'Edit'], ['upload', 'Upload'], ['ops', 'Operasional']].map(function (c) { return '<option value="' + c[0] + '"' + (p.cat === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="fld">Mulai<input name="start" type="time" value="' + esc(p.start || '21:00') + '"></label><label class="fld">Selesai<input name="end" type="time" value="' + esc(p.end || '23:00') + '"></label></div>' +
    '<label class="fld">Orang<input name="who" value="' + esc(p.who || (S.profile || {}).username || '') + '" placeholder="pisahkan dengan koma"></label>' +
    '<label class="fld">Lokasi<input name="lokasi" value="' + esc(p.lokasi || '') + '" list="lokOpts"><datalist id="lokOpts">' + M.lokasi.map(function (l) { return '<option value="' + esc(l.name) + '">'; }).join('') + '</datalist></label>' +
    '<label class="fld">Status<select name="status">' + [['booked', 'Jadwal'], ['pencil', 'Rencana'], ['done', 'Selesai']].map(function (c) { return '<option value="' + c[0] + '"' + (p.status === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label>' +
    '<div class="err" role="alert"></div><button type="submit" class="btn block">Simpan</button></form>');
}
function lokSheet() {
  openSheet('<h2>Lokasi baru</h2><form class="form" data-form="lok" novalidate>' +
    '<label class="fld">Nama lokasi<input name="name" required></label><label class="fld">Area / kontak<input name="area" placeholder="kota, juru kunci, izin"></label>' +
    '<div class="grid2" style="margin:0"><label class="fld">Status<select name="status"><option value="plan">Rencana</option><option value="done">Sudah</option></select></label><label class="fld">Level seram<select name="level">' + [1, 2, 3, 4, 5].map(function (k) { return '<option' + (k === 3 ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label></div>' +
    '<label class="fld">Perkiraan biaya<input name="cost" inputmode="numeric" placeholder="Rp 0"></label><label class="fld">Catatan<input name="note"></label>' +
    '<div class="err" role="alert"></div><button type="submit" class="btn block">Simpan</button></form>');
}
function sellSheet() {
  var p = M.merch[0]; if (!p) return;
  openSheet('<h2>Catat terjual</h2><div class="sub">' + esc(p.name) + ' · ukuran ' + S.mSize + ' · ' + rp(p.price) + '</div><form class="form" data-form="sell" novalidate><label class="fld">Nama pembeli<input name="buyer" autocomplete="off"></label><label class="fld">Catatan<input name="note" placeholder="mis. transfer BCA"></label><div class="err" role="alert"></div><button type="submit" class="btn block">Simpan</button></form>');
}

/* ================= actions ================= */
function setBusy(form, on) { var b = $('button[type=submit]', form); if (!b) return; b.disabled = on; b.dataset.t = b.dataset.t || b.innerHTML; b.innerHTML = on ? '<span class="spinner" style="width:18px;height:18px;border-color:rgba(127,127,127,.4);border-top-color:currentColor"></span>' : b.dataset.t; }
function formErr(form, msg) { $('.err', form).textContent = msg; form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); Sound.error(); }
function num(v) { return Number(String(v || '').replace(/[^\d]/g, '')) || 0; }
function applyData(d) { S.data = d; if (d.profile) { S.profile = d.profile; store.set('profile', d.profile); } model(); }

function onSubmit(e) {
  var form = e.target; if (!form.dataset.form) return; e.preventDefault();
  var fd = {}; $$('input,select', form).forEach(function (i) { if (i.name) fd[i.name] = i.value; });
  var kind = form.dataset.form;
  if (kind === 'catat') {
    var amt = num(fd.amount); if (!amt) return formErr(form, 'Isi nominal dulu.');
    setBusy(form, true);
    call('addTransaction', S.token, { wallet: form.dataset.wallet, dir: S.dir, amount: amt, category: fd.category, label: fd.label || fd.category, note: fd.note, date: fd.date })
      .then(function (d) { applyData(d); Sound.success(); closeSheet(true); rerender(); toast('Tersimpan ke ' + (form.dataset.wallet === 'dana' ? 'DANA' : 'BCA') + ': ' + (S.dir === 'in' ? '+' : '−') + rp(amt) + ' · ' + (fd.label || fd.category)); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'profile') {
    if (!fd.currentPassword) return formErr(form, 'Isi password saat ini untuk menyimpan.');
    setBusy(form, true);
    call('updateProfile', S.token, fd).then(function (p) { S.profile = p; store.set('profile', p); Sound.success(); closeSheet(); rerender(); toast('Profil tersimpan'); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'plan') {
    if (!fd.title) return formErr(form, 'Isi judul jadwal.');
    fd.row = form.dataset.row; setBusy(form, true);
    call('savePlanner', S.token, fd).then(function (d) { applyData(d); S.plDay = fd.date; Sound.success(); closeSheet(); rerender(); toast('Jadwal tersimpan'); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'lok') {
    if (!fd.name) return formErr(form, 'Isi nama lokasi.');
    fd.cost = num(fd.cost); setBusy(form, true);
    call('saveLokasi', S.token, fd).then(function (d) { applyData(d); Sound.success(); closeSheet(); rerender(); toast('Lokasi tersimpan'); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'sell') {
    setBusy(form, true);
    call('sellMerch', S.token, { row: M.merch[0].row, size: S.mSize, buyer: fd.buyer, note: fd.note }).then(function (d) { applyData(d); Sound.success(); closeSheet(); rerender(); toast('Terjual 1 · ukuran ' + S.mSize); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'done') {
    var dp = M.planner.filter(function (p) { return p.row === +form.dataset.row; })[0];
    setBusy(form, true);
    call('plannerExtra', S.token, dp.row, { status: 'done', gift: num(fd.gift), biaya: num(fd.biaya), viewers: fd.viewers, pnote: fd.pnote })
      .then(function (d) { applyData(d); Sound.success(); closeSheet(); rerender(); toast('Tersimpan: ' + dp.title + ' selesai'); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'sm') {
    if (fd.followers === '') return formErr(form, 'Isi jumlah followers.');
    setBusy(form, true);
    call('saveSosmedManual', S.token, { platform: S.smP, followers: num(fd.followers), views: num(fd.views), count: num(fd.count), date: fd.date, note: fd.note })
      .then(function (d) { applyData(d); Sound.success(); closeSheet(); rerender(); toast('Angka ' + PLAT[S.smP][0] + ' tersimpan'); })
      .catch(function (er) { setBusy(form, false); formErr(form, er.message); });
  } else if (kind === 'login') {
    doLogin(form, fd);
  }
}

var stockT = null;
function onClick(e) {
  var el = e.target.closest('[data-act]'); if (!el) return;
  var a = el.dataset.act;
  if (el.tagName === 'A') e.preventDefault();
  switch (a) {
    case 'go': go(el.dataset.p); break;
    case 'theme': setTheme(!S.dark, e); break;
    case 'refresh': Sound.tap(); refresh(true); break;
    case 'profile': profileSheet(); break;
    case 'closeSheet': closeSheet(); break;
    case 'eye': var inp = el.parentNode.querySelector('input'); inp.type = inp.type === 'password' ? 'text' : 'password'; el.innerHTML = ic(inp.type === 'password' ? 'eye' : 'eyeoff', 17); Sound.tap(); break;
    case 'sound': Sound.on = !Sound.on; Sound.toggle(); el.innerHTML = ic(Sound.on ? 'volume' : 'mute', 16) + tr('Suara ' + (Sound.on ? 'nyala' : 'mati')); break;
    case 'logout': closeSheet(true); call('logout', S.token).catch(function () {}); logoutLocal(); break;
    case 'set':
      var k = el.dataset.k, v = el.dataset.v;
      if ((k === 'lapR' && v !== 'bln') || k === 'lapSel' || k === 'crewSel') v = +v;
      if (k === 'lapR') S.lapSel = -1;
      S[k] = v; Sound.tap();
      var anim = k === 'lapM' || k === 'lapR' || k === 'kasW';
      if (k === 'dir' || k === 'fw') { var f = el.closest('form'); var box = f && f.parentNode; if (box) { var w = k === 'fw' ? v : f.dataset.wallet; var tmp = document.createElement('div'); tmp.innerHTML = catatForm(w); var nf = tmp.firstChild; ['amount', 'label', 'note', 'date'].forEach(function (n) { var o = f.querySelector('[name=' + n + ']'), x = nf.querySelector('[name=' + n + ']'); if (o && x) x.value = o.value; }); box.replaceChild(nf, f); requestAnimationFrame(function () { $$('.seg', nf).forEach(segThumb); }); } break; }
      var y = window.scrollY; rerender(); window.scrollTo(0, y);
      if (anim) { var pg = $('.page'); pg.classList.add('anim'); countUp(pg); setTimeout(function () { pg.classList.remove('anim'); }, 1300); }
      break;
    case 'catat': S.dir = 'out'; openSheet('<h2>Catat transaksi</h2>' + catatForm(S.kasW === 'dana' ? 'dana' : 'bca'), function (sh) { $$('.seg', sh).forEach(segThumb); }); break;
    case 'addPlan': planSheet(S.page === 'planner' && S.calSel ? { date: S.calSel } : null); break;
    case 'calNav': var cm = D(S.calM + '-01'); cm.setMonth(cm.getMonth() + (+el.dataset.d)); S.calM = ds(cm).slice(0, 7); S.calSel = S.calM === ds(M.today).slice(0, 7) ? ds(M.today) : S.calM + '-01'; Sound.nav(); rerender(); var g = $('#calGrid'); if (g) { g.classList.add(+el.dataset.d > 0 ? 'slide-l' : 'slide-r'); } break;
    case 'perOpen': perSheet(); break;
    case 'per': S.per = el.dataset.v; store.set('per', S.per); S.crewSel = -1; M.P = periodAgg(S.per); closeSheet(true); Sound.tap(); var yy = window.scrollY; rerender(); window.scrollTo(0, yy); var pg2 = $('.page'); pg2.classList.add('anim'); countUp(pg2); setTimeout(function () { pg2.classList.remove('anim'); }, 1300); break;
    case 'lang': if (el.dataset.v !== LANG) setLang(el.dataset.v); break;
    case 'goSm': S.lapTab = 'sosmed'; go('laporan'); break;
    case 'smManual': smManualSheet(); break;
    case 'ytVid': ytVidSheet(el.dataset.id); break;
    case 'igPost': igPostSheet(el.dataset.id); break;
    case 'ytTgt': S.ytTgt = Math.max(1, Math.min(14, S.ytTgt + (+el.dataset.d))); store.set('ytTgt', S.ytTgt); Sound.tap(); var y3 = window.scrollY; rerender(); window.scrollTo(0, y3); break;
    case 'smRefresh':
      el.disabled = true; el.innerHTML = '<span class="spinner" style="width:16px;height:16px"></span>Mengambil...';
      call('refreshSosmed', S.token).then(function (d) { applyData(d); rerender(); if (d.sosmedMsg) { Sound.error(); toast(d.sosmedMsg); } else { Sound.success(); toast('Data sosmed terbaru dimuat'); } })
        .catch(function (er) { Sound.error(); toast(er.message); rerender(); });
      break;
    case 'calToday': S.calM = ds(M.today).slice(0, 7); S.calSel = ds(M.today); Sound.nav(); rerender(); break;
    case 'calPick': S.calSel = el.dataset.k; Sound.tap(); $$('.cal-cell').forEach(function (c) { c.classList.toggle('sel', c.dataset.k === S.calSel); }); var cd = $('#calDay'); cd.innerHTML = calDay(); cd.firstChild.classList.add('pop'); break;
    case 'planDetail': planDetail(M.planner.filter(function (p) { return p.row === +el.dataset.row; })[0]); break;
    case 'movePlanSheet': var mp = M.planner.filter(function (p) { return p.row === +el.dataset.row; })[0]; planSheet(mp); var hd = $('.sheet h2'); if (hd) hd.textContent = 'Geser jadwal'; var tf = $('.sheet [name=date]'); if (tf) setTimeout(function () { tf.focus(); }, 380); break;
    case 'donePlan': doneSheet(M.planner.filter(function (p) { return p.row === +el.dataset.row; })[0]); break;
    case 'chk':
      var cp = M.planner.filter(function (p) { return p.row === +el.dataset.row; })[0]; if (!cp) break;
      var t2 = el.dataset.t, ix = cp.checklist.indexOf(t2); if (ix >= 0) cp.checklist.splice(ix, 1); else cp.checklist.push(t2);
      var onn = cp.checklist.indexOf(t2) >= 0; el.classList.toggle('on', onn); el.querySelector('i').innerHTML = onn ? ic('check', 12, 2.4) : ''; Sound.toggle();
      call('plannerExtra', S.token, cp.row, { checklist: cp.checklist.join('|') }).then(function (d) { applyData(d); }).catch(function (er) { toast(er.message); });
      break;
    case 'editPlan': planSheet(M.planner.filter(function (p) { return p.row === +el.dataset.row; })[0]); break;
    case 'delay': movePlan(+el.dataset.row, 15); break;
    case 'addLok': lokSheet(); break;
    case 'payTendem': S.dir = 'out'; openSheet('<h2>Bayar biaya operasional</h2>' + catatForm('bca'), function (sh) { $$('.seg', sh).forEach(segThumb); var lb = $('[name=label]', sh); lb.value = 'biaya operasional'; $('[name=note]', sh).placeholder = '[nama crew] · [lokasi]'; }); break;
    case 'fav': var row = +el.dataset.row, l = M.lokasi.filter(function (x) { return x.row === row; })[0]; if (!l) break; l.fav = !l.fav; var raw = S.data.lokasi.filter(function (r) { return r[r.length - 1] === row; })[0]; if (raw) raw[8] = l.fav; Sound.toggle(); $('#lokList').innerHTML = lokList(); call('toggleFavorite', S.token, row).catch(function (er) { toast(er.message); }); break;
    case 'stock':
      var p = M.merch[0]; if (!p) break; var d = +el.dataset.d; p[S.mSize] = Math.max(0, p[S.mSize] + d);
      var rawm = S.data.merch[0]; rawm[{ S: 2, M: 3, L: 4, XL: 5 }[S.mSize]] = p[S.mSize];
      Sound.tap(); rerender();
      clearTimeout(stockT); var size = S.mSize, q = p[size]; stockT = setTimeout(function () { call('setStock', S.token, p.row, size, q).then(function () { toast('Stok ' + size + ' = ' + q); }).catch(function (er) { toast(er.message); }); }, 700);
      break;
    case 'sell': if (M.merch[0] && M.merch[0][S.mSize] > 0) sellSheet(); else { Sound.error(); toast('Stok ukuran ' + S.mSize + ' habis'); } break;
    case 'export': exportCsv(); break;
    case 'undo': var t = $('#toast'); if (t._undo) { var u = t._undo; t._undo = null; t.classList.remove('show'); Sound.tap(); u(); } break;
  }
}
function exportCsv() {
  var rows = [['Minggu mulai', 'Pemasukan', 'Pengeluaran', 'Biaya operasional', 'Gaji tim', 'Tarik tunai']].concat(M.weeks.map(function (w) { return [ds(w.start), w.inn, w.out, w.tendem, w.gaji, w.tarik]; }));
  var csv = rows.map(function (r) { return r.join(','); }).join('\n');
  var a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv); a.download = 'lumi-laporan-mingguan.csv';
  document.body.appendChild(a); a.click(); a.remove(); Sound.success(); toast('CSV diunduh');
}
function refresh(withToast) {
  var b = $('[data-act=refresh]'); if (b) b.style.animation = 'spin .8s linear infinite';
  return call('getData', S.token).then(function (d) {
    var first = !S.data; applyData(d); store.set('cache', d);
    renderShell(first); if (withToast) { Sound.success(); toast('Data terbaru dimuat'); }
  }).catch(function (er) { if (S.token) toast(er.message); }).then(function () { var b2 = $('[data-act=refresh]'); if (b2) b2.style.animation = ''; });
}

/* ================= login ================= */
function loginView() {
  var drips = [[8, 60], [17, 95], [26, 40], [41, 120], [55, 70], [63, 30], [72, 105], [86, 55], [93, 85]];
  return '<div class="login"><div class="drips" aria-hidden="true">' + drips.map(function (d, i) { return '<span style="left:' + d[0] + '%;height:' + d[1] + 'px;animation-delay:' + (i * 0.12).toFixed(2) + 's;width:' + (6 + (i % 3) * 3) + 'px"></span>'; }).join('') + '</div>' +
    langSwitch('position:absolute;top:16px;right:16px;z-index:3') + '<img class="logo" src="' + LUMI_LOGO.big + '" alt="Lumi Kreasi">' +
    '<h1>Selamat malam</h1><p class="k">Masuk ke markas Lumi Kreasi</p>' +
    '<form class="lform" data-form="login" novalidate>' +
    '<label>Username<input name="username" autocomplete="username" autocapitalize="off" spellcheck="false" value="' + esc(store.get('lastUser', '')) + '" placeholder="dika.lumi"></label>' +
    '<label>Password<span class="pw"><input name="password" type="password" autocomplete="current-password" placeholder="••••••••"><button type="button" data-act="eye" aria-label="Tampilkan password">' + ic('eye', 17) + '</button></span></label>' +
    '<div class="lerr" role="alert"></div><button type="submit" class="lbtn">MASUK</button></form>' +
    '<div class="lfoot">Lumi Kreasi · dashboard internal</div></div>';
}
function bindLogin() { var u = $('.lform [name=username]'); if (u && !u.value) setTimeout(function () { u.focus(); }, 400); }
function doLogin(form, fd) {
  var err = $('.lerr', form);
  if (!fd.username) fd.username = 'dika.lumi';
  if (!fd.username) { err.textContent = 'Isi username dan password.'; form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); Sound.error(); return; }
  setBusy(form, true); err.textContent = '';
  call('login', fd.username.trim(), fd.password).then(function (r) {
    S.token = r.token; S.profile = r.profile; store.set('token', r.token); store.set('profile', r.profile); store.set('lastUser', r.profile.username);
    Sound.login();
    var lg = $('.login'); lg.style.transition = 'opacity .5s, transform .5s'; lg.style.opacity = '0'; lg.style.transform = 'scale(1.04)';
    setTimeout(function () { S.data = null; S.page = 'home'; renderShell(false); refresh(false); }, 450);
  }).catch(function (e2) { setBusy(form, false); err.textContent = e2.message; form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); Sound.error(); });
}
function logoutLocal(msg) {
  S.token = null; S.data = null; store.del('token'); store.del('cache');
  renderShell(false); if (msg) { var e = $('.lerr'); if (e) e.textContent = msg; }
}

/* ================= boot ================= */
document.addEventListener('click', onClick);
document.addEventListener('submit', onSubmit);
document.addEventListener('pointerdown', function () { Sound.unlock(); }, { passive: true });
document.addEventListener('input', function (e) {
  if (e.target.id === 'lokQ') { S.lokQ = e.target.value; $('#lokList').innerHTML = lokList(); }
  if (e.target.name === 'amount' || e.target.name === 'cost' || e.target.dataset.money) { var v = num(e.target.value); e.target.value = v ? 'Rp ' + v.toLocaleString('id-ID') : ''; }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
window.addEventListener('resize', function () { $$('.seg').forEach(segThumb); });

if (S.token) { var c = store.get('cache', null); if (c) { applyData(c); } }
renderShell(true);
trNode(document.body);
if (S.token) refresh(false);
window.__LUMI = { S: S, M: function () { return M; }, render: renderShell };
})();
