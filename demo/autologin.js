/* Kuro Loop · masuk otomatis ke demo saat dibuka dari website (?auto=1). Data dummy. */
(function () {
  if (!/[?&]auto=1\b/.test(location.search)) return;
  var me = document.currentScript, cfg = me ? me.dataset : {};
  var vis = function (el) { return el && el.getClientRects().length > 0; };
  var setv = function (el, v) {
    var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  var pre = false, n = 0;
  var iv = setInterval(function () {
    if (++n > 120) return clearInterval(iv);
    if (cfg.pre && !pre) { var p = document.querySelector(cfg.pre); if (vis(p)) { p.click(); pre = true; } return; }
    if (cfg.btn) { var b = document.querySelector(cfg.btn); if (vis(b)) { clearInterval(iv); setTimeout(function () { b.click(); }, 200); } return; }
    var pw = [].filter.call(document.querySelectorAll('input[type=password],input[data-klpw]'), vis)[0]; if (!pw) return;
    var box = pw.closest('form') || pw.parentElement.parentElement.parentElement;
    var u = [].filter.call(box.querySelectorAll('input'), function (i) { return i !== pw && vis(i) && /^(text|email|)$/.test(i.getAttribute('type') || ''); })[0];
    clearInterval(iv);
    if (u) setv(u, cfg.u || 'admin');
    setv(pw, cfg.p || 'demo');
    setTimeout(function () {
      var f = pw.closest('form');
      if (f && f.requestSubmit) f.requestSubmit();
      else { var s = box.querySelector('button[type=submit],button'); if (s) s.click(); }
    }, 200);
  }, 150);
})();
