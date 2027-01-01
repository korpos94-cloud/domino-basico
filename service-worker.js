/* ========================================
   SERVICE WORKER - PWA OFFLINE SUPPORT
   Núcleo precargado + temas e idiomas bajo demanda
   ======================================== */

// Hasta la 0.40.0 cada versión se precargaba entera: casi
// 3 MB con la música y el arte de temas que quizá no se
// abrieran nunca. Desde la 0.41.0 (tanda B del plan de
// optimización) la precarga atómica es solo el NÚCLEO
// (reglas, mesa, español de reserva, temas sin arte propio)
// y cada tema pesado (Navidad, Zoo, Rock) y cada idioma
// tiene su propia caché, que se llena la primera vez que se
// abre ese tema o se elige ese idioma.
//
// La garantía de siempre se conserva: todas las cachés
// llevan el CACHE_BUILD de la versión en el nombre, al
// activar se borran las de versiones anteriores y cada
// archivo se sirve solo desde la caché que le toca en esta
// versión. Nunca se mezclan archivos de dos versiones: un
// tema o idioma guardado por una versión vieja no se
// reutiliza, se vuelve a traer con la nueva.
//
// La versión vive en src/js/version.js (única fuente):
// de ahí salen el indicador de la esquina y estos nombres
// de caché. Para publicar un arreglo, basta subir ese
// número; el navegador detecta el cambio del archivo
// importado y descarga el núcleo nuevo entero.
importScripts('./src/js/version.js');
const BUILD = globalThis.CACHE_BUILD_JUEGO;
const CACHE_NAME = 'domino-cache-b' + BUILD;

// Núcleo: lo que se descarga al abrir el juego por primera
// vez y en cada actualización, entero y de una vez.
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
  './src/js/version.js',
  './src/js/dado-tema.js',
  './src/js/desarrollador.js',
  './src/js/temas-carga.js',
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
  './src/js/confetti.js',
  './src/js/guiada.js',
  './src/js/ajustes.js',
  './src/js/menu.js',
  './src/js/partida.js',
  './src/js/app.js'
];

// Archivos diferidos por tema: se guardan en la caché de su
// tema la primera vez que se piden (al abrir el tema, al
// sonar su música o al pulsar su dado). Esta lista y la de
// src/js/temas-carga.js deben decir lo mismo: las pruebas
// lo comprueban (pruebas/todas.mjs).
const ARCHIVOS_TEMA = {
  navidad: [
    './src/js/navidad-arte.js',
    './src/js/navidad-fondo.js',
    './src/js/trineo-imagen.js',
    './src/js/navidad-audio.js',
    './src/js/navidad-hohoho-audio.js'
  ],
  zoo: [
    './src/js/zoo-arte.js',
    './src/js/zoo-tema.js',
    './src/js/zoo-audio.js'
  ],
  rock90: [
    './src/js/rock-arte.js',
    './src/js/rock90-tema.js',
    './src/js/rock-audio.js',
    './src/js/riffs-audio.js'
  ],
  coches: [
    './src/js/coches-arte.js',
    './src/js/coches-tema.js',
    './src/js/coches-audio.js'
  ],
  realistas: [
    './src/js/fichas-realistas.js'
  ]
};

// Idiomas diferidos (el español va en el núcleo, como
// reserva): cada uno se guarda en su caché al elegirlo.
const ARCHIVOS_IDIOMA = {
  en: ['./src/idiomas/en.js'],
  fr: ['./src/idiomas/fr.js'],
  ro: ['./src/idiomas/ro.js'],
  pt: ['./src/idiomas/pt.js'],
  it: ['./src/idiomas/it.js']
};

const nombreCacheTema = (tema) => `domino-tema-${tema}-b${BUILD}`;
const nombreCacheIdioma = (idioma) => `domino-idioma-${idioma}-b${BUILD}`;

// Todas las cachés válidas de esta versión. Al activar se
// borra cualquier otra caché del juego (las de versiones
// anteriores, temas e idiomas incluidos).
const CACHES_DE_ESTA_VERSION = new Set([
  CACHE_NAME,
  ...Object.keys(ARCHIVOS_TEMA).map(nombreCacheTema),
  ...Object.keys(ARCHIVOS_IDIOMA).map(nombreCacheIdioma)
]);

// A qué caché pertenece cada archivo servido, por su ruta
// relativa a la raíz del juego ('src/js/...'). Lo que no
// está en ninguna lista (las pruebas, documentación) no se
// guarda nunca.
const CACHE_POR_RUTA = new Map();
for (const ruta of ASSETS_TO_CACHE) {
  CACHE_POR_RUTA.set(ruta === './' ? '' : ruta.slice(2), CACHE_NAME);
}
CACHE_POR_RUTA.set('index.html', CACHE_NAME);
for (const [tema, rutas] of Object.entries(ARCHIVOS_TEMA)) {
  for (const ruta of rutas) CACHE_POR_RUTA.set(ruta.slice(2), nombreCacheTema(tema));
}
for (const [idioma, rutas] of Object.entries(ARCHIVOS_IDIOMA)) {
  for (const ruta of rutas) CACHE_POR_RUTA.set(ruta.slice(2), nombreCacheIdioma(idioma));
}

function rutaRelativa(url) {
  const alcance = new URL(self.registration.scope);
  if (url.origin !== alcance.origin) return null;
  if (!url.pathname.startsWith(alcance.pathname)) return null;
  return url.pathname.slice(alcance.pathname.length);
}

// Instalación del Service Worker: precarga atómica del
// núcleo, como siempre. Los temas e idiomas diferidos no
// se descargan aquí.
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Instalando...');

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        console.log('[Service Worker] Cacheando el núcleo del juego');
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
            // Se borran el núcleo y también las cachés de tema e
            // idioma de versiones anteriores: un tema guardado por
            // la versión vieja no debe mezclarse con el núcleo nuevo.
            if (cacheName.startsWith('domino-') &&
                !CACHES_DE_ESTA_VERSION.has(cacheName)) {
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

  const url = new URL(event.request.url);
  const ruta = rutaRelativa(url);
  const nombreCache = ruta === null ? undefined : CACHE_POR_RUTA.get(ruta);

  // Fuera del juego (otro origen) o archivos que no se
  // guardan: a la red tal cual, sin tocar las cachés.
  if (!nombreCache) {
    if (event.request.mode === 'navigate') {
      event.respondWith(
        caches.open(CACHE_NAME)
          .then((cache) => cache.match('./index.html', { ignoreSearch: true }))
          .then((shell) => shell || fetch(event.request))
      );
    }
    return;
  }

  event.respondWith(
    caches.open(nombreCache).then(async (cache) => {
      // Solo se mira la caché que le toca a este archivo en
      // esta versión: así nunca sale un archivo de otra
      // versión ni de otro tema. ignoreSearch: los atajos
      // (?action=new...) deben casar con el index.html
      // cacheado también sin conexión.
      const cachedResponse = await cache.match(event.request, { ignoreSearch: true });
      if (cachedResponse) {
        // Caché primero SIN actualizar en segundo plano: mezclar
        // archivos de dos versiones (index nuevo con game.js viejo)
        // es justo el tipo de fallo que queremos evitar. La versión
        // nueva llega entera al subir el contador de caché, porque
        // la precarga del núcleo es atómica y las cachés de tema e
        // idioma se renuevan con él.
        return cachedResponse;
      }

      // Navegación sin casar: servir la página principal cacheada
      if (event.request.mode === 'navigate') {
        const shell = await cache.match('./index.html', { ignoreSearch: true });
        if (shell) return shell;
      }

      try {
        // cache:'reload' también aquí: la primera vez que se
        // pide un tema o idioma tras actualizar, la caché HTTP
        // del navegador podría guardar el archivo de la versión
        // anterior y se mezclarían versiones.
        const response = await fetch(event.request.url, { cache: 'reload' });
        if (response && response.status === 200 && response.type !== 'error') {
          // Se espera a guardarlo en su caché (la del tema o
          // idioma) para que ya esté sin conexión la próxima
          // vez, también si se cierra el juego enseguida.
          await cache.put(event.request, response.clone());
        }
        return response;
      } catch (error) {
        console.error('[Service Worker] Error de red:', error);
        return new Response('Sin conexión', {
          status: 503,
          statusText: 'Service Unavailable'
        });
      }
    })
  );
});

// Manejo de mensajes desde el cliente
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    Promise.all([...CACHES_DE_ESTA_VERSION].map((nombre) => caches.delete(nombre)))
      .then(() => {
        console.log('[Service Worker] Cachés eliminadas');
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
