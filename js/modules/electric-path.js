/**
 * ElectricPath — desenho feito só de eletricidade.
 * [data-path] traz o contorno (o "d" de um path SVG). Uma corrente fraca percorre tudo, para a forma
 * continuar legível, e descargas fortes correm por cima dela. Tudo é pintado num canvas.
 * O mouse dentro de [data-electric-area] atrai a descarga: o trecho mais próximo se carrega e solta
 * raios na direção do cursor.
 * Só trabalha enquanto está na tela; com menos movimento, fica apenas o contorno aceso, parado.
 */
(function (MF) {
  'use strict';

  var PAD = 150;       // sobra em volta do desenho para o brilho e os raios não serem cortados
  var STEP = 8;        // distância entre os pontos do contorno
  var FRAME = 42;      // intervalo entre descargas (ms): abaixo disso perde o tremido
  var REACH = 320;     // a partir desta distância do contorno, o mouse começa a atrair
  var JUMP = 130;      // alcance máximo de um raio que salta para o mouse
  var ORANGE = '242, 92, 15';
  var AMBER = '255, 138, 61';
  // Cada arco percorre o contorno: posição inicial (0–1), velocidade (voltas/s) e tamanho em pontos
  var ARCS = [
    { at: 0, speed: 0.13, size: 58 },
    { at: 0.36, speed: 0.17, size: 40 },
    { at: 0.7, speed: 0.11, size: 50 }
  ];

  function ElectricPath(el, ctx) {
    this.el = el;
    this.ticker = ctx.ticker;
    this.d = el.dataset.path;
  }

  ElectricPath.prototype.init = function () {
    var self = this;
    this.setup();
    this.trace();
    this.current(1.6, 0);
    if (MF.core.env.reducedMotion || !('IntersectionObserver' in window)) return;
    this.follow();
    var stop = null;
    new IntersectionObserver(function (entries) {
      var visible = entries[entries.length - 1].isIntersecting;
      if (visible && !stop) stop = self.ticker.add(self.update.bind(self));
      if (!visible && stop) { stop(); stop = null; }
    }).observe(this.el);
  };

  ElectricPath.prototype.setup = function () {
    var ratio = Math.min(window.devicePixelRatio || 1, 1.5); // brilho não precisa de mais nitidez
    var canvas = document.createElement('canvas');
    this.width = this.el.offsetWidth + PAD * 2;
    this.height = this.el.offsetHeight + PAD * 2;
    canvas.width = this.width * ratio;
    canvas.height = this.height * ratio;
    canvas.style.cssText = 'position:absolute;left:' + -PAD + 'px;top:' + -PAD + 'px;width:' + this.width + 'px;height:' + this.height + 'px';
    this.el.appendChild(canvas);
    this.g = canvas.getContext('2d');
    this.g.scale(ratio, ratio);
    this.g.translate(PAD, PAD);
    this.g.lineJoin = this.g.lineCap = 'round';
    this.time = 0;
  };

  /** Guarda a posição do mouse enquanto ele está dentro da área (toque não conta). */
  ElectricPath.prototype.follow = function () {
    var self = this;
    var area = this.el.closest('[data-electric-area]');
    this.mouse = null;
    this.charge = 0;
    if (!area) return;
    area.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch') self.mouse = { x: e.clientX, y: e.clientY };
    });
    area.addEventListener('pointerleave', function () { self.mouse = null; });
  };

  /** Pontos do contorno, cada um com a direção para fora (nx, ny). */
  ElectricPath.prototype.trace = function () {
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', this.d);
    var total = path.getTotalLength();
    var count = Math.round(total / STEP);
    this.points = [];
    for (var i = 0; i < count; i++) {
      var at = total * i / count;
      var a = path.getPointAtLength(Math.max(0, at - 1));
      var b = path.getPointAtLength(Math.min(total, at + 1));
      var len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      var nx = (b.y - a.y) / len;
      var ny = (a.x - b.x) / len;
      this.points.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, nx: nx, ny: ny });
    }
  };

  ElectricPath.prototype.update = function (tick) {
    if (tick.time - this.time < FRAME) return;
    var seconds = Math.min(0.1, (tick.time - this.time) / 1000);
    var g = this.g;
    this.time = tick.time;
    // Apaga só em parte: a descarga anterior deixa rastro
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0, 0, 0, .5)';
    g.fillRect(-PAD, -PAD, this.width, this.height);
    g.globalCompositeOperation = 'lighter';
    this.current(0.85 + Math.random() * 0.2, 5);
    this.arcs = this.arcs || ARCS.map(function (arc) { return { at: arc.at, speed: arc.speed, size: arc.size }; });
    this.arcs.forEach(function (arc) {
      arc.at = (arc.at + arc.speed * seconds) % 1;
      this.discharge(arc);
    }, this);
    this.attract();
  };

  /** Carrega o trecho mais próximo do mouse e salta na direção dele. A carga sobe e desce aos poucos. */
  ElectricPath.prototype.attract = function () {
    var target = 0;
    if (this.mouse) {
      var box = this.el.getBoundingClientRect();
      var x = this.mouse.x - box.left;
      var y = this.mouse.y - box.top;
      var best = Infinity;
      this.points.forEach(function (p, i) {
        var dist = Math.hypot(p.x - x, p.y - y);
        if (dist < best) { best = dist; this.near = i; }
      }, this);
      target = MF.util.clamp(1 - best / REACH, 0, 1);
      this.aim = { x: x, y: y };
    }
    this.charge = MF.util.lerp(this.charge, target, 0.25);
    if (this.charge < 0.03) return;
    var count = this.points.length;
    var size = Math.round(18 + this.charge * 26);
    this.discharge({ at: ((this.near - size / 2 + count) % count) / count, size: size }, 0.4 + this.charge);
    if (!this.mouse) return;
    for (var n = 0; n < 3; n++) if (Math.random() < this.charge) this.leap();
  };

  /** Raio que sai de perto do ponto carregado e vai até o mouse, ou até onde alcança. */
  ElectricPath.prototype.leap = function () {
    var count = this.points.length;
    var from = this.points[(this.near + Math.round((Math.random() - 0.5) * 14) + count) % count];
    var dx = this.aim.x - from.x;
    var dy = this.aim.y - from.y;
    var dist = Math.hypot(dx, dy) || 1;
    var length = Math.min(dist, JUMP * (0.6 + Math.random() * 0.4));
    var steps = Math.max(3, Math.round(length / 10));
    var line = [];
    for (var i = 0; i <= steps; i++) {
      var along = length * i / steps / dist;
      var shake = (Math.random() - 0.5) * 22 * Math.sin(Math.PI * i / steps);
      line.push({ x: from.x + dx * along - dy / dist * shake, y: from.y + dy * along + dx / dist * shake });
    }
    this.draw(line, 0.45 + this.charge * 0.5);
  };

  /** Corrente fraca no contorno inteiro; tremor em px (0 = linha lisa). */
  ElectricPath.prototype.current = function (power, tremor) {
    var g = this.g;
    g.beginPath();
    this.points.forEach(function (p) {
      var shake = (Math.random() - 0.5) * tremor;
      g.lineTo(p.x + p.nx * shake, p.y + p.ny * shake);
    });
    g.closePath();
    this.stroke(24, ORANGE, 0.05 * power);
    this.stroke(10, ORANGE, 0.1 * power);
    this.stroke(3, ORANGE, 0.35 * power);
    this.stroke(1.2, AMBER, 0.45 * power);
  };

  /** Um arco: linha tremida sobre o contorno, mais forte no meio, e às vezes uma faísca. */
  ElectricPath.prototype.discharge = function (arc, power) {
    var points = this.points;
    var first = Math.floor(arc.at * points.length);
    var line = [];
    for (var i = 0; i <= arc.size; i++) {
      var p = points[(first + i) % points.length];
      var shake = (Math.random() - 0.5) * 20 * Math.sin(Math.PI * i / arc.size);
      line.push({ x: p.x + p.nx * shake, y: p.y + p.ny * shake, nx: p.nx, ny: p.ny });
    }
    this.draw(line, power || 1);
    if (Math.random() < 0.35) this.spark(line[Math.floor(arc.size * (0.3 + Math.random() * 0.6))]);
  };

  /** Faísca curta que escapa para fora do contorno. */
  ElectricPath.prototype.spark = function (from) {
    var side = (Math.random() - 0.5) * 1.6;
    var line = [from];
    for (var i = 1; i <= 5; i++) {
      var last = line[i - 1];
      line.push({
        x: last.x + (from.nx - from.ny * side) * 8 + (Math.random() - 0.5) * 9,
        y: last.y + (from.ny + from.nx * side) * 8 + (Math.random() - 0.5) * 9
      });
    }
    this.draw(line, 0.7);
  };

  /** Camadas da mais larga e fraca à mais fina e clara: imita o brilho sem usar blur, que é pesado. */
  ElectricPath.prototype.draw = function (line, power) {
    var g = this.g;
    g.beginPath();
    line.forEach(function (p) { g.lineTo(p.x, p.y); });
    this.stroke(20, ORANGE, 0.08 * power);
    this.stroke(10, ORANGE, 0.16 * power);
    this.stroke(4, AMBER, 0.45 * power);
    this.stroke(1.4, '255, 232, 214', 0.95 * power);
  };

  ElectricPath.prototype.stroke = function (width, color, alpha) {
    this.g.lineWidth = width;
    this.g.strokeStyle = 'rgba(' + color + ', ' + alpha + ')';
    this.g.stroke();
  };

  MF.define('electric-path', ElectricPath);
})(window.MF);
