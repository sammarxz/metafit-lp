/**
 * Namespace global da página.
 * Scripts clássicos (sem bundler) para a página abrir direto do arquivo, sem servidor.
 *
 *  MF.core     → serviços compartilhados (ticker, scroll, viewport, texto, números)
 *  MF.modules  → componentes de interface; cada um é uma classe com init()
 *  MF.define() → registra um módulo pelo nome usado em [data-module="nome"]
 */
(function (global) {
  'use strict';

  var MF = global.MF || { core: {}, modules: {} };

  MF.define = function (name, ModuleClass) {
    if (MF.modules[name]) throw new Error('Módulo duplicado: ' + name);
    MF.modules[name] = ModuleClass;
  };

  /** Utilidades puras e pequenas, reaproveitadas pelos módulos (DRY). */
  MF.util = {
    clamp: function (v, min, max) { return Math.min(max, Math.max(min, v)); },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    wait: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
    /** money(1500) → "R$ 1.500"; money(55.83, 2) → "R$ 55,83" */
    money: function (value, decimals) {
      var d = decimals || 0;
      return 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
    },
    /** Pinta a parte preenchida de um input range (.range), alinhada ao centro do botão. */
    fillRange: function (input) {
      var t = (input.value - input.min) / (input.max - input.min);
      input.style.setProperty('--fill', 'calc(11px + ' + t + ' * (100% - 22px))');
    },
    /** Conta de 0 até `end`, freando no fim. */
    countUp: function (end, ms, onStep) {
      var start = null;
      requestAnimationFrame(function step(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / ms);
        onStep(end * (1 - Math.pow(1 - t, 4)));
        if (t < 1) requestAnimationFrame(step);
      });
    },
    qsa: function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  };

  global.MF = MF;
})(window);
