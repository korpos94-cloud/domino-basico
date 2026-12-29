/**
 * Pruebas del arrastre de fichas (0.26.6).
 * Se ejecutan con: node pruebas-arrastre.mjs
 * Puntero simulado sobre la lógica pura de src/js/drag.js,
 * comprobaciones estáticas del manejo en index.html/ui.js y
 * partidas completas en todos los modos colocando como lo
 * haría el arrastre (lado elegido por mitades de la mesa).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  pickBoardHalfTarget,
  pickDragTarget,
  dragDropRadius,
} from "./src/js/drag.js";
import {
  initGame,
  playTile,
  drawTile,
  passTurn,
  aiPlayStepFor,
  isMachineSeat,
  getGameState,
  getPlayableFor,
} from "./src/js/game.js";

const aqui = dirname(fileURLToPath(import.meta.url));
const leer = (r) => readFileSync(join(aqui, r), "utf8");
let n = 0;
const ok = (c, m) => { n += 1; assert.ok(c, m); };
const igual = (a, b, m) => { n += 1; assert.equal(a, b, m); };

const mesa = { left: 0, top: 100, width: 400, height: 300 };
const huecoIzq = { side: "left", left: 40, top: 220, width: 60, height: 30 };
const huecoDer = { side: "right", left: 300, top: 220, width: 60, height: 30 };

// Un solo extremo: vale cualquier punto de la mesa.
igual(pickBoardHalfTarget({ x: 390, y: 110 }, mesa, ["left"], [huecoIzq]), "left", "un extremo: toda la mesa vale");
igual(pickBoardHalfTarget({ x: 10, y: 390 }, mesa, ["right"], [huecoDer]), "right", "un extremo derecho: toda la mesa vale");
// Dos extremos: mitad izquierda/derecha.
igual(pickBoardHalfTarget({ x: 100, y: 250 }, mesa, ["left", "right"], [huecoIzq, huecoDer]), "left", "mitad izquierda");
igual(pickBoardHalfTarget({ x: 300, y: 250 }, mesa, ["left", "right"], [huecoIzq, huecoDer]), "right", "mitad derecha");
igual(pickBoardHalfTarget({ x: 199, y: 250 }, mesa, ["left", "right"], [huecoIzq, huecoDer]), "left", "justo antes del centro");
igual(pickBoardHalfTarget({ x: 200, y: 250 }, mesa, ["left", "right"], [huecoIzq, huecoDer]), "right", "en el centro manda derecha");
// Fuera de la mesa (sobre la mano o fuera): devuelve.
igual(pickBoardHalfTarget({ x: 200, y: 450 }, mesa, ["left", "right"], [huecoIzq, huecoDer]), null, "debajo de la mesa no vale");
igual(pickBoardHalfTarget({ x: -5, y: 250 }, mesa, ["left"], [huecoIzq]), null, "fuera por la izquierda no vale");
// Ambos extremos visualmente en la misma mitad: manda el cercano.
const ambosIzq = [
  { side: "left", left: 20, top: 120, width: 50, height: 25 },
  { side: "right", left: 110, top: 320, width: 50, height: 25 },
];
igual(pickBoardHalfTarget({ x: 350, y: 330 }, mesa, ["left", "right"], ambosIzq), "right", "misma mitad: cercano aunque el dedo esté a la derecha");
igual(pickBoardHalfTarget({ x: 250, y: 130 }, mesa, ["left", "right"], ambosIzq), "left", "misma mitad: cercano izquierdo");
// Radio de cercanía: vez y media el largo, mínimo 64.
igual(dragDropRadius({ width: 60, height: 30 }), 90, "radio vez y media el largo");
igual(dragDropRadius({ width: 20, height: 10 }), 64, "radio mínimo táctil");
igual(pickDragTarget({ x: 70, y: 235 }, [huecoIzq, huecoDer])?.side, "left", "cercanía al centro izquierdo");

// Manejo en pantalla: umbral, cancelación, toque intacto.
const html = leer("index.html");
const ui = leer("src/js/ui.js");
const css = leer("src/css/layout.css");
for (const trozo of [
  "bindTileDrag()",
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointercancel",
  "pickBoardHalfTarget",
  "suppressClickUntil",
  "handleTileClick",
  "cancelDrag(true)",
]) ok(html.includes(trozo), `index.html contiene ${trozo}`);
ok(ui.includes("setDragSelection") && ui.includes("updateBoardOnly"), "ui.js dibuja huecos del arrastre");
ok(css.includes(".tile-drag-clone") && css.includes("touch-action: none"), "CSS del clon sin scroll");
ok(css.includes("orientation: portrait") && css.includes(".score-chip"), "marcador de parejas en vertical");
ok(leer("src/idiomas/es.js").includes("arrastrarla con el dedo"), "Cómo se juega explica arrastrar");
ok(leer("src/js/version.js").includes("'0.26.6'"), "versión 0.26.6");
ok(leer("service-worker.js").includes("drag.js"), "drag.js en la precache");

// Partidas completas en todos los modos: el humano coloca la
// ficha que encaja eligiendo lado como el arrastre por mitades
// (dedo simulado en la mitad del lado deseado).
console.log = () => {}; console.warn = () => {};
function sembrar(semilla) {
  let e = semilla >>> 0;
  Math.random = () => {
    e = (e + 0x6d2b79f5) >>> 0;
    let z = e;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}
let manos = 0;
for (const mode of ["ai", "pairs", "block", "local", "block-local"]) {
  for (let partida = 0; partida < 6; partida++) {
    sembrar(1000 + partida * 77 + mode.length);
    initGame({ mode, difficulty: "medium" });
    for (let paso = 0; paso < 800; paso++) {
      const state = getGameState();
      if (state.phase === "finished") break;
      const quien = state.currentPlayer;
      if (isMachineSeat(quien)) { ok(aiPlayStepFor(quien), "la máquina actúa"); continue; }
      const jugables = getPlayableFor(quien);
      if (jugables.length) {
        const elegida = jugables[0];
        const ladoDeseado = elegida.sides[elegida.sides.length - 1];
        const dedo = { x: ladoDeseado === "left" ? 60 : 340, y: 250 };
        const lado = pickBoardHalfTarget(dedo, mesa, elegida.sides, [huecoIzq, huecoDer]);
        igual(lado, ladoDeseado, "la mitad elige el extremo deseado");
        ok(playTile(quien, elegida.tile.id, lado), "colocar arrastrando vale");
      } else if (state.options.reglas.pozo.presente && state.stock.length) {
        ok(drawTile(quien), "robar vale");
      } else {
        ok(passTurn(quien), "pasar vale");
      }
    }
    igual(getGameState().phase, "finished", `mano de ${mode} termina`);
    manos += 1;
  }
}
process.stdout.write(`pruebas-arrastre: ${n} comprobaciones, ${manos} manos completas, todo bien\n`);
