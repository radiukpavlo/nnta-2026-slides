(function () {
  'use strict';
  if (!window.Deck) return;
  var NS = 'http://www.w3.org/2000/svg';
  var EASE = 'cubic-bezier(.3, .7, .3, 1)';
  var POP = [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.2)', offset: .65 }, { opacity: 1, transform: 'none' }];
  var secs = [];

  function anim(el, kf, o) {
    if (!el || !el.animate) return null;
    var opt = { duration: 600, delay: 0, easing: EASE, fill: 'backwards' };
    for (var k in o || {}) opt[k] = o[k];
    return el.animate(kf, opt);
  }
  function q(r, s) { return r.querySelector(s); }
  function qa(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function cls(el) { return ' ' + (el.getAttribute('class') || '') + ' '; }
  function r1(v) { return Math.round(v * 10) / 10; }

  function grids(sec) {
    qa(sec, 'g[data-grid]').forEach(function (g) {
      var p = g.getAttribute('data-grid').split(',').map(Number);
      for (var i = 0; i < p[0]; i++) for (var j = 0; j < p[1]; j++) {
        var r = document.createElementNS(NS, 'rect');
        r.setAttribute('class', 'cell');
        r.setAttribute('x', p[3] + j * p[2]); r.setAttribute('y', p[4] + i * p[2]);
        r.setAttribute('width', p[2]); r.setAttribute('height', p[2]);
        g.appendChild(r);
      }
    });
  }

  function mark(el, k) {
    var on = +el.getAttribute('data-on'), off = el.hasAttribute('data-off') ? +el.getAttribute('data-off') : 99;
    el.classList.toggle('x-on', k >= on);
    el.classList.toggle('x-cur', k >= on && k <= off);
    el.classList.toggle('x-past', k > off);
  }
  function apply(sec, k) { sec._eqK = k; qa(sec, '[data-on]').forEach(function (el) { mark(el, k); }); }

  function box(el, sec) {
    if (el instanceof SVGElement && el.ownerSVGElement) {
      var b = el.getBBox(), h = box(el.ownerSVGElement.parentNode, sec);
      return h ? { x: h.x + b.x, y: h.y + b.y, w: b.width, h: b.height } : null;
    }
    var x = 0, y = 0, e = el;
    while (e && e !== sec) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return e === sec ? { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight } : null;
  }

  function low(el, sec) {
    var sc = sec.getBoundingClientRect().height / (sec.offsetHeight || 1) || 1, r0 = el.getBoundingClientRect(), b = r0.bottom;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, rg = document.createRange();
    while ((n = w.nextNode())) {
      if (!/[^\s\u200b]/.test(n.nodeValue)) continue;
      rg.selectNodeContents(n); var rb = rg.getBoundingClientRect();
      if (rb.height) b = Math.max(b, rb.bottom);
    }
    return (b - r0.top) / sc;
  }
  function colour(c) {
    var m = /\sac-(\w+)\s/.exec(c);
    if (m) return m[1];
    if (/\s(c|rg)-T\s/.test(c)) return 'T';
    if (/\s(c|rg)-D\s/.test(c)) return 'D';
    if (/\s(c|rg)-R\s/.test(c)) return 'R';
    if (/\sc-lab\s/.test(c)) return 'lab';
    if (/\s(c|rg)-human\s/.test(c)) return 'human';
    if (/\sc-mod\s/.test(c)) return 'mod';
    return 'ink';
  }
  function geometry(sb, tb, at, via, lane) {
    var G = 7, s = { x: sb.x + sb.w / 2, y: sb.y + sb.h + 10 }, t, n;
    if (at === 'l') { t = { x: tb.x - G, y: tb.y + tb.h / 2 }; n = [1, 0]; }
    else if (at === 'r') { t = { x: tb.x + tb.w + G, y: tb.y + tb.h / 2 }; n = [-1, 0]; }
    else if (at === 'b') { t = { x: tb.x + tb.w / 2, y: tb.y + tb.h + G }; n = [0, -1]; }
    else { var f = at === 'tl' ? .25 : at === 'tr' ? .75 : /^t\d+$/.test(at) ? +at.slice(1) / 100 : .5; t = { x: tb.x + tb.w * f, y: tb.y - G }; n = [0, 1]; }
    var d = 'M' + r1(s.x) + ' ' + r1(s.y), p = s, c1, c2;
    if (lane && n[1] === 1) {
      var Y = +lane, sg = t.x > s.x ? 1 : -1, R = Math.min(18, Math.abs(t.x - s.x) / 2, (Y - s.y) / 2, (t.y - Y) / 2);
      d += 'L' + r1(s.x) + ' ' + r1(Y - R) + 'Q' + r1(s.x) + ' ' + Y + ' ' + r1(s.x + sg * R) + ' ' + Y +
        'L' + r1(t.x - sg * R) + ' ' + Y + 'Q' + r1(t.x) + ' ' + Y + ' ' + r1(t.x) + ' ' + r1(Y + R) + 'L' + r1(t.x) + ' ' + r1(t.y);
      c2 = { x: t.x, y: t.y - 1 };
    } else {
      if (via) {
        var v = via.split(',').map(Number), V = { x: v[0], y: v[1] }, k0 = Math.max(40, (V.y - s.y) * .45);
        d += 'C' + r1(s.x) + ' ' + r1(s.y + k0) + ' ' + V.x + ' ' + r1(V.y - k0) + ' ' + V.x + ' ' + V.y;
        p = V;
      }
      if (at === 'b') {
        var low = Math.max(p.y, t.y) + 34;
        c1 = { x: p.x, y: low }; c2 = { x: t.x, y: low };
      } else {
        var k1 = Math.max(40, Math.min(170, Math.abs(t.y - p.y) * .5));
        var k2 = Math.max(50, Math.min(200, Math.hypot(t.x - p.x, t.y - p.y) * .35));
        if (n[1] === 1 && t.y > p.y) k2 = Math.min(k2, Math.max(30, (t.y - p.y) * .9));
        c1 = { x: p.x, y: p.y + k1 }; c2 = { x: t.x - n[0] * k2, y: t.y - n[1] * k2 };
      }
      d += 'C' + r1(c1.x) + ' ' + r1(c1.y) + ' ' + r1(c2.x) + ' ' + r1(c2.y) + ' ' + r1(t.x) + ' ' + r1(t.y);
    }
    var ux = t.x - c2.x, uy = t.y - c2.y, L = Math.hypot(ux, uy) || 1;
    ux /= L; uy /= L;
    var bx = t.x - ux * 13, by = t.y - uy * 13, hw = 6.5;
    var head = 'M' + r1(t.x) + ' ' + r1(t.y) + 'L' + r1(bx - uy * hw) + ' ' + r1(by + ux * hw) + 'L' + r1(bx + uy * hw) + ' ' + r1(by - ux * hw) + 'Z';
    return { line: d, head: head };
  }
  function build(sec) {
    var svg = q(sec, 'svg.eq-arr'), out = [], ok = true, order = {};
    if (!svg || !sec.offsetWidth) return false;
    qa(sec, '[class*="to-"]').forEach(function (src) {
      var c = cls(src), m = /\sto-([\w-]+)\s/.exec(c);
      if (!m) return;
      var name = m[1], tgt = q(sec, '[data-tgt="' + name + '"]') || q(sec, '.tg-' + name);
      if (!tgt) { console.warn('eq.js: no target for', name); return; }
      var sb = box(src, sec), tb = box(tgt, sec);
      if (sb) sb.h = Math.max(sb.h, low(src, sec));
      if (!sb || !tb || !sb.w || !(tb.w || tb.h)) { ok = false; return; }
      var host = src.closest('[data-on]'), hOn = +host.getAttribute('data-on'), hOff = +(host.getAttribute('data-off') || hOn);
      var ak = /\sak-(\d+)\s/.exec(c), on = ak ? +ak[1] : hOn;
      var i = order[on] = (order[on] || 0) + 1;
      var dl = /\sdl-(\d+)\s/.exec(c);
      var at = (/\sat-(\w+)\s/.exec(c) || [0, tgt.getAttribute('data-at') || 't'])[1];
      out.push({ name: name, col: colour(c), on: on, off: hOff, d: dl ? dl[1] / 10 : (on === hOn ? .95 : .3) + (i - 1) * .09,
        geo: geometry(sb, tb, at, tgt.getAttribute('data-via'), tgt.getAttribute('data-lane')) });
    });
    if (!ok) return false;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var k = sec._eqK || 0;
    out.forEach(function (a) {
      var g = document.createElementNS(NS, 'g'), ln = document.createElementNS(NS, 'path'), hd = document.createElementNS(NS, 'path');
      g.setAttribute('class', 'eq-ar ar-' + a.col);
      g.setAttribute('data-on', a.on); g.setAttribute('data-off', a.off); g.setAttribute('data-src', a.name);
      g.style.setProperty('--d', a.d.toFixed(2) + 's');
      ln.setAttribute('class', 'aln'); ln.setAttribute('pathLength', '1'); ln.setAttribute('d', a.geo.line);
      hd.setAttribute('class', 'ahd'); hd.setAttribute('d', a.geo.head);
      g.appendChild(ln); g.appendChild(hd);
      mark(g, k);
      svg.appendChild(g);
    });
    return true;
  }
  function ensure(sec) {
    if (sec._eqBuilt || sec._eqWait || !sec.offsetWidth) return;
    sec._eqWait = true;
    document.fonts.ready.then(function () {
      requestAnimationFrame(function () { sec._eqWait = false; sec._eqBuilt = build(sec); });
    });
  }
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () {
      secs.forEach(function (s) { s._eqBuilt = false; ensure(s); });
    });
  }

  function pop(sec, k) {
    qa(sec, '.eq-E[data-on="' + k + '"] .eqk').forEach(function (el, i) {
      anim(el, POP, { duration: 420, delay: 820 + i * 80 });
    });
  }
  function slide(el, pts, o) {
    return anim(el, pts.map(function (p) {
      return { offset: p[0], transform: 'translate(' + p[1] + 'px,' + p[2] + 'px)', opacity: p[3] };
    }), o);
  }

  function register(id, steps) {
    var sec = document.getElementById(id);
    if (!sec) return;
    secs.push(sec);
    grids(sec);
    Deck.register(sec, {
      state: function (k) { apply(sec, k); ensure(sec); },
      step: function (k) { if (Deck.lite()) return; pop(sec, k); if (steps[k]) steps[k](sec); }
    });
  }

  register('s04', {
    3: function (s) {
      slide(q(s, '.tok1'), [[0, 0, 0, 0], [.12, 0, 0, 1], [.45, 115, 0, 1], [.6, 115, 0, 1], [1, 226, 0, 0]],
        { duration: 600, delay: 1300, easing: 'ease-in-out', fill: 'none' });
      slide(q(s, '.tok2'), [[0, 0, 0, 0], [.1, 0, 0, 1], [.28, 44, 0, 1], [.4, 44, 0, 1], [.65, 148, 0, 1], [.75, 148, 0, 1], [1, 252, 0, 0]],
        { duration: 650, delay: 1850, easing: 'ease-in-out', fill: 'none' });
    },
    4: function (s) {
      var kf = [{ opacity: 0 }, { opacity: .28, offset: .3 }, { opacity: .28, offset: .7 }, { opacity: 0 }];
      anim(q(s, '.lit1'), kf, { duration: 560, delay: 1380, easing: 'ease-in-out', fill: 'none' });
      anim(q(s, '.lit2'), kf, { duration: 560, delay: 1900, easing: 'ease-in-out', fill: 'none' });
    }
  });

  register('s05', {
    2: function (s) {
      anim(q(s, '.eq-ar[data-src="dP"]'), [{ opacity: .45 }, { opacity: 1, offset: .4 }, { opacity: .45 }], { duration: 1000, delay: 250, fill: 'none' });
    },
    3: function (s) {
      var fly = q(s, '.fly'), g = fly.offsetParent, from = box(q(s, '[data-tgt="dV"]'), s), to = box(q(s, '.tbox'), s), base = box(g, s);
      if (!from || !to || !base || !fly.offsetWidth) return;
      var w = fly.offsetWidth / 2, h = fly.offsetHeight / 2;
      var fx = from.x + from.w / 2 - base.x - w, fy = from.y + from.h / 2 - base.y - h;
      var tx = to.x + to.w / 2 - base.x - w, ty = to.y + to.h / 2 - base.y - h;
      slide(fly, [[0, fx, fy, 0], [.12, fx, fy - 20, 1], [.5, (fx + tx) / 2, Math.min(fy, ty) - 70, 1], [.9, tx, ty, 1], [1, tx, ty, 0]],
        { duration: 820, delay: 1500, easing: 'ease-in-out', fill: 'none' });
    }
  });

  register('s06', {
    2: function (s) {
      qa(s, '.tcard[data-sx]').forEach(function (c, i) {
        var fx = c.offsetLeft, fy = c.offsetTop, sx = +c.getAttribute('data-sx') - fx, sy = +c.getAttribute('data-sy') - fy;
        var gx = 413 - fx, gy = +c.getAttribute('data-sy') - fy, o = { duration: 1350, delay: 850 + i * 140, easing: 'ease-in-out' };
        if (c.classList.contains('rej')) {
          slide(c, [[0, sx, sy, 1], [.5, gx, gy, 1], [.62, gx, gy, .55], [1, 0, 0, .55]], o);
        } else {
          slide(c, [[0, sx, sy, 1], [.5, gx, gy, 1], [.58, gx, gy, 1], [1, 0, 0, 1]], o);
          anim(q(c, '.fr'), [{ opacity: 0 }, { opacity: 0, offset: .82 }, { opacity: 1 }], o);
        }
      });
    },
    3: function (s) {
      anim(q(s, '.mcard'), [{ opacity: 0, transform: 'translate(-487px,137px) scale(.15)' }, { opacity: 1, transform: 'none' }],
        { duration: 650, delay: 800 });
    }
  });
})();
