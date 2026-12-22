/**
 * WhatsAppChat — a conversa acontece quando o celular entra na tela.
 * As mensagens já estão no HTML (funciona sem JS); aqui só entra o ritmo.
 * Cada [data-step] aparece na sua vez: gatilho, linha pontilhada e mensagem juntos.
 */
(function (MF) {
  'use strict';

  var wait = MF.util.wait;
  var STEPS = [
    { n: 1, delay: 700, typing: 900 },
    { n: 2, delay: 900, typing: 900 },
    { n: 3, delay: 1100, typing: 0 },   // resposta da Carol: enviada, sem "digitando…"
    { n: 4, delay: 1000, typing: 900 }
  ];

  function WhatsAppChat(el) {
    this.el = el;
    this.status = el.querySelector('[data-chat="status"]');
  }

  WhatsAppChat.prototype.init = function () {
    if (MF.core.env.reducedMotion || !('IntersectionObserver' in window)) return;
    this.el.classList.add('is-playing');
    MF.core.viewport.once(this.el.querySelector('.wa__crop'), this.play.bind(this), 0.4);
  };

  WhatsAppChat.prototype.play = async function () {
    for (var i = 0; i < STEPS.length; i++) {
      var step = STEPS[i];
      await wait(step.delay);
      if (step.typing) {
        this.status.textContent = 'digitando…';
        await wait(step.typing);
        this.status.textContent = 'online';
      }
      MF.util.qsa('[data-step="' + step.n + '"]', this.el).forEach(function (el) { el.classList.add('is-in'); });
    }
  };

  MF.define('whatsapp-chat', WhatsAppChat);
})(window.MF);
