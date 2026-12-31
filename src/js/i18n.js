/**
 * Motor de idiomas del dominó.
 *
 * Los textos viven en archivos separados (src/idiomas/es.js,
 * en.js, fr.js, ro.js, pt.js, it.js), cada uno con su código,
 * su nombre nativo y su diccionario de textos. Los seis
 * idiomas están completos (mismas claves que el español).
 * Si en el idioma elegido faltara un
 * texto, se enseña el español, y si tampoco estuviera en
 * español se devuelve la clave (así un olvido se ve en las
 * pruebas y no queda un hueco en blanco en la pantalla).
 *
 * Desde la 0.41.0 solo el español (el de reserva) viene con
 * el núcleo del juego. Cada otro idioma se trae la primera
 * vez que se elige (cargarIdioma) y el service worker lo
 * guarda en su caché de idioma, renovada con la versión,
 * para que siga ahí sin conexión. Mientras un idioma aún
 * no ha llegado —o si no se pudo traer—, los textos caen
 * al español y el idioma efectivo es el español, sin perder
 * la elección guardada.
 *
 * @module I18n
 */

import es from "../idiomas/es.js";

// Diccionarios ya traídos; al arrancar, solo el de reserva.
const IDIOMAS = { es };
const cargando = new Map();

// Nombres nativos escritos aquí para que el selector de
// Ajustes se rellene sin traer los seis diccionarios. Son
// los mismos que declara cada archivo de idioma (las
// pruebas comprueban que coinciden).
const NOMBRES_IDIOMA = {
  es: "Español",
  en: "English",
  fr: "Français",
  ro: "Română",
  pt: "Português",
  it: "Italiano",
};

export const CODIGOS_IDIOMA = ["es", "en", "fr", "ro", "pt", "it"];
export const IDIOMA_RESERVA = "es";

let idiomaActual = IDIOMA_RESERVA;

export function esIdiomaValido(codigo) {
  return typeof codigo === "string" && CODIGOS_IDIOMA.includes(codigo);
}

export function nombreIdioma(codigo) {
  return IDIOMAS[codigo]?.nombre || NOMBRES_IDIOMA[codigo] || codigo;
}

/**
 * Trae el diccionario de un idioma si aún no está. Devuelve
 * una promesa con true si el idioma quedó listo (o ya lo
 * estaba) y false si no se pudo traer (sin conexión y nunca
 * abierto en esta versión): en ese caso los textos siguen
 * cayendo al español y se puede reintentar más tarde.
 */
export function cargarIdioma(codigo) {
  if (!esIdiomaValido(codigo)) return Promise.resolve(false);
  if (IDIOMAS[codigo]) return Promise.resolve(true);
  if (cargando.has(codigo)) return cargando.get(codigo);
  const promesa = import(`../idiomas/${codigo}.js`)
    .then((modulo) => {
      IDIOMAS[codigo] = modulo.default;
      aplicarLangDocumento();
      return true;
    })
    .catch(() => false)
    .finally(() => cargando.delete(codigo));
  cargando.set(codigo, promesa);
  return promesa;
}

/**
 * Idioma de los textos que de verdad se están viendo: si el
 * idioma elegido no tuviera ningún texto, todo caería al
 * español y el idioma
 * efectivo es el español. En cuanto un idioma tenga textos,
 * el efectivo pasa a ser él, aunque alguna clave suelta
 * siga cayendo al español.
 */
export function idiomaEfectivo() {
  const textos = IDIOMAS[idiomaActual]?.textos || {};
  return Object.keys(textos).length > 0 ? idiomaActual : IDIOMA_RESERVA;
}

function aplicarLangDocumento() {
  // document.documentElement.lang dice a lectores de pantalla y
  // al navegador en qué idioma está la página. Debe ser el
  // idioma efectivo de los textos, no el elegido en Ajustes:
  // si el elegido aún no tiene textos, la página sigue en
  // español y así debe anunciarse.
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = idiomaEfectivo();
  }
}

/**
 * Detecta el idioma del teléfono la primera vez: recorre
 * navigator.languages (o navigator.language) y se queda con
 * el primero que sea uno de los seis, mirando solo la parte
 * principal («es-ES» y «es_MX» cuentan como «es»). Si ninguno
 * vale, español. Se le puede pasar una lista para probarlo.
 */
export function detectarIdioma(lista) {
  let candidatos = lista;
  if (candidatos === undefined) {
    const nav = typeof navigator !== "undefined" ? navigator : null;
    candidatos = nav?.languages?.length ? nav.languages : [nav?.language];
  }
  if (typeof candidatos === "string") candidatos = [candidatos];
  for (const candidato of candidatos || []) {
    if (typeof candidato !== "string") continue;
    const base = candidato.toLowerCase().split(/[-_]/)[0];
    if (esIdiomaValido(base)) return base;
  }
  return IDIOMA_RESERVA;
}

export function getIdioma() {
  return idiomaActual;
}

/**
 * Cambia el idioma elegido. Un código no válido cae al
 * español. Devuelve el idioma que ha quedado puesto. Si su
 * diccionario aún no está, se pide en segundo plano y
 * mientras tanto los textos caen al español; quien necesite
 * pintar ya en el idioma nuevo debe esperar a cargarIdioma
 * (o usar setIdiomaAsync).
 */
export function setIdioma(codigo) {
  idiomaActual = esIdiomaValido(codigo) ? codigo : IDIOMA_RESERVA;
  aplicarLangDocumento();
  if (!IDIOMAS[idiomaActual]) cargarIdioma(idiomaActual);
  return idiomaActual;
}

/**
 * Como setIdioma, pero espera a que el diccionario esté
 * traído antes de dar el idioma por puesto. Devuelve el
 * idioma elegido (aunque no se haya podido traer y los
 * textos caigan de momento al español).
 */
export async function setIdiomaAsync(codigo) {
  const elegido = esIdiomaValido(codigo) ? codigo : IDIOMA_RESERVA;
  await cargarIdioma(elegido);
  return setIdioma(elegido);
}

/**
 * Texto de una clave en el idioma elegido, con caída al
 * español y, en último caso, a la propia clave.
 * Los huecos {nombre} se rellenan con parametros.nombre;
 * un hueco sin parámetro se deja tal cual.
 */
export function t(clave, parametros = {}) {
  const elegido = IDIOMAS[idiomaActual]?.textos?.[clave];
  const reserva = IDIOMAS[IDIOMA_RESERVA]?.textos?.[clave];
  const plantilla =
    typeof elegido === "string"
      ? elegido
      : typeof reserva === "string"
        ? reserva
        : clave;
  return plantilla.replace(/\{(\w+)\}/g, (hueco, nombre) =>
    parametros && Object.prototype.hasOwnProperty.call(parametros, nombre)
      ? String(parametros[nombre])
      : hueco
  );
}

/* Para los scripts clásicos que necesitan traducir una clave
   suelta (el dado del título, dado-tema.js). */
globalThis.tJuego = t;

const ATRIBUTOS = [
  ["data-i18n", null],
  ["data-i18n-title", "title"],
  ["data-i18n-aria-label", "aria-label"],
  ["data-i18n-placeholder", "placeholder"],
];

/**
 * Aplica los textos a todo lo marcado en el HTML:
 * data-i18n pone el texto, y data-i18n-title,
 * data-i18n-aria-label y data-i18n-placeholder ponen ese
 * atributo. Vale para la página entera o para un trozo.
 * Devuelve cuántos elementos ha tocado.
 */
export function aplicarTextos(raiz = typeof document !== "undefined" ? document : null) {
  if (!raiz || typeof raiz.querySelectorAll !== "function") return 0;
  let tocados = 0;
  for (const [marca, atributo] of ATRIBUTOS) {
    const elementos = [];
    // La raíz también puede venir marcada (un trozo suelto).
    if (typeof raiz.getAttribute === "function" && raiz.getAttribute(marca)) {
      elementos.push(raiz);
    }
    elementos.push(...raiz.querySelectorAll(`[${marca}]`));
    for (const elemento of elementos) {
      const clave = elemento.getAttribute(marca);
      if (!clave) continue;
      // {numero} es la versión del juego (version.js), para
      // la etiqueta del indicador de la esquina.
      const texto = t(clave, { numero: globalThis.VERSION_JUEGO });
      if (atributo === null) elemento.textContent = texto;
      else elemento.setAttribute(atributo, texto);
      tocados += 1;
    }
  }
  aplicarLangDocumento();
  return tocados;
}

/**
 * Rellena un <select> con los seis idiomas, cada uno con su
 * nombre nativo (Español, English, Français…), y deja
 * marcado el idioma elegido. Las opciones salen del motor,
 * no están escritas en el HTML.
 */
export function rellenarSelectorIdioma(select) {
  if (!select) return;
  const doc =
    select.ownerDocument ||
    (typeof document !== "undefined" ? document : null);
  select.innerHTML = "";
  for (const codigo of CODIGOS_IDIOMA) {
    const opcion = doc?.createElement
      ? doc.createElement("option")
      : { value: "", textContent: "" };
    opcion.value = codigo;
    opcion.textContent = nombreIdioma(codigo);
    if (typeof select.appendChild === "function") select.appendChild(opcion);
    else if (Array.isArray(select.children)) select.children.push(opcion);
  }
  select.value = idiomaActual;
}
