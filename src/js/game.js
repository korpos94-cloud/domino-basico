/**
 * Sistema principal del juego de dominó (doble 6)
 * Gestiona estado global, turnos, reglas configurables y flujo del juego.
 * Sirve para contra la máquina ('ai'), 1 contra 1 local ('local'),
 * parejas 2 contra 2 contra máquinas ('pairs') y Block sin pozo
 * contra la máquina ('block') o local ('block-local'). Cada asiento
 * tiene nombre: 'player' y 'opponent' a dos; en parejas, 'player',
 * 'rival1', 'partner' y 'rival2' en orden de turno (compañeros
 * enfrentados: player con partner, rival1 con rival2). El ganador
 * de mano/partida se sigue diciendo 'player' u 'opponent': en
 * parejas son tu pareja y la pareja rival.
 * @module Game
 */

import { generateTiles, isDouble } from "./tiles.js";
import { cleanGameState } from "./save.js";
import { normalizarOpcionesJuego } from "./reglas.js";
import {
  initBoard,
  canPlayLeft,
  canPlayRight,
  placeLeft,
  placeRight,
  getPlayableTiles,
} from "./board.js";
import {
  selectBestMove,
  selectOpeningMove,
  setAIDifficulty,
  getAIDifficulty,
} from "./ai.js";

/**
 * Estado global del juego
 * @typedef {Object} GameState
 * @property {string} phase - 'playing' | 'finished'
 * @property {string} mode - 'ai' | 'local' (copia de options.mode: la
 *   interfaz lo lee de aquí para saber si debe mover la máquina)
 * @property {string} currentPlayer - 'player' | 'opponent'
 * @property {string} starter - Quién salió en esta mano: 'player' | 'opponent'
 * @property {string|null} openingTileId - Ficha forzada de salida en la primera
 *   mano (doble más alto, o la de más puntos si no hay dobles); null en las
 *   manos siguientes, donde quien sale pone la ficha que quiera
 * @property {Array} playerHand - Mano del jugador 1
 * @property {Array} opponentHand - Mano del jugador 2 (la IA en modo 'ai')
 * @property {Array} stock - Fichas restantes en el pozo
 * @property {Object} board - Estado de la mesa
 * @property {string} lastAction - Última acción realizada
 * @property {string|null} winner - Ganador de la mano: 'player' | 'opponent' | 'draw' | null
 * @property {string|null} matchWinner - Ganador de la partida al alcanzar la meta, o null
 * @property {number} lastHandPoints - Puntos sumados por el ganador en la mano terminada
 * @property {number} playerScore - Puntos acumulados del jugador 1
 * @property {number} opponentScore - Puntos acumulados del jugador 2
 * @property {boolean} isBlocked - Si la mano terminó por cierre (tranca)
 * @property {Object} options - { tilesPerPlayer, enableHints, mode,
 *   variante, reglas, rules }: `reglas` es la ficha de la variante
 *   (ver reglas.js) que lee el motor y `rules` su forma vieja
 * @property {number} round - Número de mano actual
 * @property {number} playerWins - Manos ganadas por el jugador 1
 * @property {number} opponentWins - Manos ganadas por el jugador 2
 * @property {string} matchId - Identificador único de esta partida
 *   (se conserva entre manos y al continuar la guardada); las
 *   estadísticas lo usan para contar cada partida una sola vez
 */

// Estado global del juego
let gameState = null;

// Todas las fichas según el valor máximo de la variante. Se
// guardan por valor para no regenerarlas en cada mano; hoy
// solo se usa el doble 6 de la variante española.
const tilesByMaxValue = new Map();
function allTilesFor(valorMaximo) {
  if (!tilesByMaxValue.has(valorMaximo)) {
    tilesByMaxValue.set(valorMaximo, generateTiles(valorMaximo));
  }
  return tilesByMaxValue.get(valorMaximo);
}

/** Ficha de reglas de la partida en curso (ver reglas.js). */
function reglasActuales() {
  return gameState.options.reglas;
}

const SEATS_2 = ["player", "opponent"];
const SEATS_4 = ["player", "rival1", "partner", "rival2"];

/** Asientos de la partida en curso, en orden de turno. */
function seats() {
  return gameState?.seats?.length ? gameState.seats : SEATS_2;
}

function seatIndex(who) {
  return seats().indexOf(who);
}

/** Siguiente asiento en el orden de turno (rota por la mesa). */
function nextSeat(who) {
  const list = seats();
  return list[(seatIndex(who) + 1) % list.length];
}

/** Lado de un asiento: 0 = player (tu pareja), 1 = opponent. */
function sideOf(who) {
  const equipos = reglasActuales().equipos;
  if (!equipos) return who === "player" ? 0 : 1;
  return equipos.findIndex((equipo) => equipo.includes(seatIndex(who)));
}

function sideName(side) {
  return side === 0 ? "player" : "opponent";
}

/** Asientos del lado contrario (los rivales de un asiento). */
function rivalSeats(who) {
  return seats().filter((seat) => sideOf(seat) !== sideOf(who));
}

/** Compañero de un asiento en parejas, o null a dos. */
function partnerSeat(who) {
  const equipos = reglasActuales().equipos;
  if (!equipos) return null;
  const equipo = equipos[sideOf(who)];
  const otro = equipo.find((i) => i !== seatIndex(who));
  return otro === undefined ? null : seats()[otro];
}

function otherPlayer(who) {
  // A dos es el otro; en parejas, el siguiente en el turno.
  return nextSeat(who);
}

function handOf(who) {
  const i = seatIndex(who);
  if (i >= 0 && gameState.hands?.[i]) return gameState.hands[i];
  return who === "opponent" ? gameState.opponentHand : gameState.playerHand;
}

/** Puntos que quedan en las manos de un lado entero. */
function sidePoints(side) {
  return seats()
    .filter((seat) => sideOf(seat) === side)
    .reduce((total, seat) => total + calculateHandScore(handOf(seat)), 0);
}

function tilePoints(tile) {
  return tile.a + tile.b;
}

function calculateHandScore(hand) {
  return hand.reduce((total, tile) => total + tilePoints(tile), 0);
}

/**
 * Normaliza las opciones de initGame con sus valores por defecto.
 * Acepta la forma de siempre ({mode, rules: {targetScore, drawRule,
 * nextStarter, blockedScoring}}) y la nueva con la ficha de la
 * variante ({variante, reglas}); ver normalizarOpcionesJuego en
 * reglas.js. El motor lee de la ficha (options.reglas).
 */
function normalizeOptions(options = {}) {
  return normalizarOpcionesJuego(options);
}

/**
 * Decide quién sale en la primera mano y con qué ficha forzada:
 * quien tenga el doble más alto; si nadie tiene dobles, quien tenga la
 * ficha de más puntos (desempate determinista: extremo mayor más alto).
 * Sin azar.
 */
function decideFirstOpening(handsBySeat) {
  // Salida 'dobleMasAlto' de la ficha: es la única implementada.
  // En parejas el 6-6 siempre está repartido y sale quien lo tenga.
  const hands = handsBySeat;

  let bestDouble = null;
  for (const [who, hand] of hands) {
    for (const tile of hand) {
      if (isDouble(tile) && (!bestDouble || tile.a > bestDouble.tile.a)) {
        bestDouble = { starter: who, tile };
      }
    }
  }
  if (bestDouble) {
    return { starter: bestDouble.starter, openingTileId: bestDouble.tile.id };
  }

  let best = null;
  for (const [who, hand] of hands) {
    for (const tile of hand) {
      const candidate = {
        starter: who,
        tile,
        points: tilePoints(tile),
        high: Math.max(tile.a, tile.b),
        low: Math.min(tile.a, tile.b),
      };
      if (
        !best ||
        candidate.points > best.points ||
        (candidate.points === best.points && candidate.high > best.high) ||
        (candidate.points === best.points &&
          candidate.high === best.high &&
          candidate.low > best.low)
      ) {
        best = candidate;
      }
    }
  }
  return { starter: best.starter, openingTileId: best.tile.id };
}

/**
 * Reparte una mano nueva y construye el estado.
 * @param {Object} config
 * @param {Object} config.options - Opciones ya normalizadas
 * @param {number} config.round - Número de mano
 * @param {number} config.playerScore - Puntos acumulados a conservar
 * @param {number} config.opponentScore
 * @param {number} config.playerWins - Victorias acumuladas a conservar
 * @param {number} config.opponentWins
 * @param {string|null} config.starter - Quién sale; null = primera mano
 *   (sale el doble más alto con ficha de apertura forzada)
 */
function nuevoMatchId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch {}
  return `partida-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

function dealHand({
  options,
  round,
  playerScore = 0,
  opponentScore = 0,
  playerWins = 0,
  opponentWins = 0,
  starter = null,
  totalRounds = 1,
  matchId = null,
}) {
  // Mezclar una copia de las fichas (Fisher-Yates) para no compartir
  // objetos entre manos ni con la lista general.
  const shuffledTiles = allTilesFor(options.reglas.valorMaximo).map((tile) => ({
    ...tile,
  }));
  for (let i = shuffledTiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledTiles[i], shuffledTiles[j]] = [shuffledTiles[j], shuffledTiles[i]];
  }

  const tilesPerPlayer = options.reglas.fichasPorJugador;
  const jugadores = options.reglas.jugadores || 2;
  const seatList = jugadores === 4 ? [...SEATS_4] : [...SEATS_2];
  const hands = seatList.map((_, i) =>
    shuffledTiles.slice(i * tilesPerPlayer, (i + 1) * tilesPerPlayer)
  );
  const playerHand = hands[0];
  const opponentHand = hands[1];
  const stock = shuffledTiles.slice(jugadores * tilesPerPlayer);

  let openingTileId = null;
  if (starter === null) {
    // Primera mano según la ficha: doble más alto con ficha
    // forzada en la variante española.
    if (options.reglas.salida.primeraMano === "dobleMasAlto") {
      ({ starter, openingTileId } = decideFirstOpening(
        seatList.map((seat, i) => [seat, hands[i]])
      ));
      if (!options.reglas.salida.fichaForzada) openingTileId = null;
    } else {
      starter = "player";
    }
  }

  gameState = {
    phase: "playing",
    matchId: matchId || nuevoMatchId(),
    mode: options.mode,
    seats: seatList,
    hands,
    currentPlayer: starter,
    starter,
    openingTileId,
    playerHand,
    opponentHand,
    stock,
    board: initBoard(),
    lastAction: "game_started",
    // Última ficha colocada y quién la puso: manda en el marco
    // suave de la mesa hasta la siguiente jugada.
    lastPlayedTile: null,
    winner: null,
    winnerSeat: null,
    matchWinner: null,
    lastHandPoints: 0,
    playerScore,
    opponentScore,
    isBlocked: false,
    // Pases de esta mano con los extremos que había: la máquina
    // los recuerda para no dejar a su compañero los números que
    // no tiene y sí dejárselos a los rivales. Sin ver fichas
    // ocultas: solo lo que cualquiera en la mesa ha oído.
    passes: [],
    round,
    totalRounds,
    playerWins,
    opponentWins,
    options,
  };

  console.log("🎮 Mano repartida:", {
    round,
    mode: options.mode,
    starter,
    openingTileId,
    playerTiles: playerHand.length,
    opponentTiles: opponentHand.length,
    hands: hands.map((h) => h.length),
    stock: stock.length,
  });

  return gameState;
}

/**
 * Inicializa una partida nueva: marcador a cero, mano 1 y salida forzada
 * con el doble más alto (o la ficha de más puntos si no hay dobles).
 * @param {Object} options - { tilesPerPlayer, enableHints, mode, rules }
 * @returns {GameState} Estado inicial del juego
 */
export function initGame(options = {}) {
  return dealHand({
    options: normalizeOptions(options),
    round: options.currentRound ?? 1,
    totalRounds: options.totalRounds ?? 1,
    starter: null,
  });
}

/**
 * Siguiente mano: conserva puntos, victorias, modo y reglas; round + 1.
 * Quien sale lo decide la ficha (salida.siguientes: 'alternar', el otro
 * respecto al starter anterior, o 'ganadorAnterior', el ganador de la mano anterior, y si hubo
 * empate, alterna). Sin ficha de apertura forzada.
 * @returns {GameState} Nuevo estado del juego
 */
export function restartGame() {
  if (!gameState) return initGame();

  const { options, playerScore, opponentScore, playerWins, opponentWins } =
    gameState;
  const previousStarter = gameState.starter;
  const previousWinner = gameState.winner;

  let starter;
  if (
    options.reglas.salida.siguientes === "ganadorAnterior" &&
    (previousWinner === "player" || previousWinner === "opponent")
  ) {
    // En parejas sale quien dominó; si la mano se cerró, rota.
    starter =
      gameState.winnerSeat ||
      (previousWinner === "player" ? "player" : seats()[1]);
  } else {
    // 'alternar': a dos se alterna; en parejas la salida rota
    // al siguiente jugador de la mesa.
    starter = nextSeat(previousStarter);
  }

  return dealHand({
    options,
    round: gameState.round + 1,
    playerScore,
    opponentScore,
    playerWins,
    opponentWins,
    starter,
    totalRounds: gameState.totalRounds,
    matchId: gameState.matchId,
  });
}

/**
 * Reinicia la partida por completo: marcador a cero, mano 1 y salida otra
 * vez con el doble más alto, conservando modo y reglas.
 * @returns {GameState} Nuevo estado del juego
 */
export function resetGame() {
  if (!gameState) return initGame();

  return dealHand({
    options: gameState.options,
    round: 1,
    totalRounds: gameState.totalRounds,
    starter: null,
  });
}

/**
 * Borra el estado del juego (sin partida en curso).
 */
export function clearGame() {
  gameState = null;
  return null;
}

/**
 * Restaura una partida guardada (ya comprobada por save.js; se vuelve
 * a comprobar aquí por seguridad). Devuelve el estado o null.
 */
export function restoreGame(savedState) {
  const clean = cleanGameState(savedState);
  if (!clean) return null;
  gameState = clean;
  return gameState;
}

/**
 * Obtiene el estado actual del juego
 * @returns {GameState|null} Estado del juego
 */
export function getGameState() {
  return gameState;
}

/**
 * Fichas jugables de un jugador en este momento.
 * Mesa vacía con apertura forzada: solo esa ficha (y solo la tiene quien
 * sale). Mesa vacía sin apertura forzada: todas. En caso contrario, las
 * que encajan en algún extremo.
 * @param {string} who - 'player' | 'opponent'
 * @returns {Array} [{ tile, playInfo, sides }]
 */
export function getPlayableFor(who) {
  if (!gameState || seatIndex(who) < 0) return [];

  const hand = handOf(who);
  const playable = getPlayableTiles(gameState.board, hand);

  if (gameState.board.tiles.length === 0 && gameState.openingTileId) {
    return playable.filter((p) => p.tile.id === gameState.openingTileId);
  }
  return playable;
}

/**
 * Termina la mano: suma los puntos al ganador, cuenta la victoria y marca
 * matchWinner si alcanza la meta de la ficha (metaPuntos).
 */
function endHand(winner, points = 0, winnerSeat = null) {
  if (!gameState || gameState.phase === "finished") return;

  gameState.phase = "finished";
  gameState.winner = winner;
  gameState.winnerSeat = winnerSeat;
  gameState.lastHandPoints = winner === "draw" ? 0 : points;
  gameState.lastAction = `game_ended_${winner}`;

  if (winner === "player" || winner === "opponent") {
    if (winner === "player") {
      gameState.playerScore += points;
      gameState.playerWins += 1;
    } else {
      gameState.opponentScore += points;
      gameState.opponentWins += 1;
    }

    const winnerScore =
      winner === "player" ? gameState.playerScore : gameState.opponentScore;
    if (winnerScore >= reglasActuales().metaPuntos) {
      gameState.matchWinner = winner;
    }
  }

  console.log(
    `🏆 Mano terminada. Ganador: ${winner}, puntos sumados: ${gameState.lastHandPoints}` +
      (gameState.matchWinner ? `, ganador de la partida: ${gameState.matchWinner}` : "")
  );
}

/**
 * Comprueba el cierre (tranca) de forma inmediata: pozo vacío y ninguno de
 * los dos puede jugar. Gana quien tenga menos puntos en mano y suma según
 * la ficha (cierre.puntuacion). Empate a puntos: nadie suma.
 * @returns {boolean} True si la mano se cerró y terminó
 */
function checkBlocked() {
  if (!gameState || gameState.phase !== "playing") return false;
  if (reglasActuales().pozo.presente && gameState.stock.length > 0) return false;
  if (seats().some((seat) => getPlayableFor(seat).length > 0)) return false;

  gameState.isBlocked = true;

  const playerPoints = sidePoints(0);
  const opponentPoints = sidePoints(1);

  // Cierre de la ficha: ganador 'menosPuntos', empate 'nadieSuma'.
  // En parejas cuentan los puntos de las dos manos de cada pareja
  // y la ganadora suma los de los dos rivales.
  if (playerPoints === opponentPoints) {
    endHand("draw", 0);
    return true;
  }

  const winnerSide = playerPoints < opponentPoints ? 0 : 1;
  const winnerPoints = Math.min(playerPoints, opponentPoints);
  const loserPoints = Math.max(playerPoints, opponentPoints);
  const points =
    reglasActuales().cierre.puntuacion === "diferencia"
      ? loserPoints - winnerPoints
      : loserPoints;

  endHand(sideName(winnerSide), points);
  return true;
}

/**
 * Coloca una ficha de un jugador.
 * Valida turno, que la ficha esté en su mano, la apertura forzada de la
 * primera mano y el lado. Al jugar cambia el turno; si se queda sin fichas
 * gana la mano sumando los puntos de la mano rival. Después comprueba el
 * cierre inmediatamente.
 * @param {string} who - 'player' | 'opponent'
 * @param {string} tileId - ID de la ficha a colocar
 * @param {string|null} side - 'left' | 'right' | null (automático)
 * @returns {boolean} True si la jugada fue válida
 */
export function playTile(who, tileId, side = null) {
  if (
    !gameState ||
    gameState.phase !== "playing" ||
    seatIndex(who) < 0 ||
    gameState.currentPlayer !== who
  ) {
    console.warn("No es el turno de", who, "o el juego no está activo");
    return false;
  }
  if (side !== null && side !== "left" && side !== "right") {
    console.warn("Lado no válido:", side);
    return false;
  }

  const hand = handOf(who);
  const tileIndex = hand.findIndex((t) => t.id === tileId);
  if (tileIndex === -1) {
    console.warn("Ficha no encontrada en la mano de", who, ":", tileId);
    return false;
  }
  const tile = hand[tileIndex];

  let playInfo;
  let isOpening = false;
  if (gameState.board.tiles.length === 0) {
    if (gameState.openingTileId && tileId !== gameState.openingTileId) {
      console.warn(
        "La primera mano se abre con la ficha forzada:",
        gameState.openingTileId
      );
      return false;
    }
    isOpening = true;
    playInfo = { tile, side: "left", needsRotate: false, valid: true };
  } else if (side === "left") {
    playInfo = canPlayLeft(gameState.board, tile);
  } else if (side === "right") {
    playInfo = canPlayRight(gameState.board, tile);
  } else {
    playInfo = canPlayLeft(gameState.board, tile) || canPlayRight(gameState.board, tile);
  }

  if (!playInfo) {
    console.warn("Jugada no válida:", { who, tileId, side });
    return false;
  }

  gameState.board =
    playInfo.side === "left"
      ? placeLeft(gameState.board, playInfo)
      : placeRight(gameState.board, playInfo);
  hand.splice(tileIndex, 1);
  gameState.lastAction = isOpening
    ? `${who}_played_${tileId}_first`
    : `${who}_played_${tileId}_${playInfo.side}`;
  gameState.lastPlayedTile = { seat: who, tileId };
  gameState.currentPlayer = nextSeat(who);

  if (hand.length === 0) {
    // Puntuación al dominar según la ficha: puntos de los
    // rivales (en parejas, los de las dos manos rivales).
    const points =
      reglasActuales().puntuacionAlDominar === "puntosDelRival"
        ? sidePoints(1 - sideOf(who))
        : 0;
    endHand(sideName(sideOf(who)), points, who);
    return true;
  }

  checkBlocked();
  return true;
}

/** Anota un pase con los extremos abiertos de ese momento. */
function recordPass(who) {
  if (!Array.isArray(gameState.passes)) gameState.passes = [];
  gameState.passes.push({
    seat: who,
    ends: [gameState.board.leftValue, gameState.board.rightValue],
  });
}

/**
 * Roba UNA ficha del pozo para un jugador.
 * Prohibido si tiene jugada o si el pozo está vacío (devuelve null).
 * Si tras robar tiene jugada, sigue su turno. Si no tiene jugada:
 * Con robo 'hastaPoderJugar' sigue su turno mientras quede pozo (debe
 * seguir robando) y pasa automáticamente si el pozo se vació; con
 * 'unaYPasar' pasa turno.
 * Tras robar comprueba el cierre.
 * @param {string} who - 'player' | 'opponent'
 * @returns {Object|null} Ficha robada o null
 */
export function drawTile(who) {
  if (
    !gameState ||
    gameState.phase !== "playing" ||
    seatIndex(who) < 0 ||
    gameState.currentPlayer !== who
  ) {
    console.warn("No es el turno de", who, "o el juego no está activo");
    return null;
  }
  if (getPlayableFor(who).length > 0) {
    console.warn(who, "tiene jugada: no puede robar");
    return null;
  }
  if (!reglasActuales().pozo.presente || gameState.stock.length === 0) {
    console.warn("No hay fichas en el pozo");
    return null;
  }

  const drawnTile = gameState.stock.pop();
  handOf(who).push(drawnTile);
  gameState.lastAction = `${who}_drew_tile`;

  if (getPlayableFor(who).length === 0) {
    const robo = reglasActuales().pozo.robo;
    if (robo === "unaYPasar" || gameState.stock.length === 0) {
      recordPass(who);
      gameState.currentPlayer = nextSeat(who);
      gameState.lastAction = `${who}_drew_and_passed`;
    }
    // Con 'hastaPoderJugar' y pozo con fichas, sigue su turno: debe robar otra.
  }

  checkBlocked();
  return drawnTile;
}

/**
 * Pasa el turno. Solo si no tiene jugada Y el pozo está vacío.
 * Al pasar comprueba el cierre.
 * @param {string} who - 'player' | 'opponent'
 * @returns {boolean} True si pudo pasar
 */
export function passTurn(who) {
  if (
    !gameState ||
    gameState.phase !== "playing" ||
    seatIndex(who) < 0 ||
    gameState.currentPlayer !== who
  ) {
    console.warn("No es el turno de", who, "o el juego no está activo");
    return false;
  }
  if (getPlayableFor(who).length > 0) {
    console.warn(who, "tiene jugada: no puede pasar");
    return false;
  }
  if (reglasActuales().pozo.presente && gameState.stock.length > 0) {
    console.warn(who, "debe robar del pozo antes de pasar");
    return false;
  }

  recordPass(who);
  gameState.lastAction = `${who}_passed`;
  gameState.currentPlayer = nextSeat(who);
  checkBlocked();
  return true;
}

// --- Compatibilidad con la interfaz anterior (jugador 1) ---

export function playerPlay(tileId, side = null) {
  return playTile("player", tileId, side);
}

export function playerDrawTile() {
  return drawTile("player");
}

export function playerPassTurn() {
  return passTurn("player");
}

/**
 * ¿Este asiento lo mueve la máquina en el modo actual?
 * Contra la máquina y Block: 'opponent'. Parejas: todos menos
 * 'player' (tu compañero y los dos rivales). Local: nadie.
 */
export function isMachineSeat(who) {
  if (!gameState) return false;
  if (gameState.mode === "pairs") return who !== "player";
  if (gameState.mode === "ai" || gameState.mode === "block") {
    return who === "opponent";
  }
  return false;
}

/**
 * Contexto visible para la máquina: SOLO información pública.
 * Pases oídos, cuentas de fichas por asiento, cuántas quedan en
 * el pozo (nunca cuáles ni su orden), quién juega después,
 * marcador y reglas. Nunca manos ajenas: la máquina decide con
 * su mano, la mesa y esto, igual que un jugador sentado enfrente.
 * (Gancho de la tanda de dificultad: los campos nuevos permiten
 * al nivel difícil contar fichas no vistas y distinguir Block
 * sin pozo del individual con pozo; ai.js funciona también sin
 * ellos, algo menos fino, por si la fusión los deja fuera.)
 */
function aiContextFor(who) {
  const partner = partnerSeat(who);
  const reglas = reglasActuales();
  return {
    seat: who,
    seats: [...seats()],
    nextSeat: nextSeat(who),
    passes: gameState.passes || [],
    partnerSeat: partner,
    rivalSeats: rivalSeats(who),
    partnerTiles: partner ? handOf(partner).length : null,
    rivalTiles: rivalSeats(who).map((seat) => handOf(seat).length),
    tileCounts: Object.fromEntries(
      seats().map((seat) => [seat, handOf(seat).length])
    ),
    stockCount: gameState.stock.length,
    hasStock: reglas.pozo.presente,
    drawRule: reglas.pozo.robo,
    maxValue: reglas.valorMaximo,
    blockedScoring: reglas.cierre.puntuacion,
    scores: {
      player: gameState.playerScore,
      opponent: gameState.opponentScore,
    },
    targetScore: reglas.metaPuntos,
  };
}

/**
 * Hace UNA sola acción visible del turno de un asiento máquina:
 * robar una ficha, pasar o colocar una ficha. La interfaz la
 * llama paso a paso con una pausa entre robos, para que se vea
 * robar de una en una como un jugador humano. En parejas y
 * Block no hay pozo: sin jugada, pasa. Nunca roba ni pasa
 * teniendo jugada, y no ve fichas ocultas: solo su mano, la
 * mesa, las cuentas y los pases que se han oído.
 * @returns {Object|null} { action: 'play'|'draw'|'pass', who,
 *   tile?, side?, drawnCount: 0|1, continuesTurn, winner }
 */
export function aiPlayStepFor(who) {
  if (
    !gameState ||
    gameState.phase !== "playing" ||
    gameState.currentPlayer !== who ||
    !isMachineSeat(who)
  ) {
    console.warn("No es el turno de la máquina", who);
    return null;
  }

  const hand = handOf(who);
  const continuesTurn = () =>
    gameState.phase === "playing" && gameState.currentPlayer === who;

  // Sin jugada: robar UNA ficha o pasar si no hay pozo.
  if (getPlayableFor(who).length === 0) {
    if (!reglasActuales().pozo.presente || gameState.stock.length === 0) {
      passTurn(who);
      return {
        action: "pass",
        who,
        drawnCount: 0,
        continuesTurn: continuesTurn(),
        winner: gameState.winner,
      };
    }
    const drawnTile = drawTile(who);
    if (!drawnTile) return null;
    return {
      action: "draw",
      who,
      tile: drawnTile,
      drawnCount: 1,
      continuesTurn: continuesTurn(),
      winner: gameState.winner,
    };
  }

  // Tiene jugada: elegir ficha (apertura o jugada normal) y colocarla.
  let tile;
  let side = null;
  if (gameState.board.tiles.length === 0) {
    tile = gameState.openingTileId
      ? hand.find((t) => t.id === gameState.openingTileId)
      : selectOpeningMove(hand, aiContextFor(who));
    side = "left";
  } else {
    const bestMove = selectBestMove(gameState.board, hand, aiContextFor(who));
    if (!bestMove) {
      console.warn("La IA tiene jugada pero selectBestMove no devolvió ninguna");
      return null;
    }
    tile = bestMove.tile;
    side = bestMove.side;
  }

  if (!tile || !playTile(who, tile.id, side)) {
    console.warn("La IA no pudo colocar la ficha elegida:", tile?.id);
    return null;
  }

  return {
    action: "play",
    who,
    tile,
    side,
    drawnCount: 0,
    continuesTurn: continuesTurn(),
    winner: gameState.winner,
  };
}

/** Paso de la máquina de siempre (el asiento que tenga el turno). */
export function aiPlayStep() {
  if (!gameState) return null;
  return aiPlayStepFor(gameState.currentPlayer);
}

/**
 * Encadena los pasos de la máquina sin pausas (pruebas y
 * simulaciones). En parejas solo mueve el asiento en turno.
 */
export function aiPlay() {
  let drawnCount = 0;
  let lastDrawn = null;
  for (let step = 0; step < 40; step++) {
    const result = aiPlayStep();
    if (!result) return null;
    if (result.action === "draw") {
      drawnCount += 1;
      lastDrawn = result.tile;
      if (result.continuesTurn) continue;
      return { action: "draw", tile: lastDrawn, drawnCount, winner: result.winner };
    }
    return { ...result, drawnCount };
  }
  console.warn("La IA superó el tope de pasos de su turno");
  return null;
}

/**
 * Fichas jugables de quien tiene el turno
 * @returns {Array} [{ tile, playInfo, sides }]
 */
export function getCurrentPlayerPlayableTiles() {
  if (!gameState || gameState.phase !== "playing") return [];
  return getPlayableFor(gameState.currentPlayer);
}

/**
 * Obtiene estadísticas del juego
 * @returns {Object|null} Estadísticas
 */
export function getGameStats() {
  if (!gameState) return null;

  return {
    phase: gameState.phase,
    currentPlayer: gameState.currentPlayer,
    starter: gameState.starter,
    openingTileId: gameState.openingTileId,
    mode: gameState.options.mode,
    targetScore: reglasActuales().metaPuntos,
    variante: gameState.options.variante,
    reglas: JSON.parse(JSON.stringify(reglasActuales())),
    rules: { ...gameState.options.rules },
    playerTilesCount: gameState.playerHand.length,
    opponentTilesCount: gameState.opponentHand.length,
    seats: [...seats()],
    handsCount: seats().map((seat) => handOf(seat).length),
    winnerSeat: gameState.winnerSeat || null,
    stockCount: gameState.stock.length,
    boardCount: gameState.board.tiles.length,
    playerPlayableTiles: getPlayableFor("player").length,
    opponentPlayableTiles: getPlayableFor("opponent").length,
    playerScore: gameState.playerScore,
    opponentScore: gameState.opponentScore,
    isBlocked: gameState.isBlocked,
    winner: gameState.winner,
    matchWinner: gameState.matchWinner,
    lastHandPoints: gameState.lastHandPoints,
    round: gameState.round,
    totalRounds: gameState.totalRounds,
    playerWins: gameState.playerWins,
    opponentWins: gameState.opponentWins,
    aiDifficulty: getAIDifficulty(),
  };
}

/**
 * Cambia la dificultad de la IA
 * @param {string} difficulty - 'easy', 'medium', 'hard'
 */
export function changeAIDifficulty(difficulty) {
  setAIDifficulty(difficulty);
  console.log(`🎮 Dificultad de IA cambiada a: ${difficulty}`);
}
