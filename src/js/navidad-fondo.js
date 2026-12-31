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
    var w = card.clientWidth;
    // El lienzo cubre todo el contenido desplazable, no solo
    // la parte visible: al bajar en Ajustes la nieve sigue.
    // Se mide sin el propio lienzo, o su alto se realimenta y
    // la tarjeta crece sin parar (0.31.1).
    canvas.style.height = '0px';
    var h = Math.max(card.clientHeight, card.scrollHeight);
    canvas.style.height = h + 'px';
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

/* Función especial del tema Navidad, declarada en el
   registro del dado (dado-tema.js): al pulsar el dado del
   título —con su bolita de árbol— cruza el trineo de Papá
   Noel con los renos y el saco de regalos, como capa por
   encima que no captura toques.
   La ilustración la generó Petru con Gemini (2026-12-30) y
   vive incrustada en src/js/trineo-imagen.js, que se carga
   solo la primera vez que se pulsa el dado en este tema;
   la estela de estrellitas y el polvo dorado de las
   pezuñas se dibujan por código detrás de la imagen.
   Con «menos movimiento» aparece quieto unos segundos.
   El anuncio para lector de pantalla lo hace dado-tema.js
   con la clave declarada; sin sonido. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var dado = document.getElementById('menuDice');
  if (!dado) return;
  var cruzando = false;
  var recorrido = 0; /* rota: diagonal, diagonal inversa, zigzag */

  /* Estela: estrellitas parpadeantes detrás del trineo (a la
     izquierda, que es la parte trasera en el sentido de la
     marcha) y polvo dorado bajo las pezuñas de los renos.
     Al invertirse el recorrido, la capa entera se voltea y
     la estela queda detrás otra vez. */
  function svgEstela(menos) {
    var piezas = '';
    var estrellas = [[38,318,11],[86,356,8],[18,392,7],[120,398,6],
      [64,428,6],[150,338,5],[104,300,5],[30,272,5]];
    for (var e = 0; e < estrellas.length; e++) {
      var px = estrellas[e][0], py = estrellas[e][1], pr = estrellas[e][2];
      var parpadeo = menos ? '' :
        '<animate attributeName="opacity" values="0.25;1;0.25" dur="' +
        (0.9 + e * 0.17) + 's" repeatCount="indefinite"/>';
      piezas += '<path d="M' + px + ' ' + (py - pr) + ' L' + (px + pr * 0.3) + ' ' +
        (py - pr * 0.3) + ' L' + (px + pr) + ' ' + py + ' L' + (px + pr * 0.3) + ' ' +
        (py + pr * 0.3) + ' L' + px + ' ' + (py + pr) + ' L' + (px - pr * 0.3) + ' ' +
        (py + pr * 0.3) + ' L' + (px - pr) + ' ' + py + ' L' + (px - pr * 0.3) + ' ' +
        (py - pr * 0.3) + 'Z" fill="#ffe9a8" opacity="0.85">' + parpadeo + '</path>';
    }
    var polvo = [[420,428,5],[462,442,4],[596,424,5],[640,440,4],
      [768,418,5],[812,434,4],[906,404,4],[548,446,3],[716,444,3]];
    for (var g = 0; g < polvo.length; g++) {
      var desvan = menos ? '' :
        '<animate attributeName="opacity" values="0.15;0.9;0.15" dur="' +
        (0.7 + g * 0.13) + 's" repeatCount="indefinite"/>';
      piezas += '<circle cx="' + polvo[g][0] + '" cy="' + polvo[g][1] + '" r="' +
        polvo[g][2] + '" fill="#f6d27a" opacity="0.7">' + desvan + '</circle>';
    }
    return '<svg class="navidad-trineo-estela" viewBox="0 0 1000 452" ' +
      'aria-hidden="true">' + piezas + '</svg>';
  }

  function cargarIlustracion(listo) {
    if (globalThis.TRINEO_NAVIDAD_IMG) { listo(); return; }
    var guion = document.createElement('script');
    guion.src = 'src/js/trineo-imagen.js';
    guion.onload = listo;
    guion.onerror = function () { cruzando = false; };
    document.head.appendChild(guion);
  }

  /* Zigzag redondeado descendente, como acercándose: curva
     en S continua generada por código (0.30.6). La posición
     lateral es senoidal con envolvente creciente, la bajada
     y la escala usan smoothstep y el volteo al girar pasa
     por cero de forma continua (tangente hiperbólica de la
     velocidad lateral), así no hay cambios bruscos de
     sentido ni de orientación: el trineo «gira» en las
     curvas con los renos siempre delante. */
  function animarZigzag(capa) {
    function suave(t) { return t * t * (3 - 2 * t); }
    function punto(t) {
      var amplitud = 30 + 14 * t; /* vw, crece al acercarse */
      return {
        x: 50 + amplitud * Math.sin(t * Math.PI * 2.5 - Math.PI / 2),
        y: -28 + 112 * suave(t),
        escala: 0.5 + 0.78 * suave(t)
      };
    }
    var fotogramas = [];
    var pasos = 110;
    for (var i = 0; i <= pasos; i++) {
      var t = i / pasos;
      var p = punto(t);
      var antes = punto(Math.max(0, t - 0.01));
      var despues = punto(Math.min(1, t + 0.01));
      var vx = despues.x - antes.x;
      var vy = despues.y - antes.y;
      var volteo = Math.tanh(vx * 1.6);
      if (Math.abs(volteo) < 0.12) volteo = volteo < 0 ? -0.12 : 0.12;
      var inclinacion = Math.atan2(vy, Math.abs(vx) + 2) * 180 / Math.PI * 0.35;
      var opacidad = t < 0.06 ? t / 0.06 : (t > 0.94 ? (1 - t) / 0.06 : 1);
      fotogramas.push({
        transform: 'translate(' + (p.x - 48 * p.escala).toFixed(2) + 'vw, ' +
          p.y.toFixed(2) + 'vh) scale(' + (p.escala * volteo).toFixed(3) +
          ', ' + p.escala.toFixed(3) + ') rotate(' +
          (inclinacion * (volteo < 0 ? -1 : 1)).toFixed(2) + 'deg)',
        opacity: opacidad.toFixed(3),
        offset: t
      });
    }
    capa.animate(fotogramas, { duration: 11000, easing: 'linear', fill: 'forwards' });
  }

  function cruzar() {
    if (document.documentElement.dataset.theme !== 'navidad' || cruzando) return;
    cruzando = true;
    /* «Ho ho ho» una vez por vuelo: repulsar el dado
       durante el cruce no lo repite (cruzando lo impide).
       Con «menos movimiento» el trineo aparece quieto y
       el saludo suena igual si el sonido está activado. */
    document.dispatchEvent(new CustomEvent('navidad-sonido'));
    cargarIlustracion(function () {
      var capa = document.createElement('div');
      var recorridos = ['navidad-trineo--diagonal-a',
        'navidad-trineo--diagonal-b', 'navidad-trineo--zigzag'];
      var elegido = recorrido % 3;
      capa.className = 'navidad-trineo ' + recorridos[elegido];
      recorrido++;
      capa.setAttribute('aria-hidden', 'true');
      var menos = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      capa.innerHTML = '<div class="navidad-trineo-interior">' + svgEstela(menos) +
        '<img class="navidad-trineo-img" alt="" draggable="false" src="' +
        globalThis.TRINEO_NAVIDAD_IMG + '"></div>';
      document.body.appendChild(capa);
      if (elegido === 2 && !menos && capa.animate) animarZigzag(capa);
      setTimeout(function () {
        capa.remove();
        cruzando = false;
      }, menos ? 3300 : (elegido === 2 ? 11100 : 6100));
    });
  }

  /* El tema declara qué hace su dado; el botón, su nombre y
     el anuncio los gestiona dado-tema.js. */
  if (globalThis.DadoTema) {
    globalThis.DadoTema.registrar('navidad', {
      etiqueta: 'dado.navidad',
      anuncio: 'dado.trineo',
      accion: cruzar
    });
  }
})();
