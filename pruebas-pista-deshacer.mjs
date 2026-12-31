/**
 * Pruebas de la pista explicada y el deshacer seguro
 * (tandas noche 2, en local).
 *
 * Se ejecutan con: node pruebas-pista-deshacer.mjs
 * No forman parte del juego: no están en la precache del
 * service worker.
 *
 * Comprueban la recomendación y sus motivos con posiciones
 * construidas a mano, y el deshacer simulando turnos completos
 * con el motor real (tu jugada/robo/pase + respuesta de la
 * máquina): tras deshacer, el estado tiene que ser exactamente
 * el de antes del turno, y la partida guardada tiene que ser
 * la restaurada, no la deshecha.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { recomendarPista } from "./src/js/pista.js";
import {
  crearHistorialDeshacer,
  esModoDeshacible,
} from "./src/js/deshacer.js";
import {
  initGame,
  playTile,
  drawTile,
  passTurn,
  aiPlayStep,
  isMachineSeat,
  getGameState,
  getPlayableFor,
  restoreGame,
  changeAIDifficulty,
} from "./src/js/game.js";
import {
  cleanGameState,
  serializeSave,
  parseSave,
} from "./src/js/save.js";
import es from "./src/idiomas/es.js";
import en from "./src/idiomas/en.js";

const aqui = dirname(fileURLToPath(import.meta.url));
const ficha = (a, b) => ({
  a: Math.min(a, b),
  b: Math.max(a, b),
  id: `${Math.min(a, b)}-${Math.max(a, b)}`,
  isDouble: a === b,
  orientation: "horizontal",
});
const mesa = (tiles, leftValue, rightValue) => ({
  tiles,
  leftValue,
  rightValue,
  history: [],
});
const clavesMotivos = (rec) => rec.motivos.map((m) => m.clave);

// ---------- Pista: posiciones construidas ----------

// Ganar la mano manda sobre todo.
{
  const rec = recomendarPista({
    board: mesa([ficha(3, 5)], 3, 5),
    hand: [ficha(5, 5)],
  });
  assert.equal(rec.tile.id, "5-5");
  assert.deepEqual(clavesMotivos(rec), ["pista.motivo.ganaMano"]);
}

// Doble de muchos puntos antes que una ficha pequeña.
{
  const rec = recomendarPista({
    board: mesa([ficha(1, 6)], 6, 1),
    hand: [ficha(6, 6), ficha(1, 2), ficha(3, 4)],
  });
  assert.equal(rec.tile.id, "6-6");
  assert.equal(rec.side, "left");
  assert.ok(clavesMotivos(rec).includes("pista.motivo.esDoble"));
  assert.ok(clavesMotivos(rec).includes("pista.motivo.muchosPuntos"));
}

// Dejar los dos extremos iguales se cuenta como motivo.
{
  const rec = recomendarPista({
    board: mesa([ficha(2, 5)], 2, 5),
    hand: [ficha(2, 5), ficha(2, 0), ficha(5, 1)],
  });
  assert.equal(rec.tile.id, "2-5");
  assert.ok(clavesMotivos(rec).includes("pista.motivo.extremosIguales"));
}

// Cerrar un extremo: todas las fichas con 4 ya están a la vista
// (seis en la mesa y el 4-6 en tu mano), así que al ponerlo el
// rival no puede jugar por el 4. Solo información pública.
{
  const enMesa = [
    ficha(0, 4), ficha(1, 4), ficha(2, 4),
    ficha(3, 4), ficha(4, 4), ficha(4, 5),
  ];
  const rec = recomendarPista({
    board: mesa(enMesa, 6, 0),
    hand: [ficha(4, 6), ficha(0, 1), ficha(2, 3)],
  });
  assert.equal(rec.tile.id, "4-6");
  assert.equal(rec.side, "left");
  assert.ok(clavesMotivos(rec).includes("pista.motivo.cierraExtremo"));
}

// Pase oído: el rival ya pasó al 0, dejárselo en un extremo suma.
{
  const rec = recomendarPista({
    board: mesa([ficha(3, 4)], 3, 4),
    hand: [ficha(0, 3), ficha(1, 4), ficha(2, 2)],
    passes: [{ seat: "opponent", ends: [0, 2] }],
    rivalSeats: ["opponent"],
  });
  assert.equal(rec.tile.id, "0-3");
  assert.ok(clavesMotivos(rec).includes("pista.motivo.rivalPaso"));
}

// Sin jugada no hay recomendación: robar o pasar, como hasta ahora.
{
  const rec = recomendarPista({
    board: mesa([ficha(3, 4)], 3, 4),
    hand: [ficha(0, 1), ficha(2, 2)],
  });
  assert.equal(rec, null);
}

// Salida con la mesa vacía: doble alto con respuesta.
{
  const rec = recomendarPista({
    board: mesa([], null, null),
    hand: [ficha(5, 6), ficha(6, 6), ficha(0, 1)],
  });
  assert.equal(rec.salida, true);
  assert.equal(rec.tile.id, "6-6");
}

// Salida forzada de la primera mano: el motivo es ese, sin inventar.
{
  const mano = [ficha(6, 6), ficha(0, 1)];
  const rec = recomendarPista({
    board: mesa([], null, null),
    hand: mano,
    playable: [{ tile: mano[0], sides: ["left"] }],
    salidaForzada: true,
  });
  assert.deepEqual(clavesMotivos(rec), ["pista.motivo.salidaForzada"]);
}

// Determinista: la misma posición recomienda siempre lo mismo.
// (La función ni siquiera recibe la mano del rival ni el pozo:
// no puede mirar fichas ocultas.)
{
  const entrada = {
    board: mesa([ficha(2, 6)], 6, 2),
    hand: [ficha(6, 3), ficha(2, 4), ficha(0, 6), ficha(2, 2)],
    passes: [{ seat: "opponent", ends: [1, 1] }],
    rivalSeats: ["opponent"],
  };
  assert.deepEqual(recomendarPista(entrada), recomendarPista(entrada));
}

// Todas las claves nuevas existen en español e inglés, con los
// mismos huecos {…} en los dos idiomas.
const CLAVES_NUEVAS = [
  "juego.deshacer", "juego.deshacerTitulo",
  "deshacer.noDisponibleModo", "deshacer.hecho", "deshacer.nada",
  "pista.recomienda", "pista.recomiendaSalida",
  "pista.extremoIzquierdo", "pista.extremoDerecho",
  "pista.recomendadaAria",
  "pista.motivo.ganaMano", "pista.motivo.muchosPuntos",
  "pista.motivo.esDoble", "pista.motivo.teDejaSeguir",
  "pista.motivo.sinRespuesta", "pista.motivo.extremosIguales",
  "pista.motivo.cierraExtremo", "pista.motivo.rivalPaso",
  "pista.motivo.cuidaCompanero", "pista.motivo.unicaJugada",
  "pista.motivo.salidaForzada", "pista.motivo.salidaConRespuesta",
  "pista.motivo.salidaEquilibrada", "pista.motivo.equilibrada",
];
for (const clave of CLAVES_NUEVAS) {
  assert.equal(typeof es.textos[clave], "string", `falta ${clave} en es`);
  assert.equal(typeof en.textos[clave], "string", `falta ${clave} en en`);
  const huecos = (texto) =>
    [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(
    huecos(es.textos[clave]),
    huecos(en.textos[clave]),
    `huecos distintos en ${clave}`
  );
}

// ---------- Deshacer: simulación con el motor real ----------

changeAIDifficulty("medium");

function fotoLimpia(state) {
  return cleanGameState(JSON.parse(JSON.stringify(state)));
}

/** La máquina juega su turno entero, paso a paso como en pantalla. */
function turnoMaquina() {
  for (let i = 0; i < 60; i++) {
    const state = getGameState();
    if (state.phase !== "playing" || !isMachineSeat(state.currentPlayer)) {
      return;
    }
    assert.ok(aiPlayStep(), "la máquina debe poder actuar en su turno");
  }
  assert.fail("turno de máquina demasiado largo");
}

/**
 * Un turno humano completo tal como lo registra index.html:
 * foto al empezar, registrar cada acción, respuesta de la
 * máquina y foto del turno siguiente al volver el turno.
 * Devuelve la foto de antes del turno y qué pasó en él.
 */
function turnoHumanoCompleto(historial) {
  const antes = fotoLimpia(getGameState());
  assert.equal(getGameState().currentPlayer, "player");
  let robo = false;
  let paso = false;
  for (let i = 0; i < 40; i++) {
    const state = getGameState();
    if (state.phase !== "playing" || state.currentPlayer !== "player") break;
    const jugables = getPlayableFor("player");
    if (jugables.length > 0) {
      assert.ok(playTile("player", jugables[0].tile.id, jugables[0].sides[0]));
      historial.registrarAccionHumana();
    } else if (state.options.reglas.pozo.presente && state.stock.length > 0) {
      assert.ok(drawTile("player"));
      historial.registrarAccionHumana();
      robo = true;
    } else {
      assert.ok(passTurn("player"));
      historial.registrarAccionHumana();
      paso = true;
    }
  }
  turnoMaquina();
  const despues = getGameState();
  if (despues.phase === "playing" && despues.currentPlayer === "player") {
    historial.alEmpezarTurnoHumano(despues);
  }
  return { antes, robo, paso, terminada: despues.phase !== "playing" };
}

function empezarPartida(historial, mode) {
  initGame({ mode });
  historial.empezarMano(getGameState());
  // Si sale la máquina, su salida no es un turno tuyo deshacible.
  turnoMaquina();
  const state = getGameState();
  if (state.phase === "playing" && state.currentPlayer === "player") {
    historial.alEmpezarTurnoHumano(state);
  }
  assert.equal(
    historial.puedeDeshacer(getGameState()),
    false,
    "sin turno completo no hay nada que deshacer"
  );
}

let deshechos = 0;
let deshechosConRobo = 0;
let deshechosConPase = 0;

// Contra la máquina: deshacer tras cada turno y comprobar que
// el estado vuelve a ser exactamente el de antes (manos, pozo,
// mesa, marcador y turno), y que lo guardado es lo restaurado.
for (let partida = 0; partida < 30 && deshechos < 8; partida++) {
  const historial = crearHistorialDeshacer();
  empezarPartida(historial, "ai");
  for (let turno = 0; turno < 30; turno++) {
    const state = getGameState();
    if (state.phase !== "playing" || state.currentPlayer !== "player") break;
    const { antes, robo, paso, terminada } = turnoHumanoCompleto(historial);
    if (terminada) {
      assert.equal(
        historial.puedeDeshacer(getGameState()),
        false,
        "con la mano terminada no se deshace"
      );
      break;
    }
    assert.equal(historial.puedeDeshacer(getGameState()), true);
    assert.equal(
      historial.puedeDeshacer(getGameState(), true),
      false,
      "durante una animación no se deshace"
    );
    const estadoDeshecho = fotoLimpia(getGameState());
    const foto = historial.deshacer();
    assert.ok(foto, "debe haber foto que restaurar");
    assert.ok(restoreGame(foto), "la foto debe restaurar");
    assert.deepEqual(
      fotoLimpia(getGameState()),
      antes,
      "tras deshacer, el estado es exactamente el de antes del turno"
    );
    // Guardar tras deshacer guarda lo restaurado, no lo deshecho.
    const guardado = parseSave(serializeSave(getGameState(), {}));
    assert.deepEqual(guardado.state, antes);
    assert.notDeepEqual(guardado.state, estadoDeshecho);
    deshechos += 1;
    if (robo) deshechosConRobo += 1;
    if (paso) deshechosConPase += 1;
    // Repetir el mismo turno para seguir la partida: la máquina
    // en medio es determinista y el pozo vuelve a su orden.
    const repetido = turnoHumanoCompleto(historial);
    assert.deepEqual(repetido.antes, antes);
    if (repetido.terminada) break;
    if (deshechos >= 8) break;
  }
}
assert.ok(deshechos >= 8, `solo se deshicieron ${deshechos} turnos`);

// Deshacer dos veces seguidas vuelve dos turnos atrás.
{
  const historial = crearHistorialDeshacer();
  empezarPartida(historial, "ai");
  const primero = turnoHumanoCompleto(historial);
  if (!primero.terminada) {
    const segundo = turnoHumanoCompleto(historial);
    if (!segundo.terminada) {
      assert.equal(historial.turnosDeshacibles(), 2);
      assert.ok(restoreGame(historial.deshacer()));
      assert.deepEqual(fotoLimpia(getGameState()), segundo.antes);
      assert.ok(restoreGame(historial.deshacer()));
      assert.deepEqual(fotoLimpia(getGameState()), primero.antes);
      assert.equal(historial.puedeDeshacer(getGameState()), false);
    }
  }
}

// Block (sin pozo, contra la máquina): también deshacible, y el
// pase forma parte del turno que se deshace.
{
  let deshechosBlock = 0;
  // Seguir hasta deshacer un turno con pase: con el tope fijo de
  // 12 turnos la prueba fallaba a veces por azar (ningún pase en
  // esos turnos), sin que el juego estuviera mal.
  for (
    let partida = 0;
    partida < 200 && (deshechosBlock < 12 || deshechosConPase < 1);
    partida++
  ) {
    const historial = crearHistorialDeshacer();
    empezarPartida(historial, "block");
    for (let turno = 0; turno < 30; turno++) {
      const state = getGameState();
      if (state.phase !== "playing" || state.currentPlayer !== "player") break;
      const { antes, paso, terminada } = turnoHumanoCompleto(historial);
      if (terminada) break;
      assert.ok(restoreGame(historial.deshacer()));
      assert.deepEqual(fotoLimpia(getGameState()), antes);
      deshechosBlock += 1;
      if (paso) deshechosConPase += 1;
      if (turnoHumanoCompleto(historial).terminada) break;
      if (deshechosBlock >= 12 && deshechosConPase >= 1) break;
    }
  }
  assert.ok(deshechosBlock >= 12, "Block debe permitir deshacer");
  assert.ok(
    deshechosConPase >= 1,
    "algún turno deshecho debe incluir un pase"
  );
}

// Parejas y local: nunca deshacible.
for (const mode of ["pairs", "local", "block-local"]) {
  assert.equal(esModoDeshacible(mode), false);
  const historial = crearHistorialDeshacer();
  assert.equal(
    historial.puedeDeshacer({
      mode,
      phase: "playing",
      currentPlayer: "player",
      matchWinner: null,
    }),
    false
  );
}
assert.equal(esModoDeshacible("ai"), true);
assert.equal(esModoDeshacible("block"), true);

// A mitad de tu turno (tras robar) no se deshace el turno
// anterior: primero hay que completar el turno en curso.
{
  const historial = crearHistorialDeshacer();
  empezarPartida(historial, "ai");
  const { terminada } = turnoHumanoCompleto(historial);
  if (!terminada) {
    assert.equal(historial.puedeDeshacer(getGameState()), true);
    historial.registrarAccionHumana();
    assert.equal(historial.puedeDeshacer(getGameState()), false);
  }
}

// ---------- Sintaxis e imports ----------

const archivosJS = [
  ...readdirSync(join(aqui, "src/js")).map((n) => `src/js/${n}`),
  ...readdirSync(join(aqui, "src/idiomas")).map((n) => `src/idiomas/${n}`),
].filter((ruta) => ruta.endsWith(".js"));
for (const ruta of archivosJS) {
  execFileSync(process.execPath, ["--check", join(aqui, ruta)]);
}

// 0.40.0: el código ya no vive dentro de index.html; index carga
// app.js (su sintaxis y la de ajustes/menu/partida ya se comprobó
// arriba con el resto de src/js) y los archivos nuevos tienen que
// estar en la precache offline.
const html = readFileSync(join(aqui, "index.html"), "utf8");
assert.ok(
  html.includes('<script type="module" src="src/js/app.js"></script>'),
  "index.html carga app.js como módulo principal"
);
const sw = readFileSync(join(aqui, "service-worker.js"), "utf8");
for (const ruta of [
  "./src/js/pista.js",
  "./src/js/deshacer.js",
  "./src/css/pista-deshacer.css",
  "./src/js/ajustes.js",
  "./src/js/menu.js",
  "./src/js/partida.js",
  "./src/js/app.js",
  "./src/css/partida.css",
  "./src/css/menu.css",
  "./src/css/ajustes.css",
]) {
  assert.ok(sw.includes(ruta), `${ruta} debe estar en la precache`);
  assert.ok(html.includes(ruta.replace("./", "")) || ruta.endsWith(".js"),
    `${ruta} debe cargarse desde index.html`);
}

// ui.js importa en Node (sin DOM) y expone los ganchos nuevos.
const ui = await import("./src/js/ui.js");
assert.equal(typeof ui.setHintRecommendation, "function");
assert.equal(typeof ui.setUndoChecker, "function");

console.log(
  `OK pista y deshacer: ${deshechos} turnos deshechos contra la máquina ` +
    `(${deshechosConRobo} con robo, ${deshechosConPase} con pase), ` +
    `${CLAVES_NUEVAS.length} claves nuevas en es/en, ` +
    `${archivosJS.length} archivos JS con sintaxis válida.`
);
