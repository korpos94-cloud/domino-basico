/* Fondo animado del menú en el tema Navidad (0.29.2):
   capa alejada de los botones —copos de nieve cayendo, unos
   puntos suaves como nieve de verdad y otros artísticos con
   brazos, una estrella fugaz ocasional con estela y la
   estrella de Belén discreta arriba—.
   Ligero a propósito: 42 copos, lienzo a resolución máxima
   1,5x, requestAnimationFrame y pausa automática cuando la
   pestaña no se ve, se sale del menú o el tema no es Navidad.
   Con «menos movimiento» se dibuja una sola vez, quieto. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  var COPOS = 42;
  var canvas = null, ctx = null, raf = 0, activo = false;
  var copos = [], fugaz = null, proximaFugaz = 0, ultimo = 0;
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  function enMenuNavidad() {
    if (document.documentElement.dataset.theme !== 'navidad') return false;
    var menu = document.getElementById('menuScreen');
    return !!menu && !menu.classList.contains('hidden') &&
      getComputedStyle(menu).display !== 'none';
  }

  function crear() {
    if (canvas) return true;
    var card = document.querySelector('.menu-card');
    if (!card) return false;
    canvas = document.createElement('canvas');
    canvas.className = 'navidad-fondo';
    canvas.setAttribute('aria-hidden', 'true');
    card.insertBefore(canvas, card.firstChild);
    ctx = canvas.getContext('2d');
    copos = [];
    for (var i = 0; i < COPOS; i++) {
      copos.push({
        x: Math.random(), y: Math.random(),
        r: 1 + Math.random() * 2.6,
        v: 0.012 + Math.random() * 0.03,      /* caída, fracción/s */
        vaiven: Math.random() * Math.PI * 2,
        artistico: i % 5 === 0,               /* 1 de cada 5, con brazos */
        giro: Math.random() * Math.PI
      });
    }
    return true;
  }

  function medir() {
    var card = canvas.parentElement;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = card.clientWidth, h = card.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    return { w: canvas.width, h: canvas.height, dpr: dpr };
  }

  function estrellaBelen(w, dpr, t) {
    var x = w / 2, y = 34 * dpr, r = 13 * dpr;
    var brillo = menosMovimiento.matches ? 0.85 : 0.72 + 0.2 * Math.sin(t / 900);
    ctx.save();
    ctx.globalAlpha = brillo;
    ctx.fillStyle = '#ffe08a';
    ctx.shadowColor = 'rgba(255,224,138,0.9)';
    ctx.shadowBlur = 16 * dpr;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = (i * Math.PI) / 4 - Math.PI / 2;
      var radio = i % 2 === 0 ? r : r * 0.34;
      var px = x + Math.cos(ang) * radio, py = y + Math.sin(ang) * radio;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    /* Cola larga hacia abajo, como la estrella de Belén. */
    var grad = ctx.createLinearGradient(x, y, x, y + 54 * dpr);
    grad.addColorStop(0, 'rgba(255,224,138,0.55)');
    grad.addColorStop(1, 'rgba(255,224,138,0)');
    ctx.shadowBlur = 0;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - 2.4 * dpr, y); ctx.lineTo(x + 2.4 * dpr, y);
    ctx.lineTo(x, y + 54 * dpr); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function copoArtistico(x, y, r, giro) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(giro);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(1, r * 0.32);
    ctx.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.62); ctx.lineTo(-r * 0.3, -r * 0.88);
      ctx.moveTo(0, -r * 0.62); ctx.lineTo(r * 0.3, -r * 0.88);
      ctx.stroke();
    }
    ctx.restore();
  }

  function dibujar(t, dt) {
    var m = medir(), w = m.w, h = m.h, dpr = m.dpr;
    ctx.clearRect(0, 0, w, h);
    estrellaBelen(w, dpr, t);
    for (var i = 0; i < copos.length; i++) {
      var c = copos[i];
      if (dt > 0) {
        c.y += c.v * dt;
        c.vaiven += dt * 0.9;
        c.giro += dt * 0.25;
        if (c.y > 1.03) { c.y = -0.03; c.x = Math.random(); }
      }
      var x = (c.x + Math.sin(c.vaiven) * 0.012) * w;
      var y = c.y * h;
      if (c.artistico) {
        copoArtistico(x, y, c.r * 3.1 * dpr, c.giro);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, c.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + c.r * 0.16) + ')';
        ctx.fill();
      }
    }
    /* Estrella fugaz ocasional con estela. */
    if (dt > 0 && !fugaz && t > proximaFugaz) {
      fugaz = { x: 0.15 + Math.random() * 0.55, y: 0.04 + Math.random() * 0.16, vida: 0 };
      proximaFugaz = t + 7000 + Math.random() * 7000;
    }
    if (fugaz) {
      fugaz.vida += dt;
      var avance = fugaz.vida / 1.15;
      if (avance >= 1) { fugaz = null; }
      else {
        var fx = (fugaz.x + avance * 0.34) * w;
        var fy = (fugaz.y + avance * 0.2) * h;
        var cola = 90 * dpr;
        var grad = ctx.createLinearGradient(fx, fy, fx - cola, fy - cola * 0.58);
        grad.addColorStop(0, 'rgba(255,248,231,' + (0.95 * (1 - avance)) + ')');
        grad.addColorStop(1, 'rgba(255,248,231,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, fy); ctx.lineTo(fx - cola, fy - cola * 0.58);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,248,231,' + (1 - avance) + ')';
        ctx.fill();
      }
    }
  }

  function paso(t) {
    if (!activo) return;
    var dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0;
    ultimo = t;
    dibujar(t, dt);
    raf = requestAnimationFrame(paso);
  }

  function arrancar() {
    if (activo || !crear()) return;
    if (menosMovimiento.matches) { dibujar(0, 0); return; }
    activo = true; ultimo = 0;
    proximaFugaz = performance.now() + 2500;
    raf = requestAnimationFrame(paso);
  }

  function parar() {
    activo = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function revisar() {
    if (enMenuNavidad() && !document.hidden) arrancar();
    else parar();
  }

  document.addEventListener('visibilitychange', revisar);
  window.addEventListener('resize', function () {
    if (menosMovimiento.matches && enMenuNavidad() && crear()) dibujar(0, 0);
  });
  if (menosMovimiento.addEventListener) menosMovimiento.addEventListener('change', revisar);
  new MutationObserver(revisar).observe(document.documentElement,
    { attributes: true, attributeFilter: ['data-theme'] });
  var menu = document.getElementById('menuScreen');
  if (menu) new MutationObserver(revisar).observe(menu,
    { attributes: true, attributeFilter: ['class', 'style'] });
  revisar();
})();
