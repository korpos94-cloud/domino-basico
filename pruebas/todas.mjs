/**
 * Todas las pruebas del dominó con un solo comando (0.40.0).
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
 * antes se hacían a ojo (precache contra archivos reales,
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

// a) La precache del service worker coincide con los archivos
//    reales que se sirven: ni falta ni sobra ninguno.
{
  const sw = leer("service-worker.js");
  const bloque = sw.match(/ASSETS_TO_CACHE = \[([\s\S]*?)\];/)[1];
  const precache = new Set(
    [...bloque.matchAll(/'(\.\/[^']*)'/g)].map((m) =>
      m[1] === "./" ? "index.html" : m[1].slice(2)
    )
  );
  const servidos = new Set(["index.html", "manifest.json"]);
  for (const carpeta of ["icons", "src/css", "src/idiomas", "src/js"]) {
    for (const nombre of readdirSync(join(raiz, carpeta))) {
      if (/\.(svg|css|js)$/.test(nombre)) servidos.add(`${carpeta}/${nombre}`);
    }
  }
  const faltan = [...servidos].filter((f) => !precache.has(f));
  const sobran = [...precache].filter((f) => !servidos.has(f) || !existsSync(join(raiz, f)));
  anotar(
    "precache = archivos servidos",
    faltan.length === 0 && sobran.length === 0,
    `${precache.size} archivos` +
      (faltan.length ? ` · faltan en precache: ${faltan.join(", ")}` : "") +
      (sobran.length ? ` · sobran en precache: ${sobran.join(", ")}` : "")
  );

  // d) Presupuesto de tamaño del núcleo precargado: avisa (sin
  //    fallar) si pasa de 3,2 MB, para que el peso no crezca
  //    sin darnos cuenta.
  let bytes = 0;
  for (const f of precache) bytes += statSync(join(raiz, f)).size;
  const mb = bytes / (1024 * 1024);
  console.log(
    `${mb > 3.2 ? "⚠" : "·"} tamaño precargado: ${mb.toFixed(2)} MB ` +
      `(presupuesto de aviso: 3,20 MB)`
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
      !audio.includes('setItem') &&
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
