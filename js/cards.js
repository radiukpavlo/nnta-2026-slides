(function () {
  'use strict';
  if (!window.Deck) return;

  function slidePoint(sec, el, at) {
    var sr = sec.getBoundingClientRect(), k = sr.width / 1920, r = el.getBoundingClientRect();
    if (!sr.width || !r.width) return null;
    var x = (r.left - sr.left) / k, y = (r.top - sr.top) / k, w = r.width / k, h = r.height / k;
    if (at === 'left') return { x: x - 12, y: y + h / 2 };
    if (at === 'top') return { x: x + w / 2, y: y - 8 };
    if (at === 'bottom') return { x: x + w / 2, y: y + h + 10 };
    return { x: x + w / 2, y: y + h / 2 };
  }

  function arrow(g, a, b, bendX, laneY) {
    var pts = [a];
    if (laneY !== null) pts.push({ x: a.x, y: laneY });
    if (bendX !== null) pts.push({ x: bendX, y: laneY !== null ? laneY : a.y });
    pts.push(b);
    var p = pts[pts.length - 2], dx = b.x - p.x, dy = b.y - p.y, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
    var tip = b, base = { x: b.x - ux * 15, y: b.y - uy * 15 };
    pts[pts.length - 1] = base;
    var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' ');
    var nx = -uy * 7.5, ny = ux * 7.5;
    g.querySelector('.cd-line').setAttribute('d', d);
    g.querySelector('.cd-head').setAttribute('d', 'M' + tip.x.toFixed(1) + ',' + tip.y.toFixed(1) + ' L' + (base.x + nx).toFixed(1) + ',' + (base.y + ny).toFixed(1) +
      ' L' + (base.x - nx).toFixed(1) + ',' + (base.y - ny).toFixed(1) + ' Z');
  }

  function s10() {
    var sec = document.getElementById('s10');
    if (!sec) return;
    function place() {
      var card = sec.querySelector('.cd10-card');
      var cr = card.getBoundingClientRect(), sr = sec.getBoundingClientRect();
      if (!sr.width || !cr.width) return false;
      var gutter = (cr.left - sr.left) / (sr.width / 1920) - 30;
      Array.prototype.forEach.call(sec.querySelectorAll('.cd-arr'), function (g) {
        var from = sec.querySelector(g.getAttribute('data-from')), to = sec.querySelector(g.getAttribute('data-to'));
        if (!from || !to) return;
        var a = slidePoint(sec, from, g.getAttribute('data-from-at')), b = slidePoint(sec, to, 'centre');
        if (!a || !b) return;
        var lane = g.getAttribute('data-lane') ? a.y - 8 : null;
        arrow(g, a, b, lane !== null ? gutter : null, lane);
      });
      return true;
    }
    var placed = false;
    Deck.register(sec, { state: function () {
      if (!placed) placed = place();
    } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placed = place() || placed; });
    window.addEventListener('resize', function () { placed = false; });
  }

  s10();
})();
