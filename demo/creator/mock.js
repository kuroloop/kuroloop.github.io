/* Kuro Loop · Lumi Kreasi (demo)
   Server palsu di browser: menggantikan google.script.run dengan data DUMMY.
   Semua nama, angka, lokasi, video dan transaksi di sini karangan. */
(function () {
  var seed = 7712026;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function ri(a, b) { return Math.floor(a + rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function pad(n) { return ('0' + n).slice(-2); }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addD(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var TODAY = new Date(); TODAY = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  var T = ds(TODAY);

  var USERS = {
    'dika.lumi': { username: 'dika.lumi', name: 'Dika', role: 'Owner' },
    'raka.lumi': { username: 'raka.lumi', name: 'Raka', role: 'Crew' },
    'admin': { username: 'admin', name: 'Admin Demo', role: 'Admin' }
  };
  var CREWN = ['Bimo', 'Sari', 'Tono', 'Ayu', 'Gilang'];
  var LOK = [
    ['Gedung Tua Blok C', 'Bogor · izin pengelola', 'done', 4, 450000, 1800000, '18,2 rb', '', true, 'Akses lewat gerbang samping'],
    ['Villa Kabut Atas', 'Puncak · juru kunci Pak Darto', 'done', 5, 600000, 2650000, '31,4 rb', '', true, 'Butuh jaket, dingin'],
    ['Bekas Pabrik Gula Timur', 'Cirebon · izin desa', 'done', 3, 900000, 1500000, '12,7 rb', '', false, 'Perjalanan 4 jam'],
    ['Terowongan Rel Lama', 'Sukabumi · izin PT', 'done', 4, 350000, 1250000, '9,8 rb', '', false, ''],
    ['Asrama Kosong Barat', 'Bandung · izin RW', 'done', 3, 1200000, 900000, '6,1 rb', '', false, 'Biaya sewa genset mahal'],
    ['Rumah Sakit Tua Selatan', 'Tangerang · izin keamanan', 'plan', 5, 700000, 0, '', '', true, 'Survey dulu siang hari'],
    ['Hutan Pinus Kabut', 'Lembang · pengelola wisata', 'plan', 2, 250000, 0, '', '', false, 'Cocok untuk konten pagi'],
    ['Makam Tua Bukit Sunyi', 'Garut · juru kunci Bu Imah', 'plan', 4, 400000, 0, '', '', false, '']
  ];

  /* ---- kas BCA & DANA ---- */
  var bca = [], dana = [], sb = 8500000, sd = 650000, start = addD(TODAY, -200);
  function addB(d, label, inn, out, note) { sb += inn - out; bca.push([d, label, inn, out, sb, note || '']); }
  function addDn(d, label, inn, out, note) { sd += inn - out; dana.push([d, label, inn, out, sd, note || '']); }
  addB(ds(start), 'Saldo awal', 0, 0, '');
  addDn(ds(start), 'Saldo awal', 0, 0, '');
  for (var i = 1; i <= 200; i++) {
    var d = addD(start, i), k = ds(d), dow = d.getDay(), live = dow === 5 || dow === 6 || dow === 3;
    if (live) {
      addB(k, 'tf viewers', ri(10, 32) * 25000, 0, 'saweran live');
      addB(k, 'biaya operasional', 0, pick([100000, 125000, 150000]), pick(CREWN) + ' · ' + pick(LOK)[0]);
      if (rnd() < .5) addB(k, 'bensin + etoll', 0, ri(8, 20) * 10000, '');
      if (rnd() < .6) addB(k, 'makan crew', 0, ri(6, 15) * 10000, '');
      if (rnd() < .25) addB(k, 'dupa + kembang', 0, ri(3, 8) * 10000, 'perlengkapan konten');
    }
    if (dow === 1) addB(k, 'wd tiktok', ri(40, 90) * 50000, 0, 'pencairan mingguan');
    if (dow === 2 && rnd() < .5) addB(k, 'kuota mifi', 0, 150000, '');
    if (rnd() < .07) addB(k, 'tarik tunai', 0, pick([200000, 300000, 500000]), rnd() < .5 ? 'bayar parkir & warung' : '');
    if (rnd() < .05) addB(k, 'lokasi ' + pick(LOK)[0], 0, ri(3, 9) * 50000, 'izin & kebersihan');
    if (d.getDate() === 1) { addB(k, 'gajian dika', 0, 2500000, 'bagi hasil'); addB(k, 'gajian raka', 0, 2000000, 'bagi hasil'); }
    if (d.getDate() === 15 && rnd() < .7) addB(k, 'bahan kaos + sablon', 0, ri(6, 12) * 100000, 'restock merch');
    if (rnd() < .12) addDn(k, 'tf viewers', ri(2, 8) * 20000, 0, 'via DANA');
    if (rnd() < .06) addDn(k, 'pulsa + capcut', 0, ri(5, 12) * 10000, '');
    if (d.getDate() === 20 && sd > 300000) { addDn(k, 'tf ke bca', 0, 300000, ''); addB(k, 'dana masuk', 300000, 0, 'dari DANA'); }
    if (k === T) break;
  }
  bca.forEach(function (r, i) { r.push(i + 2); });
  dana.forEach(function (r, i) { r.push(i + 2); });

  /* ---- planner ---- */
  var planner = [], CK = ['Dupa', 'Senter + baterai', 'Kuota / MiFi', 'Izin lokasi', 'Kamera + powerbank'];
  for (var j = -35; j <= 28; j++) {
    var pd = addD(TODAY, j), pk = ds(pd), w = pd.getDay(), past = j < 0;
    function pushP(st, en, title, cat, who, lok, status) {
      var done = past || (j === 0 && status === 'done');
      planner.push([pk, st, en, title, cat, who, done ? 'done' : status, lok || '', done ? CK.slice(0, ri(3, 5)).join('|') : (j <= 3 ? CK.slice(0, ri(0, 3)).join('|') : ''), done && cat === 'live' ? ri(12, 60) * 25000 : 0, done && cat !== 'edit' ? ri(2, 9) * 50000 : 0, done && cat === 'live' ? String(ri(180, 1400)) : '', done && cat === 'live' ? pick(['Ramai', 'Sinyal putus 10 menit', 'Gift banyak di jam 23', '']) : '', '']);
    }
    var L = pick(LOK)[0];
    if (w === 5 || w === 6) pushP('21:00', '23:30', 'Live TikTok', 'live', 'Dika, Raka', L, j < 10 ? 'booked' : 'pencil');
    if (w === 3) pushP('20:00', '22:00', 'Live jelajah', 'live', 'Dika', L, 'booked');
    if (w === 4) pushP('19:00', '23:00', 'Shooting episode', 'shoot', 'Dika, Raka', L, j < 14 ? 'booked' : 'pencil');
    if (w === 1) pushP('13:00', '17:00', 'Edit video panjang', 'edit', 'Raka', '', 'booked');
    if (w === 2) pushP('18:00', '18:30', 'Upload YouTube', 'upload', 'Raka', '', 'booked');
    if (w === 0 && rnd() < .5) pushP('10:00', '12:00', 'Survey lokasi', 'ops', 'Dika', pick(LOK)[0], 'pencil');
  }
  planner.forEach(function (r, i) { r.push(i + 2); });

  /* ---- lokasi, merch ---- */
  var lokasi = LOK.map(function (l, i) { var r = l.slice(); if (r[2] === 'done') r[7] = ds(addD(TODAY, -ri(5, 120))); r.push(i + 2); return r; });
  var merch = [['Kaos Lumi Kreasi · Hitam', 120000, 3, 7, 5, 2, 2]];
  var BUY = ['Nanda', 'Putri', 'Hendra', 'Wulan', 'Rizky', 'Fitri', 'Andre', 'Laras', 'Yudi', 'Mira'];
  var merchLog = [];
  for (var m = 0; m < 22; m++) merchLog.push([ds(addD(TODAY, -ri(1, 150))), 'Kaos Lumi Kreasi · Hitam', pick(['S', 'M', 'L', 'XL']), 1, pick(BUY), 120000, pick(['transfer BCA', 'COD', 'DANA', ''])]);
  merchLog.sort(function (a, b) { return a[0].localeCompare(b[0]); });

  /* ---- sosmed harian ---- */
  var sosmed = [], ytF = 38200, ytV = 3150000, ytC = 182, igF = 21400;
  for (var s = 120; s >= 0; s--) {
    var sd2 = ds(addD(TODAY, -s));
    ytF += ri(40, 160); ytV += ri(9000, 26000); if (s % 4 === 0) ytC++;
    igF += ri(10, 90);
    sosmed.push([sd2, 'youtube', ytF, ytV, ytC, 'otomatis', '']);
    sosmed.push([sd2, 'instagram', igF, ri(60000, 140000), 410 + Math.floor((120 - s) / 2), 'otomatis', '']);
  }

  /* ---- video YouTube ---- */
  var TITLES = ['Menginap Semalam di Villa Kabut', 'Suara Langkah di Lorong Asrama', 'Jelajah Pabrik Gula Tengah Malam', 'Terowongan Rel yang Tak Pernah Sepi', 'Kami Kembali ke Gedung Blok C', 'Penampakan di Kamera Kedua?', 'Uji Nyali 3 Jam Tanpa Senter', 'Cerita Juru Kunci Bukit Sunyi', 'Ruang Bawah Tanah yang Terkunci', 'Live Jelajah: Pintu yang Terbuka Sendiri', 'Short: Bayangan di Jendela', 'Short: Suara Piano Tengah Malam', 'Short: Lampu Senter Mati Sendiri', 'Short: Siapa yang Memanggil?', 'Behind the Scene: Persiapan Konten', 'Q&A Penonton: Pengalaman Paling Seram', 'Short: Kursi Bergeser', 'Jelajah Rumah Kosong Ujung Gang', 'Short: Pintu Lemari', 'Rekap Bulan Ini: 5 Lokasi Terseram'];
  var sosmedTop = [], video = [];
  TITLES.forEach(function (t, i) {
    var age = 4 + i * 6 + ri(0, 4), sh = /^Short/.test(t), views = Math.round((sh ? ri(15, 90) : ri(20, 140)) * 1000 * (i < 3 ? 1.8 : 1)), dur = sh ? ri(25, 58) : ri(720, 1900);
    var id = 'demo' + pad(i + 1);
    sosmedTop.push(['youtube', id, t, ds(addD(TODAY, -age)), views, Math.round(views * (.03 + rnd() * .03)), Math.round(views * (.002 + rnd() * .004)), 0, 0, 0, '#', '', '', dur, pad(pick([17, 18, 19, 20, 21])) + ':00']);
    video.push([id, Math.round(views * .8), sh ? dur * .7 : ri(240, 520), sh ? ri(70, 95) : ri(28, 46), Math.round(views * (sh ? .4 : 4)), ri(20, 300)]);
  });

  /* ---- YouTube Analytics ---- */
  var daily = [], revenue = [];
  for (var a = 90; a >= 1; a--) {
    var ad = ds(addD(TODAY, -a)), v = ri(9000, 26000);
    daily.push([ad, v, Math.round(v * (3 + rnd() * 2)), ri(190, 320), ri(60, 190), ri(5, 30)]);
    revenue.push([ad, +(v / 1000 * (0.35 + rnd() * .3)).toFixed(2)]);
  }
  var ytAn = {
    daily: daily, revenue: revenue, revOk: true, video: video,
    traffic: [['SHORTS', 520000], ['BROWSE', 410000], ['YT_SEARCH', 260000], ['RELATED_VIDEO', 210000], ['SUBSCRIBER', 95000], ['EXT_URL', 40000], ['NO_LINK_OTHER', 22000]],
    age: [['age13-17', 'male', 4], ['age13-17', 'female', 3], ['age18-24', 'male', 22], ['age18-24', 'female', 14], ['age25-34', 'male', 21], ['age25-34', 'female', 13], ['age35-44', 'male', 12], ['age35-44', 'female', 6], ['age45-54', 'male', 3], ['age45-54', 'female', 2]],
    country: [['ID', 1310000], ['MY', 92000], ['SG', 21000], ['US', 9000], ['BN', 6000], ['JP', 3000]]
  };

  /* ---- Instagram Insight ---- */
  var IGT = ['Lorong gelap asrama', 'Teaser episode Jumat', 'Behind the scene crew', 'Foto lokasi minggu ini', 'Reels: senter mati', 'Carousel: 5 fakta lokasi', 'Reels: suara aneh', 'Story highlight live', 'Reels: pintu terbuka', 'Foto merch baru', 'Reels: kamera kedua', 'Carousel: persiapan alat', 'Reels: jejak kaki', 'Video: wawancara juru kunci', 'Reels: piano tengah malam', 'Carousel: rekap bulan ini', 'Reels: bayangan jendela', 'Foto: crew lengkap'];
  var media = IGT.map(function (t, i) {
    var type = /^Reels/.test(t) ? 'reel' : /^Carousel/.test(t) ? 'carousel' : /^Video/.test(t) ? 'video' : 'foto';
    var views = Math.round((type === 'reel' ? ri(20, 120) : ri(5, 25)) * 1000), reach = Math.round(views * (.6 + rnd() * .3));
    return { id: 'ig' + pad(i + 1), t: t, d: ds(addD(TODAY, -(2 + i * 4 + ri(0, 2)))), h: pick([12, 17, 19, 20, 21]), type: type, views: views, reach: reach, likes: Math.round(reach * (.05 + rnd() * .05)), comments: Math.round(reach * .004), saves: Math.round(reach * .01), shares: Math.round(reach * .006), thumb: '', link: '#', watch: type === 'reel' ? ri(6, 18) : 0 };
  });
  var igDaily = [];
  for (var b = 30; b >= 1; b--) igDaily.push([ds(addD(TODAY, -b)), ri(18000, 52000), ri(20, 110)]);
  var online = []; for (var hh = 0; hh < 24; hh++) { var wib = (hh + 15) % 24; online.push([hh, Math.round(800 + 6000 * Math.exp(-Math.pow((wib - 21) / 3, 2)) + (wib > 6 && wib < 18 ? 1200 : 0))]); }
  var igAn = {
    media: media, daily: igDaily,
    tot: { views: 1420000, accounts_engaged: 18400, profile_views: 9600, total_interactions: 64000, website_clicks: 820 },
    prev: { views: 1210000, accounts_engaged: 16100, profile_views: 8800, total_interactions: 57000, website_clicks: 690 },
    online: online,
    age: [['13-17', 'M', 600], ['13-17', 'F', 500], ['18-24', 'M', 5200], ['18-24', 'F', 3900], ['25-34', 'M', 4600], ['25-34', 'F', 3100], ['35-44', 'M', 1500], ['35-44', 'F', 900], ['45-54', 'M', 300], ['45-54', 'F', 200]],
    city: [['Jakarta, DKI', 4100], ['Bandung, Jawa Barat', 2300], ['Bekasi, Jawa Barat', 1600], ['Surabaya, Jawa Timur', 1300], ['Bogor, Jawa Barat', 1100], ['Tangerang, Banten', 950]]
  };

  var DB = { bca: bca, dana: dana, planner: planner, lokasi: lokasi, merch: merch, merchLog: merchLog, sosmed: sosmed, sosmedTop: sosmedTop, ytAn: ytAn, igAn: igAn };
  var TOK = {};
  function who(t) { var u = TOK[t]; if (!u) throw new Error('SESSION_EXPIRED'); return u; }
  function data(t) {
    var u = who(t);
    return {
      today: T, profile: USERS[u], bca: DB.bca, dana: DB.dana, planner: DB.planner, lokasi: DB.lokasi, merch: DB.merch, merchLog: DB.merchLog,
      sosmed: DB.sosmed, sosmedTop: DB.sosmedTop, ytAn: DB.ytAn, igAn: DB.igAn,
      sosmedStatus: { yt: { ok: true }, ig: { connected: true, configured: true, exp: true, expDays: 41 }, redirect: '' },
      crew: [['dika.lumi', 'Dika'], ['raka.lumi', 'Raka']]
    };
  }
  function planRow(row) { return DB.planner.filter(function (r) { return r[r.length - 1] === +row; })[0]; }
  function nextRow(arr) { return arr.reduce(function (m, r) { return Math.max(m, r[r.length - 1]); }, 1) + 1; }

  var API = {
    apiPing: function () { return { ver: 'demo' }; },
    login: function (u, p) {
      u = String(u || '').toLowerCase();
      if (!USERS[u]) throw new Error('Username tidak dikenal. Coba dika.lumi (password bebas).');
      var t = 'demo-' + Math.random().toString(36).slice(2); TOK[t] = u;
      return { token: t, profile: USERS[u] };
    },
    logout: function (t) { delete TOK[t]; return true; },
    getData: function (t) { return data(t); },
    refreshSosmed: function (t) { return data(t); },
    igAuthUrl: function () { return '#'; },
    ytVideoDetail: function (t, id) {
      var v = DB.sosmedTop.filter(function (r) { return r[1] === id; })[0]; if (!v) return { hist: [] };
      var hist = [], n = 14, base = Math.round(v[4] * .7);
      for (var i = n - 1; i >= 0; i--) hist.push([ds(addD(TODAY, -i)), Math.round(base + (v[4] - base) * (1 - i / n))]);
      return { hist: hist };
    },
    addTransaction: function (t, o) {
      who(t);
      var arr = o.wallet === 'dana' ? DB.dana : DB.bca, last = arr[arr.length - 1], saldo = (last ? last[4] : 0) + (o.dir === 'in' ? o.amount : -o.amount);
      arr.push([o.date || T, o.label, o.dir === 'in' ? o.amount : 0, o.dir === 'in' ? 0 : o.amount, saldo, o.note || '', nextRow(arr)]);
      arr.sort(function (a, b) { return String(a[0]).localeCompare(String(b[0])); });
      var s = 0; arr.forEach(function (r) { s += r[2] - r[3]; r[4] = s + (arr === DB.bca ? 8500000 : 650000); });
      return data(t);
    },
    updateProfile: function (t, fd) { var u = who(t); return USERS[u]; },
    savePlanner: function (t, fd) {
      who(t);
      var r = fd.row ? planRow(fd.row) : null;
      if (r) { r[0] = fd.date; r[1] = fd.start; r[2] = fd.end; r[3] = fd.title; r[4] = fd.cat; r[5] = fd.who; r[6] = fd.status; r[7] = fd.lokasi; }
      else DB.planner.push([fd.date, fd.start, fd.end, fd.title, fd.cat, fd.who, fd.status, fd.lokasi || '', '', 0, 0, '', '', '', nextRow(DB.planner)]);
      return data(t);
    },
    movePlanner: function (t, row, s, e) { who(t); var r = planRow(row); if (r) { r[1] = s; r[2] = e; } return data(t); },
    plannerExtra: function (t, row, o) {
      who(t); var r = planRow(row); if (!r) return data(t);
      if (o.status) r[6] = o.status; if (o.checklist != null) r[8] = o.checklist;
      if (o.gift != null) r[9] = o.gift; if (o.biaya != null) r[10] = o.biaya; if (o.viewers != null) r[11] = o.viewers; if (o.pnote != null) r[12] = o.pnote;
      return data(t);
    },
    saveLokasi: function (t, fd) { who(t); DB.lokasi.push([fd.name, fd.area || '', fd.status, +fd.level || 3, fd.cost || 0, 0, '', '', false, fd.note || '', nextRow(DB.lokasi)]); return data(t); },
    toggleFavorite: function (t, row) { who(t); DB.lokasi.forEach(function (r) { if (r[r.length - 1] === +row) r[8] = !r[8]; }); return true; },
    setStock: function (t, row, size, q) { who(t); var r = DB.merch[0]; r[{ S: 2, M: 3, L: 4, XL: 5 }[size]] = q; return true; },
    sellMerch: function (t, o) {
      who(t); var r = DB.merch[0], ix = { S: 2, M: 3, L: 4, XL: 5 }[o.size];
      if (r[ix] <= 0) throw new Error('Stok ukuran ' + o.size + ' habis');
      r[ix]--; DB.merchLog.push([T, r[0], o.size, 1, o.buyer || 'Pembeli', r[1], o.note || '']);
      return data(t);
    },
    saveSosmedManual: function (t, o) {
      who(t); var p = o.platform, d = o.date || T;
      DB.sosmed = DB.sosmed.filter(function (r) { return !(r[0] === d && r[1] === p); });
      DB.sosmed.push([d, p, o.followers, o.views, o.count, 'manual', o.note || '']);
      return data(t);
    }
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
          }, 160 + Math.random() * 200);
        };
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
})();
