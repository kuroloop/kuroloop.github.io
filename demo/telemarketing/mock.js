/* Kuro Loop · Telemarketing (demo)
   Server palsu di browser: menggantikan google.script.run dengan data DUMMY.
   Semua nama agent, angka, dan target di sini karangan, bukan data kantor. */
(function () {
  var seed = 20261214;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function ri(a, b) { return Math.floor(a + rnd() * (b - a + 1)); }
  function pad(n) { return ('0' + n).slice(-2); }
  function ds(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function addD(s, n) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return ds(d); }
  function nowJkt() { return new Date(Date.now() + 7 * 3600000); }
  function stamp() { var d = nowJkt(); return ds(d) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()); }

  var AGENTS = [
    ['RANI PUTRI', 'WHITELIST', 1.10], ['DIMAS ARYA', 'WHITELIST', 0.95], ['SALSA NADIA', 'WHITELIST', 0.85],
    ['FAJAR NUGRAHA', 'FIRST LOAN', 1.05], ['MAYA LESTARI', 'FIRST LOAN', 0.90], ['RIZAL HAKIM', 'FIRST LOAN', 1.00],
    ['NADIA AYU', 'EARLY PAYMENT', 1.15], ['YOGA PRATAMA', 'EARLY PAYMENT', 0.88], ['TIARA DEWI', 'EARLY PAYMENT', 0.98],
    ['ARIF SETIAWAN', 'RELOAN', 1.02], ['LINDA SARI', 'RELOAN', 0.92], ['BAYU SAPUTRA', 'RELOAN', 1.08]
  ];
  var FROM = '2026-10-01';
  var DB = {
    config: { TARGET_CALL: 1000, TARGET_CR: 15, HARI_KERJA_PER_MINGGU: 6, BOBOT_WL_FL: 0.5, BOBOT_EP: 0.25, BOBOT_RL: 0.25 },
    configHist: [{ k: 'TARGET_CALL', v: 1000, m: '' }, { k: 'TARGET_CR', v: 15, m: '' }, { k: 'TARGET_CR', v: 16, m: '2026-12' }],
    targets: { 'FIRST LOAN': { weekly: 30, daily: 5 }, 'WHITELIST': { weekly: 24, daily: 4 }, 'EARLY PAYMENT': { weekly: 18, daily: 3 }, 'RELOAN': { weekly: 12, daily: 2 } },
    targetsHist: [
      { p: 'FIRST LOAN', weekly: 30, daily: 5, m: '' }, { p: 'WHITELIST', weekly: 24, daily: 4, m: '' },
      { p: 'EARLY PAYMENT', weekly: 18, daily: 3, m: '' }, { p: 'RELOAN', weekly: 12, daily: 2, m: '' },
      { p: 'RELOAN', weekly: 15, daily: 2.5, m: '2026-12' }
    ],
    agentMap: AGENTS.map(function (a) { return { agent: a[0], product: a[1], from: FROM, active: true }; }),
    overrides: [{ agent: 'SALSA NADIA', week: '2026-11-23', target: 12, note: 'Izin 3 hari' }, { agent: 'YOGA PRATAMA', week: '2026-12-07', target: 9, note: 'Pelatihan produk' }],
    rows: [], log: [], users: [], tokens: {}
  };
  DB.users = [
    { username: 'admin', name: 'Admin Demo', role: 'ADMIN', agent: '', status: 'Aktif', lastLogin: '' },
    { username: 'supervisor', name: 'Supervisor Demo', role: 'VIEWER', agent: '', status: 'Aktif', lastLogin: '' }
  ].concat(AGENTS.map(function (a) { var nm = a[0].toLowerCase().split(' '); return { username: nm[0] + '.' + nm[1].slice(0, 1), name: a[0].replace(/\w\S*/g, function (w) { return w[0] + w.slice(1).toLowerCase(); }), role: 'AGENT', agent: a[0], status: 'Aktif', lastLogin: '2026-12-12 08:' + pad(ri(0, 59)) }; }));

  // ---- data harian dummy: 1 Okt s/d hari kerja terakhir (Sen–Sab) ----
  var today = ds(nowJkt()), last = today < '2026-12-12' ? today : '2026-12-12';
  function makeRow(d, a) {
    var prod = a[1], k = a[2] * (0.85 + rnd() * 0.3), m = d.slice(0, 7), ramp = m === '2026-10' ? 0.93 : m === '2026-11' ? 1 : 1.04;
    var tix = prod === 'FIRST LOAN' ? ri(700, 1100) : ri(260, 420);
    var call = Math.round((prod === 'FIRST LOAN' ? tix * (0.88 + rnd() * 0.25) : 1000 * (0.82 + rnd() * 0.35)) * Math.min(1.2, k * ramp));
    var conn = Math.round(call * (0.28 + rnd() * 0.12)), miss = call - conn;
    var A = prod === 'FIRST LOAN' ? 0 : Math.round(conn * (0.06 + rnd() * 0.05) * k), B = prod === 'FIRST LOAN' ? 0 : Math.round(conn * (0.05 + rnd() * 0.05));
    var C = Math.round(conn * 0.18), D = Math.round(conn * 0.25), E = Math.max(0, conn - A - B - C - D);
    var dailyT = DB.targets[prod].daily;
    var conv = Math.max(0, Math.round(dailyT * k * ramp * (0.55 + rnd() * 0.9)));
    if (prod !== 'FIRST LOAN') conv = Math.min(conv, A + B);
    var tc = prod === 'FIRST LOAN' ? tix : 1000;
    var abRate = conn ? (A + B) / conn : 0, cr = prod === 'FIRST LOAN' ? (tix ? conv / (conv * (5 + rnd() * 3) || 1) : 0) : ((A + B) ? conv / (A + B) : 0);
    return [d, a[0], prod, rnd() < 0.08 ? 'Offline' : 'Online', 'Active', tix, call, tc ? call / tc : 0, call ? conn / call : 0, abRate, cr,
      conn, A, B, C, D, E, miss, conv, d + ' 17:' + pad(ri(0, 40)) + ':' + pad(ri(0, 59))];
  }
  for (var d = FROM; d <= last; d = addD(d, 1)) {
    if (new Date(d + 'T00:00:00Z').getUTCDay() === 0) continue; // Minggu libur
    AGENTS.forEach(function (a) {
      if (rnd() < 0.03) return; // sesekali tidak masuk
      if (a[0] === 'SALSA NADIA' && d >= '2026-11-25' && d <= '2026-11-27') return;
      DB.rows.push(makeRow(d, a));
    });
  }
  // riwayat upload dummy
  (function () {
    var days = {}; DB.rows.forEach(function (r) { days[r[0]] = 1; });
    Object.keys(days).sort().reverse().slice(0, 14).forEach(function (d) {
      DB.log.push([d + ' 17:4' + ri(0, 9) + ':' + pad(ri(0, 59)), 'telemarketing_dashboard_' + d.replace(/-/g, '') + '.xlsx', d, String(AGENTS.length), 'Admin Demo', 'Sukses', 'Upload harian']);
    });
  })();

  function range() { var mn = '', mx = ''; DB.rows.forEach(function (r) { if (!mn || r[0] < mn) mn = r[0]; if (!mx || r[0] > mx) mx = r[0]; }); return { min: mn, max: mx }; }
  function user(tok) { var u = DB.tokens[tok]; if (!u) throw new Error('ERR_SESSION'); return u; }
  function admin(tok) { var u = user(tok); if (u.role !== 'ADMIN') throw new Error('ERR_FORBIDDEN'); return u; }
  function boot(tok) {
    var u = user(tok);
    return { user: { name: u.name, username: u.username, role: u.role, agent: u.agent }, range: range(), config: DB.config, configHist: DB.configHist, targets: DB.targets, targetsHist: DB.targetsHist,
      agentMap: DB.agentMap, overrides: DB.overrides, sheetUrl: '', ver: 'demo-1', appUrl: '' };
  }
  function temp() { return 'kuro' + ri(1000, 9999); }

  var API = {
    apiLogin: function (u, p) {
      u = String(u || '').trim().toLowerCase() || 'admin';
      var x = DB.users.filter(function (z) { return z.username === u; })[0];
      if (!x) throw new Error('ERR_BAD_LOGIN');
      if (x.status !== 'Aktif') throw new Error('ERR_INACTIVE');
      var t = 'demo-' + Date.now() + '-' + ri(100, 999); DB.tokens[t] = x; x.lastLogin = stamp();
      return { token: t, mustChange: false };
    },
    apiLogout: function (t) { delete DB.tokens[t]; return true; },
    apiBootstrap: boot,
    apiGetData: function (t) { var u = user(t); return DB.rows.filter(function (r) { return u.role !== 'AGENT' || r[1] === u.agent; }).map(function (r) { return r.slice(); }); },
    apiPing: function (t, view, idle) {
      var u = user(t), now = Date.now();
      var list = DB.users.filter(function (z) { return z.agent; }).map(function (z, i) { var on = i % 4 !== 3; return [z.username, z.agent, z.role, on ? now - ri(5, 200) * 1000 : 0, on && i % 5 === 0, 'dash', z.lastLogin]; });
      list.push([u.username, u.agent || u.name.toUpperCase(), u.role, now, !!idle, view, u.lastLogin]);
      return { users: list, now: now, ver: 'demo-1', appUrl: '' };
    },
    apiSaveUpload: function (t, name, payload) {
      admin(t);
      var ins = 0, upd = 0, lastDate = '';
      payload.forEach(function (o) {
        var snap = String(o['Snapshot Time']), d = snap.slice(0, 10), ag = String(o['Agent Name']).trim().toUpperCase();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
        var map = DB.agentMap.filter(function (m) { return m.agent === ag && m.from <= d; }).sort(function (a, b) { return a.from < b.from ? 1 : -1; })[0];
        var r = [d, ag, map ? map.product : '', o['Agent Status'], o['Task Status'], +o['Tickets Count'] || 0, +o['Outbound Call'] || 0, +o['Today Progress'] || 0, +o['Connectivity Rate'] || 0,
          +o['A/B Prospect'] || 0, +o['Conversion Rate'] || 0, +o['Total Connectivity'] || 0, +o['Intention A'] || 0, +o['Intention B'] || 0, +o['Intention C'] || 0, +o['Intention D'] || 0,
          +o['Intention E'] || 0, +o['Missed Calls'] || 0, +o['Total Conversion'] || 0, snap];
        var i = DB.rows.findIndex(function (x) { return x[0] === d && x[1] === ag; });
        if (i >= 0) { DB.rows[i] = r; upd++; } else { DB.rows.push(r); ins++; }
        if (d > lastDate) lastDate = d;
      });
      DB.log.unshift([stamp(), name, lastDate, String(payload.length), DB.tokens[t].name, 'Sukses', 'Upload demo (hanya di browser ini)']);
      return { inserted: ins, updated: upd, lastDate: lastDate };
    },
    apiUploadLog: function (t) { admin(t); return DB.log.slice(0, 30); },
    apiListUsers: function (t) { admin(t); return DB.users.map(function (u) { return { username: u.username, name: u.name, role: u.role, agent: u.agent, status: u.status, lastLogin: u.lastLogin }; }); },
    apiSaveUser: function (t, u, isNew) {
      admin(t);
      var ex = DB.users.filter(function (z) { return z.username === u.username; })[0];
      if (isNew) {
        if (!u.username) throw new Error('ERR_USERNAME');
        if (ex) throw new Error('ERR_EXISTS');
        DB.users.push({ username: u.username, name: u.name || u.username, role: u.role, agent: u.agent, status: u.status, lastLogin: '' });
        return u.password ? {} : { temp: temp() };
      }
      if (ex) { ex.name = u.name; ex.role = u.role; ex.agent = u.agent; ex.status = u.status; }
      return {};
    },
    apiResetPassword: function (t, un) { admin(t); return { temp: temp() }; },
    apiChangePassword: function (t) { user(t); return true; },
    apiSaveSettings: function (t, kind, payload, month) {
      admin(t);
      if (kind === 'config') payload.forEach(function (r) {
        DB.configHist = DB.configHist.filter(function (x) { return !(x.k === r[0] && x.m === month); });
        DB.configHist.push({ k: r[0], v: Number(r[1]), m: month });
      });
      if (kind === 'target') payload.forEach(function (r) {
        DB.targetsHist = DB.targetsHist.filter(function (x) { return !(x.p === r[0] && x.m === month); });
        DB.targetsHist.push({ p: r[0], weekly: Number(r[1]), daily: Number(r[2]), m: month });
      });
      if (kind === 'map') DB.agentMap = payload.filter(function (r) { return r[0]; }).map(function (r) { return { agent: String(r[0]).trim().toUpperCase(), product: r[1], from: r[2], active: r[3] !== 'N' }; });
      if (kind === 'override') DB.overrides = payload.filter(function (r) { return r[0] && r[1]; }).map(function (r) { return { agent: r[0], week: r[1], target: Number(r[2]) || 0, note: r[3] || '' }; });
      var b = boot(t); if (kind === 'map') b.remapped = 0; return b;
    },
    apiCutoffAgent: function (t, ag, date, cu) {
      admin(t);
      DB.agentMap.forEach(function (m) { if (m.agent === ag) m.active = false; });
      var off = 0; if (cu) DB.users.forEach(function (u) { if (u.agent === ag && u.status === 'Aktif') { u.status = 'Nonaktif'; off++; } });
      var b = boot(t); b.usersOff = off; return b;
    },
    apiRemapProducts: function (t) { admin(t); return 0; }
  };

  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (_, k) {
        if (k === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (k === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () {
          var args = JSON.parse(JSON.stringify(Array.prototype.slice.call(arguments)));
          setTimeout(function () {
            try {
              if (!API[k]) throw new Error('Script function not found: ' + k);
              var r = API[k].apply(null, args);
              ok && ok(r === undefined ? null : JSON.parse(JSON.stringify(r)));
            } catch (e) { fail && fail(e); }
          }, 180 + Math.random() * 220);
        };
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
})();
