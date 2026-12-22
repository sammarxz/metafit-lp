/**
 * Header — some ao rolar para baixo, volta ao subir; no celular, abre o menu.
 */
(function (MF) {
  'use strict';

  function Header(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.toggle = el.querySelector('.header__toggle');
    this.nav = el.querySelector('.header__nav');
    this.lastY = -1;
  }

  Header.prototype.init = function () {
    var self = this;
    this.ctx.ticker.add(this.update.bind(this));
    this.toggle.addEventListener('click', function () { self.setMenu(!self.isOpen()); });
    this.nav.addEventListener('click', function (e) { if (e.target.closest('a')) self.setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && self.isOpen()) { self.setMenu(false); self.toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (self.isOpen() && !self.el.contains(e.target)) self.setMenu(false);
    });
  };

  Header.prototype.isOpen = function () { return this.toggle.getAttribute('aria-expanded') === 'true'; };

  Header.prototype.setMenu = function (open) {
    this.toggle.setAttribute('aria-expanded', String(open));
    this.nav.classList.toggle('is-open', open);
  };

  Header.prototype.update = function () {
    var y = window.scrollY;
    if (y === this.lastY) return;
    var focused = this.el.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    this.el.classList.toggle('is-solid', y > 80);
    this.el.classList.toggle('is-hidden', y > this.lastY && y > 600 && !this.isOpen() && !focused);
    this.lastY = y;
  };

  MF.define('header', Header);
})(window.MF);
