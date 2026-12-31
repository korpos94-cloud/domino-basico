/* ============================================================
   TEMA COCHES CLÁSICOS (0.43.0, idea de Petru)
   ------------------------------------------------------------
   El tema se elige en Diseño, gratis como los demás. Su
   dado del título declara en el registro de dado-tema.js:

   - Al pulsar el dado, el dos caballos colorido de la
     biblioteca cruza la pantalla como pieza entera,
     levantando polvo de carretera y tocando la bocina
     clásica «ahooga»; los botones quedan descolocados
     pero siguen funcionando, y a los pocos segundos todo
     vuelve a su sitio solo.
   - Si se pulsa otra vez durante el cruce, viene el
     personal de mantenimiento (reutilizado de la
     biblioteca del Zoo: caja de herramientas y llave
     inglesa) a enderezar los botones.
   - Con «menos movimiento» el coche aparece quieto abajo,
     sin cruce ni temblor, y la bocina suena igual.
   - Lector de pantalla: dado.cocheCruza /
     dado.cochesMantenimiento / dado.cochesArreglado.
   - Sonido: evento «coches-sonido» (bocina/mantenimiento)
     que partida.js toca respetando sonido sí/no y el
     volumen de efectos.

   Sin arte cargado (sin conexión y tema nunca abierto en
   esta versión) el coche es un dibujo por código sencillo
   y el mantenimiento también. Todo es capa por encima que
   no captura toques, sin encoger mesa ni menú.
   ============================================================ */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var dado = document.getElementById('menuDice');
  if (!dado) return;

  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var estado = 'reposo'; /* reposo | cruce | mantenimiento */
  var capa = null;
  var temporizadorAuto = 0;
  var temporizadores = [];
  var cruces = 0;
  var ultimoAnuncio = 'dado.cocheCruza';

  function anunciar(clave) {
    if (globalThis.DadoTema) globalThis.DadoTema.anunciar(clave);
  }
  function sonido(nombre) {
    document.dispatchEvent(new CustomEvent('coches-sonido', { detail: nombre }));
  }
  function luego(fn, ms) { temporizadores.push(setTimeout(fn, ms)); }
  function limpiarTemporizadores() {
    temporizadores.forEach(clearTimeout);
    temporizadores = [];
    if (temporizadorAuto) clearTimeout(temporizadorAuto);
    temporizadorAuto = 0;
  }

  /* Dos caballos dibujado por código, solo de respaldo. */
  function svgCoche() {
    return '<svg viewBox="0 0 260 130" aria-hidden="true" focusable="false">' +
      '<path d="M18 92 q4-34 42-40 l18-26 q6-9 20-9 h54 q22 0 38 18 l16 18 q30 6 34 26 l2 13 q0 8-10 8 H30 q-12 0-12-8Z" fill="#a52a32"/>' +
      '<path d="M88 52 l14-22 h44 l24 22Z" fill="#dfe9e4"/>' +
      '<path d="M126 30 v22" stroke="#7d1f26" stroke-width="5"/>' +
      '<circle cx="66" cy="100" r="19" fill="#26302b"/><circle cx="66" cy="100" r="9" fill="#e8dcc0"/>' +
      '<circle cx="196" cy="100" r="19" fill="#26302b"/><circle cx="196" cy="100" r="9" fill="#e8dcc0"/>' +
      '<circle cx="34" cy="76" r="7" fill="#ffe9a8"/>' +
      '<rect x="12" y="96" width="18" height="7" rx="3" fill="#c9c9c9"/>' +
      '</svg>';
  }
  function svgPersonal(llave) {
    return '<svg viewBox="0 0 100 155" aria-hidden="true" focusable="false">' +
      '<rect x="34" y="104" width="13" height="42" rx="6" fill="#4a5d4f"/>' +
      '<rect x="53" y="104" width="13" height="42" rx="6" fill="#3d4f43"/>' +
      '<ellipse cx="40" cy="148" rx="10" ry="5" fill="#26302b"/>' +
      '<ellipse cx="60" cy="148" rx="10" ry="5" fill="#26302b"/>' +
      '<path d="M30 58 q20-10 40 0 l4 50 h-48Z" fill="#7a8b6f"/>' +
      '<path d="M32 62 q-14 14-10 30" fill="none" stroke="#c98a5a" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M68 62 q12 10 8 24" fill="none" stroke="#c98a5a" stroke-width="11" stroke-linecap="round"/>' +
      (llave
        ? '<path d="M64 84 l16-14" stroke="#5b6b7a" stroke-width="7" stroke-linecap="round"/><circle cx="84" cy="66" r="9" fill="none" stroke="#5b6b7a" stroke-width="6"/>'
        : '<rect x="58" y="88" width="34" height="22" rx="4" fill="#b03a3a"/><path d="M68 88 q7-10 14 0" fill="none" stroke="#7d1f26" stroke-width="5"/>') +
      '<circle cx="50" cy="36" r="17" fill="#c98a5a"/>' +
      '<path d="M32 34 a18 14 0 0 1 36 0Z" fill="#5c6e52"/>' +
      '<rect x="58" y="30" width="20" height="6" rx="3" fill="#5c6e52"/>' +
      '<circle cx="57" cy="38" r="2.6" fill="#26302b"/>' +
      '</svg>';
  }

  function crearCapa() {
    quitarCapa();
    capa = document.createElement('div');
    capa.className = 'coches-capa' + (menosMovimiento.matches ? ' coches-capa-quieta' : '');
    capa.setAttribute('aria-hidden', 'true');
    document.body.appendChild(capa);
    return capa;
  }
  function quitarCapa() { if (capa) capa.remove(); capa = null; }
  function ponerPolvo(destino, cantidad) {
    var velo = document.createElement('div');
    velo.className = 'coches-polvo-velo';
    destino.appendChild(velo);
    for (var i = 0; i < cantidad; i++) {
      var nube = document.createElement('span');
      nube.className = 'coches-polvo';
      nube.style.left = (4 + Math.random() * 88) + '%';
      nube.style.top = (30 + Math.random() * 55) + '%';
      var tam = 80 + Math.random() * 170;
      nube.style.width = tam + 'px';
      nube.style.height = (tam * 0.55) + 'px';
      nube.style.animationDelay = (Math.random() * 1.4) + 's';
      nube.style.animationDuration = (2.6 + Math.random() * 2) + 's';
      destino.appendChild(nube);
    }
  }

  function soltarCoche() {
    estado = 'cruce';
    ultimoAnuncio = 'dado.cocheCruza';
    sonido('bocina');
    var destino = crearCapa();
    ponerPolvo(destino, menosMovimiento.matches ? 4 : 13);
    var haciaDerecha = cruces % 2 === 0;
    cruces++;
    var arte = globalThis.COCHES_ARTE || {};
    var pieza = document.createElement('div');
    pieza.className = 'coches-coche' + (haciaDerecha ? '' : ' coches-inverso');
    pieza.innerHTML = '<div class="coches-coche-interior">' +
      (arte.cocheCruce
        ? '<img class="coches-coche-img" alt="" draggable="false" src="' + arte.cocheCruce + '">'
        : svgCoche()) + '</div>';
    destino.appendChild(pieza);
    luego(function () {
      document.documentElement.classList.add('coches-caos');
    }, menosMovimiento.matches ? 60 : 700);
    temporizadorAuto = setTimeout(function () { arreglar(false); },
      menosMovimiento.matches ? 4200 : 6400);
  }

  function llamarMantenimiento() {
    estado = 'mantenimiento';
    ultimoAnuncio = 'dado.cochesMantenimiento';
    sonido('mantenimiento');
    if (temporizadorAuto) clearTimeout(temporizadorAuto);
    temporizadorAuto = 0;
    var destino = capa || crearCapa();
    var arte = globalThis.COCHES_ARTE || {};
    var equipo = [
      { llave: false, img: arte.mantenimientoMecanico, lado: 'izquierda', espera: 0 },
      { llave: true, img: arte.mantenimientoLlave, lado: 'derecha', espera: 0.35 }
    ];
    equipo.forEach(function (persona) {
      var pieza = document.createElement('div');
      pieza.className = 'coches-personal coches-personal-' + persona.lado;
      pieza.style.animationDelay = persona.espera + 's';
      pieza.innerHTML = persona.img
        ? '<div class="coches-personal-interior"><img class="coches-personal-img" alt="" draggable="false" src="' + persona.img + '"></div>'
        : svgPersonal(persona.llave);
      destino.appendChild(pieza);
    });
    luego(function () {
      document.documentElement.classList.remove('coches-caos');
      document.documentElement.classList.add('coches-arreglando');
      var velo = destino.querySelector('.coches-polvo-velo');
      if (velo) velo.classList.add('coches-polvo-fuera');
    }, menosMovimiento.matches ? 250 : 950);
    luego(function () { terminar(true); }, menosMovimiento.matches ? 1900 : 2900);
  }

  function arreglar(conPersonal) {
    if (estado === 'reposo') return;
    estado = 'mantenimiento';
    document.documentElement.classList.remove('coches-caos');
    document.documentElement.classList.add('coches-arreglando');
    if (capa) {
      var velo = capa.querySelector('.coches-polvo-velo');
      if (velo) velo.classList.add('coches-polvo-fuera');
    }
    luego(function () { terminar(conPersonal); }, 1100);
  }
  function terminar(anunciarArreglo) {
    limpiarTemporizadores();
    document.documentElement.classList.remove('coches-caos', 'coches-arreglando');
    quitarCapa();
    estado = 'reposo';
    if (anunciarArreglo) anunciar('dado.cochesArreglado');
  }
  function alCambiarTema() {
    if (document.documentElement.dataset.theme !== 'coches' && estado !== 'reposo') {
      terminar(false);
    }
  }
  function pulsarDado() {
    if (document.documentElement.dataset.theme !== 'coches') return;
    if (estado === 'reposo') soltarCoche();
    else if (estado === 'cruce') llamarMantenimiento();
  }

  if (globalThis.DadoTema) {
    globalThis.DadoTema.registrar('coches', {
      etiqueta: 'dado.coches',
      anuncio: function () { return ultimoAnuncio; },
      accion: pulsarDado
    });
  }
  new MutationObserver(alCambiarTema).observe(document.documentElement,
    { attributes: true, attributeFilter: ['data-theme'] });
})();
