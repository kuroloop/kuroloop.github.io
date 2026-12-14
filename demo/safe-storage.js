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
