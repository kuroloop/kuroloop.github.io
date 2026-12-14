/* Kuro Loop demo: kalau penyimpanan browser tidak tersedia (mis. di dalam bingkai preview),
   pakai penyimpanan sementara di memori supaya aplikasi tetap jalan. */
(function () {
  function mem() {
    var d = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
      setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; },
      clear: function () { d = {}; },
      key: function (i) { return Object.keys(d)[i] || null; },
      get length() { return Object.keys(d).length; }
    };
  }
  ['localStorage', 'sessionStorage'].forEach(function (n) {
    try { var s = window[n]; s.setItem('__kl', '1'); s.removeItem('__kl'); }
    catch (e) { try { Object.defineProperty(window, n, { value: mem(), configurable: true }); } catch (x) {} }
  });
})();
/* Form di demo selalu diproses lewat skrip; jangan sampai halaman dimuat ulang. */
document.addEventListener('submit', function (e) { e.preventDefault(); });
/* Kolom password di demo dibuat bukan "password" sungguhan (tetap tampil bertitik),
   supaya browser tidak menawarkan simpan sandi atau memberi peringatan sandi bocor
   untuk sandi demo. */
(function () {
  var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'type');
  function mask(el, on) { el.style.setProperty('-webkit-text-security', on ? 'disc' : 'none'); el.setAttribute('data-klpw', on ? '1' : '0'); }
  function conv(el) {
    if (el.__kl) { d.set.call(el, 'text'); mask(el, true); return; }
    el.__kl = 1;
    d.set.call(el, 'text');
    el.setAttribute('autocomplete', 'off'); el.setAttribute('data-lpignore', 'true'); el.setAttribute('data-1p-ignore', '');
    el.spellcheck = false; el.setAttribute('autocapitalize', 'off');
    mask(el, true);
    Object.defineProperty(el, 'type', { configurable: true,
      get: function () { return el.getAttribute('data-klpw') === '1' ? 'password' : 'text'; },
      set: function (v) { mask(el, String(v).toLowerCase() === 'password'); } });
  }
  function scan(n) {
    if (n.nodeType !== 1) return;
    if (n.tagName === 'INPUT' && (n.getAttribute('type') || '').toLowerCase() === 'password') conv(n);
    if (n.querySelectorAll) [].forEach.call(n.querySelectorAll('input[type=password]'), conv);
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'attributes') scan(m.target); else [].forEach.call(m.addedNodes, scan); });
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['type'] });
})();
