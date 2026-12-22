/**
 * SmoothScroll — rolagem com inércia, sem mover o DOM (anima window.scrollTo).
 *
 * - Roda do mouse/trackpad: aproxima do destino em ritmo igual em telas de 60 ou 120 Hz.
 * - Âncoras: percurso com aceleração e freada, de duração proporcional à distância.
 * - Teclado, barra de rolagem, toque e leitores de tela continuam nativos.
 * Desligado em telas de toque e para quem prefere menos movimento.
 */
(function (MF) {
  'use strict';

  var util = MF.util;
  var SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];

  function SmoothScroll(ticker, options) {
    this.rate = options.rate; // quanto da distância é vencida por ms
    this.anchorOffset = options.anchorOffset; // respiro acima da seção; [data-scroll-offset] muda por elemento
    this.enabled = !MF.core.env.reducedMotion && !MF.core.env.coarsePointer;
    this.locks = 0;
    this.stop();

    window.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
    window.addEventListener('touchmove', this.onTouch.bind(this), { passive: false });
    window.addEventListener('scroll', this.onNativeScroll.bind(this), { passive: true });
    window.addEventListener('keydown', this.onKey.bind(this));
    window.addEventListener('pointerdown', this.stop.bind(this));
    document.addEventListener('click', this.onAnchorClick.bind(this));
    ticker.add(this.update.bind(this));
  }

  SmoothScroll.prototype.max = function () {
    return document.documentElement.scrollHeight - window.innerHeight;
  };

  /** Devolve o controle ao navegador na posição atual. */
  SmoothScroll.prototype.stop = function () {
    this.current = this.target = window.scrollY;
    this.moving = false;
    this.tween = null;
  };

  function ownsScroll(target) { return target.closest && target.closest('[data-native-scroll]'); }

  SmoothScroll.prototype.onWheel = function (event) {
    if (ownsScroll(event.target)) return;
    if (this.locks) { event.preventDefault(); return; }
    if (!this.enabled || event.ctrlKey) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // gesto horizontal: carrossel

    event.preventDefault();
    if (this.tween) this.stop();
    var unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    this.target = util.clamp(this.target + event.deltaY * unit, 0, this.max());
    this.moving = true;
  };

  SmoothScroll.prototype.onTouch = function (event) {
    if (this.locks && event.cancelable && !ownsScroll(event.target)) event.preventDefault();
  };

  SmoothScroll.prototype.onKey = function (event) {
    if (SCROLL_KEYS.indexOf(event.key) < 0) return;
    if (this.locks) { if (!ownsScroll(event.target)) event.preventDefault(); return; }
    this.stop();
  };

  SmoothScroll.prototype.onNativeScroll = function () {
    if (!this.moving) this.current = this.target = window.scrollY;
  };

  SmoothScroll.prototype.update = function (frame) {
    if (!this.moving || this.locks) return;
    if (this.tween) {
      var w = this.tween;
      w.time = Math.min(w.duration, w.time + frame.delta);
      var t = w.time / w.duration;
      var e = t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
      this.current = util.lerp(w.from, this.target, e);
      if (t === 1) this.tween = null;
    } else {
      this.current = util.lerp(this.current, this.target, 1 - Math.exp(-this.rate * frame.delta));
    }
    if (!this.tween && Math.abs(this.target - this.current) < 0.4) {
      this.current = this.target;
      this.moving = false;
    }
    window.scrollTo(0, this.current);
  };

  SmoothScroll.prototype.scrollTo = function (el, offset) {
    var y = util.clamp(el.getBoundingClientRect().top + window.scrollY - offset, 0, this.max());

    if (!this.enabled) {
      window.scrollTo({ top: y, behavior: MF.core.env.reducedMotion ? 'auto' : 'smooth' });
      return;
    }
    this.stop();
    this.target = y;
    this.tween = { from: this.current, time: 0, duration: util.clamp(700 + Math.abs(y - this.current) * 0.12, 700, 1700) };
    this.moving = true;
  };

  SmoothScroll.prototype.onAnchorClick = function (event) {
    var link = event.target.closest && event.target.closest('a[href^="#"]');
    if (!link || this.locks) return;
    var id = link.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    event.preventDefault();
    this.scrollTo(el, +el.dataset.scrollOffset || this.anchorOffset);
    // Leva o foco junto, para teclado e leitores de tela
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  SmoothScroll.prototype.lock = function () {
    this.locks++;
    this.stop();
    MF.core.env.root.classList.add('is-locked');
  };

  SmoothScroll.prototype.unlock = function () {
    this.locks = Math.max(0, this.locks - 1);
    if (this.locks) return;
    MF.core.env.root.classList.remove('is-locked');
    this.stop();
  };

  MF.core.SmoothScroll = SmoothScroll;
})(window.MF);
