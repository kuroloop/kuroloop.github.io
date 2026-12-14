/* Kuro Loop: alat bantu bersama (bahasa, format angka, data dummy, grafik). */
(function () {
const C = window.KLC = {};
let LANG = 'id';
try { LANG = localStorage.getItem('kl-lang') || ((navigator.language || 'id').toLowerCase().startsWith('en') ? 'en' : 'id'); } catch (e) {}
C.lang = () => LANG;
C.setLang = l => { LANG = l; try { localStorage.setItem('kl-lang', l); } catch (e) {} };
C.t = o => o == null ? '' : (typeof o === 'string' || typeof o === 'number' ? String(o) : (o[LANG] ?? o.id));
C.L = (id, en) => LANG === 'id' ? id : en;
C.nf = (n, d = 0) => new Intl.NumberFormat(LANG === 'id' ? 'id-ID' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
C.rp = n => 'Rp' + C.nf(Math.round(n));
C.rpS = n => { const a = Math.abs(n), s = n < 0 ? '-' : ''; return a >= 1e9 ? s + 'Rp' + C.nf(a / 1e9, 2) + C.L(' M', ' B') : a >= 1e6 ? s + 'Rp' + C.nf(a / 1e6, 1) + C.L(' jt', ' M') : a >= 1e3 ? s + 'Rp' + C.nf(a / 1e3, 0) + C.L(' rb', 'K') : s + C.rp(a); };
C.pct = (n, d = 1) => C.nf(n, d) + '%';
C.sgn = (n, d = 2) => (n >= 0 ? '+' : '−') + C.nf(Math.abs(n), d);
C.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
C.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* data dummy bersama */
C.STAGES = [ // nama tahap dummy + target repay rate dummy (%)
  { k: 'r2', n: 'Reminder 2', tg: 34, g: 'R' }, { k: 'r1', n: 'Reminder 1', tg: 36, g: 'R' }, { k: 'r0', n: 'Reminder 0', tg: 35, g: 'R' },
  { k: 'c1', n: 'Collection 1', tg: 14, g: 'C' }, { k: 'c2', n: 'Collection 2', tg: 7, g: 'C' }, { k: 'c3', n: 'Collection 3', tg: 3.5, g: 'C' },
  { k: 'c4', n: 'Collection 4', tg: 2, g: 'C' }, { k: 'c5', n: 'Collection 5', tg: 1, g: 'C' }
];
C.TEAMS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot'];
C.NAMES = ['Rina Puspita', 'Bagas Pratama', 'Tegar Saputra', 'Salsa Amelia', 'Yoga Firmansyah', 'Mila Kartika', 'Hana Lestari', 'Dimas Wicaksono', 'Putri Anjani', 'Reza Maulana', 'Fajar Nugraha', 'Intan Permata', 'Galih Setiawan', 'Laras Ayu', 'Nanda Prakoso', 'Wulan Sari', 'Bima Aditya', 'Citra Dewanti', 'Arif Hidayat', 'Sekar Melati', 'Raka Wijaya', 'Tiara Lestiani', 'Kevin Halim', 'Nadia Rahma'];
C.WEEKS = () => [C.L('Minggu 1', 'Week 1'), C.L('Minggu 2', 'Week 2'), C.L('Minggu 3', 'Week 3'), C.L('Minggu 4', 'Week 4')];
C.MON = () => C.L('Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des', 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
C.DAYS = () => C.L('Sen Sel Rab Kam Jum Sab Min', 'Mon Tue Wed Thu Fri Sat Sun').split(' ');

/* grafik (warna mock selalu terang) */
C.col = { ink: '#1C2033', soft: '#6A7085', line: '#ECEAE3', g: '#1F9E5A', g2: '#3DDC84', warn: '#E07B39', blue: '#3557C4', amber: '#D9A21B', red: '#C23B3B', purple: '#7B4FC4', pink: '#D6487E', gray: '#B9BCC6' };
let charts = [], pending = [];
C.chart = (id, cfg) => pending.push(() => {
  const el = document.getElementById(id); if (!el || !window.Chart) return;
  Chart.defaults.color = C.col.soft; Chart.defaults.borderColor = C.col.line; Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; Chart.defaults.font.size = 10.5;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false, animation: { duration: reduce ? 0 : 700 },
    plugins: Object.assign({ legend: { labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, padding: 10 } } }, (cfg.options || {}).plugins || {}),
    interaction: { mode: 'index', intersect: false } }, cfg.options || {});
  if (cfg.options.plugins.legend === false) cfg.options.plugins.legend = { display: false };
  const prev = Chart.getChart(el); if (prev) { prev.destroy(); charts = charts.filter(c => c !== prev); }
  charts.push(new Chart(el, cfg));
});
C.flush = () => { charts = charts.filter(c => { if (c.canvas && c.canvas.isConnected) return true; c.destroy(); return false; }); if (!window.Chart) return; const p = pending; pending = []; p.forEach(f => f()); };
C.reset = () => { charts.forEach(c => c.destroy()); charts = []; pending = []; };
C.redrawLater = fn => { C.redraw = fn; };
C.pctAxis = { ticks: { callback: v => v + '%' } };
C.jtAxis = { ticks: { callback: v => C.nf(v / 1e6) + C.L(' jt', ' M') } };

/* bagian kecil mock */
C.kpi = (l, v, d, cls = '') => `<div class="kpi"><small>${l}</small><b>${v}</b>${d ? `<em class="${cls}">${d}</em>` : ''}</div>`;
C.hbar = (l, v, max, txt, color, mark) => `<div><span>${l}</span><div class="bar"><i style="width:${Math.max(2, Math.min(100, v / max * 100))}%;${color ? 'background:' + color : ''}"></i>${mark != null ? `<b style="left:${Math.min(100, mark / max * 100)}%"></b>` : ''}</div><span>${txt}</span></div>`;
C.seg = (id, opts, on) => `<div class="seg" id="${id}" role="group">${opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === on}">${o[1]}</button>`).join('')}</div>`;
C.bindSeg = (id, fn) => { const s = document.getElementById(id); if (!s) return; s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); }); };
C.$ = id => document.getElementById(id);
C.heatC = v => `color-mix(in srgb, #1F9E5A ${Math.round(8 + Math.max(0, Math.min(1, v)) * 80)}%, #F4F3EE)`;
C.redC = v => `color-mix(in srgb, #C23B3B ${Math.round(8 + Math.max(0, Math.min(1, v)) * 70)}%, #F4F3EE)`;
C.pill = (txt, cls = '') => `<span class="pill ${cls}">${txt}</span>`;
C.gapCls = g => g >= 0 ? 'up' : g > -1 ? 'wn' : 'dn';
C.ini = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);
})();
