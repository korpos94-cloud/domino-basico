/**
 * Todas las pruebas del dominó con un solo comando (0.41.0).
 *
 *   node pruebas/todas.mjs            modo rápido (por defecto):
 *                                     todo menos la simulación
 *                                     larga de dificultad.
 *   node pruebas/todas.mjs --rapido   lo mismo, dicho en claro.
 *   node pruebas/todas.mjs --completo todo, incluida dificultad
 *                                     (tarda más de un minuto):
 *                                     antes de subir una versión.
 *
 * Ejecuta las baterías en orden, añade las comprobaciones que
 * antes se hacían a ojo (núcleo precargado y listas diferidas
 * de temas e idiomas contra archivos reales,
 * paridad de los seis idiomas, versión + caché + historial
 * juntos y presupuesto de tamaño) y termina con un resumen
 * único. Sale con código distinto de cero si algo falla.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const leer = (r) => readFileSync(join(raiz, r), "utf8");

const args = process.argv.slice(2);
const completo = args.includes("--completo");
const desconocidos = args.filter((a) => a !== "--completo" && a !== "--rapido");
if (desconocidos.length) {
  console.error(`Opción no conocida: ${desconocidos.join(" ")}`);
  console.error("Uso: node pruebas/todas.mjs [--rapido | --completo]");
  process.exit(2);
}

const BATERIAS = [
  "pruebas-arrastre.mjs",
  "pruebas-estadisticas.mjs",
  "pruebas-guiada.mjs",
  "pruebas-pista-deshacer.mjs",
  "pruebas-zoo.mjs",
  "pruebas-terreno.mjs",
  // La larga va la última y solo en modo completo.
  "pruebas-dificultad.mjs",
];

const resultados = [];
function anotar(nombre, bien, detalle) {
  resultados.push({ nombre, bien, detalle });
  console.log(`${bien ? "✓" : "✗"} ${nombre}${detalle ? ` — ${detalle}` : ""}`);
}

console.log(
  completo
    ? "Pruebas completas (con la simulación larga de dificultad):"
    : "Pruebas rápidas (sin la simulación larga de dificultad; --completo para todo):"
);

for (const bateria of BATERIAS) {
  if (bateria === "pruebas-dificultad.mjs" && !completo) {
    console.log(`· ${bateria} — saltada en modo rápido`);
    continue;
  }
  const inicio = Date.now();
  const r = spawnSync(process.execPath, [join(raiz, bateria)], {
    cwd: raiz,
    encoding: "utf8",
    timeout: 600_000,
  });
  const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
  const salida = `${r.stdout || ""}\n${r.stderr || ""}`.trim();
  const ultima = salida.split("\n").filter(Boolean).pop() || "";
  if (r.status === 0) {
    anotar(bateria, true, `${segundos} s · ${ultima}`);
  } else {
    anotar(bateria, false, `${segundos} s · código ${r.status}`);
    console.log(salida.split("\n").slice(-25).join("\n"));
  }
}

// --- Comprobaciones que antes se hacían a ojo ---

// a) Reparto de la memoria sin conexión (0.41.0): la
//    precarga atómica es solo el núcleo; cada tema pesado y
//    cada idioma (menos el español de reserva) vive en su
//    lista diferida. Entre núcleo y diferidas tienen que
//    estar todos los archivos servidos, sin que falte ni
//    sobre ninguno y sin que un archivo esté en dos sitios.
//    La lista de temas del service worker y la del cargador
//    (temas-carga.js) deben decir lo mismo.
{
  const sw = leer("service-worker.js");
  const rutasDe = (bloque) =>
    [...bloque.matchAll(/'(\.\/[^']*)'/g)].map((m) =>
      m[1] === "./" ? "index.html" : m[1].slice(2)
    );
  const nucleo = new Set(
    rutasDe(sw.match(/ASSETS_TO_CACHE = \[([\s\S]*?)\];/)[1])
  );
  const bloqueTemasSW = sw.match(/ARCHIVOS_TEMA = \{([\s\S]*?)\n\};/)[1];
  const temasSW = new Set(rutasDe(bloqueTemasSW));
  const bloqueIdiomasSW = sw.match(/ARCHIVOS_IDIOMA = \{([\s\S]*?)\n\};/)[1];
  const idiomasSW = new Set(rutasDe(bloqueIdiomasSW));
  const cargador = leer("src/js/temas-carga.js");
  const bloqueTemasCargador = cargador.match(
    /ARCHIVOS_TEMA = \{([\s\S]*?)\n\}/
  )[1];
  const temasCargador = new Set(
    [...bloqueTemasCargador.matchAll(/'(src\/js\/[^']*)'/g)].map((m) => m[1])
  );

  const servidos = new Set(["index.html", "manifest.json"]);
  for (const carpeta of ["icons", "src/css", "src/idiomas", "src/js"]) {
    for (const nombre of readdirSync(join(raiz, carpeta))) {
      if (/\.(svg|css|js)$/.test(nombre)) servidos.add(`${carpeta}/${nombre}`);
    }
  }
  const diferidos = new Set([...temasSW, ...idiomasSW]);
  const contados = new Set([...nucleo, ...diferidos]);
  const faltan = [...servidos].filter((f) => !contados.has(f));
  const sobran = [...contados].filter(
    (f) => !servidos.has(f) || !existsSync(join(raiz, f))
  );
  const enDosSitios = [...nucleo].filter((f) => diferidos.has(f));
  const temasDifieren = [
    ...[...temasSW].filter((f) => !temasCargador.has(f)),
    ...[...temasCargador].filter((f) => !temasSW.has(f)),
  ];
  anotar(
    "núcleo + temas/idiomas diferidos = archivos servidos",
    faltan.length === 0 && sobran.length === 0 &&
      enDosSitios.length === 0 && temasDifieren.length === 0,
    `núcleo ${nucleo.size}, temas ${temasSW.size}, idiomas ${idiomasSW.size}` +
      (faltan.length ? ` · sin sitio: ${faltan.join(", ")}` : "") +
      (sobran.length ? ` · sobran: ${sobran.join(", ")}` : "") +
      (enDosSitios.length ? ` · en núcleo y diferida: ${enDosSitios.join(", ")}` : "") +
      (temasDifieren.length
        ? ` · temas SW ≠ cargador: ${temasDifieren.join(", ")}`
        : "")
  );

  // El español de reserva va en el núcleo y ningún tema
  // pesado ni otro idioma se cuela en la precarga; index.html
  // ya no carga la decoración de temas siempre, y i18n.js
  // solo importa el español de forma fija.
  const index = leer("index.html");
  const i18n = leer("src/js/i18n.js");
  anotar(
    "carga diferida de temas e idiomas",
    nucleo.has("src/idiomas/es.js") &&
      [...diferidos].every((f) => !nucleo.has(f)) &&
      !/src="src\/js\/(navidad-fondo|rock-arte|rock90-tema|zoo-tema)\.js"/.test(index) &&
      i18n.includes('import es from "../idiomas/es.js"') &&
      !/import (en|fr|ro|pt|it) from/.test(i18n) &&
      sw.includes("domino-tema-") &&
      sw.includes("domino-idioma-"),
    "español en el núcleo; Navidad/Zoo/Rock y demás idiomas, bajo demanda"
  );

  // d) Presupuesto de tamaño de la primera descarga (el
  //    núcleo precargado): si pasa de 900.000 bytes, falla,
  //    para que el peso no crezca sin darnos cuenta. En la
  //    0.40.0 la precarga entera era de 2.979.904 bytes.
  let bytes = 0;
  for (const f of nucleo) bytes += statSync(join(raiz, f)).size;
  anotar(
    "presupuesto de la primera descarga",
    bytes <= 900_000,
    `núcleo ${bytes.toLocaleString("es-ES")} bytes (límite 900.000)`
  );
}

// b) Paridad de claves entre los seis idiomas.
{
  const idiomas = ["es", "en", "fr", "ro", "pt", "it"];
  const claves = {};
  for (const codigo of idiomas) {
    const modulo = await import(join(raiz, `src/idiomas/${codigo}.js`));
    claves[codigo] = Object.keys(modulo.default.textos).sort();
  }
  const referencia = claves.es.join(",");
  const distintos = idiomas.filter((c) => claves[c].join(",") !== referencia);
  anotar(
    "paridad de claves en 6 idiomas",
    distintos.length === 0,
    `${claves.es.length} claves en cada uno` +
      (distintos.length ? ` · difieren: ${distintos.join(", ")}` : "")
  );
}

// c) Versión visible, CACHE_BUILD y entrada del historial van
//    juntos: la primera entrada de CHANGELOG.md es la versión
//    de version.js, el contador de caché existe y ninguna
//    batería espera una versión distinta.
{
  const versionJS = leer("src/js/version.js");
  const version = versionJS.match(/var VERSION = '([0-9.]+)';/)?.[1];
  const cacheBuild = versionJS.match(/var CACHE_BUILD = (\d+);/)?.[1];
  const primeraEntrada = leer("CHANGELOG.md").match(/^### ([0-9.]+) /m)?.[1];
  const bateriasConOtraVersion = BATERIAS.filter((b) => {
    const texto = leer(b);
    const esperadas = [
      ...texto.matchAll(/versión visible ([0-9.]+)/g),
      ...texto.matchAll(/VERSION = '([0-9.]+)'/g),
      ...texto.matchAll(/versionVisible === "([0-9.]+)"/g),
    ].map((m) => m[1]);
    return esperadas.some((v) => v !== version);
  });
  anotar(
    "versión + CACHE_BUILD + CHANGELOG juntos",
    !!version && !!cacheBuild && primeraEntrada === version &&
      bateriasConOtraVersion.length === 0,
    `versión ${version}, CACHE_BUILD ${cacheBuild}, historial ${primeraEntrada}` +
      (bateriasConOtraVersion.length
        ? ` · baterías con otra versión: ${bateriasConOtraVersion.join(", ")}`
        : "")
  );
}

// Extra (0.40.0): el sonido tiene una sola fuente. ajustes.js lee
// la clave vieja una vez para migrar; audio.js ni la lee ni la
// escribe ya.
{
  const ajustes = leer("src/js/ajustes.js");
  const audio = leer("src/js/audio.js");
  anotar(
    "sonido en una sola fuente",
    ajustes.includes("getItem('domino_audio_settings')") &&
      !audio.includes("domino_audio_settings')") &&
      // Único guardado propio permitido: qué pista de
      // Coches sonó, para alternar por sesión (no es un
      // ajuste de sonido).
      (audio.match(/setItem/g) || []).length === 1 &&
      audio.includes("setItem('domino_coches_musica_ultima'") &&
      ajustes.includes("domino_settings_v1"),
    "migración en ajustes.js, audio.js sin guardado propio"
  );
}

const fallos = resultados.filter((r) => !r.bien);
console.log(
  `\nResumen: ${resultados.length - fallos.length}/${resultados.length} ` +
    `en verde (${completo ? "completo" : "rápido"})` +
    (fallos.length ? ` · FALLAN: ${fallos.map((f) => f.nombre).join(", ")}` : " · todo bien")
);
process.exit(fallos.length ? 1 : 0);
