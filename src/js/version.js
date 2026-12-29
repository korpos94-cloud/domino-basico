/* ============================================================
   version.js — LA VERSIÓN DEL JUEGO (única fuente)
   ------------------------------------------------------------
   Este número es el que se ve en pequeño en la esquina
   inferior derecha (por ejemplo «v7») y también el de la memoria sin
   conexión: service-worker.js importa este archivo y forma
   el nombre de su caché con él.

   Para publicar cualquier arreglo futuro, sube SOLO este
   número (por ejemplo v7 → v8). No hay que tocar el indicador ni
   el nombre de la caché a mano: ambos salen de aquí, y el
   navegador detecta el cambio de este archivo importado
   como una versión nueva del juego entero.
   ============================================================ */

(function () {
  'use strict';

  var VERSION = 25;
  globalThis.VERSION_JUEGO = VERSION;

  // En la memoria sin conexión no hay pantalla: solo se
  // necesita el número. En la página se pone el indicador.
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
