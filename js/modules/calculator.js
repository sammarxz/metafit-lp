/**
 * Calculator — "Faça a conta".
 * Regra de negócio isolada em `estimate()` (fácil de trocar quando o cliente
 * mandar a taxa real de atraso e de não renovação).
 */
(function (MF) {
  'use strict';

  var money = MF.util.money;

  var RATES = { late: 0.10, churn: 0.05 };

  function estimate(students, fee) {
    var late = Math.round(students * RATES.late);
    var churn = Math.round(students * RATES.churn);
    return { late: late, churn: churn, lateValue: late * fee, churnValue: churn * fee, month: (late + churn) * fee };
  }

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function Calculator(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.field = function (name) { return el.querySelector('[data-calc="' + name + '"]'); };
  }

  Calculator.prototype.init = function () {
    this.students = this.field('students');
    this.fee = this.field('fee');
    this.pains = MF.util.qsa('[data-calc="pain"]', this.el);

    var roll = function (name, format) { return new MF.core.RollingNumber(this.field(name), this.ctx.ticker, format); }.bind(this);
    this.numbers = {
      'students-out': roll('students-out'), 'fee-out': roll('fee-out', money),
      month: roll('month', money), late: roll('late', money), churn: roll('churn', money),
      'pain-count': roll('pain-count')
    };

    var update = this.update.bind(this);
    [this.students, this.fee].forEach(function (input) { input.addEventListener('input', update); });
    var count = this.countPains.bind(this);
    this.pains.forEach(function (input) { input.addEventListener('change', count); });

    this.update();
    this.countPains();
    this.introduce();
  };

  /** Na primeira vez que aparece, o resultado rola a partir do zero. */
  Calculator.prototype.introduce = function () {
    if (MF.core.env.reducedMotion || !('IntersectionObserver' in window)) return;
    var self = this;
    var touched = false;
    this.el.addEventListener('input', function () { touched = true; }, { once: true });
    ['month', 'late', 'churn'].forEach(function (name) { self.numbers[name].set(0, { instant: true }); });
    MF.core.viewport.once(this.field('month'), function () {
      if (touched) return;
      var r = self.result();
      self.numbers.month.set(r.month, { spin: true });
      self.numbers.late.set(r.lateValue, { spin: true });
      self.numbers.churn.set(r.churnValue, { spin: true });
    }, 0.3);
  };

  Calculator.prototype.result = function () { return estimate(+this.students.value, +this.fee.value); };

  Calculator.prototype.update = function () {
    var students = +this.students.value;
    var fee = +this.fee.value;
    var r = this.result();
    var numbers = this.numbers;

    MF.util.fillRange(this.students);
    MF.util.fillRange(this.fee);
    numbers['students-out'].set(students);
    numbers['fee-out'].set(fee);
    this.field('late-label').textContent = plural(r.late, 'aluno atrasa ou some', 'alunos atrasam ou somem') + ' sem pagar';
    this.field('churn-label').textContent = plural(r.churn, 'aluno não renova', 'alunos não renovam');
    numbers.late.set(r.lateValue);
    numbers.churn.set(r.churnValue);
    numbers.month.set(r.month);
  };

  Calculator.prototype.countPains = function () {
    var n = this.pains.filter(function (p) { return p.checked; }).length;
    this.numbers['pain-count'].set(n);
    this.field('verdict').textContent = n
      ? 'Sua consultoria já está perdendo dinheiro. A MetaFit resolve os 5 itens.'
      : 'Bom sinal. A MetaFit evita que os 5 itens comecem a acontecer.';
  };

  MF.define('calculator', Calculator);
})(window.MF);
