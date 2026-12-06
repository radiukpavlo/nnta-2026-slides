(function () {
  'use strict';
  var sec = document.querySelector('section.fig2');
  if (!sec || !window.Deck) return;
  var svg = sec.querySelector('.dg-stage svg');
  var D = JSON.parse(svg.getAttribute('data-f2'));
  var disc = svg.querySelector('.f2-disc'), ents = svg.querySelectorAll('.f2-ent');
  var logbar = svg.querySelector('.f2-logbar'), chip = sec.querySelector('.f2-chip');
  var wraps = svg.querySelectorAll('.f2-st'), hosts = svg.querySelectorAll('text.f2-hat-host');
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var at = function (p) { return 'translate(' + p[0] + 'px,' + p[1] + 'px)'; };
  var box = function (p) { return 'translate(' + (p[0] - 18) + 'px,' + (p[1] - 11) + 'px)'; };
  var slot = function (i) { return [D.slots[i - 1], D.logy]; };

  function hats() {
    each(hosts, function (t) {
      var hb = t.querySelector('.hb'), idx = 0, n, r;
      for (n = t.firstChild; n && n !== hb; n = n.nextSibling) idx += n.textContent.length;
      try { r = t.getExtentOfChar(idx); } catch (e) { return; }
      if (!r || !r.width) return;
      var fs = parseFloat(getComputedStyle(t).fontSize) || 30, y = Number(t.getAttribute('y'));
      var c = r.x + r.width * 0.5 + fs * 0.11, lo = y - fs * 0.84, hi = y - fs * 1.05, hw = fs * 0.19;
      if (!t.f2hat) {
        t.f2hat = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        t.f2hat.setAttribute('class', 'f2-hat');
        t.parentNode.appendChild(t.f2hat);
      }
      t.f2hat.setAttribute('d', 'M' + (c - hw).toFixed(1) + ' ' + lo.toFixed(1) + ' L' + c.toFixed(1) + ' ' + hi.toFixed(1) + ' L' + (c + hw).toFixed(1) + ' ' + lo.toFixed(1));
    });
  }

  function state(k) {
    var on = k >= 1 && k <= 7, v = D.views[k] || 0;
    disc.style.opacity = on ? 1 : 0;
    disc.style.transform = at(D.ports[Math.min(Math.max(k, 1), 7)]);
    each(ents, function (e, j) {
      e.style.opacity = on && j < k ? 1 : 0;
      e.style.transform = box(slot(j + 1));
    });
    each(wraps, function (w) { w.classList.toggle('dim', v > 0 && Number(w.getAttribute('data-v')) < v); });
    logbar.classList.toggle('on', k > 0);
    if (chip) chip.classList.toggle('on', on);
    hats();
  }

  function step(k) {
    if (Deck.lite()) return;
    var t0 = (D.t0[k] || 0) * 1000;
    if (k >= 1 && k <= 7) {
      var P = D.paths[String(k)], cum = [0], len = 0, i;
      for (i = 1; i < P.length; i++) { len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); cum.push(len); }
      disc.animate(P.map(function (p, j) { return { transform: at(p), opacity: k === 1 && j === 0 ? 0 : 1, offset: cum[j] / len }; }),
        { duration: k === 1 ? 500 : Math.min(950, 420 + len * 0.6), delay: t0 + (k === 1 ? 450 : 150), easing: 'ease-in-out', fill: 'backwards' });
      var x = D.logx[k], y = D.edge[k], dir = y < D.logy ? 1 : -1;
      ents[k - 1].animate([
        { transform: box([x, y + dir * 4]), opacity: 0, offset: 0 },
        { transform: box([x, y + dir * 14]), opacity: 1, offset: 0.15 },
        { transform: box([x, D.logy]), opacity: 1, offset: 0.42 },
        { transform: box(slot(k)), opacity: 1, offset: 1 }
      ], { duration: 650, delay: t0 + 1000, easing: 'ease-in-out', fill: 'backwards' });
    }
    if (k === 8) {
      disc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease' });
      each(ents, function (e) { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease' }); });
    }
  }

  Deck.register(sec, { state: state, step: step });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(hats);
})();
