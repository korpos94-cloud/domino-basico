/* ============================================================
   TEMA ROCK DE LOS 90 (0.33.0, idea de Petru, 2026-12-30)
   ------------------------------------------------------------
   El tema se elige en Diseño, como los demás. Su dado del
   título declara en el registro de dado-tema.js:

   - Al pulsar el dado, los focos de escenario barren la
     pantalla (ámbar, turquesa y rojo) y caen púas de
     guitarra, como al final de un concierto de club.
   - El sonido es un solo de guitarra eléctrica de Petru
     (0.35.0, sus riffs de Suno en audio.js, 'riff'), pedido
     desde index.html al pulsar el dado, igual que los
     cascabeles en Navidad; respeta el ajuste de sonido.
   - Con «menos movimiento» no hay barrido ni caída: los
     focos se quedan quietos y tenues y las púas posadas
     abajo unos segundos.
   - Lector de pantalla: el anuncio es la clave
     dado.rockLuces, en los seis idiomas.

   Todo es una capa por encima que no captura toques
   (pointer-events: none en .rock90-capa, themes.css): los
   botones siguen funcionando durante el espectáculo y ni la
   mesa ni el menú se encogen. Desde 0.38.0 el concierto
   trae además la guitarra colorida de Petru (pegatina de
   Gemini recortada, en rock-arte.js) con rayos pequeños
   saliendo de ella mientras suena el solo; el tapete y los
   reversos de ficha usan su arte sobrio vía variables CSS.
   ============================================================ */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var dado = document.getElementById('menuDice');
  if (!dado) return;

  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var enEscena = false;
  var temporizador = 0;
  var empezoAhora = false;

  /* Púa de guitarra con su rayo, en los colores del tema. */
  function puaSvg(color) {
    return '<svg viewBox="0 0 40 44" aria-hidden="true" focusable="false">' +
      '<path d="M6 8 Q20 2 34 8 Q33 26 20 41 Q7 26 6 8Z" ' +
      'fill="' + color + '" stroke="#171114" stroke-width="2.4"/>' +
      '<path d="M23 12 L14 27 h6 L17 36 L28 20 h-6 L25 12Z" fill="#171114" fill-opacity=".8"/>' +
      '</svg>';
  }

  function concierto() {
    if (document.documentElement.dataset.theme !== 'rock90') return;
    empezoAhora = false;
    if (enEscena) return;
    enEscena = true;
    empezoAhora = true;
    /* El riff lo toca index.html al oír este aviso, solo al
       empezar: repulsar durante el concierto no lo repite. */
    document.dispatchEvent(new CustomEvent('rock90-sonido'));

    var capa = document.createElement('div');
    capa.className = 'rock90-capa';
    capa.setAttribute('aria-hidden', 'true');

    ['rock90-foco rock90-foco-a', 'rock90-foco rock90-foco-b',
     'rock90-foco rock90-foco-c'].forEach(function (clase) {
      var foco = document.createElement('div');
      foco.className = clase;
      capa.appendChild(foco);
    });

    /* Doce púas repartidas por el ancho, con colores, tamaños
       y esperas distintos; quietas abajo si hay menos
       movimiento (lo decide el CSS, aquí solo se colocan). */
    var colores = ['#f5b301', '#c81e1e', '#2dd4bf', '#fff6e3'];
    for (var i = 0; i < 12; i++) {
      var pua = document.createElement('div');
      pua.className = 'rock90-pua';
      pua.style.left = (4 + i * 8 + (i % 3) * 1.6) + '%';
      var escala = 0.75 + (i % 4) * 0.18;
      pua.style.width = Math.round(26 * escala) + 'px';
      pua.style.height = Math.round(29 * escala) + 'px';
      pua.style.animationDelay = (i * 0.14) + 's';
      if (menosMovimiento.matches) {
        pua.style.transform = 'rotate(' + ((i * 37) % 70 - 35) + 'deg)';
      }
      pua.innerHTML = puaSvg(colores[i % colores.length]);
      capa.appendChild(pua);
    }

    /* Guitarra colorida de Petru con rayos pequeños alrededor,
       mientras suena el solo; quieta con menos movimiento. */
    if (globalThis.ROCK_ARTE && globalThis.ROCK_ARTE.guitarraColor) {
      var guitarra = document.createElement('img');
      guitarra.className = 'rock90-guitarra';
      guitarra.alt = '';
      guitarra.src = globalThis.ROCK_ARTE.guitarraColor;
      capa.appendChild(guitarra);
      var puestos = [[24, 22], [68, 18], [78, 44], [16, 52], [62, 70], [30, 74]];
      puestos.forEach(function (puesto, indice) {
        var rayito = document.createElement('img');
        rayito.className = 'rock90-rayito';
        rayito.alt = '';
        rayito.src = globalThis.ROCK_ARTE.rayoColor;
        rayito.style.left = puesto[0] + '%';
        rayito.style.top = puesto[1] + '%';
        rayito.style.animationDelay = (indice * 0.18) + 's';
        capa.appendChild(rayito);
      });
    }

    document.body.appendChild(capa);
    temporizador = setTimeout(function () {
      capa.remove();
      enEscena = false;
    }, menosMovimiento.matches ? 3400 : 5200);
  }

  /* Si se cambia de tema en mitad del concierto, la capa se
     retira: los focos son del tema Rock, no de los demás. */
  new MutationObserver(function () {
    if (document.documentElement.dataset.theme !== 'rock90' && enEscena) {
      clearTimeout(temporizador);
      var capa = document.querySelector('.rock90-capa');
      if (capa) capa.remove();
      enEscena = false;
    }
  }).observe(document.documentElement,
    { attributes: true, attributeFilter: ['data-theme'] });

  /* El tema declara qué hace su dado; el botón, su nombre y
     el anuncio los gestiona dado-tema.js. */
  if (globalThis.DadoTema) {
    globalThis.DadoTema.registrar('rock90', {
      etiqueta: 'dado.rock90',
      /* Solo se anuncia si el concierto acaba de empezar. */
      anuncio: function () {
        return empezoAhora ? 'dado.rockLuces' : null;
      },
      accion: concierto
    });
  }
})();
