/* ============================================================
   version.js — LA VERSIÓN DEL JUEGO (única fuente)
   ------------------------------------------------------------
   VERSION es la versión visible, en pequeño en la esquina
   inferior derecha, con el sistema serio de tres números:
     0.x.y  antes de la primera publicación pública
     1.0.0  primera publicación pública (itch.io)
     1.1.0  funciones nuevas (sube el número del medio)
     1.1.1  correcciones (sube el último número)
     2.0.0  cambios grandes que rompen lo anterior
   El historial y la explicación completa están en CHANGELOG.md.

   CACHE_BUILD es otra cosa: un contador interno, invisible,
   que solo sirve para renovar la memoria sin conexión en cada
   subida. Súbelo SIEMPRE que publiques cualquier cambio, aunque
   la versión visible no cambie: así el teléfono descarga el
   juego nuevo entero y nunca mezcla archivos viejos y nuevos.
   ============================================================ */

(function () {
  'use strict';

  var VERSION = '0.30.11';
  var CACHE_BUILD = 56;
  globalThis.VERSION_JUEGO = VERSION;
  globalThis.CACHE_BUILD_JUEGO = CACHE_BUILD;

  // En la memoria sin conexión no hay pantalla: solo se
  // necesitan los números. En la página se pone el indicador.
  if (typeof document === 'undefined' || !document.body) return;
  if (document.getElementById('version-juego')) return;

  var indicador = document.createElement('div');
  indicador.id = 'version-juego';
  indicador.className = 'version-juego';
  indicador.setAttribute('role', 'note');
  // El nombre para el lector de pantalla sale de los archivos
  // de idioma («Versión {numero}», con caída al español); el
  // texto de aquí es el respaldo hasta que se apliquen.
  indicador.setAttribute('data-i18n-aria-label', 'version.etiqueta');
  indicador.setAttribute('aria-label', 'Versión ' + VERSION);
  indicador.textContent = 'v' + VERSION;
  document.body.appendChild(indicador);
})();
