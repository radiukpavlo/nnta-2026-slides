(function () {
  'use strict';
  var C = window.DECK_CONFIG || {};
  var each = function (sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rich = function (s) { return esc(s || '').replace(/\$([^$]*)\$/g, function (m, t) { return '<span class="tex-i">' + t + '</span>'; }); };
  var controllers = [];
  var search = window.location.search;

  function lite() { return document.documentElement.classList.contains('lite'); }
  function setLite(on) { document.documentElement.classList.toggle('lite', !!on); }
  var mark = document.createElement('div');
  mark.className = 'lite-mark';
  mark.textContent = C.liteMark || 'lite';
  document.body.appendChild(mark);
  setLite(/[?&]lite\b/.test(search));

  var host = document.querySelector('.reveal .slides');
  var secs = Array.prototype.slice.call(host.querySelectorAll(':scope > section'));
  var nMain = secs.filter(function (s) { return !s.classList.contains('backup'); }).length;
  var tile = C.logo ? '<div class="corner" aria-hidden="false"><img src="' + esc(C.logo) + '" alt="' + esc(C.logoAlt || 'logo') + '"></div>' : '';
  secs.forEach(function (s, i) {
    s.insertAdjacentHTML('beforeend', tile);
    if (s.classList.contains('title-slide') || s.classList.contains('closing-slide')) return;
    var c = s.getAttribute('data-crumb'), bk = s.classList.contains('backup');
    var crumbs = (C.crumbs || []).map(function (k) {
      return '<span' + (k[0] === c ? ' class="on" aria-current="true"' : '') + '>' + rich(k[1]) + '</span>';
    }).join('<i>·</i>');
    if (bk) crumbs += '<i>·</i><span class="on bk">' + esc(C.backup || 'Backup') + '</span>';
    var num = bk ? '<b>' + esc(s.getAttribute('data-bk') || '') + '</b>' : '<b>' + (i + 1) + ' / ' + nMain + '</b>';
    s.insertAdjacentHTML('afterbegin', '<div class="crumbs">' + crumbs + '</div><div class="title-rule"></div>');
    s.insertAdjacentHTML('beforeend', '<div class="foot"><span class="fa">' + esc(C.authors || '') + '</span><span class="mid">' +
      rich(s.getAttribute('data-topic') || '') + '</span><span class="num">' + esc(C.event || '') + ' · ' + num + '</span></div>');
  });

  var SV = function (body) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };
  var UI_ICONS = {
    'check': SV('<path d="M20 6 9 17l-5-5"/>'),
    'circle': SV('<circle cx="12" cy="12" r="7.5"/>'),
    'dot': SV('<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>'),
    'dash': SV('<path d="M5 12h14"/>'),
    'cross': SV('<path d="M6 6l12 12M18 6 6 18"/>'),
    'arrow-right': SV('<path d="M4 12h15M13 6l6 6-6 6"/>'),
    'arrow-left': SV('<path d="M20 12H5M11 6l-6 6 6 6"/>'),
    'arrow-up': SV('<path d="M12 20V5M6 11l6-6 6 6"/>'),
    'arrow-down': SV('<path d="M12 4v15M6 13l6 6 6-6"/>'),
    'alert': SV('<path d="M10.3 4.2 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17.2h.01"/>'),
    'info': SV('<circle cx="12" cy="12" r="10"/><path d="M12 16.5v-5M12 7.8h.01"/>'),
    'user': SV('<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>'),
    'flag': SV('<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>'),
    'eye': SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')
  };
  function icon(name) { return UI_ICONS[name] || (window.ICONS || {})[name] || ''; }
  each('i[data-icon]', function (el) { el.innerHTML = icon(el.getAttribute('data-icon')); });

  each('.tex, .tex-i', function (el) {
    var src = el.textContent;
    try {
      katex.render(src, el, { displayMode: el.classList.contains('tex'), throwOnError: true, strict: 'ignore',
        trust: function (ctx) { return ctx.command === '\\htmlClass'; } });
    } catch (e) {
      console.error('KaTeX:', e.message, src);
      el.textContent = src;
      el.style.color = '#b00';
    }
  });
  each('[class*="frag-"]', function (el) {
    var m = /(?:^|\s)frag-(\d+)(?:\s|$)/.exec(el.className);
    if (!m) return;
    el.classList.add('fragment');
    el.setAttribute('data-fragment-index', m[1]);
  });

  function camera(W, H, K, box, cap, pad) {
    var w = box[2] - box[0], h = box[3] - box[1];
    var s = Math.min(cap || 4.5, (pad || 0.92) * Math.min(W / (w * K), H / (h * K)));
    var tx = W / 2 - s * K * (box[0] + w / 2), ty = H / 2 - s * K * (box[1] + h / 2);
    return 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
  }

  function clickOf(sec) {
    var k = 0;
    each('.fragment.visible', function (el) { k = Math.max(k, Number(el.getAttribute('data-fragment-index')) + 1); }, sec);
    return k;
  }
  var prev = { slide: null, k: 0 };
  function update() {
    var sec = Reveal.getCurrentSlide();
    if (!sec) return;
    var k = clickOf(sec);
    sec.setAttribute('data-k', String(k));
    controllers.forEach(function (c) {
      if (c.sec !== sec) return;
      if (c.ctrl.state) c.ctrl.state(k);
      if (c.ctrl.step && !lite() && prev.slide === sec && k === prev.k + 1) c.ctrl.step(k);
    });
    prev.slide = sec; prev.k = k;
  }

  function meter() {
    var box = document.createElement('div'), run = 0, low = null;
    box.className = 'fps-meter';
    box.textContent = 'frame meter: press Next';
    document.body.appendChild(box);
    function measure() {
      var id = ++run, ix = Reveal.getIndices(), name = 'slide ' + (ix.h + 1) + ' click ' + (ix.f === undefined ? 0 : ix.f + 1), t = [];
      requestAnimationFrame(function tick(now) {
        if (id !== run) return;
        t.push(now);
        if (now - t[0] < 2000) { requestAnimationFrame(tick); return; }
        var iv = t.slice(1).map(function (v, j) { return v - t[j]; }), sorted = iv.slice().sort(function (a, b) { return a - b; });
        var full = Math.round(2000 / sorted[Math.floor(sorted.length / 2)]), longest = Math.round(sorted[sorted.length - 1]);
        var share = iv.length / full;
        if (!low || share < low.share) low = { share: share, text: name + ': ' + iv.length + ' of ' + full };
        box.textContent = name + (lite() ? ' (L)' : '') + ': ' + iv.length + ' of ' + full + ' frames, longest ' + longest + ' ms\nlowest so far: ' + low.text;
        box.classList.toggle('low', share < 0.75);
      });
    }
    ['slidechanged', 'fragmentshown', 'fragmenthidden'].forEach(function (ev) { Reveal.on(ev, measure); });
  }

  function start(opts) {
    var o = { width: 1920, height: 1080, margin: 0, minScale: 0.1, maxScale: 4,
      center: false, hash: true, controls: false, progress: false, slideNumber: false,
      transition: 'fade', transitionSpeed: 'fast', backgroundTransition: 'none',
      pdfSeparateFragments: false, plugins: [] };
    for (var key in (opts || {})) o[key] = opts[key];
    if (o.keyboard !== false) {
      var kb = typeof o.keyboard === 'object' ? o.keyboard : {};
      if (!(76 in kb)) kb[76] = function () { setLite(!lite()); };
      o.keyboard = kb;
    }
    Reveal.initialize(o).then(update);
    ['slidechanged', 'fragmentshown', 'fragmenthidden'].forEach(function (ev) { Reveal.on(ev, update); });
    var queued = false;
    var mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; update(); });
    });
    secs.forEach(function (s) {
      if (s.querySelector('.fragment')) mo.observe(s, { subtree: true, attributes: true, attributeFilter: ['class'] });
    });
    if (/[?&]fps\b/.test(search)) meter();
  }

  window.Deck = {
    register: function (section, ctrl) { controllers.push({ sec: section, ctrl: ctrl }); if (ctrl.state) ctrl.state(0); },
    camera: camera,
    lite: lite,
    setLite: setLite,
    icon: icon,
    each: each,
    start: start
  };
})();
