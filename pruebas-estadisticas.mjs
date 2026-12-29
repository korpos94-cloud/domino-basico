/**
 * Pruebas de estadísticas e historial locales.
 * Se ejecutan con: node pruebas-estadisticas.mjs
 * No forman parte del juego (fuera de la precache).
 */

import assert from "node:assert/strict";

import {
  ESTADISTICAS_KEY,
  LIMITE_HISTORIAL,
  cargarEstadisticas,
  borrarEstadisticas,
  registrarResultado,
  registrarPartidaTerminada,
  registrarAbandono,
  resumenEstadisticas,
  htmlEstadisticas,
} from "./src/js/estadisticas.js";
import {
  initGame,
  playTile,
  drawTile,
  passTurn,
  getGameState,
  getPlayableFor,
  restartGame,
  restoreGame,
} from "./src/js/game.js";
import { serializeSave, parseSave, SAVE_KEY } from "./src/js/save.js";
import es from "./src/idiomas/es.js";
import en from "./src/idiomas/en.js";

let pasadas = 0;
function ok(nombre, fn) {
  fn();
  pasadas += 1;
  console.log("✓", nombre);
}

function almacenamientoFalso() {
  const mapa = new Map();
  return {
    mapa,
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
  };
}

const base = {
  mode: "ai",
  difficulty: "medium",
  playerScore: 100,
  opponentScore: 64,
  playerWins: 5,
  opponentWins: 3,
};

ok("registrar victoria y no contarla dos veces (idempotente)", () => {
  const s = almacenamientoFalso();
  const r1 = registrarResultado(s, { ...base, matchId: "m1", resultado: "victoria" });
  const r2 = registrarResultado(s, { ...base, matchId: "m1", resultado: "victoria" });
  assert.equal(r1.registrado, true);
  assert.deepEqual(r2, { registrado: false, motivo: "ya-registrada" });
  const cat = cargarEstadisticas(s).categorias["ai:medium"];
  assert.equal(cat.jugadas, 1);
  assert.equal(cat.ganadas, 1);
  assert.equal(cat.rachaActual, 1);
  assert.equal(cat.mejorRacha, 1);
  assert.equal(cat.manosGanadas, 5);
  assert.equal(cat.puntosFavor, 100);
  assert.equal(cat.puntosContra, 64);
});

ok("rachas: derrota y abandono cortan, la mejor se conserva", () => {
  const s = almacenamientoFalso();
  for (const [id, resultado] of [
    ["a", "victoria"],
    ["b", "victoria"],
    ["c", "derrota"],
    ["d", "victoria"],
    ["e", "abandonada"],
  ]) {
    registrarResultado(s, { ...base, matchId: id, resultado });
  }
  const cat = cargarEstadisticas(s).categorias["ai:medium"];
  assert.equal(cat.jugadas, 4);
  assert.equal(cat.ganadas, 3);
  assert.equal(cat.perdidas, 1);
  assert.equal(cat.abandonadas, 1);
  assert.equal(cat.rachaActual, 0);
  assert.equal(cat.mejorRacha, 2);
});

ok("categorías por modo y dificultad; local sin dificultad", () => {
  const s = almacenamientoFalso();
  registrarResultado(s, { ...base, matchId: "1", resultado: "victoria", difficulty: "easy" });
  registrarResultado(s, { ...base, matchId: "2", resultado: "derrota", mode: "pairs", difficulty: "hard" });
  registrarResultado(s, { ...base, matchId: "3", resultado: "victoria", mode: "local", difficulty: "hard" });
  registrarResultado(s, { ...base, matchId: "4", resultado: "abandonada", mode: "block-local" });
  const datos = cargarEstadisticas(s);
  assert.ok(datos.categorias["ai:easy"]);
  assert.ok(datos.categorias["pairs:hard"]);
  assert.ok(datos.categorias["local"]);
  assert.ok(datos.categorias["block-local"]);
  const resumen = resumenEstadisticas(datos);
  assert.equal(resumen.total.jugadas, 3);
  assert.equal(resumen.total.abandonadas, 1);
  assert.equal(resumen.modos.find((m) => m.mode === "ai").porDificultad.length, 3);
});

ok("historial: más reciente primero y con límite", () => {
  const s = almacenamientoFalso();
  for (let i = 0; i < LIMITE_HISTORIAL + 5; i++) {
    registrarResultado(s, {
      ...base,
      matchId: `h${i}`,
      resultado: "victoria",
      fecha: new Date(2026, 0, 1, 0, i).toISOString(),
    });
  }
  const historial = cargarEstadisticas(s).historial;
  assert.equal(historial.length, LIMITE_HISTORIAL);
  assert.equal(historial[0].id, `h${LIMITE_HISTORIAL + 4}`);
  // Una partida vieja ya fuera del historial sigue sin recontarse.
  const otra = registrarResultado(s, { ...base, matchId: "h0", resultado: "victoria" });
  assert.equal(otra.registrado, false);
});

ok("borrar solo borra estadísticas, no partida ni ajustes", () => {
  const s = almacenamientoFalso();
  s.setItem(SAVE_KEY, "partida");
  s.setItem("domino_settings_v1", "ajustes");
  registrarResultado(s, { ...base, matchId: "x", resultado: "victoria" });
  assert.equal(borrarEstadisticas(s), true);
  assert.equal(s.getItem(ESTADISTICAS_KEY), null);
  assert.equal(s.getItem(SAVE_KEY), "partida");
  assert.equal(s.getItem("domino_settings_v1"), "ajustes");
  assert.equal(resumenEstadisticas(cargarEstadisticas(s)).vacio, true);
});

ok("datos corruptos o manipulados no rompen ni inventan", () => {
  const s = almacenamientoFalso();
  s.setItem(ESTADISTICAS_KEY, "{no es json");
  assert.equal(resumenEstadisticas(cargarEstadisticas(s)).vacio, true);
  s.setItem(
    ESTADISTICAS_KEY,
    JSON.stringify({
      version: 1,
      categorias: { "ai:medium": { ganadas: -3, perdidas: "x", rachaActual: 2 } },
      historial: [{ mode: "inventado", resultado: "victoria", fecha: "ayer" }],
      registrados: [42, "ok"],
    })
  );
  const datos = cargarEstadisticas(s);
  assert.equal(datos.categorias["ai:medium"].ganadas, 0);
  assert.equal(datos.categorias["ai:medium"].mejorRacha, 2);
  assert.equal(datos.historial.length, 0);
  assert.deepEqual(datos.registrados, ["ok"]);
  // Sin almacenamiento tampoco rompe.
  assert.equal(registrarResultado(null, { ...base, matchId: "y", resultado: "victoria" }).registrado, false);
});

ok("abandono: sin jugar no cuenta; jugada sí; terminada no", () => {
  const s = almacenamientoFalso();
  initGame({ mode: "ai" });
  let estado = getGameState();
  assert.equal(registrarAbandono(s, estado, "medium").motivo, "sin-jugar");
  // Jugar la ficha de salida y abandonar.
  const quien = estado.currentPlayer;
  const jugable = getPlayableFor(quien)[0];
  assert.equal(playTile(quien, jugable.tile.id, jugable.sides?.[0] ?? null), true);
  estado = getGameState();
  assert.equal(registrarAbandono(s, estado, "medium").registrado, true);
  assert.equal(registrarAbandono(s, estado, "medium").registrado, false);
  const cat = cargarEstadisticas(s).categorias["ai:medium"];
  assert.equal(cat.abandonadas, 1);
  assert.equal(cat.ganadas, 0);
  assert.equal(cat.perdidas, 0);
});

ok("matchId se conserva entre manos y al guardar/continuar", () => {
  initGame({ mode: "local" });
  const id = getGameState().matchId;
  assert.ok(id);
  const guardado = parseSave(
    serializeSave(getGameState(), { difficulty: "medium" })
  );
  assert.equal(guardado.state.matchId, id);
  assert.equal(restoreGame(guardado.state).matchId, id);
  // Guardado viejo sin matchId: recibe uno al cargar.
  const viejo = JSON.parse(serializeSave(getGameState(), {}));
  delete viejo.state.matchId;
  const cargadoViejo = parseSave(JSON.stringify(viejo));
  assert.ok(cargadoViejo.state.matchId);
});

ok("partida simulada completa se registra una sola vez", () => {
  const s = almacenamientoFalso();
  initGame({
    mode: "ai",
    rules: {
      targetScore: 50,
      drawRule: "untilPlayable",
      nextStarter: "alternate",
      blockedScoring: "opponentPoints",
    },
  });
  const id = getGameState().matchId;
  let pasos = 0;
  while (!getGameState().matchWinner && pasos < 5000) {
    pasos += 1;
    const estado = getGameState();
    if (estado.phase === "finished") {
      restartGame();
      assert.equal(getGameState().matchId, id, "mismo matchId entre manos");
      continue;
    }
    const quien = estado.currentPlayer;
    const jugables = getPlayableFor(quien);
    if (jugables.length) {
      playTile(quien, jugables[0].tile.id, jugables[0].sides?.[0] ?? null);
    } else if (estado.stock.length) {
      drawTile(quien);
    } else {
      passTurn(quien);
    }
  }
  const estado = getGameState();
  assert.ok(estado.matchWinner, "la simulación llega a la meta");
  // Como hace index.html en cada guardado: varias llamadas, un registro.
  for (let i = 0; i < 5; i++) registrarPartidaTerminada(s, estado, "medium");
  registrarAbandono(s, estado, "medium"); // rendirse tras terminar no suma abandono
  const datos = cargarEstadisticas(s);
  const cat = datos.categorias["ai:medium"];
  assert.equal(cat.jugadas, 1);
  assert.equal(cat.ganadas + cat.perdidas, 1);
  assert.equal(cat.abandonadas, 0);
  assert.equal(cat.puntosFavor, estado.playerScore);
  assert.equal(cat.puntosContra, estado.opponentScore);
  assert.equal(datos.historial.length, 1);
  assert.equal(datos.historial[0].id, id);
});

ok("html del panel: símbolo y palabra, modo, marcador y fecha", () => {
  const s = almacenamientoFalso();
  registrarResultado(s, { ...base, matchId: "p1", resultado: "victoria" });
  registrarResultado(s, { ...base, matchId: "p2", resultado: "abandonada", mode: "local" });
  const t = (clave, params = {}) =>
    (es.textos[clave] || clave).replace(/\{(\w+)\}/g, (h, n) =>
      n in params ? String(params[n]) : h
    );
  const html = htmlEstadisticas(cargarEstadisticas(s), { t, idioma: "es" });
  assert.match(html, /✓/);
  assert.match(html, /Victoria/);
  assert.match(html, /↩/);
  assert.match(html, /Abandonada/);
  assert.match(html, /Contra la máquina \(Medio\)/);
  assert.match(html, /Marcador 100–64 · manos 5–3/);
  assert.match(html, /<time datetime="/);
  assert.match(htmlEstadisticas(cargarEstadisticas(almacenamientoFalso()), { t }), /Todavía no hay/);
});

ok("claves nuevas presentes en es y en con los mismos huecos", () => {
  const clavesEs = Object.keys(es.textos).filter(
    (k) => k.startsWith("estadisticas.") || k === "menu.estadisticas"
  );
  assert.ok(clavesEs.length >= 25);
  for (const clave of clavesEs) {
    assert.equal(typeof en.textos[clave], "string", `falta en en: ${clave}`);
    const huecos = (txt) => [...txt.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(huecos(en.textos[clave]), huecos(es.textos[clave]), clave);
  }
});

console.log(`\n${pasadas} pruebas de estadísticas superadas.`);
