/**
 * VideoModal — toca o depoimento num <dialog> nativo (foco preso e Esc já resolvidos pelo navegador).
 * data-src vazio: mostra a capa e avisa que o vídeo ainda não foi enviado.
 */
(function (MF) {
  'use strict';

  function VideoModal(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.dialog = document.querySelector('[data-modal="video"]');
  }

  VideoModal.prototype.init = function () {
    if (!this.dialog || typeof this.dialog.showModal !== 'function') return;
    var self = this;
    var part = function (name) { return self.dialog.querySelector('[data-modal="' + name + '"]'); };

    this.el.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-video]');
      if (!trigger) return;
      var src = trigger.dataset.src;
      var media = document.createElement(src ? 'video' : 'img');
      media.src = src || trigger.dataset.poster;
      if (src) { media.poster = trigger.dataset.poster; media.controls = media.autoplay = media.playsInline = true; }
      else media.alt = '';
      part('player').replaceChildren(media);
      part('empty').hidden = !!src;
      part('who').textContent = trigger.dataset.video;
      self.opener = trigger;
      self.dialog.showModal();
      self.ctx.scroll.lock();
    });

    this.dialog.addEventListener('click', function (e) {
      if (e.target === self.dialog || e.target.closest('[data-modal="close"]')) self.dialog.close();
    });
    this.dialog.addEventListener('close', function () {
      part('player').replaceChildren(); // para o vídeo
      self.ctx.scroll.unlock();
      if (self.opener) self.opener.focus({ preventScroll: true });
    });
  };

  MF.define('video-modal', VideoModal);
})(window.MF);
