(function () {
  'use strict';
  var sec = document.getElementById('s07');
  if (!sec || !window.Deck) return;
  var stage = sec.querySelector('.f7-stage'), cam = sec.querySelector('.f7-cam'), chip = sec.querySelector('.f7-chip');
  var run = sec.querySelector('.f7-run');
  var DATA = JSON.parse(stage.getAttribute('data-f7')), ST = DATA.st, VIEWS = DATA.views;
  var G = {}, LV = {}, TOK = {};
  Deck.each('.f7-g', function (e) { G[e.getAttribute('data-g')] = e; }, sec);
  Deck.each('.f7-lvl', function (e) { LV[e.getAttribute('data-lvl')] = e; }, sec);
  Deck.each('.f7-tok', function (e) { TOK[e.getAttribute('data-tok')] = e; }, sec);
  if (document.fonts && document.fonts.load) document.fonts.load('26px KaTeX_Typewriter');

  var TOP = ['S_out', 'Q1_in', 'Q1_c', 'Q1_out', 'Q2_in', 'Q2_c', 'Q2_out', 'Q3_in', 'Q3_c', 'Q3_out', 'Q4_in', 'Q4_c', 'Q4_out',
    'K1', 'K2', 'SIG', 'K3', 'Q5_in', 'Q5_c'];
  var ROUTES = { top: TOP, r1: TOP.concat(['Q5_r', 'Q6_in', 'Q6_c', 'Q6_out', 'OUT_dock']),
    r2: TOP.concat(['Q5_b', 'Q7_in', 'Q7_c', 'Q7_r', 'C6_in', 'C6_out', 'EXP_dock']), r3: TOP.slice(0, 12).concat(['Q4_b', 'C4_dock']) };
  var RT = {};
  Object.keys(ROUTES).forEach(function (n) {
    var names = ROUTES[n], pts = names.map(function (s) { return ST[s]; }), cum = [0], at = {};
    for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    names.forEach(function (s, j) { at[s] = cum[j]; });
    RT[n] = { pts: pts, cum: cum, at: at };
  });
  function pos(rn, d) {
    var R = RT[rn], p = R.pts, c = R.cum, i = 1;
    while (i < p.length - 1 && d > c[i]) i++;
    var u = Math.max(0, Math.min(1, (d - c[i - 1]) / (c[i] - c[i - 1])));
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u];
  }
  function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

  var CLICKS = {
    1: { view: 'V1',
      ev: [[0.3, 'chip', null, 1], [0.7, 'in', 'e1'], [0.8, 'in', 'q1'], [0.95, 'in', 'e2'], [0.95, 'in', 'c1'], [1.05, 'in', 'e3']],
      tok: { 1: ['top', [[1.2, 'S_out', 0, 0], [1.35, 'S_out', 0, 1], [1.65, 'Q1_in', 0, 1], [1.72, 'Q1_in', 0, 1], [2.25, 'Q2_in', -22, 1]]],
             2: ['top', [[1.45, 'S_out', 0, 0], [1.6, 'S_out', 0, 1], [1.85, 'Q1_in', 0, 1], [1.9, 'Q1_in', 0, 1], [2.3, 'Q2_in', -74, 1]]] },
      pass: [[1, 'S_out', 0, 'lit', 's'], [1, 'S_out', 2, 'lit', 'e1'], [1, 'Q1_in', 0, 'lit', 'q1'], [1, 'Q1_out', 0, 'lit', 'e3']] },
    2: { view: 'V2',
      ev: [[0.2, 'dim', 'f1'], [0.75, 'in', 'q2'], [0.75, 'in', 'e4'], [0.75, 'in', 'c2'], [0.89, 'in', 'e5'], [0.89, 'in', 'q3'],
           [0.89, 'in', 'e6'], [0.89, 'in', 'c3'], [1.03, 'in', 'e7'], [1.03, 'in', 'q4'], [1.03, 'in', 'e8'], [1.03, 'in', 'c4']],
      tok: { 1: ['top', [[0.8, 'Q2_in', -22, 1], [0.98, 'Q2_in', 0, 1], [1.06, 'Q2_in', 0, 1], [1.42, 'Q3_in', 0, 1], [1.5, 'Q3_in', 0, 1],
                         [1.86, 'Q4_in', 0, 1], [1.94, 'Q4_in', 0, 1], [2.3, 'K1', -4, 1]]],
             2: ['top', [[0.86, 'Q2_in', -74, 1], [1.04, 'Q2_in', -52, 1], [1.12, 'Q2_in', -52, 1], [1.48, 'Q3_in', -52, 1], [1.56, 'Q3_in', -52, 1],
                         [1.92, 'Q4_in', -52, 1], [2.0, 'Q4_in', -52, 1], [2.36, 'K1', -56, 1]]] },
      pass: [[1, 'Q2_in', 0, 'lit', 'q2'], [1, 'Q2_out', 0, 'lit', 'e5'], [1, 'Q3_in', 0, 'lit', 'q3'], [1, 'Q3_out', 0, 'lit', 'e7'],
             [1, 'Q4_in', 0, 'lit', 'q4']] },
    3: { view: 'V3',
      ev: [[0.2, 'dim', 'f2'], [0.2, 'in', 'e9'], [0.35, 'lit', 'e9'], [0.75, 'in', 'sig'], [0.95, 'in', 'q5']],
      tok: { 1: ['top', [[0.35, 'K1', -4, 1], [1.55, 'Q5_in', -22, 1]]], 2: ['top', [[0.41, 'K1', -56, 1], [1.61, 'Q5_in', -74, 1]]] },
      pass: [[1, 'SIG', 0, 'lit', 'sig'], [1, 'Q5_in', -22, 'lit', 'q5']] },
    4: { view: 'V4',
      ev: [[0.75, 'in', 'e10'], [0.75, 'in', 'q6'], [0.89, 'in', 'e12'], [0.89, 'in', 'out'], [0.89, 'in', 'e18'], [0.89, 'in', 'note'],
           [1.03, 'in', 'e13'], [1.03, 'in', 'c5'], [1.03, 'in', 'e17'], [1.03, 'in', 'exp']],
      tok: { 1: ['r1', [[0.8, 'Q5_in', -22, 1], [1.0, 'Q5_in', 0, 1], [1.06, 'Q5_in', 0, 1], [1.42, 'Q6_in', 0, 1], [1.48, 'Q6_in', 0, 1],
                        [1.86, 'OUT_dock', 0, 1]]],
             2: ['r2', [[1.1, 'Q5_in', -74, 1], [1.4, 'Q5_in', -22, 1]]] },
      pass: [[1, 'Q5_r', 0, 'lit', 'e10'], [1, 'Q6_in', 0, 'lit', 'q6'], [1, 'Q6_out', 0, 'lit', 'e12'], [1, 'OUT_dock', 0, 'lit', 'out'],
             [1, 'OUT_dock', 0, 'pulse', 'note']] },
    5: { view: 'V5',
      ev: [[0.75, 'in', 'e11'], [0.75, 'in', 'q7'], [0.89, 'in', 'e14'], [0.89, 'in', 'c6'], [0.89, 'in', 'e16'], [1.03, 'in', 'e15'], [1.03, 'in', 'c7']],
      tok: { 2: ['r2', [[0.75, 'Q5_in', -22, 1], [0.95, 'Q5_in', 0, 1], [1.0, 'Q5_in', 0, 1], [1.32, 'Q7_in', 0, 1], [1.38, 'Q7_in', 0, 1],
                        [1.72, 'C6_in', 0, 1], [1.78, 'C6_in', 0, 1], [2.16, 'EXP_dock', 0, 1]]] },
      pass: [[2, 'Q5_b', 0, 'lit', 'e11'], [2, 'Q7_in', 0, 'lit', 'q7'], [2, 'Q7_r', 0, 'lit', 'e14'], [2, 'C6_in', 0, 'lit', 'c6'],
             [2, 'C6_out', 0, 'lit', 'e16'], [2, 'EXP_dock', 0, 'lit', 'exp']] },
    6: { view: 'V0',
      ev: [[0, 'unlit', '*', 0], [0.2, 'undim', 'f1'], [0.2, 'undim', 'f2'], [0.2, 'dim', 'f3'], [0.6, 'run', null, 1]],
      tok: { 1: ['r1', [[0, 'OUT_dock', 0, 1], [0.4, 'OUT_dock', 0, 0]]], 2: ['r2', [[0, 'EXP_dock', 0, 1], [0.4, 'EXP_dock', 0, 0]]],
             3: ['r3', [[0.75, 'S_out', 0, 0], [0.9, 'S_out', 0, 1], [1.15, 'Q1_in', 0, 1], [1.45, 'Q2_in', 0, 1], [1.75, 'Q3_in', 0, 1],
                        [2.05, 'Q4_in', 0, 1], [2.4, 'C4_dock', 0, 1]]] },
      pass: [[3, 'S_out', 0, 'lit', 's'], [3, 'S_out', 2, 'lit', 'e1'], [3, 'Q1_in', 0, 'lit', 'q1'], [3, 'Q1_out', 0, 'lit', 'e3'],
             [3, 'Q2_in', 0, 'lit', 'q2'], [3, 'Q2_out', 0, 'lit', 'e5'], [3, 'Q3_in', 0, 'lit', 'q3'], [3, 'Q3_out', 0, 'lit', 'e7'],
             [3, 'Q4_in', 0, 'lit', 'q4'], [3, 'Q4_b', 0, 'lit', 'e8'], [3, 'C4_dock', 0, 'lit', 'c4']] },
    7: { view: 'V0',
      ev: [[0, 'unlit', '*', 0.3], [0, 'run', null, 0], [0.1, 'chip', null, 0], [0.2, 'undim', 'f3'], [0.6, 'flash', 'c1'], [0.7, 'flash', 'c7'], [0.8, 'flash', 'c6'],
           [0.9, 'flash', 'c5'], [1.1, 'flash', 'c2'], [1.2, 'flash', 'c3'], [1.3, 'flash', 'c4']],
      tok: { 3: ['r3', [[0, 'C4_dock', 0, 1], [0.4, 'C4_dock', 0, 0]]] } }
  };
  var LAST = 7;

  function trackAt(tr, t) {
    var rn = tr[0], P = tr[1], A = RT[rn].at;
    var D = P.map(function (p) { return A[p[1]] + p[2]; });
    if (t <= P[0][0]) return { d: D[0], op: P[0][3] };
    for (var i = 1; i < P.length; i++) {
      if (t <= P[i][0]) {
        var u = (t - P[i - 1][0]) / Math.max(1e-6, P[i][0] - P[i - 1][0]);
        return { d: D[i - 1] + (D[i] - D[i - 1]) * ease(u), op: P[i - 1][3] + (P[i][3] - P[i - 1][3]) * u };
      }
    }
    return { d: D[D.length - 1], op: P[P.length - 1][3] };
  }
  function passTime(tr, station, off) {
    var target = RT[tr[0]].at[station] + off - 0.01, P = tr[1];
    for (var t = P[0][0]; t <= P[P.length - 1][0] + 1e-9; t += 0.005) if (trackAt(tr, t).d >= target) return t;
    return null;
  }
  var EV = {};
  Object.keys(CLICKS).forEach(function (k) {
    var C = CLICKS[k], list = C.ev.map(function (e) { return { t: e[0], op: e[1], g: e[2], val: e[3] }; });
    (C.pass || []).forEach(function (p) {
      var t = passTime(C.tok[p[0]], p[1], p[2]);
      if (t === null) { console.error('fig1: token ' + p[0] + ' never reaches ' + p[1] + ' on click ' + k); return; }
      list.push({ t: Math.round(t * 1000) / 1000, op: p[3], g: p[4] });
    });
    list.sort(function (a, b) { return a.t - b.t; });
    EV[k] = list;
  });

  function copyState(s) {
    var o = { v: {}, lit: {}, dim: {}, chip: s.chip, run: s.run, tok: {}, view: s.view }, x;
    for (x in s.v) o.v[x] = 1;
    for (x in s.lit) o.lit[x] = 1;
    for (x in s.dim) o.dim[x] = 1;
    for (x in s.tok) o.tok[x] = { r: s.tok[x].r, d: s.tok[x].d, op: s.tok[x].op };
    return o;
  }
  function applyEvent(s, e) {
    if (e.op === 'in') s.v[e.g] = 1;
    else if (e.op === 'lit') s.lit[e.g] = 1;
    else if (e.op === 'unlit') { if (e.g === '*') s.lit = {}; else delete s.lit[e.g]; }
    else if (e.op === 'dim') s.dim[e.g] = 1;
    else if (e.op === 'undim') delete s.dim[e.g];
    else if (e.op === 'chip') s.chip = e.val;
    else if (e.op === 'run') s.run = e.val;
  }
  var S = [{ v: { f1: 1, f2: 1, f3: 1, s: 1 }, lit: {}, dim: {}, chip: 0, run: 0, view: 'V0',
    tok: { 1: { r: 'top', d: 0, op: 0 }, 2: { r: 'top', d: 0, op: 0 }, 3: { r: 'r3', d: 0, op: 0 } } }];
  for (var k = 1; k <= LAST; k++) {
    var s = copyState(S[k - 1]), C = CLICKS[k];
    EV[k].forEach(function (e) { applyEvent(s, e); });
    for (var n in C.tok) { var end = trackAt(C.tok[n], 1e9); s.tok[n] = { r: C.tok[n][0], d: end.d, op: end.op }; }
    s.view = C.view;
    S[k] = s;
  }

  var SW = 1776, SH = 749, SX = 72, SY = 176;
  function camT(vn) {
    if (vn === 'V0') return 'translate(0px, 0px) scale(1)';
    var v = VIEWS[vn], sc = v[4], ww = SW / sc, wh = SH / sc;
    var cx = Math.max(SX + ww / 2, Math.min(SX + SW - ww / 2, (v[0] + v[2]) / 2));
    var cy = Math.max(SY + wh / 2, Math.min(SY + SH - wh / 2, (v[1] + v[3]) / 2));
    return 'translate(' + (SX - sc * (cx - ww / 2)).toFixed(1) + 'px, ' + (SY - sc * (cy - wh / 2)).toFixed(1) + 'px) scale(' + sc + ')';
  }

  function tokT(t) { var p = pos(t.r, t.d); return 'translate(' + p[0].toFixed(1) + 'px, ' + p[1].toFixed(1) + 'px)'; }
  function paint(s) {
    for (var g in G) { G[g].toggleAttribute('data-v', !!s.v[g]); G[g].toggleAttribute('data-lit', !!s.lit[g]); }
    for (var l in LV) LV[l].toggleAttribute('data-dim', !!s.dim[l]);
    chip.toggleAttribute('data-on', !!s.chip);
    if (run) run.toggleAttribute('data-on', !!s.run);
    for (var n in TOK) { TOK[n].style.transform = tokT(s.tok[n]); TOK[n].style.opacity = String(s.tok[n].op); }
  }
  var shown = -1, running = [];
  function state(k) {
    k = Math.max(0, Math.min(LAST, k));
    cam.style.transform = camT(S[k].view);
    if (k === shown) return;
    running.forEach(function (a) { a.cancel(); });
    running = [];
    shown = k;
    paint(S[k]);
  }

  function step(k) {
    if (Deck.lite() || !CLICKS[k]) return;
    var A = S[k - 1], tracks = [], byEl = new Map();
    function push(el, prop, v0, pts) {
      var m = byEl.get(el);
      if (!m) { m = {}; byEl.set(el, m); }
      if (!m[prop]) { m[prop] = { v0: v0, pts: [] }; tracks.push([el, prop, m[prop]]); }
      Array.prototype.push.apply(m[prop].pts, pts);
    }
    function lits(g) { return Array.prototype.slice.call(G[g].querySelectorAll(':scope > .f7-lit')); }
    var litNow = {};
    for (var x in A.lit) litNow[x] = 1;
    EV[k].forEach(function (e) {
      var t = e.t, el = e.g && G[e.g];
      if (e.op === 'in') {
        var fx = el.getAttribute('data-fx'), d = fx === 'fade' ? 0.45 : 0.4;
        push(el, 'opacity', 0, [[t, 0], [t + d, 1]]);
        if (fx === 'pop') push(el, 'transform', 'scale(0.82)', [[t, 'scale(0.82)'], [t + 0.45, 'scale(1)']]);
        if (fx === 'gx' || fx === 'gy') {
          var a = fx === 'gx' ? 'scaleX' : 'scaleY', svg = el.querySelector(':scope > .f7-s:not(.f7-lit)');
          push(svg, 'transform', a + '(0.05)', [[t, a + '(0.05)'], [t + 0.38, a + '(1)']]);
        }
      } else if (e.op === 'lit') {
        if (litNow[e.g]) return;
        lits(e.g).forEach(function (c) { push(c, 'opacity', 0, [[t, 0], [t + 0.3, 1]]); });
        litNow[e.g] = 1;
      } else if (e.op === 'unlit') {
        var gs = e.g === '*' ? Object.keys(litNow) : [e.g], dur = e.val === undefined ? 0.3 : e.val;
        gs.forEach(function (g) { lits(g).forEach(function (c) { push(c, 'opacity', 1, [[t, 1], [t + dur, 0]]); }); delete litNow[g]; });
      } else if (e.op === 'flash') {
        lits(e.g).forEach(function (c) { push(c, 'opacity', 0, [[t, 0], [t + 0.35, 1], [t + 0.9, 0]]); });
      } else if (e.op === 'pulse') {
        var lab = el.querySelector('.f7-t');
        push(lab, 'transform', 'scale(1)', [[t, 'scale(1)'], [t + 0.3, 'scale(1.08)'], [t + 0.6, 'scale(1)']]);
      } else if (e.op === 'dim' || e.op === 'undim') {
        var lv = LV[e.g], on = e.op === 'dim';
        push(lv, 'opacity', A.dim[e.g] ? 0.4 : 1, [[t, on ? 1 : 0.4], [t + 0.5, on ? 0.4 : 1]]);
      } else if (e.op === 'chip') {
        push(chip, 'opacity', A.chip ? 1 : 0, [[t, e.val ? 0 : 1], [t + 0.4, e.val ? 1 : 0]]);
      } else if (e.op === 'run' && run) {
        push(run, 'opacity', A.run ? 1 : 0, [[t, e.val ? 0 : 1], [t + 0.4, e.val ? 1 : 0]]);
      }
    });
    tracks.forEach(function (tr) {
      var el = tr[0], prop = tr[1], P = tr[2].pts.slice().sort(function (a, b) { return a[0] - b[0]; }), T = P[P.length - 1][0];
      if (T <= 0) return;
      var frames = [{ offset: 0 }].concat(P.map(function (p) { return { offset: Math.min(1, p[0] / T) }; }));
      frames[0][prop] = tr[2].v0;
      P.forEach(function (p, i) { frames[i + 1][prop] = p[1]; });
      frames.forEach(function (fr, i) { if (i < frames.length - 1) fr.easing = 'ease-in-out'; });
      running.push(el.animate(frames, { duration: T * 1000, fill: 'none' }));
    });
    var C = CLICKS[k];
    Object.keys(C.tok).forEach(function (n) {
      var tr = C.tok[n], P = tr[1], T = P[P.length - 1][0], prev = A.tok[n], frames = [];
      frames.push({ offset: 0, transform: tokT(prev), opacity: prev.op });
      if (P[0][0] > 0) { frames.push({ offset: P[0][0] / T, transform: tokT(prev), opacity: prev.op }); }
      var times = [];
      for (var i = 0; i < P.length; i++) {
        times.push(P[i][0]);
        if (i + 1 < P.length) for (var t = P[i][0] + 0.025; t < P[i + 1][0] - 0.005; t += 0.025) times.push(t);
      }
      times.forEach(function (t) {
        var q = trackAt(tr, t);
        frames.push({ offset: Math.min(1, t / T), transform: tokT({ r: tr[0], d: q.d }), opacity: q.op });
      });
      running.push(TOK[n].animate(frames, { duration: T * 1000, fill: 'none' }));
    });
  }

  Deck.register(sec, { state: state, step: step });
})();
