/**
 * Accordion — anima a abertura/fechamento dos <details> nativos.
 * Sem JS (ou com menos movimento), o <details> continua funcionando sozinho.
 */
(function (MF) {
  'use strict';

  function Accordion(el) {
    this.items = MF.util.qsa('details', el);
  }

  Accordion.prototype.init = function () {
    if (MF.core.env.reducedMotion || !Element.prototype.animate) return;
    this.items.forEach(function (details) {
      var summary = details.querySelector('summary');
      var body = details.querySelector('.faq__a');
      summary.addEventListener('click', function (e) {
        e.preventDefault();
        if (details.dataset.busy) return;
        details.dataset.busy = '1';

        var opening = !details.open;
        if (opening) details.open = true;
        var h = body.scrollHeight;
        var anim = body.animate(
          [{ height: opening ? '0px' : h + 'px', opacity: opening ? 0 : 1 },
           { height: opening ? h + 'px' : '0px', opacity: opening ? 1 : 0 }],
          { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
        anim.onfinish = function () {
          if (!opening) details.open = false;
          delete details.dataset.busy;
        };
      });
    });
  };

  MF.define('accordion', Accordion);
})(window.MF);
