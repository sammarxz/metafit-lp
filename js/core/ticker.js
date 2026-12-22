/**
 * Ticker — um único loop de requestAnimationFrame para a página inteira.
 * Os módulos se inscrevem com add(fn) e recebem { time, delta }.
 * Um loop só evita dezenas de rAF concorrentes (desempenho e sincronia).
 */
(function (MF) {
  'use strict';

  function Ticker() {
    this.subscribers = new Set();
    this.last = 0;
    this.frame = this.frame.bind(this);
    requestAnimationFrame(this.frame);
  }

  Ticker.prototype.add = function (fn) {
    var subs = this.subscribers;
    subs.add(fn);
    return function remove() { subs.delete(fn); };
  };

  Ticker.prototype.frame = function (time) {
    var delta = Math.min(64, time - (this.last || time));
    this.last = time;
    this.subscribers.forEach(function (fn) { fn({ time: time, delta: delta }); });
    requestAnimationFrame(this.frame);
  };

  MF.core.Ticker = Ticker;
})(window.MF);
