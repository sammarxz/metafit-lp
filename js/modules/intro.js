/**
 * Intro — abertura da página.
 * 1. o raio do logo é desenhado  2. "MetaFit" sobe letra por letra
 * 3. a tela laranja encolhe até virar o quadradinho do logo no cabeçalho, e o hero entra em cena
 *
 * Clique, toque, roda do mouse ou Esc pulam para o passo 3.
 * Não roda para quem prefere menos movimento nem em links diretos para uma seção (#planos).
 */
(function (MF) {
  'use strict';

  var wait = MF.util.wait;
  // Quadrado laranja dentro do logo.svg (unidades do viewBox 97.29 × 28.8)
  var TILE = { x: 0.1376, y: 2.7878, w: 18.0861, h: 23.1727, r: 2.15, vw: 97.2896, vh: 28.8 };

  function Intro(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.root = MF.core.env.root;
    this.leaving = false;
    this.leave = this.leave.bind(this);
    this.onKey = this.onKey.bind(this);
  }

  Intro.prototype.init = function () {
    if (!this.root.classList.contains('is-intro')) { this.finish(); return; }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    this.ctx.scroll.lock();
    ['click', 'wheel', 'touchend'].forEach(function (type) {
      this.el.addEventListener(type, this.leave, { passive: true });
    }, this);
    window.addEventListener('keydown', this.onKey);
    this.play();
  };

  Intro.prototype.onKey = function (e) { if (e.key === 'Escape' || e.key === 'Enter') this.leave(); };

  /** Fontes e foto do hero prontas antes de abrir (com teto de espera). */
  Intro.prototype.ready = function () {
    var fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    var img = document.querySelector('.hero__photo');
    var photo = img && img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    return Promise.race([Promise.all([fonts, photo]), wait(2500)]);
  };

  Intro.prototype.play = async function () {
    var ready = this.ready();
    await wait(60);
    this.el.classList.add('is-drawing');
    await wait(860);
    this.el.classList.add('is-named');
    await Promise.all([wait(1250), ready]);
    this.leave();
  };

  Intro.prototype.leave = function () {
    if (this.leaving) return;
    this.leaving = true;
    var self = this;
    // Libera a rolagem já: a barra reaparece por baixo do laranja e o alvo é medido no lugar certo
    this.ctx.scroll.unlock();
    this.el.classList.add('is-leaving');

    var logo = document.querySelector('.header__logo img').getBoundingClientRect();
    var box = this.el.getBoundingClientRect();
    var k = logo.width / TILE.vw;
    var x = logo.left + TILE.x * k;
    var y = logo.top + (logo.height - TILE.vh * k) / 2 + TILE.y * k;
    var end = 'inset(' + [y, box.width - x - TILE.w * k, box.height - y - TILE.h * k, x]
      .map(function (v) { return v.toFixed(2) + 'px'; }).join(' ') + ' round ' + (TILE.r * k).toFixed(2) + 'px)';

    var finish = function () { self.finish(); };
    if (!this.el.animate) { finish(); return; }
    setTimeout(function () { self.root.classList.remove('is-hero-pending'); }, 560);
    this.el.animate(
      [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: end }],
      { duration: 1150, delay: 140, easing: 'cubic-bezier(.77, 0, .18, 1)', fill: 'both' }
    ).finished.then(function () {
      // O raio branco do logo surge dentro do quadradinho
      return self.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished;
    }).then(finish, finish);
  };

  Intro.prototype.finish = function () {
    this.root.classList.remove('is-intro', 'is-hero-pending');
    window.removeEventListener('keydown', this.onKey);
    this.el.remove();
  };

  MF.define('intro', Intro);
})(window.MF);
