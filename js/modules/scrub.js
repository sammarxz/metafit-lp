/**
 * Scrub — liga uma animação à posição da rolagem.
 * [data-scrub="início,fim"] recebe --p (0 → 1): 0 quando o topo do elemento cruza `início`
 * e 1 quando a base cruza `fim` (frações da altura da tela; 1 = base da tela).
 * [data-scrub-words] acende as palavras (e as miniaturas) uma a uma, no mesmo ritmo.
 */
(function (MF) {
  'use strict';

  var SPREAD = 5; // quantas palavras acendem ao mesmo tempo

  function Scrub(root, ctx) { this.root = root; this.ctx = ctx; }

  Scrub.prototype.init = function () {
    if (MF.core.env.reducedMotion) return;
    this.items = MF.util.qsa('[data-scrub]', this.root).map(function (el) {
      var range = el.dataset.scrub.split(',').map(Number);
      var item = { el: el, start: range[0], end: range[1], last: -1 };
      if (el.hasAttribute('data-scrub-words')) {
        MF.core.split.words(el);
        item.words = MF.util.qsa('.word, .thumb', el);
      }
      return item;
    });
    this.ctx.ticker.add(this.update.bind(this));
  };

  Scrub.prototype.update = function () {
    if (window.scrollY === this.y && window.innerHeight === this.vh) return;
    this.y = window.scrollY;
    this.vh = window.innerHeight;
    // Lê tudo antes de escrever, para não forçar recálculo de layout
    this.items.map(function (item) {
      return MF.core.viewport.progress(item.el, item.start, item.end);
    }).forEach(function (p, i) {
      var item = this.items[i];
      if (Math.abs(p - item.last) < 0.0005) return;
      item.last = p;
      if (!item.words) { item.el.style.setProperty('--p', p.toFixed(4)); return; }
      var head = p * (item.words.length + SPREAD);
      item.words.forEach(function (word, n) {
        word.style.setProperty('--o', MF.util.clamp((head - n) / SPREAD, 0, 1).toFixed(3));
      });
    }, this);
  };

  MF.define('scrub', Scrub);
})(window.MF);
