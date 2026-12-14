/* 🏠 Rumah 3D Nagi (tahap 2) — dimuat lazy saat layar Nagi dibuka. three.js r128 dari CDN.
   Perabot dinamis (beli/geser/putar/jual), rumah bertingkat sampai 3 lantai, mandi, nonton TV, main bola.
   Jika 3D gagal dimuat, aplikasi kembali ke kamar 2D lama. */
(function () {
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let loading = null;
  function load() {
    if (window.THREE) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = CDN; s.async = true;
      s.onload = () => (window.THREE ? ok() : no(new Error('three kosong')));
      s.onerror = () => { loading = null; no(new Error('three gagal dimuat')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

  function create(opts) {
    const T = window.THREE;
    const el = document.createElement('div'); el.className = 'h3d';
    const cv = document.createElement('canvas'); el.appendChild(cv);
    const bub = document.createElement('div'); bub.className = 'h3dbub'; el.appendChild(bub);
    const hint = document.createElement('div'); hint.className = 'h3dhint'; hint.textContent = 'Geser untuk putar · cubit untuk zoom · ketuk Nagi'; el.appendChild(hint);
    const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || /Android [1-8]\./.test(navigator.userAgent);
    const renderer = new T.WebGLRenderer({ canvas: cv, antialias: !lowEnd, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowEnd ? 1.25 : 1.75));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = lowEnd ? T.PCFShadowMap : T.PCFSoftShadowMap;
    const scene = new T.Scene(); scene.background = new T.Color(0xCFE9F8);
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 100);

    // ---------- cahaya ----------
    const hemi = new T.HemisphereLight(0xfff4e0, 0xd9b98f, 0.62); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d0, 0.78); sun.position.set(13, 15, 7.5); sun.castShadow = true;
    sun.shadow.mapSize.set(lowEnd ? 1536 : 2048, lowEnd ? 1536 : 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0006;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
    sun.target.position.set(6, 0, 4.5); scene.add(sun, sun.target);
    const lampL = new T.PointLight(0xffc27a, 0, 5, 2); lampL.position.set(5.2, 1.35, 5.1); scene.add(lampL);

    // ---------- helper ----------
    const mat = (c, r = 0.7) => new T.MeshStandardMaterial({ color: c, roughness: r });
    function rrect(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
    const gcache = {};
    function rbox(w, h, d, c, r = 0.06, rough = 0.7) { const b = Math.min(r * 0.5, w / 4, h / 4, d / 4), key = [w, h, d, r].join();
      let g = gcache[key]; if (!g) { g = gcache[key] = new T.ExtrudeGeometry(rrect(w - 2 * b, h - 2 * b, Math.max(r - b, 0.001)), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }); g.center(); }
      return new T.Mesh(g, mat(c, rough)); }
    const put = (o, x, y, z, parent) => { o.position.set(x, y, z); parent.add(o); return o; };
    const cyl = (rt, rb, h, c, seg = 18) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat(c));
    const sph = (r, c, rough = 0.6) => new T.Mesh(new T.SphereGeometry(r, 18, 12), mat(c, rough));
    function tex(w, h, draw) { const cn = document.createElement('canvas'); cn.width = w; cn.height = h; draw(cn.getContext('2d'), w, h); const t = new T.CanvasTexture(cn); t.anisotropy = 4; return t; }
    const emojiCache = {};
    function emojiTex(e) { return emojiCache[e] || (emojiCache[e] = tex(128, 128, (g) => { g.font = '100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 72); })); }
    function emoji(e, size) { const s = new T.Sprite(new T.SpriteMaterial({ map: emojiTex(e), transparent: true, depthWrite: false })); s.scale.set(size, size, 1); return s; }

    // ---------- gaya lantai & dinding ----------
    const R = 6, WH = 2.6, PW = 12, PD = 9; let WALLS = [], planKey = '', plansArr = null, plan0 = null, hkey = '', lastStage = -1;
    const FLOORTEX = {
      kayu: () => tex(768, 768, (g, w, h) => { const pw = 48, cols = ['#D9A96C', '#CF9C5E', '#E0B47A', '#C99455', '#D6A468'];
        for (let i = 0; i < w / pw; i++) { let y = -((i * 97) % 180); while (y < h) { const len = 200 + ((i * 53 + y) % 3) * 60; g.fillStyle = cols[(i * 7 + Math.floor(y / len) * 3) % cols.length]; g.fillRect(i * pw, y, pw, len);
          g.fillStyle = 'rgba(60,30,10,.08)'; for (let k = 0; k < 5; k++) g.fillRect(i * pw + 6 + k * 8, y + 10, 1.2, len - 20); g.fillStyle = 'rgba(70,40,15,.28)'; g.fillRect(i * pw, y, pw, 2); g.fillRect(i * pw, y, 2, len); y += len; } } }),
      keramik: () => tex(512, 512, (g, w, h) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#A9CCE6' : '#E6F0F7'; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(80,110,140,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }),
      karpet: () => tex(256, 256, (g, w, h) => { g.fillStyle = '#F0E2C8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(150,110,60,.10)' : 'rgba(255,255,255,.22)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }),
      batu: () => tex(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i * 3 + j * 5) % 3 ? '#B8BEC4' : '#A5ACB3'; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(40,50,60,.4)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }),
      mint: () => tex(256, 256, (g, w, h) => { g.fillStyle = '#BFE8D6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(40,120,90,.10)' : 'rgba(255,255,255,.25)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }),
    };
    const WALLC = { krem: '#F7E8CF', biru: '#D9ECFA', pink: '#FFE0EA', mint: '#DDF5E8', kuning: '#FFF3C4' };
    const ftex = {}, wtex = {};
    const floorTexOf = (k) => ftex[k] || (ftex[k] = (() => { const t = (FLOORTEX[k] || FLOORTEX.kayu)(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(PW / 6, PD / 6); return t; })());
    const wallTexOf = (k) => wtex[k] || (wtex[k] = tex(256, 256, (g, w, h) => { g.fillStyle = WALLC[k] || WALLC.krem; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, 0, 16, h); } }));
    wallTexOf.rep = (t) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 1); return t; };
    const floorM = new T.MeshStandardMaterial({ map: floorTexOf('kayu'), roughness: 0.55 });
    const floor = new T.Mesh(new T.PlaneGeometry(PW, PD), floorM); floor.rotation.x = -Math.PI / 2; put(floor, PW / 2, 0, PD / 2, scene); floor.receiveShadow = true;
    const wallM = new T.MeshStandardMaterial({ map: wallTexOf.rep(wallTexOf('krem')), roughness: 0.95 });
    put(new T.Mesh(new T.BoxGeometry(PW + 0.3, WH, 0.18), wallM), PW / 2 - 0.15, WH / 2, -0.09, scene);
    put(new T.Mesh(new T.BoxGeometry(0.18, WH, PD + 0.3), wallM), -0.09, WH / 2, PD / 2 - 0.15, scene);
    put(rbox(PW, 0.16, 0.06, 0xFFFFFF, 0.02), PW / 2, 0.08, 0.03, scene); put(rbox(0.06, 0.16, PD, 0xFFFFFF, 0.02), 0.03, 0.08, PD / 2, scene);
    const paneM = new T.MeshBasicMaterial({ color: 0xBFE8FF });
    const win = new T.Group(); put(win, 3.45, 1.5, 0, scene);
    put(new T.Mesh(new T.PlaneGeometry(1.2, 1.0), paneM), 0, 0, 0.012, win);
    [[0, 0.54, 1.35, 0.08], [0, -0.54, 1.35, 0.08], [-0.64, 0, 0.08, 1.12], [0.64, 0, 0.08, 1.12]].forEach((a) => put(rbox(a[2], a[3], 0.14, 0xFFFFFF, 0.02), a[0], a[1], 0.05, win));
    put(rbox(0.05, 1.0, 0.1, 0xFFFFFF, 0.01), 0, 0, 0.04, win); put(rbox(1.2, 0.05, 0.1, 0xFFFFFF, 0.01), 0, 0, 0.04, win);
    put(rbox(0.5, 1.2, 0.04, 0xFFB3C7, 0.02), -0.82, 0.05, 0.12, win); put(rbox(0.5, 1.2, 0.04, 0xFFB3C7, 0.02), 0.82, 0.05, 0.12, win);
    function pic(z, y, c) { const g = new T.Group(); put(g, 0.02, y, z, scene); g.rotation.y = Math.PI / 2; put(rbox(0.7, 0.55, 0.05, 0xB98558, 0.02), 0, 0, 0, g); put(new T.Mesh(new T.PlaneGeometry(0.58, 0.43), new T.MeshStandardMaterial({ color: c, roughness: 0.9 })), 0, 0, 0.03, g); }
    pic(2.2, 1.55, 0x8FD3F4); pic(3.1, 1.35, 0xFFD07A); pic(7.0, 1.5, 0xF4A6C0);
    const win2 = win.clone(); win2.position.x = 9.2; scene.add(win2);
    // sekat rumah (setinggi pinggang) + label ruangan, dibangun dari denah server
    const planG = new T.Group(); scene.add(planG);
    function buildPlan(plan, key) { if (!plan || planKey === key) return; planKey = key; while (planG.children.length) planG.remove(planG.children[0]); WALLS = plan.walls || [];
      WALLS.forEach((w) => { const m = new T.Mesh(new T.BoxGeometry(w.x1 - w.x0, 1.05, w.z1 - w.z0), mat(0xF3E3C6, 0.9)); m.castShadow = m.receiveShadow = true; put(m, (w.x0 + w.x1) / 2, 0.525, (w.z0 + w.z1) / 2, planG);
        const c = new T.Mesh(new T.BoxGeometry(w.x1 - w.x0 + 0.04, 0.06, w.z1 - w.z0 + 0.04), mat(0xFFFFFF, 0.6)); put(c, (w.x0 + w.x1) / 2, 1.08, (w.z0 + w.z1) / 2, planG); });
      (plan.rooms || []).forEach((r) => { const t = tex(512, 96, (g, w, h) => { g.font = 'bold 46px "Nunito","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(74,52,40,.85)'; g.fillText(r.n, w / 2, h / 2); });
        const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 5; sp.scale.set(3.0, 0.56, 1); sp.position.set(r.x, 0.3, r.z); planG.add(sp); }); }
    // tangga tetap (menuju lantai lain)
    const stairs = new T.Group(); scene.add(stairs);
    for (let i = 0; i < 7; i++) { const h = (i + 1) * 0.28; const st = rbox(0.62, h, 0.3, i % 2 ? 0xC9A27A : 0xD6B188, 0.02); put(st, 5.68, h / 2, 2.2 - i * 0.3, stairs); }
    put(rbox(0.05, 1.0, 2.3, 0xA5703F, 0.02), 5.38, 1.3, 1.2, stairs).rotation.x = 0.0;

    // ---------- pembuat perabot (pusat = (0,0), lantai y=0) ----------
    const sofaC = 0x3BC4A0, sofaD = 0x2FA886;
    const rugTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#FF9E7A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#FFE3B8'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, 100, 0, 7); g.stroke(); g.strokeStyle = '#E5775A'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 70, 0, 7); g.stroke(); });
    const shadeM = new T.MeshStandardMaterial({ color: 0xFFE9B0, emissive: 0xFFC980, emissiveIntensity: 0.55, side: T.DoubleSide, roughness: 0.9 });
    const BUILD = {
      kasur(g, ud) {
        put(rbox(1.7, 0.28, 2.35, 0xB98558, 0.05), 0, 0.2, 0, g); put(rbox(1.78, 0.8, 0.1, 0xA5703F, 0.04), 0, 0.65, -1.2, g); put(rbox(1.6, 0.26, 2.2, 0xFFFFFF, 0.1, 0.95), 0, 0.46, 0.02, g);
        put(rbox(0.7, 0.17, 0.42, 0xFFFFFF, 0.08, 0.95), 0, 0.67, -0.88, g);
        ud.blanket = put(rbox(1.64, 0.14, 1.25, 0xFF9DB8, 0.07, 0.95), 0, 0.9, 0.5, g); ud.blanket.visible = false;
        ud.rest = put(rbox(1.64, 0.1, 1.45, 0xFF9DB8, 0.08, 0.95), 0, 0.62, 0.45, g);
      },
      sofa(g) {
        put(rbox(0.9, 0.28, 2.1, sofaD, 0.06, 0.9), 0, 0.22, 0, g); put(rbox(0.28, 0.78, 2.1, sofaD, 0.1, 0.9), -0.31, 0.6, 0, g);
        put(rbox(0.9, 0.55, 0.25, sofaD, 0.1, 0.9), 0, 0.38, -0.92, g); put(rbox(0.9, 0.55, 0.25, sofaD, 0.1, 0.9), 0, 0.38, 0.92, g);
        put(rbox(0.62, 0.2, 0.82, sofaC, 0.09, 0.95), 0.08, 0.46, -0.4, g); put(rbox(0.62, 0.2, 0.82, sofaC, 0.09, 0.95), 0.08, 0.46, 0.4, g);
        put(rbox(0.12, 0.5, 0.8, sofaC, 0.06, 0.95), -0.12, 0.78, -0.4, g); put(rbox(0.12, 0.5, 0.8, sofaC, 0.06, 0.95), -0.12, 0.78, 0.4, g);
        const pil = rbox(0.3, 0.3, 0.1, 0xFFB347, 0.06, 0.95); put(pil, -0.05, 0.72, 0.72, g); pil.rotation.set(0, 1.2, 0.3);
      },
      kulkas(g, ud) {
        put(rbox(0.92, 2.0, 0.7, 0xF4F7FA, 0.07, 0.35), 0, 1.0, 0, g);
        put(new T.Mesh(new T.PlaneGeometry(0.76, 1.1), new T.MeshStandardMaterial({ color: 0xFFF6D8, emissive: 0xFFE9A8, emissiveIntensity: 0.6 })), 0, 0.78, 0.36, g);
        [0.5, 0.8, 1.1].forEach((y) => put(rbox(0.74, 0.03, 0.04, 0xD5DEE6, 0.01), 0, y, 0.36, g));
        const d = new T.Group(); put(d, -0.45, 0, 0.37, g); ud.door = d;
        put(rbox(0.9, 1.2, 0.07, 0xF4F7FA, 0.05, 0.35), 0.45, 0.78, 0.03, d); put(rbox(0.05, 0.5, 0.06, 0xB9C4CF, 0.02, 0.3), 0.82, 0.9, 0.1, d);
        put(rbox(0.9, 0.7, 0.07, 0xF4F7FA, 0.05, 0.35), 0, 1.65, 0.403, g); put(rbox(0.05, 0.5, 0.06, 0xB9C4CF, 0.02, 0.3), -0.34, 1.62, 0.45, g); put(rbox(0.16, 0.16, 0.02, 0xFF6B6B, 0.03), 0.18, 1.72, 0.45, g);
      },
      bak(g) {
        put(rbox(0.9, 0.55, 1.9, 0xEAF4FA, 0.14, 0.35), 0, 0.28, 0, g);
        const w = new T.Mesh(new T.PlaneGeometry(0.66, 1.65), new T.MeshStandardMaterial({ color: 0x8FD3F4, roughness: 0.15, metalness: 0.1 })); w.rotation.x = -Math.PI / 2; put(w, 0, 0.5, 0, g);
        put(cyl(0.04, 0.04, 0.3, 0xBFC8D0, 10), 0, 0.7, -0.78, g); const sp = cyl(0.03, 0.03, 0.2, 0xBFC8D0, 8); sp.rotation.x = 1.4; put(sp, 0, 0.84, -0.68, g);
        [[-0.34, 0.8], [0.34, 0.8], [-0.34, -0.8], [0.34, -0.8]].forEach((p) => put(cyl(0.05, 0.04, 0.08, 0xBFC8D0, 8), p[0], 0.03, p[1], g));
      },
      karpet(g) { const r = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 0.03, 40), [mat(0xE5775A, 1), new T.MeshStandardMaterial({ map: rugTex, roughness: 1 }), mat(0xE5775A, 1)]); put(r, 0, 0.02, 0, g); },
      tanaman(g) {
        put(cyl(0.28, 0.2, 0.45, 0xC98B5A, 20), 0, 0.23, 0, g); put(cyl(0.26, 0.26, 0.04, 0x5A3A22, 18), 0, 0.44, 0, g);
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, l = sph(0.2, i % 2 ? 0x3BC4A0 : 0x2FA886, 0.7); l.scale.set(0.45, 1.6, 0.14); l.position.set(Math.cos(a) * 0.12, 0.85 + ((i * 37) % 5) * 0.05, Math.sin(a) * 0.12); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(l); }
      },
      meja_lampu(g, ud) {
        put(cyl(0.42, 0.42, 0.05, 0xB98558, 28), 0, 0.72, 0, g); put(cyl(0.06, 0.08, 0.7, 0x8A5A33, 10), 0, 0.36, 0, g); put(cyl(0.22, 0.26, 0.03, 0x8A5A33, 18), 0, 0.02, 0, g);
        put(cyl(0.05, 0.07, 0.2, 0xE6E6E6, 10), 0, 0.85, 0, g); put(new T.Mesh(new T.CylinderGeometry(0.15, 0.24, 0.3, 18, 1, true), shadeM), 0, 1.1, 0, g); ud.lamp = 1.3;
      },
      lampu(g, ud) { put(cyl(0.18, 0.2, 0.04, 0x6B4B3A, 16), 0, 0.02, 0, g); put(cyl(0.03, 0.03, 1.4, 0x6B4B3A, 8), 0, 0.72, 0, g); put(new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 0.3, 18, 1, true), shadeM), 0, 1.5, 0, g); ud.lamp = 1.5; },
      tv(g, ud) {
        put(rbox(1.4, 0.45, 0.5, 0xB98558, 0.05), 0, 0.23, 0, g); put(rbox(1.2, 0.72, 0.08, 0x23262B, 0.04, 0.4), 0, 0.84, 0, g);
        const sm = new T.MeshStandardMaterial({ color: 0x1B2A3A, emissive: 0x24476B, emissiveIntensity: 0.5, roughness: 0.3 }); ud.screen = sm;
        put(new T.Mesh(new T.PlaneGeometry(1.1, 0.62), sm), 0, 0.84, 0.045, g); put(cyl(0.06, 0.1, 0.1, 0x23262B, 10), 0, 0.5, 0, g);
      },
      rak(g) {
        put(rbox(1.2, 1.6, 0.06, 0xA5703F, 0.02), 0, 0.8, -0.17, g); [0.02, 0.45, 0.88, 1.31, 1.58].forEach((y) => put(rbox(1.2, 0.05, 0.4, 0xB98558, 0.015), 0, y + 0.03, 0, g));
        put(rbox(0.05, 1.6, 0.4, 0xB98558, 0.015), -0.58, 0.8, 0, g); put(rbox(0.05, 1.6, 0.4, 0xB98558, 0.015), 0.58, 0.8, 0, g);
        const cols = [0xFF8A5B, 0x3BC4A0, 0xFFD07A, 0x8FD3F4, 0xFF9DB8, 0xB39AF0];
        [0.07, 0.5, 0.93].forEach((y, r) => { for (let i = 0; i < 6; i++) { const h = 0.26 + ((i * 7 + r * 3) % 4) * 0.03; put(rbox(0.1, h, 0.26, cols[(i + r * 2) % 6], 0.01), -0.42 + i * 0.13 + (r % 2) * 0.05, y + 0.06 + h / 2, 0, g); } });
      },
      kursi(g) { put(rbox(0.5, 0.08, 0.5, 0xC98B5A, 0.03), 0, 0.46, 0, g); put(rbox(0.5, 0.5, 0.07, 0xC98B5A, 0.03), 0, 0.72, -0.22, g); [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]].forEach((p) => put(cyl(0.025, 0.025, 0.44, 0x8A5A33, 8), p[0], 0.22, p[1], g)); },
      meja(g) { put(rbox(1.3, 0.08, 0.8, 0xC98B5A, 0.03), 0, 0.72, 0, g); [[-0.58, 0.33], [0.58, 0.33], [-0.58, -0.33], [0.58, -0.33]].forEach((p) => put(cyl(0.04, 0.035, 0.7, 0x8A5A33, 8), p[0], 0.35, p[1], g)); put(cyl(0.2, 0.2, 0.02, 0xFFFFFF, 16), 0, 0.77, 0, g); },
    };
    function buildFurn(t) { const g = new T.Group(), ud = {}; (BUILD[t] || BUILD.meja)(g, ud); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.userData.ud = ud; return { g, ud, t }; }

    // ---------- Nagi ----------
    const nagi = new T.Group(), body = new T.Group(); nagi.add(body);
    const tm = (c, r = 0.6) => mat(c, r); const tealM = tm(0x3BC4A0), tealD = tm(0x2FA886, 0.7), tealL = tm(0x58D3B2); const orange = 0xFFB347;
    const mk = (geo, m) => new T.Mesh(geo, m); const SPH = (r) => new T.SphereGeometry(r, 18, 12);
    const torso = mk(SPH(0.34), tealM); torso.scale.set(1, 1.05, 0.9); put(torso, 0, 0.4, 0, body);
    const bel = sph(0.3, 0xFFF1D0); bel.scale.set(0.9, 0.95, 0.55); put(bel, 0, 0.38, 0.17, body);
    const head = new T.Group(); put(head, 0, 0.86, 0.04, body);
    const hs = mk(SPH(0.34), tealM); hs.scale.set(1.08, 0.95, 1); put(hs, 0, 0, 0, head);
    const snout = mk(SPH(0.15), tealL); snout.scale.set(1.2, 0.8, 0.9); put(snout, 0, -0.1, 0.3, head);
    const mouth = sph(0.07, 0x7A2E2E, 0.5); mouth.scale.set(1.2, 0.18, 0.5); put(mouth, 0, -0.17, 0.41, head);
    [-1, 1].forEach((s) => put(sph(0.018, 0x1E5F4E), s * 0.06, -0.08, 0.42, head));
    const eyeOpen = [], eyeShut = [];
    [-1, 1].forEach((s) => {
      const g = new T.Group(); put(g, 0, 0, 0, head); eyeOpen.push(g);
      put(sph(0.095, 0xffffff, 0.3), s * 0.15, 0.05, 0.28, g); put(sph(0.06, 0x2A1A12, 0.2), s * 0.15, 0.05, 0.35, g); put(sph(0.02, 0xffffff, 0.2), s * 0.14 + 0.015, 0.08, 0.4, g);
      const sh = sph(0.1, 0x2A1A12, 0.4); sh.scale.set(1, 0.12, 0.4); put(sh, s * 0.15, 0.04, 0.33, head); sh.visible = false; eyeShut.push(sh);
      const ch = sph(0.06, 0xFF9DB8); ch.scale.set(1, 0.7, 0.5); put(ch, s * 0.26, -0.06, 0.27, head);
      const h = mk(new T.ConeGeometry(0.06, 0.2, 8), mat(orange)); put(h, s * 0.18, 0.3, 0, head); h.rotation.z = -s * 0.35;
      const w = mk(SPH(0.18), tealD); w.scale.set(0.2, 1, 0.7); put(w, s * 0.32, 0.5, -0.2, body); w.rotation.z = -s * 0.5; put(mk(SPH(0.07), tealM), s * 0.32, 0.38, 0.1, body);
    });
    const feet = [-1, 1].map((s) => { const f = mk(SPH(0.11), tealD); f.scale.set(1, 0.6, 1.3); put(f, s * 0.17, 0.06, 0.07, nagi); return f; });
    const tail = new T.Group(); put(tail, 0, 0.2, -0.28, body);
    for (let i = 0; i < 5; i++) put(mk(SPH(0.14 - i * 0.022), i % 2 ? tealL : tealM), 0, -0.02 * i, -0.12 * i - 0.05, tail);
    const tip = mk(new T.ConeGeometry(0.07, 0.14, 8), mat(orange)); put(tip, 0, -0.1, -0.7, tail); tip.rotation.x = -1.9;
    // 🐲 evolusi: duri punggung (Remaja), sayap besar (Dewasa), mahkota emas + aura (Naga Agung)
    const evoSpikes = new T.Group(); body.add(evoSpikes); for (let i = 0; i < 5; i++) { const y = 0.74 - i * 0.09, zz = -0.3 * Math.cos(Math.asin(Math.min(1, Math.abs(y - 0.4) / 0.36))) - 0.02; const c = mk(new T.ConeGeometry(0.05 - i * 0.004, 0.15 - i * 0.012, 8), mat(orange)); put(c, 0, y, zz, evoSpikes); c.rotation.x = -1.15; } evoSpikes.visible = false;
    const evoWings = new T.Group(); body.add(evoWings); evoWings.visible = false;
    [-1, 1].forEach((sd) => { const wg = new T.Group(); put(wg, sd * 0.2, 0.62, -0.25, evoWings); const wm = mk(SPH(0.42), mat(0xFF9D6B, 0.7)); wm.scale.set(1.25, 0.07, 0.8); put(wm, sd * 0.5, 0.06, -0.05, wg); const bn = mk(new T.CylinderGeometry(0.025, 0.025, 0.95, 6), tealD); bn.rotation.z = Math.PI / 2; put(bn, sd * 0.48, 0.1, 0.1, wg); const wt = mk(new T.ConeGeometry(0.05, 0.14, 6), mat(orange)); wt.rotation.z = -sd * Math.PI / 2; put(wt, sd * 1.0, 0.1, 0.1, wg); wg.userData.sd = sd; });
    const evoCrown = new T.Group(); head.add(evoCrown); for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.2; const c = mk(new T.ConeGeometry(0.045, 0.17 + (i === 2 ? 0.07 : 0), 8), mat(0xF2B632, 0.3)); put(c, Math.sin(a) * 0.2, 0.34 + (i === 2 ? 0.03 : 0), 0.0 - Math.abs(a) * 0.05, evoCrown); } evoCrown.visible = false;
    const evoAura = new T.Mesh(new T.SphereGeometry(0.85, 20, 14), new T.MeshBasicMaterial({ color: 0xFFE9A0, transparent: true, opacity: 0.12, depthWrite: false })); put(evoAura, 0, 0.55, 0, body); evoAura.visible = false;
    nagi.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }); nagi.scale.setScalar(1.1); scene.add(nagi);
    const blob = new T.Mesh(new T.CircleGeometry(0.32, 20), new T.MeshBasicMaterial({ color: 0x3a2210, transparent: true, opacity: 0.22, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
    const wearG = { head: new T.Group(), face: new T.Group(), cheek: new T.Group(), neck: new T.Group(), back: new T.Group() };
    wearG.head.position.set(0, 0.5, 0); head.add(wearG.head); wearG.face.position.set(0, 0.03, 0.48); head.add(wearG.face); wearG.cheek.position.set(0.28, -0.04, 0.3); head.add(wearG.cheek);
    wearG.neck.position.set(0, 0.62, 0.4); body.add(wearG.neck); wearG.back.position.set(-0.5, 0.55, 0.15); body.add(wearG.back);
    // model 3D sederhana untuk aksesori populer; sisanya tetap emoji
    const part = (geo, c, x, y, z, g, rough = 0.6) => put(new T.Mesh(geo, mat(c, rough)), x, y, z, g);
    const ACC = {
      topi(g) { const d = part(new T.SphereGeometry(0.31, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xE04B4B, 0, -0.16, 0, g); d.scale.y = 0.9; const br = part(new T.CylinderGeometry(0.22, 0.22, 0.03, 20), 0xC63A3A, 0, -0.17, 0.27, g); br.scale.set(1, 1, 0.8); },
      tinggi(g) { part(new T.CylinderGeometry(0.34, 0.34, 0.03, 22), 0x23262B, 0, -0.17, 0, g); part(new T.CylinderGeometry(0.2, 0.2, 0.34, 20), 0x23262B, 0, 0, 0, g); part(new T.CylinderGeometry(0.205, 0.205, 0.07, 20), 0xE04B4B, 0, -0.1, 0, g); },
      pita(g) { [-1, 1].forEach((s) => { const c = part(new T.ConeGeometry(0.11, 0.2, 14), 0xFF6FA0, s * 0.12, -0.03, 0, g); c.rotation.z = s * -Math.PI / 2; }); part(new T.SphereGeometry(0.06, 12, 8), 0xE84C86, 0, -0.03, 0, g); },
      mahkota(g) { part(new T.CylinderGeometry(0.2, 0.22, 0.1, 18), 0xF2B632, 0, -0.1, 0, g, 0.3); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, c = part(new T.ConeGeometry(0.05, 0.14, 8), 0xF8D16A, Math.cos(a) * 0.2, 0.01, Math.sin(a) * 0.2, g, 0.3); part(new T.SphereGeometry(0.025, 8, 6), 0xE04B4B, Math.cos(a) * 0.2, 0.09, Math.sin(a) * 0.2, g); } },
      pantai(g) { part(new T.CylinderGeometry(0.42, 0.42, 0.02, 24), 0xF1D08A, 0, -0.17, 0, g, 0.9); part(new T.CylinderGeometry(0.2, 0.24, 0.14, 18), 0xF1D08A, 0, -0.09, 0, g, 0.9); part(new T.CylinderGeometry(0.245, 0.245, 0.04, 18), 0xFF6FA0, 0, -0.14, 0, g); },
      kacamata(g) { [-1, 1].forEach((s) => { const l = part(new T.CylinderGeometry(0.1, 0.1, 0.03, 16), 0x15181C, s * 0.15, 0, 0, g, 0.2); l.rotation.x = Math.PI / 2; }); part(new T.BoxGeometry(0.1, 0.02, 0.02), 0x15181C, 0, 0.02, 0, g); },
      kacabaca(g) { [-1, 1].forEach((s) => { const l = part(new T.TorusGeometry(0.095, 0.014, 8, 20), 0x8A5A33, s * 0.15, 0, 0, g); }); part(new T.BoxGeometry(0.08, 0.015, 0.015), 0x8A5A33, 0, 0.03, 0, g); },
      syal(g) { const r = part(new T.TorusGeometry(0.26, 0.07, 10, 24), 0xE04B4B, 0, -0.02, -0.4, g, 0.9); r.rotation.x = Math.PI / 2 - 0.25; const t = part(new T.BoxGeometry(0.1, 0.32, 0.04), 0xC63A3A, 0.12, -0.2, -0.17, g, 0.9); t.rotation.z = 0.1; },
      dasi(g) { part(new T.SphereGeometry(0.05, 10, 8), 0x2F6FDE, 0, 0.0, -0.1, g); const t = part(new T.ConeGeometry(0.08, 0.28, 4), 0x2F6FDE, 0, -0.17, -0.07, g); t.rotation.x = Math.PI; t.scale.z = 0.3; },
      ransel(g) { const b = put(rbox(0.5, 0.55, 0.22, 0x3B86C8, 0.08), 0.5, -0.05, -0.5, g); put(rbox(0.36, 0.2, 0.06, 0x2F6FB0, 0.04), 0.5, -0.12, -0.38, g); },
      koboi(g) { part(new T.CylinderGeometry(0.46, 0.46, 0.025, 26), 0x9C6B3A, 0, -0.12, 0, g, 0.9); part(new T.CylinderGeometry(0.2, 0.25, 0.22, 20), 0x9C6B3A, 0, -0.01, 0, g, 0.9); part(new T.CylinderGeometry(0.255, 0.255, 0.04, 20), 0x5A3A22, 0, -0.07, 0, g); },
      toga(g) { part(new T.BoxGeometry(0.62, 0.035, 0.62), 0x23262B, 0, 0.02, 0, g); part(new T.CylinderGeometry(0.22, 0.25, 0.14, 18), 0x23262B, 0, -0.07, 0, g); part(new T.CylinderGeometry(0.008, 0.008, 0.3, 4), 0xF2B632, 0.24, -0.1, 0.24, g, 0.3); part(new T.SphereGeometry(0.04, 8, 6), 0xF2B632, 0.24, -0.26, 0.24, g, 0.3); },
      helm(g) { part(new T.SphereGeometry(0.33, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xF2A33A, 0, -0.14, 0, g); part(new T.CylinderGeometry(0.34, 0.34, 0.03, 20), 0xD98A1F, 0, -0.14, 0, g); part(new T.BoxGeometry(0.1, 0.1, 0.03), 0xFFFFFF, 0, -0.03, 0.31, g); },
      bunga(g) { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(new T.SphereGeometry(0.07, 10, 8), 0xFF8FB8, Math.cos(a) * 0.1, 0.06, Math.sin(a) * 0.1, g); } part(new T.SphereGeometry(0.06, 10, 8), 0xFFD84A, 0, 0.07, 0, g); },
      matahari(g) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, p = part(new T.SphereGeometry(0.06, 8, 6), 0xFFD02E, Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14, g); p.scale.set(1.5, 0.5, 1.5); } part(new T.SphereGeometry(0.09, 12, 8), 0x7A4A22, 0, 0.08, 0, g); },
      bintang(g) { const o = part(new T.OctahedronGeometry(0.15), 0xFFD02E, 0, 0.14, 0, g, 0.3); o.scale.set(1.1, 1.1, 0.5); o.rotation.y = 0.4; },
      labu(g) { const b = part(new T.SphereGeometry(0.16, 14, 10), 0xFF8A2B, 0, 0.1, 0, g); b.scale.y = 0.8; part(new T.CylinderGeometry(0.02, 0.03, 0.08, 6), 0x3E8E3E, 0, 0.23, 0, g); },
      jamur(g) { part(new T.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xE04B4B, 0, 0.04, 0, g); part(new T.CylinderGeometry(0.06, 0.07, 0.08, 10), 0xFFF3E0, 0, 0.0, 0, g); [[0.07, 0.12, 0.05], [-0.08, 0.1, 0.06], [0, 0.17, -0.02]].forEach((q) => part(new T.SphereGeometry(0.03, 8, 6), 0xFFFFFF, q[0], q[1], q[2], g)); },
      stroberi(g) { const b = part(new T.ConeGeometry(0.12, 0.2, 12), 0xE8334A, 0, 0.1, 0, g); b.rotation.x = Math.PI; part(new T.ConeGeometry(0.1, 0.05, 6), 0x3E8E3E, 0, 0.22, 0, g); },
      medali(g) { part(new T.CylinderGeometry(0.08, 0.08, 0.02, 18), 0xC9A227, 0, -0.17, 0.0, g, 0.3).rotation.x = Math.PI / 2; part(new T.BoxGeometry(0.1, 0.16, 0.012), 0xE04B4B, 0, -0.06, -0.01, g); const r = part(new T.TorusGeometry(0.25, 0.012, 6, 24), 0xE04B4B, 0, -0.02, -0.4, g); r.rotation.x = Math.PI / 2 - 0.25; },
      emas(g) { part(new T.CylinderGeometry(0.1, 0.1, 0.025, 20), 0xF2B632, 0, -0.18, 0.0, g, 0.25).rotation.x = Math.PI / 2; part(new T.BoxGeometry(0.1, 0.17, 0.012), 0x2F6FDE, 0, -0.06, -0.01, g); const r = part(new T.TorusGeometry(0.25, 0.012, 6, 24), 0x2F6FDE, 0, -0.02, -0.4, g); r.rotation.x = Math.PI / 2 - 0.25; },
      lonceng(g) { part(new T.SphereGeometry(0.075, 12, 8), 0xF2B632, 0, -0.16, 0.02, g, 0.25); part(new T.SphereGeometry(0.015, 6, 4), 0x7A4A22, 0, -0.22, 0.02, g); const r = part(new T.TorusGeometry(0.25, 0.012, 6, 24), 0xE04B4B, 0, -0.02, -0.4, g); r.rotation.x = Math.PI / 2 - 0.25; },
      tasbih(g) { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; part(new T.SphereGeometry(0.032, 8, 6), i % 4 === 0 ? 0x3BC4A0 : 0x8A5A33, Math.cos(a) * 0.26, -0.06 - Math.max(0, Math.sin(a)) * 0.09, -0.4 + Math.sin(a) * 0.26, g, 0.4); } },
      gitar(g) { const b = part(new T.SphereGeometry(0.2, 14, 10), 0xC9803A, 0.52, -0.1, -0.52, g); b.scale.set(1, 1.1, 0.35); part(new T.CylinderGeometry(0.035, 0.035, 0.1, 10), 0x2A1A12, 0.52, -0.1, -0.45, g); const n = part(new T.BoxGeometry(0.06, 0.55, 0.04), 0x5A3A22, 0.52, 0.3, -0.52, g); n.rotation.z = 0; part(new T.BoxGeometry(0.1, 0.12, 0.05), 0x2A1A12, 0.52, 0.62, -0.52, g); },
      bola(g) { const b = part(new T.SphereGeometry(0.19, 16, 12), 0xFFFFFF, 0.5, 0.05, -0.5, g, 0.5); [[0.12, 0.1, 0.1], [-0.1, -0.1, 0.12], [0.02, 0.15, -0.12]].forEach((q) => part(new T.SphereGeometry(0.06, 8, 6), 0x23262B, 0.5 + q[0], 0.05 + q[1], -0.5 + q[2], g)); },
      basket(g) { part(new T.SphereGeometry(0.2, 16, 12), 0xF07A2B, 0.5, 0.05, -0.5, g, 0.7); [-0.0].forEach(() => { part(new T.TorusGeometry(0.2, 0.008, 6, 24), 0x23262B, 0.5, 0.05, -0.5, g); const t2 = part(new T.TorusGeometry(0.2, 0.008, 6, 24), 0x23262B, 0.5, 0.05, -0.5, g); t2.rotation.y = Math.PI / 2; }); },
      payung(g) { part(new T.CylinderGeometry(0.012, 0.012, 0.9, 6), 0x5A3A22, 0.5, 0.2, -0.45, g); const c = part(new T.ConeGeometry(0.42, 0.26, 14), 0xE04B4B, 0.5, 0.74, -0.45, g); c.scale.y = 0.8; },
      piala(g) { part(new T.CylinderGeometry(0.1, 0.1, 0.03, 12), 0xF2B632, 0.5, -0.22, -0.5, g, 0.25); part(new T.CylinderGeometry(0.02, 0.02, 0.18, 8), 0xF2B632, 0.5, -0.12, -0.5, g, 0.25); part(new T.CylinderGeometry(0.15, 0.06, 0.22, 14), 0xF2B632, 0.5, 0.06, -0.5, g, 0.25); [-1, 1].forEach((sd) => { const h = part(new T.TorusGeometry(0.06, 0.012, 6, 12), 0xF2B632, 0.5 + sd * 0.16, 0.08, -0.5, g, 0.25); }); },
      balon(g) { const b = part(new T.SphereGeometry(0.2, 16, 12), 0xFF5A5A, 0.5, 0.75, -0.45, g, 0.3); b.scale.y = 1.15; part(new T.CylinderGeometry(0.006, 0.006, 0.8, 4), 0xDDDDDD, 0.5, 0.3, -0.45, g); },
    };
    const wearKey = {}; let popFx = 0;
    function applyWear(p) {
      const w = p.wear || {}, items = p.items || {}; const want = { head: w.head, face: null, cheek: null, neck: w.neck, back: w.back };
      const fi = w.face && items[w.face]; if (fi) { if (fi.pos === 'cheek') want.cheek = w.face; else want.face = w.face; }
      const size = { head: 0.52, face: 0.4, cheek: 0.17, neck: 0.3, back: 0.52 };
      Object.keys(wearG).forEach((k) => { const it = want[k]; if (wearKey[k] === it) return; wearKey[k] = it; const g = wearG[k]; while (g.children.length) g.remove(g.children[0]);
        if (it && items[it]) { if (ACC[it]) { ACC[it](g); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); if (k === 'head') g.children.forEach((c) => (c.position.y -= 0.18)); } else { const s = emoji(items[it].e, size[k]); s.position.y = k === 'head' ? 0.1 : 0; g.add(s); } popFx = 0.5; } });
    }
    let bgKey = '#none', decor = [], bgTex = null; const SKY = 0xCFE9F8;
    function applyBg(p) {
      const k = (p.wear && p.wear.bg) || null, it = k && p.items && p.items[k]; const key = k || '#none'; if (key === bgKey) return; bgKey = key;
      decor.forEach((s) => scene.remove(s)); decor = [];
      if (!it) { bgTex = null; scene.background = new T.Color(SKY); return; }
      const cols = (it.g.match(/#[0-9a-fA-F]{6}/g) || ['#CFE9F8']); const a = cols[0], b = cols[Math.min(1, cols.length - 1)];
      bgTex = tex(8, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); scene.background = bgTex;
      const pos = [[-2.2, 4.4, -3.5], [4, 5.2, -4.5], [13, 4.2, -3.5], [-3.4, 2.6, 2], [-3.2, 3.8, 8.5]];
      (it.d || []).slice(0, 5).forEach((e, i) => { const s = emoji(e, 1.2); s.position.set(...pos[i]); scene.add(s); decor.push(s); });
    }
    blob.castShadow = false;

    // ---------- efek ----------
    const fx = [];
    function puff(e, x, y, z, n = 1, size = 0.35) { for (let i = 0; i < n; i++) { const s = emoji(e, size); s.position.set(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.4); scene.add(s); fx.push({ s, vx: (Math.random() - 0.5) * 0.25, vy: 0.5 + Math.random() * 0.3, vz: (Math.random() - 0.5) * 0.25, life: 0, max: 1.4 }); } }
    const food = emoji('🍚', 0.4); food.visible = false; scene.add(food);
    const ball = new T.Mesh(new T.SphereGeometry(0.13, 16, 12), mat(0xFFFFFF, 0.5)); ball.visible = false; ball.castShadow = true; scene.add(ball);
    const bstripe = new T.Mesh(new T.TorusGeometry(0.13, 0.025, 6, 16), mat(0xFF6B6B)); ball.add(bstripe);

    // ---------- rumah & perabot ----------
    let house = null, FD = {}, STAIR = { x0: 5.35, x1: 6, z0: 0.15, z1: 2.35 }, curFloor = 0, sig = '';
    const furnGroup = new T.Group(); scene.add(furnGroup); const objs = new Map();
    const rot = (lx, lz, r) => { const a = r * Math.PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return [lx * c + lz * s, -lx * s + lz * c]; };
    const byType = (t) => { for (const o of objs.values()) if (o.t === t) return o; return null; };
    const boxOf = (it, x = it.x, z = it.z, r = it.r) => { const F = FD[it.t] || { w: 1, d: 1 }, odd = r % 2, w = odd ? F.d : F.w, d = odd ? F.w : F.d; return { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }; };
    const hitB = (a, b) => a.x0 < b.x1 - 0.02 && a.x1 > b.x0 + 0.02 && a.z0 < b.z1 - 0.02 && a.z1 > b.z0 + 0.02;
    function valid(it, x, z, r) {
      const b = boxOf(it, x, z, r), F = FD[it.t] || {}; if (b.x0 < 0.15 || b.z0 < 0.15 || b.x1 > PW - 0.15 || b.z1 > PD - 0.15) return false;
      if (F.flat) return true; if (hitB(b, STAIR) || WALLS.some((w) => hitB(b, w))) return false;
      return !house.items.some((o) => o.id !== it.id && o.f === curFloor && !(FD[o.t] || {}).flat && hitB(b, boxOf(o)));
    }
    function freePoint() { for (let k = 0; k < 30; k++) { const x = 0.9 + Math.random() * (PW - 1.8), z = 0.9 + Math.random() * (PD - 1.8); const b = { x0: x - 0.3, x1: x + 0.3, z0: z - 0.3, z1: z + 0.3 };
        if (hitB(b, STAIR) || WALLS.some((w) => hitB(b, w))) continue; if (!house.items.some((o) => o.f === curFloor && !(FD[o.t] || {}).flat && hitB(b, boxOf(o)))) return [x, z]; } return [3.2, 3.5]; }
    function applyStyle() { const s = (house && house.style[curFloor]) || { floor: 'kayu', wall: 'krem' }; floorM.map = floorTexOf(s.floor); floorM.needsUpdate = true; wallM.map = wallTexOf(s.wall); wallM.needsUpdate = true; }
    function layout() {
      const items = house.items.filter((o) => o.f === curFloor);
      objs.forEach((o, id) => { if (!items.some((i) => i.id === id)) { furnGroup.remove(o.g); objs.delete(id); if (selId === id) select(null); } });
      items.forEach((it) => { let o = objs.get(it.id); if (!o) { o = buildFurn(it.t); o.g.userData.fid = it.id; furnGroup.add(o.g); objs.set(it.id, o); } o.it = it;
        if (!(drag && drag.id === it.id)) { o.g.position.set(it.x, 0, it.z); o.g.rotation.y = it.r * Math.PI / 2; } });
      let lamp = null; for (const o of objs.values()) if (o.ud.lamp) { lamp = o; break; }
      if (lamp) { const w = rot(0, 0, 0); lampL.position.set(lamp.it.x, lamp.ud.lamp, lamp.it.z); lampL.userData.on = 1; } else lampL.userData.on = 0;
      if (st.sleeping && !byType('kasur')) st.bed = null;
    }
    function applyHouse(p) {
      if (p.plans) plansArr = p.plans; if (p.plan) plan0 = p.plan;
      if (!p.house) return; house = p.house; FD = p.furn || FD; if (p.stairs) STAIR = p.stairs;
      if ((p.hkey || '') !== hkey) { hkey = p.hkey || ''; curFloor = 0; sig = ''; select(null); objs.forEach((o) => furnGroup.remove(o.g)); objs.clear(); st.relocate = true; }
      if (curFloor >= house.floors) curFloor = 0;
      buildPlan((plansArr && plansArr[curFloor]) || plan0, 'f' + curFloor);
      const s = JSON.stringify([curFloor, house.items.filter((o) => o.f === curFloor), house.style[curFloor]]); if (s === sig) return; sig = s; applyStyle(); layout();
      if (st.relocate) { st.relocate = false; resetAct(); st.sleeping = false; st.toBed = false; st.bed = null; const q = freePoint(); st.x = q[0]; st.z = q[1]; st.mode = 'idle'; st.idleT = 1; }
    }

    // ---------- perilaku Nagi ----------
    const st = { mode: 'idle', x: 3.2, z: 3.5, face: 0.6, tx: 0, tz: 0, tface: null, cb: null, idleT: 2, sayT: 0, sleeping: false, toBed: false, busy: false, lieT: 0, doorOpen: 0, doorTarget: 0, chew: 0, dark: 0, lift: 0, bed: null, fridge: null, ballT: -1 };
    const timers = []; const after = (s, fn) => timers.push({ t: s, fn });
    function sayIt(t, sec = 2.6) { st.sayT = sec; bub.textContent = t; bub.style.opacity = 1; }
    // jalur A* di grid 0.25 supaya Nagi memutari perabot
    function findPath(sx, sz, gx, gz) {
      const NX = Math.round(PW / 0.25), NZ = Math.round(PD / 0.25), C = 0.25, blk = new Uint8Array(NX * NZ); if (!house) return [[gx, gz]];
      const boxes = house.items.filter((o) => o.f === curFloor && !(FD[o.t] || {}).flat).map((o) => boxOf(o)); boxes.push(STAIR); WALLS.forEach((w) => boxes.push(w));
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const cx = (i + 0.5) * C, cz = (j + 0.5) * C;
        if (cx < 0.25 || cz < 0.25 || cx > PW - 0.25 || cz > PD - 0.25) { blk[i * NZ + j] = 1; continue; }
        if (Math.hypot(cx - sx, cz - sz) < 0.45 || Math.hypot(cx - gx, cz - gz) < 0.45) continue;
        if (boxes.some((b) => cx > b.x0 - 0.28 && cx < b.x1 + 0.28 && cz > b.z0 - 0.28 && cz < b.z1 + 0.28)) blk[i * NZ + j] = 1; }
      const ci = (v) => Math.max(0, Math.min(NX - 1, Math.floor(v / C))), cj = (v) => Math.max(0, Math.min(NZ - 1, Math.floor(v / C))), s = ci(sx) * NZ + cj(sz), g = ci(gx) * NZ + cj(gz);
      const dist = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), done = new Uint8Array(NX * NZ), open = [s]; dist[s] = 0;
      const hh = (k) => { const dx = Math.abs((k / NZ | 0) - (g / NZ | 0)), dz = Math.abs(k % NZ - g % NZ); return Math.max(dx, dz) + 0.41 * Math.min(dx, dz); };
      while (open.length) { let bi = 0; for (let q = 1; q < open.length; q++) if (dist[open[q]] + hh(open[q]) < dist[open[bi]] + hh(open[bi])) bi = q;
        const k = open.splice(bi, 1)[0]; if (done[k]) continue; done[k] = 1; if (k === g) break; const ki = k / NZ | 0, kj = k % NZ;
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const ni = ki + di, nj = kj + dj; if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) continue; const n = ni * NZ + nj; if (blk[n] || done[n]) continue;
          if (di && dj && (blk[(ki + di) * NZ + kj] || blk[ki * NZ + kj + dj])) continue; const nd = dist[k] + (di && dj ? 1.41 : 1); if (nd < dist[n]) { dist[n] = nd; prev[n] = k; open.push(n); } } }
      if (!done[g]) return [[gx, gz]];
      let pts = [], k = g; while (k !== -1 && k !== s) { pts.push([(((k / NZ) | 0) + 0.5) * C, (k % NZ + 0.5) * C]); k = prev[k]; } pts.reverse(); pts[pts.length - 1] = [gx, gz];
      const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); for (let q = 1; q < n; q++) { const x = a[0] + (b[0] - a[0]) * q / n, z = a[1] + (b[1] - a[1]) * q / n; if (blk[ci(x) * NZ + cj(z)]) return false; } return true; };
      const out = []; let cur = [sx, sz], idx = 0; while (idx < pts.length) { let far = idx; for (let q = pts.length - 1; q > idx; q--) if (clear(cur, pts[q])) { far = q; break; } out.push(pts[far]); cur = pts[far]; idx = far + 1; }
      return out;
    }
    function freeNear(x, z) { const ok = (px, pz) => { const b = { x0: px - 0.3, x1: px + 0.3, z0: pz - 0.3, z1: pz + 0.3 }; return px > 0.4 && px < PW - 0.4 && pz > 0.4 && pz < PD - 0.4 && !hitB(b, STAIR) && !WALLS.some((w) => hitB(b, w)) && !house.items.some((o) => o.f === curFloor && !(FD[o.t] || {}).flat && hitB(b, boxOf(o))); };
      if (ok(x, z)) return [x, z]; for (let r = 0.25; r <= 2.5; r += 0.25) for (let k = 0; k < 16; k++) { const px = x + Math.cos(k * Math.PI / 8) * r, pz = z + Math.sin(k * Math.PI / 8) * r; if (ok(px, pz)) return [px, pz]; } return [x, z]; }
    function goTo(x, z, face, cb) { st.mode = 'walk'; st.path = findPath(st.x, st.z, x, z); st.tx = x; st.tz = z; st.tface = face; st.cb = cb || null; }
    const faceTo = (x, z) => Math.atan2(x - st.x, z - st.z);
    function resetAct() { timers.length = 0; st.climb = null; st.climbTo = null; food.visible = false; ball.visible = false; st.doorTarget = 0; st.chew = 0; st.lift = 0; st.inTub = false; st.sit = false; st.busy = false; st.ballT = -1; objs.forEach((o) => { if (o.ud.screen) o.ud.screen.emissiveIntensity = 0.5; }); }
    function finish(line, sec) { st.busy = false; st.mode = 'idle'; st.idleT = 2.5; st.lift = 0; st.inTub = false; st.sit = false; if (line) sayIt(line, sec || 2.4); }

    function eat(emojiStr, spicy, onDone) {
      if (st.sleeping) return; resetAct(); st.busy = true; sayIt('Makan! 🍽️', 1.4);
      const fr = byType('kulkas'), go = (cb) => { if (!fr) { st.mode = 'act'; cb(); } else { const o = rot(0, 1.15, fr.it.r); goTo(fr.it.x + o[0], fr.it.z + o[1], Math.atan2(-o[0], -o[1]), () => { st.mode = 'act'; cb(); }); } };
      st.fridge = fr;
      go(() => {
        st.doorTarget = fr ? 1.75 : 0;
        after(0.7, () => { food.material.map = emojiTex(emojiStr); food.material.needsUpdate = true; food.visible = true; st.foodT = 0; st.foodFrom = fr ? [fr.it.x, 1.2, fr.it.z + 0.2] : [st.x, 1.6, st.z + 0.8]; });
        after(1.5, () => { food.visible = false; st.chew = 2.0; st.doorTarget = 0; });
        after(2.0, () => { sayIt(spicy ? 'Pedasss! 🔥' : 'Nyam nyam! 😋', 2); if (spicy) puff('🔥', st.x, 1.4, st.z, 3, 0.3); else puff('💚', st.x, 1.45, st.z, 2, 0.28); });
        after(3.7, () => { finish(spicy ? 'Huuh haah 🥵' : 'Kenyang, makasih! 💚'); if (onDone) onDone(); });
      });
    }
    function sleepNow() {
      if (st.sleeping || st.toBed) return; resetAct(); st.toBed = true; st.busy = true; sayIt('Ngantuk… 😪', 1.8);
      const bed = byType('kasur'), lie = () => { st.mode = 'act'; after(0.5, () => { st.sleeping = true; st.toBed = false; st.mode = 'sleep'; st.bed = bed; if (bed) { bed.ud.blanket.visible = true; bed.ud.rest.visible = false; } sayIt('Zzz…', 2); }); };
      if (!bed) return lie(); const o = rot(1.35, 0.55, bed.it.r); goTo(bed.it.x + o[0], bed.it.z + o[1], Math.atan2(-o[0], -o[1]), lie);
    }
    function wakeNow() {
      if (!st.sleeping && !st.toBed) return; const bed = st.bed; st.sleeping = false; st.toBed = false;
      if (bed && bed.ud.blanket) { bed.ud.blanket.visible = false; bed.ud.rest.visible = true; st.x = bed.it.x + rot(1.35, 0.55, bed.it.r)[0]; st.z = bed.it.z + rot(1.35, 0.55, bed.it.r)[1]; }
      st.bed = null; st.mode = 'act'; st.busy = true; sayIt('Selamat pagi! ☀️', 2.4); after(1.6, () => finish());
    }
    function bath(onDone) {
      const tub = byType('bak'); if (!tub || st.sleeping) return false; resetAct(); st.busy = true; sayIt('Mandi! 🛁', 1.4);
      const o = rot(0, 1.25, tub.it.r), ex = freeNear(tub.it.x + o[0], tub.it.z + o[1]);
      goTo(ex[0], ex[1], Math.atan2(-o[0], -o[1]), () => {
        st.mode = 'act'; after(0.35, () => { st.inTub = true; st.lift = 0.3; st.x = tub.it.x; st.z = tub.it.z; st.face = tub.it.r * Math.PI / 2; puff('💦', st.x, 0.8, st.z, 3, 0.3); });
        for (let i = 0; i < 6; i++) after(0.8 + i * 0.5, () => puff(i % 2 ? '🫧' : '💦', st.x, 0.95, st.z, 2, 0.3));
        after(1.2, () => sayIt('Sabun… geli! 🧼', 2));
        after(4.0, () => { st.inTub = false; st.lift = 0; st.x = ex[0]; st.z = ex[1]; puff('✨', st.x, 1.2, st.z, 4, 0.3); finish('Bersih dan wangi! ✨', 2.6); if (onDone) onDone(); });
      }); return true;
    }
    function fun(how, onDone) {
      if (st.sleeping) return false; resetAct(); st.busy = true;
      const tv = byType('tv'), sofa = byType('sofa');
      if (how === 'tv' && tv) {
        sayIt('Nonton TV! 📺', 1.5); const scr = tv.ud.screen;
        const watch = (px, pz, lift) => goTo(px, pz, null, () => { st.mode = 'act'; st.lift = lift; st.face = faceTo(tv.it.x, tv.it.z); st.tface = st.face; scr.emissiveIntensity = 1.1;
          for (let i = 0; i < 8; i++) after(0.4 + i * 0.6, () => { scr.emissive.setHex([0x4F9BFF, 0xFF7AA8, 0x7CE6B4, 0xFFD36B][i % 4]); if (i % 3 === 0) puff('😆', st.x, 1.5, st.z, 1, 0.3); });
          after(5.4, () => { scr.emissiveIntensity = 0.5; scr.emissive.setHex(0x24476B); finish('Seru banget! 😆'); if (onDone) onDone(); }); });
        if (sofa) { const o = rot(0.12, 0, sofa.it.r); watch(sofa.it.x + o[0], sofa.it.z + o[1], 0.4); } else { const o = rot(0, 1.6, tv.it.r); watch(tv.it.x + o[0], tv.it.z + o[1], 0); }
        return true;
      }
      sayIt('Main bola! ⚽', 1.5); let n = 4;
      const kick = () => { if (n-- <= 0) { ball.visible = false; finish('Seru! 😆', 2.4); if (onDone) onDone(); return; }
        const tp = freePoint(); ball.visible = true; st.ball = { fx: st.x, fz: st.z, tx: tp[0], tz: tp[1], t: 0 }; st.ballT = 0; st.mode = 'act'; puff('💨', st.x, 0.3, st.z, 1, 0.25);
        after(0.9, () => { st.ballT = -1; goTo(tp[0], tp[1], null, kick); }); };
      kick(); return true;
    }
    function idleChoice() {
      const p = opts.getPet(); if (!p || st.busy || st.sleeping || !house) return; const s = p.s || {}; let line, pt = null;
      if (s.hunger < 30) { line = 'Lapar… 🍗'; const f = byType('kulkas'); if (f) { const o = rot(0, 1.15, f.it.r); pt = [f.it.x + o[0], f.it.z + o[1]]; } }
      else if (s.energy < 25) { line = 'Ngantuk… tidurkan aku ya 😪'; const b = byType('kasur'); if (b) { const o = rot(1.35, 0.55, b.it.r); pt = [b.it.x + o[0], b.it.z + o[1]]; } }
      else if (s.clean < 30) line = 'Aku bau… mandiin dong 🛁';
      else if (s.fun < 30) line = 'Bosan… ayo main! 🎮';
      else line = ['Hmm… 😊', 'Rumahnya nyaman!', 'La la la ♪', 'Aku sayang keluarga ini 💚'][Math.floor(Math.random() * 4)];
      if (!pt) pt = freePoint(); goTo(pt[0], pt[1], null, () => { st.mode = 'idle'; st.idleT = 3 + Math.random() * 3; sayIt(line, 2.6); });
    }

    // ---------- minigame Tangkap Buah (3D) ----------
    let game = null; const FRUITS = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🥭'];
    function endGame() { if (!game) return; const g = game; game = null; g.items.forEach((i) => { scene.remove(i.s); scene.remove(i.ring); }); st.busy = false; st.mode = 'idle'; st.idleT = 2; el.classList.remove('playing'); if (g.opts.onEnd) g.opts.onEnd(g.score); }
    function gameStep(dt) {
      const g = game; g.t += dt; if (g.t >= g.opts.seconds) { endGame(); return false; }
      g.spawn -= dt; if (g.spawn <= 0) { g.spawn = Math.max(0.4, 0.65 - g.t * 0.005); let x, z, k = 0; do { x = Math.max(0.8, Math.min(PW - 0.8, st.x + (Math.random() - 0.5) * 5)); z = Math.max(0.8, Math.min(PD - 0.8, st.z + (Math.random() - 0.5) * 4.2)); k++; } while (k < 10 && hitB({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2 }, STAIR));
        const rock = Math.random() < 0.1, sp = emoji(rock ? '🪨' : FRUITS[Math.floor(Math.random() * FRUITS.length)], 0.5), ring = new T.Mesh(new T.CircleGeometry(0.22, 16), new T.MeshBasicMaterial({ color: rock ? 0xFF5A5A : 0xFFFFFF, transparent: true, opacity: 0.3, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.03, z);
        sp.position.set(x, 2.8, z); scene.add(sp, ring); g.items.push({ s: sp, ring, x, z, y: 2.8, v: 0.9 + Math.random() * 0.5 + g.t * 0.01, rock }); }
      const dx = g.tx - st.x, dz = g.tz - st.z, d = Math.hypot(dx, dz); let mv = false;
      if (d > 0.06) { const sp = Math.min(d, 6 * dt); st.x += dx / d * sp; st.z += dz / d * sp; st.face += ang(st.face, Math.atan2(dx, dz)) * Math.min(1, dt * 10); mv = true; }
      g.items = g.items.filter((it) => { it.y -= it.v * dt; it.s.position.y = it.y; it.ring.material.opacity = 0.25 + (1 - it.y / 2.8) * 0.35;
        if (it.y < 1.0 && Math.hypot(it.x - st.x, it.z - st.z) < 0.95) { if (it.rock) { g.score = Math.max(0, g.score - 1); sayIt('Aduh! 🪨', 0.9); popFx = 0.5; puff('💥', st.x, 0.8, st.z, 1, 0.3); } else { g.score++; puff('✨', it.x, 0.7, it.z, 1, 0.25); } scene.remove(it.s, it.ring); if (g.opts.onHud) g.opts.onHud(g.score, Math.ceil(g.opts.seconds - g.t)); return false; }
        if (it.y < 0.15) { scene.remove(it.s, it.ring); return false; } return true; });
      if (g.opts.onHud && Math.floor(g.t * 4) !== g.hudT) { g.hudT = Math.floor(g.t * 4); g.opts.onHud(g.score, Math.ceil(g.opts.seconds - g.t)); }
      return mv;
    }
    function gameAim(e) { setRay(e); if (ray.ray.intersectPlane(gplane, gp)) { game.tx = Math.max(0.5, Math.min(PW - 0.5, gp.x)); game.tz = Math.max(0.5, Math.min(PD - 0.5, gp.z)); } }

    // ---------- kamera & interaksi ----------
    const tgt = new T.Vector3(6, 0.7, 4.4); let th = Math.PI / 4, ph = 1.0, rad = 29;
    const ptrs = new Map(); let pinch = 0, moved = 0, downAt = 0, edit = false, selId = null, drag = null;
    const ray = new T.Raycaster(), v2 = new T.Vector2(), gplane = new T.Plane(new T.Vector3(0, 1, 0), 0), gp = new T.Vector3();
    const marker = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x3BC4A0, transparent: true, opacity: 0.4, depthWrite: false })); marker.rotation.x = -Math.PI / 2; marker.visible = false; marker.renderOrder = 2; scene.add(marker);
    function setRay(e) { const b = el.getBoundingClientRect(); v2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v2, cam); }
    function pickFurn(e) { setRay(e); const hits = ray.intersectObjects(furnGroup.children, true); for (const h of hits) { let o = h.object; while (o && o.userData.fid === undefined) o = o.parent; if (o) return objs.get(o.userData.fid); } return null; }
    function select(o) { const id = o ? o.it.id : null; selId = id; marker.visible = !!o; if (o) { const b = boxOf(o.it); marker.scale.set(b.x1 - b.x0 + 0.1, b.z1 - b.z0 + 0.1, 1); } if (opts.onSelect) opts.onSelect(o ? { id, t: o.t } : null); }
    el.addEventListener('pointerdown', (e) => { try { el.setPointerCapture(e.pointerId); } catch {} ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; downAt = performance.now();
      if (game) { gameAim(e); return; }
      if (edit && ptrs.size === 1) { const o = pickFurn(e); if (o) { select(o); setRay(e); if (ray.ray.intersectPlane(gplane, gp)) drag = { id: o.it.id, ox: o.g.position.x - gp.x, oz: o.g.position.z - gp.z, x: o.it.x, z: o.it.z, ok: true, moved: false }; } else select(null); } });
    const up = (e) => { const wasOne = ptrs.size === 1; ptrs.delete(e.pointerId); pinch = 0;
      if (drag) { const d = drag; drag = null; const o = objs.get(d.id); if (o && d.moved && d.ok) { o.it.x = d.x; o.it.z = d.z; Promise.resolve(opts.onMove && opts.onMove(d.id, d.x, d.z, o.it.r)).then((ok) => { if (!ok) { sig = ''; layout2(); } }); } else if (o) { o.g.position.set(o.it.x, 0, o.it.z); } return; }
      if (wasOne && !edit && moved < 8 && performance.now() - downAt < 450) { setRay(e); if (ray.intersectObject(nagi, true).length && opts.onTap) opts.onTap(); } };
    function layout2() { if (house) { sig = ''; applyHouse({ house, furn: FD }); } }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); pinch = 0; drag = null; });
    el.addEventListener('pointermove', (e) => { const p = ptrs.get(e.pointerId); if (!p) return;
      if (game) { gameAim(e); return; }
      if (drag && ptrs.size === 1) { setRay(e); if (ray.ray.intersectPlane(gplane, gp)) { const o = objs.get(drag.id); const nx = Math.round((gp.x + drag.ox) * 4) / 4, nz = Math.round((gp.z + drag.oz) * 4) / 4; const ok = valid(o.it, nx, nz, o.it.r); drag.ok = ok; marker.material.color.setHex(ok ? 0x3BC4A0 : 0xFF5A5A); o.g.position.set(nx, 0, nz); if (ok) { drag.x = nx; drag.z = nz; } drag.moved = true; marker.position.set(nx, 0.04, nz); } p[0] = e.clientX; p[1] = e.clientY; return; }
      if (ptrs.size === 1) { moved += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); th = Math.max(0.28, Math.min(1.29, th + (e.clientX - p[0]) * 0.006)); ph = Math.max(0.6, Math.min(1.25, ph - (e.clientY - p[1]) * 0.004)); }
      p[0] = e.clientX; p[1] = e.clientY;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) rad = Math.max(14, Math.min(46, rad * pinch / d)); pinch = d; moved = 99; } });
    el.addEventListener('wheel', (e) => { e.preventDefault(); rad = Math.max(14, Math.min(46, rad * (1 + e.deltaY * 0.001))); }, { passive: false });
    function resize() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h >= 1 ? 30 : (2 * Math.atan(Math.tan(15 * Math.PI / 180) / (w / h)) * 180) / Math.PI * 0.95; cam.updateProjectionMatrix(); }
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(el);

    // ---------- loop ----------
    const clock = new T.Clock(), v3 = new T.Vector3(), cSky = new T.Color(SKY), cNight = new T.Color(0x1B1D3A), cTmp = new T.Color();
    let raf = 0, alive = true, spawnT = 0;
    const ang = (a, b) => ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    function frame() {
      if (!alive) return; if (!el.isConnected) { raf = 0; return; } raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), api.dtCap), t = clock.elapsedTime;
      for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers.splice(i, 1)[0].fn; f(); } }
      let walking = false; if (game) walking = gameStep(dt);
      if (game) { /* minigame mengatur posisi */ } else if (st.climb) { const c = st.climb; c.t += dt; const k = Math.min(1, c.t / c.dur); st.x = 5.68; st.z = c.dir > 0 ? 2.75 + (0.45 - 2.75) * k : 0.45 + (2.75 - 0.45) * k; st.lift = 1.9 * (c.dir > 0 ? k : 1 - k); st.face = Math.PI; walking = true;
        if (k >= 1) { const fn = c.done; st.climb = null; if (fn) fn(); } }
      else if (st.mode === 'walk') { const wp = st.path && st.path.length ? st.path[0] : [st.tx, st.tz], dx = wp[0] - st.x, dz = wp[1] - st.z, d = Math.hypot(dx, dz);
        if (d < 0.07 && st.path && st.path.length > 1) st.path.shift();
        else if (d < 0.07) { st.path = null; const cb = st.cb; st.cb = null; if (st.tface !== null) st.face = st.tface; if (cb) cb(); else st.mode = 'idle'; }
        else { const sp = Math.min(d, 1.6 * dt); st.x += dx / d * sp; st.z += dz / d * sp; st.face += ang(st.face, Math.atan2(dx, dz)) * Math.min(1, dt * 8); walking = true; } }
      else if (st.mode === 'idle') { st.idleT -= dt; if (st.idleT <= 0) { st.idleT = 4; idleChoice(); } }
      if (st.tface !== null && st.mode !== 'walk') st.face += ang(st.face, st.tface) * Math.min(1, dt * 6);
      const lying = st.mode === 'sleep'; st.lieT += ((lying ? 1 : 0) - st.lieT) * Math.min(1, dt * 4);
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      if (walking) { body.position.y = Math.abs(Math.sin(t * 9)) * 0.06; body.rotation.z = Math.sin(t * 9) * 0.07; feet[0].position.z = 0.07 + Math.sin(t * 9) * 0.1; feet[1].position.z = 0.07 - Math.sin(t * 9) * 0.1; }
      else { feet[0].position.z = feet[1].position.z = 0.07; body.position.y = Math.sin(t * 3) * 0.012; body.rotation.z = Math.sin(t * 2) * 0.025; }
      if (st.chew > 0) { st.chew -= dt; const c = Math.abs(Math.sin(t * 14)); mouth.scale.y = 0.18 + c * 0.5; hs.scale.set(1.08 + c * 0.05, 0.95 - c * 0.03, 1); body.position.y += c * 0.015; } else { mouth.scale.y = 0.18; hs.scale.set(1.08, 0.95, 1); }
      if (st.inTub) { body.rotation.z = Math.sin(t * 6) * 0.1; body.position.y += Math.abs(Math.sin(t * 5)) * 0.04; }
      eyeOpen.forEach((g) => (g.visible = !lying)); eyeShut.forEach((m) => (m.visible = lying));
      if (lying) { const b = st.bed; const bo = b ? rot(0, 0.2, b.it.r) : [0, 0]; const lieY = (b ? 0.98 : 0.36);
        nagi.position.set(b ? b.it.x + bo[0] : st.x, 0, b ? b.it.z + bo[1] : st.z); nagi.rotation.y = b ? b.it.r * Math.PI / 2 : st.face; body.rotation.x = -Math.PI / 2 * st.lieT; body.position.set(0, lieY, 0.55); blob.visible = false; feet.forEach((f) => (f.visible = false));
        spawnT -= dt; if (spawnT <= 0) { spawnT = 1.3; puff('💤', nagi.position.x + 0.2, 1.5, nagi.position.z - 0.1, 1, 0.38); } }
      else { nagi.position.set(st.x, st.lift, st.z); nagi.rotation.y = st.face; blob.visible = st.lift < 0.1; feet.forEach((f) => (f.visible = true)); }
      blob.position.set(st.x, 0.012, st.z); tail.rotation.y = Math.sin(t * 4) * 0.25;
      if (evoWings.visible) evoWings.children.forEach((wg) => { wg.rotation.z = wg.userData.sd * (0.45 + Math.sin(t * (walking ? 11 : 3)) * (walking ? 0.28 : 0.1)); });
      if (evoAura.visible) { evoAura.material.opacity = 0.1 + Math.sin(t * 2.2) * 0.04; evoAura.scale.setScalar(1 + Math.sin(t * 2.2) * 0.04); }
      const base = 1.1 * (nagi.userData.sc || 1); if (popFx > 0) { popFx -= dt; nagi.scale.setScalar(base + Math.sin(popFx * 20) * 0.04 * popFx * 2); } else nagi.scale.setScalar(base);
      st.doorOpen += (st.doorTarget - st.doorOpen) * Math.min(1, dt * 6);
      objs.forEach((o) => { if (o.ud.door) o.ud.door.rotation.y = -(o === st.fridge ? st.doorOpen : 0); });
      if (food.visible) { st.foodT += dt / 0.8; const k = Math.min(1, st.foodT); const hp = new T.Vector3(); head.getWorldPosition(hp); const f = st.foodFrom;
        food.position.set(f[0] + (hp.x - f[0]) * k, f[1] + (hp.y - 0.05 - f[1]) * k + Math.sin(k * Math.PI) * 0.25, f[2] + (hp.z + 0.2 - f[2]) * k); food.scale.setScalar(0.4 * (1 - k * 0.5)); }
      if (st.ballT >= 0 && st.ball) { st.ballT += dt / 0.9; const k = Math.min(1, st.ballT), b = st.ball; ball.position.set(b.fx + (b.tx - b.fx) * k, 0.15 + Math.sin(k * Math.PI) * 0.9, b.fz + (b.tz - b.fz) * k); ball.rotation.x += dt * 8; }
      else if (ball.visible && st.ball) ball.position.y = 0.13;
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life += dt; f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt; f.s.position.z += f.vz * dt; f.s.material.opacity = Math.max(0, 1 - f.life / f.max); if (f.life >= f.max) { scene.remove(f.s); f.s.material.dispose(); fx.splice(i, 1); } }
      const dk = st.sleeping ? 1 : 0; st.dark += (dk - st.dark) * Math.min(1, dt * 2.5);
      hemi.intensity = 0.62 - 0.46 * st.dark; sun.intensity = 0.78 - 0.68 * st.dark; lampL.intensity = (lampL.userData.on ? 0.5 + 0.5 * st.dark : 0); shadeM.emissiveIntensity = 0.55 + 0.6 * st.dark;
      paneM.color.setHex(0xBFE8FF).lerp(cTmp.setHex(0x1B2A55), st.dark); if (!bgTex) scene.background.copy(cSky).lerp(cNight, st.dark);
      if (selId !== null && !drag) { const o = objs.get(selId); if (o) { const b = boxOf(o.it); marker.scale.set(b.x1 - b.x0 + 0.1, b.z1 - b.z0 + 0.1, 1); marker.position.set(o.it.x, 0.04, o.it.z); marker.material.color.setHex(0x3BC4A0); } }
      cam.position.set(tgt.x + rad * Math.sin(ph) * Math.cos(th), tgt.y + rad * Math.cos(ph), tgt.z + rad * Math.sin(ph) * Math.sin(th)); cam.lookAt(tgt);
      renderer.render(scene, cam);
      if (st.sayT > 0) { st.sayT -= dt; if (st.sayT <= 0) bub.style.opacity = 0; }
      const hp2 = lying ? v3.set(nagi.position.x, 1.7, nagi.position.z) : v3.set(st.x, 1.55 + st.lift, st.z); hp2.project(cam);
      bub.style.transform = `translate(${(hp2.x * 0.5 + 0.5) * el.clientWidth}px,${(-hp2.y * 0.5 + 0.5) * el.clientHeight}px) translate(-50%,-100%)`;
    }

    // ---------- API ----------
    const api = {
      el, dtCap: 0.05,
      update(p) {
        if (!p || !p.level) return; applyWear(p); applyBg(p); applyHouse(p);
        const sg = p.stage !== undefined ? p.stage : p.level >= 40 ? 3 : p.level >= 25 ? 2 : p.level >= 10 ? 1 : 0;
        nagi.userData.sc = p.level < 5 ? 0.85 : [1, 1.06, 1.14, 1.22][sg];
        evoSpikes.visible = sg >= 1; evoWings.visible = sg >= 2; evoCrown.visible = sg >= 3; evoAura.visible = sg >= 3;
        if (lastStage >= 0 && sg > lastStage) { popFx = 1.2; puff('✨', st.x, 1.3, st.z, 8, 0.5); sayIt('Aku berevolusi! 🐉✨', 3.5); } lastStage = sg;
        const col = p.level >= 50 ? [0xF2B632, 0xD4961A, 0xF8D16A] : p.level >= 40 ? [0x9B7BE0, 0x7E5FCB, 0xB9A2F0] : p.level >= 30 ? [0x4FA3E8, 0x3B86C8, 0x7CC0F2] : [0x3BC4A0, 0x2FA886, 0x58D3B2];
        tealM.color.setHex(col[0]); tealD.color.setHex(col[1]); tealL.color.setHex(col[2]);
        if (p.sleeping && !st.sleeping && !st.toBed) sleepNow(); else if (!p.sleeping && (st.sleeping || st.toBed)) wakeNow();
      },
      catchGame(opts2) { if (st.sleeping || game) return false; resetAct(); st.busy = true; st.mode = 'act'; st.tface = null; st.lift = 0; const q = freeNear(st.x, st.z); game = { opts: Object.assign({ seconds: 30 }, opts2), t: 0, spawn: 0.3, score: 0, items: [], tx: st.x, tz: st.z, hudT: -1 }; el.classList.add('playing'); sayIt('Ayo tangkap! 🍎', 1.5); if (game.opts.onHud) game.opts.onHud(0, game.opts.seconds); return true; },
      stopGame() { endGame(); }, playing: () => !!game,
      eat, bath, fun, wake: wakeNow, sleep: sleepNow, has: (t) => !!byType(t),
      say: (t, s) => sayIt(t, s || 2.4), boing() { popFx = 0.5; },
      floor: () => curFloor, pos: () => [st.x, st.z],
      climbTo(n) { // Nagi berjalan ke tangga, naik / turun, lalu pindah lantai
        if (!house || n === curFloor || n < 0 || n >= house.floors || game || st.sleeping || st.toBed) return false;
        resetAct(); st.busy = true; st.climbTo = n; const up = n > curFloor; sayIt(up ? 'Naik tangga! 🪜' : 'Turun tangga! 🪜', 2.2);
        const land = () => { st.lift = 0; st.climbTo = null; const q = freeNear(5.0, 2.9); st.x = q[0]; st.z = q[1]; st.face = Math.PI; finish('Lantai ' + (n + 1) + '! 🏠', 2); };
        if (up) goTo(5.68, 2.95, Math.PI, () => { st.mode = 'act'; st.climb = { t: 0, dur: 1.7, dir: 1, done: () => { const to = n; st.climbTo = null; api.setFloor(to); land(); } }; });
        else goTo(5.0, 0.75, Math.PI / 2, () => { st.mode = 'act'; const to = n; st.climbTo = null; api.setFloor(to); st.busy = true; st.climbTo = to; st.mode = 'act'; st.climb = { t: 0, dur: 1.7, dir: -1, done: land }; });
        return true; },
      setFloor(n) { if (st.climbTo === n) return; if (!house || n === curFloor || n < 0 || n >= house.floors) return; const wasSleep = st.sleeping; resetAct(); if (wasSleep) { st.sleeping = false; st.toBed = false; st.bed = null; }
        curFloor = n; sig = ''; select(null); objs.forEach((o) => furnGroup.remove(o.g)); objs.clear(); applyHouse({ house, furn: FD, hkey });
        const lq = freeNear(5.0, 2.9); st.x = lq[0]; st.z = lq[1]; st.face = Math.PI; st.mode = 'idle'; st.idleT = 0.4; sayIt('Lantai ' + (n + 1) + '! 🪜', 2); },
      setEdit(on) { edit = !!on; if (!edit) select(null); hint.textContent = edit ? 'Ketuk perabot lalu geser · hijau = muat, merah = tidak' : 'Geser untuk putar · cubit untuk zoom · ketuk Nagi'; },
      rotateSel() { const o = selId !== null && objs.get(selId); if (!o) return false; const r = (o.it.r + 1) % 4; if (!valid(o.it, o.it.x, o.it.z, r)) { if (opts.toast) opts.toast('Tidak muat kalau diputar'); return false; }
        const old = o.it.r; o.it.r = r; o.g.rotation.y = r * Math.PI / 2; Promise.resolve(opts.onMove && opts.onMove(o.it.id, o.it.x, o.it.z, r)).then((ok) => { if (!ok) { o.it.r = old; o.g.rotation.y = old * Math.PI / 2; } }); return true; },
      selected: () => selId, deselect: () => select(null), screenOf(id) { const ob = objs.get(Number(id)); if (!ob) return null; const v = new T.Vector3(ob.it.x, 0.4, ob.it.z).project(cam), b = el.getBoundingClientRect(); return [b.left + (v.x * 0.5 + 0.5) * b.width, b.top + (-v.y * 0.5 + 0.5) * b.height]; }, groundOf(x, z) { const v = new T.Vector3(x, 0, z).project(cam), b = el.getBoundingClientRect(); return [b.left + (v.x * 0.5 + 0.5) * b.width, b.top + (-v.y * 0.5 + 0.5) * b.height]; }, selectId(id) { const o = objs.get(Number(id)); if (o) select(o); },
      start() { if (!raf && alive) { clock.getDelta(); resize(); raf = requestAnimationFrame(frame); } },
      destroy() { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); renderer.dispose(); el.remove(); },
    };
    return api;
  }
  window.NagiHouse = { load, webgl, create };
})();
