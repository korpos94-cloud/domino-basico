/**
 * Guardar y continuar la partida de dominó (tanda 2, preparado en local).
 *
 * No dibuja nada ni conoce la pantalla; solo depende de reglas.js
 * para normalizar las opciones a la ficha de la variante.
 * Solo convierte el estado de la partida en texto para guardarlo en el
 * teléfono (localStorage) y lo reconstruye al reabrir, comprobando que
 * lo guardado tiene sentido antes de fiarse de él.
 *
 * Qué se guarda: manos, pozo, mesa (con el orden de colocación, para que
 * la serpiente siga centrada en la ficha de salida), turno, quién salió,
 * ficha de salida forzada, marcador, manos ganadas, número de mano, modo,
 * identificador de la partida (matchId, para las estadísticas),
 * dificultad de la máquina y las reglas con las que empezó la partida
 * (options), para que al continuar no cambien aunque los ajustes del
 * menú sean otros. Se aceptan las dos formas de options: la vieja
 * (tilesPerPlayer y rules con targetScore/drawRule/nextStarter/
 * blockedScoring, la de las partidas guardadas hasta ahora) y la
 * nueva (variante y reglas con la ficha completa de reglas.js);
 * al cargar, ambas se normalizan a la forma nueva sin rechazar
 * lo viejo, y al guardar se escribe ya la forma nueva.
 *
 * Si lo guardado está corrupto o es de una versión desconocida, se
 * descarta sin romper el juego: loadSavedGame devuelve null.
 *
 * @module Save
 */

import {
  esVarianteValida,
  normalizarOpcionesJuego,
  obtenerVariante,
} from "./reglas.js";

export const SAVE_KEY = "domino_partida_guardada_v1";
export const SAVE_VERSION = 1;

const MODES = ["ai", "local", "pairs", "block", "block-local"];
const SEATS_2 = ["player", "opponent"];
const SEATS_4 = ["player", "rival1", "partner", "rival2"];
const DIFFICULTIES = ["easy", "medium", "hard"];

// Valores admitidos de las reglas: los mismos que aceptan los ajustes.
const RULE_VALUES = {
  targetScore: [50, 100],
  drawRule: ["untilPlayable", "oneAndPass"],
  nextStarter: ["alternate", "winner"],
  blockedScoring: ["opponentPoints", "difference"],
};

function isInt(value) {
  return Number.isInteger(value);
}

function isNonNegativeInt(value) {
  return isInt(value) && value >= 0;
}

/**
 * Comprueba una ficha y devuelve una copia limpia, o null si no vale.
 * En la mesa una ficha puede venir girada (a y b intercambiados respecto
 * a su id): el id siempre es "menor-mayor".
 */
function cleanTile(tile, valorMaximo = 6) {
  if (!tile || typeof tile !== "object") return null;
  const { a, b, id } = tile;
  if (
    !isInt(a) || !isInt(b) ||
    a < 0 || a > valorMaximo || b < 0 || b > valorMaximo
  ) return null;
  if (id !== `${Math.min(a, b)}-${Math.max(a, b)}`) return null;
  return {
    a,
    b,
    id,
    isDouble: a === b,
    orientation: tile.orientation === "vertical" ? "vertical" : "horizontal",
  };
}

function cleanTileList(list, valorMaximo = 6) {
  if (!Array.isArray(list)) return null;
  const cleaned = list.map((tile) => cleanTile(tile, valorMaximo));
  return cleaned.includes(null) ? null : cleaned;
}

function cleanOptions(options, mode) {
  if (!options || typeof options !== "object") return null;
  if (options.mode !== mode) return null;

  // Variante: si viene, tiene que ser una conocida y casar con
  // el modo (parejas con su ficha, Block con la suya).
  if (options.variante !== undefined && !esVarianteValida(options.variante)) {
    return null;
  }
  const fichaBase = obtenerVariante(options.variante);
  const varianteEsperada =
    mode === "pairs" ? "parejas" : mode.startsWith("block") ? "block" : "espanola";
  if (options.variante !== undefined && options.variante !== varianteEsperada) {
    return null;
  }

  // Fichas por jugador: en la forma vieja venía como
  // tilesPerPlayer y en la nueva dentro de la ficha.
  const tilesPerPlayer =
    options.reglas?.fichasPorJugador ?? options.tilesPerPlayer;
  if (
    tilesPerPlayer !== undefined &&
    (!isInt(tilesPerPlayer) || tilesPerPlayer < 1 || tilesPerPlayer > 14)
  ) {
    return null;
  }

  // Forma vieja de reglas: si viene, completa y con valores
  // admitidos, como hasta ahora.
  if (options.rules !== undefined) {
    const rules = options.rules;
    if (!rules || typeof rules !== "object") return null;
    for (const [key, allowed] of Object.entries(RULE_VALUES)) {
      if (!allowed.includes(rules[key])) return null;
    }
  }

  // Forma nueva (ficha): los campos que vengan tienen que valer
  // para la variante; los que falten los pone la ficha al
  // normalizar. Los campos que describen la variante (jugadores,
  // valor máximo, extremos…) deben coincidir con ella.
  if (options.reglas !== undefined) {
    const reglas = options.reglas;
    if (!reglas || typeof reglas !== "object") return null;
    if (reglas.id !== undefined && reglas.id !== fichaBase.id) return null;
    if (
      reglas.metaPuntos !== undefined &&
      !fichaBase.metasPermitidas.includes(reglas.metaPuntos)
    ) return null;
    if (
      reglas.pozo?.robo !== undefined &&
      !fichaBase.pozo.opcionesRobo.includes(reglas.pozo.robo)
    ) return null;
    if (
      reglas.salida?.siguientes !== undefined &&
      !fichaBase.salida.opcionesSiguientes.includes(reglas.salida.siguientes)
    ) return null;
    if (
      reglas.cierre?.puntuacion !== undefined &&
      !fichaBase.cierre.opcionesPuntuacion.includes(reglas.cierre.puntuacion)
    ) return null;
    for (const campo of [
      "jugadores",
      "valorMaximo",
      "extremosJugables",
      "doblesCruzados",
    ]) {
      if (reglas[campo] !== undefined && reglas[campo] !== fichaBase[campo]) {
        return null;
      }
    }
    if (
      reglas.equipos !== undefined &&
      JSON.stringify(reglas.equipos) !== JSON.stringify(fichaBase.equipos)
    ) return null;
    if (
      reglas.pozo?.presente !== undefined &&
      reglas.pozo.presente !== fichaBase.pozo.presente
    ) return null;
  }

  // Sin ninguna de las dos formas no hay reglas que continuar.
  if (options.rules === undefined && options.reglas === undefined) return null;
  if (tilesPerPlayer === undefined && options.reglas === undefined) return null;

  const normalizadas = normalizarOpcionesJuego({ ...options, mode });
  normalizadas.enableHints = options.enableHints !== false;
  return normalizadas;
}

/**
 * Comprueba el estado completo y devuelve una copia limpia con solo los
 * campos conocidos, o null si algo no cuadra. Es la misma comprobación
 * al guardar y al cargar: nunca se guarda ni se restaura un estado que
 * no pase por aquí.
 */
export function cleanGameState(state) {
  if (!state || typeof state !== "object") return null;

  const {
    phase, mode, matchId, currentPlayer, starter, openingTileId,
    winner, winnerSeat, matchWinner, lastHandPoints, isBlocked,
    playerScore, opponentScore, playerWins, opponentWins,
    round, totalRounds, lastAction,
  } = state;

  if (phase !== "playing" && phase !== "finished") return null;
  if (!MODES.includes(mode)) return null;
  // matchId: en guardados anteriores a las estadísticas no
  // venía; se le pone uno nuevo al cargar para que esa partida
  // también se cuente una sola vez al terminar.
  if (matchId !== undefined && matchId !== null &&
      (typeof matchId !== "string" || !matchId || matchId.length > 80)) return null;
  const seats = mode === "pairs" ? SEATS_4 : SEATS_2;
  if (!seats.includes(currentPlayer) || !seats.includes(starter)) return null;
  if (winnerSeat !== undefined && winnerSeat !== null && !seats.includes(winnerSeat)) return null;
  if (openingTileId !== null && typeof openingTileId !== "string") return null;
  if (!isNonNegativeInt(lastHandPoints)) return null;
  if (!isNonNegativeInt(playerScore) || !isNonNegativeInt(opponentScore)) return null;
  if (!isNonNegativeInt(playerWins) || !isNonNegativeInt(opponentWins)) return null;
  if (!isInt(round) || round < 1) return null;
  if (!isInt(totalRounds) || totalRounds < 1) return null;
  if (typeof lastAction !== "string" || lastAction.length > 80) return null;
  if (typeof isBlocked !== "boolean") return null;

  const options = cleanOptions(state.options, mode);
  if (!options) return null;

  const valorMaximo = options.reglas.valorMaximo;
  // Manos: forma nueva (hands, una por asiento) o la de siempre
  // (playerHand/opponentHand) de las partidas guardadas antes.
  let hands = null;
  if (Array.isArray(state.hands)) {
    if (state.hands.length !== seats.length) return null;
    hands = state.hands.map((hand) => cleanTileList(hand, valorMaximo));
    if (hands.includes(null)) return null;
  } else if (seats.length === 2) {
    const ph = cleanTileList(state.playerHand, valorMaximo);
    const oh = cleanTileList(state.opponentHand, valorMaximo);
    if (!ph || !oh) return null;
    hands = [ph, oh];
  } else {
    return null;
  }
  const playerHand = hands[0];
  const opponentHand = hands[1];
  const stock = cleanTileList(state.stock, valorMaximo);
  if (!stock) return null;
  // En parejas no sobra ninguna ficha; en Block las apartadas
  // van en stock pero no se roban (manda pozo.presente).
  if (mode === "pairs" && stock.length !== 0) return null;

  const boardIn = state.board;
  if (!boardIn || typeof boardIn !== "object") return null;
  const boardTiles = cleanTileList(boardIn.tiles, valorMaximo);
  if (!boardTiles) return null;

  // Todas las fichas de la variante (28 en el doble 6), cada una
  // exactamente una vez entre manos, pozo y mesa.
  const totalFichas = ((valorMaximo + 1) * (valorMaximo + 2)) / 2;
  const all = [...hands.flat(), ...stock, ...boardTiles];
  if (all.length !== totalFichas) return null;
  const ids = new Set(all.map((t) => t.id));
  if (ids.size !== totalFichas) return null;
  for (let a = 0; a <= valorMaximo; a++) {
    for (let b = a; b <= valorMaximo; b++) {
      if (!ids.has(`${a}-${b}`)) return null;
    }
  }

  // La cadena de la mesa encaja ficha con ficha y los extremos libres
  // son los que dice el estado.
  for (let i = 0; i + 1 < boardTiles.length; i++) {
    if (boardTiles[i].b !== boardTiles[i + 1].a) return null;
  }
  const leftValue = boardTiles.length ? boardTiles[0].a : null;
  const rightValue = boardTiles.length ? boardTiles[boardTiles.length - 1].b : null;
  if (boardIn.leftValue !== leftValue || boardIn.rightValue !== rightValue) return null;

  // Historial de colocación: solo se guarda qué ficha se puso en qué
  // lado y en qué orden. La primera es la ficha de salida, y de ella
  // depende que la serpiente se dibuje centrada igual al continuar.
  if (!Array.isArray(boardIn.history)) return null;
  const boardById = new Map(boardTiles.map((t) => [t.id, t]));
  const history = [];
  for (const entry of boardIn.history) {
    if (!entry || entry.action !== "place") continue;
    const tileId = entry.tile?.id ?? entry.tileId;
    const tile = boardById.get(tileId);
    if (!tile || (entry.side !== "left" && entry.side !== "right")) return null;
    history.push({
      action: "place",
      side: entry.side,
      tile: { ...tile },
      previousState: {
        leftValue: isInt(entry.previousState?.leftValue) ? entry.previousState.leftValue : null,
        rightValue: isInt(entry.previousState?.rightValue) ? entry.previousState.rightValue : null,
      },
    });
  }
  if (boardTiles.length > 0 && history.length === 0) return null;
  if (boardTiles.length === 0 && history.length !== 0) return null;

  // Ficha de salida forzada (primera mano): con la mesa vacía tiene que
  // estar en la mano de quien sale y ser su turno; si ya se colocó,
  // tiene que estar en la mesa.
  if (openingTileId !== null) {
    if (!ids.has(openingTileId)) return null;
    if (boardTiles.length === 0) {
      const starterHand = hands[seats.indexOf(starter)];
      if (!starterHand.some((t) => t.id === openingTileId)) return null;
      if (currentPlayer !== starter) return null;
    } else if (!boardById.has(openingTileId)) {
      return null;
    }
  }

  // Coherencia de fin de mano y de partida.
  if (phase === "playing") {
    if (winner !== null || matchWinner !== null || isBlocked) return null;
  } else {
    if (winner !== "player" && winner !== "opponent" && winner !== "draw") return null;
    if (winner === "draw" && (lastHandPoints !== 0 || matchWinner !== null)) return null;
    if (matchWinner !== null && matchWinner !== winner) return null;
    if (winner === "player" || winner === "opponent") {
      const winnerScore = winner === "player" ? playerScore : opponentScore;
      const reachedTarget = winnerScore >= options.reglas.metaPuntos;
      if (reachedTarget !== (matchWinner === winner)) return null;
    }
  }

  // Pases oídos en la mano (para la máquina de parejas). En
  // guardados viejos no venían: se empieza sin ninguno.
  let passes = [];
  if (state.passes !== undefined) {
    if (!Array.isArray(state.passes) || state.passes.length > 200) return null;
    for (const pass of state.passes) {
      if (!pass || !seats.includes(pass.seat) || !Array.isArray(pass.ends)) return null;
      const ends = pass.ends.map((v) =>
        v === null || (isInt(v) && v >= 0 && v <= valorMaximo) ? v : undefined
      );
      if (ends.includes(undefined) || ends.length !== 2) return null;
      passes.push({ seat: pass.seat, ends });
    }
  }

  // Última ficha jugada (para el marco de la mesa). En
  // guardados anteriores a 0.26.1 no venía: se deduce de la
  // última acción si fue una colocación, y si no, sin marco
  // hasta la siguiente jugada.
  let lastPlayedTile = null;
  if (state.lastPlayedTile !== undefined && state.lastPlayedTile !== null) {
    const lp = state.lastPlayedTile;
    if (
      !lp || typeof lp !== "object" ||
      !seats.includes(lp.seat) ||
      !boardById.has(lp.tileId)
    ) return null;
    lastPlayedTile = { seat: lp.seat, tileId: lp.tileId };
  } else if (boardTiles.length > 0) {
    const m = /^([a-z0-9]+)_played_(\d+-\d+)_(left|right|first)$/.exec(lastAction);
    if (m && seats.includes(m[1]) && boardById.has(m[2])) {
      lastPlayedTile = { seat: m[1], tileId: m[2] };
    }
  }

  return {
    phase,
    mode,
    matchId: matchId || `partida-${Date.now()}-${Math.floor(Math.random() * 1e9)}`,
    seats: [...seats],
    hands,
    currentPlayer,
    starter,
    openingTileId,
    playerHand,
    opponentHand,
    passes,
    stock,
    board: { tiles: boardTiles, leftValue, rightValue, history },
    lastAction,
    lastPlayedTile,
    winner,
    winnerSeat: winnerSeat ?? null,
    matchWinner,
    lastHandPoints,
    playerScore,
    opponentScore,
    isBlocked,
    round,
    totalRounds,
    playerWins,
    opponentWins,
    options,
  };
}

/**
 * ¿Merece la pena guardar este estado? Una partida ya ganada no se
 * continúa: al llegar a la meta el guardado se borra.
 */
export function shouldSave(state) {
  return !!state && !state.matchWinner;
}

/**
 * Cómo hay que reanudar: en 1 contra 1 local, antes de enseñar ninguna
 * ficha hay que pasar el teléfono a quien tiene el turno.
 */
export function resumePlan(state) {
  if (!state) return null;
  return {
    mode: state.mode,
    phase: state.phase,
    currentPlayer: state.currentPlayer,
    needsPassScreen:
      (state.mode === "local" || state.mode === "block-local") &&
      state.phase === "playing",
  };
}

/**
 * Estado + datos de pantalla que no viven en el estado del juego
 * (dificultad y si el cartel de fin de mano ya se enseñó, para no
 * repetir sonido y confeti al reabrir) -> texto para guardar.
 * Devuelve null si el estado no es válido o la partida ya terminó.
 */
export function serializeSave(state, extras = {}) {
  if (!shouldSave(state)) return null;
  const clean = cleanGameState(state);
  if (!clean) return null;
  const difficulty = DIFFICULTIES.includes(extras.difficulty)
    ? extras.difficulty
    : "medium";
  return JSON.stringify({
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    difficulty,
    finishedResultShown: extras.finishedResultShown === true,
    state: clean,
  });
}

/**
 * Texto guardado -> { state, difficulty, finishedResultShown, savedAt }
 * o null si no hay nada válido que continuar.
 */
export function parseSave(text) {
  if (typeof text !== "string" || text.length === 0) return null;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || data.version !== SAVE_VERSION) return null;
  if (!DIFFICULTIES.includes(data.difficulty)) return null;
  const state = cleanGameState(data.state);
  if (!state || !shouldSave(state)) return null;
  return {
    state,
    difficulty: data.difficulty,
    finishedResultShown: data.finishedResultShown === true,
    savedAt: typeof data.savedAt === "string" ? data.savedAt : null,
  };
}

// --- Guardado en el teléfono (localStorage), sin romper si falla ---

export function saveGame(storage, state, extras = {}) {
  try {
    const text = serializeSave(state, extras);
    if (text === null) {
      storage.removeItem(SAVE_KEY);
      return false;
    }
    storage.setItem(SAVE_KEY, text);
    return true;
  } catch {
    // Sin sitio o sin permiso de guardado: el juego sigue igual,
    // solo que esa partida no se podrá continuar.
    return false;
  }
}

export function loadSavedGame(storage) {
  try {
    const parsed = parseSave(storage.getItem(SAVE_KEY));
    if (!parsed) storage.removeItem(SAVE_KEY);
    return parsed;
  } catch {
    return null;
  }
}

export function clearSavedGame(storage) {
  try {
    storage.removeItem(SAVE_KEY);
  } catch {}
}
