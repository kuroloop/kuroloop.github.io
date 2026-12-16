/* Kuro Loop v2: beranda, tur sistem, video, harga, router. */
(function () {
const C = window.KLC, K = window.KL, T = K.T, S = window.KLS || [];
const t = C.t, L = C.L, esc = C.esc;
const app = document.getElementById('app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEC = { tentang: 'about', project: 'projects', animasi: 'anim', harga: 'pricing', kontak: 'contact' };
const sys = slug => S.find(s => s.slug === slug);
const wa = msg => `https://wa.me/${K.contact.wa}?text=${encodeURIComponent(msg)}`;
const IC = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12Z"/><path d="M9 9.5c.3 2 2 3.8 4.5 4.6l1.2-1.1 1.8.8"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  li: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
  snd0: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>',
  snd1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
  ach: ['<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v16"/>', '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="m16 4 2 2 3-3"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>']
};
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

/* ---------- aplikasi asli di dalam bingkai ---------- */
const BASE = s => s.device === 'ph' ? 390 : 1280;
function frame(s, live) {
  return `<div class="fr${live ? ' live' : ''}" data-base="${BASE(s)}"><iframe src="${s.demo}?auto=1" title="${esc(t(s.title))}" loading="lazy" ${live ? '' : 'tabindex="-1" aria-hidden="true"'}></iframe><span class="frl">${t(T.loading)}</span></div>`;
}
const ro = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => fitOne(e.target))) : null;
function fitOne(fr) {
  const f = fr.querySelector('iframe'), w = fr.clientWidth, h = fr.clientHeight; if (!f || !w || !h) return;
  let base = +fr.dataset.base; if (fr.classList.contains('live') && base > 500 && w < 720) base = w;
  const sc = Math.min(1, w / base);
  f.style.width = base + 'px'; f.style.height = Math.ceil(h / sc) + 'px'; f.style.transform = sc < 1 ? `scale(${sc})` : '';
}
function fit(root) {
  (root || document).querySelectorAll('.fr').forEach(fr => {
    fitOne(fr);
    if (!fr._on) { fr._on = 1; if (ro) ro.observe(fr); const f = fr.querySelector('iframe'); f.addEventListener('load', () => setTimeout(() => fr.classList.add('ok'), 700)); }
  });
}
addEventListener('resize', () => fit());
// buka menu di dalam aplikasi: klik selector satu per satu, tunggu sampai terlihat
function navFrame(f, steps) {
  clearInterval(f._nv); let n = 0, i = 0;
  f._nv = setInterval(() => {
    if (++n > 80 || i >= steps.length) return clearInterval(f._nv);
    let d; try { d = f.contentDocument; } catch (e) { return clearInterval(f._nv); }
    if (!d || !d.body) return;
    const el = [...d.querySelectorAll(steps[i])].find(x => x.getClientRects().length);
    if (el) { el.click(); i++; }
  }, 250);
}
const run = f => { try { f && f(); } catch (e) { console.error(e); } };

/* ---------- header, footer ---------- */
function chrome() {
  document.documentElement.lang = C.lang();
  const nav = document.getElementById('nav');
  nav.innerHTML = Object.keys(SEC).map(h => `<a href="#${h}">${t(T.nav[SEC[h]])}</a>`).join('');
  nav.onclick = e => { if (e.target.closest('a')) nav.classList.remove('open'); };
  document.getElementById('order').textContent = t(T.order);
  document.getElementById('order').href = wa(L('Halo Kuro Loop, saya mau pesan jasa.', 'Hi Kuro Loop, I would like to order a service.'));
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === C.lang()));
  const c = K.contact;
  document.getElementById('foot').innerHTML = `<div class="wrap"><div class="cols">
    <div><img class="logo" src="assets/img/logo-gelap.svg" alt="Kuro Loop"><p>${t(T.footTag)}</p></div>
    <div><h5>${t(T.footProj)}</h5>${S.map(s => `<a href="#p-${s.slug}">${t(s.title)}</a>`).join('')}</div>
    <div><h5>${t(T.footSvc)}</h5>${K.prices.map(g => `<a href="#harga">${t(g.g)}</a>`).join('')}</div>
    <div><h5>${t(T.footContact)}</h5><a href="mailto:${c.email}">${IC.mail}${c.email}</a><a href="${wa('Halo Kuro Loop')}" target="_blank" rel="noopener">${IC.wa}${c.waLabel}</a><a href="${c.ig}" target="_blank" rel="noopener">${IC.ig}${c.igLabel}</a><a href="${c.linkedin}" target="_blank" rel="noopener">${IC.li}${c.linkedinLabel}</a></div>
  </div><div class="bot"><span>© 2026 Kuro Loop · ${t(T.footBy)}</span><span>${t(T.dummy)}</span></div></div>`;
}

/* ---------- beranda ---------- */
function home() {
  const c = K.contact, coll = sys('collection'), fam = sys('sarang');
  const hl = coll ? frame(coll) : '', hp = fam ? frame(fam) : '';
  const tabs = S.map(s => ({ s }));
  app.innerHTML = `
  <section class="hero"><div class="wrap">
    <div class="rv">
      <h1>${t(T.heroA)}<br><span class="rot" id="rot">${T.heroRot.map((w, i) => `<span class="${i ? '' : 'on'}">${t(w)}</span>`).join('')}</span></h1>
      <p class="lead">${t(T.heroLead)}</p>
      <div class="btns"><a class="btn pri" href="#project">${t(T.heroCta1)} <span class="arrow">→</span></a><a class="btn sec" href="#harga">${t(T.heroCta2)}</a></div>
      <div class="trust"><span class="av"><img src="assets/img/ikon-gelap.svg" alt=""></span><div><b>Kuro Loop</b>${t(T.trustA)}</div></div>
    </div>
    <div class="stage rv" style="--d:.15s">
      <div class="lap float" style="animation-duration:8s"><div class="scr" data-go="p-collection">${hl}</div></div>
      <div class="ph float"><div class="scr" data-go="p-sarang">${hp}</div></div>
      <div class="chipf keep float" style="left:-6px;top:4px;animation-delay:-2s"><i>↗</i><div>Reminder 35,6%<small>${L('+0,6 poin vs target', '+0.6 pts vs target')}</small></div></div>
      <div class="chipf float" style="left:30%;bottom:14px;animation-delay:-4s"><i>✉</i><div>${L('Laporan 14.00 terkirim', '14:00 report sent')}<small>${L('ke 3 grup tim', 'to 3 team chats')}</small></div></div>
      <div class="chipf float" style="right:150px;top:-6px;animation-delay:-1s"><i>🔒</i><div>${L('Chat terenkripsi', 'Encrypted chat')}<small>Sarang</small></div></div>
    </div>
  </div>
  <div class="wrap"><div class="ach">${T.ach.map((a, i) => `<div class="rv" style="--d:${i * .08}s"><span class="ico">${svg(IC.ach[i])}</span><b>${t(a.b)}</b><span>${t(a.s)}</span></div>`).join('')}</div></div></section>
  <div class="marq" aria-hidden="true"><div class="tr">${[...T.marquee, ...T.marquee].map(m => `<span>${m}</span>`).join('')}</div></div>

  <section class="bd"><div class="wrap">
    <div class="sh rv"><div><span class="kick">${t(T.statsKick)}</span><h2>${t(T.statsTitle)}</h2></div></div>
    <div class="stats">${T.stats.map((s, i) => `<div class="stc c${i + 1} rv" style="--d:${i * .08}s"><b><span class="cnt" data-n="${s.n}">0</span>${s.s}</b><p>${t(s.l)}</p>${svg('<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>').replace('<svg', '<svg class="dec"')}</div>`).join('')}</div>
  </div></section>

  <section class="bd alt" id="tentang"><div class="wrap">
    <div class="about">
      <div class="pcard rv"><img class="ph" src="assets/img/foto.jpg" alt="Bangun Rizky Kumbara" loading="lazy" width="560" height="526"><div class="pl"><img src="assets/img/ikon-gelap.svg" alt=""><div><b>Bangun Rizky Kumbara</b><span>${t(T.aboutPhotoSub)}</span></div></div></div>
      <div class="rv" style="--d:.1s"><span class="kick">${t(T.aboutKick)}</span><h2>${t(T.aboutTitle)}</h2><p class="sub">${t(T.aboutP1)}</p><p class="sub">${t(T.aboutP2)}</p>
        <h4 style="margin-top:24px">${t(T.skillsTitle)}</h4><div class="chips">${T.skills.map(x => `<span class="chip">${x}</span>`).join('')}</div></div>
    </div>
    <div class="steps">${T.steps.map((s, i) => `<div class="rv" style="--d:${i * .08}s"><b>${t(s.b)}</b><span>${t(s.s)}</span></div>`).join('')}</div>
    <div class="visi rv" id="visi"><div class="vv"><span class="kick">${t(T.visiKick)}</span><h2>${t(T.visiTitle)}</h2><h4>${t(T.visiLabel)}</h4><p>${t(T.visi)}</p></div>
      <div class="vm"><h4>${t(T.misiLabel)}</h4><ol>${T.misi.map(x => `<li>${t(x)}</li>`).join('')}</ol></div></div>
  </div></section>

  <section class="bd" id="project"><div class="wrap">
    <div class="sh rv"><div><span class="kick">${t(T.projKick)}</span><h2>${t(T.projTitle)}</h2></div><p class="sub">${t(T.projSub)}</p></div>
    <div class="tabs rv" id="tabs" role="tablist">${tabs.map((x, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${x.s.icon} ${t(x.s.tab || x.s.title)}<span class="prog"></span></button>`).join('')}</div>
    <div class="show rv" id="show"></div>
    <div class="pgrid">${S.map((s, i) => `<a class="pc rv" style="--d:${i * .05}s" href="#p-${s.slug}"><span class="ic">${s.icon}</span><div><b>${t(s.title)}</b><span>${s.pages.length} ${t(T.pages)} · ${t(s.roles)}</span></div></a>`).join('')}</div>
    <p class="note" style="margin-top:14px">${t(T.dummy)}</p>
  </div></section>

  <section class="bd alt" id="animasi"><div class="wrap">
    <div class="sh rv"><div><span class="kick">${t(T.animKick)}</span><h2>${t(T.animTitle)}</h2></div><div class="vnav"><button type="button" id="vp" aria-label="${L('Sebelumnya', 'Previous')}">←</button><button type="button" id="vn" aria-label="${L('Berikutnya', 'Next')}">→</button></div></div>
    <p class="sub rv" style="margin:-20px 0 26px">${t(T.animSub)}</p>
    <div class="vrow" id="vrow">${K.videos.map((v, i) => `<div class="vcard rv${v.wide ? ' wide' : ''}" style="--d:${i * .06}s">
      <div class="ph vid"><div class="scr"><video src="${v.src}" poster="${v.poster}" muted playsinline loop preload="metadata" aria-label="${esc(t(v.t))}"></video></div>
      <button type="button" class="vbtn play" aria-label="${t(T.play)}">${IC.play}</button>${v.mute ? `<span class="vmute">${IC.snd0}${t(T.noSound)}</span>` : `<button type="button" class="vbtn snd" aria-label="${t(T.sound)}" aria-pressed="false">${IC.snd0}</button>`}<span class="vprog"><i></i></span></div>
      <h4>${t(v.t)}</h4><p>${t(v.d)}</p><div class="meta"><span>${t(v.k)}</span><span>${v.len}</span>${v.wip ? `<span>${L('Sedang dikerjakan', 'Work in progress')}</span>` : ''}</div></div>`).join('')}</div>
  </div></section>

  <section class="bd" id="harga"><div class="wrap">
    <div class="sh rv"><div><span class="kick">${t(T.priceKick)}</span><h2>${t(T.priceTitle)}</h2></div><p class="sub">${t(T.priceSub)}</p></div>
    ${K.prices.map(g => `<div class="pgroup rv"><h3>${t(g.g)}</h3></div><div class="prices">${g.items.map((p, i) => `<div class="pr rv ${p.pop ? 'pop' : ''}" style="--d:${i * .06}s">${p.pop ? `<span class="bdg">${t(T.popular)}</span>` : ''}<h3>${t(p.n)}</h3><div class="amt"><small>${t(T.start)}</small>${C.rp(p.p)}</div><div class="meta"><span>⏱ ${p.d} ${t(T.days)}</span><span>✎ ${p.r} ${t(T.rev)}</span></div><ul>${p.i[C.lang()].map(x => `<li>${x}</li>`).join('')}</ul><a class="btn ${p.pop ? 'pri' : 'sec'}" target="_blank" rel="noopener" href="${wa(L(`Halo Kuro Loop, saya mau tanya paket ${t(p.n)}.`, `Hi Kuro Loop, I'd like to ask about the ${t(p.n)} package.`))}">${t(T.ask)}</a></div>`).join('')}</div>`).join('')}
    <div class="pmore"><div class="rv"><h3>${t(T.stepsTitle)}</h3><ol class="ol">${T.orderSteps.map(x => `<li>${t(x)}</li>`).join('')}</ol></div><div class="rv" style="--d:.1s"><h3>${t(T.addonsTitle)}</h3><ul class="ol">${K.addons.map(x => `<li>${t(x)}</li>`).join('')}</ul><p class="note" style="margin:16px 0 0">${t(T.priceNote)}</p></div></div>
  </div></section>

  <section id="kontak"><div class="wrap">${cta()}</div></section>`;

  // hero: mock bisa diklik untuk membuka tur
  app.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => { location.hash = el.dataset.go; }));
  fit();
  // rotasi kata
  const rot = document.getElementById('rot'), ws = [...rot.children]; let ri = 0;
  if (!reduce) timers.push(setInterval(() => { ws[ri].className = 'out'; ri = (ri + 1) % ws.length; ws[ri].className = 'on'; setTimeout(() => ws.forEach((w, j) => { if (j !== ri) w.className = ''; }), 500); }, 2600));
  // showcase
  const show = document.getElementById('show'), tb = document.getElementById('tabs'); let cur = 0, tm;
  const vis = document.createElement('div'); vis.className = 'vis fade'; const txt = document.createElement('div'); const made = {};
  const paint = i => { cur = i; const s = tabs[i].s;
    tb.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-selected', j === i); const pr = b.querySelector('.prog'); pr.style.animation = 'none'; void pr.offsetWidth; pr.style.animation = ''; });
    if (!made[s.slug]) { const d = document.createElement('div'); d.className = s.device === 'ph' ? 'ph' : 'lap'; d.innerHTML = `<div class="scr" data-go="p-${s.slug}">${frame(s)}</div>`; d.querySelector('[data-go]').addEventListener('click', () => { location.hash = 'p-' + s.slug; }); vis.appendChild(d); made[s.slug] = d; }
    Object.values(made).forEach(d => { d.hidden = d !== made[s.slug]; });
    vis.classList.toggle('isph', s.device === 'ph');
    if (!txt.isConnected) { show.innerHTML = ''; show.append(txt, vis); }
    txt.className = 'txt'; void txt.offsetWidth; txt.className = 'txt fade';
    txt.innerHTML = `<span class="dbadge">${t(T.dummyBadge)}</span><h3 style="margin-top:14px">${t(s.title)}</h3><p>${t(s.short)}</p><ul class="pg">${s.pages.map(p => `<li>${t(p.nav)}</li>`).join('')}</ul><a class="btn dark" href="#p-${s.slug}">${t(T.tryLive)} (${s.pages.length} menu) <span class="arrow">→</span></a>`;
    fit(vis); };
  const next = () => { clearTimeout(tm); if (!reduce && !tb.classList.contains('paused')) tm = setTimeout(() => { paint((cur + 1) % tabs.length); next(); }, 7000); };
  timers.push({ clear: () => clearTimeout(tm) });
  tb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; paint(+b.dataset.i); next(); });
  [tb, show].forEach(el => { el.addEventListener('mouseenter', () => { tb.classList.add('paused'); clearTimeout(tm); }); el.addEventListener('mouseleave', () => { tb.classList.remove('paused'); next(); }); });
  if (reduce) tb.classList.add('paused');
  paint(0); next();
  videos();
  counters();
  C.flush();
}

function cta() {
  const c = K.contact;
  return `<div class="cta rv"><img class="dec" src="assets/img/ikon-gelap.svg" alt=""><div><h2>${t(T.ctaTitle)}</h2><p>${t(T.ctaSub)}</p></div>
  <div class="btns"><a class="btn dark" target="_blank" rel="noopener" href="${wa(L('Halo Kuro Loop, saya mau tanya jasa.', 'Hi Kuro Loop, I have a question about your services.'))}">${IC.wa.replace('<svg', '<svg width="20" height="20"')} ${t(T.ctaWa)}</a><a class="btn sec" href="mailto:${c.email}">${IC.mail.replace('<svg', '<svg width="20" height="20"')} ${t(T.ctaMail)}</a></div></div>`;
}

/* ---------- video ---------- */
function videos() {
  const row = document.getElementById('vrow'); if (!row) return;
  const cards = [...row.querySelectorAll('.vcard')];
  const setSnd = (card, on) => { const v = card.querySelector('video'), b = card.querySelector('.snd'); if (!b) return; v.muted = !on; b.innerHTML = on ? IC.snd1 : IC.snd0; b.setAttribute('aria-pressed', on); };
  const play = card => { const v = card.querySelector('video'); const p = v.play(); if (p && p.catch) p.catch(() => card.classList.remove('playing')); };
  cards.forEach(card => {
    const v = card.querySelector('video'), bar = card.querySelector('.vprog i');
    v.addEventListener('play', () => card.classList.add('playing'));
    v.addEventListener('pause', () => card.classList.remove('playing'));
    v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
    card.querySelector('.play').addEventListener('click', e => { e.stopPropagation(); play(card); });
    card.querySelector('.ph').addEventListener('click', e => { if (e.target.closest('.snd')) return; v.paused ? play(card) : v.pause(); });
    const sb = card.querySelector('.snd'); if (sb) sb.addEventListener('click', e => { e.stopPropagation(); const on = v.muted; cards.forEach(o => { if (o !== card) setSnd(o, false); }); setSnd(card, on); if (on) play(card); });
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(en => { const card = en.target, v = card.querySelector('video'); if (en.isIntersecting && en.intersectionRatio >= .6) { if (v.paused) play(card); } else if (!v.paused) v.pause(); }), { threshold: [0, .6] });
    cards.forEach(c => io.observe(c)); observers.push(io);
  }
  const step = d => row.scrollBy({ left: d * (cards[0].offsetWidth + 22), behavior: reduce ? 'auto' : 'smooth' });
  document.getElementById('vp').onclick = () => step(-1); document.getElementById('vn').onclick = () => step(1);
}

/* ---------- angka berjalan + reveal ---------- */
function counters() {
  const els = [...document.querySelectorAll('.cnt')];
  const go = el => { const n = +el.dataset.n; if (reduce) { el.textContent = n; return; } const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  if (!('IntersectionObserver' in window)) return els.forEach(go);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { go(e.target); io.unobserve(e.target); } }), { threshold: .5 });
  els.forEach(e => io.observe(e)); observers.push(io);
}
function reveal() {
  const els = [...document.querySelectorAll('.rv:not(.in)')];
  if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => io.observe(e)); observers.push(io);
}

/* ---------- tur sistem ---------- */
function tour(s, k) {
  const pg = s.pages.find(p => p.k === k) || s.pages[0];
  app.innerHTML = `<section class="dh"><div class="wrap">
    <a class="back" href="#project">← ${t(T.back)}</a><br><span class="kick">${t(T.tourKick)}</span>
    <h1>${s.icon} ${t(s.title)}</h1><p class="lead">${t(s.short)}</p>
    <div class="dmeta"><div><small>${t(T.mPages)}</small><b>${s.pages.length}</b></div><div><small>${t(T.mRoles)}</small><b style="font-size:16px">${t(s.roles)}</b></div><div><small>${t(T.mStack)}</small><b style="font-size:16px">${s.stack}</b></div><div><small>${t(T.mUpdate)}</small><b>${t(s.update)}</b></div></div>
    <div class="flow">${s.flow.map((f, i) => (i ? `<em style="--i:${i * 2 - 1}">→</em>` : '') + `<span style="--i:${i * 2}">${t(f)}</span>`).join('')}</div>
  </div></section>
  <div class="wrap"><div class="tour">
    <nav class="tl" aria-label="${t(T.tourList)}"><h4>${t(T.tourList)}</h4>${s.pages.map((p, i) => `<button type="button" data-k="${p.k}" aria-current="${p === pg}"><i>${i + 1}</i>${t(p.nav)}</button>`).join('')}</nav>
    <div class="tv"><div id="tview"></div><div class="tinfo" id="tinfo"></div></div>
  </div>
  <h2 style="font-size:30px;margin-top:30px">${t(T.others)}</h2><div class="others">${S.filter(x => x !== s).map(x => `<a class="pc" href="#p-${x.slug}"><span class="ic">${x.icon}</span><div><b>${t(x.title)}</b><span>${x.pages.length} ${t(T.pages)}</span></div></a>`).join('')}</div>
  <div style="margin-top:60px">${cta()}</div></div>`;
  const tl = app.querySelector('.tl');
  tl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.k, true); });
  const go = (key, scroll) => {
    const i = s.pages.findIndex(p => p.k === key), p = s.pages[i];
    tl.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.k === key));
    const tv = document.getElementById('tview');
    if (!tv.firstChild) {
      tv.innerHTML = (s.device === 'ph' ? `<div class="phs fade"><div class="ph"><div class="scr">${frame(s, true)}</div></div></div>` : `<div class="lap fade"><div class="scr">${frame(s, true)}</div></div>`) +
        `<div class="fnote"><span>🔑 ${t(s.login)}${s.note ? ' · ' + t(s.note) : ''}</span><a href="${s.demo}?auto=1" target="_blank" rel="noopener">${t(T.fullScreen)} ↗</a></div><p class="fhint">${t(T.frameHint)}</p>`;
      fit(tv);
      if (i > 0) navFrame(tv.querySelector('iframe'), p.go);
    } else navFrame(tv.querySelector('iframe'), p.go);
    const prev = s.pages[i - 1], nx = s.pages[i + 1];
    document.getElementById('tinfo').innerHTML = `<div><span class="kick">${L('Halaman', 'Page')} ${i + 1} / ${s.pages.length}</span><h3>${t(p.nav)}</h3><h4>${t(T.whatTitle)}</h4><ul>${p.what().map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div><h4>${t(T.howTitle)}</h4><p>${p.how()}</p><h4>${t(T.usedBy)}</h4><div class="who">${p.who().map(x => `<span>${x}</span>`).join('')}</div><p style="margin-top:16px"><span class="dbadge">${t(T.dummyBadge)}</span></p></div>`;
    const nav = document.createElement('div'); nav.className = 'tnav'; nav.style.gridColumn = '1 / -1';
    nav.innerHTML = `${prev ? `<button type="button" class="btn sec sm" data-k="${prev.k}">← ${t(prev.nav)}</button>` : '<span></span>'}${nx ? `<button type="button" class="btn pri sm" data-k="${nx.k}">${t(nx.nav)} →</button>` : `<a class="btn pri sm" href="#project">${t(T.others)} →</a>`}`;
    nav.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) go(b.dataset.k, true); });
    document.getElementById('tinfo').appendChild(nav);
    const h = `#p-${s.slug}/${key}`; if (location.hash !== h) history.replaceState(null, '', h);
    if (scroll) document.getElementById('tview').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  go(pg.k);
}

/* ---------- router ---------- */
let timers = [], observers = [], view = '';
function cleanup() { timers.forEach(x => x.clear ? x.clear() : clearInterval(x)); timers = []; observers.forEach(o => o.disconnect()); observers = []; app.querySelectorAll('video').forEach(v => v.pause()); }
function route(force) {
  const h = decodeURIComponent(location.hash.slice(1));
  const m = h.match(/^p-([a-z]+)(?:\/([a-z0-9]+))?$/);
  if (m && sys(m[1])) {
    const key = 'p-' + m[1];
    if (force || view !== key) { cleanup(); C.reset(); view = key; tour(sys(m[1]), m[2]); window.scrollTo(0, 0); reveal(); }
    document.title = t(sys(m[1]).title) + ' · Kuro Loop';
    return;
  }
  if (force || view !== 'home') { cleanup(); C.reset(); view = 'home'; home(); reveal(); }
  document.title = 'Kuro Loop · ' + L('Dashboard, otomasi & aplikasi', 'Dashboards, automation & apps');
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + h));
  if (SEC[h]) { const el = document.getElementById(h); if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: force || reduce ? 'auto' : 'smooth' })); }
  else if (!h) window.scrollTo(0, 0);
}

/* ---------- mulai ---------- */
function start() {
  chrome();
  document.getElementById('lang').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.l === C.lang()) return; C.setLang(b.dataset.l); const y = scrollY; chrome(); route(true); if (!SEC[location.hash.slice(1)]) window.scrollTo(0, y); });
  document.getElementById('burger').addEventListener('click', () => { const n = document.getElementById('nav'); n.classList.toggle('open'); document.getElementById('burger').setAttribute('aria-expanded', n.classList.contains('open')); });
  const hd = document.querySelector('header.top'); const sc = () => hd.classList.toggle('sc', scrollY > 10); addEventListener('scroll', sc, { passive: true }); sc();
  addEventListener('hashchange', () => route(false));
  route(true);
  // layar pembuka: tampil minimal 0,9 detik, paling lama 3 detik
  const sp = document.getElementById('splash'); if (sp) { const t0 = window.__klStart || performance.now(); const done = () => { setTimeout(() => sp.classList.add('done'), Math.max(0, 900 - (performance.now() - t0))); setTimeout(() => sp.remove(), 1600); }; if (document.readyState === 'complete') done(); else { addEventListener('load', done, { once: true }); setTimeout(done, 3000); } }
}
start();
})();
