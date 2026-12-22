/**
 * PlanPicker — o número de alunos destaca o plano que cabe; Anual/Mensal troca os preços.
 * Limite e valores de cada plano ficam nos data-* do próprio card.
 */
(function (MF) {
  'use strict';

  var money = MF.util.money;

  function PlanPicker(el, ctx) {
    this.el = el;
    this.range = el.querySelector('[data-plan-students]');
    this.count = el.querySelector('[data-plan-count]');
    this.plans = MF.util.qsa('[data-plan]', el);
    this.prices = this.plans.map(function (p) {
      return new MF.core.RollingNumber(p.querySelector('[data-plan-price]'), ctx.ticker, function (v) { return money(v, 2); });
    });
  }

  PlanPicker.prototype.init = function () {
    this.range.addEventListener('input', this.updateFit.bind(this));
    this.el.addEventListener('change', this.updatePrices.bind(this));
    this.updateFit();
    this.updatePrices();
  };

  PlanPicker.prototype.updateFit = function () {
    var n = +this.range.value;
    var label = n >= +this.range.max ? n + '+' : String(n);
    var fit = this.plans.find(function (p) { return !+p.dataset.max || n <= +p.dataset.max; });

    MF.util.fillRange(this.range);
    this.count.textContent = label;
    this.plans.forEach(function (p) {
      var badge = p.querySelector('[data-plan-badge]');
      p.classList.toggle('is-fit', p === fit);
      badge.hidden = p !== fit;
      badge.textContent = 'Cabe nos seus ' + label + ' alunos';
    });
  };

  PlanPicker.prototype.updatePrices = function () {
    var yearly = this.el.querySelector('[name="cycle"]:checked').value === 'year';
    this.plans.forEach(function (p, i) {
      var month = +p.dataset.month;
      var year = +p.dataset.year;
      this.prices[i].set(yearly ? year / 12 : month);
      p.querySelector('[data-plan-note]').textContent = yearly
        ? money(year) + ' uma vez por ano. Você economiza ' + money(month * 12 - year) + '.'
        : 'Cobrado todo mês. No anual, sai por ' + money(year / 12, 2) + '.';
    }, this);
  };

  MF.define('plan-picker', PlanPicker);
})(window.MF);
