/* ============================================================
   EL DADO DEL TÍTULO ES UN BOTÓN DEL SISTEMA DE TEMAS
   ------------------------------------------------------------
   Patrón reutilizable (idea de Petru, 2026-12-29): el dado
   junto al título no es decoración muerta ni un truco de un
   solo tema. Es un botón siempre, y CADA TEMA DECLARA qué
   hace su dado al pulsarlo:

     DadoTema.registrar('navidad', {
       etiqueta: 'dado.navidad',   // clave i18n: nombre del botón
       anuncio:  'dado.trineo',    // clave i18n: aviso lector pantalla
       accion:   function () { ... }
     });

   - Navidad: bolita de árbol y trineo de Papá Noel
     (registrado desde navidad-fondo.js).
   - Zoo: elefantes que descolocan los botones y, al
     pulsar otra vez, personal de mantenimiento que los
     arregla (registrado desde zoo-tema.js). Su anuncio es
     una función, porque cambia según el paso.
   - Rock de los 90: focos de escenario, púas y riff
     (registrado desde rock90-tema.js).
   - Clásico, Madera y Oscuro: de momento se comportan como
     parte del fondo, con un gesto sutil al pulsar —el dado
     rueda y se asienta con un destello—, sin romper nada.
   - Un tema futuro solo rellena su ficha en el registro:
     etiqueta, anuncio y acción. Si un tema no declara nada,
     manda el gesto por defecto (rodar).

   Para copiar el patrón a otro juego: este archivo tal cual,
   un <button class="menu-dice" id="menuDice"> en el título,
   una región viva <p class="sr-only" id="dadoLive">, las
   claves dado.* en los archivos de idioma y los estilos
   .menu-dice de themes.css. Nada más.

   Accesibilidad: botón de verdad (foco visible, Enter y
   Espacio gratis), nombre en el idioma elegido según el
   tema, anuncio para lector de pantalla y «menos
   movimiento» respetado (sin giro, solo un destello).
   El botón solo captura toques sobre el propio dado.
   ============================================================ */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var dado = document.getElementById('menuDice');
  if (!dado) return;

  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rodando = false;

  /* Gesto por defecto: el dado rueda y se asienta con un
     destello. Es el comportamiento «parte del fondo» de los
     temas sin función especial declarada. */
  function rodar() {
    if (rodando) return;
    rodando = true;
    dado.classList.remove('dado-rodando');
    void dado.offsetWidth; /* reinicia la animación */
    dado.classList.add('dado-rodando');
    setTimeout(function () {
      dado.classList.remove('dado-rodando');
      rodando = false;
    }, menosMovimiento.matches ? 350 : 950);
  }

  /* Registro: una ficha por tema. */
  var registro = {
    clasico: { etiqueta: 'dado.clasico', anuncio: 'dado.rodando', accion: rodar },
    madera:  { etiqueta: 'dado.madera',  anuncio: 'dado.rodando', accion: rodar },
    oscuro:  { etiqueta: 'dado.oscuro',  anuncio: 'dado.rodando', accion: rodar }
    /* navidad y zoo se registran desde sus archivos */
  };

  function temaActual() {
    return document.documentElement.dataset.theme || 'clasico';
  }
  function ficha() {
    return registro[temaActual()] || registro.clasico;
  }
  function traducir(clave) {
    return typeof globalThis.tJuego === 'function' ? globalThis.tJuego(clave) : clave;
  }

  /* El nombre del botón sigue al tema y al idioma: se deja la
     clave en data-i18n-aria-label para que el motor de
     idiomas lo reaplique al cambiar de idioma, y se pone ya
     el texto traducido para el cambio de tema. */
  function ajustarEtiqueta() {
    var clave = ficha().etiqueta;
    dado.setAttribute('data-i18n-aria-label', clave);
    var texto = traducir(clave);
    if (texto !== clave) dado.setAttribute('aria-label', texto);
  }

  function anunciar(clave) {
    var vivo = document.getElementById('dadoLive');
    if (!vivo || !clave) return;
    vivo.textContent = '';
    setTimeout(function () { vivo.textContent = traducir(clave); }, 60);
  }

  dado.addEventListener('click', function () {
    var f = ficha();
    if (typeof f.accion === 'function') f.accion();
    /* El anuncio puede ser una clave o una función que la
       elige tras la acción (Zoo: elefantes o mantenimiento). */
    anunciar(typeof f.anuncio === 'function' ? f.anuncio() : f.anuncio);
  });

  new MutationObserver(ajustarEtiqueta).observe(document.documentElement,
    { attributes: true, attributeFilter: ['data-theme'] });
  ajustarEtiqueta();

  /* API para que cada tema declare su dado. */
  globalThis.DadoTema = {
    registrar: function (tema, declaracion) {
      registro[tema] = declaracion;
      ajustarEtiqueta();
    },
    rodar: rodar,
    anunciar: anunciar
  };
})();
