/* ============================================================
   TEMA ZOO (0.32.0, idea de Petru, 2026-12-30)
   ------------------------------------------------------------
   El tema se elige en Diseño, como los demás. Su dado del
   título declara en el registro de dado-tema.js:

   - Primera vez que se activa el tema y se ve el Inicio,
     una flecha con «¡Toca el dado!» apunta al dado. Solo
     sale esa primera vez (queda guardado en el teléfono) y
     desaparece al pulsar el dado.
   - Al pulsar el dado, unos elefantes cruzan la pantalla
     levantando polvo: los botones quedan descolocados y
     alguno «roto» (grieta dibujada), pero siguen
     funcionando, para no atrapar a nadie. A los pocos
     segundos todo vuelve a su sitio solo.
   - Si se pulsa el dado otra vez durante el caos, viene el
     personal de mantenimiento (caja de herramientas y
     llave inglesa), barre el polvo y endereza los botones.
   - Con «menos movimiento» no hay cruce ni temblor: los
     elefantes aparecen quietos abajo, el polvo es mínimo y
     los botones solo se tuercen un poco.
   - Lector de pantalla: cada paso se anuncia con las claves
     dado.elefantes / dado.mantenimiento / dado.zooArreglado.
   - Sonido: se pide a partida.js con el evento «zoo-sonido»
     (elefantes / mantenimiento), que respeta sonido sí/no.

   Los elefantes y el personal de mantenimiento son las
   ilustraciones de Gemini de Petru (biblioteca común),
   como piezas enteras que se mueven; si el arte no llegó
   (sin conexión y tema nunca abierto), quedan los dibujos
   por código (SVG) de la 0.32.0. Sin encoger la mesa ni
   el menú, todo es capa por encima que no captura toques
   (pointer-events: none), salvo el propio dado.
   ============================================================ */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var dado = document.getElementById('menuDice');
  if (!dado) return;

  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var CLAVE_FLECHA = 'domino_zoo_flecha_vista_v1';
  var estado = 'reposo'; /* reposo | caos | mantenimiento */
  var capa = null;
  var temporizadorAuto = 0;
  var temporizadores = [];
  var cruces = 0; /* alterna el sentido de la manada */
  var ultimoAnuncio = 'dado.elefantes';
  var flecha = null;
  var flechaVistaSesion = false;

  function traducir(clave) {
    return typeof globalThis.tJuego === 'function' ? globalThis.tJuego(clave) : clave;
  }
  function anunciar(clave) {
    if (globalThis.DadoTema) globalThis.DadoTema.anunciar(clave);
  }
  function sonido(nombre) {
    document.dispatchEvent(new CustomEvent('zoo-sonido', { detail: nombre }));
  }
  function luego(fn, ms) {
    temporizadores.push(setTimeout(fn, ms));
  }
  function limpiarTemporizadores() {
    temporizadores.forEach(clearTimeout);
    temporizadores = [];
    if (temporizadorAuto) clearTimeout(temporizadorAuto);
    temporizadorAuto = 0;
  }

  /* ---------- Dibujos por código ---------- */

  /* Elefante de perfil mirando a la derecha, con manta de
     colores (lunares, no solo color) como en un zoo. La
     oreja, la trompa y las patas se mueven por CSS. */
  function svgElefante(manta, lunares) {
    return '<svg viewBox="0 0 230 155" aria-hidden="true" focusable="false">' +
      '<path d="M42 62 q-14 22 -8 44" fill="none" stroke="#6b7a8d" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="33" cy="110" r="6" fill="#54636f"/>' +
      '<g fill="#7d8ca3">' +
      '<rect class="zoo-pata zoo-pata-a" x="58" y="98" width="19" height="46" rx="8"/>' +
      '<rect class="zoo-pata zoo-pata-b" x="88" y="100" width="19" height="44" rx="8"/>' +
      '<rect class="zoo-pata zoo-pata-b" x="128" y="100" width="19" height="44" rx="8"/>' +
      '<rect class="zoo-pata zoo-pata-a" x="154" y="98" width="19" height="46" rx="8"/>' +
      '</g>' +
      '<g fill="#f3ead8">' +
      '<circle cx="63" cy="141" r="3.4"/><circle cx="72" cy="141" r="3.4"/>' +
      '<circle cx="159" cy="141" r="3.4"/><circle cx="168" cy="141" r="3.4"/>' +
      '</g>' +
      '<ellipse cx="108" cy="72" rx="66" ry="44" fill="#93a5bb"/>' +
      '<ellipse cx="104" cy="88" rx="56" ry="30" fill="#8698ae"/>' +
      '<path d="M74 34 h66 l8 34 q-41 12 -82 0 Z" fill="' + manta + '"/>' +
      '<g fill="' + lunares + '">' +
      '<circle cx="92" cy="48" r="5"/><circle cx="112" cy="54" r="5"/>' +
      '<circle cx="128" cy="44" r="4"/><circle cx="102" cy="64" r="4"/>' +
      '</g>' +
      '<path d="M74 34 h66" stroke="#f3ead8" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="172" cy="60" r="36" fill="#93a5bb"/>' +
      '<path class="zoo-oreja" d="M150 30 q-30 4 -30 34 q0 30 28 34 q14 -34 2 -68Z" fill="#72859c"/>' +
      '<path d="M146 42 q-16 4 -16 22 q0 18 15 22 q8 -22 1 -44Z" fill="#a7b8ca"/>' +
      '<path class="zoo-trompa" d="M198 66 q16 8 14 34 q-2 22 -14 30" fill="none" stroke="#93a5bb" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="M186 92 q12 10 10 22 q-10 -2 -16 -12Z" fill="#fff8e7"/>' +
      '<circle cx="180" cy="54" r="4.6" fill="#26302b"/>' +
      '<circle cx="181.6" cy="52.4" r="1.5" fill="#ffffff"/>' +
      '<path d="M166 40 q8 -6 16 -2" fill="none" stroke="#72859c" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* Personal de mantenimiento: gorra, chaleco con banda
     reflectante (símbolo, no solo color) y escoba o llave. */
  function svgPersonal(herramienta, piel, gorra) {
    var util = herramienta === 'escoba'
      ? '<path d="M66 78 L84 128" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M74 124 l18 4 l-4 18 q-12 2 -20 -6Z" fill="#d9a441"/>' +
        '<path d="M78 128 l-2 14 M86 130 l0 14" stroke="#b9822e" stroke-width="3" stroke-linecap="round"/>'
      : '<path d="M64 84 l16 -14" stroke="#5b6b7a" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="84" cy="66" r="9" fill="none" stroke="#5b6b7a" stroke-width="6"/>';
    return '<svg viewBox="0 0 100 155" aria-hidden="true" focusable="false">' +
      '<rect class="zoo-pierna zoo-pierna-a" x="34" y="104" width="13" height="42" rx="6" fill="#3d5a73"/>' +
      '<rect class="zoo-pierna zoo-pierna-b" x="53" y="104" width="13" height="42" rx="6" fill="#33506a"/>' +
      '<ellipse cx="40" cy="148" rx="10" ry="5" fill="#26302b"/>' +
      '<ellipse cx="60" cy="148" rx="10" ry="5" fill="#26302b"/>' +
      '<path d="M30 58 q20 -10 40 0 l4 50 h-48Z" fill="#e07b2a"/>' +
      '<path d="M27 84 h46" stroke="#f7e8b0" stroke-width="7"/>' +
      '<path d="M50 52 v56" stroke="#b85c14" stroke-width="4"/>' +
      '<path d="M32 62 q-14 14 -10 30" fill="none" stroke="' + piel + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M68 62 q12 10 8 24" fill="none" stroke="' + piel + '" stroke-width="11" stroke-linecap="round"/>' +
      util +
      '<circle cx="50" cy="36" r="17" fill="' + piel + '"/>' +
      '<path d="M32 34 a18 14 0 0 1 36 0Z" fill="' + gorra + '"/>' +
      '<rect x="58" y="30" width="20" height="6" rx="3" fill="' + gorra + '"/>' +
      '<circle cx="57" cy="38" r="2.6" fill="#26302b"/>' +
      '<path d="M54 47 q5 4 10 0" fill="none" stroke="#26302b" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- Flecha de la primera vez ---------- */

  function flechaYaVista() {
    if (flechaVistaSesion) return true;
    try {
      return window.localStorage.getItem(CLAVE_FLECHA) === '1';
    } catch (e) {
      return false;
    }
  }
  function marcarFlechaVista() {
    flechaVistaSesion = true;
    try {
      window.localStorage.setItem(CLAVE_FLECHA, '1');
    } catch (e) { /* sin almacenamiento: vale la sesión */ }
  }
  function enInicioZoo() {
    if (document.documentElement.dataset.theme !== 'zoo') return false;
    var menu = document.getElementById('menuScreen');
    var inicio = document.getElementById('seccionInicio');
    return !!menu && !menu.classList.contains('hidden') &&
      !!inicio && !inicio.classList.contains('hidden');
  }
  function crearFlecha() {
    if (flecha) return flecha;
    var titulo = document.querySelector('.menu-title');
    if (!titulo) return null;
    flecha = document.createElement('span');
    flecha.className = 'zoo-flecha';
    flecha.setAttribute('aria-hidden', 'true');
    flecha.innerHTML =
      '<svg viewBox="0 0 90 56" aria-hidden="true" focusable="false">' +
      '<path d="M84 8 Q40 2 22 34" fill="none" stroke="#f2c94c" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M10 22 L22 40 L38 26" fill="none" stroke="#f2c94c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg><span class="zoo-flecha-texto"></span>';
    titulo.appendChild(flecha);
    return flecha;
  }
  function revisarFlecha() {
    var mostrar = enInicioZoo() && !flechaYaVista() && estado === 'reposo';
    if (!mostrar) {
      if (flecha) flecha.classList.remove('zoo-flecha-visible');
      return;
    }
    var f = crearFlecha();
    if (!f) return;
    var texto = f.querySelector('.zoo-flecha-texto');
    if (texto) texto.textContent = traducir('zoo.tocaDado');
    if (!f.classList.contains('zoo-flecha-visible')) {
      f.classList.add('zoo-flecha-visible');
      anunciar('zoo.tocaDado');
    }
  }
  function ocultarFlecha() {
    marcarFlechaVista();
    if (flecha) flecha.classList.remove('zoo-flecha-visible');
  }

  /* ---------- Caos y mantenimiento ---------- */

  function crearCapa() {
    quitarCapa();
    capa = document.createElement('div');
    capa.className = 'zoo-capa' + (menosMovimiento.matches ? ' zoo-capa-quieta' : '');
    capa.setAttribute('aria-hidden', 'true');
    document.body.appendChild(capa);
    return capa;
  }
  function quitarCapa() {
    if (capa) capa.remove();
    capa = null;
  }
  function ponerPolvo(destino, cantidad) {
    var velo = document.createElement('div');
    velo.className = 'zoo-polvo-velo';
    destino.appendChild(velo);
    for (var i = 0; i < cantidad; i++) {
      var nube = document.createElement('span');
      nube.className = 'zoo-polvo';
      nube.style.left = (4 + Math.random() * 88) + '%';
      nube.style.top = (18 + Math.random() * 68) + '%';
      var tam = 90 + Math.random() * 190;
      nube.style.width = tam + 'px';
      nube.style.height = (tam * 0.62) + 'px';
      nube.style.animationDelay = (Math.random() * 1.6) + 's';
      nube.style.animationDuration = (2.6 + Math.random() * 2.2) + 's';
      destino.appendChild(nube);
    }
  }

  function soltarElefantes() {
    estado = 'caos';
    ultimoAnuncio = 'dado.elefantes';
    ocultarFlecha();
    sonido('elefantes');
    var destino = crearCapa();
    ponerPolvo(destino, menosMovimiento.matches ? 5 : 16);
    var haciaDerecha = cruces % 2 === 0;
    cruces++;
    /* Elefantes de la biblioteca (Gemini) como piezas enteras
       que cruzan balanceándose; si el arte no llegó (sin
       conexión y tema nunca abierto), quedan los dibujados
       por código de la 0.32.0. */
    var arte = globalThis.ZOO_ARTE || {};
    var manada = [
      { img: arte.elefanteGrande, manta: '#c94f4f', lunares: '#ffe9a8', ancho: 46, alto: 34, dur: 5.4, espera: 0 },
      { img: arte.elefanteMediano, manta: '#2e7d6b', lunares: '#ffffff', ancho: 34, alto: 58, dur: 4.7, espera: 0.55 },
      { img: arte.elefantePequeno, manta: '#7a5ba6', lunares: '#ffe9a8', ancho: 26, alto: 76, dur: 4.1, espera: 1.05 }
    ];
    manada.forEach(function (elefante) {
      var pieza = document.createElement('div');
      pieza.className = 'zoo-elefante' + (haciaDerecha ? '' : ' zoo-inverso');
      pieza.style.width = 'min(' + elefante.ancho + 'vw, ' + (elefante.ancho * 9) + 'px)';
      pieza.style.top = elefante.alto + 'vh';
      pieza.style.animationDuration = elefante.dur + 's';
      pieza.style.animationDelay = elefante.espera + 's';
      pieza.innerHTML = '<div class="zoo-elefante-interior">' +
        (elefante.img
          ? '<img class="zoo-elefante-img" alt="" draggable="false" src="' + elefante.img + '">'
          : svgElefante(elefante.manta, elefante.lunares)) + '</div>';
      destino.appendChild(pieza);
    });
    /* Los botones se descolocan cuando la manada ya entró. */
    luego(function () {
      document.documentElement.classList.add('zoo-caos');
    }, menosMovimiento.matches ? 60 : 650);
    /* Y todo vuelve a su sitio solo a los pocos segundos. */
    temporizadorAuto = setTimeout(function () {
      arreglar(false);
    }, menosMovimiento.matches ? 4200 : 6800);
  }

  function llamarMantenimiento() {
    estado = 'mantenimiento';
    ultimoAnuncio = 'dado.mantenimiento';
    sonido('mantenimiento');
    if (temporizadorAuto) clearTimeout(temporizadorAuto);
    temporizadorAuto = 0;
    var destino = capa || crearCapa();
    var arte = globalThis.ZOO_ARTE || {};
    var equipo = [
      { util: 'escoba', img: arte.mantenimientoCaja, piel: '#c98a5a', gorra: '#2e7d6b', lado: 'izquierda', espera: 0 },
      { util: 'llave', img: arte.mantenimientoLlave, piel: '#8a5a3b', gorra: '#c94f4f', lado: 'derecha', espera: 0.35 }
    ];
    equipo.forEach(function (persona) {
      var pieza = document.createElement('div');
      pieza.className = 'zoo-personal zoo-personal-' + persona.lado;
      pieza.style.animationDelay = persona.espera + 's';
      pieza.innerHTML = persona.img
        ? '<div class="zoo-personal-interior"><img class="zoo-personal-img" alt="" draggable="false" src="' + persona.img + '"></div>'
        : svgPersonal(persona.util, persona.piel, persona.gorra);
      destino.appendChild(pieza);
    });
    /* Barren y enderezan: el caos se retira con ellos dentro. */
    luego(function () {
      document.documentElement.classList.remove('zoo-caos');
      document.documentElement.classList.add('zoo-arreglando');
      var velo = destino.querySelector('.zoo-polvo-velo');
      if (velo) velo.classList.add('zoo-polvo-fuera');
    }, menosMovimiento.matches ? 250 : 950);
    luego(function () { terminar(true); }, menosMovimiento.matches ? 1900 : 2900);
  }

  function arreglar(conPersonal) {
    if (estado === 'reposo') return;
    estado = 'mantenimiento';
    document.documentElement.classList.remove('zoo-caos');
    document.documentElement.classList.add('zoo-arreglando');
    if (capa) {
      var velo = capa.querySelector('.zoo-polvo-velo');
      if (velo) velo.classList.add('zoo-polvo-fuera');
    }
    luego(function () { terminar(conPersonal); }, 1100);
  }

  function terminar(anunciarArreglo) {
    limpiarTemporizadores();
    document.documentElement.classList.remove('zoo-caos', 'zoo-arreglando');
    quitarCapa();
    estado = 'reposo';
    if (anunciarArreglo) anunciar('dado.zooArreglado');
    revisarFlecha();
  }

  /* Si se cambia de tema en mitad del caos, todo se limpia
     al momento: ningún botón queda torcido en otro tema. */
  function alCambiarTema() {
    if (document.documentElement.dataset.theme !== 'zoo' && estado !== 'reposo') {
      terminar(false);
    }
    revisarFlecha();
  }

  function pulsarDado() {
    if (document.documentElement.dataset.theme !== 'zoo') return;
    if (estado === 'reposo') soltarElefantes();
    else if (estado === 'caos') llamarMantenimiento();
    /* durante el mantenimiento, el dado no hace nada más */
  }

  if (globalThis.DadoTema) {
    globalThis.DadoTema.registrar('zoo', {
      etiqueta: 'dado.zoo',
      anuncio: function () { return ultimoAnuncio; },
      accion: pulsarDado
    });
  }

  new MutationObserver(alCambiarTema).observe(document.documentElement,
    { attributes: true, attributeFilter: ['data-theme', 'lang'] });
  var inicio = document.getElementById('seccionInicio');
  if (inicio) {
    new MutationObserver(revisarFlecha).observe(inicio,
      { attributes: true, attributeFilter: ['class'] });
  }
  var menu = document.getElementById('menuScreen');
  if (menu) {
    new MutationObserver(revisarFlecha).observe(menu,
      { attributes: true, attributeFilter: ['class'] });
  }
  if (menosMovimiento.addEventListener) {
    menosMovimiento.addEventListener('change', revisarFlecha);
  }
  /* Al cambiar de idioma (atributo lang), el texto sigue. */
  revisarFlecha();
})();
