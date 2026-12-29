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

/* Función especial solo del tema Navidad: al pulsar el dado
   del título —con su bolita de árbol— cruza el trineo de
   Papá Noel con los renos y los sacos de regalos, dibujado
   por código como capa por encima que no captura toques.
   Con «menos movimiento» aparece quieto unos segundos.
   Se anuncia para lector de pantalla; sin sonido. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var dado = document.getElementById('menuDice');
  if (!dado) return;
  var cruzando = false;

  function reno(x, y, escala, narizRoja) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + escala + ')">' +
      '<path d="M6 34 L-8 58 M16 36 L8 60 M44 36 L38 60 M54 34 L62 58" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="30" cy="28" rx="30" ry="15" fill="#a9713c"/>' +
      '<path d="M52 22 L72 2 L82 8 L64 30Z" fill="#a9713c"/>' +
      '<ellipse cx="80" cy="8" rx="11" ry="8" fill="#b97f47" transform="rotate(24 80 8)"/>' +
      '<path d="M74 -2 q-8-16-20-20 M74 -2 q2-16-6-26 M66-14 l-10-4 M70-20 l-8-8" fill="none" stroke="#e8c39a" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="76" cy="5" r="2.2" fill="#222"/>' +
      '<circle cx="89" cy="12" r="3.6" fill="' + (narizRoja ? '#e03131' : '#5b3a1a') + '"/>' +
      '<path d="M2 24 q-10-4-12-14 l14 6Z" fill="#8a5a33"/>' +
      '<rect x="48" y="18" width="10" height="16" rx="4" fill="#c81e1e" transform="rotate(28 53 26)"/>' +
      '<circle cx="57" cy="34" r="3.4" fill="#f2c94c"/></g>';
  }

  function svgTrineo() {
    return '<svg viewBox="0 0 560 170" aria-hidden="true">' +
      '<path d="M120 62 L268 52 M128 78 L262 70" stroke="#f2c94c" stroke-width="2.6" stroke-dasharray="1 7" stroke-linecap="round"/>' +
      reno(6, 34, 0.92, true) + reno(104, 52, 0.82, false) + reno(196, 38, 0.88, false) +
      /* Trineo */
      '<g transform="translate(300 18)">' +
      '<path d="M8 118 Q120 132 218 112 q26-5 30-26" fill="none" stroke="#f2c94c" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M34 104 L44 84 M196 100 L190 82" stroke="#b8860b" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M18 84 Q14 44 58 40 L196 40 Q228 44 224 72 Q222 96 188 100 L52 100 Q24 98 18 84Z" fill="#c81e1e" stroke="#ffe08a" stroke-width="3"/>' +
      '<path d="M18 84 Q110 98 224 72" fill="none" stroke="#ffe08a" stroke-width="3"/>' +
      /* Sacos de regalos */
      '<path d="M150 44 q-6-30 22-34 q30 2 28 34Z" fill="#1f7a45"/>' +
      '<rect x="160" y="2" width="26" height="22" rx="3" fill="#2f9e5f" stroke="#ffe08a" stroke-width="2"/>' +
      '<path d="M173 2 v22 M160 13 h26" stroke="#f2c94c" stroke-width="3"/>' +
      '<rect x="188" y="14" width="22" height="18" rx="3" fill="#d62626" stroke="#ffe08a" stroke-width="2"/>' +
      '<path d="M199 14 v18 M188 23 h22" stroke="#fff8e7" stroke-width="2.6"/>' +
      '<circle cx="146" cy="16" r="9" fill="#f2c94c" stroke="#fff8e7" stroke-width="2"/>' +
      /* Papá Noel */
      '<path d="M52 46 q-4-34 26-38 q32 0 34 38Z" fill="#d62626"/>' +
      '<path d="M80 8 v38" stroke="#fff8e7" stroke-width="7"/>' +
      '<circle cx="82" cy="-16" r="17" fill="#ffd9b3"/>' +
      '<path d="M64 -12 q18 26 36 0 q-4 30-18 34 q-14-4-18-34Z" fill="#ffffff"/>' +
      '<path d="M63 -28 q19-20 38 0 l4 8 q-23-8-46 0Z" fill="#d62626"/>' +
      '<rect x="60" y="-24" width="44" height="9" rx="4.5" fill="#ffffff"/>' +
      '<circle cx="104" cy="-34" r="7" fill="#ffffff"/>' +
      '<circle cx="76" cy="-18" r="2.2" fill="#222"/><circle cx="89" cy="-18" r="2.2" fill="#222"/>' +
      '<circle cx="82" cy="-11" r="3" fill="#f2a65a"/>' +
      '<path d="M104 22 q30-8 42 8" fill="none" stroke="#d62626" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="148" cy="31" r="7" fill="#ffffff"/>' +
      '</g></svg>';
  }

  function anunciar() {
    var vivo = document.getElementById('navidadLive');
    if (!vivo) return;
    var texto = vivo.textContent;
    vivo.textContent = '';
    setTimeout(function () { vivo.textContent = texto; }, 60);
  }

  function cruzar() {
    if (document.documentElement.dataset.theme !== 'navidad' || cruzando) return;
    cruzando = true;
    var capa = document.createElement('div');
    capa.className = 'navidad-trineo';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = svgTrineo();
    document.body.appendChild(capa);
    anunciar();
    var menos = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () {
      capa.remove();
      cruzando = false;
    }, menos ? 3300 : 4700);
  }

  function ajustarDado() {
    var navidad = document.documentElement.dataset.theme === 'navidad';
    if (navidad) {
      dado.removeAttribute('aria-hidden');
      dado.setAttribute('role', 'button');
      dado.setAttribute('tabindex', '0');
    } else {
      dado.setAttribute('aria-hidden', 'true');
      dado.removeAttribute('role');
      dado.removeAttribute('tabindex');
    }
  }

  dado.addEventListener('click', cruzar);
  dado.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cruzar(); }
  });
  new MutationObserver(ajustarDado).observe(document.documentElement,
    { attributes: true, attributeFilter: ['data-theme'] });
  ajustarDado();
})();
