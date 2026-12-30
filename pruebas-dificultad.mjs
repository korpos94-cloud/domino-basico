/**
 * Pruebas de dificultad de la máquina (tanda nocturna 2, local).
 *
 * Se ejecutan con:  node pruebas-dificultad.mjs
 * Opciones: --rapido (menos manos), --manos N (repartos por
 * pareja de niveles en individual), --semilla N.
 *
 * Qué comprueba:
 *  1. Enfrentamientos fácil/medio, medio/difícil y difícil/fácil
 *     en individual con pozo y en Block sin pozo. Cada reparto se
 *     juega dos veces intercambiando los niveles de asiento, para
 *     que la suerte del reparto no decida: si un nivel gana más,
 *     es por cómo juega. El motor de estos enfrentamientos es una
 *     réplica mínima de las reglas (robar hasta poder jugar,
 *     pasar, cierre por menos puntos, dominar suma los puntos
 *     del rival) y a la máquina solo se le pasa información
 *     pública, igual que hace game.js.
 *  2. Que la dificultad elegida se aplica en los modos reales
 *     contra máquina (individual, Block y parejas) usando el
 *     motor de verdad (game.js), y que se conserva al guardar y
 *     continuar (save.js).
 *  3. Anti-trampa: ai.js no lee manos ajenas ni el pozo, el
 *     contexto que construye game.js solo lleva cuentas y pases,
 *     y con la misma información pública y la misma semilla el
 *     nivel difícil decide lo mismo (no hay nada oculto que
 *     pudiera cambiar su decisión).
 *  4. Escenarios con nombre propio: el difícil aprovecha un pase
 *     oído para no dejarle al rival (con una ficha) extremos que
 *     pueda tener, y el fácil se guarda los dobles mucho más que
 *     el medio.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  selectBestMove,
  selectOpeningMove,
  setAIDifficulty,
  getAIDifficulty,
} from "./src/js/ai.js";
import { getPlayableTiles } from "./src/js/board.js";
import { generateTiles } from "./src/js/tiles.js";
import {
  initGame,
  getGameState,
  getPlayableFor,
  playTile,
  drawTile,
  passTurn,
  aiPlayStepFor,
  isMachineSeat,
  getGameStats,
  changeAIDifficulty,
  restoreGame,
} from "./src/js/game.js";
import { serializeSave, parseSave } from "./src/js/save.js";

const aqui = dirname(fileURLToPath(import.meta.url));
const imprimir = console.log;
console.log = () => {};
console.warn = () => {};

const args = process.argv.slice(2);
const rapido = args.includes("--rapido");
const argValor = (nombre, defecto) => {
  const i = args.indexOf(nombre);
  return i >= 0 && Number.isInteger(Number(args[i + 1]))
    ? Number(args[i + 1])
    : defecto;
};
const REPARTOS_INDIVIDUAL = argValor("--manos", rapido ? 60 : 250);
const REPARTOS_BLOCK = rapido ? 40 : 120;

// Azar con semilla: resultados repetibles.
function crearAzar(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let z = estado;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}
Math.random = crearAzar(argValor("--semilla", 20261229));

let comprobaciones = 0;
function ok(condicion, mensaje) {
  comprobaciones += 1;
  assert.ok(condicion, mensaje);
}

const puntosMano = (mano) => mano.reduce((s, f) => s + f.a + f.b, 0);

// ---------- 1. Enfrentamientos entre niveles ----------

/** Contexto público, con la misma forma que aiContextFor. */
function contextoPublico({ asiento, otro, pases, manos, pozo, conPozo }) {
  return {
    seat: asiento,
    seats: ["A", "B"],
    nextSeat: otro,
    passes: pases,
    partnerSeat: null,
    rivalSeats: [otro],
    partnerTiles: null,
    rivalTiles: [manos[otro].length],
    tileCounts: { A: manos.A.length, B: manos.B.length },
    stockCount: conPozo ? pozo.length : 0,
    hasStock: conPozo,
    drawRule: "hastaPoderJugar",
    maxValue: 6,
    blockedScoring: "puntosDelRival",
  };
}

/**
 * Una mano entre dos niveles. `manos` y `pozo` son el reparto
 * (se copian; el mismo reparto se reutiliza intercambiando
 * niveles). Devuelve { ganador: 'A'|'B'|'empate', puntos }.
 */
function jugarMano({ niveles, manos, pozo, salida, fichaForzada, conPozo }) {
  const manosVivas = { A: [...manos.A], B: [...manos.B] };
  const pozoVivo = [...pozo];
  const board = { tiles: [], leftValue: null, rightValue: null, history: [] };
  const pases = [];
  let turno = salida;
  const otro = (s) => (s === "A" ? "B" : "A");

  const jugables = (s) => {
    const lista = getPlayableTiles(board, manosVivas[s]);
    if (board.tiles.length === 0 && fichaForzada) {
      return lista.filter((j) => j.tile.id === fichaForzada);
    }
    return lista;
  };
  const cierre = () => {
    const pA = puntosMano(manosVivas.A);
    const pB = puntosMano(manosVivas.B);
    if (pA === pB) return { ganador: "empate", puntos: 0 };
    return pA < pB
      ? { ganador: "A", puntos: pB }
      : { ganador: "B", puntos: pA };
  };

  for (let paso = 0; paso < 500; paso++) {
    if (jugables(turno).length === 0) {
      if (conPozo && pozoVivo.length > 0) {
        // Robar de una en una hasta poder jugar o vaciar el pozo.
        while (jugables(turno).length === 0 && pozoVivo.length > 0) {
          manosVivas[turno].push(pozoVivo.pop());
        }
        if (jugables(turno).length === 0) {
          pases.push({
            seat: turno,
            ends: [board.leftValue, board.rightValue],
          });
          if (jugables(otro(turno)).length === 0) return cierre();
          turno = otro(turno);
          continue;
        }
      } else {
        pases.push({ seat: turno, ends: [board.leftValue, board.rightValue] });
        if (jugables(otro(turno)).length === 0) return cierre();
        turno = otro(turno);
        continue;
      }
    }

    setAIDifficulty(niveles[turno]);
    const contexto = contextoPublico({
      asiento: turno,
      otro: otro(turno),
      pases,
      manos: manosVivas,
      pozo: pozoVivo,
      conPozo,
    });

    let ficha;
    let side = null;
    if (board.tiles.length === 0) {
      ficha = fichaForzada
        ? manosVivas[turno].find((f) => f.id === fichaForzada)
        : selectOpeningMove(manosVivas[turno], contexto);
      ok(ficha, "la salida elige una ficha de su mano");
      board.tiles.push(ficha);
      board.leftValue = ficha.a;
      board.rightValue = ficha.b;
    } else {
      const jugada = selectBestMove(board, manosVivas[turno], contexto);
      ok(jugada, "con jugada posible, la máquina elige una");
      ficha = jugada.tile;
      side = jugada.side;
      const extremo = side === "left" ? board.leftValue : board.rightValue;
      ok(
        ficha.a === extremo || ficha.b === extremo,
        "la ficha elegida encaja en el extremo elegido"
      );
      const nuevo = ficha.a === extremo ? ficha.b : ficha.a;
      if (side === "left") board.leftValue = nuevo;
      else board.rightValue = nuevo;
      board.tiles.push(ficha);
    }

    const indice = manosVivas[turno].findIndex((f) => f.id === ficha.id);
    ok(indice >= 0, "la ficha elegida estaba en su mano");
    manosVivas[turno].splice(indice, 1);

    if (manosVivas[turno].length === 0) {
      return { ganador: turno, puntos: puntosMano(manosVivas[otro(turno)]) };
    }
    turno = otro(turno);
  }
  throw new Error("mano sin terminar: algo va mal en la simulación");
}

function enfrentar(nivel1, nivel2, { repartos, conPozo }) {
  const marcador = {
    [nivel1]: { ganadas: 0, puntos: 0 },
    [nivel2]: { ganadas: 0, puntos: 0 },
  };
  let empates = 0;
  let manosJugadas = 0;

  for (let i = 0; i < repartos; i++) {
    const barajadas = generateTiles(6).map((f) => ({ ...f }));
    for (let j = barajadas.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [barajadas[j], barajadas[k]] = [barajadas[k], barajadas[j]];
    }
    const manos = { A: barajadas.slice(0, 7), B: barajadas.slice(7, 14) };
    const pozo = barajadas.slice(14);

    // Mitad de repartos como primera mano (sale el doble más
    // alto, obligado) y mitad como mano siguiente (sale un
    // asiento alterno con la ficha que quiera su nivel).
    let salida;
    let fichaForzada = null;
    if (i % 2 === 0) {
      let mejorDoble = null;
      for (const asiento of ["A", "B"]) {
        for (const ficha of manos[asiento]) {
          if (ficha.a === ficha.b &&
              (!mejorDoble || ficha.a > mejorDoble.ficha.a)) {
            mejorDoble = { asiento, ficha };
          }
        }
      }
      if (mejorDoble) {
        salida = mejorDoble.asiento;
        fichaForzada = mejorDoble.ficha.id;
      } else {
        salida = "A";
      }
    } else {
      salida = i % 4 === 1 ? "A" : "B";
    }

    // El mismo reparto, dos veces, niveles intercambiados.
    for (const niveles of [
      { A: nivel1, B: nivel2 },
      { A: nivel2, B: nivel1 },
    ]) {
      const resultado = jugarMano({
        niveles, manos, pozo, salida, fichaForzada, conPozo,
      });
      manosJugadas += 1;
      if (resultado.ganador === "empate") {
        empates += 1;
      } else {
        const nivelGanador = niveles[resultado.ganador];
        marcador[nivelGanador].ganadas += 1;
        marcador[nivelGanador].puntos += resultado.puntos;
      }
    }
  }
  return { marcador, empates, manosJugadas };
}

const NOMBRE = { easy: "fácil", medium: "medio", hard: "difícil" };
const resultados = [];

for (const [modo, conPozo, repartos] of [
  ["individual con pozo", true, REPARTOS_INDIVIDUAL],
  ["Block sin pozo", false, REPARTOS_BLOCK],
]) {
  for (const [nivelBajo, nivelAlto] of [
    ["easy", "medium"],
    ["medium", "hard"],
    ["easy", "hard"],
  ]) {
    const inicio = Date.now();
    const { marcador, empates, manosJugadas } = enfrentar(
      nivelBajo, nivelAlto, { repartos, conPozo }
    );
    const bajo = marcador[nivelBajo];
    const alto = marcador[nivelAlto];
    imprimir(
      `${modo}: ${NOMBRE[nivelAlto]} gana ${alto.ganadas} de ${manosJugadas} manos ` +
      `(${(100 * alto.ganadas / manosJugadas).toFixed(1)} %) contra ${NOMBRE[nivelBajo]} ` +
      `(${bajo.ganadas} ganadas, ${empates} empates); puntos por mano ` +
      `${(alto.puntos / manosJugadas).toFixed(2)} contra ${(bajo.puntos / manosJugadas).toFixed(2)} ` +
      `[${((Date.now() - inicio) / 1000).toFixed(1)} s]`
    );
    ok(
      alto.ganadas > bajo.ganadas,
      `en ${modo}, ${NOMBRE[nivelAlto]} gana más manos que ${NOMBRE[nivelBajo]}`
    );
    ok(
      alto.puntos > bajo.puntos,
      `en ${modo}, ${NOMBRE[nivelAlto]} suma más puntos que ${NOMBRE[nivelBajo]}`
    );
  }
}

// Parejas 2 contra 2: un equipo entero en un nivel contra el
// otro equipo en otro nivel, mismo reparto dos veces con los
// niveles intercambiados de equipo. Sin pozo, 7 fichas cada uno.
function jugarManoParejas({ niveles, manos, salida, fichaForzada }) {
  const ORDEN = ["player", "rival1", "partner", "rival2"];
  const companero = {
    player: "partner", partner: "player",
    rival1: "rival2", rival2: "rival1",
  };
  const lado = (s) => (s === "player" || s === "partner" ? 0 : 1);
  const manosVivas = Object.fromEntries(
    ORDEN.map((s) => [s, [...manos[s]]])
  );
  const board = { tiles: [], leftValue: null, rightValue: null, history: [] };
  const pases = [];
  let turno = salida;

  const jugables = (s) => {
    const lista = getPlayableTiles(board, manosVivas[s]);
    if (board.tiles.length === 0 && fichaForzada) {
      return lista.filter((j) => j.tile.id === fichaForzada);
    }
    return lista;
  };
  const puntosLado = (l) => ORDEN
    .filter((s) => lado(s) === l)
    .reduce((suma, s) => suma + puntosMano(manosVivas[s]), 0);
  const cierre = () => {
    const p0 = puntosLado(0);
    const p1 = puntosLado(1);
    if (p0 === p1) return { ganador: "empate", puntos: 0 };
    return p0 < p1
      ? { ganador: 0, puntos: p1 }
      : { ganador: 1, puntos: p0 };
  };

  for (let paso = 0; paso < 500; paso++) {
    if (jugables(turno).length === 0) {
      pases.push({ seat: turno, ends: [board.leftValue, board.rightValue] });
      if (ORDEN.every((s) => jugables(s).length === 0)) return cierre();
      turno = ORDEN[(ORDEN.indexOf(turno) + 1) % 4];
      continue;
    }

    setAIDifficulty(niveles[turno]);
    const rivales = ORDEN.filter((s) => lado(s) !== lado(turno));
    const contexto = {
      seat: turno,
      seats: [...ORDEN],
      nextSeat: ORDEN[(ORDEN.indexOf(turno) + 1) % 4],
      passes: pases,
      partnerSeat: companero[turno],
      rivalSeats: rivales,
      partnerTiles: manosVivas[companero[turno]].length,
      rivalTiles: rivales.map((s) => manosVivas[s].length),
      tileCounts: Object.fromEntries(
        ORDEN.map((s) => [s, manosVivas[s].length])
      ),
      stockCount: 0,
      hasStock: false,
      drawRule: "sinPozo",
      maxValue: 6,
      blockedScoring: "puntosDelRival",
    };

    let ficha;
    if (board.tiles.length === 0) {
      ficha = fichaForzada
        ? manosVivas[turno].find((f) => f.id === fichaForzada)
        : selectOpeningMove(manosVivas[turno], contexto);
      ok(ficha, "parejas: la salida elige una ficha de su mano");
      board.tiles.push(ficha);
      board.leftValue = ficha.a;
      board.rightValue = ficha.b;
    } else {
      const jugada = selectBestMove(board, manosVivas[turno], contexto);
      ok(jugada, "parejas: con jugada posible, la máquina elige una");
      ficha = jugada.tile;
      const extremo = jugada.side === "left"
        ? board.leftValue
        : board.rightValue;
      ok(ficha.a === extremo || ficha.b === extremo,
        "parejas: la ficha elegida encaja en el extremo elegido");
      const nuevo = ficha.a === extremo ? ficha.b : ficha.a;
      if (jugada.side === "left") board.leftValue = nuevo;
      else board.rightValue = nuevo;
      board.tiles.push(ficha);
    }

    const indice = manosVivas[turno].findIndex((f) => f.id === ficha.id);
    ok(indice >= 0, "parejas: la ficha elegida estaba en su mano");
    manosVivas[turno].splice(indice, 1);
    if (manosVivas[turno].length === 0) {
      return { ganador: lado(turno), puntos: puntosLado(1 - lado(turno)) };
    }
    turno = ORDEN[(ORDEN.indexOf(turno) + 1) % 4];
  }
  throw new Error("mano de parejas sin terminar");
}

function enfrentarParejas(nivelBajo, nivelAlto, repartos) {
  const ORDEN = ["player", "rival1", "partner", "rival2"];
  const marcador = {
    [nivelBajo]: { ganadas: 0, puntos: 0 },
    [nivelAlto]: { ganadas: 0, puntos: 0 },
  };
  let empates = 0;
  let manosJugadas = 0;
  for (let i = 0; i < repartos; i++) {
    const barajadas = generateTiles(6).map((f) => ({ ...f }));
    for (let j = barajadas.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [barajadas[j], barajadas[k]] = [barajadas[k], barajadas[j]];
    }
    const manos = Object.fromEntries(
      ORDEN.map((s, indice) => [s, barajadas.slice(indice * 7, indice * 7 + 7)])
    );
    let salida;
    let fichaForzada = null;
    if (i % 2 === 0) {
      salida = ORDEN.find((s) => manos[s].some((f) => f.id === "6-6"));
      fichaForzada = "6-6";
    } else {
      salida = ORDEN[i % 4];
    }
    for (const nivelesEquipo of [
      { 0: nivelBajo, 1: nivelAlto },
      { 0: nivelAlto, 1: nivelBajo },
    ]) {
      const niveles = Object.fromEntries(
        ORDEN.map((s) => [
          s,
          nivelesEquipo[s === "player" || s === "partner" ? 0 : 1],
        ])
      );
      const resultado = jugarManoParejas({
        niveles, manos, salida, fichaForzada,
      });
      manosJugadas += 1;
      if (resultado.ganador === "empate") empates += 1;
      else {
        const nivelGanador = nivelesEquipo[resultado.ganador];
        marcador[nivelGanador].ganadas += 1;
        marcador[nivelGanador].puntos += resultado.puntos;
      }
    }
  }
  return { marcador, empates, manosJugadas };
}

for (const [nivelBajo, nivelAlto] of [["easy", "medium"], ["medium", "hard"]]) {
  const inicio = Date.now();
  const repartos = rapido ? 25 : 60;
  const { marcador, empates, manosJugadas } = enfrentarParejas(
    nivelBajo, nivelAlto, repartos
  );
  const bajo = marcador[nivelBajo];
  const alto = marcador[nivelAlto];
  imprimir(
    `parejas: equipo ${NOMBRE[nivelAlto]} gana ${alto.ganadas} de ${manosJugadas} manos ` +
    `(${(100 * alto.ganadas / manosJugadas).toFixed(1)} %) contra equipo ${NOMBRE[nivelBajo]} ` +
    `(${bajo.ganadas} ganadas, ${empates} empates); puntos por mano ` +
    `${(alto.puntos / manosJugadas).toFixed(2)} contra ${(bajo.puntos / manosJugadas).toFixed(2)} ` +
    `[${((Date.now() - inicio) / 1000).toFixed(1)} s]`
  );
  ok(alto.ganadas > bajo.ganadas,
    `en parejas, el equipo ${NOMBRE[nivelAlto]} gana más que el ${NOMBRE[nivelBajo]}`);
  ok(alto.puntos > bajo.puntos,
    `en parejas, el equipo ${NOMBRE[nivelAlto]} suma más puntos que el ${NOMBRE[nivelBajo]}`);
}

// ---------- 2. Modos reales y guardar/continuar ----------

function terminarManoReal(modo) {
  for (let paso = 0; paso < 600; paso++) {
    const state = getGameState();
    if (!state || state.phase === "finished") return state;
    const quien = state.currentPlayer;
    if (isMachineSeat(quien)) {
      ok(aiPlayStepFor(quien), `la máquina actúa en ${modo}`);
      continue;
    }
    const jugables = getPlayableFor(quien);
    if (jugables.length > 0) {
      ok(playTile(quien, jugables[0].tile.id, jugables[0].sides[0]),
        `el humano simulado coloca en ${modo}`);
    } else if (state.options.reglas.pozo.presente && state.stock.length > 0) {
      ok(drawTile(quien), `el humano simulado roba en ${modo}`);
    } else {
      ok(passTurn(quien), `el humano simulado pasa en ${modo}`);
    }
  }
  throw new Error(`la mano de ${modo} no terminó`);
}

for (const modo of ["ai", "block", "pairs"]) {
  for (const dificultad of ["easy", "medium", "hard"]) {
    changeAIDifficulty(dificultad);
    initGame({ mode: modo });
    ok(getGameStats().aiDifficulty === dificultad,
      `${modo}: la dificultad elegida (${dificultad}) es la que juega`);
    const final = terminarManoReal(modo);
    ok(final.phase === "finished", `${modo}/${dificultad}: la mano termina`);
    ok(getAIDifficulty() === dificultad,
      `${modo}: la dificultad no cambia sola durante la mano`);
  }
}

for (const dificultad of ["easy", "medium", "hard"]) {
  changeAIDifficulty(dificultad);
  initGame({ mode: "ai" });
  // Avanzar unas acciones para guardar a mitad de mano.
  for (let i = 0; i < 6 && getGameState().phase === "playing"; i++) {
    const state = getGameState();
    const quien = state.currentPlayer;
    if (isMachineSeat(quien)) aiPlayStepFor(quien);
    else {
      const jugables = getPlayableFor(quien);
      if (jugables.length) playTile(quien, jugables[0].tile.id, jugables[0].sides[0]);
      else if (state.stock.length) drawTile(quien);
      else passTurn(quien);
    }
  }
  const texto = serializeSave(getGameState(), { difficulty: getAIDifficulty() });
  ok(texto, `guardar con dificultad ${dificultad}`);
  const cargado = parseSave(texto);
  ok(cargado && cargado.difficulty === dificultad,
    `al continuar se conserva la dificultad ${dificultad}`);
  ok(restoreGame(cargado.state), "la partida guardada se restaura");
  changeAIDifficulty(cargado.difficulty); // lo que hace index.html
  ok(getAIDifficulty() === dificultad,
    `tras continuar juega en ${dificultad}, no en la de los ajustes`);
}

// ---------- 3. Anti-trampa ----------

const fuenteAi = readFileSync(join(aqui, "src/js/ai.js"), "utf8");
for (const prohibido of [
  "opponentHand", "playerHand", "gameState", ".hands", "stock.pop",
  "stock[", ".stock.", "handOf",
]) {
  ok(!fuenteAi.includes(prohibido),
    `ai.js no contiene «${prohibido}» (no lee fichas ocultas)`);
}

const fuenteGame = readFileSync(join(aqui, "src/js/game.js"), "utf8");
const bloqueContexto = fuenteGame.match(
  /function aiContextFor\(who\) \{[\s\S]*?\n\}/
);
ok(bloqueContexto, "aiContextFor existe en game.js");
for (const linea of bloqueContexto[0].split("\n")) {
  if (linea.includes("handOf(")) {
    ok(linea.includes(".length"),
      `aiContextFor solo cuenta fichas ajenas, no las lee: ${linea.trim()}`);
  }
  ok(!/\.stock\.(pop|slice|map|filter)/.test(linea) &&
     !/stock\s*:/.test(linea),
    `aiContextFor no pasa el pozo, solo su cuenta: ${linea.trim()}`);
}

// Misma información pública + misma semilla = misma decisión,
// sea cual sea el reparto oculto (que ni siquiera se le pasa).
{
  // Extremos 2 y 3; en la mano 2-5 y 3-6. El rival pasó al 5 y
  // le queda una ficha. Entre las no vistas no hay ningún 3 y sí
  // muchos 2 y 6: jugar 2-5 deja 5 y 3, extremos a los que el
  // rival seguro que no puede jugar, y luego se domina con el
  // 3-6. Jugar 3-6 suelta más puntos pero deja 2 y 6, que el
  // rival probablemente sí tiene (y dominaría él).
  const noVistas = [
    "2-6", "0-6", "1-6", "4-6", "6-6", "0-2", "1-2", "2-4", "0-0", "1-1",
  ];
  const tablero = {
    tiles: generateTiles(6).filter(
      (f) => !["2-5", "3-6", ...noVistas].includes(f.id)
    ),
    leftValue: 2,
    rightValue: 3,
    history: [],
  };
  const mano = [
    { a: 2, b: 5, id: "2-5" },
    { a: 3, b: 6, id: "3-6" },
  ];
  const decisiones = new Set();
  for (let i = 0; i < 5; i++) {
    setAIDifficulty("hard");
    const jugada = selectBestMove(tablero, mano, {
      seat: "A", seats: ["A", "B"], nextSeat: "B",
      passes: [{ seat: "B", ends: [5, 5] }],
      partnerSeat: null, rivalSeats: ["B"], rivalTiles: [1],
      tileCounts: { A: 2, B: 1 }, stockCount: 0, hasStock: false,
      drawRule: "sinPozo", maxValue: 6, blockedScoring: "puntosDelRival",
      rng: crearAzar(42),
    });
    decisiones.add(`${jugada.tile.id}/${jugada.side}`);
  }
  ok(decisiones.size === 1,
    "con lo mismo a la vista, el difícil decide lo mismo");

  // Y en ese escenario aprovecha el pase: el rival pasó al 5 y
  // le queda una ficha; dejarle el 5 en un extremo (2-5) es
  // mejor que soltar más puntos dejando 2 y 6 (3-6).
  ok([...decisiones][0].startsWith("2-5"),
    "el difícil deja el número al que el rival ya pasó");
}

// El fácil se guarda los dobles; el medio los suelta.
{
  const tablero = {
    tiles: generateTiles(6).filter(
      (f) => !["6-6", "1-6", "2-6", "3-6"].includes(f.id)
    ),
    leftValue: 6,
    rightValue: 6,
    history: [],
  };
  const mano = [
    { a: 6, b: 6, id: "6-6" },
    { a: 1, b: 6, id: "1-6" },
    { a: 2, b: 6, id: "2-6" },
    { a: 3, b: 6, id: "3-6" },
  ];
  const contexto = {
    seat: "A", seats: ["A", "B"], nextSeat: "B", passes: [],
    partnerSeat: null, rivalSeats: ["B"], rivalTiles: [5],
    tileCounts: { A: 4, B: 5 }, stockCount: 9, hasStock: true,
    drawRule: "hastaPoderJugar", maxValue: 6,
  };
  let doblesFacil = 0;
  let doblesMedio = 0;
  const veces = 200;
  for (let i = 0; i < veces; i++) {
    setAIDifficulty("easy");
    if (selectBestMove(tablero, mano,
      { ...contexto, rng: crearAzar(1000 + i) }).tile.id === "6-6") {
      doblesFacil += 1;
    }
    setAIDifficulty("medium");
    if (selectBestMove(tablero, mano,
      { ...contexto, rng: crearAzar(1000 + i) }).tile.id === "6-6") {
      doblesMedio += 1;
    }
  }
  ok(doblesMedio >= veces * 0.9,
    `el medio suelta el doble casi siempre (${doblesMedio}/${veces})`);
  ok(doblesFacil <= veces * 0.35,
    `el fácil se guarda el doble la mayoría de veces (lo suelta ${doblesFacil}/${veces})`);
  resultados.push(
    `guardarse el doble 6-6 teniendo alternativas: fácil lo suelta ` +
    `${doblesFacil}/${veces} veces, medio ${doblesMedio}/${veces}`
  );
}

// La versión visible no se toca en esta tanda.
{
  const version = readFileSync(join(aqui, "src/js/version.js"), "utf8");
  ok(version.includes("VERSION = '0.30.11'"), "versión visible 0.30.11 (candidata local)");
}

imprimir("Resultados de dificultad:");
for (const linea of resultados) imprimir(`- ${linea}`);
imprimir(`OK: ${comprobaciones} comprobaciones de dificultad superadas.`);
