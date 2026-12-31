/**
 * Pruebas del arrastre de fichas (0.26.6, mitades siempre
 * en la 0.26.7) y del tapete por tema.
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
import { pickBoardHalfTarget } from "./src/js/drag.js";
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

// Un solo extremo: vale cualquier punto de la mesa.
igual(pickBoardHalfTarget({ x: 390, y: 110 }, mesa, ["left"]), "left", "un extremo: toda la mesa vale");
igual(pickBoardHalfTarget({ x: 10, y: 390 }, mesa, ["right"]), "right", "un extremo derecho: toda la mesa vale");
// Dos extremos: mitad izquierda/derecha.
igual(pickBoardHalfTarget({ x: 100, y: 250 }, mesa, ["left", "right"]), "left", "mitad izquierda");
igual(pickBoardHalfTarget({ x: 300, y: 250 }, mesa, ["left", "right"]), "right", "mitad derecha");
igual(pickBoardHalfTarget({ x: 199, y: 250 }, mesa, ["left", "right"]), "left", "justo antes del centro");
igual(pickBoardHalfTarget({ x: 200, y: 250 }, mesa, ["left", "right"]), "right", "en el centro manda derecha");
// Fuera de la mesa (sobre la mano o fuera): devuelve.
igual(pickBoardHalfTarget({ x: 200, y: 450 }, mesa, ["left", "right"]), null, "debajo de la mesa no vale");
igual(pickBoardHalfTarget({ x: -5, y: 250 }, mesa, ["left"]), null, "fuera por la izquierda no vale");
// Caso de la captura de Petru (v23): por la serpiente los
// dos extremos quedan físicamente a la derecha (el izquierdo
// arriba, el derecho abajo) y ambos piden lo mismo. Manda el
// centro de la mesa siempre: mitad izquierda, extremo
// izquierdo aunque el dedo esté arriba o abajo; mitad
// derecha, extremo derecho igual.
igual(pickBoardHalfTarget({ x: 60, y: 140 }, mesa, ["left", "right"]), "left", "captura: mitad izquierda arriba, extremo izquierdo");
igual(pickBoardHalfTarget({ x: 60, y: 360 }, mesa, ["left", "right"]), "left", "captura: mitad izquierda abajo, extremo izquierdo");
igual(pickBoardHalfTarget({ x: 340, y: 140 }, mesa, ["left", "right"]), "right", "captura: mitad derecha arriba, extremo derecho");
igual(pickBoardHalfTarget({ x: 340, y: 360 }, mesa, ["left", "right"]), "right", "captura: mitad derecha abajo, extremo derecho");

// Manejo en pantalla: umbral, cancelación, toque intacto.
// 0.40.0: el manejo vive en partida.js y su CSS en partida.css.
const html = leer("src/js/partida.js");
const ui = leer("src/js/ui.js");
const css = leer("src/css/partida.css");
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
]) ok(html.includes(trozo), `partida.js contiene ${trozo}`);
ok(ui.includes("setDragSelection") && ui.includes("updateBoardOnly"), "ui.js dibuja huecos del arrastre");
ok(css.includes(".tile-drag-clone") && css.includes("touch-action: none"), "CSS del clon sin scroll");
ok(css.includes("orientation: portrait") && css.includes(".score-chip"), "marcador de parejas en vertical");
ok(leer("src/idiomas/es.js").includes("arrastrarla con el dedo"), "Cómo se juega explica arrastrar");
ok(leer("src/idiomas/es.js").includes("el centro de la mesa manda"), "Cómo se juega explica las mitades siempre");
ok(leer("src/js/version.js").includes("'0.43.0'"), "versión 0.43.0");
// Tapete sobre la mesa: capa decorativa que ocupa casi toda
// la mesa sin robar zona jugable (0.27.1) y ficha --mat-*
// por tema.
const temas = leer("src/css/themes.css");
igual((temas.match(/--mat-bg:/g) || []).length, 7, "tapete definido en todos los temas");
for (const v of ["--mat-pattern:", "--mat-border:", "--mat-stitch:", "--mat-motif:"])
  igual((temas.match(new RegExp(v.replace(/[-]/g, "\\-"), "g")) || []).length, 7, `${v} en todos los temas`);
ok(css.includes(".board-area::before") && css.includes("var(--mat-bg)"), "tapete dibujado bajo la cadena");
ok(css.includes("inset: 4px;") && css.includes("padding: 6px;"), "tapete a marco fino, sin franjas que encogan la cadena");
ok(!css.includes("inset: 70px"), "sin la franja superior ancha del tapete 0.26.7");
ok(css.includes("pointer-events: none"), "tapete no captura toques");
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
        const lado = pickBoardHalfTarget(dedo, mesa, elegida.sides);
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
