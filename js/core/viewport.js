/** Viewport — medições de visibilidade e progresso de scroll de um elemento. */
(function (MF) {
  'use strict';

  var clamp = MF.util.clamp;

  MF.core.viewport = {
    /**
     * Progresso 0 → 1 de um elemento atravessando a tela.
     * start: fração da altura da tela onde o topo do elemento começa a contar (1 = base da tela)
     * end:   fração da altura onde a base do elemento termina a contagem (0 = topo da tela)
     */
    progress: function (el, start, end) {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight;
      var from = vh * start;
      var to = vh * end;
      var total = (from - to) + r.height;
      return clamp((from - r.top) / total, 0, 1);
    },

    /** Chama cb uma vez quando o elemento entra na tela (threshold: fração visível). */
    once: function (el, cb, threshold) {
      if (!('IntersectionObserver' in window)) { cb(); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { io.disconnect(); cb(); }
        });
      }, { threshold: threshold });
      io.observe(el);
    }
  };
})(window.MF);
