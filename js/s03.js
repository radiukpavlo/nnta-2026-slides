(function () {
  'use strict';
  if (!window.Deck) return;
  var sec = document.getElementById('s03');
  if (!sec) return;
  var content = sec.querySelector('.content');

  function place() {
    var cb = content.getBoundingClientRect();
    if (!cb.width || !content.offsetWidth) return;
    var k = cb.width / content.offsetWidth;
    ['T', 'D', 'R'].forEach(function (c) {
      var sym = sec.querySelector('.s3-sym.s3-' + c), card = sec.querySelector('.s3-c' + c), g = sec.querySelector('.s3-cn-' + c);
      if (!sym || !card || !g) return;
      var r = sym.getBoundingClientRect();
      var lx = (r.left + r.width / 2 - cb.left) / k, ly = (r.bottom - cb.top) / k + 10;
      var left = card.offsetLeft, right = left + card.offsetWidth, ty = card.offsetTop - 6;
      var tx = Math.min(Math.max(lx, left + 80), right - 80);
      var my = (ly + ty - 14) / 2;
      g.querySelector('.s3-cl').setAttribute('d', 'M' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ' C' + lx.toFixed(1) + ' ' + my.toFixed(1) + ' ' +
        tx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + (ty - 14).toFixed(1));
      g.querySelector('.s3-ch').setAttribute('d', 'M' + tx.toFixed(1) + ' ' + ty.toFixed(1) + 'l-8 -16h16z');
      g.style.transformOrigin = lx.toFixed(1) + 'px ' + ly.toFixed(1) + 'px';
    });
  }
  Deck.register(sec, { state: place });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
