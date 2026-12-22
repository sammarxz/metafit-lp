/**
 * Carousel — trilho com rolagem nativa; aceita arrastar com o mouse e setas do teclado.
 */
(function (MF) {
  'use strict';

  var WIDE = 1000;        // a partir daqui, o destaque fica à esquerda do centro
  var LEAD = 194 / 1440;  // distância da borda até o destaque, na proporção do layout

  function Carousel(el) {
    this.track = el.querySelector('[data-carousel="track"]');
  }

  Carousel.prototype.init = function () {
    if (!this.track) return;
    var self = this;
    var t = this.track;
    t.addEventListener('keydown', function (e) {
      var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (dir) { e.preventDefault(); self.go(dir); }
    });

    // Arrastar com o mouse (no toque, a rolagem já é nativa)
    var start = null;
    t.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button === 0) start = { x: e.clientX, left: t.scrollLeft };
    });
    window.addEventListener('pointermove', function (e) {
      if (!start) return;
      if (Math.abs(e.clientX - start.x) > 6) t.classList.add('is-dragging');
      if (t.classList.contains('is-dragging')) t.scrollLeft = start.left - (e.clientX - start.x);
    });
    ['pointerup', 'pointercancel'].forEach(function (type) {
      window.addEventListener(type, function () {
        start = null;
        // Espera o clique do fim do arraste passar antes de liberar os vídeos
        setTimeout(function () { t.classList.remove('is-dragging'); }, 0);
      });
    });

    this.center();
  };

  /** Começa com o segundo depoimento em destaque, como no layout. */
  Carousel.prototype.center = function () {
    var t = this.track;
    var second = t.children[1];
    var isWide = window.innerWidth >= WIDE;
    var lead = isWide ? window.innerWidth * LEAD : (window.innerWidth - second.offsetWidth) / 2;
    t.style.scrollSnapType = 'none';
    t.scrollLeft = second.offsetLeft - t.offsetLeft - Math.max(24, lead);
    if (!isWide) t.style.scrollSnapType = '';
  };

  Carousel.prototype.go = function (dir) {
    var gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    this.track.scrollBy({
      left: dir * (this.track.firstElementChild.offsetWidth + gap),
      behavior: MF.core.env.reducedMotion ? 'auto' : 'smooth'
    });
  };

  MF.define('carousel', Carousel);
})(window.MF);
