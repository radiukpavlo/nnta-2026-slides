(function () {
  'use strict';
  var ACCEPT = '#237a4b', ABSTAIN = '#5a5a5a';

  function inlineData(host) {
    var svg = host.querySelector('svg');
    if (!svg) return null;
    var vb = svg.getAttribute('viewBox').split(/[\s,]+/).map(Number), cams = {};
    Array.prototype.forEach.call(svg.querySelectorAll('.dg-cam'), function (r) {
      cams[r.getAttribute('data-step')] = [+r.getAttribute('x'), +r.getAttribute('y'), +r.getAttribute('width'), +r.getAttribute('height')];
      r.setAttribute('visibility', 'hidden');
    });
    return { svg: null, meta: { view: [vb[2], vb[3]], cams: cams, events: {}, pullback: null } };
  }

  function setup(sec) {
    var stage = sec.querySelector('.dg-stage'), host = sec.querySelector('.dg-camera');
    var D = sec.hasAttribute('data-diagram') ? window[sec.getAttribute('data-diagram')] : inlineData(host);
    if (!D) { console.error('diagram data missing:', sec.getAttribute('data-diagram') || '(inline svg)'); return; }
    var M = D.meta;
    if (D.svg) host.innerHTML = D.svg;
    var svg = host.querySelector('svg');
    var W = Number(stage.getAttribute('data-w')), H = Number(stage.getAttribute('data-h'));
    var K = W / M.view[0];
    svg.style.width = W + 'px';
    svg.style.height = M.view[1] * K + 'px';
    var traveler = svg.querySelector('.dg-traveler'), marker = svg.querySelector('.dg-marker'), mark = svg.querySelector('.dg-mark');
    var tokens = Array.prototype.slice.call(svg.querySelectorAll('.dg-token'));
    var blocks = Array.prototype.slice.call(sec.querySelectorAll('.stepcol .stb'));
    var last = M.pullback || 1e9;
    var camKeys = Object.keys(M.cams || {}).map(Number).sort(function (a, b) { return a - b; });

    function camAt(k) {
      var key = null;
      camKeys.forEach(function (c) { if (c <= k) key = c; });
      var r = key === null ? null : M.cams[String(key)];
      if (!r) return 'translate(0px,' + Math.max(0, (H - M.view[1] * K) / 2) + 'px) scale(1)';
      return Deck.camera(W, H, K, [r[0], r[1], r[0] + r[2], r[1] + r[3]], 4.5);
    }
    function placeAt(spot) {
      var T = M.traveler, s = Math.min(spot[2] / T[2], spot[3] / T[3]);
      return 'translate(' + (spot[0] + (spot[2] - T[2] * s) / 2) + 'px,' + (spot[1] + (spot[3] - T[3] * s) / 2) + 'px) scale(' + s + ')';
    }
    function markerAt(x) { return 'translate(' + x + 'px,' + M.marker.y + 'px)'; }

    function state(k) {
      host.style.transform = camAt(k);
      sec.classList.toggle('pulled', k >= last);
      if (marker) {
        var on = k >= M.marker.on;
        marker.style.opacity = on ? 1 : 0;
        marker.style.transform = markerAt(M.marker.to);
        if (mark) mark.style.opacity = on ? 1 : 0;
      }
      if (traveler) traveler.style.opacity = 0;
      tokens.forEach(function (t) { t.style.opacity = 0; });
      blocks.forEach(function (b, i) {
        var on = Number(b.getAttribute('data-on'));
        var next = i + 1 < blocks.length ? Number(blocks[i + 1].getAttribute('data-on')) : last;
        b.classList.toggle('future', k < on);
        b.classList.toggle('cur', k >= on && k < next);
        b.classList.toggle('past', k >= next);
      });
    }

    function travel(from, to) {
      traveler.animate([
        { transform: placeAt(M.spots[from]), opacity: 0 },
        { transform: placeAt(M.spots[from]), opacity: 1, offset: 0.15 },
        { transform: placeAt(M.spots[to]), opacity: 1, offset: 0.8 },
        { transform: placeAt(M.spots[to]), opacity: 0 }
      ], { duration: 1100, easing: 'ease-in-out', fill: 'none' });
    }
    function slideMarker() {
      marker.animate([{ transform: markerAt(M.marker.from), opacity: 0 },
                      { transform: markerAt(M.marker.from), opacity: 1, offset: 0.2 },
                      { transform: markerAt(M.marker.to), opacity: 1 }], { duration: 800, easing: 'ease-in-out' });
      if (mark) mark.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 1000 });
    }
    function route(delay) {
      var T = M.tokens;
      tokens.forEach(function (t, i) {
        var abstain = (i + 1) % T.abstain_every === 0;
        var to = abstain ? T.abstain : T.accept;
        t.style.fill = abstain ? ABSTAIN : ACCEPT;
        t.animate([
          { transform: 'translate(' + T.from[0] + 'px,' + T.from[1] + 'px)', opacity: 0 },
          { transform: 'translate(' + T.from[0] + 'px,' + T.from[1] + 'px)', opacity: 1, offset: 0.15 },
          { transform: 'translate(' + to[0] + 'px,' + to[1] + 'px)', opacity: 1, offset: 0.85 },
          { transform: 'translate(' + to[0] + 'px,' + to[1] + 'px)', opacity: 0 }
        ], { duration: 700, delay: (delay || 0) + i * 60, easing: 'ease-in-out' });
      });
    }
    function step(k) {
      if (Deck.lite()) return;
      (M.events[String(k)] || []).forEach(function (ev) {
        if (ev[0] === 'travel' && traveler) travel(ev[1], ev[2]);
        if (ev[0] === 'marker' && marker) slideMarker();
        if (ev[0] === 'route' && tokens.length) route(ev[1]);
      });
    }
    Deck.register(sec, { state: state, step: step });
  }

  Array.prototype.forEach.call(document.querySelectorAll('section[data-diagram], section[data-inline-diagram]'), setup);
})();
