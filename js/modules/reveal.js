/**
 * Reveal — entrada de [data-reveal] ao chegar na tela, uma vez só.
 * Itens que chegam juntos entram em sequência. Os títulos [data-split] sobem palavra por palavra.
 * Os tipos de entrada (cartão, cabeçalho, trilho) ficam em css/state/motion.css.
 */
(function (MF) {
  'use strict';

  function Reveal(root) { this.root = root; }

  Reveal.prototype.init = function () {
    if (MF.core.env.reducedMotion || !('IntersectionObserver' in window)) return;
    MF.util.qsa('[data-split]', this.root).forEach(function (el) { MF.core.split.words(el, { inner: true }); });

    var io = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (entry, i) {
        entry.target.style.setProperty('--reveal-delay', i * 0.09 + 's');
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    MF.util.qsa('[data-reveal]', this.root).forEach(function (el) { io.observe(el); });
  };

  MF.define('reveal', Reveal);
})(window.MF);
