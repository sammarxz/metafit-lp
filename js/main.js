/**
 * Bootstrap — cria os serviços e liga cada [data-module] à sua classe.
 * Os módulos recebem os serviços por injeção (ctx), não os criam (DIP):
 * trocar o SmoothScroll, por exemplo, não exige mexer em nenhum módulo.
 */
(function (MF) {
  'use strict';

  var ticker = new MF.core.Ticker();
  var ctx = {
    ticker: ticker,
    scroll: new MF.core.SmoothScroll(ticker, { rate: 0.0062, anchorOffset: 40 })
  };

  // Endereço do cadastro. Enquanto estiver vazio, os botões dos planos ficam na própria página.
  var SIGNUP_URL = '';
  if (SIGNUP_URL) MF.util.qsa('[data-signup]').forEach(function (a) { a.href = SIGNUP_URL; });

  function mount(name, el) {
    var Module = MF.modules[name];
    if (!Module) { console.warn('[MetaFit] módulo não encontrado:', name); return; }
    try {
      var instance = new Module(el, ctx);
      instance.init();
    } catch (error) {
      // Um módulo com erro não derruba os outros
      console.error('[MetaFit] falha ao iniciar', name, error);
    }
  }

  if (!MF.core.env.reducedMotion) MF.util.qsa('[data-split-chars]').forEach(MF.core.split.chars);
  mount('reveal', document);
  mount('scrub', document);
  MF.util.qsa('[data-module]').forEach(function (el) {
    el.dataset.module.split(/\s+/).forEach(function (name) { mount(name, el); });
  });

  MF.ctx = ctx;
})(window.MF);
