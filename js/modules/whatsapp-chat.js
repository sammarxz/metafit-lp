/**
 * WhatsAppChat — a conversa avança conforme a rolagem.
 * A seção fica presa na tela e, em cada ponto do percurso, entram juntos a mensagem, o gatilho
 * com a linha pontilhada ([data-step]) e o envio no painel ([data-queue]). Rolando para cima, volta.
 * Tudo já está no HTML: no celular, sem JS, com menos movimento ou em tela baixa, aparece pronto.
 */
(function (MF) {
  'use strict';

  // Pontos do percurso (0 = prendeu, 1 = soltou). A 1ª mensagem chega junto com a trava.
  var STEPS = [
    { n: 1, from: -0.12, at: 0.02, typing: true },
    { n: 2, from: 0.18, at: 0.3, typing: true },
    { n: 3, from: 0.42, at: 0.52 },      // resposta da Carol: enviada, sem "digitando…"
    { n: 4, from: 0.66, at: 0.8, typing: true }
  ];
  var QUEUE = { queued: 'Na fila', sending: 'Enviando…', sent: 'Enviada' };
  var MARGIN = 20;      // respiro mínimo acima e abaixo do que fica preso
  var MIN_SCALE = 0.7;  // abaixo disso o texto do celular fica pequeno demais

  function WhatsAppChat(el, ctx) {
    this.el = el;
    this.ticker = ctx.ticker;
    this.status = el.querySelector('[data-chat="status"]');
    this.track = el.querySelector('.wa__track');
    this.pinned = el.querySelector('.wa__pin');
    this.stage = el.querySelector('.wa__stage');
    this.narrow = window.matchMedia('(max-width: 699px)');
  }

  WhatsAppChat.prototype.init = function () {
    if (MF.core.env.reducedMotion) return;
    this.steps = STEPS.map(function (step) {
      var row = this.el.querySelector('[data-queue="' + step.n + '"]');
      return {
        from: step.from, at: step.at, typing: step.typing,
        els: MF.util.qsa('[data-step="' + step.n + '"]', this.el),
        row: row, tag: row.querySelector('.tag')
      };
    }, this);
    this.layout();
    // No toque, só a largura conta: a barra do navegador muda a altura no meio da rolagem
    var self = this;
    var width = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === width && MF.core.env.coarsePointer) return;
      width = window.innerWidth;
      self.layout();
    });
    if (document.fonts) document.fonts.ready.then(function () { self.layout(); }); // o título muda de altura
    this.ticker.add(this.update.bind(this));
  };

  /** Encaixa na altura da tela: { top, scale } do que fica preso, ou null se não couber. */
  WhatsAppChat.prototype.fit = function () {
    var vh = window.innerHeight;
    var stage = this.stage.offsetHeight;
    var head = this.pinned.offsetHeight - stage; // título, descrição e o espaço até o palco
    var scale = Math.min(1, (vh - MARGIN * 2 - head) / stage);
    if (scale >= MIN_SCALE) return { top: (vh - head - stage * scale) / 2, scale: scale };
    // Tela baixa: o título sai por cima e só o palco fica preso
    return stage + 16 <= vh ? { top: (vh - stage) / 2 - head, scale: 1 } : null;
  };

  WhatsAppChat.prototype.layout = function () {
    var style = this.el.style;
    style.setProperty('--wa-shrink', '0px');
    this.el.classList.add('is-pinned'); // mede já com o título compacto
    var fit = this.narrow.matches ? null : this.fit();
    this.top = fit && fit.top;
    this.isPinned = !!fit;
    this.el.classList.toggle('is-pinned', this.isPinned);
    this.el.classList.toggle('is-playing', this.isPinned);
    if (fit) {
      style.setProperty('--wa-top', fit.top + 'px');
      style.setProperty('--wa-scale', fit.scale);
      style.setProperty('--wa-shrink', this.stage.offsetHeight * (1 - fit.scale) + 'px');
    }
    this.travel = this.track.offsetHeight - this.pinned.offsetHeight;
    this.last = null;
    if (!fit) this.render(1);
  };

  WhatsAppChat.prototype.update = function () {
    if (!this.isPinned) return;
    var p = (this.top - this.track.getBoundingClientRect().top) / this.travel;
    if (p === this.last) return;
    this.last = p;
    this.render(p);
  };

  WhatsAppChat.prototype.render = function (p) {
    var typing = false;
    this.steps.forEach(function (step) {
      var state = p >= step.at ? 'sent' : p >= step.from ? 'sending' : 'queued';
      if (state === 'sending' && step.typing) typing = true;
      if (state === step.state) return;
      step.state = state;
      step.els.forEach(function (el) { el.classList.toggle('is-in', state === 'sent'); });
      Object.keys(QUEUE).forEach(function (name) { step.row.classList.toggle('is-' + name, name === state); });
      step.tag.textContent = QUEUE[state];
    });
    var text = typing ? 'digitando…' : 'online';
    if (this.status.textContent !== text) this.status.textContent = text;
    MF.core.env.root.classList.toggle('is-scene', p > 0 && p < 1);
  };

  MF.define('whatsapp-chat', WhatsAppChat);
})(window.MF);
