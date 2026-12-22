/**
 * RollingNumber — contador em que cada algarismo é uma roda de 0 a 9.
 * Quando o valor sobe, as rodas giram para cima; quando desce, para baixo.
 * O leitor de tela recebe só o valor final, sem os números do caminho.
 */
(function (MF) {
  'use strict';

  var CHARS = '0123456789.,';
  var DIGITS = '01234567890'; // o zero repetido no fim faz a volta sem salto

  function node(className, text) {
    var i = document.createElement('i');
    i.className = className;
    if (text) i.textContent = text;
    return i;
  }

  function RollingNumber(el, ticker, format) {
    this.el = el;
    this.ticker = ticker;
    this.format = format || String;
    this.value = null;
    this.cols = []; // da direita para a esquerda: unidade, dezena, centena...
    this.frame = this.frame.bind(this);
    this.isStatic = MF.core.env.reducedMotion;
    if (this.isStatic) return;

    this.label = node('u-visually-hidden');
    this.view = node('roll');
    this.view.setAttribute('aria-hidden', 'true');
    this.prefix = node('roll__prefix');
    this.view.appendChild(this.prefix);
    el.textContent = '';
    el.appendChild(this.label);
    el.appendChild(this.view);
    this.measure();
    var self = this;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.measure(); });
  }

  /** Largura de cada caractere em em: o número final fica igual ao texto comum. */
  RollingNumber.prototype.measure = function () {
    var probe = node('roll__probe');
    this.view.appendChild(probe);
    var size = parseFloat(getComputedStyle(probe).fontSize);
    this.widths = {};
    for (var n = 0; n < CHARS.length; n++) {
      var ch = CHARS[n];
      probe.textContent = new Array(21).join(ch);
      this.widths[ch] = probe.offsetWidth / 20 / size;
    }
    probe.remove();
    var widths = this.widths;
    this.cols.forEach(function (c) { if (!c.leaving) c.el.style.width = widths[c.char] + 'em'; });
  };

  /** options.instant: sem girar. options.spin: dá uma volta extra em cada roda. */
  RollingNumber.prototype.set = function (value, options) {
    options = options || {};
    var text = this.format(value);
    if (this.isStatic) { this.el.textContent = text; return; }
    if (value === this.value && !options.spin) return;

    var instant = options.instant || this.value === null;
    var up = this.value === null || value >= this.value;
    this.value = value;

    var start = text.search(/\d/);
    this.prefix.textContent = text.slice(0, start);
    var chars = text.slice(start).split('').reverse();

    for (var n = 0; n < Math.max(chars.length, this.cols.length); n++) {
      var ch = chars[n];
      var col = this.cols[n];
      if (ch === undefined) { this.leave(col); continue; }
      if (!col) col = this.cols[n] = this.enter(ch, instant);
      if (col.leaving) { col.leaving = false; clearTimeout(col.timer); col.el.classList.remove('is-out'); }
      col.char = ch;
      col.el.style.width = this.widths[ch] + 'em';
      if (!col.strip) continue; // ponto ou vírgula

      if (instant) { col.pos = col.target = +ch; this.paint(col); continue; }
      var from = ((Math.round(col.target) % 10) + 10) % 10;
      col.target += up ? (+ch - from + 10) % 10 : -((from - +ch + 10) % 10);
      if (options.spin) col.target += 10;
      // Arrastando rápido, no máximo uma volta e meia de atraso
      while (Math.abs(col.target - col.pos) > 15) col.pos += col.target > col.pos ? 10 : -10;
    }

    this.announce(text, instant);
    if (!instant && !this.unsubscribe) this.unsubscribe = this.ticker.add(this.frame);
  };

  RollingNumber.prototype.enter = function (ch, instant) {
    var isDigit = /\d/.test(ch);
    var el = node('roll__col' + (isDigit ? '' : ' roll__col--mark'));
    el.appendChild(node('roll__size', isDigit ? '0' : ch)); // dá a altura e a linha de base
    var col = { el: el, pos: 0, target: 0, char: ch, leaving: false };
    if (isDigit) {
      col.strip = node('roll__strip');
      DIGITS.split('').forEach(function (d) { col.strip.appendChild(node('roll__digit', d)); });
      el.appendChild(col.strip);
    }
    if (!instant) el.classList.add('is-out');
    this.view.insertBefore(el, this.prefix.nextSibling);
    if (!instant) { void el.offsetWidth; el.classList.remove('is-out'); }
    return col;
  };

  RollingNumber.prototype.leave = function (col) {
    if (col.leaving) return;
    var self = this;
    col.leaving = true;
    col.el.classList.add('is-out');
    col.timer = setTimeout(function () {
      col.el.remove();
      self.cols = self.cols.filter(function (c) { return c !== col; });
    }, 420);
  };

  RollingNumber.prototype.paint = function (col) {
    var p = ((col.pos % 10) + 10) % 10;
    col.strip.style.transform = 'translate3d(0,' + (-p / DIGITS.length * 100) + '%,0)';
  };

  RollingNumber.prototype.frame = function (frame) {
    var dt = frame.delta / 1000;
    var moving = false;
    this.cols.forEach(function (col, n) {
      if (!col.strip || col.pos === col.target) return;
      // As casas da direita assentam um pouco depois das da esquerda
      col.pos += (col.target - col.pos) * (1 - Math.exp(-(4.7 + Math.min(4, n) * 0.7) * dt));
      if (Math.abs(col.target - col.pos) < 0.004) col.pos = col.target = ((Math.round(col.target) % 10) + 10) % 10;
      else moving = true;
      this.paint(col);
    }, this);
    if (!moving) { this.unsubscribe(); this.unsubscribe = null; }
  };

  RollingNumber.prototype.announce = function (text, now) {
    var label = this.label;
    clearTimeout(this.sayTimer);
    if (now) { label.textContent = text; return; }
    this.sayTimer = setTimeout(function () { label.textContent = text; }, 450);
  };

  MF.core.RollingNumber = RollingNumber;
})(window.MF);
