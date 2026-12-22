/**
 * Hero — profundidade: as camadas seguem o ponteiro e a rolagem em velocidades diferentes.
 *   data-depth="12"   → quantos px a camada se move com o ponteiro
 *   data-speed="-.08" → fração da rolagem que a camada acompanha
 * Usa `translate` (separado de `transform`), então não briga com a animação de entrada.
 */
(function (MF) {
  'use strict';

  function Hero(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.layers = MF.util.qsa('[data-depth], [data-speed]', el).map(function (node) {
      return { node: node, depth: +node.dataset.depth || 0, speed: +node.dataset.speed || 0 };
    });
    this.x = this.y = this.tx = this.ty = 0;
    this.last = '';
  }

  Hero.prototype.init = function () {
    if (MF.core.env.reducedMotion) return;
    var self = this;
    if (!MF.core.env.coarsePointer) {
      window.addEventListener('pointermove', function (e) {
        self.tx = e.clientX / window.innerWidth * 2 - 1;
        self.ty = e.clientY / window.innerHeight * 2 - 1;
      }, { passive: true });
    }
    this.count();
    this.ctx.ticker.add(this.update.bind(this));
  };

  /** O valor do cartão conta enquanto as barras crescem. */
  Hero.prototype.count = function () {
    var out = this.el.querySelector('[data-count]');
    var root = MF.core.env.root;
    if (!out) return;
    var end = +out.dataset.count;
    var start = function () {
      setTimeout(function () {
        MF.util.countUp(end, 1500, function (v) {
          out.textContent = MF.util.money(Math.round(v), 2);
        });
      }, 650);
    };
    out.style.minWidth = out.offsetWidth + 'px';
    if (!root.classList.contains('is-hero-pending')) { start(); return; }
    var mo = new MutationObserver(function () {
      if (root.classList.contains('is-hero-pending')) return;
      mo.disconnect();
      start();
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  };

  Hero.prototype.update = function (frame) {
    var y = window.scrollY;
    if (y > this.el.offsetHeight) return; // fora da tela: não gasta quadro
    var k = 1 - Math.exp(-0.005 * frame.delta);
    this.x = MF.util.lerp(this.x, this.tx, k);
    this.y = MF.util.lerp(this.y, this.ty, k);
    var state = this.x.toFixed(3) + this.y.toFixed(3) + y.toFixed(1);
    if (state === this.last) return;
    this.last = state;
    this.layers.forEach(function (l) {
      l.node.style.translate = (-this.x * l.depth).toFixed(2) + 'px ' + (-this.y * l.depth + y * l.speed).toFixed(2) + 'px';
    }, this);
  };

  MF.define('hero', Hero);
})(window.MF);
