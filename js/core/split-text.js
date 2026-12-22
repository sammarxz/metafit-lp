/**
 * SplitText — quebra um texto em palavras ou letras para animar.
 * Preserva elementos internos (ex.: <em>). O texto continua inteiro para leitores de tela.
 */
(function (MF) {
  'use strict';

  function piece(text, className, i, inner) {
    var span = document.createElement('span');
    span.className = className;
    span.style.setProperty('--i', i);
    if (!inner) { span.textContent = text; return span; }
    var child = document.createElement('span');
    child.className = className + '__in';
    child.textContent = text;
    span.appendChild(child);
    return span;
  }

  /** options.inner: cria uma máscara por palavra (.word > .word__in). */
  function words(el, options) {
    var inner = !!(options && options.inner);
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 1) { walk(child); return; }
        if (child.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(' ') : piece(part, 'word', i++, inner));
        });
        node.replaceChild(frag, child);
      });
    })(el);
  }

  function chars(el) {
    var text = el.textContent.trim();
    el.textContent = '';
    text.split('').forEach(function (ch, i) { el.appendChild(piece(ch, 'char', i)); });
  }

  MF.core.split = { words: words, chars: chars };
})(window.MF);
