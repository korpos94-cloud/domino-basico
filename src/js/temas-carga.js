/* ============================================================
   temas-carga.js — Temas pesados solo cuando se usan (0.41.0)
   ------------------------------------------------------------
   Navidad, Zoo y Rock de los 90 traen arte, decoración y
   música propios que pesan mucho. Ya no se cargan al abrir
   el juego: se traen la primera vez que se elige ese tema
   (o al arrancar, si era el tema guardado). Clásico, Madera
   y Oscuro no necesitan nada: son solo variables CSS.

   Al abrir un tema por primera vez se piden todos sus
   archivos: el service worker los guarda en la caché de ese
   tema (con el número de caché de la versión), así la
   próxima vez —también sin conexión— ya están en el
   teléfono. La decoración se ejecuta además como script
   clásico, en orden (el arte Rock antes que su tema); la
   música y la imagen del trineo no se ejecutan aquí: quedan
   guardadas y sus cargadores de siempre (audio.js y el dado
   de Navidad) las piden cuando suenan o se pulsa el dado,
   y entonces salen de la caché del tema.

   Si la carga falla (sin conexión y tema nunca abierto en
   esta versión), el tema visual CSS se aplica igual y solo
   falta la decoración: el juego sigue entero y se reintenta
   la próxima vez que se elija el tema.
   ============================================================ */

// Archivos de cada tema diferido, con su ruta desde la raíz
// del juego. Esta lista y la del service worker deben decir
// lo mismo: las pruebas lo comprueban (pruebas/todas.mjs).
export const ARCHIVOS_TEMA = {
  navidad: [
    'src/js/navidad-arte.js',
    'src/js/navidad-fondo.js',
    'src/js/trineo-imagen.js',
    'src/js/navidad-audio.js',
    'src/js/navidad-hohoho-audio.js'
  ],
  zoo: [
    'src/js/zoo-arte.js',
    'src/js/zoo-tema.js',
    'src/js/zoo-audio.js'
  ],
  rock90: [
    'src/js/rock-arte.js',
    'src/js/rock90-tema.js',
    'src/js/rock-audio.js',
    'src/js/riffs-audio.js'
  ],
  coches: [
    'src/js/coches-arte.js',
    'src/js/coches-tema.js',
    'src/js/coches-audio.js'
  ],
  // Aspecto «Realistas» (0.44.0): no es un tema, pero viaja
  // igual de diferido y con su propia caché.
  realistas: [
    'src/js/fichas-realistas.js'
  ]
}

// De esos archivos, los que se ejecutan al abrir el tema
// (decoración y dado). El resto solo se guarda en la caché
// del tema para cuando se pida.
const GUIONES_TEMA = {
  navidad: ['src/js/navidad-arte.js', 'src/js/navidad-fondo.js'],
  zoo: ['src/js/zoo-arte.js', 'src/js/zoo-tema.js'],
  rock90: ['src/js/rock-arte.js', 'src/js/rock90-tema.js'],
  coches: ['src/js/coches-arte.js', 'src/js/coches-tema.js'],
  realistas: ['src/js/fichas-realistas.js']
}

const cargados = new Set()
const enCurso = new Map()

function cargarGuion(ruta) {
  return new Promise((resolve, reject) => {
    const guion = document.createElement('script')
    guion.src = ruta
    guion.onload = () => resolve()
    guion.onerror = () => reject(new Error(`No se pudo cargar ${ruta}`))
    document.head.appendChild(guion)
  })
}

/**
 * Trae los archivos de un tema la primera vez que se usa.
 * Devuelve una promesa que se resuelve cuando la decoración
 * está puesta (true) o si el tema no necesita nada (false).
 * Si ya estaba cargado, no vuelve a pedir nada.
 */
export function cargarTema(tema) {
  if (!ARCHIVOS_TEMA[tema] || typeof document === 'undefined') {
    return Promise.resolve(false)
  }
  if (cargados.has(tema)) return Promise.resolve(true)
  if (enCurso.has(tema)) return enCurso.get(tema)

  const promesa = (async () => {
    // Guardar en la caché del tema todo lo suyo (arte,
    // decoración, música, trineo) pidiéndolo una vez. Solo
    // con service worker controlando la página: sin él (p.
    // ej. dentro de itch.io) pedir la música aquí sería
    // descargarla dos veces, y ya la pedirá audio.js cuando
    // suene. Un fallo aquí no bloquea: la decoración puede
    // estar ya guardada y salir de la caché al ejecutarse.
    if (navigator.serviceWorker?.controller) {
      await Promise.all(
        ARCHIVOS_TEMA[tema].map((ruta) =>
          fetch(ruta).then((r) => r.arrayBuffer()).catch(() => null)
        )
      )
    }
    for (const ruta of GUIONES_TEMA[tema]) {
      await cargarGuion(ruta)
    }
    cargados.add(tema)
    return true
  })()

  enCurso.set(tema, promesa)
  // Si falla, se olvida el intento para poder reintentar al
  // volver a elegir el tema (p. ej. cuando vuelva la red).
  promesa.catch(() => enCurso.delete(tema))
  return promesa
}
