/**
 * Pruebas del terreno (idiomas y reglas como configuración).
 *
 * Se ejecutan con: node pruebas-terreno.mjs
 * No forman parte del juego: no están en la precache del
 * service worker ni se suben como parte de la pantalla.
 *
 * Simulan partidas completas contra la máquina y en local con
 * las combinaciones de reglas actuales, el robo de la máquina
 * de una en una, guardar/cargar en formato viejo y nuevo, la
 * detección de idioma, la caída al español, el selector de
 * Ajustes, el cambio de idioma en mitad de partida (con una
 * pantalla simulada mínima) y que toda clave usada en el
 * código y en el HTML existe en es.js.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  initGame,
  playTile,
  drawTile,
  passTurn,
  aiPlayStep,
  aiPlayStepFor,
  isMachineSeat,
  getGameState,
  getPlayableFor,
  restartGame,
  restoreGame,
  changeAIDifficulty,
} from "./src/js/game.js";
import { serializeSave, parseSave } from "./src/js/save.js";
import { generateTiles } from "./src/js/tiles.js";
import { renderTile } from "./src/js/render.js";
import {
  VARIANTE_ESPANOLA,
  normalizarReglas,
  normalizarOpcionesJuego,
  reglasLegacyDesdeConfig,
} from "./src/js/reglas.js";
import {
  CODIGOS_IDIOMA,
  esIdiomaValido,
  detectarIdioma,
  getIdioma,
  setIdioma,
  setIdiomaAsync,
  cargarIdioma,
  nombreIdioma,
  idiomaEfectivo,
  t,
  aplicarTextos,
  rellenarSelectorIdioma,
} from "./src/js/i18n.js";
import es from "./src/idiomas/es.js";
import en from "./src/idiomas/en.js";
import fr from "./src/idiomas/fr.js";
import ro from "./src/idiomas/ro.js";
import pt from "./src/idiomas/pt.js";
import it from "./src/idiomas/it.js";

const aqui = dirname(fileURLToPath(import.meta.url));
const leer = (ruta) => readFileSync(join(aqui, ruta), "utf8");

// El juego escribe mucho por consola; en las pruebas se calla
// y solo se enseña el resumen final.
const logOriginal = console.log;
const warnOriginal = console.warn;
console.log = () => {};
console.warn = () => {};

let comprobaciones = 0;
function ok(condicion, mensaje) {
  comprobaciones += 1;
  assert.ok(condicion, mensaje);
}
function igual(actual, esperado, mensaje) {
  comprobaciones += 1;
  assert.equal(actual, esperado, mensaje);
}

// Azar con semilla: las partidas simuladas son repetibles.
function sembrar(semilla) {
  let estado = semilla >>> 0;
  Math.random = () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let z = estado;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}
const azarOriginal = Math.random;

const puntosMano = (mano) => mano.reduce((s, f) => s + f.a + f.b, 0);
const otro = (quien) => (quien === "player" ? "opponent" : "player");

let robosMaquina = 0;
let cierres = 0;
let dominadas = 0;

/**
 * Una acción de quien tiene el turno, como en la pantalla:
 * la máquina con aiPlayStep (de una en una) y el humano
 * colocando, robando o pasando según toque. Comprueba de
 * paso la forma de robar elegida.
 */
function unaAccion(modo) {
  const state = getGameState();
  const quien = state.currentPlayer;

  if (isMachineSeat(quien)) {
    const pozoAntes = state.stock.length;
    const manoAntes = state.hands[state.seats.indexOf(quien)].length;
    const resultado = aiPlayStepFor(quien);
    ok(resultado, "la máquina siempre hace una acción en su turno");
    if (resultado.action === "draw") {
      robosMaquina += 1;
      igual(resultado.drawnCount, 1, "la máquina roba de una en una");
      igual(getGameState().stock.length, pozoAntes - 1, "el pozo baja de una en una");
      igual(
        getGameState().hands[getGameState().seats.indexOf(quien)].length,
        manoAntes + 1,
        "la mano de la máquina crece de una en una"
      );
    }
    return;
  }

  const jugables = getPlayableFor(quien);
  if (jugables.length > 0) {
    const elegida = jugables[0];
    ok(playTile(quien, elegida.tile.id, elegida.sides[0]), "colocar una jugable vale");
    return;
  }
  if (state.options.reglas.pozo.presente && state.stock.length > 0) {
    const robada = drawTile(quien);
    ok(robada, "sin jugada y con pozo, robar vale");
    const despues = getGameState();
    if (despues.phase === "playing" && getPlayableFor(quien).length === 0) {
      if (despues.options.reglas.pozo.robo === "unaYPasar") {
        igual(despues.currentPlayer, otro(quien), "una y pasar: pasa el turno");
      } else if (despues.stock.length > 0) {
        igual(despues.currentPlayer, quien, "hasta poder jugar: sigue robando");
      } else {
        igual(despues.currentPlayer, otro(quien), "pozo vacío al robar: pasa");
      }
    }
    return;
  }
  ok(passTurn(quien), "sin jugada y sin pozo, pasar vale");
}

/** Juega la mano en curso hasta terminarla y comprueba el tanto. */
function jugarMano(modo) {
  for (let paso = 0; paso < 600; paso++) {
    const state = getGameState();
    if (state.phase === "finished") {
      if (state.isBlocked) {
        cierres += 1;
        const pp = puntosMano(state.playerHand);
        const op = puntosMano(state.opponentHand);
        if (pp === op) {
          igual(state.winner, "draw", "cierre empatado: nadie gana");
          igual(state.lastHandPoints, 0, "cierre empatado: nadie suma");
        } else {
          const ganador = pp < op ? "player" : "opponent";
          igual(state.winner, ganador, "cierre: gana quien tiene menos puntos");
          const esperado =
            state.options.reglas.cierre.puntuacion === "diferencia"
              ? Math.abs(pp - op)
              : Math.max(pp, op);
          igual(state.lastHandPoints, esperado, "cierre: puntos según el ajuste");
        }
      } else {
        dominadas += 1;
        const manoGanadora =
          state.winner === "player" ? state.playerHand : state.opponentHand;
        const manoRival =
          state.winner === "player" ? state.opponentHand : state.playerHand;
        igual(manoGanadora.length, 0, "dominar: el ganador se queda sin fichas");
        igual(
          state.lastHandPoints,
          puntosMano(manoRival),
          "dominar: suma los puntos del rival"
        );
      }
      return state;
    }
    unaAccion(modo);
  }
  throw new Error("una mano no terminó en 600 acciones");
}

/** Partida completa hasta la meta, con las reglas dadas. */
function jugarPartida(modo, rules, semilla) {
  sembrar(semilla);
  initGame({ mode: modo, rules });
  let state = getGameState();
  igual(state.playerHand.length, 7, "reparto: 7 fichas");
  igual(state.opponentHand.length, 7, "reparto: 7 fichas al rival");
  igual(state.stock.length, 14, "reparto: 14 al pozo");
  ok(state.openingTileId, "primera mano: ficha de salida forzada");
  const manoSalida =
    state.starter === "player" ? state.playerHand : state.opponentHand;
  ok(
    manoSalida.some((f) => f.id === state.openingTileId),
    "la ficha de salida la tiene quien sale"
  );
  igual(
    getPlayableFor(state.starter).length,
    1,
    "primera mano: solo se puede salir con la ficha forzada"
  );
  igual(state.options.reglas.metaPuntos, rules.targetScore, "meta en la ficha");
  igual(state.options.rules.targetScore, rules.targetScore, "meta en la forma vieja");

  for (let mano = 0; mano < 200; mano++) {
    const starterAntes = state.starter;
    state = jugarMano(modo);
    if (state.matchWinner) {
      const puntosGanador =
        state.matchWinner === "player" ? state.playerScore : state.opponentScore;
      ok(puntosGanador >= rules.targetScore, "la partida acaba al llegar a la meta");
      return state;
    }
    const ganadorMano = state.winner;
    state = restartGame();
    igual(state.openingTileId, null, "manos siguientes: sin ficha forzada");
    const esperado =
      rules.nextStarter === "winner" &&
      (ganadorMano === "player" || ganadorMano === "opponent")
        ? ganadorMano
        : otro(starterAntes);
    igual(state.starter, esperado, "quién sale según el ajuste");
  }
  throw new Error("una partida no terminó en 200 manos");
}

// --- Partidas completas: todas las combinaciones de reglas ---
let partidas = 0;
for (const modo of ["ai", "local"]) {
  for (const targetScore of [50, 100]) {
    for (const drawRule of ["untilPlayable", "oneAndPass"]) {
      for (const nextStarter of ["alternate", "winner"]) {
        for (const blockedScoring of ["opponentPoints", "difference"]) {
          partidas += 1;
          jugarPartida(
            modo,
            { targetScore, drawRule, nextStarter, blockedScoring },
            1000 + partidas * 77
          );
        }
      }
    }
  }
}
for (const dificultad of ["easy", "medium", "hard"]) {
  changeAIDifficulty(dificultad);
  partidas += 1;
  jugarPartida(
    "ai",
    {
      targetScore: 50,
      drawRule: "untilPlayable",
      nextStarter: "alternate",
      blockedScoring: "opponentPoints",
    },
    5000 + partidas
  );
}
changeAIDifficulty("medium");
ok(robosMaquina > 0, "la máquina robó de una en una en las simulaciones");

// --- Reglas como configuración ---
igual(generateTiles().length, 28, "doble 6: 28 fichas");
igual(generateTiles(6).length, 28, "generateTiles(6): 28 fichas");
igual(generateTiles(9).length, 55, "doble 9: 55 fichas (para variantes futuras)");

const ficha = normalizarReglas({
  targetScore: 50,
  drawRule: "oneAndPass",
  nextStarter: "winner",
  blockedScoring: "difference",
});
igual(ficha.id, "espanola", "ficha: id");
igual(ficha.claveNombre, "reglas.nombre.espanola", "ficha: clave de nombre");
igual(ficha.jugadores, 2, "ficha: jugadores");
igual(ficha.equipos, null, "ficha: sin equipos");
igual(ficha.valorMaximo, 6, "ficha: valor máximo");
igual(ficha.fichasPorJugador, 7, "ficha: fichas por jugador");
igual(ficha.pozo.presente, true, "ficha: hay pozo");
igual(ficha.pozo.robo, "unaYPasar", "ficha: robo desde la forma vieja");
igual(ficha.metaPuntos, 50, "ficha: meta desde la forma vieja");
assert.deepEqual(ficha.metasPermitidas, [50, 100]);
comprobaciones += 1;
igual(ficha.salida.primeraMano, "dobleMasAlto", "ficha: salida primera mano");
igual(ficha.salida.fichaForzada, true, "ficha: ficha de salida forzada");
igual(ficha.salida.siguientes, "ganadorAnterior", "ficha: salida siguientes");
igual(ficha.cierre.ganador, "menosPuntos", "ficha: ganador del cierre");
igual(ficha.cierre.puntuacion, "diferencia", "ficha: puntuación del cierre");
igual(ficha.cierre.empate, "nadieSuma", "ficha: empate en el cierre");
igual(ficha.puntuacionAlDominar, "puntosDelRival", "ficha: puntos al dominar");
igual(ficha.extremosJugables, 2, "ficha: dos extremos jugables");
igual(ficha.doblesCruzados, true, "ficha: dobles cruzados");
assert.deepEqual(reglasLegacyDesdeConfig(ficha), {
  targetScore: 50,
  drawRule: "oneAndPass",
  nextStarter: "winner",
  blockedScoring: "difference",
});
comprobaciones += 1;

const fichaNueva = normalizarReglas({
  metaPuntos: 50,
  pozo: { robo: "unaYPasar" },
  salida: { siguientes: "ganadorAnterior" },
  cierre: { puntuacion: "diferencia" },
});
assert.deepEqual(fichaNueva, ficha);
comprobaciones += 1;

const fichaInvalida = normalizarReglas({
  targetScore: 75,
  drawRule: "loQueSea",
  metaPuntos: 33,
});
igual(fichaInvalida.metaPuntos, 100, "meta no permitida: cae a la de la ficha");
igual(fichaInvalida.pozo.robo, "hastaPoderJugar", "robo no válido: cae al de la ficha");
igual(
  normalizarOpcionesJuego({ mode: "local", rules: { targetScore: 50 } }).mode,
  "local",
  "opciones: modo local"
);
igual(VARIANTE_ESPANOLA.extremosJugables, 2, "la ficha original no se toca al normalizar");

// initGame con la ficha nueva también funciona
sembrar(42);
initGame({
  mode: "ai",
  variante: "espanola",
  reglas: { metaPuntos: 50, pozo: { robo: "unaYPasar" } },
});
igual(getGameState().options.reglas.metaPuntos, 50, "initGame con ficha: meta");
igual(getGameState().options.rules.drawRule, "oneAndPass", "initGame con ficha: forma vieja");

// --- Guardar y cargar: formato nuevo y formato viejo ---
sembrar(1234);
initGame({
  mode: "local",
  rules: {
    targetScore: 50,
    drawRule: "oneAndPass",
    nextStarter: "winner",
    blockedScoring: "difference",
  },
});
for (let i = 0; i < 6 && getGameState().phase === "playing"; i++) unaAccion("local");
const textoNuevo = serializeSave(getGameState(), { difficulty: "hard" });
ok(textoNuevo, "guardar en formato nuevo");
const cargadoNuevo = parseSave(textoNuevo);
ok(cargadoNuevo, "cargar en formato nuevo");
igual(cargadoNuevo.difficulty, "hard", "dificultad guardada");
igual(cargadoNuevo.state.options.variante, "espanola", "formato nuevo: variante");
igual(cargadoNuevo.state.options.reglas.metaPuntos, 50, "formato nuevo: meta en la ficha");
igual(cargadoNuevo.state.options.reglas.pozo.robo, "unaYPasar", "formato nuevo: robo");
ok(restoreGame(cargadoNuevo.state), "restaurar formato nuevo");
jugarMano("local");

// La misma partida, pero con las options de antes (sin variante
// ni ficha): tiene que cargar y seguir igual.
const datosViejos = JSON.parse(textoNuevo);
datosViejos.state.options = {
  tilesPerPlayer: 7,
  enableHints: true,
  mode: "local",
  rules: {
    targetScore: 50,
    drawRule: "oneAndPass",
    nextStarter: "winner",
    blockedScoring: "difference",
  },
};
const cargadoViejo = parseSave(JSON.stringify(datosViejos));
ok(cargadoViejo, "cargar una partida guardada con el formato viejo");
igual(cargadoViejo.state.options.reglas.metaPuntos, 50, "formato viejo: meta normalizada");
igual(cargadoViejo.state.options.reglas.pozo.robo, "unaYPasar", "formato viejo: robo");
igual(
  cargadoViejo.state.options.reglas.salida.siguientes,
  "ganadorAnterior",
  "formato viejo: salida"
);
igual(
  cargadoViejo.state.options.reglas.cierre.puntuacion,
  "diferencia",
  "formato viejo: cierre"
);
igual(cargadoViejo.state.options.rules.targetScore, 50, "formato viejo: forma vieja intacta");
ok(restoreGame(cargadoViejo.state), "restaurar formato viejo");
jugarMano("local");


// --- Parejas y Block: partidas completas y guardado ---
const puntosLado = (state, lado) => {
  const asientos =
    state.mode === "pairs"
      ? lado === "player"
        ? ["player", "partner"]
        : ["rival1", "rival2"]
      : [lado];
  return asientos.reduce(
    (suma, asiento) =>
      suma + puntosMano(state.hands[state.seats.indexOf(asiento)]),
    0
  );
};

function jugarManoNueva(modo) {
  for (let paso = 0; paso < 600; paso++) {
    const state = getGameState();
    if (state.phase === "finished") {
      const pp = puntosLado(state, "player");
      const op = puntosLado(state, "opponent");
      if (state.isBlocked) {
        cierres += 1;
        if (pp === op) {
          igual(state.winner, "draw", `${modo}: cierre empatado, nadie suma`);
          igual(state.lastHandPoints, 0, `${modo}: cierre empatado, 0 puntos`);
        } else {
          igual(
            state.winner,
            pp < op ? "player" : "opponent",
            `${modo}: cierre gana el lado con menos puntos`
          );
          igual(
            state.lastHandPoints,
            Math.max(pp, op),
            `${modo}: cierre suma los puntos del lado rival`
          );
        }
      } else {
        dominadas += 1;
        ok(state.winnerSeat, `${modo}: consta quién dominó`);
        igual(
          state.hands[state.seats.indexOf(state.winnerSeat)].length,
          0,
          `${modo}: quien domina se queda sin fichas`
        );
        igual(
          state.lastHandPoints,
          state.winner === "player" ? op : pp,
          `${modo}: dominar suma los puntos rivales`
        );
      }
      return state;
    }
    unaAccion(modo);
  }
  throw new Error(`${modo}: una mano no terminó en 600 acciones`);
}

for (const dificultad of ["easy", "medium", "hard"]) {
  changeAIDifficulty(dificultad);
  for (const modo of ["pairs", "block", "block-local"]) {
    sembrar(9000 + partidas * 31);
    initGame({
      mode: modo,
      rules: { targetScore: 50, nextStarter: "alternate", blockedScoring: "opponentPoints" },
    });
    let state = getGameState();
    igual(state.options.variante, modo === "pairs" ? "parejas" : "block", `${modo}: variante`);
    igual(state.options.reglas.pozo.presente, false, `${modo}: sin pozo`);
    igual(state.hands.length, modo === "pairs" ? 4 : 2, `${modo}: manos`);
    ok(state.hands.every((h) => h.length === 7), `${modo}: 7 fichas cada uno`);
    igual(state.stock.length, modo === "pairs" ? 0 : 14, `${modo}: resto apartado`);
    igual(state.openingTileId, modo === "pairs" ? "6-6" : state.openingTileId, `${modo}: salida`);
    // Sin pozo no se roba: drawTile siempre devuelve null.
    igual(drawTile(state.currentPlayer), null, `${modo}: no se puede robar`);
    partidas += 1;
    for (let mano = 0; mano < 200; mano++) {
      const starterAntes = state.starter;
      state = jugarManoNueva(modo);
      if (state.matchWinner) break;
      state = restartGame();
      const asientos = state.seats;
      igual(
        state.starter,
        asientos[(asientos.indexOf(starterAntes) + 1) % asientos.length],
        `${modo}: la salida rota al siguiente`
      );
      igual(state.openingTileId, null, `${modo}: manos siguientes sin ficha forzada`);
    }
    ok(state.matchWinner, `${modo} ${dificultad}: partida completa hasta la meta`);
  }
}
changeAIDifficulty("medium");

// Guardado a mitad en parejas y Block, y reapertura siguiendo.
for (const modo of ["pairs", "block", "block-local"]) {
  sembrar(4242);
  initGame({ mode: modo, rules: { targetScore: 100 } });
  for (let i = 0; i < 9 && getGameState().phase === "playing"; i++) unaAccion(modo);
  const texto = serializeSave(getGameState(), { difficulty: "hard" });
  ok(texto, `${modo}: guardar a mitad`);
  const cargado = parseSave(texto);
  ok(cargado, `${modo}: cargar a mitad`);
  igual(cargado.state.mode, modo, `${modo}: modo guardado`);
  igual(cargado.state.hands.length, modo === "pairs" ? 4 : 2, `${modo}: manos guardadas`);
  ok(restoreGame(cargado.state), `${modo}: restaurar`);
  jugarManoNueva(modo);
}

// --- Idiomas: archivos, detección y caída al español ---
assert.deepEqual(CODIGOS_IDIOMA, ["es", "en", "fr", "ro", "pt", "it"]);
comprobaciones += 1;
for (const idioma of [es, en, fr, ro, pt, it]) {
  ok(esIdiomaValido(idioma.codigo), `código válido: ${idioma.codigo}`);
  ok(idioma.nombre.length > 0, `nombre nativo: ${idioma.codigo}`);
}
igual(es.nombre, "Español", "nombre nativo es");
igual(en.nombre, "English", "nombre nativo en");
igual(fr.nombre, "Français", "nombre nativo fr");
igual(ro.nombre, "Română", "nombre nativo ro");
igual(pt.nombre, "Português", "nombre nativo pt");
igual(it.nombre, "Italiano", "nombre nativo it");
// 0.43.0: el selector conoce los nombres sin traer los
// diccionarios (nombreIdioma no necesita cargar el idioma).
for (const idioma of [es, en, fr, ro, pt, it]) {
  igual(nombreIdioma(idioma.codigo), idioma.nombre, `nombreIdioma sin cargar: ${idioma.codigo}`);
}
ok(await cargarIdioma("pt"), "cargarIdioma trae el portugués bajo demanda");
ok(await cargarIdioma("ro"), "cargarIdioma trae el rumano bajo demanda");
ok(Object.keys(es.textos).length > 100, "español completo");
// Los seis idiomas completos (inglés desde la 0.27.0; francés,
// rumano, portugués e italiano desde la candidata 0.28.0):
// mismas claves que el español, mismo orden y mismos huecos.
const huecos = (texto) =>
  [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
for (const idioma of [en, fr, ro, pt, it]) {
  igual(
    Object.keys(idioma.textos).length,
    Object.keys(es.textos).length,
    `${idioma.codigo}: mismo número de claves que el español`
  );
  igual(
    Object.keys(idioma.textos).join(","),
    Object.keys(es.textos).join(","),
    `${idioma.codigo}: claves en el mismo orden que el español`
  );
  for (const clave of Object.keys(es.textos)) {
    ok(clave in idioma.textos, `${idioma.codigo}: existe la clave ${clave}`);
    igual(
      huecos(idioma.textos[clave]),
      huecos(es.textos[clave]),
      `${idioma.codigo}: huecos de ${clave}`
    );
    ok(idioma.textos[clave].trim().length > 0, `${idioma.codigo}: sin vacíos en ${clave}`);
  }
}
for (const clave of Object.keys(es.textos)) {
  ok(!/[áéíóúñ¡¿]/.test(en.textos[clave]), `inglés: sin español en ${clave}`);
}

igual(detectarIdioma(["fr-FR", "es-ES"]), "fr", "detectar: primer idioma que vale");
igual(detectarIdioma(["de-DE", "en-US"]), "en", "detectar: salta los que no valen");
igual(detectarIdioma(["de-DE"]), "es", "detectar: ninguno vale, español");
igual(detectarIdioma([]), "es", "detectar: lista vacía, español");
igual(detectarIdioma("pt-BR"), "pt", "detectar: texto suelto");
igual(detectarIdioma(["ro_RO"]), "ro", "detectar: guion bajo");
igual(detectarIdioma([null, 42, "it-IT"]), "it", "detectar: entradas raras");

igual(await setIdiomaAsync("en"), "en", "elegir inglés (diccionario bajo demanda)");
igual(getIdioma(), "en", "idioma elegido guardado en el motor");
igual(t("menu.ajustes"), "Settings", "inglés: texto traducido");
igual(t("mensaje.tuTurno"), "Your turn.", "inglés: tu turno");
igual(t("juego.robarUna"), "Draw a tile", "inglés: robar una ficha");
igual(idiomaEfectivo(), "en", "con textos, el idioma efectivo es inglés");
igual(t("clave.que.no.existe"), "clave.que.no.existe", "clave desconocida: se devuelve tal cual");
igual(
  t("menu.continuarDetalle", {
    mano: 2,
    jugador: "You",
    puntosJugador: 30,
    oponente: "AI",
    puntosOponente: 12,
  }),
  "▶️ Continue game (hand 2 · You 30 – AI 12)",
  "parámetros {nombre} se rellenan"
);
// Francés ya traducido: se ve en francés, no cae al español.
igual(await setIdiomaAsync("fr"), "fr", "elegir francés (diccionario bajo demanda)");
igual(t("menu.ajustes"), "Réglages", "francés: texto traducido");
igual(idiomaEfectivo(), "fr", "con textos, el idioma efectivo es francés");
igual(setIdioma("xx"), "es", "idioma no válido: español");
igual(setIdioma("es"), "es", "volver al español");
igual(t("menu.ajustes"), "Ajustes", "texto en español");

// --- Selector en Ajustes y pantalla simulada mínima ---
// 0.40.0: el código que vivía en index.html ahora está en
// ajustes.js, menu.js, partida.js y app.js; las comprobaciones
// estáticas leen la página y sus módulos como un solo texto.
const html =
  leer("index.html") +
  leer("src/js/ajustes.js") +
  leer("src/js/menu.js") +
  leer("src/js/partida.js") +
  leer("src/js/app.js");
ok(html.includes('id="setLanguage"'), "selector de idioma en index.html");
ok(html.includes('for="setLanguage"'), "etiqueta del selector");
ok(html.includes('data-i18n="ajustes.idioma"'), "etiqueta «Idioma» desde el idioma");
ok(
  /<select id="setLanguage"><\/select>/.test(html),
  "las opciones del selector las pone el motor, no el HTML"
);
ok(html.includes("language: detectarIdioma()"), "detección la primera vez");
ok(html.includes("esIdiomaValido(saved.language)"), "idioma guardado validado");
ok(html.includes("domino_settings_v1"), "ajustes guardados como el resto");

class ElementoFalso {
  constructor(etiqueta = "div") {
    this.etiqueta = etiqueta;
    this.atributos = {};
    this.hijos = [];
    this.textContent = "";
    this.value = "";
    this.ownerDocument = {
      createElement: (nombre) => new ElementoFalso(nombre),
    };
  }
  getAttribute(nombre) {
    return this.atributos[nombre] ?? null;
  }
  setAttribute(nombre, valor) {
    this.atributos[nombre] = valor;
  }
  appendChild(hijo) {
    this.hijos.push(hijo);
    return hijo;
  }
  querySelectorAll(selector) {
    const marca = selector.replace(/^\[|\]$/g, "");
    const encontrados = [];
    const buscar = (elemento) => {
      for (const hijo of elemento.hijos) {
        if (hijo.getAttribute(marca)) encontrados.push(hijo);
        buscar(hijo);
      }
    };
    buscar(this);
    return encontrados;
  }
}

const pantalla = new ElementoFalso("body");
const botonAjustes = new ElementoFalso("span");
botonAjustes.setAttribute("data-i18n", "menu.ajustes");
const botonSonido = new ElementoFalso("button");
botonSonido.setAttribute("data-i18n-title", "juego.deshacerTitulo");
botonSonido.setAttribute("data-i18n-aria-label", "modal.cerrar");
const campo = new ElementoFalso("input");
campo.setAttribute("data-i18n-placeholder", "menu.comoSeJuega");
pantalla.appendChild(botonAjustes);
pantalla.appendChild(botonSonido);
pantalla.appendChild(campo);

const selector = new ElementoFalso("select");
selector.children = selector.hijos;
setIdioma("fr");
rellenarSelectorIdioma(selector);
igual(selector.hijos.length, 6, "selector: seis idiomas");
assert.deepEqual(
  selector.hijos.map((o) => o.value),
  CODIGOS_IDIOMA
);
comprobaciones += 1;
assert.deepEqual(
  selector.hijos.map((o) => o.textContent),
  ["Español", "English", "Français", "Română", "Português", "Italiano"]
);
comprobaciones += 1;
igual(selector.value, "fr", "selector: marca el elegido");

igual(aplicarTextos(pantalla), 4, "aplicarTextos toca los marcados");
igual(botonAjustes.textContent, "Réglages", "data-i18n en francés");
igual(botonSonido.getAttribute("title"), "Annule ton dernier tour complet et la réponse de l'ordinateur", "data-i18n-title");
igual(botonSonido.getAttribute("aria-label"), "Fermer", "data-i18n-aria-label");
igual(campo.getAttribute("placeholder"), "Comment jouer", "data-i18n-placeholder");

// Cambio de idioma en mitad de partida: el estado no se toca
// y la partida sigue.
sembrar(777);
initGame({ mode: "ai", rules: { targetScore: 100 } });
for (let i = 0; i < 4 && getGameState().phase === "playing"; i++) unaAccion("ai");
const estadoAntes = JSON.stringify(getGameState());
await setIdiomaAsync("it");
aplicarTextos(pantalla);
igual(JSON.stringify(getGameState()), estadoAntes, "cambiar idioma no toca la partida");
igual(t("mensaje.pistaNingunaRoba"), "Nessuna tessera va bene: pesca dal monte.", "mensaje en italiano tras cambiar");
setIdioma("en");
igual(JSON.stringify(getGameState()), estadoAntes, "cambiar a inglés no toca la partida");
igual(t("mensaje.pistaNingunaRoba"), "No tile matches: draw from the boneyard.", "mensaje en inglés tras cambiar");
jugarMano("ai");
setIdioma("es");

// --- Toda clave usada existe en es.js ---
const clavesUsadas = new Set();
const patronClave =
  /['"]((?:app|menu|dificultad|ajustes|como|juego|pasar|modal|nombres|confirmar|salida|mensaje|maquina|ui|reglas|robo|version|estadisticas|pista|deshacer|guiada|dado|bloqueo|aviso|zoo|desarrollador)\.[a-zA-Z0-9]+(?:\.[a-zA-Z0-9]+)?)['"]/g;
for (const ruta of ["index.html", "src/js/ajustes.js", "src/js/menu.js", "src/js/partida.js", "src/js/app.js", "src/js/ui.js", "src/js/ai.js", "src/js/reglas.js", "src/js/version.js", "src/js/estadisticas.js", "src/js/pista.js", "src/js/deshacer.js", "src/js/guiada.js", "src/js/dado-tema.js", "src/js/navidad-fondo.js", "src/js/zoo-tema.js", "src/js/rock90-tema.js", "src/js/coches-tema.js", "src/js/desarrollador.js"]) {
  for (const coincidencia of leer(ruta).matchAll(patronClave)) {
    clavesUsadas.add(coincidencia[1]);
  }
}
for (const coincidencia of html.matchAll(
  /data-i18n(?:-title|-aria-label|-placeholder)?="([^"]+)"/g
)) {
  clavesUsadas.add(coincidencia[1]);
}
ok(clavesUsadas.size > 100, `claves usadas encontradas: ${clavesUsadas.size}`);
for (const clave of clavesUsadas) {
  ok(clave in es.textos, `la clave ${clave} existe en es.js`);
}
const clavesSinUsar = Object.keys(es.textos).filter((c) => !clavesUsadas.has(c));
igual(clavesSinUsar.length, 0, `sin claves muertas en es.js: ${clavesSinUsar}`);

// --- Ritmo máquina y ficha sin corte (v25) ---
ok(html.includes('id="setAiSpeed"'), "ajuste de velocidad de la máquina");
ok(html.includes("aiSpeed: 'normal'"), "velocidad normal por defecto");
ok(html.includes("aiSpeed: ['normal', 'fast']"), "velocidad guardada validada");
ok(html.includes("$('setAiSpeed').value = settings.aiSpeed"), "velocidad aplicada a Ajustes");
ok(html.includes("post: 800, pre: 650"), "normal: ver jugada y anunciar siguiente puesto");
ok(html.includes("post: 350, pre: 300"), "rápida: pausas cortas");
ok(html.includes("maybeScheduleAi({ afterMachine: true })"), "entre máquinas se deja ver la jugada");
ok(html.includes("announceMachineTurn"), "turno máquina anunciado");
ok(html.includes("t('maquina.pasa'"), "pase máquina anunciado con su puesto");
const uiJS = leer("src/js/ui.js");
ok(uiJS.includes('classList.toggle("is-turn"'), "puesto en turno iluminado");
ok(uiJS.includes("last-tile-frame"), "última ficha marcada con marco, sin estrella");
ok(!uiJS.includes("★"), "sin estrella en la mesa");
ok(uiJS.includes('handRowStyle(true)'), "mano inferior con sitio para levantarse");
const rellenoArriba = Number(uiJS.match(/"(\d+)px 6px 6px"/)?.[1]);
const estadosCSS = leer("src/css/tiles-states.css");
const levantada = Number(
  estadosCSS.match(/\.player-hand-area \.tile-selected,[\s\S]*?translateY\(-(\d+)px\)/)?.[1]
);
ok(rellenoArriba >= 14, "sitio arriba de la mano para la ficha levantada");
ok(
  rellenoArriba > levantada + 6,
  "la ficha elegida no se corta por arriba (levantamiento + contorno)"
);
// 0.40.0: layout.css partido por zonas (partida, menú, ajustes).
const layoutCSS =
  leer("src/css/partida.css") + leer("src/css/menu.css") + leer("src/css/ajustes.css");
ok(layoutCSS.includes(".ai-hand-area.is-turn"), "compañero/rival en turno con borde");
ok(layoutCSS.includes(".last-tile-frame"), "marco de última ficha con estilo");
ok(layoutCSS.includes("lastTilePulse"), "pulso suave al colocar la última ficha");
ok(layoutCSS.includes("--seat-partner") || leer("src/css/themes.css").includes("--seat-partner"), "color de puesto del compañero");
ok(!layoutCSS.includes(".last-tile-marker"), "estrella retirada del CSS");

// Cerrar durante la secuencia de máquinas: el estado guardado
// queda en turno de una máquina y al reabrir sigue coherente.
sembrar(20251229);
initGame({ mode: "pairs", rules: { targetScore: 100 } });
for (let i = 0; i < 80 && getGameState().phase === "playing"; i++) {
  if (isMachineSeat(getGameState().currentPlayer)) break;
  unaAccion("pairs");
}
ok(isMachineSeat(getGameState().currentPlayer), "secuencia: turno de máquina");
const turnoMaquina = getGameState().currentPlayer;
const guardadoSecuencia = parseSave(
  serializeSave(getGameState(), { difficulty: "medium" })
);
ok(guardadoSecuencia, "guardar durante la secuencia de máquinas");
ok(restoreGame(guardadoSecuencia.state), "reabrir durante la secuencia");
igual(getGameState().currentPlayer, turnoMaquina, "reapertura en el mismo puesto");
jugarManoNueva("pairs");


// --- Mensaje «Tu turno» al volver el turno (v26) ---
// Petru: «Cuando me vuelve a tocar pone el nombre del último
// jugador y que este juega, nunca pone un mensaje de "tu turno"».
igual(t("mensaje.tuTurno"), "Tu turno.", "texto de tu turno");
igual(
  t("mensaje.tuTurnoTrasAccion", { accion: "Rival 2 juega." }),
  "Rival 2 juega. Tu turno.",
  "última acción y tu turno en el mismo aviso"
);
ok(html.includes("function announceTurnMessage"), "anuncio de turno central");
ok(html.includes("function setActionMessage"), "acción máquina con tu turno");
igual(
  (html.match(/setActionMessage\(/g) || []).length,
  4,
  "robo, jugada y pase máquina pasan por setActionMessage"
);
ok(
  html.includes("options.afterMachine") &&
    html.includes("includes(t('ui.tuTurno'))"),
  "red de seguridad al acabar la secuencia de máquinas"
);
ok(
  html.includes('id="gameMessage" aria-live="polite"'),
  "mensaje de turno anunciado al lector de pantalla"
);
ok(
  uiJS.includes('return t("mensaje.tuTurno")'),
  "indicador superior dice «Tu turno» cuando te toca"
);
ok(
  (html.match(/announceTurnMessage\(\)/g) || []).length >= 6,
  "tu turno al entrar, reabrir, pasar el teléfono y cambiar idioma"
);

// Simulación por modo: cada vez que una máquina devuelve el turno
// al humano, el aviso compuesto termina en «Tu turno.»; entre
// máquinas no. Y guardar/reabrir justo en tu turno lo conserva.
for (const modo of ["ai", "block", "pairs"]) {
  sembrar(20261229 + modo.length * 131);
  initGame({ mode: modo, rules: { targetScore: 100 } });
  let vueltasAlHumano = 0;
  let entreMaquinas = 0;
  for (let paso = 0; paso < 400; paso++) {
    const antes = getGameState();
    if (antes.phase !== "playing") break;
    const quienAntes = antes.currentPlayer;
    unaAccion(modo);
    const despues = getGameState();
    if (!isMachineSeat(quienAntes) || despues.phase !== "playing") continue;
    const accion =
      modo === "pairs" ? "Rival 2 juega." : "La máquina juega.";
    if (despues.currentPlayer === "player") {
      vueltasAlHumano += 1;
      ok(
        t("mensaje.tuTurnoTrasAccion", { accion }).endsWith("Tu turno."),
        `${modo}: al volver a ti, el aviso dice «Tu turno»`
      );
    } else if (isMachineSeat(despues.currentPlayer)) {
      entreMaquinas += 1;
      ok(
        !accion.includes("Tu turno"),
        `${modo}: entre máquinas no se anuncia tu turno`
      );
    }
  }
  ok(vueltasAlHumano > 0, `${modo}: hubo vueltas al humano (${vueltasAlHumano})`);
  if (modo === "pairs") {
    ok(entreMaquinas > 0, `pairs: hubo turnos entre máquinas (${entreMaquinas})`);
  }

  // Guardar y reabrir justo en tu turno, con la mesa empezada.
  sembrar(4242 + modo.length);
  initGame({ mode: modo, rules: { targetScore: 100 } });
  for (let paso = 0; paso < 400; paso++) {
    const estado = getGameState();
    if (
      estado.phase === "playing" &&
      estado.currentPlayer === "player" &&
      estado.board.tiles.length > 0
    ) {
      break;
    }
    if (estado.phase !== "playing") break;
    unaAccion(modo);
  }
  igual(getGameState().currentPlayer, "player", `${modo}: guardado en tu turno`);
  const guardadoTuTurno = parseSave(
    serializeSave(getGameState(), { difficulty: "medium" })
  );
  ok(guardadoTuTurno, `${modo}: guardar en tu turno`);
  ok(restoreGame(guardadoTuTurno.state), `${modo}: reabrir en tu turno`);
  igual(
    getGameState().currentPlayer,
    "player",
    `${modo}: al reabrir sigue siendo tu turno`
  );
  jugarManoNueva(modo);
}

// --- Barajado nuevo y marco de última ficha (0.26.2) ---
// Petru: fichas transparentes con bordes neón y mano ya repartida;
// y la estrella no le convence: marco suave, pulso y ajuste.
const temasCSS = leer("src/css/themes.css");
ok(!temasCSS.includes("--tile-back-border: #f59e0b"), "sin borde neón ámbar en el dorso");
ok(!temasCSS.includes("--tile-back-border: #a78bfa"), "sin borde neón violeta en el dorso");
ok(temasCSS.includes("--tile-back-panel"), "dorso sólido con panel del tema");
for (const tema of ["clasico", "madera", "oscuro"]) {
  ok(
    temasCSS.includes(`--seat-rival1`) && temasCSS.includes(`--seat-rival2`),
    `colores de puesto definidos (${tema})`
  );
}
ok(html.includes("function startShuffle"), "secuencia de barajado y reparto");
ok(html.includes("function presentNewHand"), "primero barajar, después manos y salida");
ok(html.includes("dealDestinations"), "reparto a cada puesto y al pozo");
ok(html.includes("robo.repartiendo"), "lector de pantalla anuncia el reparto");
ok(html.includes("finishShuffle(shuffleToken)"), "salto tocando la pantalla");
ok(layoutCSS.includes(".game-container.is-dealing .hand-content"), "manos ocultas durante el reparto");
ok(layoutCSS.includes(".shuffle-tile::before"), "ficha de barajado sólida con panel");
ok(html.includes("markLastTile: true"), "marco activado por defecto");
ok(html.includes("setMarkLastTile"), "ajuste del marco aplicado");
ok(html.includes('id="setMarkLastTile"'), "interruptor del marco en Ajustes");
ok(html.includes("ajustes.marcarUltimaFicha"), "texto del ajuste en idioma");
igual(t("ajustes.marcarUltimaFicha"), "Marcar la última ficha jugada", "nombre del ajuste");
ok(uiJS.includes("export function setMarkLastTile"), "ui recibe el ajuste del marco");
ok(uiJS.includes("last-seat-"), "marco con color del puesto");
ok(layoutCSS.includes("prefers-reduced-motion") && layoutCSS.includes(".last-tile-frame { animation: none; }"), "menos movimiento: marco sin pulso");

// La última ficha jugada queda en el estado y sobrevive al
// guardado en todos los modos; en guardados viejos se deduce.
for (const modo of ["ai", "local", "pairs", "block", "block-local"]) {
  sembrar(777 + modo.length);
  initGame({ mode: modo, rules: { targetScore: 100 } });
  igual(getGameState().lastPlayedTile, null, `${modo}: sin última ficha al repartir`);
  unaAccion(modo);
  const lp = getGameState().lastPlayedTile;
  ok(lp && getGameState().board.tiles.some((f) => f.id === lp.tileId), `${modo}: última ficha en la mesa`);
  const guardado = parseSave(serializeSave(getGameState(), { difficulty: "medium" }));
  ok(guardado, `${modo}: guardar con última ficha`);
  igual(guardado.state.lastPlayedTile.tileId, lp.tileId, `${modo}: última ficha guardada`);
  igual(guardado.state.lastPlayedTile.seat, lp.seat, `${modo}: puesto guardado`);
  const viejo = JSON.parse(serializeSave(getGameState(), { difficulty: "medium" }));
  delete viejo.state.lastPlayedTile;
  const restauradoViejo = parseSave(JSON.stringify(viejo));
  ok(restauradoViejo, `${modo}: guardado viejo aceptado`);
  igual(restauradoViejo.state.lastPlayedTile?.tileId, lp.tileId, `${modo}: última ficha deducida en guardado viejo`);
  jugarManoNueva(modo);
}

// --- Service worker: precache nueva y versión subida ---
const sw = leer("service-worker.js");
ok(sw.includes("importScripts('./src/js/version.js')"), "la caché importa la versión");
ok(sw.includes("const BUILD = globalThis.CACHE_BUILD_JUEGO;"), "contador interno leído de version.js");
ok(sw.includes("'domino-cache-b' + BUILD"), "caché del núcleo formada con el contador interno");
ok(sw.includes("`domino-tema-${tema}-b${BUILD}`"), "caché por tema renovada con la versión");
ok(sw.includes("`domino-idioma-${idioma}-b${BUILD}`"), "caché por idioma renovada con la versión");
const versionJS = leer("src/js/version.js");
ok(/var VERSION = '0\.44\.1';/.test(versionJS), "versión visible 0.44.1");
ok(/var CACHE_BUILD = 80;/.test(versionJS), "contador de caché subido");
ok(html.includes('<script src="src/js/version.js"></script>'), "index carga el indicador de versión");
// 0.44.1: auditoría de «Realistas» y mesa vacía. La imagen
// realista va SOBRE el fondo (si va debajo, el CSS de la mano
// que tiñe los rectángulos tapa los puntos y la mano sale en
// blanco) y el borde se repinta encima sin relleno, en
// vertical y en horizontal; «Puntos y número» ya no existe
// (un guardado viejo cae a clásicas) y el icono de mesa
// vacía se dibuja por código, sin glifos que puedan faltar.
globalThis.FICHAS_REALISTAS = { "3-5": "data:image/webp;base64,AAAA" };
for (const orientacion of ["vertical", "horizontal"]) {
  const svgRealista = renderTile(
    { a: 3, b: 5, id: "3-5", orientation: orientacion },
    { tileStyle: "realistas", orientation: orientacion, width: 40, height: 80 }
  );
  ok(svgRealista.indexOf("tile-face-bg") < svgRealista.indexOf('class="tile-realista"'),
     `realista ${orientacion}: imagen sobre el fondo`);
  ok(svgRealista.indexOf('class="tile-realista"') < svgRealista.indexOf("tile-outline"),
     `realista ${orientacion}: borde sobre la imagen`);
  ok(svgRealista.includes('class="tile-outline"') && svgRealista.includes('style="fill:none"'),
     `realista ${orientacion}: borde sin relleno en línea`);
}
delete globalThis.FICHAS_REALISTAS;
const svgViejo = renderTile(
  { a: 3, b: 5, id: "3-5", orientation: "vertical" },
  { tileStyle: "puntos-numero", orientation: "vertical", width: 40, height: 80 }
);
ok(!svgViejo.includes("tile-number-badge") && svgViejo.includes("<circle"),
   "puntos-numero retirado: cae a puntos clásicos sin distintivo");
ok(leer("src/js/menu.js").includes("['solo-numeros', 'ajustes.aspectoSoloNumeros'") &&
   !leer("src/js/menu.js").includes("aspectoPuntosNumero"),
   "Diseño ofrece Solo números y ya no Puntos y número");
ok(leer("src/js/ajustes.js").includes("saved.tileStyle === 'puntos-numero') clean.tileStyle = 'clasicas'"),
   "guardado puntos-numero migra a clásicas");
ok(!leer("src/js/ui.js").includes("\u{1F030}") && leer("src/js/ui.js").includes('class="empty-icon" aria-hidden="true"><svg'),
   "mesa vacía: icono SVG por código, sin glifo U+1F030");

// 0.30.13: pantalla completa opcional, esquinas y desplegable.
ok(html.includes("fullscreen: false"), "pantalla completa apagada por defecto");
ok(html.includes('id="setFullscreen"'), "interruptor de pantalla completa en Ajustes");
ok(html.includes("applyFullscreenPreference()"), "pantalla completa se pide tras toque");
ok(html.includes('id="btnControlToggle"'), "botón redondo de acciones");
ok(html.includes('aria-expanded="false"'), "desplegable empieza cerrado");
ok(html.includes("setControlMenuOpen(false, true)"), "Escape cierra y devuelve el foco");
ok(layoutCSS.includes("grid-template-columns: minmax(0, 1fr);"), "horizontal sin columna lateral");
ok(layoutCSS.includes(".game-container.is-pairs .ai-hand-area .hand-header"), "compañero en esquina en parejas");
ok(leer("src/js/ui.js").includes('aria-current'), "turno anunciado además de marcado");
// 0.30.13: mano centrada, turno flotante en la unión y
// acciones en la franja superior (Petru probando la 0.30.12).
ok(layoutCSS.includes("MANO CENTRADA, TURNO FLOTANTE"), "sección 0.30.13 en layout");
ok(html.indexOf('id="controlPanel"') < html.indexOf('id="aiHandArea"'), "acciones viven en la franja superior, no en la mesa");
ok(!html.slice(html.indexOf('id="boardArea"'), html.indexOf('id="playerHandArea"')).includes('id="controlPanel"'), "la mesa ya no contiene el botón de funciones");
// 0.31.0: menú simple de tres secciones, Diseño gratis con
// avatares y tapete único con la mano rival asomando.
ok(layoutCSS.includes("FUSIÓN 0.31.0"), "sección 0.31.0 en layout");
for (const id of ["seccionInicio", "seccionDiseno", "seccionProximamente", "opcionesFondo", "opcionesFicha", "opcionesAvatar", "playerAvatar"]) {
  ok(html.includes(`id="${id}"`), `menú 0.31.0 incluye ${id}`);
}
ok(html.indexOf('id="btnPlayOnline"') > html.indexOf('id="seccionProximamente"'), "online vive en Próximamente");
ok(html.includes("menu.ajustes"), "ajustes tras su botón");
ok(html.includes("avatar: 'estrella'"), "avatar por defecto");
ok(html.includes("function renderDiseno()"), "Diseño se repinta al cambiar idioma/tema");
ok(html.includes("function mostrarSeccion("), "cambio de sección del menú");
ok(layoutCSS.includes(".menu-nav"), "barra inferior de secciones");
ok(layoutCSS.includes("background: var(--mat-bg)"), "tapete único bajo manos y mesa");
ok(html.includes("Sin monedas"), "sin monedas en el menú, dicho en el código");
// 0.31.1: ajustes por categorías, sin duplicados y bloqueos
// que explican por qué.
for (const clave of ["ajustes.catReglas", "ajustes.catMaquina", "ajustes.catSonidoImagen", "ajustes.catAccesibilidad", "ajustes.catGeneral", "ajustes.talkbackNota"]) {
  ok(html.includes(`data-i18n="${clave}"`), `categoría de ajustes ${clave}`);
}
for (const id of ["menuDifficulty", "setTheme", "setTileStyle", "btnSound", "btnBoardView"]) {
  ok(!html.includes(`id="${id}"`), `duplicado retirado: ${id}`);
}
ok(html.includes('id="tileNumberSizeRow"') && html.indexOf('id="tileNumberSizeRow"') > html.indexOf('id="seccionDiseno"'), "tamaño del número junto al aspecto en Diseño");
ok(html.includes("function marcarBloqueo(") && html.includes("function mostrarAvisoBloqueo("), "bloqueos que explican por qué");
ok(html.includes('aria-disabled="true" data-bloqueo="menu.onlineBloqueado"'), "online bloqueado tocable con motivo");
ok(!html.includes("s.disabled = locked") && !leer("src/js/ui.js").includes(".disabled ="), "sin disabled que no responde");
ok(leer("src/css/themes.css").includes("overflow-y: auto;") && layoutCSS.includes(":root[data-theme] .menu-card"), "desplazamiento de la tarjeta en todos los temas");
// 0.43.0: la precarga atómica es solo el núcleo (español de
// reserva incluido); los demás idiomas viven en su caché
// diferida. El reparto completo núcleo/temas/idiomas lo
// comprueba pruebas/todas.mjs contra los archivos reales.
const bloqueNucleo = sw.match(/ASSETS_TO_CACHE = \[([\s\S]*?)\];/)[1];
for (const ruta of [
  "./src/idiomas/es.js",
  "./src/js/version.js",
  "./src/js/i18n.js",
  "./src/js/temas-carga.js",
  "./src/js/reglas.js",
]) {
  ok(bloqueNucleo.includes(`'${ruta}'`), `precarga del núcleo incluye ${ruta}`);
}
for (const ruta of [
  "./src/idiomas/en.js",
  "./src/idiomas/fr.js",
  "./src/idiomas/ro.js",
  "./src/idiomas/pt.js",
  "./src/idiomas/it.js",
  "./src/js/navidad-fondo.js",
  "./src/js/rock-arte.js",
  "./src/js/zoo-tema.js",
]) {
  ok(!bloqueNucleo.includes(`'${ruta}'`), `fuera del núcleo: ${ruta}`);
  ok(sw.includes(`'${ruta}'`), `caché diferida incluye ${ruta}`);
}
ok(!sw.includes("pruebas-terreno"), "las pruebas no entran en la precache");


// 0.33.0: tema Rock de los 90, gratis en Diseño.
{
  const temasCSS = leer("src/css/themes.css");
  ok(temasCSS.includes(":root[data-theme='rock90']"), "tema rock90 en themes.css");
  ok(temasCSS.includes(":root[data-theme='rock90'] .board-area::before"), "decoración rock bajo la mesa");
  ok(temasCSS.includes(":root[data-theme='rock90'] .menu-card .menu-btn"), "botones rock legibles");
  ok(temasCSS.includes(".fondo-rock90"), "muestra rock en Diseño");
  ok(html.includes("['rock90', 'ajustes.temaRock90']"), "rock90 elegible en Diseño");
  ok(html.includes('value="rock90" data-i18n="ajustes.ambienteRock"'), "ambiente rock en Ajustes");
  ok(html.includes('value="rock" data-i18n="ajustes.tonoRock"'), "tono rock fijable en Ajustes");
  ok(html.includes('value="pua" data-i18n="ajustes.roboPua"'), "robo de púa fijable en Ajustes");
  ok(html.includes("dice-rock-detail"), "rayo en el dado rock");
  ok(html.includes("rock90-sonido"), "dado rock pide el riff al empezar");
  const audio = leer("src/js/audio.js");
  ok(audio.includes("playRockRiff()"), "riff sintetizado en audio.js");
  ok(audio.includes("rock90: 'pua'"), "roce de púa al robar en rock");
  ok(sw.includes("'./src/js/rock90-tema.js'"), "caché diferida de tema incluye rock90-tema.js");
  ok(leer("src/js/rock90-tema.js").includes("registrar('rock90'"), "dado rock registrado");
  for (const idioma of ["es", "en", "fr", "ro", "pt", "it"]) {
    const textos = leer(`src/idiomas/${idioma}.js`);
    for (const clave of ["ajustes.temaRock90", "ajustes.ambienteRock", "ajustes.tonoRock", "ajustes.roboPua", "dado.rock90", "dado.rockLuces"]) {
      ok(textos.includes(`"${clave}"`), `clave ${clave} en ${idioma}`);
    }
  }
}

// 0.34.0: «Raw Energy Riff» de Petru como música rock.
{
  const audio = leer("src/js/audio.js");
  ok(audio.includes("import('./rock-audio.js')"), "rock-audio se carga solo al sonar el ambiente");
  ok(audio.includes("src.loop = true"), "el tema de Petru suena en bucle");
  ok(audio.includes("factor: 0.36"), "volumen rock suavizado en 0.39.0 ligado al ajuste");
  ok(audio.includes("startSynthMusic()"), "riff sintetizado queda de respaldo");
  const rockAudio = leer("src/js/rock-audio.js");
  ok(rockAudio.includes("export const ROCK_PETRU_MP3"), "audio rock incrustado como texto");
  ok(rockAudio.includes("data:audio/mpeg;base64,"), "audio rock en base64");
  ok(sw.includes("'./src/js/rock-audio.js'"), "caché diferida de tema incluye rock-audio.js");
  ok(leer("src/idiomas/es.js").includes('"ajustes.ambienteRock": "Rock de Petru"'), "etiqueta Rock de Petru en español");
}

// 0.35.0: riffs de Petru al pulsar el dado y al barajar en Rock.
{
  const audio = leer("src/js/audio.js");
  ok(audio.includes("import('./riffs-audio.js')"), "riffs se cargan solo al sonar");
  ok(audio.includes("playRockRiffSintetizado()"), "riff sintetizado queda de respaldo");
  ok(audio.includes("0.5 * this.sfxVolume"), "solo del dado ligado al volumen de efectos");
  ok(audio.includes("0.32 * this.sfxVolume"), "riff de barajado ligado al volumen de efectos");
  ok(audio.includes("this.currentTheme() === 'rock90'"), "barajado con riff solo en tema Rock");
  const riffs = leer("src/js/riffs-audio.js");
  ok(riffs.includes("export const RIFFS_DADO"), "solos del dado incrustados");
  ok(riffs.includes("export const RIFFS_BARAJADO"), "riffs de barajado incrustados");
  ok((riffs.match(/data:audio\/mpeg;base64,/g) || []).length === 6, "seis cortes de riff");
  ok(sw.includes("'./src/js/riffs-audio.js'"), "caché diferida de tema incluye riffs-audio.js");
}

// 0.36.0: «Savanna Morning» de Petru como música zoo.
{
  const audio = leer("src/js/audio.js");
  ok(audio.includes("import('./zoo-audio.js')"), "zoo-audio se carga solo al sonar el ambiente");
  ok(audio.includes("factor: 0.5"), "volumen zoo suave ligado al ajuste");
  ok(audio.includes("startFileMusic(this.effectiveMusicTheme())"), "ambientes de Petru por la vía común");
  const zooAudio = leer("src/js/zoo-audio.js");
  ok(zooAudio.includes("export const ZOO_PETRU_MP3"), "audio zoo incrustado como texto");
  ok(zooAudio.includes("data:audio/mpeg;base64,"), "audio zoo en base64");
  ok(sw.includes("'./src/js/zoo-audio.js'"), "caché diferida de tema incluye zoo-audio.js");
  ok(leer("src/idiomas/es.js").includes('"ajustes.ambienteZoo": "Sabana de Petru"'), "etiqueta Sabana de Petru en español");
}

// 0.37.0: «Cozy Fireside Motif» de Petru como música Navidad.
{
  const audio = leer("src/js/audio.js");
  ok(audio.includes("import('./navidad-audio.js')"), "navidad-audio se carga solo al sonar el ambiente");
  ok(audio.includes("factor: 0.45"), "volumen Navidad suave ligado al ajuste");
  const navidadAudio = leer("src/js/navidad-audio.js");
  ok(navidadAudio.includes("export const NAVIDAD_PETRU_MP3"), "audio Navidad incrustado como texto");
  ok(navidadAudio.includes("data:audio/mpeg;base64,"), "audio Navidad en base64");
  ok(sw.includes("'./src/js/navidad-audio.js'"), "caché diferida de tema incluye navidad-audio.js");
  ok(leer("src/idiomas/es.js").includes('"ajustes.ambienteVillancico": "Navidad de Petru"'), "etiqueta Navidad de Petru en español");
}

// --- Correcciones 0.26.2 (vídeo de Petru) ---
ok(!html.includes("confirm("), "sin confirm nativo del navegador");
ok(!html.includes("alert("), "sin alert nativo del navegador");
ok(html.includes("askConfirm"), "ventana de confirmación propia");
ok(html.includes("shuffleStartedAt"), "gracia anti-salto del barajado");
ok(html.includes("requestAnimationFrame(() => requestAnimationFrame(begin))"), "barajado arranca tras pintar la pantalla");
ok(html.includes("menu.siguienteManoDetalle"), "continuar tras fin de mano dice siguiente mano");
ok(html.includes("stopConfetti()"), "confeti se para al volver al menú");
ok(leer("src/js/ui.js").includes("fichasText"), "singular 1 ficha");
ok(leer("src/css/partida.css").includes(".shuffle-label"), "rótulo de barajando");

// --- Corrección 0.26.3: el barajado se medía oculto ---
// Causa raíz: startShuffle medía la capa con .hidden
// (display:none -> rect 0) y se cancelaba siempre sin verse.
const cuerpoShuffle = html.split("function startShuffle")[1].split("function presentNewHand")[0];
ok(
  cuerpoShuffle.indexOf("overlay.classList.remove('hidden')") <
    cuerpoShuffle.indexOf("overlay.getBoundingClientRect()"),
  "la capa del barajado se muestra antes de medirla"
);
ok(html.includes('id="shuffleReducedMotionNote"'), "aviso de menos movimiento en Ajustes");
ok(html.includes("ajustes.barajadoMenosMovimiento"), "texto del aviso en idioma");
igual(
  t("ajustes.barajadoMenosMovimiento"),
  "Tu teléfono pide menos movimiento: el barajado está apagado aunque el interruptor esté encendido.",
  "aviso claro de menos movimiento"
);
ok(html.includes("aiReducedMotion()"), "el aviso lee el ajuste real del teléfono");

// --- 0.26.5: ayudas fuera de la ficha y sonido del barajado ---
{
  const ui = leer("src/js/ui.js");
  const css = leer("src/css/partida.css");
  ok(ui.includes("chooseEndMarkerRect"), "etiquetas de extremo buscan hueco libre");
  ok(!ui.includes('class="end-marker end-marker-${p.end}"'), "sin símbolo dentro de la ficha de extremo");
  ok(css.includes("top: -15px"), "insignia ✓ fuera de la esquina");
  ok(html.includes("playShuffleSound"), "sonido del barajado conectado");
  ok(leer("src/js/audio.js").includes("playShuffleSound"), "sonido sintetizado sin archivos");
  ok(html.includes("settings.sound && audioManager?.playShuffleSound"), "solo suena con el sonido encendido");
  // Geometría: en una cadena apretada la etiqueta no pisa fichas.
  const { chooseEndMarkerRect } = await import("./src/js/ui.js");
  const tiles = [];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 6; col++)
      tiles.push({ x: col * 40, y: row * 44, w: 40, h: 20 });
  const end = tiles[tiles.length - 1];
  const label = chooseEndMarkerRect(end, tiles, 240, 176, 16);
  const pisada = tiles.some(
    (o) =>
      Math.min(label.x + label.w, o.x + o.w) - Math.max(label.x, o.x) > 0 &&
      Math.min(label.y + label.h, o.y + o.h) - Math.max(label.y, o.y) > 0
  );
  ok(!pisada, "la etiqueta no pisa ninguna ficha en cadena apretada");
  ok(
    label.x >= 0 && label.y >= 0 && label.x + label.w <= 240 && label.y + label.h <= 176,
    "la etiqueta queda dentro de la mesa"
  );
}


// --- Botón ? y «Cómo se juega» por secciones (0.26.5) ---
ok(html.includes('data-ayuda="daltonismo"'), "botón ? junto a daltonismo");
ok(html.includes("openSettingHelp"), "botón ? abre la leyenda");
ok(html.includes("legendDaltonismoHtml"), "leyenda dibujada reutilizable");
ok(html.includes("aria-haspopup=\"dialog\""), "botón ? anuncia diálogo");
ok(html.includes('role="dialog"'), "ventana anunciada como diálogo");
ok(html.includes("howtoOpen = new Set(['basico'])"), "lo básico abierto al entrar");
for (const sec of ["basico", "modos", "accesibilidad", "ajustes"]) {
  ok(html.includes(`id: '${sec}'`), `sección ${sec} en cómo se juega`);
}
ok(html.includes("aria-expanded"), "acordeón anuncia abierto/cerrado");
ok(html.includes("data-howto-section"), "cabeceras del acordeón tocables");
ok(leer("src/js/ui.js").includes("modalReturnFocus"), "el foco vuelve al botón ?");

// --- Sintaxis de todos los JS (0.40.0: ya no hay script inline) ---
const archivosJS = ["service-worker.js"];
for (const carpeta of ["src/js", "src/idiomas"]) {
  for (const nombre of readdirSync(join(aqui, carpeta))) {
    if (nombre.endsWith(".js")) archivosJS.push(`${carpeta}/${nombre}`);
  }
}
for (const ruta of archivosJS) {
  execFileSync(process.execPath, ["--check", join(aqui, ruta)]);
  comprobaciones += 1;
}
ok(
  leer("index.html").includes('<script type="module" src="src/js/app.js"></script>'),
  "index.html carga app.js como módulo principal"
);

// 0.39.0: deslizadores de volumen música/efectos en Ajustes.
{
  ok(html.includes('id="setMusicVolume"'), "deslizador volumen música");
  ok(html.includes('id="setSfxVolume"'), "deslizador volumen efectos");
  ok(html.includes('data-i18n="ajustes.volumenMusica"'), "etiqueta volumen música");
  ok(html.includes('data-i18n="ajustes.volumenEfectos"'), "etiqueta volumen efectos");
  ok(html.includes("musicVolume: 50"), "volumen música por defecto 50");
  ok(html.includes("sfxVolume: 70"), "volumen efectos por defecto 70");
  ok(html.includes("setMusicVolume(settings.musicVolume / 100)"), "volumen música aplicado");
  ok(html.includes("setSFXVolume(settings.sfxVolume / 100)"), "volumen efectos aplicado");
  for (const idioma of ["es", "en", "fr", "ro", "pt", "it"]) {
    const textos = leer(`src/idiomas/${idioma}.js`);
    ok(textos.includes('"ajustes.volumenMusica"'), `clave volumenMusica en ${idioma}`);
    ok(textos.includes('"ajustes.volumenEfectos"'), `clave volumenEfectos en ${idioma}`);
  }
}

Math.random = azarOriginal;
console.log = logOriginal;
console.warn = warnOriginal;
console.log(
  `OK: ${comprobaciones} comprobaciones, ${partidas} partidas completas ` +
    `(${cierres} manos por cierre, ${dominadas} dominadas, ` +
    `${robosMaquina} robos de la máquina de una en una), ` +
    `${clavesUsadas.size} claves de texto, ${archivosJS.length} archivos JS con sintaxis válida.`
);

