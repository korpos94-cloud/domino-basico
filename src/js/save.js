/**
 * Guardar y continuar la partida de dominó (tanda 2, preparado en local).
 *
 * Módulo nuevo y sin dependencias: no dibuja nada ni conoce la pantalla.
 * Solo convierte el estado de la partida en texto para guardarlo en el
 * teléfono (localStorage) y lo reconstruye al reabrir, comprobando que
 * lo guardado tiene sentido antes de fiarse de él.
 *
 * Qué se guarda: manos, pozo, mesa (con el orden de colocación, para que
 * la serpiente siga centrada en la ficha de salida), turno, quién salió,
 * ficha de salida forzada, marcador, manos ganadas, número de mano, modo,
 * dificultad de la máquina y las reglas con las que empezó la partida
 * (options), para que al continuar no cambien aunque los ajustes del
 * menú sean otros.
 *
 * Si lo guardado está corrupto o es de una versión desconocida, se
 * descarta sin romper el juego: loadSavedGame devuelve null.
 *
 * @module Save
 */

export const SAVE_KEY = "domino_partida_guardada_v1";
export const SAVE_VERSION = 1;

const PLAYERS = ["player", "opponent"];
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
function cleanTile(tile) {
  if (!tile || typeof tile !== "object") return null;
  const { a, b, id } = tile;
  if (!isInt(a) || !isInt(b) || a < 0 || a > 6 || b < 0 || b > 6) return null;
  if (id !== `${Math.min(a, b)}-${Math.max(a, b)}`) return null;
  return {
    a,
    b,
    id,
    isDouble: a === b,
    orientation: tile.orientation === "vertical" ? "vertical" : "horizontal",
  };
}

function cleanTileList(list) {
  if (!Array.isArray(list)) return null;
  const cleaned = list.map(cleanTile);
  return cleaned.includes(null) ? null : cleaned;
}

function cleanOptions(options, mode) {
  if (!options || typeof options !== "object") return null;
  if (options.mode !== mode) return null;
  if (!isInt(options.tilesPerPlayer) || options.tilesPerPlayer < 1 || options.tilesPerPlayer > 14) {
    return null;
  }
  const rules = options.rules;
  if (!rules || typeof rules !== "object") return null;
  const cleanRules = {};
  for (const [key, allowed] of Object.entries(RULE_VALUES)) {
    if (!allowed.includes(rules[key])) return null;
    cleanRules[key] = rules[key];
  }
  return {
    tilesPerPlayer: options.tilesPerPlayer,
    enableHints: options.enableHints !== false,
    mode,
    rules: cleanRules,
  };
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
    phase, mode, currentPlayer, starter, openingTileId,
    winner, matchWinner, lastHandPoints, isBlocked,
    playerScore, opponentScore, playerWins, opponentWins,
    round, totalRounds, lastAction,
  } = state;

  if (phase !== "playing" && phase !== "finished") return null;
  if (mode !== "ai" && mode !== "local") return null;
  if (!PLAYERS.includes(currentPlayer) || !PLAYERS.includes(starter)) return null;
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

  const playerHand = cleanTileList(state.playerHand);
  const opponentHand = cleanTileList(state.opponentHand);
  const stock = cleanTileList(state.stock);
  if (!playerHand || !opponentHand || !stock) return null;

  const boardIn = state.board;
  if (!boardIn || typeof boardIn !== "object") return null;
  const boardTiles = cleanTileList(boardIn.tiles);
  if (!boardTiles) return null;

  // Las 28 fichas, cada una exactamente una vez entre manos, pozo y mesa.
  const all = [...playerHand, ...opponentHand, ...stock, ...boardTiles];
  if (all.length !== 28) return null;
  const ids = new Set(all.map((t) => t.id));
  if (ids.size !== 28) return null;
  for (let a = 0; a <= 6; a++) {
    for (let b = a; b <= 6; b++) {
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
      const starterHand = starter === "player" ? playerHand : opponentHand;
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
      const reachedTarget = winnerScore >= options.rules.targetScore;
      if (reachedTarget !== (matchWinner === winner)) return null;
    }
  }

  return {
    phase,
    mode,
    currentPlayer,
    starter,
    openingTileId,
    playerHand,
    opponentHand,
    stock,
    board: { tiles: boardTiles, leftValue, rightValue, history },
    lastAction,
    winner,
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
    needsPassScreen: state.mode === "local" && state.phase === "playing",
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
