/* ========================================
   SERVICE WORKER - PWA OFFLINE SUPPORT
   Cache First, Network Fallback Strategy
   ======================================== */

// v21: paso 1 y paso 2 juntos. Terreno para idiomas y variantes
// (textos en src/idiomas/, solo español completo por ahora;
// reglas como configuración en src/js/reglas.js) y rediseño de
// pantalla: mesa grande, pozo en la esquina, robo con frase y
// botón grande, barajado desactivable y panel de fin de mano.
// Antes v19: la máquina roba de una en una con pausa y mensaje, y
// las fichas vuelan del pozo a la mano y de la mano a la mesa.
// Cada versión se precarga entera para que el teléfono no mezcle
// archivos de dos versiones.
// La versión vive en src/js/version.js (única fuente):
// de ahí salen el indicador de la esquina y este nombre
// de caché. Para publicar un arreglo, basta subir ese
// número; el navegador detecta el cambio del archivo
// importado y descarga la versión nueva entera.
importScripts('./src/js/version.js');
const CACHE_NAME = 'domino-cache-b' + globalThis.CACHE_BUILD_JUEGO;
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './icons/maskable-512.svg',
  './src/css/themes.css',
  './src/css/partida.css',
  './src/css/menu.css',
  './src/css/ajustes.css',
  './src/css/tiles.css',
  './src/css/tiles-states.css',
  './src/css/estadisticas.css',
  './src/css/pista-deshacer.css',
  './src/css/guiada.css',
  './src/idiomas/es.js',
  './src/idiomas/en.js',
  './src/idiomas/fr.js',
  './src/idiomas/ro.js',
  './src/idiomas/pt.js',
  './src/idiomas/it.js',
  './src/js/version.js',
  './src/js/dado-tema.js',
  './src/js/navidad-fondo.js',
  './src/js/rock-arte.js',
  './src/js/rock90-tema.js',
  './src/js/zoo-tema.js',
  './src/js/trineo-imagen.js',
  './src/js/i18n.js',
  './src/js/reglas.js',
  './src/js/game.js',
  './src/js/save.js',
  './src/js/estadisticas.js',
  './src/js/board.js',
  './src/js/tiles.js',
  './src/js/render.js',
  './src/js/ui.js',
  './src/js/drag.js',
  './src/js/pista.js',
  './src/js/deshacer.js',
  './src/js/snake-layout.js',
  './src/js/ai.js',
  './src/js/audio.js',
  './src/js/tonos-audio.js',
  './src/js/rock-audio.js',
  './src/js/riffs-audio.js',
  './src/js/zoo-audio.js',
  './src/js/navidad-audio.js',
  './src/js/confetti.js',
  './src/js/guiada.js',
  './src/js/ajustes.js',
  './src/js/menu.js',
  './src/js/partida.js',
  './src/js/app.js'
];

// Instalación del Service Worker
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Instalando...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        console.log('[Service Worker] Cacheando archivos del juego');
        // cache:'reload' salta la caché HTTP del navegador: sin
        // esto, la precarga de la versión nueva podía guardar un
        // CSS o un JS viejo que el navegador aún tuviera en su
        // caché HTTP, mezclando versiones dentro de la misma
        // memoria. Si un archivo falla, la instalación entera
        // falla y se reintenta en la próxima visita.
        await Promise.all(
          ASSETS_TO_CACHE.map(async (url) => {
            const response = await fetch(url, { cache: 'reload' });
            if (!response || !response.ok) {
              throw new Error(`No se pudo precargar ${url}`);
            }
            await cache.put(url, response);
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Instalación completa');
        return self.skipWaiting();
      })
      // Sin catch: si un archivo falla, la instalación debe fallar y
      // reintentarse en la próxima visita, no activarse sin precache.
  );
});

// Activación del Service Worker
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activando...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            // Solo las cachés de este juego: el origen github.io se
            // comparte con otros proyectos y no hay que borrar las suyas.
            if (cacheName.startsWith('domino-cache-') && cacheName !== CACHE_NAME) {
              console.log('[Service Worker] Eliminando caché antigua:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Activación completa');
        return self.clients.claim();
      })
  );
});

// Interceptar peticiones de red
self.addEventListener('fetch', (event) => {
  // Ignorar peticiones que no sean HTTP/HTTPS
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    // ignoreSearch: los atajos (?action=new...) deben casar con el
    // index.html cacheado también sin conexión.
    caches.match(event.request, { ignoreSearch: true })
      .then((cachedResponse) => {
        if (cachedResponse) {
          // Caché primero SIN actualizar en segundo plano: mezclar
          // archivos de dos versiones (index nuevo con game.js viejo)
          // es justo el tipo de fallo que queremos evitar. La versión
          // nueva llega entera al subir CACHE_NAME, porque el precache
          // de la instalación es atómico.
          return cachedResponse;
        }

        // Navegación sin casar: servir la página principal cacheada
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html', { ignoreSearch: true })
            .then((shell) => shell || fetch(event.request));
        }

        return fetch(event.request)
          .then((response) => {
            // Cachear respuesta válida (p. ej. la fuente externa)
            if (response && response.status === 200 && response.type !== 'error') {
              const responseToCache = response.clone();
              caches.open(CACHE_NAME)
                .then((cache) => cache.put(event.request, responseToCache));
            }
            return response;
          })
          .catch((error) => {
            console.error('[Service Worker] Error de red:', error);
            return new Response('Sin conexión', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});

// Manejo de mensajes desde el cliente
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.delete(CACHE_NAME).then(() => {
      console.log('[Service Worker] Caché eliminada');
      event.ports?.[0]?.postMessage({ success: true });
    });
  }
});

// Sincronización en background (opcional)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-scores') {
    event.waitUntil(
      // Sincronizar puntuaciones cuando vuelva la conexión
      console.log('[Service Worker] Sincronizando datos...')
    );
  }
});

console.log('[Service Worker] Registrado correctamente');
