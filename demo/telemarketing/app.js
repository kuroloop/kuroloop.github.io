/* =========================================================================
   Kuro Telemarketing — client app (demo, data dummy)
   ========================================================================= */
(function () {
'use strict';

/* ------------------------------ I18N ------------------------------ */
var T = {
  ID: {
    appName: 'Kuro Telemarketing', brandShort: 'Telemarketing',
    nav: { dash: 'Dashboard', product: 'Produk', agent: 'Detail Agent', upload: 'Upload Data', users: 'Kelola Akun', settings: 'Pengaturan' },
    welcome: 'Selamat datang kembali', signinTitle: 'Masuk ke Telemarketing', user: 'Username atau email', pass: 'Password',
    remember: 'Ingat saya di perangkat ini', forgot: 'Lupa password?', forgotMsg: 'Hubungi ADMIN Telemarketing untuk reset password.',
    signin: 'Masuk', secure: 'Koneksi aman · sesi otomatis berakhir setelah 6 jam', help: 'Demo: username <b>admin</b> (atau supervisor / rani.p), password boleh kosong.',
    showPass: 'Tampilkan password', logout: 'Keluar', light: 'Mode terang', dark: 'Mode gelap',
    presets: { today: 'Hari ini', yesterday: 'Kemarin', d7: '7 hari', week: 'Minggu ini', month: 'Bulan ini', custom: 'Custom' },
    from: 'Dari', to: 'Sampai', apply: 'Terapkan', compare: 'Bandingkan periode sebelumnya', allAgents: 'Semua agent', allProducts: 'Semua produk',
    period: 'Periode', workdays: 'hari kerja', comparedTo: 'dibandingkan dengan {r}',
    ch: { title: 'Call harian vs target', ok: 'Call ≥ target', low: 'Call < target', tgt: 'Target hari itu', cr: 'Conversion Rate harian per produk', all: 'Gabungan', crTgt: 'Target {t}%', zone: 'zona ≥ {t}% (target)',
      how: 'Cara baca:', howTxt: 'batang = jumlah call per hari. <b style="color:var(--good)">Hijau</b> = call ≥ target hari itu, <b style="color:#D97706">oranye</b> = di bawah target. Garis putus-putus = target hari itu ({tc} per agent aktif; First Loan = jumlah ticket hari itu). Warna pucat = di luar periode yang dipilih.',
      flEmpty: 'Belum ada ticket First Loan di periode ini.', howShort: 'CR = Conv ÷ Tag A&B · First Loan: Tag A&B = Conv ÷ Conversion Rate (dari export) · titik terisi = capai 25%', howCr: 'Satu grafik per produk, semua CR = Conv ÷ Tag A&B. First Loan tidak punya Intention A/B di export, jadi Tag A&B dihitung balik dari Total Conversion ÷ Conversion Rate. Gabungan = semua produk. Area hijau muda = CR ≥ {t}%. Titik terisi = hari yang capai target, titik kosong = di bawah target. Angka di pojok kanan = CR total periode.' },
    ins: { cat: { vol: 'Volume', conn: 'Kontak', cr: 'Conversion', prod: 'Produk', tagb: 'Prospek' }, nBad: 'perlu perhatian', nWarn: 'catatan', nGood: 'positif', title: 'Analisa & Rekomendasi', auto: 'Otomatis', status: 'Status periode:', recTitle: 'Langkah yang disarankan',
      stOk: 'Call & CR tercapai. Pertahankan ritme tim.', stCall: 'Call di bawah target, CR aman. Kendala utama ada di <b>volume call</b>.',
      stCr: 'Call tercapai tapi CR di bawah target. Kendala utama ada di <b>conversion {p}</b>.', stBoth: 'Call & CR di bawah target, kendala utama ada di <b>conversion {p}</b>.',
      volOk: 'Volume call {p}% dari target', volOkD: 'Call tertinggi: {a}.', volBad: 'Volume call {p}% dari target (−{g})',
      volLow: 'Di bawah target harian: {a}.', inactive: 'Tidak ada aktivitas di periode ini: {a}, perlu dicek kehadiran.',
      connDown: 'Connectivity turun ke {a} (sebelumnya {b})', connUp: 'Connectivity naik ke {a} (sebelumnya {b})', connD: 'Connect {c} sementara call {k}. {x}', connCheck: 'Cek kualitas data ticket & jam telepon.',
      crOk: 'CR {a}, di atas target {t}%', crBad: 'CR {a}, di bawah target {t}%', crLowP: '{p} paling rendah: {a} ({c} dari {b} Tag A&B).', crLowA: 'Agent terendah: {a}.',
      prodOk: '{p} capai target conversion', prodOkD: '{a}.', topCr: 'CR tertinggi: {a}.', prodNone: 'Belum ada produk yang capai target conversion', prodNoneD: 'Paling dekat: {a}.',
      tagB: 'Tag B menumpuk: {b} vs Tag A {a}', tagBD: 'Banyak prospek B belum jadi closing. Peluang terbesar ada di follow-up Tag B.',
      rCoach: 'Coaching closing{b} untuk tim {p}', rCoachB: ' Tag B', rAbsen: 'Konfirmasi kehadiran {a} & isi TARGET_OVERRIDE bila perlu', rVol: 'Dorong volume {a} ke {t} call/hari',
      rConn: 'Cek kualitas data ticket & jam telepon', rKeep: 'Pertahankan ritme; pantau agent dengan CR di bawah target', up: 'naik {v}%', down: 'turun {v}%' }, lastData: 'Data terakhir', noData: 'Belum ada data. ADMIN perlu upload file export dulu.',
    noDataRange: 'Tidak ada data di periode ini.',
    dashTitle: 'Pencapaian Tim', dashMine: 'Pencapaian Saya', q1: 'Call sudah cukup?', q2: 'Berapa terhubung?', q3: 'Berapa jadi conversion?',
    target: 'target', achieved: 'Tercapai', short: 'Kurang', gap: 'Gap', needMore: 'Butuh {n} conversion lagi untuk CR 25%',
    agentDays: '{a} agent-hari × {t}', vsPrev: 'vs periode sebelumnya', connFormula: 'Connectivity = Connect ÷ Call',
    flSeparate: 'First Loan dihitung terpisah: {n} conv ÷ {t} ticket = {cr}%',
    diag: 'Diagnosa', diagOkBad: 'Call tercapai, tapi CR {cr} di bawah {t}%. Cek status kontak & produk penyumbang selisih sebelum menyimpulkan masalah di agent.',
    diagBadOk: 'CR sudah ≥ {t}%, tapi call kurang {n}. Kendala ada di volume call.',
    diagBadBad: 'Call kurang {n} dan CR {cr} di bawah {t}%. Prioritaskan volume dulu, lalu kualitas kontak Tag A&B.',
    diagOk: 'Call dan CR tercapai. Pertahankan.',
    k: { tix: 'Total Ticket', call: 'Total Call', conn: 'Total Connect', noans: 'No Answer', connR: 'Connectivity Rate', ansR: 'Answer Rate',
         ab: 'Tag A & B', conv: 'Total Conversion', missed: 'Missed Calls' },
    kh: { tix: 'ticket per hari dijumlah', call: '1 ticket bisa >1 call', conn: 'status connect', noans: 'Call − Connect', connR: 'Connect ÷ Call',
          ansR: 'Connect ÷ Ticket', ab: 'A {a} · B {b}{f}', conv: 'semua produk', missed: 'dari export' },
    trend: 'Tren harian · Call vs target', legendCall: 'Call (periode)', legendCallCtx: 'Call', legendCR: 'CR %', legendTarget: 'Target call',
    intent: 'Intention A–E', intentNote: 'A & B = dasar CR · C–E untuk analisa',
    prodClosing: 'Closing per produk', agentsPerf: 'Performa agent', pres: { title: 'Status agent', online: 'online', empty: 'Belum ada akun agent yang ditautkan. Isi kolom Agent Name di sheet USERS.', col: 'Status online', on: 'Online', idle: 'Idle', off: 'Offline', noAcc: 'Belum punya akun', m: '{n} mnt lalu', h: '{n} jam lalu', y: 'Kemarin', d: '{n} hari lalu', page: 'Membuka: {p}', idleT: 'Tidak aktif > 5 menit' },
    c: { agent: 'Agent', product: 'Produk', days: 'Hari aktif', tix: 'Ticket', call: 'Call', avg: 'Avg call/hari', prog: 'Progress call',
         conn: 'Connect', connR: 'Conn. Rate', ab: 'Tag A&B', conv: 'Conv', cr: 'CR', tconv: 'Target conv', kpi: 'KPI', lack: 'Kurang/Lebih',
         status: 'Status', A: 'Tag A', B: 'Tag B', C: 'Tag C', D: 'Tag D', E: 'Tag E', date: 'Tanggal', aStatus: 'Agent Status',
         tStatus: 'Task Status', progress: 'Today Progress', abP: 'A/B Prospect', convR: 'Conv. Rate (sistem)', missed: 'Missed', snap: 'Snapshot Time', agents: 'Agent' },
    st: { cut: 'Cut off {d}', ok: 'On track', vol: 'Volume kurang', cr: 'CR kurang', both: 'Volume & CR', conv: 'Conv kurang', bothConv: 'Volume & Conv', off: 'Tidak aktif' },
    detail: 'Detail', total: 'TOTAL', noCR: 'tanpa CR',
    prodTitle: 'Performa per Produk', tlScore: 'Skor Team Leader', tlNote: 'PERFOM = Σ conversion tim ÷ Σ target tim · END TOTAL = Σ (bobot × PERFOM)',
    weight: 'Bobot TL', score: 'Skor', teamKpi: 'KPI tim', teamTotal: 'Total tim',
    targetRule: 'Target conversion per minggu Senin–Sabtu; minggu berjalan diprorata per hari kerja (pakai target harian). Override per agent di sheet TARGET_OVERRIDE.',
    agentTitle: 'Detail Agent', pickAgent: 'Pilih agent', exportCsv: 'Export CSV', rawTitle: 'Data mentah per hari · semua kolom sumber', rg: { status: 'Status', act: 'Aktivitas', contact: 'Kontak', intent: 'Intention', result: 'Hasil', prog: 'Progress vs {t} call', sys: 'sistem', metric: 'Metrik', days: 'hari', hint: 'Tanggal ke samping, geser untuk melihat semua. Warna hijau makin pekat = angka makin tinggi.' },
    rank: 'Rank CR tim', avgCall: 'Rata-rata call/hari', dailyCall: 'Call harian vs target', of: 'dari',
    upTitle: 'Upload Data', upDrop: 'Tarik & lepas file .xlsx / .xls di sini', upOr: 'atau', upPick: 'Pilih file',
    upHint: 'Format export TelemarketingDashboard · sheet "dashboard" · maks 10 MB',
    upSteps: ['Pilih file', 'Validasi kolom', 'Preview & cek', 'Simpan ke Sheet'],
    upValid: 'Hasil validasi', upPreview: 'Preview data', upSave: 'Simpan ke Google Sheet', upCancel: 'Batal',
    upColsOk: 'Semua kolom wajib ada', upColsMissing: 'Kolom tidak ditemukan: {c}', upRows: '{n} baris agent terbaca (baris overview dibuang)',
    upDates: 'Tanggal data: {d}', upExist: '{n} tanggal sudah ada → data lama akan ditimpa (tidak dobel)',
    upUnmapped: 'Agent belum ada di AGENT_MAP (produk kosong): {a}', upHarian: 'Data_Harian akan diisi tanggal {d}',
    upDone: 'Tersimpan: {i} baris baru, {u} ditimpa. Data terakhir {d}.', upHistory: 'Riwayat upload',
    h: { time: 'Waktu', file: 'File', dates: 'Tanggal data', rows: 'Baris', by: 'Oleh', status: 'Status', note: 'Catatan' },
    usersTitle: 'Kelola Akun', syncTitle: 'Sinkron 2 arah dengan sheet USERS',
    syncSub: 'Format sheet: Username | Password | Role | Nama | Agent Name | Status. Tambah/ubah di sheet atau di sini → otomatis sama.',
    openSheet: 'Buka Google Sheet', refresh: 'Muat ulang', newUser: 'Buat akun baru', editUser: 'Ubah akun',
    u: { username: 'Username', name: 'Nama lengkap', password: 'Password (kosong = dibuat otomatis)', passEdit: 'Password baru (kosong = tidak diubah)', role: 'Role', agent: 'Nama agent di data', status: 'Status',
         last: 'Login terakhir', act: 'Aksi', active: 'Aktif', inactive: 'Nonaktif', mustChange: 'wajib ganti password' },
    create: 'Buat akun', save: 'Simpan', edit: 'Edit', reset: 'Reset password', search: 'Cari nama / username',
    tempTitle: 'Password akun', tempMsg: 'Password untuk {u} (juga tersimpan di kolom Password sheet USERS).',
    roleNote: 'ADMIN = semua menu · VIEWER = Dashboard, Produk, Detail Agent (semua agent) · AGENT = Dashboard & Detail Agent (semua agent)',
    close: 'Tutup', copy: 'Salin', copied: 'Disalin',
    setTitle: 'Pengaturan', setNote: 'Klik Edit untuk mengubah. Perubahan langsung tersimpan ke Google Sheet.', stg: { cutBtn: 'Cut off agent', cutTag: 'Cut off', activeTag: 'Aktif', cutTitle: 'Cut off agent', cutHelp: 'Mulai tanggal cut off, agent tidak punya target lagi (target minggu berjalan dihitung sampai hari terakhir aktif). Data & conversion sebelum tanggal itu tetap dihitung. Batalkan: hapus baris "Cut off" di AGENT_MAP.', cutDate: 'Tanggal cut off (hari pertama TIDAK aktif)', cutDateHint: 'Contoh: terakhir kerja Senin 23 Nov → isi Selasa 24 Nov.', cutUser: 'Nonaktifkan juga akun login agent ini', cutSave: 'Cut off', cutNeed: 'Pilih agent dan tanggal.', cutDone: '{a} di-cut off mulai {d}', cutUsersOff: ' · {n} akun dinonaktifkan', now: 'bulan ini', same: 'sama', fromV: 'dari {v}', own: 'Diatur khusus {m}', inherit: 'Mewarisi {m}', inheritInit: 'Nilai awal', editFor: '· simpan = berlaku mulai bulan ini', initial: 'Awal', histTitle: 'Riwayat target per bulan', histNote: 'Sel kuning = berubah dari baris sebelumnya · bulan yang tidak tercantum = sama dengan bulan sebelumnya', monthCol: 'Berlaku mulai', wd: 'minggu / hari', ovEmptyM: 'Tidak ada penyesuaian di {m}. Semua agent memakai target normal.', edit: 'Edit', save: 'Simpan', cancel: 'Batal', add: 'Tambah baris', del: 'Hapus baris', saved: '{k} tersimpan', remapped: ' · produk {n} baris data diperbarui', agent: 'Agent', product: 'Produk', from: 'Berlaku mulai', active: 'Aktif', week: 'Minggu (tgl apa saja, disimpan sbg Senin)', target: 'Target conv/minggu', note: 'Catatan', weekly: 'Target/minggu', daily: 'Target/hari', key: 'Key', value: 'Nilai', ovEmpty: 'Belum ada penyesuaian. Semua agent memakai target normal produknya.', ovHelp: 'Ubah target conversion mingguan untuk agent tertentu, mis. izin/sakit 2 hari → target diturunkan. Berlaku hanya untuk minggu tsb.', mapHelp: 'Agent pindah tim? Tambah baris baru dengan tanggal mulai. Data lama tetap ikut tim lama.', cfgHelp: { TARGET_CALL: 'Target call per agent per hari (First Loan = ticket)', TARGET_CR: 'Target conversion rate (%)', HARI_KERJA_PER_MINGGU: 'Hari kerja per minggu', BOBOT_WL_FL: 'Bobot TL Whitelist & First Loan', BOBOT_EP: 'Bobot TL Early Payment', BOBOT_RL: 'Bobot TL Reloan' } }, month: 'Bulan', customRange: 'Rentang custom',
    remap: 'Hitung ulang Produk di data', remapDone: '{n} baris diperbarui',
    cpTitle: 'Ganti password', cpOld: 'Password lama / sementara', cpNew: 'Password baru (min. 6 karakter)', cpNew2: 'Ulangi password baru',
    cpMismatch: 'Password baru tidak sama', cpDone: 'Password berhasil diganti',
    err: { ERR_EMPTY: 'Isi username dan password.', ERR_BAD_LOGIN: 'Username atau password salah.', ERR_LOCKED: 'Terlalu banyak percobaan. Tunggu 15 menit, atau minta admin mengganti password Anda (langsung bisa login lagi).',
           ERR_INACTIVE: 'Akun nonaktif. Hubungi ADMIN.', ERR_SESSION: 'Sesi berakhir. Silakan masuk lagi.', ERR_FORBIDDEN: 'Anda tidak punya akses ke menu ini.',
           ERR_PASS_SHORT: 'Password minimal 6 karakter.', ERR_BAD_OLD: 'Password lama salah.', ERR_NO_ROWS: 'Tidak ada baris data yang valid di file.',
           ERR_USERNAME: 'Username 3–40 karakter: huruf kecil, angka, titik, - atau _.', ERR_ROLE: 'Role tidak valid.', ERR_EXISTS: 'Username sudah dipakai.',
           ERR_NOT_FOUND: 'Akun tidak ditemukan.', GENERIC: 'Terjadi kesalahan: ' },
    days: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    monthsLong: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
    products: { 'FIRST LOAN': 'First Loan', 'WHITELIST': 'Whitelist', 'EARLY PAYMENT': 'Early Payment', 'RELOAN': 'Reloan', '': 'Belum dipetakan' },
    teams: { WLFL: 'Whitelist & First Loan', EP: 'Early Payment', RL: 'Reloan' }
  },
  EN: {
    appName: 'Kuro Telemarketing', brandShort: 'Telemarketing',
    nav: { dash: 'Dashboard', product: 'Products', agent: 'Agent Detail', upload: 'Upload Data', users: 'Accounts', settings: 'Settings' },
    welcome: 'Welcome back', signinTitle: 'Sign in to Telemarketing', user: 'Username or email', pass: 'Password',
    remember: 'Remember me on this device', forgot: 'Forgot password?', forgotMsg: 'Contact the Telemarketing ADMIN to reset your password.',
    signin: 'Sign in', secure: 'Secure connection · session ends automatically after 6 hours', help: 'Demo: username <b>admin</b> (or supervisor / rani.p), password can be empty.',
    showPass: 'Show password', logout: 'Sign out', light: 'Light mode', dark: 'Dark mode',
    presets: { today: 'Today', yesterday: 'Yesterday', d7: '7 days', week: 'This week', month: 'This month', custom: 'Custom' },
    from: 'From', to: 'To', apply: 'Apply', compare: 'Compare to previous period', allAgents: 'All agents', allProducts: 'All products',
    period: 'Period', workdays: 'working days', comparedTo: 'compared with {r}',
    ch: { title: 'Daily calls vs target', ok: 'Calls ≥ target', low: 'Calls < target', tgt: 'Target for the day', cr: 'Daily conversion rate by product', all: 'Combined', crTgt: 'Target {t}%', zone: 'zone ≥ {t}% (target)',
      how: 'How to read:', howTxt: 'bars = calls per day. <b style="color:var(--good)">Green</b> = calls ≥ that day’s target, <b style="color:#D97706">orange</b> = below target. Dashed line = that day’s target ({tc} per active agent; First Loan = that day’s tickets). Pale colour = outside the selected period.',
      flEmpty: 'No First Loan tickets in this period.', howShort: 'CR = Conv ÷ Tag A&B · First Loan: Tag A&B = Conv ÷ Conversion Rate (from export) · filled dot = hit 25%', howCr: 'One chart per product, all CR = Conv ÷ Tag A&B. First Loan has no Intention A/B in the export, so its Tag A&B is derived from Total Conversion ÷ Conversion Rate. Combined = all products. Light-green zone = CR ≥ {t}%. Filled dot = day on target, hollow dot = below target. Number at top right = period CR.' },
    ins: { cat: { vol: 'Volume', conn: 'Contact', cr: 'Conversion', prod: 'Products', tagb: 'Prospects' }, nBad: 'need attention', nWarn: 'notes', nGood: 'positive', title: 'Analysis & Recommendations', auto: 'Automatic', status: 'Period status:', recTitle: 'Suggested next steps',
      stOk: 'Calls & CR on target. Keep the team’s rhythm.', stCall: 'Calls below target, CR is fine. The main bottleneck is <b>call volume</b>.',
      stCr: 'Calls on target but CR below target. The main bottleneck is <b>{p} conversion</b>.', stBoth: 'Calls & CR below target; the main bottleneck is <b>{p} conversion</b>.',
      volOk: 'Call volume {p}% of target', volOkD: 'Most calls: {a}.', volBad: 'Call volume {p}% of target (−{g})',
      volLow: 'Below daily target: {a}.', inactive: 'No activity in this period: {a}; check attendance.',
      connDown: 'Connectivity down to {a} (was {b})', connUp: 'Connectivity up to {a} (was {b})', connD: 'Connected {c} while calls {k}. {x}', connCheck: 'Check ticket data quality & calling hours.',
      crOk: 'CR {a}, above the {t}% target', crBad: 'CR {a}, below the {t}% target', crLowP: '{p} is lowest: {a} ({c} of {b} Tag A&B).', crLowA: 'Lowest agents: {a}.',
      prodOk: '{p} hit the conversion target', prodOkD: '{a}.', topCr: 'Highest CR: {a}.', prodNone: 'No product has hit its conversion target yet', prodNoneD: 'Closest: {a}.',
      tagB: 'Tag B piling up: {b} vs Tag A {a}', tagBD: 'Many B prospects have not closed yet. The biggest opportunity is Tag B follow-up.',
      rCoach: 'Closing coaching{b} for the {p} team', rCoachB: ' (Tag B)', rAbsen: 'Confirm attendance of {a} & fill TARGET_OVERRIDE if needed', rVol: 'Push {a} to {t} calls/day',
      rConn: 'Check ticket data quality & calling hours', rKeep: 'Keep the rhythm; watch agents with CR below target', up: 'up {v}%', down: 'down {v}%' }, lastData: 'Last data', noData: 'No data yet. An ADMIN needs to upload the export file first.',
    noDataRange: 'No data in this period.',
    dashTitle: 'Team Performance', dashMine: 'My Performance', q1: 'Enough calls?', q2: 'How many connected?', q3: 'How many converted?',
    target: 'target', achieved: 'Achieved', short: 'Short', gap: 'Gap', needMore: '{n} more conversions to reach 25% CR',
    agentDays: '{a} agent-days × {t}', vsPrev: 'vs previous period', connFormula: 'Connectivity = Connect ÷ Calls',
    flSeparate: 'First Loan counted separately: {n} conv ÷ {t} tickets = {cr}%',
    diag: 'Diagnosis', diagOkBad: 'Calls on target, but CR {cr} is below {t}%. Check contact status & the products behind the gap before blaming agents.',
    diagBadOk: 'CR is ≥ {t}%, but calls are {n} short. The bottleneck is call volume.',
    diagBadBad: 'Calls are {n} short and CR {cr} is below {t}%. Fix volume first, then Tag A&B contact quality.',
    diagOk: 'Calls and CR on target. Keep it up.',
    k: { tix: 'Total Tickets', call: 'Total Calls', conn: 'Total Connected', noans: 'No Answer', connR: 'Connectivity Rate', ansR: 'Answer Rate',
         ab: 'Tag A & B', conv: 'Total Conversions', missed: 'Missed Calls' },
    kh: { tix: 'daily tickets summed', call: '1 ticket can have >1 call', conn: 'connected status', noans: 'Calls − Connected', connR: 'Connected ÷ Calls',
          ansR: 'Connected ÷ Tickets', ab: 'A {a} · B {b}{f}', conv: 'all products', missed: 'from export' },
    trend: 'Daily trend · Calls vs target', legendCall: 'Calls (period)', legendCallCtx: 'Calls', legendCR: 'CR %', legendTarget: 'Call target',
    intent: 'Intention A–E', intentNote: 'A & B = CR base · C–E for analysis',
    prodClosing: 'Closing by product', agentsPerf: 'Agent performance', pres: { title: 'Agent status', online: 'online', empty: 'No agent accounts linked yet. Fill the Agent Name column in the USERS sheet.', col: 'Online status', on: 'Online', idle: 'Idle', off: 'Offline', noAcc: 'No account yet', m: '{n} min ago', h: '{n} h ago', y: 'Yesterday', d: '{n} days ago', page: 'Viewing: {p}', idleT: 'Inactive > 5 minutes' },
    c: { agent: 'Agent', product: 'Product', days: 'Active days', tix: 'Tickets', call: 'Calls', avg: 'Avg calls/day', prog: 'Call progress',
         conn: 'Connected', connR: 'Conn. Rate', ab: 'Tag A&B', conv: 'Conv', cr: 'CR', tconv: 'Conv target', kpi: 'KPI', lack: 'Short/Over',
         status: 'Status', A: 'Tag A', B: 'Tag B', C: 'Tag C', D: 'Tag D', E: 'Tag E', date: 'Date', aStatus: 'Agent Status',
         tStatus: 'Task Status', progress: 'Today Progress', abP: 'A/B Prospect', convR: 'Conv. Rate (system)', missed: 'Missed', snap: 'Snapshot Time', agents: 'Agents' },
    st: { cut: 'Cut off {d}', ok: 'On track', vol: 'Low volume', cr: 'Low CR', both: 'Volume & CR', conv: 'Low conv', bothConv: 'Volume & Conv', off: 'Inactive' },
    detail: 'Detail', total: 'TOTAL', noCR: 'no CR',
    prodTitle: 'Performance by Product', tlScore: 'Team Leader Score', tlNote: 'PERFORM = Σ team conversions ÷ Σ team target · END TOTAL = Σ (weight × PERFORM)',
    weight: 'TL weight', score: 'Score', teamKpi: 'Team KPI', teamTotal: 'Team total',
    targetRule: 'Conversion target per Monday–Saturday week; the running week is prorated per working day (daily target). Per-agent overrides in the TARGET_OVERRIDE sheet.',
    agentTitle: 'Agent Detail', pickAgent: 'Choose agent', exportCsv: 'Export CSV', rawTitle: 'Raw daily data · all source columns', rg: { status: 'Status', act: 'Activity', contact: 'Contact', intent: 'Intention', result: 'Result', prog: 'Progress vs {t} calls', sys: 'system', metric: 'Metric', days: 'days', hint: 'Dates run sideways, scroll to see all. Deeper green = higher value.' },
    rank: 'Team CR rank', avgCall: 'Avg calls/day', dailyCall: 'Daily calls vs target', of: 'of',
    upTitle: 'Upload Data', upDrop: 'Drag & drop an .xlsx / .xls file here', upOr: 'or', upPick: 'Choose file',
    upHint: 'TelemarketingDashboard export format · "dashboard" sheet · max 10 MB',
    upSteps: ['Choose file', 'Validate columns', 'Preview & check', 'Save to Sheet'],
    upValid: 'Validation result', upPreview: 'Data preview', upSave: 'Save to Google Sheet', upCancel: 'Cancel',
    upColsOk: 'All required columns found', upColsMissing: 'Missing columns: {c}', upRows: '{n} agent rows read (overview row dropped)',
    upDates: 'Data dates: {d}', upExist: '{n} dates already exist → old rows will be overwritten (no duplicates)',
    upUnmapped: 'Agents not in AGENT_MAP (empty product): {a}', upHarian: 'Data_Harian will hold {d}',
    upDone: 'Saved: {i} new rows, {u} overwritten. Last data {d}.', upHistory: 'Upload history',
    h: { time: 'Time', file: 'File', dates: 'Data dates', rows: 'Rows', by: 'By', status: 'Status', note: 'Note' },
    usersTitle: 'Accounts', syncTitle: 'Two-way sync with the USERS sheet',
    syncSub: 'Sheet format: Username | Password | Role | Name | Agent Name | Status. Add/edit in the sheet or here → always the same.',
    openSheet: 'Open Google Sheet', refresh: 'Reload', newUser: 'Create account', editUser: 'Edit account',
    u: { username: 'Username', name: 'Full name', password: 'Password (empty = auto-generated)', passEdit: 'New password (empty = unchanged)', role: 'Role', agent: 'Agent name in data', status: 'Status',
         last: 'Last login', act: 'Actions', active: 'Active', inactive: 'Inactive', mustChange: 'must change password' },
    create: 'Create account', save: 'Save', edit: 'Edit', reset: 'Reset password', search: 'Search name / username',
    tempTitle: 'Account password', tempMsg: 'Password for {u} (also stored in the Password column of the USERS sheet).',
    roleNote: 'ADMIN = all menus · VIEWER = Dashboard, Products, Agent Detail (all agents) · AGENT = Dashboard & Agent Detail (all agents)',
    close: 'Close', copy: 'Copy', copied: 'Copied',
    setTitle: 'Settings', setNote: 'Click Edit to change. Changes are saved straight to the Google Sheet.', stg: { cutBtn: 'Cut off agent', cutTag: 'Cut off', activeTag: 'Active', cutTitle: 'Cut off agent', cutHelp: 'From the cut-off date the agent has no more target (the current week counts up to the last active day). Data & conversions before that date still count. Undo: delete the "Cut off" row in AGENT_MAP.', cutDate: 'Cut-off date (first day NOT active)', cutDateHint: 'Example: last working day Mon 23 Nov → enter Tue 24 Nov.', cutUser: 'Also deactivate this agent’s login account', cutSave: 'Cut off', cutNeed: 'Choose an agent and a date.', cutDone: '{a} cut off from {d}', cutUsersOff: ' · {n} account(s) deactivated', now: 'this month', same: 'same', fromV: 'from {v}', own: 'Set for {m}', inherit: 'Inherited from {m}', inheritInit: 'Initial value', editFor: '· saving applies from this month', initial: 'Initial', histTitle: 'Monthly target history', histNote: 'Yellow cell = changed from previous row · months not listed = same as the month before', monthCol: 'Effective from', wd: 'week / day', ovEmptyM: 'No adjustments in {m}. All agents use the normal target.', edit: 'Edit', save: 'Save', cancel: 'Cancel', add: 'Add row', del: 'Delete row', saved: '{k} saved', remapped: ' · product updated on {n} data rows', agent: 'Agent', product: 'Product', from: 'Effective from', active: 'Active', week: 'Week (any date, stored as Monday)', target: 'Conv target/week', note: 'Note', weekly: 'Target/week', daily: 'Target/day', key: 'Key', value: 'Value', ovEmpty: 'No adjustments yet. All agents use their product’s normal target.', ovHelp: 'Change the weekly conversion target for a specific agent, e.g. 2 days of leave → lower target. Applies to that week only.', mapHelp: 'Agent moved team? Add a new row with a start date. Older data stays with the old team.', cfgHelp: { TARGET_CALL: 'Call target per agent per day (First Loan = tickets)', TARGET_CR: 'Conversion rate target (%)', HARI_KERJA_PER_MINGGU: 'Working days per week', BOBOT_WL_FL: 'TL weight Whitelist & First Loan', BOBOT_EP: 'TL weight Early Payment', BOBOT_RL: 'TL weight Reloan' } }, month: 'Month', customRange: 'Custom range',
    remap: 'Recalculate Product in data', remapDone: '{n} rows updated',
    cpTitle: 'Change password', cpOld: 'Old / temporary password', cpNew: 'New password (min. 6 characters)', cpNew2: 'Repeat new password',
    cpMismatch: 'New passwords do not match', cpDone: 'Password changed',
    err: { ERR_EMPTY: 'Enter username and password.', ERR_BAD_LOGIN: 'Wrong username or password.', ERR_LOCKED: 'Too many attempts. Wait 15 minutes, or ask the admin to change your password (you can log in right away).',
           ERR_INACTIVE: 'Account inactive. Contact ADMIN.', ERR_SESSION: 'Session ended. Please sign in again.', ERR_FORBIDDEN: 'You do not have access to this menu.',
           ERR_PASS_SHORT: 'Password must be at least 6 characters.', ERR_BAD_OLD: 'Old password is wrong.', ERR_NO_ROWS: 'No valid data rows in the file.',
           ERR_USERNAME: 'Username 3–40 chars: lowercase, digits, dot, - or _.', ERR_ROLE: 'Invalid role.', ERR_EXISTS: 'Username already taken.',
           ERR_NOT_FOUND: 'Account not found.', GENERIC: 'Something went wrong: ' },
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthsLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    products: { 'FIRST LOAN': 'First Loan', 'WHITELIST': 'Whitelist', 'EARLY PAYMENT': 'Early Payment', 'RELOAN': 'Reloan', '': 'Not mapped' },
    teams: { WLFL: 'Whitelist & First Loan', EP: 'Early Payment', RL: 'Reloan' }
  }
};
var TEAMS = [
  { id: 'WLFL', products: ['WHITELIST', 'FIRST LOAN'], w: 'BOBOT_WL_FL' },
  { id: 'EP', products: ['EARLY PAYMENT'], w: 'BOBOT_EP' },
  { id: 'RL', products: ['RELOAN'], w: 'BOBOT_RL' }
];
var REQUIRED = ['Agent Name', 'Tickets Count', 'Outbound Call', 'Total Connectivity', 'Intention A', 'Intention B', 'Intention C',
  'Intention D', 'Intention E', 'Missed Calls', 'Total Conversion', 'Snapshot Time'];

/* ------------------------------ STATE ------------------------------ */
var store = {
  get: function (k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch (e) { return null; } },
  set: function (k, v, persist) { try { (persist ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} },
  del: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
};
/* ---- Notifikasi versi baru ----
   Patokan = versi dari respons server PERTAMA setelah halaman dibuka (pasti versi halaman ini).
   Kalau respons berikutnya membawa versi lain → server sudah di-deploy ulang → tampilkan notifikasi.
   Setelah dimuat ulang, patokan ikut versi baru, jadi notifikasi tidak mungkin berulang. */
var UPD = { base: '', shown: false, url: window.PAGE_URL || '' };
function verCheck(v, url) {
  if (url) UPD.url = url;
  if (!v) return;
  if (!UPD.base) { UPD.base = v; return; }
  if (v === UPD.base || UPD.shown) return;
  UPD.shown = true;
  var L0 = (S.lang === 'EN') ? { t: 'A new version of the system is available.', s: 'Reload to get the latest update.', b: 'Reload now' } : { t: 'Versi baru sistem tersedia.', s: 'Muat ulang agar memakai pembaruan terbaru.', b: 'Muat ulang sekarang' };
  var el = document.createElement('div'); el.className = 'updbar'; el.setAttribute('role', 'alert');
  el.innerHTML = '<span class="updic">' + ic('sync', 18) + '</span><div><b>' + L0.t + '</b><span>' + L0.s + '</span></div>' +
    '<a class="btn primary" target="_top" href="' + esc(UPD.url || '#') + '" data-act="updReload">' + L0.b + '</a>';
  document.body.appendChild(el);
}
var S = {
  lang: store.get('kltm_lang') || 'ID', theme: store.get('kltm_theme') || 'light',
  token: store.get('kltm_token'), user: null, boot: null, view: 'dash',
  f: { preset: 'month', from: '', to: '', compare: true, agent: '', product: '' },
  rows: [], prevRows: [], ctxRows: [], detailAgent: '', up: null, users: null, userQ: '', log: null
};
function L() { return T[S.lang]; }
function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var NF = function () { return S.lang === 'ID' ? 'id-ID' : 'en-US'; };
function n0(v) { return Math.round(v || 0).toLocaleString(NF()); }
function n1(v) { return (v || 0).toLocaleString(NF(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
function pc(a, b) { return b ? n1(a / b * 100) + '%' : '—'; }
function title(s) { return String(s).toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }

/* ------------------------------ DATES ------------------------------ */
function d2(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
function s2(d) { return d.toISOString().slice(0, 10); }
function addD(s, n) { var d = d2(s); d.setUTCDate(d.getUTCDate() + n); return s2(d); }
function dow(s) { return d2(s).getUTCDay(); }
function monday(s) { var w = dow(s); return addD(s, w === 0 ? -6 : 1 - w); }
function diffD(a, b) { return Math.round((d2(b) - d2(a)) / 864e5); }
function dd(s) { var p = s.split('-'); return (+p[2]) + ' ' + L().months[+p[1] - 1]; }
function ddy(s) { return dd(s) + ' ' + s.slice(0, 4); }
function workdaysIn(a, b) { var n = 0; for (var s = a; s <= b; s = addD(s, 1)) if (dow(s) !== 0) n++; return n; }

/* ------------------------------ API ------------------------------ */
function api(fn) {
  var args = Array.prototype.slice.call(arguments, 1);
  return new Promise(function (res, rej) {
    var tries = 0;
    (function go() {
      google.script.run.withSuccessHandler(res).withFailureHandler(function (e) {
        var m = (e && e.message) || String(e);
        // server sibuk (batas eksekusi bersamaan) → coba ulang otomatis
        if (/too many|simultaneous|Service invoked|Rate Limit|busy|Lock/i.test(m) && tries < 3) { tries++; return setTimeout(go, 800 * tries + Math.random() * 1200); }
        if (/Script function|Fungsi skrip/i.test(m) && !/ERR_/.test(m)) setTimeout(presPing, 500); // fungsi lama hilang → cek versi
        var code = (m.match(/ERR_[A-Z_]+/) || [])[0];
        if (code === 'ERR_SESSION') { logout(true); }
        rej({ code: code, msg: m });
      })[fn].apply(null, args);
    })();
  });
}

/* ------------------------------ STATUS ONLINE ------------------------------ */
var PRES = { timer: null, lastAct: Date.now(), lastPing: 0, loaded: false, map: {} };
function presStart() {
  presStop();
  setTimeout(presPing, 1500 + Math.random() * 3000);
  PRES.timer = setInterval(function () { if (!document.hidden) presPing(); }, 90000 + Math.floor(Math.random() * 15000));
}
function presStop() { S.presOpen = false; if (PRES.timer) clearInterval(PRES.timer); PRES.timer = null; PRES.loaded = false; PRES.map = {}; }
function presPing() {
  if (!S.token || !S.user) return;
  PRES.lastPing = Date.now();
  api('apiPing', S.token, S.view, Date.now() - PRES.lastAct > 300000).then(presApply).catch(function () {});
}
function presApply(r) {
  verCheck(r.ver, r.appUrl);
  var m = {};
  (r.users || []).forEach(function (u) {
    if (!u[1]) return;
    var age = r.now - u[3], st = u[3] && age < 240000 ? (u[4] ? 'idle' : 'on') : 'off';
    var last = u[3] || 0;
    if (u[6]) { var t = Date.parse(u[6].replace(' ', 'T') + '+07:00'); if (t > last) last = t; }
    var prev = m[u[1]];
    var rank = { on: 3, idle: 2, off: 1 };
    if (!prev || rank[st] > rank[prev.st] || (st === prev.st && last > prev.last)) m[u[1]] = { st: st, last: last, now: r.now, page: u[5] };
  });
  PRES.map = m; PRES.loaded = true;
  document.querySelectorAll('[data-pres]').forEach(function (el) { el.innerHTML = presPill(el.getAttribute('data-pres')); });
  document.querySelectorAll('[data-presdot]').forEach(function (el) { el.className = 'pdot ' + presSt(el.getAttribute('data-presdot')); });
  presChipRefresh();
}
function presList() {
  var rank = { on: 0, idle: 1, off: 2 };
  var team = null;
  if (S.user && S.user.role === 'AGENT') { team = {}; (S.cache || []).forEach(function (r) { team[r[1]] = 1; }); }
  return Object.keys(PRES.map).filter(function (k) { return !team || team[k]; }).map(function (k) { return { ag: k, p: PRES.map[k] }; })
    .sort(function (a, b) { return rank[a.p.st] - rank[b.p.st] || b.p.last - a.p.last || a.ag.localeCompare(b.ag); });
}
function presChip() {
  var P = L().pres, list = presList(), on = list.filter(function (x) { return x.p.st !== 'off'; });
  var avs = on.slice(0, 3).map(function (x) { return '<span class="pav sm" style="background:' + avColor(x.ag) + '">' + esc(initials(title(x.ag))) + '<i class="pdot ' + x.p.st + '"></i></span>'; }).join('');
  var nOn = list.filter(function (x) { return x.p.st === 'on'; }).length;
  var btn = '<button type="button" class="pchip" data-act="presToggle" aria-expanded="' + (S.presOpen ? 'true' : 'false') + '" title="' + P.title + '">' +
    (avs ? '<span class="pstack">' + avs + '</span>' : '') + '<span class="ppl pon">● ' + (PRES.loaded ? nOn + ' / ' + list.length : '...') + ' ' + P.online + '</span><span class="pcar">▾</span></button>';
  if (!S.presOpen) return btn;
  var rows = list.length ? list.map(function (x) {
    return '<div class="pli"><span class="pav" style="background:' + avColor(x.ag) + '">' + esc(initials(title(x.ag))) + '<i class="pdot ' + x.p.st + '"></i></span><span class="pnm">' + esc(title(x.ag)) + '</span>' + presPill(x.ag) + '</div>';
  }).join('') : '<div class="muted" style="font-size:12px;padding:8px 2px">' + (PRES.loaded ? P.empty : '...') + '</div>';
  return btn + '<div class="ppop" role="dialog" aria-label="' + P.title + '"><div class="row between" style="margin-bottom:4px"><b>' + P.title + '</b><span class="ppl pon">' + nOn + ' / ' + list.length + '</span></div><div class="pscroll">' + rows + '</div></div>';
}
function presChipRefresh() { document.querySelectorAll('[data-preschip]').forEach(function (el) { el.innerHTML = presChip(); }); }
function presSt(ag) { var p = PRES.map[ag]; return p ? p.st : 'none'; }
function presAgo(p) {
  var P = L().pres; if (!p.last) return P.off;
  var mins = Math.max(1, Math.round((p.now - p.last) / 60000));
  if (mins < 60) return fmt(P.m, { n: mins });
  if (mins < 1440) return fmt(P.h, { n: Math.round(mins / 60) });
  var d = Math.round(mins / 1440); return d === 1 ? P.y : fmt(P.d, { n: d });
}
function presPill(ag) {
  var P = L().pres;
  if (!PRES.loaded) return '<span class="ppl pnone">...</span>';
  var p = PRES.map[ag];
  if (!p) return '<span class="ppl pnone" title="' + P.noAcc + '">—</span>';
  var pages = L().nav || {};
  if (p.st === 'on') return '<span class="ppl pon" title="' + esc(fmt(P.page, { p: pages[p.page] || p.page || '-' })) + '">● ' + P.on + '</span>';
  if (p.st === 'idle') return '<span class="ppl pidle" title="' + P.idleT + '">● ' + P.idle + '</span>';
  return '<span class="ppl poff">● ' + presAgo(p) + '</span>';
}
function initials(n) { var w = String(n).trim().split(/\s+/); return ((w[0] || '')[0] || '') + ((w[1] || '')[0] || ''); }
function avColor(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return 'hsl(' + h + ',70%,84%)'; }
['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(function (ev) {
  document.addEventListener(ev, function () {
    var wasIdle = Date.now() - PRES.lastAct > 300000; PRES.lastAct = Date.now();
    if (wasIdle && Date.now() - PRES.lastPing > 30000) presPing();
  }, { passive: true });
});
document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - PRES.lastPing > 60000) presPing(); });
function errText(e) { var E = L().err; if (e && e.msg && /ERR_INPUT: /.test(e.msg)) return e.msg.split('ERR_INPUT: ')[1]; return (e && e.code && E[e.code]) || (E.GENERIC + ((e && e.msg) || e)); }
var busyN = 0;
function busy(on) { busyN = Math.max(0, busyN + (on ? 1 : -1)); document.getElementById('loading').classList.toggle('hidden', busyN === 0); }
var toastT;
function toast(msg) { var el = document.getElementById('toast'); el.textContent = msg; el.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.add('hidden'); }, 4200); }

/* ------------------------------ ICONS ------------------------------ */
var IC = {
  expand: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  shrink: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
  check: '<path d="M5 12l5 5 9-10"/>', warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', sync: '<path d="M20 11a8 8 0 00-14-4L4 9M4 13a8 8 0 0014 4l2-2"/><path d="M4 4v5h5M20 20v-5h-5"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z"/>', up: '<path d="M7 17L17 7M9 7h8v8"/>', down: '<path d="M7 7l10 10M17 9v8H9"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
};
function ic(n, s) { return '<svg aria-hidden="true" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="flex:none">' + IC[n] + '</svg>'; }
function pill(t, k) { return '<span class="pill ' + k + '">' + esc(t) + '</span>'; }
function bar(p, color) { return '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, p)).toFixed(1) + '%;background:' + (color || 'var(--ac)') + '"></i></div>'; }

/* ------------------------------ THEME / LANG / CLOCK ------------------------------ */
function applyTheme() { document.documentElement.setAttribute('data-theme', S.theme); document.documentElement.lang = S.lang.toLowerCase(); }
function langSeg() { return '<div class="seg" role="group" aria-label="Language"><button type="button" data-act="lang" data-v="ID" class="' + (S.lang === 'ID' ? 'on' : '') + '">ID</button><button type="button" data-act="lang" data-v="EN" class="' + (S.lang === 'EN' ? 'on' : '') + '">EN</button></div>'; }
function themeSeg() { return '<div class="seg" role="group" aria-label="Theme"><button type="button" data-act="theme" data-v="light" aria-label="' + L().light + '" class="' + (S.theme === 'light' ? 'on' : '') + '">' + ic('sun', 15) + '</button><button type="button" data-act="theme" data-v="dark" aria-label="' + L().dark + '" class="' + (S.theme === 'dark' ? 'on' : '') + '">' + ic('moon', 15) + '</button></div>'; }
function nowParts() {
  var d = new Date();
  var time = d.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour12: false });
  var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  var w = L().days[dow(p)];
  return { time: time, date: w + ', ' + ddy(p) };
}
function tick() {
  var p = nowParts();
  document.querySelectorAll('[data-clock-time]').forEach(function (e) { e.textContent = p.time; });
  document.querySelectorAll('[data-clock-date]').forEach(function (e) { e.textContent = p.date; });
}
setInterval(tick, 1000);

/* ------------------------------ DOMAIN ------------------------------ */
// Nilai config/target berlaku per bulan (riwayat). Bulan tanpa perubahan mewarisi bulan sebelumnya.
function histAt(list, match, d) {
  var m = String(d || new Date().toISOString()).slice(0, 7), best = null;
  (list || []).forEach(function (x) { if (match(x) && (x.m || '') <= m && (!best || (x.m || '') >= (best.m || ''))) best = x; });
  return best;
}
function cfgAt(k, d) { var h = histAt(S.boot.configHist, function (x) { return x.k === k; }, d); return Number(h ? h.v : S.boot.config[k]); }
function tgtAt(p, d) { var h = histAt(S.boot.targetsHist, function (x) { return x.p === p; }, d); return h ? { weekly: h.weekly, daily: h.daily } : S.boot.targets[p]; }
function cfg(k) { return cfgAt(k, S.f && S.f.to); }
/** Agent aktif di tanggal tsb? (baris AGENT_MAP terakhir yang berlaku; Aktif = N → cut off). */
function activeOn(agent, date) {
  var best = null;
  S.boot.agentMap.forEach(function (m) { if (m.agent === agent && m.from <= date && (!best || m.from > best.from)) best = m; });
  return best ? best.active : true;
}
/** Tanggal cut off yang berlaku di `date` (hari pertama tidak aktif), '' bila aktif. */
function cutoffOf(agent, date) {
  var best = null;
  S.boot.agentMap.forEach(function (m) { if (m.agent === agent && m.from <= date && (!best || m.from > best.from)) best = m; });
  return best && !best.active ? best.from : '';
}
function prodOf(agent, date) {
  var best = null;
  S.boot.agentMap.forEach(function (m) { if (m.agent === agent && m.from <= date && (!best || m.from > best.from)) best = m; });
  return best ? best.product : '';
}
// r[20] = Tag A&B untuk CR. Bila Intention A/B kosong (First Loan), dihitung balik: Total Conversion ÷ Conversion Rate.
function abFix(r) {
  var ab = (r[12] || 0) + (r[13] || 0), rate = +r[10] || 0;
  if (rate > 1) rate = rate / 100;
  if (!ab && rate > 0 && r[18] > 0) ab = Math.round(r[18] / rate);
  r[20] = ab; return r;
}
// Target call per baris (hari × agent): First Loan = jumlah ticket hari itu, produk lain = TARGET_CALL. Hari tanpa call = tidak aktif.
function rowTC(r) { if (!(r[6] > 0)) return 0; return rowProd(r) === 'FIRST LOAN' ? (r[5] || 0) : cfgAt('TARGET_CALL', r[0]); }
function rowProd(r) { return r[2] || prodOf(r[1], r[0]); }
function flCR(t) { return t.tix ? t.conv / t.tix * 100 : null; } // First Loan: Conv ÷ Ticket
function flTxt(t) { var v = flCR(t); return v == null ? '—' : '<span title="Conv ÷ Ticket" style="color:var(--mu);font-weight:600">' + n1(v) + '%</span>'; }
function useCR(p) { return true; } // semua produk pakai CR = Conv ÷ Tag A&B (First Loan: A&B hitung balik)
function teamOf(p) { for (var i = 0; i < TEAMS.length; i++) if (TEAMS[i].products.indexOf(p) >= 0) return TEAMS[i]; return null; }

/** Target conversion agent untuk periode [a,b]: per minggu Sen–Sab; minggu penuh = mingguan, sebagian = min(mingguan, harian × hari kerja). */
function targetConv(agent, a, b) {
  var tot = 0;
  for (var m = monday(a); m <= b; m = addD(m, 7)) {
    var sat = addD(m, 5), lo = a > m ? a : m, hi = b < sat ? b : sat;
    if (lo > hi) continue;
    // hari kerja (Sen–Sab) dalam rentang yang agent-nya aktif (belum cut off)
    var act = [], all = 0;
    for (var d = lo; d <= hi; d = addD(d, 1)) { if (dow(d) === 0) continue; all++; if (activeOn(agent, d)) act.push(d); }
    if (!act.length) continue;
    var p = prodOf(agent, act[0]), tg = tgtAt(p, act[0]);
    if (!tg) continue;
    var ov = null;
    S.boot.overrides.forEach(function (o) { if (o.agent === agent && o.week === m) ov = o; });
    var weekly = ov ? ov.target : tg.weekly;
    var full = lo === m && hi === sat && act.length === all;
    tot += full ? weekly : Math.min(weekly, (ov ? weekly / 6 : tg.daily) * act.length);
  }
  return tot;
}

function agg(rows) {
  var t = { tix: 0, call: 0, conn: 0, A: 0, B: 0, C: 0, D: 0, E: 0, miss: 0, conv: 0, convCR: 0, abCR: 0, convFL: 0, tixFL: 0, ad: 0, tcall: 0, agents: {} };
  rows.forEach(function (r) {
    t.tix += r[5]; t.call += r[6]; t.conn += r[11]; t.A += r[12]; t.B += r[13]; t.C += r[14]; t.D += r[15]; t.E += r[16]; t.miss += r[17]; t.conv += r[18];
    if (useCR(rowProd(r))) { t.convCR += r[18]; t.abCR += r[20]; } else { t.convFL += r[18]; t.tixFL += r[5]; }
    if (r[6] > 0) t.ad++; t.tcall += rowTC(r); if (r[6] > 0 && rowProd(r) === 'FIRST LOAN') t.flDays = (t.flDays || 0) + 1;
    t.agents[r[1]] = 1;
  });
  t.ab = t.abCR; t.cr = t.abCR ? t.convCR / t.abCR * 100 : 0;
  return t;
}
function byAgent(rows) {
  var o = {};
  rows.forEach(function (r) { (o[r[1]] = o[r[1]] || []).push(r); });
  return o;
}
function filtered(rows) {
  return rows.filter(function (r) {
    if (S.user && S.user.role === 'AGENT' && S.view === 'dash') { if (r[1] !== S.user.agent) return false; }
    else if (S.f.agent && r[1] !== S.f.agent) return false;
    if (S.f.product && rowProd(r) !== S.f.product) return false;
    return true;
  });
}

/* ------------------------------ PERIOD ------------------------------ */
function computeRange() {
  var max = S.boot.range.max, f = S.f;
  if (!max) return;
  if (!f.from || !f.to) { f.from = max.slice(0, 8) + '01'; f.to = max; }
}
function prevRange() {
  var len = diffD(S.f.from, S.f.to) + 1;
  if (S.f.from.slice(8) === '01' && S.f.from.slice(0, 7) === S.f.to.slice(0, 7)) { var d = d2(S.f.from); d.setUTCMonth(d.getUTCMonth() - 1); var pf = s2(d); return { from: pf, to: addD(pf, diffD(S.f.from, S.f.to)) }; }
  if (len <= 7) return { from: addD(S.f.from, -7), to: addD(S.f.to, -7) }; // hari yang sama minggu lalu
  return { from: addD(S.f.from, -len), to: addD(S.f.from, -1) };
}
/** Data diambil SEKALI dari server lalu disimpan di memori; ganti filter = instan tanpa request. */
function sliceData() {
  var all = S.cache || [], pr = prevRange();
  var ctxFrom = diffD(S.f.from, S.f.to) < 13 ? addD(S.f.to, -20) : S.f.from;
  S.all = all.filter(function (r) { return r[0] <= S.f.to; });
  S.rows = all.filter(function (r) { return r[0] >= S.f.from && r[0] <= S.f.to; });
  S.prevRows = all.filter(function (r) { return r[0] >= pr.from && r[0] <= pr.to; });
  S.ctxRows = all.filter(function (r) { return r[0] >= ctxFrom && r[0] <= S.f.to; });
}
function loadData(force) {
  computeRange();
  if (!S.boot.range.max) { S.cache = []; S.all = []; S.rows = []; S.prevRows = []; S.ctxRows = []; return Promise.resolve(); }
  if (S.cache && !force) { sliceData(); return Promise.resolve(); }
  busy(true);
  return api('apiGetData', S.token, '', '').then(function (all) {
    busy(false); all.forEach(abFix); S.cache = all; sliceData();
  }).catch(function (e) { busy(false); toast(errText(e)); });
}

/* ------------------------------ LAYOUT ------------------------------ */
function navItems() {
  var r = S.user.role, all = ['dash', 'product', 'agent', 'upload', 'users', 'settings'];
  if (r === 'AGENT') return ['dash', 'product', 'agent'];
  if (r === 'VIEWER' || r === 'SUPERVISOR') return ['dash', 'product', 'agent'];
  return all;
}
function shell(inner) {
  var Lx = L();
  var nav = navItems().map(function (v) { return '<a href="#" class="nl ' + (S.view === v ? 'on' : '') + '" data-act="go" data-v="' + v + '">' + Lx.nav[v] + '</a>'; }).join('');
  return '<div class="bgfx" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div><nav class="nav" aria-label="Menu"><span class="brand"><img src="' + PG_LOGO + '" alt="Kuro Loop">' + Lx.appName + '</span><div class="row" style="gap:4px">' + nav + '</div></nav><main>' + inner + '</main>';
}
function topbar(h1, crumb) {
  var Lx = L(), u = S.user;
  var up = '';
  var ini = String(u.name || u.username).split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase();
  return '<div class="row between topbar"><div><div class="muted" style="font-size:12px">' + esc(crumb) + '</div><h1>' + esc(h1) + '</h1></div>' +
    '<div class="row"><div class="pchipw" data-preschip>' + presChip() + '</div><div class="clock">' + ic('clock', 18) + '<div style="display:flex;flex-direction:column;line-height:1.15"><b class="mono" data-clock-time>--:--:--</b><span class="muted" style="font-size:11px"><span data-clock-date></span> · WIB</span></div></div>' +
    langSeg() + themeSeg() + up +
    '<div class="row" style="gap:8px"><span class="avatar">' + esc(ini) + '</span><div style="display:flex;flex-direction:column;line-height:1.2"><b style="font-size:13px">' + esc(u.name) + '</b><span class="muted" style="font-size:11px">' + esc(u.role) + '</span></div>' +
    '<button type="button" class="btn sm" data-act="chpass" aria-label="' + Lx.cpTitle + '" title="' + Lx.cpTitle + '">' + ic('lock', 15) + '</button>' +
    '<button type="button" class="btn sm" data-act="logout" aria-label="' + Lx.logout + '" title="' + Lx.logout + '">' + ic('logout', 15) + '</button></div></div></div>';
}
function filterBar(opts) {
  opts = opts || {};
  var Lx = L(), f = S.f, r = S.boot.range;
  var agents = Object.keys(byAgent(S.all || [])).sort();
  var agSel = opts.noAgent ? '' : '<select class="input" style="width:auto;min-height:42px;min-width:150px" data-act="fAgent" aria-label="Agent"><option value="">' + Lx.allAgents + '</option>' +
    agents.map(function (a) { return '<option value="' + esc(a) + '"' + (f.agent === a ? ' selected' : '') + '>' + esc(title(a)) + '</option>'; }).join('') + '</select>';
  var prSel = opts.noProduct ? '' : '<select class="input" style="width:auto;min-height:42px;min-width:140px" data-act="fProduct" aria-label="Product"><option value="">' + Lx.allProducts + '</option>' +
    ['FIRST LOAN', 'WHITELIST', 'EARLY PAYMENT', 'RELOAN'].map(function (p) { return '<option value="' + p + '"' + (f.product === p ? ' selected' : '') + '>' + Lx.products[p] + '</option>'; }).join('') + '</select>';
  var pr = f.from ? prevRange() : null;
  var info = f.from ? workdaysIn(f.from, f.to) + ' ' + Lx.workdays + (opts.noCompare ? '' : ' · ' + fmt(Lx.comparedTo, { r: dd(pr.from) + (pr.to !== pr.from ? '–' + dd(pr.to) : '') })) : '';
  var date = function (id, v) { return '<label class="datebox">' + ic('cal', 16) + '<input id="' + id + '" type="date" value="' + v + '" min="' + r.min + '" max="' + r.max + '" aria-label="' + (id === 'fFrom' ? Lx.from : Lx.to) + '"></label>'; };
  var mOpts = '', curM = '';
  if (r.min && r.max) {
    for (var y = +r.max.slice(0, 4), m = +r.max.slice(5, 7); y > +r.min.slice(0, 4) || (y === +r.min.slice(0, 4) && m >= +r.min.slice(5, 7)); m--) {
      if (m < 1) { m = 12; y--; continue; }
      var key = y + '-' + ('0' + m).slice(-2), first = key + '-01', last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
      var isSel = (f.from === first || f.from === r.min && r.min.slice(0, 7) === key) && (f.to === last || f.to === r.max && r.max.slice(0, 7) === key);
      if (isSel) curM = key;
      mOpts += '<option value="' + key + '"' + (isSel ? ' selected' : '') + '>' + Lx.months[m - 1] + ' ' + y + '</option>';
    }
  }
  var mSel = '<label class="datebox">' + ic('cal', 16) + '<select class="msel" data-act="fMonth" aria-label="' + Lx.month + '">' + (curM ? '' : '<option value="" selected>' + Lx.customRange + '</option>') + mOpts + '</select></label>';
  return '<div class="card" style="padding:12px 16px"><div class="row between"><div class="row" style="gap:10px"><b style="font-size:13px">' + Lx.month + '</b>' + mSel + '<b style="font-size:13px;margin-left:6px">' + Lx.period + '</b>' + date('fFrom', f.from) + '<span class="muted">–</span>' + date('fTo', f.to) +
    '<span class="muted" style="font-size:12px;line-height:1.4">' + info + '<br>' + Lx.lastData + ': ' + (r.max ? ddy(r.max) : '—') + '</span></div><div class="row">' + agSel + prSel + (opts.noPpt || S.user.role === 'AGENT' ? '' : '<button type="button" class="btn primary" data-act="pptOpen">' + ic('file', 16) + P().btn + '</button>') + '</div></div></div>';
}

/* ------------------------------ VIEWS ------------------------------ */
function render() {
  applyTheme();
  var app = document.getElementById('app');
  if (!S.user) { app.innerHTML = viewLogin(); tick(); return; }
  var v = S.view, html;
  if (navItems().indexOf(v) < 0) v = S.view = 'dash';
  if (v === 'dash') html = viewDash();
  else if (v === 'product') html = viewProduct();
  else if (v === 'agent') html = viewAgent();
  else if (v === 'upload') html = viewUpload();
  else if (v === 'users') html = viewUsers();
  else html = viewSettings();
  var viewChanged = S._lastView !== v;
  S._lastView = v;
  app.innerHTML = shell(html) + (S.modal || '');
  tick();
  fsDecorate();
  fx(viewChanged);
}

/* ------------------------------ FULLSCREEN TABEL ------------------------------ */
// Tombol Fullscreen otomatis di setiap kartu yang berisi tabel. Kartu dibuka sebagai layar penuh (overlay) — Esc untuk keluar.
function fsKey(card) { var h = card.querySelector('h3'); return S.view + '|' + (h ? h.textContent.trim() : ''); }
function fsDecorate() {
  var lab = S.lang === 'EN' ? { on: 'Fullscreen', off: 'Exit' } : { on: 'Fullscreen', off: 'Keluar' };
  var open = false, portal = null;
  document.querySelectorAll('body > .card.fscard').forEach(function (n) { n.remove(); });
  document.querySelectorAll('#app .card').forEach(function (card) {
    if (!card.querySelector('table') || card.closest('.modal')) return;
    var head = card.querySelector('h3'); if (!head) return;
    var bar = head.closest('.row.between');
    var isOn = S.fsKey && fsKey(card) === S.fsKey;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'fsbtn'; btn.setAttribute('data-act', 'fsToggle');
    btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    btn.innerHTML = ic(isOn ? 'shrink' : 'expand', 14) + '<span>' + (isOn ? lab.off : lab.on) + '</span>';
    if (bar) { var tail = bar.lastElementChild; if (tail && tail !== head && !tail.contains(head) && tail.classList.contains('row')) tail.insertBefore(btn, tail.firstChild); else bar.appendChild(btn); }
    else { var w = document.createElement('div'); w.className = 'row between'; head.parentNode.insertBefore(w, head); w.appendChild(head); w.appendChild(btn); }
    if (isOn) { card.classList.add('fscard'); open = true; portal = card; }
  });
  if (portal) { var ph = document.createElement('div'); ph.className = 'card fsph'; ph.style.height = portal.offsetHeight + 'px'; portal.parentNode.insertBefore(ph, portal); document.body.appendChild(portal); portal.scrollTop = 0; }
  document.body.classList.toggle('fs-open', open);
  if (!open) S.fsKey = null;
}

/* ------------------------------ EFFECTS ------------------------------ */
var reduceMotion = false;
try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
S._cu = {};
function parseNum(txt) {
  var m = String(txt).trim().match(/^([^\d\-]*)(-?[\d.,]+)(.*)$/);
  if (!m) return null;
  var raw = m[2], dec = S.lang === 'ID' ? ',' : '.', th = S.lang === 'ID' ? '.' : ',';
  var digits = raw.split(dec)[1];
  var n = Number(raw.split(th).join('').replace(dec, '.'));
  if (isNaN(n)) return null;
  return { pre: m[1], n: n, suf: m[3], d: digits ? digits.length : 0 };
}
function fx(full) {
  var main = document.querySelector('main');
  if (!main) return;
  main.classList.add(full ? 'fx-enter' : 'fx-soft');
  Array.prototype.forEach.call(main.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 12)); });
  document.querySelectorAll('.chart').forEach(function (ch) {
    Array.prototype.forEach.call(ch.children, function (c, i) { c.style.setProperty('--d', i); });
  });
  if (reduceMotion) return;
  var els = document.querySelectorAll('main .val');
  var next = {};
  els.forEach(function (el, idx) {
    var p = parseNum(el.textContent); if (!p) return;
    var key = S._lastView + ':' + idx, from = full ? 0 : (S._cu[key] == null ? 0 : S._cu[key]);
    next[key] = p.n;
    if (from === p.n) return;
    var t0 = performance.now(), dur = 700;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = from + (p.n - from) * e;
      el.textContent = p.pre + v.toLocaleString(NF(), { minimumFractionDigits: p.d, maximumFractionDigits: p.d }) + p.suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  });
  S._cu = next;
}

/* ---------- LOGIN ---------- */
function viewLogin() {
  var Lx = L();
  return '<div class="login"><section class="left" aria-label="Kuro Loop"><div class="orb"><img src="' + PG_LOGO + '" alt="Logo Kuro Loop"></div>' +
    '<div><div class="eb">Kuro Loop</div><h2>' + Lx.brandShort + '</h2></div></section>' +
    '<section class="right"><div class="row between"><div class="row muted" style="gap:8px;font-size:12px">' + ic('clock', 16) + '<b class="mono" style="color:var(--tx)" data-clock-time></b><span data-clock-date></span> · WIB</div><div class="row" style="gap:8px">' + langSeg() + themeSeg() + '</div></div>' +
    '<form id="loginForm" novalidate><div><div style="font-weight:600;color:var(--ac);margin-bottom:6px">' + Lx.welcome + '</div><h1>' + Lx.signinTitle + '</h1></div>' +
    '<div class="field"><label for="lu">' + Lx.user + '</label><div class="inwrap">' + ic('user') + '<input id="lu" autocomplete="username" placeholder="admin"></div></div>' +
    '<div class="field"><label for="lp">' + Lx.pass + '</label><div class="inwrap">' + ic('lock') + '<input id="lp" type="password" autocomplete="current-password"><button type="button" class="iconbtn" data-act="togglePass" aria-label="' + Lx.showPass + '">' + ic('eye') + '</button></div></div>' +
    '<div class="row between" style="font-size:13px"><label class="row" style="gap:8px"><input id="lr" type="checkbox" checked style="width:18px;height:18px;accent-color:var(--ac)">' + Lx.remember + '</label><a href="#" data-act="forgot" style="font-weight:600;text-decoration:none">' + Lx.forgot + '</a></div>' +
    '<div id="loginErr" class="err" role="alert"></div>' +
    '<button type="submit" class="big">' + Lx.signin + ic('arrow') + '</button>' +
    '<div class="row muted" style="align-items:flex-start;gap:10px;padding:12px 14px;border-radius:12px;background:var(--sf2);border:1px solid var(--bd);font-size:12px;line-height:1.5">' + ic('lock', 16) + '<span>' + Lx.secure + '<br>' + Lx.help + '</span></div></form>' +
    '<div class="row between muted" style="font-size:12px"><span>© ' + new Date().getFullYear() + ' Kuro Loop · Telemarketing (demo) · v1.0</span><span class="row" style="gap:8px;font-weight:700;color:var(--tx)"><img src="' + PG_LOGO + '" alt="" style="height:32px">Kuro Loop</span></div></section></div>';
}

/* ---------- DASHBOARD ---------- */
function delta(cur, prev, invert) {
  if (!S.f.compare || !prev) return '';
  var d = (cur - prev) / prev * 100, up = d >= 0;
  return '<span style="color:' + ((up !== !!invert) ? 'var(--good)' : 'var(--bad)') + '">' + (up ? '▲ ' : '▼ ') + n1(Math.abs(d)) + '%</span> <span class="muted">' + L().vsPrev + '</span>';
}
function viewDash() {
  var Lx = L();
  var head = topbar(S.user.role === 'AGENT' ? Lx.dashMine : Lx.dashTitle, 'Dashboard · Closing Conversion') + filterBar(S.user.role === 'AGENT' ? { noAgent: true, noProduct: true, noPpt: true } : undefined);
  if (!S.boot.range.max) return head + '<div class="card">' + Lx.noData + '</div>';
  var rows = filtered(S.rows), prev = filtered(S.prevRows);
  if (!rows.length) return head + '<div class="card">' + Lx.noDataRange + '</div>';
  var t = agg(rows), p = agg(prev), TR = cfg('TARGET_CR');
  var okCall = t.call >= t.tcall, okCR = t.cr >= TR;
  var need = Math.max(0, Math.ceil(t.abCR * TR / 100) - t.convCR);
  var q = [
    { t: Lx.q1, v: n0(t.call), sub: '/ ' + n0(t.tcall) + ' ' + Lx.target, b: okCall ? pill(Lx.achieved, 'good') : pill(Lx.short + ' ' + n0(t.tcall - t.call), 'bad'),
      p: t.tcall ? t.call / t.tcall * 100 : 0, c: okCall ? 'var(--good)' : 'var(--ac)', n: t.flDays && t.flDays === t.ad ? fmt(Lx.agentDays, { a: t.ad, t: 'ticket' }) : fmt(Lx.agentDays, { a: t.ad, t: n0(cfg('TARGET_CALL')) }) + (t.flDays ? ' · FL = ticket' : ''), d: delta(t.call, p.call) },
    { t: Lx.q2, v: n0(t.conn), sub: pc(t.conn, t.call), b: pill(Lx.k.noans + ' ' + n0(t.call - t.conn), 'info'), p: t.call ? t.conn / t.call * 500 : 0, c: 'var(--ac)', n: Lx.connFormula, d: delta(t.conn, p.conn) },
    { t: Lx.q3, v: t.abCR ? n1(t.cr) + '%' : '—', sub: n0(t.convCR) + ' / ' + n0(t.abCR) + ' Tag A&B', b: okCR ? pill('≥ ' + TR + '%', 'good') : pill(Lx.gap + ' ' + n1(TR - t.cr) + '%', 'bad'),
      p: t.cr / TR * 100, c: okCR ? 'var(--good)' : 'var(--ac2)', n: (need ? fmt(Lx.needMore, { n: need }) : '') + (t.convFL ? (need ? ' · ' : '') + fmt(Lx.flSeparate, { n: n0(t.convFL), t: n0(t.tixFL), cr: t.tixFL ? n1(t.convFL / t.tixFL * 100) : '0' }) : ''), d: delta(t.cr, p.cr) }
  ];
  var qh = '<div class="grid g3">' + q.map(function (x, i) {
    return '<div class="card q"><div class="row between"><span class="muted" style="font-size:13px;font-weight:600">' + (i + 1) + ' · ' + x.t + '</span>' + x.b + '</div>' +
      '<div class="row" style="align-items:baseline;gap:8px;margin:8px 0"><span class="val">' + x.v + '</span><span class="muted" style="font-size:13px">' + x.sub + '</span></div>' + bar(x.p, x.c) +
      '<div class="row between muted" style="font-size:12px;margin-top:8px"><span>' + x.n + '</span><span>' + x.d + '</span></div></div>';
  }).join('') + '</div>';
  /* diagnosa lama diganti panel Analisa */ var dg = okCall && !okCR ? fmt(Lx.diagOkBad, { cr: n1(t.cr) + '%', t: TR }) : !okCall && okCR ? fmt(Lx.diagBadOk, { t: TR, n: n0(t.tcall - t.call) }) :
    !okCall && !okCR ? fmt(Lx.diagBadBad, { n: n0(t.tcall - t.call), cr: n1(t.cr) + '%', t: TR }) : Lx.diagOk;
  var diag = '<div class="diag">' + ic('warn', 18) + '<span><b>' + Lx.diag + ':</b> ' + esc(dg) + '</span></div>';
  var K = Lx.k, KH = Lx.kh;
  var kp = [[K.tix, n0(t.tix), KH.tix], [K.call, n0(t.call), KH.call], [K.conn, n0(t.conn), KH.conn], [K.noans, n0(t.call - t.conn), KH.noans],
    [K.connR, pc(t.conn, t.call), KH.connR], [K.ansR, pc(t.conn, t.tix), KH.ansR], [K.ab, n0(t.ab), fmt(KH.ab, { a: n0(t.A), b: n0(t.B), f: t.ab > t.A + t.B ? ' · FL ' + n0(t.ab - t.A - t.B) : '' })], [K.conv, n0(t.conv), KH.conv]];
  var kh = '<div class="grid g8">' + kp.map(function (k) { return '<div class="card kpi" style="padding:14px"><div class="lbl">' + k[0] + '</div><div class="val">' + k[1] + '</div><div class="hint">' + k[2] + '</div></div>'; }).join('') + '</div>';
  return head + qh + kh + '<div class="row" style="align-items:stretch;gap:16px">' + trendCard(filtered(S.ctxRows)) + crCard(filtered(S.rows), { side: true }) + '</div>' + insightCard(rows, prev) +
    '<div class="row" style="align-items:stretch;gap:16px"><div style="flex:2 1 600px;min-width:0;display:flex">' + productTable(rows) + '</div>' + intentCard(t) + '</div>' + agentTable(rows);
}
/** CR harian per produk + gabungan. Produk dengan CR: Conv ÷ (A+B). First Loan: Conv ÷ (A..E). Gabungan: semua kecuali First Loan. */
var CR_COL = { 'WHITELIST': '#2563EB', 'EARLY PAYMENT': '#D97706', 'FIRST LOAN': '#DB2777', 'RELOAN': '#0F766E', 'ALL': 'var(--tx)' };
function crSeries(ks, days) {
  var Lx = L(), out = [];
  ['WHITELIST', 'EARLY PAYMENT', 'FIRST LOAN', 'RELOAN'].forEach(function (pk) {
    var has = false, v = ks.map(function (k) { var x = days[k].p && days[k].p[pk]; if (!x) return null; var den = x.ab; if (!den) return null; has = true; return x.conv / den * 100; });
    if (has) out.push({ key: pk, name: Lx.products[pk], c: CR_COL[pk], v: v });
  });
  out.push({ key: 'ALL', name: Lx.ch.all, c: CR_COL.ALL, v: ks.map(function (k) { return days[k].ab ? days[k].conv / days[k].ab * 100 : null; }) });
  return out;
}
/** Garis halus (Catmull-Rom → Bezier) untuk titik [[x,y],...] */
function smoothPath(p) {
  if (!p.length) return '';
  if (p.length === 1) return 'M' + p[0][0] + ',' + p[0][1];
  var d = 'M' + p[0][0].toFixed(2) + ',' + p[0][1].toFixed(2);
  for (var i = 0; i < p.length - 1; i++) {
    var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6, c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ' C' + c1x.toFixed(2) + ',' + Math.max(0, Math.min(60, c1y)).toFixed(2) + ' ' + c2x.toFixed(2) + ',' + Math.max(0, Math.min(60, c2y)).toFixed(2) + ' ' + p2[0].toFixed(2) + ',' + p2[1].toFixed(2);
  }
  return d;
}
/** Kartu CR per produk: 1 grafik kecil terpisah per produk + gabungan, garis halus. */
function crCard(rows, opts) {
  opts = opts || {};
  var Lx = L(), C = Lx.ch, TR = cfg('TARGET_CR'), days = {};
  rows.forEach(function (r) { var d = days[r[0]] = days[r[0]] || { ab: 0, conv: 0, p: {} }; if (useCR(rowProd(r))) { d.ab += r[20]; d.conv += r[18]; }
    var pp = d.p[rowProd(r)] = d.p[rowProd(r)] || { conv: 0, ab: 0, all: 0 }; pp.conv += r[18]; pp.ab += r[20]; pp.all += r[5]; });
  var ks = Object.keys(days).sort(), n = ks.length;
  if (!n) return '';
  var present = {}; rows.forEach(function (r) { present[rowProd(r)] = 1; });
  var order = ['WHITELIST', 'EARLY PAYMENT', 'FIRST LOAN', 'RELOAN'].filter(function (k) { return present[k]; });
  var multi = order.length > 1;
  var panels = order.map(function (k) { return { key: k }; });
  if (multi) panels.push({ key: 'ALL' });
  var html = panels.map(function (pn, pi) {
    var k = pn.key, isAll = k === 'ALL', isFL = false;
    var vals = ks.map(function (d) { var x = isAll ? { conv: days[d].conv, ab: days[d].ab, all: days[d].ab } : days[d].p[k]; if (!x) return null; var den = isFL ? x.all : x.ab; return den ? x.conv / den * 100 : null; });
    var sc = 0, sd = 0; ks.forEach(function (d) { var x = isAll ? { conv: days[d].conv, ab: days[d].ab, all: days[d].ab } : days[d].p[k]; if (!x) return; sc += x.conv; sd += isFL ? x.all : x.ab; });
    var tot = sd ? sc / sd * 100 : null, col = CR_COL[k], name = isAll ? C.all : Lx.products[k];
    var ymax = 60; vals.forEach(function (v) { if (v != null && v > ymax) ymax = Math.min(100, Math.ceil(v / 20) * 20); });
    if (isFL) { var vm = Math.max.apply(null, vals.filter(function (v) { return v != null; }).concat([1])); ymax = Math.max(1, Math.ceil(vm * 1.25)); }
    var pts = [], dots = '';
    vals.forEach(function (v, i) {
      if (v == null) return;
      var x = (i + .5) / n * 100, y = (100 - Math.min(v, ymax) / ymax * 100) * .6;
      pts.push([x, y]);
      dots += '<span class="mcd" title="' + ddy(ks[i]) + ' · ' + name + ' ' + n1(v) + '%" style="left:calc(' + x.toFixed(2) + '% - 4px);top:calc(' + (y / .6).toFixed(2) + '% - 4px);background:' + (isFL || v >= TR ? col : 'var(--sf)') + ';border-color:' + col + '"></span>';
    });
    var path = smoothPath(pts), zone = isFL ? 0 : (100 - TR / ymax * 100) * .6;
    var area = pts.length > 1 ? path + ' L' + pts[pts.length - 1][0].toFixed(2) + ',60 L' + pts[0][0].toFixed(2) + ',60 Z' : '';
    var gid = 'g' + pi + Math.random().toString(36).slice(2, 6);
    var body = pts.length ? '<div class="mcw"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".28"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' +
      (isFL ? '' : '<rect x="0" y="0" width="100" height="' + zone.toFixed(2) + '" class="zone"/><line x1="0" x2="100" y1="' + zone.toFixed(2) + '" y2="' + zone.toFixed(2) + '" class="zl"/>') +
      (area ? '<path d="' + area + '" fill="url(#' + gid + ')" stroke="none"/>' : '') + '<path d="' + path + '" fill="none" stroke="' + col + '" stroke-width="' + (isAll ? 2.6 : 2.1) + '" stroke-linecap="round" vector-effect="non-scaling-stroke" class="mcl"/></svg>' + dots +
      '<span class="mcy" style="top:-6px">' + ymax + '%</span>' + (isFL ? '<span class="mcy" style="top:auto;bottom:-4px">0%</span>' : '<span class="mcy" style="top:calc(' + (zone / .6).toFixed(1) + '% - 7px)">' + TR + '%</span>') + '</div>' +
      '<div class="mcx"><span>' + dd(ks[0]) + '</span><span>' + dd(ks[n - 1]) + '</span></div>'
      : '<div class="mce">' + (isFL ? C.flEmpty : Lx.noDataRange) + '</div>';
    return '<div class="mc' + (isAll ? ' all' : '') + '"><div class="row between" style="gap:6px"><span class="row" style="gap:6px;font-size:12.5px;font-weight:700"><i style="width:10px;height:10px;border-radius:50%;background:' + col + ';display:inline-block"></i>' + name + '</span>' +
      (tot == null ? '<span class="muted" style="font-size:12px">—</span>' : '<span class="chipv ' + (isFL ? 'mute' : tot >= TR ? 'good' : 'bad') + '">' + n1(tot) + '%</span>') + '</div>' +
      '<div class="muted" style="font-size:11px;margin:2px 0 6px">Conv ' + n0(sc) + ' ÷ ' + (isFL ? 'Ticket ' : 'Tag A&B ') + n0(sd) + '</div>' + body + '</div>';
  }).join('');
  return '<div class="card' + (opts.side ? ' crside' : '') + '" style="display:flex;flex-direction:column;gap:12px' + (opts.side ? ';flex:1 1 420px;min-width:0' : '') + '"><div class="row between"><h3>' + C.cr + '</h3><span class="row muted" style="gap:6px;font-size:11px"><span style="width:16px;border-top:2px dashed var(--ac)"></span>' + fmt(C.crTgt, { t: TR }) + ' · ' + fmt(C.zone, { t: TR }) + '</span></div>' +
    '<div class="mcgrid' + (multi ? '' : ' one') + (opts.side ? ' side' : '') + '">' + html + '</div>' + (opts.side ? '<div class="muted" style="font-size:11px;display:flex;gap:6px;align-items:flex-start" title="' + esc(fmt(C.howCr, { t: TR })) + '">' + ic('info', 14) + '<span>' + C.howShort + '</span></div>' : '<div class="note">' + ic('info', 16) + '<div>' + fmt(C.howCr, { t: TR }) + '</div></div>') + '</div>';
}
function trendCard(rows, onlyCall) {
  var Lx = L(), C = Lx.ch, days = {}, TR = cfg('TARGET_CR'), TC = cfg('TARGET_CALL');
  rows.forEach(function (r) { var d = days[r[0]] = days[r[0]] || { call: 0, ab: 0, conv: 0, ad: 0, p: {} }; d.call += r[6]; if (useCR(rowProd(r))) { d.ab += r[20]; d.conv += r[18]; } if (r[6] > 0) d.ad++; d.tc = (d.tc || 0) + rowTC(r);
    var pp = d.p[rowProd(r)] = d.p[rowProd(r)] || { conv: 0, ab: 0, all: 0 }; pp.conv += r[18]; pp.ab += r[20]; pp.all += r[5]; });
  var ks = Object.keys(days).sort(), mx = 1;
  ks.forEach(function (k) { mx = Math.max(mx, days[k].call, days[k].tc); });
  var stepRaw = mx / 4, mag = Math.pow(10, Math.floor(Math.log10(stepRaw || 1))), step = Math.ceil(stepRaw / mag) * mag; mx = step * 4;
  var H = onlyCall ? 220 : 420, inPer = ks.filter(function (k) { return k >= S.f.from && k <= S.f.to; }).length, labels = inPer <= 16;
  var grid = '';
  for (var g = 0; g <= 4; g++) grid += '<div class="gl" style="bottom:' + (g * step / mx * H).toFixed(0) + 'px"></div><span class="gy" style="bottom:' + (g * step / mx * H - 7).toFixed(0) + 'px">' + n0(g * step) + '</span>';
  var cols = '', xl = '', n = ks.length;
  ks.forEach(function (k, i) {
    var d = days[k], tg = d.tc, on = k >= S.f.from && k <= S.f.to, ok = d.call >= tg && tg > 0, cr = d.ab ? d.conv / d.ab * 100 : 0;
    var cls = 'b ' + (ok ? 'ok' : 'low') + (on ? '' : ' off');
    cols += '<div class="c" title="' + ddy(k) + ' · Call ' + n0(d.call) + ' / ' + n0(tg) + (onlyCall ? '' : ' · CR ' + n1(cr) + '%') + '">' +
      (labels && on ? '<span class="vl" style="bottom:' + (Math.max(d.call, tg) / mx * H + 5).toFixed(0) + 'px">' + (d.call >= 1000 ? n1(d.call / 1000) + 'k' : n0(d.call)) + '</span>' : '') +
      '<span class="t" style="bottom:' + (tg / mx * H).toFixed(0) + 'px"></span><span class="' + cls + '" style="height:' + (d.call / mx * H).toFixed(0) + 'px"></span></div>';
    xl += '<span style="' + (on ? 'font-weight:700;color:var(--tx)' : '') + '">' + k.slice(8) + '</span>';
  });
  var lg = function (cl, t, dash) { return '<span class="row muted" style="gap:6px;font-size:11px">' + (dash ? '<span style="width:16px;border-top:2px dashed var(--tx)"></span>' : '<span style="width:10px;height:10px;border-radius:2px;background:' + cl + '"></span>') + t + '</span>'; };
  var crBlock = '';
  var note = '<div class="note" style="margin-top:auto">' + ic('info', 16) + '<div><b style="color:var(--tx)">' + C.how + '</b> ' + fmt(C.howTxt, { tc: n0(TC) }) + '' + '</div></div>';
  return '<div class="card" style="flex:1.6 1 560px;min-width:0;display:flex;flex-direction:column;gap:12px"><div class="row between"><h3>' + C.title + '</h3><div class="row" style="gap:12px">' + lg('var(--good)', C.ok) + lg('#F59E0B', C.low) + lg('', C.tgt, true) + '</div></div>' +
    '<div class="scroll"><div style="min-width:560px"><div class="chart2" style="height:' + (H + 4) + 'px">' + grid + '<div class="bars">' + cols + '</div></div><div class="xl2">' + xl + '</div>' + crBlock + '</div></div>' + note + '</div>';
}

/* ------------------------------ INSIGHT ------------------------------ */
function listNames(arr) { return arr.map(function (x) { return esc(title(x[0])) + (x[1] != null ? ' ' + x[1] : ''); }).join(', '); }
function computeInsights(rows, prev, from, to) {
  var Lx = L(), I = Lx.ins, TR = cfg('TARGET_CR'), TC = cfg('TARGET_CALL');
  var t = agg(rows), p = agg(prev), g = byAgent(rows), items = [], recs = [];
  var st = Object.keys(g).map(function (a) { return agentStats(a, g[a], from, to); });
  var okCall = t.call >= t.tcall, okCR = !t.abCR || t.cr >= TR;
  // per product
  var prods = {};
  st.forEach(function (s) { var x = prods[s.prod] = prods[s.prod] || { conv: 0, tg: 0, convCR: 0, abCR: 0 }; x.conv += s.t.conv; x.tg += s.tg; x.convCR += s.t.convCR; x.abCR += s.t.abCR; });
  var pl = Object.keys(prods).filter(function (k) { return k; }).map(function (k) { var x = prods[k]; return { p: k, kpi: x.tg ? x.conv / x.tg * 100 : 0, conv: x.conv, tg: x.tg, cr: x.abCR ? x.convCR / x.abCR * 100 : null, ab: x.abCR, c: x.convCR }; });
  var crP = pl.filter(function (x) { return useCR(x.p) && x.ab; }).sort(function (a, b) { return a.cr - b.cr; });
  var worst = crP[0] || pl.slice().sort(function (a, b) { return a.kpi - b.kpi; })[0];
  var worstName = worst ? Lx.products[worst.p] : '';
  // volume
  var active = st.filter(function (s) { return s.t.ad > 0; });
  var low = active.map(function (s) { return [s.name, s.t.call / s.t.tcall * 100]; }).filter(function (x) { return x[1] < 90; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, 2);
  var seen = {}; Object.keys(byAgent(rows)).forEach(function (a) { seen[a] = 1; });
  var inactive = st.filter(function (s) { return !s.t.ad && !s.cut; }).map(function (s) { return [s.name, null]; });
  if (okCall) {
    var top = active.slice().sort(function (a, b) { return b.t.call - a.t.call; })[0];
    items.push(['good', fmt(I.volOk, { p: n1(t.call / t.tcall * 100) }), top ? fmt(I.volOkD, { a: esc(title(top.name)) + ' ' + n0(top.t.call) }) : '', 'vol']);
  } else {
    var d = (low.length ? fmt(I.volLow, { a: low.map(function (x) { return esc(title(x[0])) + ' ' + Math.round(x[1]) + '%'; }).join(', ') }) : '') + (inactive.length ? ' ' + fmt(I.inactive, { a: listNames(inactive) }) : '');
    items.push(['bad', fmt(I.volBad, { p: n1(t.call / t.tcall * 100), g: n0(t.tcall - t.call) }), d, 'vol']);
  }
  // connectivity
  var connDown = false;
  if (p.call && t.call) {
    var c1 = t.conn / t.call * 100, c0 = p.conn / p.call * 100, dc = (t.conn - p.conn) / (p.conn || 1) * 100, dk = (t.call - p.call) / p.call * 100;
    var fx = function (v) { return fmt(v >= 0 ? I.up : I.down, { v: n1(Math.abs(v)) }); };
    connDown = c1 < c0;
    items.push([connDown ? 'bad' : 'good', fmt(connDown ? I.connDown : I.connUp, { a: n1(c1) + '%', b: n1(c0) + '%' }), fmt(I.connD, { c: fx(dc), k: fx(dk), x: connDown ? I.connCheck : '' }), 'conn']);
  }
  // CR
  if (t.abCR) {
    var lowA = st.filter(function (s) { return s.cr != null && s.t.abCR >= 10; }).sort(function (a, b) { return a.cr - b.cr; }).slice(0, 2);
    var dcr = (crP.length && !okCR ? fmt(I.crLowP, { p: Lx.products[crP[0].p], a: n1(crP[0].cr) + '%', c: n0(crP[0].c), b: n0(crP[0].ab) }) + ' ' : '') +
      (!okCR && lowA.length ? fmt(I.crLowA, { a: lowA.map(function (s) { return esc(title(s.name)) + ' ' + n1(s.cr) + '%'; }).join(', ') }) : '');
    items.push([okCR ? 'good' : 'bad', fmt(okCR ? I.crOk : I.crBad, { a: n1(t.cr) + '%', t: TR }), dcr, 'cr']);
  }
  // products achieved
  var hit = pl.filter(function (x) { return x.tg && x.kpi >= 100; });
  var topCr = st.filter(function (s) { return s.cr != null && s.t.abCR >= 10; }).sort(function (a, b) { return b.cr - a.cr; })[0];
  if (hit.length) items.push(['good', fmt(I.prodOk, { p: hit.map(function (x) { return Lx.products[x.p]; }).join(' & ') }),
    fmt(I.prodOkD, { a: hit.map(function (x) { return Lx.products[x.p] + ' ' + n0(x.conv) + '/' + n0(x.tg) + ' (' + Math.round(x.kpi) + '%)'; }).join(', ') }) + (topCr ? ' ' + fmt(I.topCr, { a: esc(title(topCr.name)) + ' ' + n1(topCr.cr) + '%' }) : ''), 'prod']);
  else if (pl.length) { var best = pl.slice().sort(function (a, b) { return b.kpi - a.kpi; })[0]; items.push(['warn', I.prodNone, fmt(I.prodNoneD, { a: Lx.products[best.p] + ' ' + Math.round(best.kpi) + '%' }), 'prod']); }
  // tag B
  var tagB = t.B >= 20 && t.B > 2 * t.A;
  if (tagB) items.push(['warn', fmt(I.tagB, { b: n0(t.B), a: n0(t.A) }), I.tagBD, 'tagb']);
  // status
  var status = okCall && okCR ? I.stOk : !okCall && okCR ? I.stCall : fmt(okCall ? I.stCr : I.stBoth, { p: worstName });
  var stCls = okCall && okCR ? 'good' : 'bad';
  // recs
  if (!okCR && worst) recs.push(fmt(I.rCoach, { b: tagB ? I.rCoachB : '', p: worstName }));
  if (inactive.length) recs.push(fmt(I.rAbsen, { a: listNames(inactive) }));
  var lowFL = low.every(function (x) { var q = st.filter(function (s) { return s.name === x[0]; })[0]; return q && q.prod === 'FIRST LOAN'; });
  if (low.length) recs.push(fmt(I.rVol, { a: low.map(function (x) { return esc(title(x[0])); }).join(' & '), t: lowFL ? (S.lang === 'ID' ? 'jumlah ticket' : 'ticket count') : n0(TC) }));
  if (connDown && recs.length < 3) recs.push(I.rConn);
  if (!recs.length) recs.push(I.rKeep);
  return { status: status, stCls: stCls, items: items, recs: recs.slice(0, 3), pl: pl, st: st, t: t, p: p };
}
function insightCard(rows, prev) {
  var Lx = L(), I = Lx.ins, X = computeInsights(rows, prev), items = X.items, recs = X.recs;
  var icn = { good: 'up', bad: 'down', warn: 'warn' };
  var nBad = items.filter(function (x) { return x[0] === 'bad'; }).length, nGood = items.filter(function (x) { return x[0] === 'good'; }).length, nWarn = items.length - nBad - nGood;
  var cards = items.map(function (x) {
    return '<div class="ifc ' + x[0] + '"><div class="row between" style="gap:8px"><span class="iic ' + x[0] + '">' + ic(icn[x[0]], 15) + '</span><span class="ift">' + (I.cat[x[3]] || '') + '</span></div><b>' + x[1] + '</b><span>' + x[2] + '</span></div>';
  }).join('');
  var steps = recs.map(function (r, i) { return '<div class="istep"><span class="isn">' + (i + 1) + '</span><span>' + r + '</span></div>'; }).join('');
  var cnt = function (n, k, lab) { return '<div class="icnt ' + k + '"><b>' + n + '</b><span>' + lab + '</span></div>'; };
  return '<div class="card insight2"><div class="row between"><div class="row" style="gap:10px"><span class="ibulb">' + ic('bulb', 20) + '</span><div><h3>' + I.title + '</h3><span class="muted" style="font-size:12px">' + ddy(S.f.from) + (S.f.to !== S.f.from ? ' – ' + ddy(S.f.to) : '') + '</span></div></div>' + pill(I.auto, 'info') + '</div>' +
    '<div class="ibanner ' + X.stCls + '"><div class="row" style="gap:12px;flex:1;min-width:260px;flex-wrap:nowrap"><span class="ibic">' + ic(X.stCls === 'good' ? 'check' : 'warn', 20) + '</span><div><div class="ibl">' + I.status + '</div><div class="ibt">' + X.status + '</div></div></div>' +
    '<div class="row" style="gap:8px">' + cnt(nBad, 'bad', I.nBad) + cnt(nWarn, 'warn', I.nWarn) + cnt(nGood, 'good', I.nGood) + '</div></div>' +
    '<div class="ifgrid">' + cards + '</div>' +
    '<div class="isteps"><div class="istt">' + ic('check', 16) + I.recTitle + '</div><div class="istrow">' + steps + '</div><img src="' + PG_LOGO + '" alt="" class="imasc"></div></div>';
}
function intentCard(t) {
  var Lx = L(), m = Math.max(t.A, t.B, t.C, t.D, t.E, 1);
  return '<div class="card" style="flex:1 1 280px;display:flex;flex-direction:column;gap:10px"><h3>' + Lx.intent + '</h3>' + ['A', 'B', 'C', 'D', 'E'].map(function (k) {
    return '<div class="hb"><b>' + k + '</b><div class="tr"><i style="width:' + (t[k] / m * 100).toFixed(1) + '%;background:' + (k === 'A' || k === 'B' ? 'var(--ac)' : 'var(--bd)') + '"></i></div><span class="mono" style="text-align:right">' + n0(t[k]) + '</span></div>';
  }).join('') + '<span class="muted" style="font-size:11px">' + Lx.intentNote + '</span></div>';
}
function agentStats(name, rows, from, to) {
  from = from || S.f.from; to = to || S.f.to;
  var t = agg(rows), tg = targetConv(name, from, to), TR = cfg('TARGET_CR');
  var p = rows.length ? rowProd(rows[rows.length - 1]) : prodOf(name, to);
  return { name: name, prod: p, t: t, tg: tg, cut: cutoffOf(name, to), kpi: tg ? t.conv / tg * 100 : 0, cr: useCR(p) ? t.cr : null,
    okCall: t.call >= t.tcall, okCR: useCR(p) ? t.cr >= TR : (tg ? t.conv >= tg : true) };
}
function statusPill(s) {
  var St = L().st;
  if (s.cut) return pill(fmt(St.cut, { d: dd(s.cut) }), 'mute');
  if (!s.t.ad) return pill(St.off, 'mute');
  if (s.okCall && s.okCR) return pill(St.ok, 'good');
  var fl = s.cr == null;
  if (!s.okCall && !s.okCR) return pill(fl ? St.bothConv : St.both, 'bad');
  return s.okCall ? pill(fl ? St.conv : St.cr, 'warn') : pill(St.vol, 'warn');
}
function productTable(rows) {
  var Lx = L(), C = Lx.c, byP = {};
  rows.forEach(function (r) { var p = rowProd(r); (byP[p] = byP[p] || []).push(r); });
  var body = ['FIRST LOAN', 'WHITELIST', 'EARLY PAYMENT', 'RELOAN', ''].filter(function (p) { return byP[p]; }).map(function (p) {
    var t = agg(byP[p]), ags = Object.keys(t.agents), tg = 0;
    ags.forEach(function (a) { tg += targetConv(a, S.f.from, S.f.to); });
    var k = tg ? t.conv / tg * 100 : 0, cr = useCR(p) ? pc(t.convCR, t.abCR) : flTxt(t);
    return '<tr><td><b>' + Lx.products[p] + '</b></td><td class="n">' + ags.length + '</td><td class="n">' + n0(t.call) + '</td><td class="n">' + n0(t.conn) + '</td><td class="n">' + n0(t.ab) + '</td><td class="n"><b>' + n0(t.conv) + '</b></td><td class="n">' + cr + '</td><td class="n">' + n1(tg) + '</td>' +
      '<td style="min-width:140px"><div class="row" style="gap:6px;flex-wrap:nowrap"><div style="flex:1">' + bar(k, k >= 100 ? 'var(--good)' : 'var(--bad)') + '</div><b style="font-size:12px">' + Math.round(k) + '%</b></div></td></tr>';
  }).join('');
  return '<div class="card" style="flex:1;min-width:0"><div class="row between" style="margin-bottom:8px"><h3>' + Lx.prodClosing + '</h3><span class="muted" style="font-size:11px">' + Lx.targetRule + '</span></div><div class="scroll"><table class="t" style="min-width:820px"><thead><tr><th>' + C.product + '</th><th class="n">' + C.agents + '</th><th class="n">' + C.call + '</th><th class="n">' + C.conn + '</th><th class="n">' + C.ab + '</th><th class="n">' + C.conv + '</th><th class="n">' + C.cr + '</th><th class="n">' + C.tconv + '</th><th>' + C.kpi + '</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
}
function agentTable(rows) {
  var Lx = L(), C = Lx.c, g = byAgent(rows), TR = cfg('TARGET_CR');
  var list = Object.keys(g).map(function (a) { return agentStats(a, g[a]); }).sort(function (a, b) { return b.t.call - a.t.call; });
  var tr = list.map(function (s) {
    var t = s.t, prog = t.tcall ? t.call / t.tcall * 100 : 0;
    var crc = s.cr == null ? flTxt(t) : '<b style="color:' + (s.cr >= TR ? 'var(--good)' : 'var(--bad)') + '">' + (t.abCR ? n1(s.cr) + '%' : '—') + '</b>';
    var AG = String(s.name).toUpperCase();
    return '<tr><td><div class="row" style="gap:8px;flex-wrap:nowrap"><span class="pav" style="background:' + avColor(AG) + '">' + esc(initials(title(s.name))) + '<i data-presdot="' + esc(AG) + '" class="pdot ' + presSt(AG) + '"></i></span><b>' + esc(title(s.name)) + '</b></div></td><td data-pres="' + esc(AG) + '">' + presPill(AG) + '</td><td>' + pill(L().products[s.prod], 'info') + '</td><td class="n">' + t.ad + '</td><td class="n">' + n0(t.call) + '</td>' +
      '<td style="min-width:130px"><div class="row" style="gap:6px;flex-wrap:nowrap"><div style="flex:1">' + bar(prog, prog >= 100 ? 'var(--good)' : 'var(--ac)') + '</div><span class="muted" style="font-size:11px">' + Math.round(prog) + '%</span></div></td>' +
      '<td class="n">' + n0(t.conn) + '</td><td class="n">' + pc(t.conn, t.call) + '</td><td class="n">' + n0(t.ab) + '</td><td class="n"><b>' + n0(t.conv) + '</b></td><td class="n">' + crc + '</td><td class="n">' + n1(s.tg) + '</td><td class="n" style="color:' + (s.kpi >= 100 ? 'var(--good)' : 'var(--bad)') + ';font-weight:700">' + Math.round(s.kpi) + '%</td>' +
      '<td>' + statusPill(s) + '</td><td><a href="#" data-act="openAgent" data-v="' + esc(s.name) + '" style="font-weight:600;font-size:12px">' + Lx.detail + ' →</a></td></tr>';
  }).join('');
  return '<div class="card"><div class="row between" style="margin-bottom:8px"><h3>' + Lx.agentsPerf + '</h3><span class="muted" style="font-size:11px">' + C.prog + ' = Call ÷ (' + n0(cfg('TARGET_CALL')) + ' × ' + C.days.toLowerCase() + ') · First Loan: Call ÷ Ticket</span></div><div class="scroll"><table class="t" style="min-width:1220px"><thead><tr>' +
    [C.agent, Lx.pres.col, C.product, C.days, C.call, C.prog, C.conn, C.connR, C.ab, C.conv, C.cr, C.tconv, C.kpi, C.status, ''].map(function (h, i) { return '<th' + ((i >= 3 && i !== 5 && i < 13) ? ' class="n"' : '') + '>' + h + '</th>'; }).join('') +
    '</tr></thead><tbody>' + tr + '</tbody></table></div></div>';
}

/* ---------- PRODUCT (BULANAN PER PRODUK) ---------- */
function viewProduct() {
  var Lx = L(), C = Lx.c;
  var head = topbar(Lx.prodTitle, Lx.nav.product) + filterBar({ noProduct: true, noAgent: true, noCompare: true });
  if (!S.rows.length) return head + '<div class="card">' + (S.boot.range.max ? Lx.noDataRange : Lx.noData) + '</div>';
  var g = byAgent(S.rows), score = [], sections = '';
  TEAMS.forEach(function (tm) {
    var names = Object.keys(g).filter(function (a) { return tm.products.indexOf(agentStats(a, g[a]).prod) >= 0; }).sort();
    if (!names.length) return;
    var rowsAll = [], tgSum = 0, trs = '';
    names.forEach(function (a) {
      var s = agentStats(a, g[a]), t = s.t, lack = s.tg - t.conv;
      rowsAll = rowsAll.concat(g[a]); tgSum += s.tg;
      var cr = s.cr == null ? flTxt(t) : '<b style="color:' + (s.cr >= cfg('TARGET_CR') ? 'var(--good)' : 'var(--bad)') + '">' + pc(t.convCR, t.abCR) + '</b>';
      trs += '<tr><td><b>' + esc(title(a)) + '</b></td><td>' + pill(Lx.products[s.prod], 'info') + '</td><td class="n">' + t.ad + '</td><td class="n">' + n0(t.tix) + '</td><td class="n">' + n0(t.call) + '</td><td class="n">' + n0(t.ad ? t.call / t.ad : 0) + '</td>' +
        ['A', 'B', 'C', 'D', 'E'].map(function (k) { return '<td class="n">' + n0(t[k]) + '</td>'; }).join('') + '<td class="n">' + n0(t.ab) + '</td><td class="n"><b>' + n0(t.conv) + '</b></td><td class="n">' + cr + '</td><td class="n">' + n1(s.tg) + '</td>' +
        '<td class="n" style="color:' + (lack <= 0 ? 'var(--good)' : 'var(--bad)') + ';font-weight:600">' + (lack <= 0 ? '+' : '−') + n1(Math.abs(lack)) + '</td>' +
        '<td style="min-width:110px"><div class="row" style="gap:6px;flex-wrap:nowrap"><div style="flex:1">' + bar(s.kpi, s.kpi >= 100 ? 'var(--good)' : 'var(--bad)') + '</div><b style="font-size:12px;color:' + (s.kpi >= 100 ? 'var(--good)' : 'var(--bad)') + '">' + Math.round(s.kpi) + '%</b></div></td></tr>';
    });
    var T2 = agg(rowsAll), perf = tgSum ? T2.conv / tgSum : 0, w = cfg(tm.w);
    score.push({ id: tm.id, w: w, perf: perf });
    trs += '<tr class="tot"><td>' + Lx.teamTotal + '</td><td></td><td class="n">' + T2.ad + '</td><td class="n">' + n0(T2.tix) + '</td><td class="n">' + n0(T2.call) + '</td><td class="n">' + n0(T2.ad ? T2.call / T2.ad : 0) + '</td>' +
      ['A', 'B', 'C', 'D', 'E'].map(function (k) { return '<td class="n">' + n0(T2[k]) + '</td>'; }).join('') + '<td class="n">' + n0(T2.ab) + '</td><td class="n">' + n0(T2.conv) + '</td><td class="n">' + (T2.abCR ? pc(T2.convCR, T2.abCR) : '—') + '</td><td class="n">' + n1(tgSum) + '</td>' +
      '<td class="n">' + (tgSum - T2.conv <= 0 ? '+' : '−') + n1(Math.abs(tgSum - T2.conv)) + '</td><td>' + n1(perf * 100) + '%</td></tr>';
    var isAg = S.user.role === 'AGENT', tName = isAg ? names.map(function (a) { return Lx.products[agentStats(a, g[a]).prod]; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).join(' & ') : Lx.teams[tm.id];
    sections += '<div class="card"><div class="row between" style="margin-bottom:8px"><div class="row"><h3>' + tName + '</h3>' + (isAg ? '' : pill(Lx.weight + ' ' + Math.round(w * 100) + '%', 'info')) + '</div><span class="muted" style="font-size:12px">' + Lx.teamKpi + ' <b style="color:' + (perf >= 1 ? 'var(--good)' : 'var(--bad)') + '">' + n1(perf * 100) + '%</b> · Conv ' + n0(T2.conv) + ' / ' + Lx.target + ' ' + n1(tgSum) + '</span></div>' +
      '<div class="scroll"><table class="t" style="min-width:1180px"><thead><tr>' + [C.agent, C.product, C.days, C.tix, C.call, C.avg, C.A, C.B, C.C, C.D, C.E, 'A+B', C.conv, C.cr, C.tconv, C.lack, C.kpi].map(function (h, i) { return '<th' + (i >= 2 && i < 16 ? ' class="n"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + trs + '</tbody></table></div></div>';
  });
  var end = score.reduce(function (s, x) { return s + x.w * x.perf; }, 0);
  var cards = score.map(function (x) {
    return '<div class="card" style="padding:14px;background:var(--sf2)"><div class="muted" style="font-size:12px;font-weight:600">' + Lx.teams[x.id] + '</div><div class="row" style="align-items:baseline;gap:8px"><b style="font-size:26px">' + n1(x.perf * 100) + '%</b><span class="muted" style="font-size:12px">× ' + x.w.toLocaleString(NF()) + '</span></div>' +
      '<div style="margin:6px 0">' + bar(x.perf * 100, x.perf >= 1 ? 'var(--good)' : 'var(--bad)') + '</div><span style="font-size:12px">' + Lx.score + ' = <b>' + (x.w * x.perf).toLocaleString(NF(), { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + '</b></span></div>';
  }).join('') + '<div class="card" style="padding:14px;background:var(--ac);color:var(--acTx);border-color:var(--ac)"><div style="font-size:12px;font-weight:700;opacity:.85">END TOTAL</div><b style="font-size:30px">' + end.toLocaleString(NF(), { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + '</b><div style="font-size:12px;opacity:.85">≥ ' + (1).toLocaleString(NF(), { minimumFractionDigits: 3 }) + ' = ' + Lx.achieved.toLowerCase() + '</div></div>';
  if (S.user.role === 'AGENT') return head + '<div class="muted" style="font-size:12px">' + Lx.targetRule + '</div>' + sections;
  return head + '<div class="card"><div class="row between" style="margin-bottom:10px"><h3>' + Lx.tlScore + '</h3><span class="muted" style="font-size:11px">' + Lx.tlNote + '</span></div><div class="grid g3" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">' + cards + '</div></div>' +
    '<div class="muted" style="font-size:12px">' + Lx.targetRule + '</div>' + sections;
}

/* ---------- AGENT DETAIL ---------- */
function viewAgent() {
  var Lx = L(), C = Lx.c;
  var head = topbar(Lx.agentTitle, 'Dashboard › ' + Lx.agentTitle);
  var all = S.rows, g = byAgent(all), names = Object.keys(byAgent(S.all || [])).sort();
  if (!S.detailAgent && S.user.role === 'AGENT' && S.user.agent) S.detailAgent = S.user.agent;
  if (!S.detailAgent || names.indexOf(S.detailAgent) < 0) S.detailAgent = names[0] || '';
  var sel = '<select class="input" style="width:auto;min-height:40px" data-act="pickAgent" aria-label="' + Lx.pickAgent + '">' + names.map(function (a) { return '<option value="' + esc(a) + '"' + (a === S.detailAgent ? ' selected' : '') + '>' + esc(title(a)) + '</option>'; }).join('') + '</select>';
  var fb = filterBar({ noAgent: true, noProduct: true, noCompare: true });
  if (!S.detailAgent) return head + fb + '<div class="card">' + (S.boot.range.max ? Lx.noDataRange : Lx.noData) + '</div>';
  var rows = (g[S.detailAgent] || []).slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
  var s = agentStats(S.detailAgent, rows), t = s.t;
  // rank CR among CR agents
  var ranks = Object.keys(g).map(function (a) { return agentStats(a, g[a]); }).filter(function (x) { return x.cr != null && x.t.abCR; }).sort(function (a, b) { return b.cr - a.cr; });
  var rk = ranks.map(function (x) { return x.name; }).indexOf(S.detailAgent);
  var ini = title(S.detailAgent).split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2);
  var badges = (s.cr != null ? pill('CR ' + pc(t.convCR, t.abCR), s.cr >= cfg('TARGET_CR') ? 'good' : 'bad') : pill('CR ' + (flCR(t) == null ? '—' : n1(flCR(t)) + '%') + ' (÷ ticket)', 'mute')) + ' ' +
    pill('Call ' + Math.round(t.tcall ? t.call / t.tcall * 100 : 0) + '%', t.call >= t.tcall ? 'good' : 'warn') + ' ' + pill('KPI ' + Math.round(s.kpi) + '%', s.kpi >= 100 ? 'good' : 'bad');
  var hdr = '<div class="row between"><div class="card row" style="flex:1 1 520px;padding:14px;gap:16px">' + '<button type="button" class="btn sm" data-act="go" data-v="dash" aria-label="Back">' + ic('back') + '</button>' +
    '<span class="avatar" style="width:52px;height:52px;font-size:17px">' + esc(ini) + '</span><div style="display:flex;flex-direction:column;gap:4px"><b style="font-size:20px">' + esc(title(S.detailAgent)) + '</b><span class="muted" style="font-size:12px">' + L().products[s.prod] + ' · ' + C.tconv + ' ' + n1(s.tg) + ' · Target call ' + (s.prod === 'FIRST LOAN' ? (S.lang === 'ID' ? '= ticket/hari' : '= tickets/day') : n0(cfg('TARGET_CALL')) + '/' + (S.lang === 'ID' ? 'hari' : 'day')) + '</span></div><div class="row" style="gap:6px">' + badges + '</div></div>' +
    '<div class="row">' + sel + '<button type="button" class="btn" data-act="csv">' + ic('file', 16) + Lx.exportCsv + '</button></div></div>';
  if (!rows.length) return head + hdr + fb + '<div class="card">' + Lx.noDataRange + '</div>';
  var kp = [[C.days, t.ad], [Lx.k.call, n0(t.call)], [Lx.avgCall, n0(t.ad ? t.call / t.ad : 0)], [Lx.k.conn, n0(t.conn)], [Lx.k.ab, n0(t.ab)], [Lx.k.conv, n0(t.conv)],
    [C.cr, s.cr == null ? (flCR(t) == null ? '—' : n1(flCR(t)) + '%') : pc(t.convCR, t.abCR)], [Lx.rank, rk >= 0 ? '#' + (rk + 1) + ' ' + Lx.of + ' ' + ranks.length : '—']];
  var kh = '<div class="grid g8">' + kp.map(function (k) { return '<div class="card kpi" style="padding:14px"><div class="lbl">' + k[0] + '</div><div class="val">' + k[1] + '</div></div>'; }).join('') + '</div>';
  // ===== Data mentah: tanggal ke samping (kolom), metrik ke bawah (baris) =====
  var TCALL = cfg('TARGET_CALL'), TRr = cfg('TARGET_CR'), uc0 = s.cr != null;
  var dl = rows; // urut tanggal naik (kiri → kanan)
  var heat = function (v, lo, hi) { var k = Math.max(0, Math.min(1, (v - lo) / ((hi - lo) || 1))); return 'background:color-mix(in srgb, var(--ac) ' + Math.round(6 + k * 30) + '%, transparent)'; };
  var maxCall = Math.max.apply(null, dl.map(function (r) { return r[6]; }).concat([1]));
  var maxConv = Math.max.apply(null, dl.map(function (r) { return r[18]; }).concat([1]));
  var M = [
    { g: Lx.rg.status },
    { l: C.aStatus, f: function (r) { return '<span class="tag">' + esc(r[3]) + '</span>'; }, tot: '' },
    { l: C.tStatus, f: function (r) { return '<span class="tag">' + esc(r[4]) + '</span>'; }, tot: '' },
    { l: C.snap, f: function (r) { return '<span class="muted">' + esc(String(r[19]).slice(11, 16)) + '</span>'; }, tot: '' },
    { g: Lx.rg.act },
    { l: C.tix, f: function (r) { return n0(r[5]); }, tot: n0(t.tix) },
    { l: C.call, f: function (r) { return '<b>' + n0(r[6]) + '</b>'; }, st: function (r) { return heat(r[6], 0, maxCall); }, tot: '<b>' + n0(t.call) + '</b>' },
    { l: s.prod === 'FIRST LOAN' ? fmt(Lx.rg.prog, { t: 'ticket' }).replace(/ calls?$/, '') : fmt(Lx.rg.prog, { t: n0(TCALL) }), f: function (r) { var tg0 = rowTC(r), p = tg0 ? r[6] / tg0 * 100 : 0; return '<span class="chipv ' + (p >= 100 ? 'good' : 'bad') + '">' + Math.round(p) + '%</span>'; }, tot: '<span class="chipv ' + (t.call >= t.tcall ? 'good' : 'bad') + '">' + Math.round(t.tcall ? t.call / t.tcall * 100 : 0) + '%</span>' },
    { l: C.progress + ' (' + Lx.rg.sys + ')', f: function (r) { return '<span class="muted">' + n1(r[7] * 100) + '%</span>'; }, tot: '' },
    { g: Lx.rg.contact },
    { l: C.conn, f: function (r) { return n0(r[11]); }, tot: n0(t.conn) },
    { l: C.connR, f: function (r) { return n1(r[8] * 100) + '%'; }, tot: pc(t.conn, t.call) },
    { l: C.missed, f: function (r) { return n0(r[17]); }, tot: n0(t.miss) },
    { l: C.abP, f: function (r) { return n1(r[9] * 100) + '%'; }, tot: pc(t.ab, t.conn) },
    { g: Lx.rg.intent },
    { l: 'Tag A', f: function (r) { return n0(r[12]); }, cls: 'hl', tot: n0(t.A) },
    { l: 'Tag B', f: function (r) { return n0(r[13]); }, cls: 'hl', tot: n0(t.B) },
    { l: 'Tag C', f: function (r) { return n0(r[14]); }, tot: n0(t.C) },
    { l: 'Tag D', f: function (r) { return n0(r[15]); }, tot: n0(t.D) },
    { l: 'Tag E', f: function (r) { return n0(r[16]); }, tot: n0(t.E) },
    { g: Lx.rg.result },
    { l: C.conv, f: function (r) { return '<b>' + n0(r[18]) + '</b>'; }, st: function (r) { return heat(r[18], 0, maxConv); }, tot: '<b>' + n0(t.conv) + '</b>' },
    { l: C.cr + ' (Conv ÷ A&B)', f: function (r) { var ab = r[20]; if (!uc0) return r[5] ? '<span class="muted">' + n1(r[18] / r[5] * 100) + '% ÷tkt</span>' : '—'; if (!ab) return '<span class="muted">—</span>'; var v = r[18] / ab * 100; return '<span class="chipv ' + (v >= TRr ? 'good' : 'bad') + '">' + n1(v) + '%</span>'; },
      tot: uc0 ? '<span class="chipv ' + (s.cr >= TRr ? 'good' : 'bad') + '">' + pc(t.convCR, t.abCR) + '</span>' : '—' },
    { l: C.convR + '', f: function (r) { return '<span class="muted">' + n1(r[10] * 100) + '%</span>'; }, tot: '' }
  ];
  var dname = function (d) { return L().days[dow(d)].slice(0, 3); };
  var head2 = '<tr><th class="stick">' + Lx.rg.metric + '</th>' + dl.map(function (r) { return '<th class="dcol' + (dow(r[0]) === 1 ? ' wk' : '') + '"><span>' + dname(r[0]) + '</span><b>' + dd(r[0]) + '</b></th>'; }).join('') + '<th class="stickr">' + Lx.total + '</th></tr>';
  var body2 = M.map(function (m) {
    if (m.g) return '<tr class="grp"><td class="stick">' + m.g + '</td><td colspan="' + (dl.length + 1) + '"></td></tr>';
    return '<tr' + (m.cls ? ' class="' + m.cls + '"' : '') + '><td class="stick">' + m.l + '</td>' + dl.map(function (r) { return '<td class="n' + (dow(r[0]) === 1 ? ' wk' : '') + '"' + (m.st ? ' style="' + m.st(r) + '"' : '') + '>' + m.f(r) + '</td>'; }).join('') + '<td class="n stickr">' + m.tot + '</td></tr>';
  }).join('');
  var raw = '<div class="card"><div class="row between" style="margin-bottom:10px"><div><h3>' + Lx.rawTitle + '</h3><div class="muted" style="font-size:12px;margin-top:2px">' + Lx.rg.hint + '</div></div><span class="pill info">' + dl.length + ' ' + Lx.rg.days + ' · Data_Bulanan</span></div>' +
    '<div class="scroll txwrap"><table class="tx"><thead>' + head2 + '</thead><tbody>' + body2 + '</tbody></table></div></div>';
  var ctx = (S.ctxRows || []).filter(function (r) { return r[1] === S.detailAgent; });
  return head + hdr + fb + kh + '<div class="row" style="align-items:stretch;gap:16px">' + trendCard(ctx.length ? ctx : rows, true) + intentCard(t) + '</div>' + crCard(ctx.length ? ctx : rows) + raw;
}
function exportCsv() {
  var rows = (byAgent(S.rows)[S.detailAgent] || []).slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
  var head = ['Tanggal', 'Agent Name', 'Produk', 'Agent Status', 'Task Status', 'Tickets Count', 'Outbound Call', 'Today Progress', 'Connectivity Rate', 'A/B Prospect', 'Conversion Rate', 'Total Connectivity', 'Intention A', 'Intention B', 'Intention C', 'Intention D', 'Intention E', 'Missed Calls', 'Total Conversion', 'Snapshot Time'];
  var csv = [head].concat(rows).map(function (r) { return r.map(function (v) { v = String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n');
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'detail_' + S.detailAgent.replace(/\s+/g, '_') + '_' + S.f.from + '_' + S.f.to + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- UPLOAD ---------- */
function viewUpload() {
  var Lx = L(), up = S.up, step = !up ? 0 : up.saved ? 4 : up.ok ? 2 : 1;
  var steps = Lx.upSteps.map(function (s, i) {
    var done = i < step, cur = i === step;
    return '<div class="row" style="gap:10px"><span style="width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:1px solid var(--bd);background:' + (done ? 'var(--good)' : cur ? 'var(--ac)' : 'var(--sf2)') + ';color:' + (done || cur ? 'var(--acTx)' : 'var(--mu)') + '">' + (done ? '✓' : i + 1) + '</span><span style="font-size:13px;font-weight:' + (cur ? 700 : 500) + '">' + s + '</span></div>';
  }).join('');
  var drop = '<div class="drop" id="dropZone">' + ic('upload', 36) + '<b style="font-size:16px">' + Lx.upDrop + '</b><span class="muted">' + Lx.upOr + '</span><label class="btn primary" for="fileIn" style="cursor:pointer">' + ic('file', 16) + Lx.upPick + '</label><input id="fileIn" type="file" accept=".xlsx,.xls,.csv" class="hidden"><span class="muted" style="font-size:12px">' + Lx.upHint + '</span></div>';
  var left = drop, right = '';
  if (up) {
    var file = '<div class="card row" style="padding:14px">' + ic('file', 26) + '<div style="flex:1;min-width:200px"><b style="font-size:13px">' + esc(up.name) + '</b><div class="muted" style="font-size:12px">' + Math.round(up.size / 1024) + ' KB · ' + up.rows.length + ' rows · sheet: ' + esc(up.sheet) + '</div></div>' + (up.ok ? pill('Valid', 'good') : pill('Error', 'bad')) + '</div>';
    var chk = up.checks.map(function (c) { return '<div class="row" style="gap:8px;font-size:13px;flex-wrap:nowrap;color:' + (c[0] === 'ok' ? 'var(--tx)' : c[0] === 'warn' ? 'var(--warn)' : 'var(--bad)') + '">' + ic(c[0] === 'ok' ? 'check' : 'warn', 16) + '<span>' + c[1] + '</span></div>'; }).join('');
    left += file + '<div class="card"><h3 style="margin-bottom:8px">' + Lx.upValid + '</h3><div style="display:flex;flex-direction:column;gap:8px">' + chk + '</div></div>';
    var C = Lx.c, prev = up.rows.slice(0, 12).map(function (o) {
      return '<tr><td>' + esc(title(o['Agent Name'])) + '</td><td>' + (prodOf(String(o['Agent Name']).toUpperCase(), up.dateOf(o)) ? pill(Lx.products[prodOf(String(o['Agent Name']).toUpperCase(), up.dateOf(o))], 'info') : pill(Lx.products[''], 'warn')) + '</td><td class="n">' + n0(+o['Tickets Count']) + '</td><td class="n">' + n0(+o['Outbound Call']) + '</td><td class="n">' + n0(+o['Total Connectivity']) + '</td><td class="n">' + n0(+o['Intention A']) + '</td><td class="n">' + n0(+o['Intention B']) + '</td><td class="n">' + n0(+o['Total Conversion']) + '</td><td>' + esc(o['Snapshot Time']) + '</td></tr>';
    }).join('');
    right = '<div class="card" style="flex:2 1 560px"><div class="row between" style="margin-bottom:8px"><h3>' + Lx.upPreview + '</h3><span class="muted" style="font-size:11px">' + Math.min(12, up.rows.length) + ' / ' + up.rows.length + '</span></div><div class="scroll"><table class="t" style="min-width:760px"><thead><tr><th>' + C.agent + '</th><th>' + C.product + '</th><th class="n">' + C.tix + '</th><th class="n">' + C.call + '</th><th class="n">' + C.conn + '</th><th class="n">A</th><th class="n">B</th><th class="n">' + C.conv + '</th><th>' + C.snap + '</th></tr></thead><tbody>' + prev + '</tbody></table></div>' +
      '<div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn" data-act="upCancel">' + Lx.upCancel + '</button><button type="button" class="btn primary" data-act="upSave"' + (up.ok && !up.saved ? '' : ' disabled') + '>' + ic('sync', 16) + Lx.upSave + '</button></div></div>';
  }
  var log = S.log ? '<div class="card"><div class="row between" style="margin-bottom:8px"><h3>' + Lx.upHistory + '</h3><button type="button" class="btn sm" data-act="loadLog">' + ic('sync', 14) + Lx.refresh + '</button></div><div class="scroll"><table class="t" style="min-width:760px"><thead><tr>' +
    ['time', 'file', 'dates', 'rows', 'by', 'status', 'note'].map(function (k) { return '<th>' + Lx.h[k] + '</th>'; }).join('') + '</tr></thead><tbody>' +
    S.log.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === 6 ? ' style="white-space:normal;min-width:220px"' : '') + '>' + (i === 5 ? pill(c, c === 'Sukses' ? 'good' : 'bad') : esc(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>' : '';
  return topbar(Lx.upTitle, 'Admin › ' + Lx.upTitle) + '<div class="card row" style="gap:24px;padding:14px">' + steps + '</div>' +
    '<div class="row" style="align-items:flex-start;gap:16px"><div style="flex:1 1 380px;display:flex;flex-direction:column;gap:14px">' + left + '</div>' + right + '</div>' + log;
}
function handleFile(file) {
  var Lx = L();
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) { toast('Max 10 MB'); return; }
  var rd = new FileReader();
  rd.onload = function (e) {
    try {
      var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      var sn = wb.SheetNames.indexOf('dashboard') >= 0 ? 'dashboard' : wb.SheetNames[0];
      var json = XLSX.utils.sheet_to_json(wb.Sheets[sn], { defval: '', raw: true });
      var heads = json.length ? Object.keys(json[0]).map(function (h) { return String(h).trim(); }) : [];
      // normalisasi key (spasi di header)
      json = json.map(function (o) { var n = {}; Object.keys(o).forEach(function (k) { n[String(k).trim()] = o[k]; }); return n; });
      var miss = REQUIRED.filter(function (h) { return heads.indexOf(h) < 0; });
      var rows = json.filter(function (o) { var a = String(o['Agent Name'] || '').trim(); return a && a.toLowerCase() !== 'overview'; });
      var dateOf = function (o) {
        var v = o['Snapshot Time'];
        if (typeof v === 'number') { var d = XLSX.SSF.parse_date_code(v); return d.y + '-' + ('0' + d.m).slice(-2) + '-' + ('0' + d.d).slice(-2); }
        return String(v).trim().slice(0, 10);
      };
      rows.forEach(function (o) { if (typeof o['Snapshot Time'] === 'number') { var d = XLSX.SSF.parse_date_code(o['Snapshot Time']); o['Snapshot Time'] = dateOf(o) + ' ' + ('0' + d.H).slice(-2) + ':' + ('0' + d.M).slice(-2) + ':' + ('0' + Math.floor(d.S)).slice(-2); } });
      var dates = {}; rows.forEach(function (o) { var d = dateOf(o); if (/^\d{4}-\d{2}-\d{2}$/.test(d)) dates[d] = 1; });
      var ds = Object.keys(dates).sort();
      var existing = ds.filter(function (d) { return S.boot.range.min && d >= S.boot.range.min && d <= S.boot.range.max; });
      var unm = {}; rows.forEach(function (o) { var a = String(o['Agent Name']).trim().toUpperCase(); if (!prodOf(a, dateOf(o))) unm[title(a)] = 1; });
      var checks = [];
      checks.push(miss.length ? ['err', fmt(Lx.upColsMissing, { c: miss.join(', ') })] : ['ok', Lx.upColsOk]);
      checks.push(rows.length ? ['ok', fmt(Lx.upRows, { n: rows.length })] : ['err', L().err.ERR_NO_ROWS]);
      if (ds.length) checks.push(['ok', fmt(Lx.upDates, { d: ds.length === 1 ? ddy(ds[0]) : ddy(ds[0]) + ' – ' + ddy(ds[ds.length - 1]) + ' (' + ds.length + ')' })]);
      if (ds.length) checks.push(['ok', fmt(Lx.upHarian, { d: ddy(ds[ds.length - 1]) })]);
      if (existing.length) checks.push(['warn', fmt(Lx.upExist, { n: existing.length })]);
      if (Object.keys(unm).length) checks.push(['warn', fmt(Lx.upUnmapped, { a: Object.keys(unm).join(', ') })]);
      S.up = { name: file.name, size: file.size, sheet: sn, rows: rows, checks: checks, ok: !miss.length && rows.length > 0 && ds.length > 0, dateOf: dateOf };
    } catch (err) { S.up = { name: file.name, size: file.size, sheet: '-', rows: [], checks: [['err', String(err.message || err)]], ok: false, dateOf: function () { return ''; } }; }
    render();
  };
  rd.readAsArrayBuffer(file);
}
function saveUpload() {
  var Lx = L(), up = S.up;
  var keys = ['Agent Name', 'Agent Status', 'Task Status', 'Tickets Count', 'Outbound Call', 'Today Progress', 'Connectivity Rate', 'A/B Prospect', 'Conversion Rate',
    'Total Connectivity', 'Intention A', 'Intention B', 'Intention C', 'Intention D', 'Intention E', 'Missed Calls', 'Total Conversion', 'Snapshot Time'];
  var payload = up.rows.map(function (o) { var n = {}; keys.forEach(function (k) { n[k] = o[k] === undefined ? '' : o[k]; }); return n; });
  busy(true);
  api('apiSaveUpload', S.token, up.name, payload).then(function (res) {
    up.saved = true;
    toast(fmt(Lx.upDone, { i: res.inserted, u: res.updated, d: ddy(res.lastDate) }));
    return api('apiBootstrap', S.token);
  }).then(function (b) { S.boot = b; verCheck(b.ver, b.appUrl); S.f.from = ''; S.f.to = ''; return Promise.all([loadData(true), loadLog()]); })
    .then(function () { busy(false); render(); })
    .catch(function (e) { busy(false); toast(errText(e)); });
}
function loadLog() { return api('apiUploadLog', S.token).then(function (l) { S.log = l; }).catch(function () { S.log = []; }); }

/* ---------- USERS ---------- */
function viewUsers() {
  var Lx = L(), U = Lx.u;
  var sync = '<div class="row" style="padding:12px 16px;border-radius:14px;background:var(--goodBg);border:1px solid var(--bd)">' + ic('sync', 20) + '<div style="flex:1;min-width:220px;font-size:13px"><b>' + Lx.syncTitle + '</b><br><span class="muted">' + Lx.syncSub + '</span></div>' +
    (S.boot.sheetUrl ? '<a class="btn" href="' + esc(S.boot.sheetUrl) + '" target="_blank" rel="noopener">' + ic('file', 16) + Lx.openSheet + '</a>' : '') + '<button type="button" class="btn" data-act="loadUsers">' + ic('sync', 16) + Lx.refresh + '</button></div>';
  var list = (S.users || []).filter(function (u) { var q = S.userQ.toLowerCase(); return !q || (u.username + ' ' + u.name).toLowerCase().indexOf(q) >= 0; });
  var rk = { ADMIN: 'bad', VIEWER: 'info', SUPERVISOR: 'info', AGENT: 'warn' };
  var tr = list.map(function (u) {
    return '<tr><td><b>' + esc(u.name) + '</b>' + '' + '</td><td>' + esc(u.username) + '</td><td>' + pill(u.role, rk[u.role] || 'mute') + '</td><td>' + esc(title(u.agent || '')) + '</td><td>' + pill(u.status === 'Aktif' ? U.active : U.inactive, u.status === 'Aktif' ? 'good' : 'mute') + '</td><td>' + esc(u.lastLogin || '—') + '</td>' +
      '<td><a href="#" data-act="editUser" data-v="' + esc(u.username) + '" style="font-size:12px;font-weight:600">' + Lx.edit + '</a> · <a href="#" data-act="resetUser" data-v="' + esc(u.username) + '" style="font-size:12px;font-weight:600">' + Lx.reset + '</a></td></tr>';
  }).join('');
  var e = S.editUser || { username: '', name: '', role: 'VIEWER', agent: '', status: 'Aktif' }, isNew = !S.editUser;
  var agents = S.boot.agentMap.map(function (m) { return m.agent; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
  var form = '<div class="card" style="flex:1 1 320px;display:flex;flex-direction:column;gap:12px"><h3>' + (isNew ? Lx.newUser : Lx.editUser) + '</h3>' +
    '<div class="field"><label for="uf_name">' + U.name + '</label><input id="uf_name" class="input" value="' + esc(e.name) + '"></div>' +
    '<div class="field"><label for="uf_username">' + U.username + '</label><input id="uf_username" class="input" value="' + esc(e.username) + '"' + (isNew ? '' : ' disabled') + '></div>' +
    '<div class="field"><label for="uf_pass">' + (isNew ? U.password : U.passEdit) + '</label><input id="uf_pass" class="input" autocomplete="off" value=""></div>' +
    '<div class="field"><label for="uf_role">' + U.role + '</label><select id="uf_role" class="input">' + ['VIEWER', 'AGENT', 'ADMIN'].map(function (r) { return '<option' + (e.role === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label for="uf_agent">' + U.agent + '</label><select id="uf_agent" class="input"><option value="">—</option>' + agents.map(function (a) { return '<option value="' + esc(a) + '"' + (String(e.agent).toUpperCase() === a ? ' selected' : '') + '>' + esc(title(a)) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label for="uf_status">' + U.status + '</label><select id="uf_status" class="input"><option value="Aktif"' + (e.status === 'Aktif' ? ' selected' : '') + '>' + U.active + '</option><option value="Nonaktif"' + (e.status !== 'Aktif' ? ' selected' : '') + '>' + U.inactive + '</option></select></div>' +
    '<div class="row" style="justify-content:flex-end">' + (isNew ? '' : '<button type="button" class="btn" data-act="cancelEdit">' + Lx.upCancel + '</button>') + '<button type="button" class="btn primary" data-act="saveUser">' + (isNew ? Lx.create : Lx.save) + '</button></div></div>';
  return topbar(Lx.usersTitle, 'Admin › ' + Lx.usersTitle) + sync + '<div class="row" style="align-items:flex-start;gap:16px"><div class="card" style="flex:2 1 600px"><div class="row between" style="margin-bottom:8px"><h3>' + Lx.usersTitle + ' · ' + list.length + '</h3><input class="input" style="width:240px" placeholder="' + Lx.search + '" aria-label="' + Lx.search + '" data-act="userQ" value="' + esc(S.userQ) + '"></div>' +
    '<div class="scroll"><table class="t" style="min-width:760px"><thead><tr>' + [U.name, U.username, U.role, U.agent, U.status, U.last, U.act].map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + tr + '</tbody></table></div><div class="muted" style="font-size:12px;margin-top:8px">' + Lx.roleNote + '</div></div>' + form + '</div>';
}
function loadUsers() { busy(true); return api('apiListUsers', S.token).then(function (u) { busy(false); S.users = u; render(); }).catch(function (e) { busy(false); toast(errText(e)); }); }
function showTemp(username, temp) {
  var Lx = L();
  S.modal = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="card" style="display:flex;flex-direction:column;gap:12px"><h3 id="mt">' + Lx.tempTitle + '</h3><p class="muted" style="margin:0;font-size:13px">' + fmt(Lx.tempMsg, { u: esc(username) }) + '</p>' +
    '<div class="row" style="padding:12px;border:1px dashed var(--ac);border-radius:10px;justify-content:space-between"><b class="mono" style="font-size:18px" id="tempVal">' + esc(temp) + '</b><button type="button" class="btn sm" data-act="copyTemp">' + Lx.copy + '</button></div>' +
    '<div class="row" style="justify-content:flex-end"><button type="button" class="btn primary" data-act="closeModal">' + Lx.close + '</button></div></div></div>';
  render();
}

/* ---------- SETTINGS ---------- */
var PRODS = ['FIRST LOAN', 'WHITELIST', 'EARLY PAYMENT', 'RELOAN'];
function curMonth() { var d = new Date(Date.now() + 7 * 3600000); return d.toISOString().slice(0, 7); }
function addMonth(m, n) { var d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)); return d.toISOString().slice(0, 7); }
function setMonth() { return S.setMonth || curMonth(); }
function cfgKeys() { var o = {}; Object.keys(S.boot.config).forEach(function (k) { o[k] = 1; }); (S.boot.configHist || []).forEach(function (x) { o[x.k] = 1; }); return Object.keys(o); }
function inMonth(week, m) { return week.slice(0, 7) === m || addD(week, 5).slice(0, 7) === m; }
function setRows(kind) {
  var b = S.boot, M = setMonth() + '-15';
  if (kind === 'config') return cfgKeys().map(function (k) { return [k, cfgAt(k, M)]; });
  if (kind === 'target') return PRODS.map(function (p) { var t = tgtAt(p, M) || { weekly: 0, daily: 0 }; return [p, t.weekly, t.daily, 'Y']; });
  if (kind === 'map') return b.agentMap.map(function (m) { return [m.agent, m.product, m.from, m.active ? 'Y' : 'N']; });
  return b.overrides.filter(function (o) { return inMonth(o.week, setMonth()); }).map(function (o) { return [o.agent, o.week, o.target, o.note]; });
}
function setSource(kind) {
  var M = setMonth(), list = kind === 'config' ? S.boot.configHist : S.boot.targetsHist, own = false, from = '';
  (list || []).forEach(function (x) { var m = x.m || ''; if (m === M) own = true; else if (m < M && (m || '0') >= from) from = m || '0'; });
  return own ? 'own' : from;
}
function monthLabel(m) { var Lx = L(); return Lx.months[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
function changeTag(cur, prev) {
  var St = L().stg; if (prev == null || isNaN(prev)) return '';
  if (Number(cur) === Number(prev)) return '<span class="ctag same">' + St.same + '</span>';
  return '<span class="ctag ' + (Number(cur) > Number(prev) ? 'up' : 'dn') + '">' + (Number(cur) > Number(prev) ? '▲' : '▼') + ' ' + fmt(St.fromV, { v: prev }) + '</span>';
}
function histTable() {
  var Lx = L(), St = Lx.stg, ms = {};
  (S.boot.targetsHist || []).forEach(function (x) { ms[x.m || ''] = 1; }); (S.boot.configHist || []).forEach(function (x) { ms[x.m || ''] = 1; });
  var months = Object.keys(ms).sort();
  if (!months.length) return '';
  var rows = months.map(function (m, i) {
    var d = (m || '2000-01') + '-15', pm = i ? months[i - 1] : null, pd = pm == null ? null : (pm || '2000-01') + '-15';
    var cells = PRODS.map(function (p) { var t = tgtAt(p, d) || {}, q = pd ? tgtAt(p, pd) || {} : {}; var ch = pd && (t.weekly !== q.weekly || t.daily !== q.daily);
      return '<td class="n' + (ch ? ' hch' : '') + '">' + n0(t.weekly) + ' / ' + n0(t.daily) + '</td>'; }).join('');
    var c2 = ['TARGET_CALL', 'TARGET_CR'].map(function (k) { var v = cfgAt(k, d), ch = pd && v !== cfgAt(k, pd); return '<td class="n' + (ch ? ' hch' : '') + '">' + n0(v) + (k === 'TARGET_CR' ? '%' : '') + '</td>'; }).join('');
    return '<tr' + ((m || '') === setMonth() ? ' class="hsel"' : '') + '><td><b>' + (m ? monthLabel(m) : St.initial) + '</b></td>' + cells + c2 + '</tr>';
  }).join('');
  return '<div class="card"><div class="row between" style="margin-bottom:6px"><h3>' + St.histTitle + '</h3><span class="muted" style="font-size:12px">' + St.histNote + '</span></div><div class="scroll"><table class="t"><thead><tr><th>' + St.monthCol + '</th>' +
    PRODS.map(function (p) { return '<th class="n">' + Lx.products[p] + '<br><span class="muted" style="font-weight:500">' + St.wd + '</span></th>'; }).join('') + '<th class="n">Target call</th><th class="n">Target CR</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
}
function setAgents() {
  var o = {}; (S.boot.agentMap || []).forEach(function (m) { o[m.agent] = 1; }); (S.cache || []).forEach(function (r) { o[r[1]] = 1; });
  return Object.keys(o).sort();
}
function viewSettings() {
  var Lx = L(), St = Lx.stg, b = S.boot, admin = S.user.role === 'ADMIN';
  var yn = function (v, i, j, k) { return '<select class="input sin" data-sk="' + k + '" data-i="' + i + '" data-j="' + j + '"><option' + (v !== 'N' ? ' selected' : '') + '>Y</option><option' + (v === 'N' ? ' selected' : '') + '>N</option></select>'; };
  var inp = function (v, i, j, k, type, extra) { return '<input class="input sin" type="' + type + '" value="' + esc(v) + '" data-sk="' + k + '" data-i="' + i + '" data-j="' + j + '"' + (extra || '') + '>'; };
  var prodSel = function (v, i, j, k) { return '<select class="input sin" data-sk="' + k + '" data-i="' + i + '" data-j="' + j + '"><option value="">—</option>' + PRODS.map(function (p) { return '<option value="' + p + '"' + (v === p ? ' selected' : '') + '>' + Lx.products[p] + '</option>'; }).join('') + '</select>'; };
  var agSel = function (v, i, j, k) { return '<select class="input sin" data-sk="' + k + '" data-i="' + i + '" data-j="' + j + '"><option value="">—</option>' + setAgents().map(function (a) { return '<option value="' + esc(a) + '"' + (v === a ? ' selected' : '') + '>' + esc(title(a)) + '</option>'; }).join('') + '</select>'; };
  var COLS = {
    config: { h: [St.key, St.value], cell: function (r, i, j, ed) { if (j === 0) return '<b>' + esc(r[0]) + '</b><div class="muted" style="font-size:11px">' + (St.cfgHelp[r[0]] || '') + '</div>'; return ed ? inp(r[1], i, 1, 'config', 'number', ' step="any" min="0" style="max-width:120px"') : esc(r[1]) + ' ' + changeTag(r[1], cfgAt(r[0], addMonth(setMonth(), -1) + '-15')); } },
    target: { h: [St.product, St.weekly, St.daily], cell: function (r, i, j, ed) { if (j === 0) return '<b>' + (Lx.products[r[0]] || r[0]) + '</b>'; if (ed) return inp(r[j], i, j, 'target', 'number', ' min="0" step="any" style="max-width:100px"'); var pv = tgtAt(r[0], addMonth(setMonth(), -1) + '-15'); return esc(r[j]) + ' ' + changeTag(r[j], pv ? (j === 1 ? pv.weekly : pv.daily) : null); } },
    map: { h: [St.agent, St.product, St.from, St.active], cell: function (r, i, j, ed) {
      if (!ed) return j === 0 ? esc(title(r[0])) : j === 1 ? (Lx.products[r[1]] || r[1]) : j === 3 ? (r[3] === 'N' ? pill(St.cutTag, 'bad') : pill(St.activeTag, 'good')) : esc(r[j]);
      return j === 0 ? inp(title(r[0]), i, 0, 'map', 'text', ' list="agList" placeholder="NAMA AGENT"') : j === 1 ? prodSel(r[1], i, 1, 'map') : j === 2 ? inp(r[2], i, 2, 'map', 'date') : yn(r[3], i, 3, 'map'); } },
    override: { h: [St.agent, St.week, St.target, St.note], cell: function (r, i, j, ed) {
      if (!ed) return j === 0 ? esc(title(r[0])) : esc(r[j]);
      return j === 0 ? agSel(r[0], i, 0, 'override') : j === 1 ? inp(r[1], i, 1, 'override', 'date') : j === 2 ? inp(r[2], i, 2, 'override', 'number', ' min="0" step="any" style="max-width:100px"') : inp(r[3], i, 3, 'override', 'text', ' placeholder="mis. izin 2 hari"'); } }
  };
  var card = function (kind, title0, help, canAdd, emptyTxt) {
    var ed = S.setEdit === kind, rows = ed ? S.draft : setRows(kind), C = COLS[kind];
    var btns = !admin ? '' : ed ? '<button type="button" class="btn" data-act="setCancel">' + St.cancel + '</button><button type="button" class="btn primary" data-act="setSave">' + ic('check', 16) + St.save + '</button>'
      : (kind === 'map' ? '<button type="button" class="btn" data-act="cutOpen"' + (S.setEdit ? ' disabled' : '') + '>' + ic('logout', 15) + St.cutBtn + '</button>' : '') +
        '<button type="button" class="btn" data-act="setEdit" data-k="' + kind + '"' + (S.setEdit ? ' disabled' : '') + '>' + ic('edit', 15) + St.edit + '</button>';
    var body = rows.length ? '<div class="scroll"><table class="t sett"><thead><tr>' + C.h.map(function (h) { return '<th>' + h + '</th>'; }).join('') + (ed && canAdd ? '<th></th>' : '') + '</tr></thead><tbody>' +
      rows.map(function (r, i) { return '<tr>' + C.h.map(function (_, j) { return '<td>' + C.cell(r, i, j, ed) + '</td>'; }).join('') + (ed && canAdd ? '<td><button type="button" class="ib" data-act="setDel" data-i="' + i + '" aria-label="' + St.del + '" title="' + St.del + '">' + ic('x', 15) + '</button></td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>'
      : '<div class="muted" style="font-size:13px;padding:10px 0">' + (emptyTxt || '—') + '</div>';
    if (kind === 'config' || kind === 'target') { var src = setSource(kind); help = '<span class="pill ' + (src === 'own' ? 'good' : 'mute') + '">' + (src === 'own' ? fmt(St.own, { m: monthLabel(setMonth()) }) : src && src !== '0' ? fmt(St.inherit, { m: monthLabel(src) }) : St.inheritInit) + '</span>' + (ed ? ' ' + fmt(St.editFor, { m: monthLabel(setMonth()) }) : ''); }
    return '<div class="card' + (ed ? ' editing' : '') + '"><div class="row between" style="margin-bottom:6px"><h3>' + title0 + '</h3><div class="row" style="gap:8px">' + btns + '</div></div>' +
      (help ? '<div class="muted" style="font-size:12px;margin-bottom:8px">' + help + '</div>' : '') + body +
      (ed && canAdd ? '<button type="button" class="btn" style="margin-top:10px" data-act="setAdd">' + ic('plus', 15) + St.add + '</button>' : '') + '</div>';
  };
  var mlist = {}, cm = curMonth(), lo = (b.range && b.range.min ? b.range.min.slice(0, 7) : cm);
  (b.targetsHist || []).concat(b.configHist || []).forEach(function (x) { if (x.m && x.m < lo) lo = x.m; });
  for (var mm = addMonth(cm, 1); mm >= lo; mm = addMonth(mm, -1)) mlist[mm] = 1;
  var mSel = '<label class="datebox">' + ic('cal', 16) + '<select class="msel" data-act="setMonth" aria-label="' + Lx.month + '"' + (S.setEdit ? ' disabled' : '') + '>' + Object.keys(mlist).map(function (m) { return '<option value="' + m + '"' + (m === setMonth() ? ' selected' : '') + '>' + monthLabel(m) + (m === cm ? ' · ' + St.now : '') + '</option>'; }).join('') + '</select></label>';
  return topbar(Lx.setTitle, Lx.setTitle) + '<div class="row between"><div class="row" style="gap:10px"><b style="font-size:13px">' + Lx.month + '</b>' + mSel + '<span class="muted" style="font-size:13px">' + Lx.setNote + '</span></div><div class="row">' + (admin && b.sheetUrl ? '<a class="btn" href="' + esc(b.sheetUrl) + '" target="_blank" rel="noopener">' + ic('file', 16) + Lx.openSheet + '</a>' : '') +
    '<button type="button" class="btn" data-act="reloadBoot">' + ic('sync', 16) + Lx.refresh + '</button></div></div>' +
    '<datalist id="agList">' + setAgents().map(function (a) { return '<option value="' + esc(title(a)) + '">'; }).join('') + '</datalist>' +
    '<div class="grid g3">' + card('config', 'CONFIG', '', false) + card('target', 'TARGET', '', false) + '</div>' +
    histTable() + '<div class="grid g3">' + card('map', 'AGENT_MAP', St.mapHelp, true) + card('override', 'TARGET_OVERRIDE', St.ovHelp, true, fmt(St.ovEmptyM, { m: monthLabel(setMonth()) })) + '</div>';
}

/* ---------- CUT OFF AGENT ---------- */
function showCutoff() {
  var St = L().stg, today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  var ags = setAgents().filter(function (a) { return activeOn(a, today); });
  S.modal = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cot"><form class="card" id="cutForm" style="display:flex;flex-direction:column;gap:12px;max-width:460px">' +
    '<h3 id="cot">' + St.cutTitle + '</h3><div class="muted" style="font-size:12.5px;line-height:1.5">' + St.cutHelp + '</div>' +
    '<div class="field"><label for="co_ag">' + St.agent + '</label><select id="co_ag" class="input" required><option value="">—</option>' + ags.map(function (a) { return '<option value="' + esc(a) + '">' + esc(title(a)) + ' · ' + (L().products[prodOf(a, today)] || '') + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label for="co_d">' + St.cutDate + '</label><input id="co_d" type="date" class="input" value="' + today + '" required><span class="muted" style="font-size:11.5px">' + St.cutDateHint + '</span></div>' +
    '<label class="row" style="gap:8px;font-size:13px;cursor:pointer"><input id="co_u" type="checkbox" checked> ' + St.cutUser + '</label>' +
    '<div id="coErr" class="err" role="alert"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="closeModal">' + St.cancel + '</button><button type="submit" class="btn primary">' + St.cutSave + '</button></div></form></div>';
  render();
}

/* ---------- CHANGE PASSWORD ---------- */
function showChangePass(force) {
  var Lx = L();
  S.modal = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cpt"><form class="card" id="cpForm" style="display:flex;flex-direction:column;gap:12px"><h3 id="cpt">' + Lx.cpTitle + '</h3>' +
    '<div class="field"><label for="cp0">' + Lx.cpOld + '</label><input id="cp0" type="password" class="input" autocomplete="current-password"></div>' +
    '<div class="field"><label for="cp1">' + Lx.cpNew + '</label><input id="cp1" type="password" class="input" autocomplete="new-password"></div>' +
    '<div class="field"><label for="cp2">' + Lx.cpNew2 + '</label><input id="cp2" type="password" class="input" autocomplete="new-password"></div>' +
    '<div id="cpErr" class="err" role="alert"></div><div class="row" style="justify-content:flex-end">' + (force ? '' : '<button type="button" class="btn" data-act="closeModal">' + Lx.upCancel + '</button>') + '<button type="submit" class="btn primary">' + Lx.save + '</button></div></form></div>';
  render();
}

/* ------------------------------ EXPORT PPT ------------------------------ */
/* Versi demo: menu & pilihan periode sama dengan aslinya; pembuatan file .pptx dimatikan. */
var PT = {
  ID: { btn: 'Export PPT', title: 'Export PPT', type: 'Jenis laporan', weekly: 'Weekly Report', monthly: 'Monthly Report', week: 'Pilih minggu', month: 'Pilih bulan', make: 'Buat PPT', making: 'Menyusun slide...', done: 'PPT berhasil dibuat', noData: 'Tidak ada data di periode ini.', demo: 'Versi demo: file PPT (9–11 slide) tidak dibuat di website ini.' },
  EN: { btn: 'Export PPT', title: 'Export PPT', type: 'Report type', weekly: 'Weekly Report', monthly: 'Monthly Report', week: 'Choose week', month: 'Choose month', make: 'Create PPT', making: 'Building slides...', done: 'PPT created', noData: 'No data in this period.', demo: 'Demo version: the PPT file (9–11 slides) is not generated on this website.' }
};
function P() { return PT[S.lang]; }
function strip(h) { var d = document.createElement('div'); d.innerHTML = String(h || ''); return d.textContent || ''; }
function pptWeeks() {
  var ds = {}; (S.cache || []).forEach(function (r) { ds[monday(r[0])] = 1; });
  return Object.keys(ds).sort().reverse();
}
function pptMonths() {
  var ds = {}; (S.cache || []).forEach(function (r) { ds[r[0].slice(0, 7)] = 1; });
  return Object.keys(ds).sort().reverse();
}
function showPptModal() {
  var p = P(), Lx = L(), w = pptWeeks(), m = pptMonths();
  if (!w.length) { toast(Lx.noData); return; }
  S.pptType = S.pptType || 'weekly';
  var wOpt = w.map(function (x) { var e = addD(x, 5); return '<option value="' + x + '">' + dd(x) + ' – ' + ddy(e) + '</option>'; }).join('');
  var mOpt = m.map(function (x) { return '<option value="' + x + '">' + Lx.monthsLong[+x.slice(5) - 1] + ' ' + x.slice(0, 4) + '</option>'; }).join('');
  S.modal = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="pt"><div class="card" style="display:flex;flex-direction:column;gap:14px;max-width:460px">' +
    '<div class="row" style="gap:10px"><img src="' + PG_LOGO + '" alt="" style="height:44px"><div><h3 id="pt">' + p.title + '</h3><span class="muted" style="font-size:12px">PowerPoint (.pptx) · 16:9</span></div></div>' +
    '<div class="field"><label>' + p.type + '</label><div class="seg" role="group" style="align-self:flex-start"><button type="button" data-act="pptType" data-v="weekly" class="' + (S.pptType === 'weekly' ? 'on' : '') + '">' + p.weekly + ' · 9 slide</button><button type="button" data-act="pptType" data-v="monthly" class="' + (S.pptType === 'monthly' ? 'on' : '') + '">' + p.monthly + ' · 11 slide</button></div></div>' +
    (S.pptType === 'weekly' ? '<div class="field"><label for="pptW">' + p.week + '</label><select id="pptW" class="input">' + wOpt + '</select></div>' : '<div class="field"><label for="pptM">' + p.month + '</label><select id="pptM" class="input">' + mOpt + '</select></div>') +
    '<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="closeModal">' + Lx.upCancel + '</button><button type="button" class="btn primary" data-act="pptMake">' + ic('file', 16) + p.make + '</button></div></div></div>';
  render();
}
function makePpt() { S.modal = ''; render(); toast(P().demo); }

/* ------------------------------ AUTH FLOW ------------------------------ */
function afterLogin() {
  busy(true);
  return api('apiBootstrap', S.token).then(function (b) {
    S.boot = b; S.user = b.user; S.cache = null; verCheck(b.ver, b.appUrl);
    if (S.user.role === 'AGENT') { S.f.agent = ''; S.view = 'dash'; }
    return loadData();
  }).then(function () { busy(false); render(); presStart(); if (S.mustChange) showChangePass(true); })
    .catch(function (e) { busy(false); S.user = null; render(); if (e.code !== 'ERR_SESSION') toast(errText(e)); });
}
function logout(silent) {
  if (S.token && !silent) api('apiLogout', S.token).catch(function () {});
  presStop(); store.del('kltm_token'); S.cache = null; S.token = null; S.user = null; S.boot = null; S.modal = ''; S.up = null; S.users = null; S.log = null;
  render();
  if (silent) toast(L().err.ERR_SESSION);
}

/* ------------------------------ EVENTS ------------------------------ */
document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.fsKey) { S.fsKey = null; render(); } });
document.addEventListener('click', function (ev) {
  if (S.presOpen && !ev.target.closest('[data-preschip]')) { S.presOpen = false; presChipRefresh(); }
  if (ev.target.closest('[data-act="presToggle"]')) { S.presOpen = !S.presOpen; presChipRefresh(); return; }
  var el = ev.target.closest('[data-act]');
  if (!el) return;
  var a = el.getAttribute('data-act'), v = el.getAttribute('data-v');
  if (el.tagName === 'A' && a !== 'updReload') ev.preventDefault();
  if (a === 'lang') { S.lang = v; store.set('kltm_lang', v, true); render(); }
  else if (a === 'theme') { var h = document.documentElement; h.classList.add('theme-anim'); S.theme = v; store.set('kltm_theme', v, true); applyTheme(); document.querySelectorAll('[data-act=theme]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); setTimeout(function () { h.classList.remove('theme-anim'); }, 450); }
  else if (a === 'togglePass') { var p = document.getElementById('lp'); p.type = p.type === 'password' ? 'text' : 'password'; }
  else if (a === 'forgot') { toast(L().forgotMsg); }
  else if (a === 'go') {
    S.view = v; S.modal = '';
    if (v === 'users' && !S.users) { loadUsers(); return; }
    if (v === 'upload' && !S.log) { loadLog().then(render); }
    render();
  }
  else if (a === 'logout') { logout(false); }
  else if (a === 'chpass') { showChangePass(false); }
  else if (a === 'preset') { S.f.preset = v; if (v !== 'custom') { S.f.from = ''; loadData().then(render); } else render(); }
  else if (a === 'applyRange') {
    var f = document.getElementById('fFrom').value, t = document.getElementById('fTo').value;
    if (f && t) { if (f > t) { var x = f; f = t; t = x; } S.f.from = f; S.f.to = t; loadData().then(render); }
  }
  else if (a === 'openAgent') { S.detailAgent = v; S.view = 'agent'; render(); }
  else if (a === 'csv') { exportCsv(); }
  else if (a === 'upCancel') { S.up = null; render(); }
  else if (a === 'upSave') { saveUpload(); }
  else if (a === 'loadLog') { loadLog().then(render); }
  else if (a === 'loadUsers') { loadUsers(); }
  else if (a === 'editUser') { S.editUser = (S.users || []).filter(function (u) { return u.username === v; })[0]; render(); }
  else if (a === 'cancelEdit') { S.editUser = null; render(); }
  else if (a === 'saveUser') {
    var u = { username: document.getElementById('uf_username').value.trim(), name: document.getElementById('uf_name').value.trim(), password: document.getElementById('uf_pass').value.trim(),
      role: document.getElementById('uf_role').value, agent: document.getElementById('uf_agent').value, status: document.getElementById('uf_status').value };
    var isNew = !S.editUser; busy(true);
    api('apiSaveUser', S.token, u, isNew).then(function (r) { busy(false); S.editUser = null; return loadUsers().then(function () { if (r && r.temp) showTemp(u.username, r.temp); else toast('✓'); }); })
      .catch(function (e) { busy(false); toast(errText(e)); });
  }
  else if (a === 'resetUser') { busy(true); api('apiResetPassword', S.token, v).then(function (r) { busy(false); showTemp(v, r.temp); loadUsers(); }).catch(function (e) { busy(false); toast(errText(e)); }); }
  else if (a === 'copyTemp') { var tv = document.getElementById('tempVal').textContent; try { navigator.clipboard.writeText(tv); } catch (e) {} toast(L().copied); }
  else if (a === 'closeModal') { S.modal = ''; render(); }
  else if (a === 'cutOpen') { showCutoff(); }
  else if (a === 'crToggle') { S.crHide = S.crHide || {}; S.crHide[v] = !S.crHide[v]; render(); }
  else if (a === 'pptOpen') { showPptModal(); }
  else if (a === 'pptType') { S.pptType = v; showPptModal(); }
  else if (a === 'pptMake') { makePpt(); }
  else if (a === 'fsToggle') { var cd = el.closest('.card'); S.fsKey = cd.classList.contains('fscard') ? null : fsKey(cd); render(); return; }
  else if (a === 'updReload') { ev.preventDefault(); location.reload(); return; }
  else if (a === 'setEdit') { S.setEdit = el.getAttribute('data-k'); S.draft = JSON.parse(JSON.stringify(setRows(S.setEdit))); render(); }
  else if (a === 'setCancel') { S.setEdit = null; S.draft = null; render(); }
  else if (a === 'setAdd') { var today = new Date().toISOString().slice(0, 10); S.draft.push(S.setEdit === 'map' ? ['', '', today, 'Y'] : ['', today.slice(0, 7) === setMonth() ? today : setMonth() + '-01', 0, '']); render(); }
  else if (a === 'setDel') { S.draft.splice(+el.getAttribute('data-i'), 1); render(); }
  else if (a === 'setSave') {
    var kind = S.setEdit, St = L().stg;
    var payload = S.draft;
    if (kind === 'override') payload = S.boot.overrides.filter(function (o) { return !inMonth(o.week, setMonth()); }).map(function (o) { return [o.agent, o.week, o.target, o.note]; }).concat(S.draft);
    busy(true); api('apiSaveSettings', S.token, kind, payload, setMonth()).then(function (b) { verCheck(b.ver, b.appUrl);
      S.boot = b; S.setEdit = null; S.draft = null;
      toast(fmt(St.saved, { k: kind.toUpperCase() }) + (b.remapped ? fmt(St.remapped, { n: n0(b.remapped) }) : ''));
      return kind === 'map' ? loadData(true) : null;
    }).then(function () { busy(false); render(); }).catch(function (e) { busy(false); toast(errText(e)); });
  }
  else if (a === 'remap') { busy(true); api('apiRemapProducts', S.token).then(function (n) { busy(false); toast(fmt(L().remapDone, { n: n })); return loadData(true); }).then(render).catch(function (e) { busy(false); toast(errText(e)); }); }
  else if (a === 'reloadBoot') { busy(true); api('apiBootstrap', S.token).then(function (b) { S.boot = b; verCheck(b.ver, b.appUrl); return loadData(true); }).then(function () { busy(false); render(); }).catch(function (e) { busy(false); toast(errText(e)); }); }
});
document.addEventListener('change', function (ev) {
  var el = ev.target, a = el.getAttribute('data-act');
  if (el.id === 'fileIn') { handleFile(el.files[0]); return; }
  if (el.id === 'fFrom' || el.id === 'fTo') {
    var fr = document.getElementById('fFrom').value, to = document.getElementById('fTo').value;
    if (fr && to) { if (fr > to) { var sw = fr; fr = to; to = sw; } S.f.from = fr; S.f.to = to; loadData().then(render); }
    return;
  }
  if (el.hasAttribute('data-sk') && S.draft) { S.draft[+el.getAttribute('data-i')][+el.getAttribute('data-j')] = el.value; return; }
  if (a === 'setMonth') { S.setMonth = el.value; render(); return; }
  if (a === 'fMonth') { if (!el.value) return; var r0 = S.boot.range, mf = el.value + '-01', ml = new Date(Date.UTC(+el.value.slice(0, 4), +el.value.slice(5, 7), 0)).toISOString().slice(0, 10);
    S.f.from = mf < r0.min ? r0.min : mf; S.f.to = ml > r0.max ? r0.max : ml; loadData().then(render); return; }
  if (a === 'fAgent') { S.f.agent = el.value; render(); }
  else if (a === 'fProduct') { S.f.product = el.value; render(); }
  else if (a === 'fCompare') { S.f.compare = el.checked; render(); }
  else if (a === 'pickAgent') { S.detailAgent = el.value; render(); }
});
document.addEventListener('input', function (ev) {
  if (ev.target.hasAttribute && ev.target.hasAttribute('data-sk') && S.draft) { S.draft[+ev.target.getAttribute('data-i')][+ev.target.getAttribute('data-j')] = ev.target.value; return; }
  if (ev.target.getAttribute('data-act') === 'userQ') {
    S.userQ = ev.target.value; var pos = ev.target.selectionStart; render();
    var i = document.querySelector('[data-act="userQ"]'); if (i) { i.focus(); i.setSelectionRange(pos, pos); }
  }
});
document.addEventListener('submit', function (ev) {
  ev.preventDefault();
  if (ev.target.id === 'loginForm') {
    var u = document.getElementById('lu').value, p = document.getElementById('lp').value, rem = document.getElementById('lr').checked;
    var err = document.getElementById('loginErr'); err.textContent = '';
    busy(true);
    api('apiLogin', u, p).then(function (r) {
      busy(false); S.token = r.token; S.mustChange = r.mustChange; store.set('kltm_token', r.token, rem); afterLogin();
    }).catch(function (e) { busy(false); err.textContent = errText(e); });
  }
  if (ev.target.id === 'cutForm') {
    var ag = document.getElementById('co_ag').value, cd = document.getElementById('co_d').value, cu = document.getElementById('co_u').checked, ce0 = document.getElementById('coErr');
    if (!ag || !cd) { ce0.textContent = L().stg.cutNeed; return; }
    busy(true);
    api('apiCutoffAgent', S.token, ag, cd, cu).then(function (b) {
      S.boot = b; S.modal = ''; verCheck(b.ver, b.appUrl);
      toast(fmt(L().stg.cutDone, { a: title(ag), d: ddy(cd) }) + (b.usersOff ? fmt(L().stg.cutUsersOff, { n: b.usersOff }) : ''));
      return loadData(true);
    }).then(function () { busy(false); render(); }).catch(function (e) { busy(false); ce0.textContent = errText(e); });
    return;
  }
  if (ev.target.id === 'cpForm') {
    var o = document.getElementById('cp0').value, n1v = document.getElementById('cp1').value, n2v = document.getElementById('cp2').value, ce = document.getElementById('cpErr');
    if (n1v !== n2v) { ce.textContent = L().cpMismatch; return; }
    busy(true);
    api('apiChangePassword', S.token, o, n1v).then(function () { busy(false); S.mustChange = false; S.modal = ''; render(); toast(L().cpDone); })
      .catch(function (e) { busy(false); ce.textContent = errText(e); });
  }
});
['dragover', 'dragenter'].forEach(function (t) { document.addEventListener(t, function (ev) { var z = ev.target.closest && ev.target.closest('#dropZone'); if (z) { ev.preventDefault(); z.classList.add('over'); } }); });
document.addEventListener('dragleave', function (ev) { var z = ev.target.closest && ev.target.closest('#dropZone'); if (z) z.classList.remove('over'); });
document.addEventListener('drop', function (ev) { var z = ev.target.closest && ev.target.closest('#dropZone'); if (z) { ev.preventDefault(); handleFile(ev.dataTransfer.files[0]); } });

/* ------------------------------ START ------------------------------ */
applyTheme();
if (S.token) afterLogin(); else render();
window.__KL = S;
})();
