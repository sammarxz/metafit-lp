/** Ambiente: preferências do usuário e capacidades do dispositivo. */
(function (MF) {
  'use strict';

  var mq = function (q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; };

  MF.core.env = {
    reducedMotion: mq('(prefers-reduced-motion: reduce)').matches,
    coarsePointer: mq('(pointer: coarse)').matches,
    root: document.documentElement
  };
})(window.MF);
