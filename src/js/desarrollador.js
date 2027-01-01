/* ============================================================
   desarrollador.js — Botón «Buscar versión nueva» (0.43.1)
   ------------------------------------------------------------
   Botón circular discreto junto al dado del título en la
   pantalla principal y sección «Desarrollador» al final de
   Ajustes (con la versión actual), pensados para cuando el
   teléfono se queda con una copia vieja del juego:
   pide al service worker que busque actualización, borra la
   Cache Storage de este origen, desregistra el service
   worker y recarga con una dirección con marca de tiempo
   para saltarse también la caché HTTP. Al recargar, app.js
   registra el service worker otra vez y el juego se
   descarga entero de nuevo, ya en la versión más nueva que
   haya publicada.

   IMPORTANTE: no toca localStorage. La partida guardada,
   los ajustes y las estadísticas viven ahí y se conservan
   tal cual; solo se borra la copia de los archivos.

   Pieza temporal y separable: para quitarla del todo basta
   1) borrar este archivo,
   2) borrar los dos bloques «DESARROLLADOR» de index.html
      (el botón circular junto al dado del título y la
      sección de Ajustes) y su etiqueta <script> al final,
   3) borrar su línea de ASSETS_TO_CACHE en
      service-worker.js,
   4) opcional: borrar las claves «desarrollador.*» de los
      seis archivos de src/idiomas/.
   Nada más del juego depende de este módulo: es un script
   clásico con defer, como dado-tema.js, y solo usa el
   traductor global (tJuego de i18n.js) si está.
   ============================================================ */

(function () {
  'use strict';

  // Respaldo en español por si el traductor aún no estuviera
  // (no debería pasar: al pulsar, el juego ya arrancó).
  var RESPALDO = {
    'desarrollador.confirmarTitulo': '¿Buscar versión nueva?',
    'desarrollador.confirmarTexto':
      'Se borrará la copia guardada del juego en este teléfono y se descargará de nuevo, por si hay una versión más nueva. Tu partida guardada, tus ajustes y tus estadísticas no se borran: se conservan. Hace falta conexión a internet.',
    'desarrollador.confirmarBoton': 'Sí, buscar versión nueva',
    'desarrollador.buscando': 'Buscando…',
    'confirmar.cancelar': 'Cancelar'
  };

  function texto(clave) {
    if (typeof globalThis.tJuego === 'function') {
      var traducido = globalThis.tJuego(clave);
      if (traducido && traducido !== clave) return traducido;
    }
    return RESPALDO[clave] || clave;
  }

  /* El trabajo de verdad. Cada paso va protegido: si uno
     falla (p. ej. no hay service worker), se sigue con los
     demás y se recarga igual. localStorage ni se mira. */
  async function buscarVersionNueva() {
    var registros = [];
    try {
      if ('serviceWorker' in navigator) {
        registros = await navigator.serviceWorker.getRegistrations();
        // Primero se le pide buscar actualización: si hay
        // versión nueva, el navegador la instala (y app.js
        // puede recargar solo al cambiar el controlador).
        await Promise.all(
          registros.map(function (registro) {
            return registro.update().catch(function () {});
          })
        );
      }
    } catch (e) { /* sin service worker se sigue igual */ }

    try {
      // Cache Storage es por origen: caches.keys() solo ve
      // las cachés de esta página, nunca las de otros sitios.
      if ('caches' in window) {
        var nombres = await caches.keys();
        await Promise.all(
          nombres.map(function (nombre) {
            return caches.delete(nombre).catch(function () {});
          })
        );
      }
    } catch (e) { /* si no se puede borrar, la recarga sigue */ }

    try {
      await Promise.all(
        registros.map(function (registro) {
          return registro.unregister().catch(function () {});
        })
      );
    } catch (e) { /* idem */ }

    // Recarga con marca de tiempo: la dirección nueva no
    // está en ninguna caché HTTP, así que index.html y todo
    // lo demás vienen frescos del servidor.
    var url = new URL(window.location.href);
    url.searchParams.set('actualizar', String(Date.now()));
    window.location.replace(url.toString());
  }

  /* Diálogo de confirmación propio (no usa el modal del
     juego, para que el módulo se pueda quitar sin tocar
     nada más). Los estilos van dentro del módulo por la
     misma razón y usan las variables del tema si existen. */
  function abrirConfirmacion(boton) {
    if (document.getElementById('desarrolladorConfirmar')) return;

    var estilo = document.createElement('style');
    estilo.id = 'desarrolladorEstilo';
    estilo.textContent =
      '.desarrollador-fondo{position:fixed;inset:0;z-index:9999;' +
      'background:rgba(0,0,0,.55);display:flex;align-items:center;' +
      'justify-content:center;padding:20px;box-sizing:border-box}' +
      '.desarrollador-caja{background:rgba(var(--card-rgb,30,41,59),.98);' +
      'color:var(--text-primary,#f1f5f9);border:1px solid ' +
      'rgba(var(--accent-rgb,148,163,184),.45);border-radius:14px;' +
      'max-width:420px;width:100%;padding:20px;box-sizing:border-box;' +
      'font:inherit;line-height:1.5}' +
      '.desarrollador-caja h2{margin:0 0 10px;font-size:1.1rem}' +
      '.desarrollador-caja p{margin:0 0 18px}' +
      '.desarrollador-botones{display:flex;flex-direction:column;gap:10px}';
    document.head.appendChild(estilo);

    var fondo = document.createElement('div');
    fondo.id = 'desarrolladorConfirmar';
    fondo.className = 'desarrollador-fondo';

    var caja = document.createElement('div');
    caja.className = 'desarrollador-caja';
    caja.setAttribute('role', 'alertdialog');
    caja.setAttribute('aria-modal', 'true');
    caja.setAttribute('aria-labelledby', 'desarrolladorTitulo');
    caja.setAttribute('aria-describedby', 'desarrolladorTexto');

    var titulo = document.createElement('h2');
    titulo.id = 'desarrolladorTitulo';
    titulo.textContent = texto('desarrollador.confirmarTitulo');

    var parrafo = document.createElement('p');
    parrafo.id = 'desarrolladorTexto';
    parrafo.textContent = texto('desarrollador.confirmarTexto');

    var botones = document.createElement('div');
    botones.className = 'desarrollador-botones';

    var btnConfirmar = document.createElement('button');
    btnConfirmar.type = 'button';
    btnConfirmar.className = 'menu-btn';
    btnConfirmar.id = 'btnDesarrolladorConfirmar';
    btnConfirmar.textContent = texto('desarrollador.confirmarBoton');

    var btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'menu-btn';
    btnCancelar.id = 'btnDesarrolladorCancelar';
    btnCancelar.textContent = texto('confirmar.cancelar');

    function cerrar() {
      fondo.remove();
      estilo.remove();
      document.removeEventListener('keydown', alPulsarTecla, true);
      if (boton) boton.focus();
    }
    function alPulsarTecla(evento) {
      if (evento.key === 'Escape') cerrar();
    }

    btnCancelar.addEventListener('click', cerrar);
    fondo.addEventListener('click', function (evento) {
      if (evento.target === fondo) cerrar();
    });
    document.addEventListener('keydown', alPulsarTecla, true);

    btnConfirmar.addEventListener('click', function () {
      btnConfirmar.disabled = true;
      btnCancelar.disabled = true;
      btnConfirmar.textContent = texto('desarrollador.buscando');
      buscarVersionNueva();
    });

    botones.appendChild(btnConfirmar);
    botones.appendChild(btnCancelar);
    caja.appendChild(titulo);
    caja.appendChild(parrafo);
    caja.appendChild(botones);
    fondo.appendChild(caja);
    document.body.appendChild(fondo);
    // El foco va a Cancelar: la acción segura por defecto.
    btnCancelar.focus();
  }

  /* Estilo del botón circular junto al dado del título:
     pequeño y discreto, sin encoger el menú (va en la misma
     línea del título). Lo inyecta el módulo para que al
     retirarlo no quede CSS suelto en los archivos de temas. */
  function ponerEstiloTitulo() {
    if (document.getElementById('desarrolladorEstiloTitulo')) return;
    var estilo = document.createElement('style');
    estilo.id = 'desarrolladorEstiloTitulo';
    estilo.textContent =
      '.desarrollador-refrescar{display:inline-flex;align-items:center;' +
      'justify-content:center;width:1.05em;height:1.05em;min-width:32px;' +
      'min-height:32px;margin-left:.35em;padding:0;border-radius:50%;' +
      'border:1.5px solid rgba(var(--accent-rgb,148,163,184),.55);' +
      'background:rgba(var(--overlay-rgb,15,23,42),.35);' +
      'color:var(--text-muted,#cbd5e1);cursor:pointer;vertical-align:middle;' +
      'transition:transform .2s ease,color .2s ease,border-color .2s ease;' +
      '-webkit-tap-highlight-color:transparent}' +
      '.desarrollador-refrescar svg{width:62%;height:62%;display:block}' +
      '.desarrollador-refrescar:hover{transform:rotate(40deg);' +
      'color:var(--text-primary,#f8fafc);' +
      'border-color:rgba(var(--accent-rgb,148,163,184),.9)}' +
      '.desarrollador-refrescar:active{transform:rotate(40deg) scale(.92)}' +
      '.desarrollador-refrescar:focus-visible{outline:3px solid ' +
      'var(--accent-soft,#fbbf24);outline-offset:3px}' +
      '@media (prefers-reduced-motion: reduce){' +
      '.desarrollador-refrescar{transition:none}' +
      '.desarrollador-refrescar:hover,.desarrollador-refrescar:active' +
      '{transform:none}}';
    document.head.appendChild(estilo);
  }

  function conectar() {
    ponerEstiloTitulo();
    // Los dos botones hacen lo mismo: el circular del título
    // (pantalla principal) y el de la sección de Ajustes.
    ['btnBuscarVersionTitulo', 'btnBuscarVersion'].forEach(function (id) {
      var boton = document.getElementById(id);
      if (!boton || boton.dataset.desarrolladorConectado) return;
      boton.dataset.desarrolladorConectado = '1';
      boton.addEventListener('click', function () {
        abrirConfirmacion(boton);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', conectar);
  } else {
    conectar();
  }

  // Para depurar/probar desde la consola.
  globalThis.DesarrolladorDomino = { buscarVersionNueva: buscarVersionNueva };
})();
