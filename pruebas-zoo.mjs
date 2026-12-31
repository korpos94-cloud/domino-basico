/**
 * Pruebas del tema Zoo (0.32.0).
 * Se ejecutan con: node pruebas-zoo.mjs
 * Comprobaciones estáticas de integración: el tema existe en
 * Diseño y en las listas blancas, el dado se registra con su
 * flecha/elefantes/mantenimiento, los sonidos y la música
 * están declarados, las claves nuevas existen en los seis
 * idiomas y la versión visible coincide con el historial.
 * El comportamiento en pantalla se verifica renderizando el
 * menú en vertical y horizontal (capturas zoo-0.32.0-*).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const leer = (r) => readFileSync(join(aqui, r), "utf8");
let n = 0;
const ok = (c, m) => { n += 1; assert.ok(c, m); };
const contiene = (texto, trozo, m) => ok(texto.includes(trozo), m || `falta: ${trozo}`);

// 0.40.0: Diseño y listas blancas viven en menu.js/ajustes.js;
// el CSS de zonas sustituye a layout.css.
const html =
  leer("index.html") + leer("src/js/ajustes.js") +
  leer("src/js/menu.js") + leer("src/js/partida.js") + leer("src/js/app.js") +
  leer("src/js/temas-carga.js");
const temas = leer("src/css/themes.css");
const layout = leer("src/css/partida.css") + leer("src/css/menu.css") + leer("src/css/ajustes.css");
const zoo = leer("src/js/zoo-tema.js");
const dado = leer("src/js/dado-tema.js");
const audio = leer("src/js/audio.js");
const sw = leer("service-worker.js");
const version = leer("src/js/version.js");
const historial = leer("CHANGELOG.md");

// Integración en la página y en Diseño.
// 0.41.0: zoo-tema.js ya no se carga siempre; lo trae el
// cargador de temas solo al elegir Zoo.
contiene(html, "'src/js/zoo-tema.js'", "el cargador de temas trae zoo-tema.js");
ok(!leer("index.html").includes('src="src/js/zoo-tema.js"'), "index ya no carga zoo-tema.js siempre");
contiene(html, "['zoo', 'ajustes.temaZoo']", "Zoo aparece en Diseño");
contiene(html, "theme: ['clasico', 'madera', 'oscuro', 'navidad', 'zoo', 'rock90', 'coches']",
  "la lista blanca de temas admite zoo");
contiene(html, "'clasico', 'madera', 'oscuro', 'zoo', 'rock90', 'coches'", "applyTheme admite zoo sin código");
contiene(html, "zoo: '#14301f'", "color de barra del navegador en Zoo");
contiene(html, 'value="zoo" data-i18n="ajustes.ambienteZoo"',
  "ambiente musical Zoo elegible en Ajustes");
contiene(html, "musicAmbience: ['auto', 'navidad', 'clasico', 'madera', 'oscuro', 'zoo', 'rock90', 'coches']",
  "la lista blanca de ambientes admite zoo");
contiene(html, "addEventListener('zoo-sonido'", "index toca los sonidos del Zoo");
contiene(layout, ".fondo-zoo", "muestra del fondo Zoo en Diseño");
contiene(sw, "'./src/js/zoo-tema.js'", "zoo-tema.js en la caché diferida del tema Zoo");
contiene(sw, "'./src/js/zoo-arte.js'", "zoo-arte.js en la caché diferida del tema Zoo");
contiene(temas, "var(--zoo-tapete", "hábitats sobrios bajo la mesa");
contiene(temas, "var(--zoo-menu", "hábitats coloridos tras el menú");
contiene(temas, "var(--zoo-reversoElefante", "reverso elefante adulto");
contiene(zoo, "ZOO_ARTE", "elefantes del dado desde la biblioteca");

// Tema visual por capas, sin encoger mesa ni menú.
contiene(temas, ":root[data-theme='zoo']", "variables del tema Zoo");
contiene(temas, ":root[data-theme='zoo'] .board-area::before",
  "sabana bajo la mesa, sin reservar píxeles");
contiene(temas, ":root[data-theme='zoo'] .menu-card .menu-btn",
  "botones de bambú legibles");
contiene(temas, "overflow-y: auto", "la tarjeta desplaza en Zoo (lección 0.31.1)");
contiene(temas, ".zoo-capa", "capa de elefantes");
ok(/\.zoo-capa \{[^}]*pointer-events: none/.test(temas),
  "la capa de elefantes no captura toques");
contiene(temas, "zoo-caos", "botones descolocados en el caos");
contiene(temas, "prefers-reduced-motion: reduce", "menos movimiento respetado");

// Dado: flecha primera vez, elefantes, mantenimiento, limpieza.
contiene(zoo, "DadoTema.registrar('zoo'", "el Zoo declara su dado");
contiene(zoo, "domino_zoo_flecha_vista_v1", "la flecha solo sale la primera vez");
contiene(zoo, "zoo.tocaDado", "texto de la flecha");
contiene(zoo, "soltarElefantes", "primera pulsación: elefantes");
contiene(zoo, "llamarMantenimiento", "segunda pulsación: mantenimiento");
contiene(zoo, "dado.elefantes", "anuncio de elefantes para lector de pantalla");
contiene(zoo, "dado.mantenimiento", "anuncio de mantenimiento");
contiene(zoo, "dado.zooArreglado", "anuncio de arreglo");
contiene(zoo, "arreglar(false)", "todo vuelve solo a su sitio");
contiene(zoo, "dataset.theme !== 'zoo'", "cambiar de tema limpia el caos");
contiene(dado, "typeof f.anuncio === 'function'",
  "el registro admite anuncio según el paso");

// Sonido y música adaptados.
contiene(audio, "playElephants()", "trompetazo y pasos sintetizados");
contiene(audio, "playMaintenance()", "silbato y herramientas de mantenimiento");
contiene(audio, "zoo:     { base: 440", "paleta sonora del Zoo");
contiene(audio, "zoo: {", "ambiente musical de sabana");
contiene(audio, "temaFicha === 'zoo' ? 'madera'", "tono de ficha de bambú en automático");
contiene(audio, "zoo: 'madera'", "sonido de robo de madera en Zoo");

// Seis idiomas con las claves nuevas y sin huecos.
const claves = [
  "ajustes.temaZoo", "ajustes.ambienteZoo", "dado.zoo",
  "dado.elefantes", "dado.mantenimiento", "dado.zooArreglado",
  "zoo.tocaDado",
];
for (const idioma of ["es", "en", "fr", "ro", "pt", "it"]) {
  const texto = leer(`src/idiomas/${idioma}.js`);
  for (const clave of claves) {
    contiene(texto, `"${clave}"`, `${idioma} tiene ${clave}`);
  }
  ok(/"como\.tema":\s*\n\s*"[^"]*Zoo/.test(texto),
    `${idioma}: «Cómo se juega» menciona el tema Zoo`);
}

// Versión visible e historial coherentes.
const versionVisible = version.match(/var VERSION = '([0-9.]+)'/)[1];
ok(versionVisible === "0.43.0", `versión visible 0.43.0 (es ${versionVisible})`);
contiene(historial, "### 0.32.0", "historial con la 0.32.0");

console.log(`pruebas-zoo: ${n} comprobaciones en verde`);
