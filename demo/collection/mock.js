/* Kuro Loop · Kuro Collection (demo)
   Server palsu di browser: menggantikan google.script.run dengan data DUMMY.
   Semua nama team, agent, manager, angka, dan target di sini karangan, bukan data kantor. */
(function () {
  var seed = 7041;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function ri(a, b) { return Math.floor(a + rnd() * (b - a + 1)); }
  function pad(n) { return ('0' + n).slice(-2); }
  function ds(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function addD(s, n) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return ds(d); }
  function nowJkt() { return new Date(Date.now() + 7 * 3600000); }
  function today() { return ds(nowJkt()); }
  function nowH() { return nowJkt().getUTCHours(); }
  function dow(s) { return new Date(s + 'T00:00:00Z').getUTCDay(); }
  function prevMon(m) { var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1; if (mo < 1) { mo = 12; y--; } return y + '-' + pad(mo); }
  function clone(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }

  /* bucket, repay rate dasar, manager, vendor?, punya AI? */
  var SPEC = [
    ['Reminder 2', 0.36, 'Alfa', 0, 1], ['Reminder 1', 0.38, 'Alfa', 0, 1], ['Reminder 0', 0.35, 'Bravo', 0, 1],
    ['Collection 1', 0.16, 'Bravo', 0, 0], ['Collection 2', 0.09, 'Charlie', 0, 0], ['Collection 3', 0.06, 'Charlie', 0, 0],
    ['Collection 4', 0.045, 'Delta', 0, 0], ['Collection 5', 0.03, 'Vendor', 1, 0], ['Collection 6', 0.02, 'Vendor', 1, 0], ['Collection 7', 0.012, 'Vendor', 1, 0]
  ];
  var TEAMS = ['Elang', 'Rajawali', 'Merpati', 'Kenari', 'Camar', 'Nuri', 'Bangau', 'Kutilang', 'Jalak', 'Merak', 'Belibis', 'Pelikan', 'Gelatik', 'Cendrawasih', 'Kakatua', 'Maleo', 'Angsa', 'Pipit', 'Beo', 'Tekukur'];
  var FIRST = ['Arka', 'Bella', 'Cakra', 'Dinda', 'Ezra', 'Fara', 'Gilang', 'Hana', 'Ilham', 'Jihan', 'Kevin', 'Laras', 'Miko', 'Nayla', 'Oki', 'Putri', 'Raka', 'Sinta', 'Tegar', 'Umi'];
  var LAST = ['Pratama', 'Lestari', 'Wijaya', 'Saputra', 'Anggraini', 'Nugroho', 'Permata', 'Hidayat'];
  var AG = [], ni = 0;
  SPEC.forEach(function (sp, bi) {
    [0, 1].forEach(function (gi) {
      var team = sp[0] + ' Tim ' + TEAMS[bi * 2 + gi];
      for (var k = 0; k < 4; k++) {
        var nm = (FIRST[ni % FIRST.length] + ' ' + LAST[(ni * 3 + bi) % LAST.length]).toUpperCase(); ni++;
        AG.push({ b: sp[0], base: sp[1] * (gi ? 0.94 : 1.05) * (0.85 + rnd() * 0.3), g: team, mg: sp[2], v: sp[3], n: nm });
      }
    });
    if (sp[4]) AG.push({ b: sp[0], ai: 1, base: sp[1] * 0.9, g: sp[0] + ' AI Voice', mg: sp[2], v: 0, n: 'AI VOICEBOT ' + sp[0].toUpperCase() });
  });

  function row(a, date, f, hour) {
    var as = Math.round((a.ai ? 60 : 25 + rnd() * 40) * 1e6 * f / 1e3) * 1e3;
    var rate = Math.max(0, a.base * (0.8 + rnd() * 0.4));
    var nt = Math.max(1, Math.round((a.ai ? 30 : 8 + rnd() * 8) * f)), tc = Math.round((a.ai ? 400 : 90 + rnd() * 60) * f);
    var ptp = Math.round(nt * (0.15 + rnd() * 0.15));
    return {
      date: date, agent: a.n, group: a.g, bucket: a.b, rtb: a.ai ? a.b + ' AI' : a.b, manager: a.mg, vendor: !!a.v,
      newTicket: nt, completedTicket: Math.round(nt * (0.3 + rnd() * 0.3)), assign: as, repay: Math.round(as * rate),
      handleTimes: Math.round((240 + rnd() * 90) * f), totalCall: tc, connectedCall: Math.round(tc * (0.5 + rnd() * 0.2)),
      hour: hour, ptp: ptp, ptpRepay: Math.round(ptp * (0.5 + rnd() * 0.3))
    };
  }

  var T0 = today(), CUR = T0.slice(0, 7), MONTHS = [CUR, prevMon(CUR), prevMon(prevMon(CUR))];
  var BYM = {}, LIVE = [];
  MONTHS.forEach(function (m) { BYM[m] = []; });
  for (var d = MONTHS[2] + '-01'; d < T0; d = addD(d, 1)) {
    if (dow(d) === 0) continue;
    var sat = dow(d) === 6, trend = 1 + (d.slice(5, 7) === CUR.slice(5, 7) ? 0.04 : 0);
    AG.forEach(function (a) { var r = row(a, d, sat ? 0.6 : 1); r.repay = Math.round(r.repay * trend); BYM[d.slice(0, 7)].push(r); });
  }
  var hrNow = Math.min(Math.max(nowH(), 10), 21), frac = Math.min(1, (hrNow - 8) / 13);
  AG.forEach(function (a) { LIVE.push(row(a, T0, frac, T0 + ' ' + pad(hrNow) + ':00')); });

  var TG = { 'Reminder 2': 37, 'Reminder 1': 38, 'Reminder 0': 36, 'Collection 1': 15, 'Collection 2': 8.5, 'Collection 3': 5.5, 'Collection 4': 4.5, 'Collection 5': 3, 'Collection 6': 2 };
  var TARGETS = [];
  MONTHS.forEach(function (m) {
    Object.keys(TG).forEach(function (b) { TARGETS.push({ month: m, bucket: b, type: 'persen', value: TG[b] }); });
    TARGETS.push({ month: m, bucket: 'Collection 7', type: 'nominal', value: 180000000 });
  });

  function pack(rows, extra) {
    var dict = [], idx = {};
    function k(v) { v = v == null ? '' : String(v); if (!(v in idx)) { idx[v] = dict.length; dict.push(v); } return idx[v]; }
    var arr = rows.map(function (r) {
      return [k(r.date), k(r.agent), k(r.group), k(r.bucket), k(r.rtb), k(r.manager), r.vendor ? 1 : 0, r.newTicket, r.completedTicket, r.assign, r.repay,
        r.handleTimes, r.totalCall, r.connectedCall, k(r.hour || ''), r.ptp, r.ptpRepay];
    });
    var o = { fmt: 'c1', dict: dict, monthly: arr, daily: [] };
    if (extra) for (var x in extra) o[x] = extra[x];
    return o;
  }
  function stamp() { var n = nowJkt(); return ds(n) + ' ' + pad(n.getUTCHours()) + ':' + pad(n.getUTCMinutes()); }
  function live() { var p = pack([], { targets: clone(TARGETS), at: stamp() }); var q = pack(LIVE); p.dict = q.dict; p.daily = q.monthly; return p; }

  /* snapshot per jam */
  function pjRows(d, upto) {
    var out = [];
    var teams = AG.filter(function (a, i) { return i % 4 === 0 && !a.ai; }).slice(0, 8);
    for (var h = 9; h <= upto; h++) teams.forEach(function (a, i) {
      var f = (h - 8) / 13, as = 3e9 * (1 + i * 0.1), q = a.base * (0.9 + rnd() * 0.2);
      out.push([d, h, a.b, a.g, 'Human', a.mg, 4, Math.round(2500 * (0.4 + f * 0.6)), Math.round(2500 * q * f * 1.1), as, Math.round(as * q * Math.pow(f, 0.8)),
        Math.round(9000 * f), Math.round(9000 * f * (0.5 + rnd() * 0.1)), Math.round(2500 * 0.18 * f * (0.9 + rnd() * 0.2)), 0, 0, 'demo', '']);
    });
    return out;
  }
  var J = { MULAI: 9, SELESAI: 21, SELESAI_SABTU: 14 };
  function endOf(d) { return d === T0 ? Math.min(Math.max(nowH(), 10), 21) : (dow(d) === 6 ? 14 : 21); }

  var PJS = { emails: 'admin@kuroloop.demo, backup@kuroloop.demo', cuti: false, pengingatAktif: true, kunci: true, jadwal: J };
  var FMT = { last: { tujuan: 'Data_harian', file: 'contoh-data-harian.xlsx', at: T0 + ' 10:05', label: 'Portal lama (lengkap)', ptp: true, dihitung: [], hilang: [], kolomFile: 37, baris: AG.length }, alias: { 'Real Repay Amount': ['Real Repay'] } };
  var USERS = { admin: ['Admin Demo', 'ADMIN', null], manager: ['Manager Alfa', 'VIEWER', null], tl: ['Team Leader Kenari', 'VIEWER', ['Collection 1']] };

  var API = {
    login: function (u, p) {
      u = String(u || '').toLowerCase();
      var x = USERS[u] || ['Tamu Demo', 'ADMIN', null];
      return { token: 'demo-' + Date.now(), nama: x[0], role: x[1], bk: x[2] };
    },
    logout: function () { return true; },
    ping: function () { return { ok: true }; },
    versiData: function () { return 'v1'; },
    getBulan: function (tok, list) {
      var loaded = (list || []).filter(function (m) { return MONTHS.indexOf(m) >= 0; });
      return { months: MONTHS.slice(), loaded: loaded, parts: loaded.map(function (m) { return JSON.stringify(pack(BYM[m])); }), live: live(), today: T0 };
    },
    getRawDataForDashboard: function () { var all = []; MONTHS.forEach(function (m) { all = all.concat(BYM[m]); }); return JSON.stringify(pack(all, { targets: TARGETS, at: stamp() })); },
    getOnline: function () {
      var n = Date.now();
      return { users: [
        { id: 'a', nama: 'Admin Demo', u: 'admin', role: 'ADMIN', st: 'on', tab: 'adm', dev: 'Windows · Chrome', since: n - 42e5, at: n, me: true },
        { id: 'b', nama: 'Manager Alfa', u: 'mgr.alfa', role: 'VIEWER', st: 'on', tab: 'lb', dev: 'Android · Chrome', since: n - 9e5, at: n - 2e4 },
        { id: 'c', nama: 'Team Leader Kenari', u: 'tl.kenari', role: 'VIEWER', st: 'idle', tab: 'ring', dev: 'Windows · Edge', since: n - 72e5, at: n - 24e4 },
        { id: 'd', nama: 'Supervisor Bravo', u: 'spv.bravo', role: 'VIEWER', st: 'off', tab: 'team', dev: 'iPhone · Safari', since: n - 3e7, at: n - 9e6 }],
        logs: [[T0 + ' 08:58:12', 'mgr.alfa', 'Manager Alfa', 'VIEWER'], [T0 + ' 08:41:05', 'admin', 'Admin Demo', 'ADMIN'], [addD(T0, -1) + ' 17:20:44', 'tl.kenari', 'Team Leader Kenari', 'VIEWER']] };
    },
    kickUser: function () { return true; },
    uploadHarian: function (t, rows, name) { return { rows: Math.max(0, (rows || []).length - 1), cols: rows && rows[0] ? rows[0].length : 0, at: stamp(), warn: [], replaced: 0, fmt: { ptp: true, label: 'Portal lama (lengkap)' } }; },
    uploadMentah: function (t, rows, name) { return { rows: Math.max(0, (rows || []).length - 1), cols: rows && rows[0] ? rows[0].length : 0, at: stamp(), warn: [], replaced: 120, fmt: { ptp: true, label: 'Portal lama (lengkap)' } }; },
    uploadSnapshot: function (t, rows, h, name) { return { date: T0, hour: h, teams: 8, ptp: true }; },
    saveTargets: function () { return true; },
    getPerJam: function (t, mode, ref) {
      if (mode === 'minggu') {
        var w = dow(ref), mon = addD(ref, w === 0 ? -6 : 1 - w), days = [0, 1, 2, 3, 4, 5].map(function (i) { return addD(mon, i); }), rows = [];
        days.concat([addD(mon, -2)]).forEach(function (d) { if (d <= T0) rows = rows.concat(pjRows(d, endOf(d))); });
        return { mode: mode, ref: ref, today: T0, jadwal: J, days: days, prevSat: addD(mon, -2), rows: rows, cuti: {}, dates: [T0] };
      }
      var cmp = addD(ref, dow(ref) === 1 ? -2 : -1), dates = [];
      for (var i = 0; i < 14; i++) { var x = addD(T0, -i); if (dow(x) !== 0) dates.push(x); }
      return { mode: 'hari', ref: ref, cmp: cmp, today: T0, jadwal: J, rows: pjRows(ref, endOf(ref)).concat(pjRows(cmp, endOf(cmp))), cuti: {}, dates: dates };
    },
    getPengaturanJam: function () { return clone(PJS); },
    setPengaturanJam: function (t, o) { for (var k in o) PJS[k] = o[k]; return clone(PJS); },
    getFormatInfo: function () { return clone(FMT); },
    setFormatAlias: function (t, txt) {
      var al = {}; String(txt || '').split('\n').forEach(function (l) { var p = l.split('='); if (p.length === 2 && p[0].trim() && p[1].trim()) (al[p[1].trim()] = al[p[1].trim()] || []).push(p[0].trim()); });
      FMT.alias = al; return clone(FMT);
    },
    askAI: function (q, sum, lang) {
      var en = lang === 'en';
      return en
        ? '**Summary (demo answer).** Reminder buckets are close to target, while Collection 3 and Collection 4 are the furthest behind.\n\n- **Reminder 1** leads with the highest repay rate this month.\n- **Collection 3** needs extra calls on the oldest tickets.\n- Coaching suggestion: pair the bottom 3 agents with the top 3 for one week.\n\n```chart\n{"type":"bar","title":"Repay rate vs target (demo)","labels":["Reminder 2","Reminder 1","Reminder 0","Collection 1","Collection 3"],"datasets":[{"label":"Repay rate %","data":[36.8,39.1,34.2,15.6,4.9]},{"label":"Target %","data":[37,38,36,15,5.5]}]}\n```\n\n_This is the demo version: answers are fixed sample text, not a live AI._'
        : '**Ringkasan (jawaban demo).** Bucket Reminder sudah dekat target, sedangkan Collection 3 dan Collection 4 paling jauh dari target.\n\n- **Reminder 1** memimpin dengan repay rate tertinggi bulan ini.\n- **Collection 3** perlu tambahan call di tiket paling lama.\n- Saran coaching: pasangkan 3 agent terbawah dengan 3 agent teratas selama seminggu.\n\n```chart\n{"type":"bar","title":"Repay rate vs target (demo)","labels":["Reminder 2","Reminder 1","Reminder 0","Collection 1","Collection 3"],"datasets":[{"label":"Repay rate %","data":[36.8,39.1,34.2,15.6,4.9]},{"label":"Target %","data":[37,38,36,15,5.5]}]}\n```\n\n_Ini versi demo: jawaban berupa contoh tetap, bukan AI sungguhan._';
    }
  };

  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
        if (name === 'withUserObject') return function () { return runner(ok, fail); };
        return function () {
          var args = [].slice.call(arguments);
          setTimeout(function () {
            var fn = API[name];
            if (!fn) { if (fail) fail(new Error('Script function not found: ' + String(name))); return; }
            try { var r = clone(fn.apply(null, clone(args))); if (ok) ok(r); } catch (e) { if (fail) fail(e); }
          }, name === 'askAI' ? 900 : 120);
        };
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
})();
