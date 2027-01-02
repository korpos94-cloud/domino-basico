/**
 * Sistema de interfaz de usuario para el juego de dominó
 * Gestiona la visualización e interacción con el juego
 * @module UI
 */

import { renderTile } from "./render.js";
import {
  getGameState,
  getPlayableFor,
  getGameStats,
} from "./game.js";
import { t } from "./i18n.js";
import {
  layoutSnake,
  nextSlot,
  openingIndexOf,
} from "./snake-layout.js";

/**
 * Vista de la mesa: 'full' (mesa completa, encoge para ver toda la
 * cadena) o 'large' (fichas grandes, tamaño legible y desplazamiento
 * siguiendo el extremo jugado). Es un ajuste de vista, no de reglas:
 * puede cambiarse en mitad de la partida. Lo guarda index.html en
 * los ajustes y nos lo pasa con setBoardView().
 */
let boardView = "full";

export function setBoardView(view) {
  boardView = view === "large" ? "large" : "full";
}

export function getBoardView() {
  return boardView;
}

/**
 * Ficha de la mano elegida que encaja en los dos extremos y espera a
 * que se toque el extremo deseado: {tileId, who} o null. Lo maneja
 * index.html; aquí solo se usa para iluminar extremos y huecos.
 */
let pendingEndSelection = null;

/**
 * Ficha que se está arrastrando desde la mano (0.26.6):
 * {tileId, who, sides} o null. Mientras dura el arrastre se
 * dibujan los huecos fantasma de los extremos donde encaja,
 * igual que al elegir lado tocando, para soltar sobre ellos.
 * Lo maneja index.html con eventos de puntero.
 */
let dragSelection = null;

export function setDragSelection(selection) {
  dragSelection = selection || null;
}

export function getDragSelection() {
  return dragSelection;
}

/** Redibuja solo la mesa (huecos del arrastre sin tocar la mano). */
export function updateBoardOnly() {
  updateBoard();
}

/**
 * Jugada recomendada por la pista explicada (src/js/pista.js):
 * {tileId, who, side} o null. Lo pone index.html al pedir la
 * pista y lo quita al jugar, robar, pasar o cambiar de mano.
 * Aquí solo se dibuja: insignia ◆, borde doble y etiqueta para
 * el lector de pantalla, nunca solo color.
 */
let hintRecommendation = null;

export function setHintRecommendation(recommendation) {
  hintRecommendation = recommendation || null;
}

export function getHintRecommendation() {
  return hintRecommendation;
}

/**
 * Quién decide si el botón Deshacer está activo: index.html,
 * que lleva el historial (src/js/deshacer.js) y sabe si la
 * máquina o una animación están en marcha. Aquí solo se pinta
 * el botón con lo que devuelva: {enabled, title}.
 */
let undoChecker = null;

export function setUndoChecker(checker) {
  undoChecker = typeof checker === "function" ? checker : null;
}

/**
 * Robos seguidos del humano en este turno (0 = aún no ha robado).
 * Lo lleva index.html y aquí decide la frase del botón grande de
 * robar: la primera, la segunda y luego frases rotando.
 */
let drawStreak = 0;

export function setDrawStreak(n) {
  drawStreak = Math.max(0, Number(n) || 0);
}

/**
 * Ayuda para daltonismo: solo lo que sustituye al color (símbolos
 * ●/▲ en los extremos, ✓ en las jugables, bordes continuo y
 * discontinuo). Solo cambia cómo se ve; lo guarda index.html en
 * los ajustes y nos lo pasa con setColorblindAid(). Los
 * marcadores de extremo van siempre en el dibujo y el CSS los
 * enseña solo con la ayuda activada (html[data-colorblind="on"]),
 * así cambiarla en mitad de partida es instantáneo.
 */
let colorblindAid = false;

export function setColorblindAid(on) {
  colorblindAid = !!on;
}

export function getColorblindAid() {
  return colorblindAid;
}

/**
 * Marcar la última ficha jugada: pulso suave al colocarse y
 * marco fino doble con muesca hasta la siguiente jugada.
 * Ajuste propio en Ajustes, activado por defecto y cambiable
 * en mitad de partida; lo guarda index.html y nos lo pasa con
 * setMarkLastTile(). Al apagarlo desaparecen pulso y marco;
 * al encenderlo vuelve el marco sobre la última ficha.
 */
let markLastTile = true;

export function setMarkLastTile(on) {
  markLastTile = !!on;
}

export function getMarkLastTile() {
  return markLastTile;
}

/**
 * Aspecto de las fichas, ajuste aparte de la ayuda para
 * daltonismo: 'clasicas' (solo puntos), 'solo-numeros' (número grande
 * en cada mitad, sin puntos, para quien le cuesta contarlos),
 * con la escala del número grande. La lista admite aspectos
 * futuros (estrellas, corazones, puntos más grandes) sin
 * rehacerla. Solo cambia cómo se ve; lo guarda index.html y
 * nos lo pasa con setTileStyle(). Nunca se aplica boca abajo.
 */
const TILE_STYLES = ["clasicas", "solo-numeros", "realistas"];
let tileStyle = "clasicas";
let tileNumberScale = 1;

export function setTileStyle(style, numberScale) {
  tileStyle = TILE_STYLES.includes(style) ? style : "clasicas";
  const scale = Number(numberScale);
  tileNumberScale = Number.isFinite(scale)
    ? Math.min(1.35, Math.max(0.7, scale))
    : 1;
}

export function getTileStyle() {
  return { style: tileStyle, numberScale: tileNumberScale };
}

export function setPendingEndSelection(selection) {
  pendingEndSelection = selection || null;
}

export function getPendingEndSelection() {
  return pendingEndSelection;
}

// Último desplazamiento automático de la mesa, para no repetirlo en
// cada redibujado (p. ej. al cambiar la vista o tocar una ficha).
let lastBoardScrollKey = "";

// Última ficha colocada / robada ya animada. La mesa y la mano se
// redibujan enteras en cada actualización (girar el teléfono, cambiar
// el tema, tocar una ficha...), así que sin esta memoria la animación
// de entrada se repetiría en cada redibujado y parecería un parpadeo.
let lastAnimatedPlacementKey = "";
let lastAnimatedDrawKey = "";
let lastAnimatedOpponentDrawKey = "";

/**
 * Referencias a elementos DOM
 */
let domRefs = {
  board: null,
  playerHand: null,
  opponentHand: null,
  stock: null,
  message: null,
  stats: null,
  currentPlayer: null,
  playerScore: null,
  opponentScore: null,
};

/**
 * Configuración de la UI
 */
const uiConfig = {
  tileSizes: {
    board: { width: 45, height: 90 },
    player: { width: 60, height: 120 },
    opponent: { width: 45, height: 90 },
    stock: { width: 40, height: 80 },
  },
  colors: {
    playerTile: "var(--tile-bg)",
    opponentTile: "var(--tile-bg-soft)",
    boardTile: "var(--tile-bg-soft)",
    playableHighlight: "var(--playable)",
    currentPlayerHighlight: "var(--accent)",
  },
  animations: {
    enabled: true,
    duration: 300,
  },
};

/**
 * Modo de juego actual: 'ai' (contra la IA) o 'local' (2 jugadores).
 */
function getMode(gameState) {
  return gameState?.mode || gameState?.options?.mode || "ai";
}

/**
 * Quién se muestra en la mano inferior: en local, quien tiene el turno
 * (así cada jugador ve sus fichas al pasar el teléfono); contra la IA,
 * siempre el jugador humano.
 */
function isLocalMode(gameState) {
  const mode = getMode(gameState);
  return mode === "local" || mode === "block-local";
}

function getBottomPlayer(gameState) {
  if (isLocalMode(gameState)) {
    return gameState?.currentPlayer === "opponent" ? "opponent" : "player";
  }
  return "player";
}

function getTopPlayer(gameState) {
  if (getMode(gameState) === "pairs") return "partner";
  return getBottomPlayer(gameState) === "player" ? "opponent" : "player";
}

function getHandOf(gameState, who) {
  if (!gameState) return [];
  const seats = gameState.seats || ["player", "opponent"];
  const i = seats.indexOf(who);
  if (i >= 0 && gameState.hands?.[i]) return gameState.hands[i];
  return (who === "opponent" ? gameState.opponentHand : gameState.playerHand) || [];
}

function hasBoneyard(gameState) {
  return gameState?.options?.reglas?.pozo?.presente !== false;
}

/**
 * Etiqueta corta de cada participante según el modo.
 */
function getLabel(gameState, who) {
  if (getMode(gameState) === "pairs") {
    return {
      player: t("nombres.tu"),
      partner: t("nombres.companero"),
      rival1: t("nombres.rival1"),
      rival2: t("nombres.rival2"),
    }[who] || t("nombres.tu");
  }
  if (isLocalMode(gameState)) {
    return who === "opponent" ? t("nombres.jugador2") : t("nombres.jugador1");
  }
  return who === "opponent" ? t("nombres.ia") : t("nombres.tu");
}

/** Etiqueta de cada lado del marcador (parejas: por equipo). */
function getSideLabel(gameState, side) {
  if (getMode(gameState) === "pairs") {
    return side === "player" ? t("nombres.tuPareja") : t("nombres.rivales");
  }
  return getLabel(gameState, side);
}

/**
 * ¿Es turno de un humano que puede actuar con los botones?
 * En local siempre; contra la IA, solo cuando juega el humano.
 */
function isHumanTurn(gameState) {
  if (!gameState || gameState.phase !== "playing") return false;
  return isLocalMode(gameState) || gameState.currentPlayer === "player";
}

/**
 * IDs de las fichas jugables de un participante. getPlayableFor puede
 * devolver entradas {tile, ...} o fichas directamente; se aceptan ambas.
 */
function getPlayableIds(who) {
  let playable = [];
  try {
    playable = getPlayableFor(who) || [];
  } catch (e) {
    playable = [];
  }
  return new Set(
    playable.map((entry) => entry?.tile?.id ?? entry?.id).filter(Boolean)
  );
}

function escapeHTML(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Inicializa la interfaz de usuario
 * @param {Object} refs - Referencias a elementos DOM
 */
export function initUI(refs) {
  domRefs = { ...domRefs, ...refs };

  console.log("🎨 UI inicializada con referencias:", Object.keys(refs));
  updateUI();

  // Al girar el teléfono cambia el ancho de la mesa y con él cuántas
  // fichas caben por fila: hay que redibujar la serpiente.
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateUI, 150);
  });
}


/**
 * ¿El teléfono pide menos movimiento? Entonces no hay vuelos: la
 * ficha aparece ya en su sitio, como con el resto de animaciones.
 */
function reducedMotion() {
  try {
    return !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  } catch {
    return false;
  }
}

/**
 * Hace volar una copia de la ficha destino desde un rectángulo de
 * origen (el pozo o la mano de quien coloca) hasta su sitio real,
 * que queda oculto hasta que la copia llega. Es solo dibujo: el
 * estado del juego ya está actualizado y guardado antes de animar,
 * así que tocar durante el vuelo o cerrar el juego no rompe nada;
 * la copia no recibe toques (pointer-events: none en el CSS) y se
 * retira sola al terminar, también si la animación se cancela.
 * @returns {boolean} True si el vuelo empezó
 */
function flyTileTo(toElement, fromRect, duration = 430, uniformStart = false) {
  if (!toElement || !fromRect || reducedMotion()) return false;
  if (typeof document === "undefined" || !document.body) return false;
  const toRect = toElement.getBoundingClientRect?.();
  if (!toRect || toRect.width === 0 || toRect.height === 0) return false;
  if (!fromRect.width || !fromRect.height) return false;

  const clone = document.createElement("div");
  clone.className = "tile-flight";
  clone.innerHTML = toElement.innerHTML;
  clone.style.left = `${toRect.left}px`;
  clone.style.top = `${toRect.top}px`;
  clone.style.width = `${toRect.width}px`;
  clone.style.height = `${toRect.height}px`;
  document.body.appendChild(clone);

  const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
  const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
  let scaleX = Math.min(1.6, Math.max(0.45, fromRect.width / toRect.width));
  let scaleY = Math.min(1.6, Math.max(0.45, fromRect.height / toRect.height));
  if (uniformStart) {
    // Robo: la ficha sale pequeña, del tamaño del cuadrado del
    // pozo, y crece sin deformarse hasta el tamaño de la mano.
    const s = Math.min(
      0.9,
      Math.max(0.3, Math.min(fromRect.width / toRect.width, fromRect.height / toRect.height))
    );
    scaleX = s;
    scaleY = s;
  }

  toElement.style.visibility = "hidden";
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clone.remove();
    // Si la pantalla se redibujó durante el vuelo, este elemento ya
    // no está en el documento y revelar no hace nada: la ficha nueva
    // ya se ve en su sitio.
    toElement.style.visibility = "";
  };

  try {
    const animation = clone.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotate(-4deg)`,
          opacity: 0.92,
        },
        {
          transform: `translate(${dx / 2}px, ${dy / 2 - 16}px) scale(${(scaleX + 1) / 2}, ${(scaleY + 1) / 2}) rotate(2deg)`,
          opacity: 1,
          offset: 0.55,
        },
        { transform: "translate(0, 0) scale(1, 1) rotate(0deg)", opacity: 1 },
      ],
      { duration, easing: "cubic-bezier(0.22, 0.9, 0.32, 1)" }
    );
    animation.onfinish = finish;
    animation.oncancel = finish;
  } catch {
    finish();
    return false;
  }
  // Red de seguridad: pase lo que pase, la copia se retira y la
  // ficha real se revela.
  setTimeout(finish, duration + 120);
  return true;
}

/**
 * Vuelo de la ficha recién colocada desde la mano de quien la puso
 * (rectángulo capturado antes de colocarla) hasta su hueco en la
 * cadena. Vale en vertical y horizontal y en las dos vistas: el
 * destino se busca ya dibujado, con la mesa desplazada si hacía falta.
 */
export function animatePlacementFlight(tileId, fromRect, duration) {
  if (!domRefs.board || !tileId) return false;
  const toElement = domRefs.board.querySelector(
    `.snake-tile[data-id="${tileId}"]`
  );
  return flyTileTo(toElement, fromRect, duration);
}

/**
 * Vuelo de la ficha robada desde el pozo hasta la mano de quien
 * roba: a la última ficha de abajo si robas tú (boca arriba) o a la
 * última de arriba si roba la máquina (boca abajo, sin enseñarla).
 */
export function animateDrawFlight(who, fromRect, tileId = null, duration) {
  let toElement = null;
  if (who === "opponent") {
    const backs = domRefs.opponentHand?.querySelectorAll(".opponent-tile");
    toElement = backs?.length ? backs[backs.length - 1] : null;
  } else if (tileId) {
    toElement = domRefs.playerHand?.querySelector(
      `.player-tile[data-id="${tileId}"]`
    );
  }
  return flyTileTo(toElement, fromRect, duration, true);
}

/**
 * Actualiza toda la interfaz de usuario
 */
export function updateUI() {
  const gameState = getGameState();
  if (!gameState) return;

  updateLabels();
  updateBoard();
  updatePlayerHand();
  updateOpponentHand();
  updatePairsRivals();
  updateStock();
  updateMessage();
  updateStats();
  updateCurrentPlayerIndicator();
  updateScores();
  updateButtons();

  // Resaltar fichas jugables solo si quien se muestra abajo tiene el turno
  if (
    gameState.phase === "playing" &&
    gameState.currentPlayer === getBottomPlayer(gameState)
  ) {
    highlightPlayableTiles();
  }
}

/**
 * Texto del indicador superior de turno. Contra la máquina, al
 * volver el turno al humano dice «Tu turno» tal cual, igual que
 * el mensaje de la mesa; en local nombra a quien le toca.
 */
function turnIndicatorText(gameState) {
  if (gameState.phase === "finished") {
    return gameState.matchWinner
      ? t("ui.partidaTerminada")
      : t("ui.manoTerminada");
  }
  if (!isLocalMode(gameState) && gameState.currentPlayer === "player") {
    return t("mensaje.tuTurno");
  }
  return t("juego.turno", {
    quien: getLabel(gameState, gameState.currentPlayer),
  });
}

/**
 * Etiquetas dinámicas según el modo (si los elementos existen en el DOM).
 * Arriba se muestra la mano contraria a la inferior.
 */
function updateLabels() {
  const gameState = getGameState();
  if (!gameState) return;

  const mode = getMode(gameState);
  document.getElementById("gameContainer")?.classList.toggle("is-pairs", mode === "pairs");
  const bottom = getBottomPlayer(gameState);
  const top = getTopPlayer(gameState);

  const opponentTitle = document.getElementById("opponentTitle");
  const playerTitle = document.getElementById("playerTitle");
  const playerScoreLabel = document.getElementById("playerScoreLabel");
  const opponentScoreLabel = document.getElementById("opponentScoreLabel");
  const turnIndicator = document.getElementById("turnIndicator");

  if (mode === "pairs") {
    if (opponentTitle) opponentTitle.textContent = t("ui.companero");
    if (playerTitle) playerTitle.textContent = t("ui.tuMano");
  } else if (isLocalMode(gameState)) {
    if (opponentTitle) opponentTitle.textContent = getLabel(gameState, top);
    if (playerTitle) playerTitle.textContent = getLabel(gameState, bottom);
  } else {
    if (opponentTitle) opponentTitle.textContent = t("ui.oponenteIA");
    if (playerTitle) playerTitle.textContent = t("ui.tuMano");
  }
  // Puesto en turno iluminado (v25): en parejas se ve de un
  // vistazo qué máquina va a jugar —compañero arriba, rivales
  // en sus tiras— con borde y símbolo ▶, no solo con color.
  const playing = gameState.phase === "playing";
  const topArea = document.getElementById("aiHandArea");
  const bottomArea = document.getElementById("playerHandArea");
  if (topArea) topArea.classList.toggle("is-turn", playing && gameState.currentPlayer === top);
  if (bottomArea) bottomArea.classList.toggle("is-turn", playing && gameState.currentPlayer === bottom);
  if (topArea) {
    if (playing && gameState.currentPlayer === top) topArea.setAttribute("aria-current", "true");
    else topArea.removeAttribute("aria-current");
  }
  if (bottomArea) {
    if (playing && gameState.currentPlayer === bottom) bottomArea.setAttribute("aria-current", "true");
    else bottomArea.removeAttribute("aria-current");
  }
  if (opponentTitle) opponentTitle.dataset.seat = top;
  if (playerTitle) playerTitle.dataset.seat = bottom;
  if (opponentTitle && playing && gameState.currentPlayer === top) {
    opponentTitle.textContent = "▶ " + opponentTitle.textContent;
  }
  if (playerTitle && playing && gameState.currentPlayer === bottom) {
    playerTitle.textContent = "▶ " + playerTitle.textContent;
  }
  if (playerScoreLabel) playerScoreLabel.textContent = getSideLabel(gameState, "player");
  if (opponentScoreLabel) opponentScoreLabel.textContent = getSideLabel(gameState, "opponent");
  const matchInfo = document.getElementById("matchInfo");
  if (matchInfo) {
    matchInfo.textContent = t("juego.infoPartida", {
      modo: t(
        {
          local: "juego.modoLocal",
          pairs: "juego.modoParejas",
          block: "juego.modoBlock",
          "block-local": "juego.modoBlockLocal",
        }[mode] || "juego.modoMaquina"
      ),
      meta: gameState.options?.rules?.targetScore ?? 100,
      mano: gameState.round ?? 1,
    });
  }
  if (turnIndicator) {
    turnIndicator.textContent = turnIndicatorText(gameState);
  }
}

/**
 * Activa/desactiva Robar, Pasar y Pista según lo que se puede hacer ahora.
 */
function updateButtons() {
  const gameState = getGameState();
  if (!gameState) return;

  const btnDraw = document.getElementById("btn-draw");
  const btnPass = document.getElementById("btn-pass");
  const btnHint = document.getElementById("btn-hint");
  const panel = document.getElementById("drawPanel");
  const phrase = document.getElementById("drawPhrase");

  const humanTurn = isHumanTurn(gameState);
  const noPlayable =
    humanTurn && getPlayableIds(gameState.currentPlayer).size === 0;
  const stockCount = gameState.stock?.length ?? 0;
  const pozo = hasBoneyard(gameState);
  const canDraw = humanTurn && noPlayable && pozo && stockCount > 0;
  const canPass = humanTurn && noPlayable && (!pozo || stockCount === 0);

  // Controles bloqueados (0.31.1): aria-disabled en vez de
  // disabled, con la clave del motivo en data-bloqueo para
  // que al tocarlos se explique por qué (index.html muestra
  // el aviso). Robar/Pasar además se ocultan cuando no tocan.
  const marcarBloqueo = (el, bloqueado, clave) => {
    if (!el) return;
    el.removeAttribute("disabled");
    if (bloqueado) {
      el.setAttribute("aria-disabled", "true");
      el.classList.add("is-bloqueado");
      el.dataset.bloqueo = clave;
    } else {
      el.removeAttribute("aria-disabled");
      el.classList.remove("is-bloqueado");
      delete el.dataset.bloqueo;
    }
  };
  const motivoRobar = !humanTurn
    ? "bloqueo.noTuTurno"
    : !noPlayable
      ? "mensaje.tienesJugableNoRobar"
      : !pozo
        ? "bloqueo.robarSinPozo"
        : "mensaje.pozoVacioPasar";
  const motivoPasar = !humanTurn
    ? "bloqueo.noTuTurno"
    : !noPlayable
      ? "mensaje.tienesJugableNoPasar"
      : "mensaje.quedanPozoRobar";
  marcarBloqueo(btnDraw, !canDraw, motivoRobar);
  if (btnDraw) btnDraw.classList.toggle("hidden", !canDraw);
  marcarBloqueo(btnPass, !canPass, motivoPasar);
  if (btnPass) btnPass.classList.toggle("hidden", !canPass);
  marcarBloqueo(
    btnHint,
    !humanTurn,
    gameState.phase !== "playing"
      ? "bloqueo.pistaSinJugada"
      : "bloqueo.pistaNoTuTurno"
  );

  // Deshacer: lo decide index.html (historial, animaciones y
  // modo); sin comprobador registrado queda bloqueado.
  const btnUndo = document.getElementById("btn-undo");
  if (btnUndo) {
    const info = undoChecker ? undoChecker(gameState) : null;
    marcarBloqueo(btnUndo, !info?.enabled, info?.reason || "deshacer.nada");
    if (info?.title) btnUndo.title = info.title;
  }

  if (panel) panel.classList.toggle("hidden", !(canDraw || canPass));
  if (phrase && (canDraw || canPass)) {
    // Frase según el robo seguido: la primera, la segunda y de
    // ahí en adelante frases rotando, con humor sin forzar.
    const extra = [t("robo.malaSuerte"), t("robo.otraMas"), t("robo.castigando")];
    const text = canPass
      ? t(pozo ? "robo.pasarFrase" : "robo.pasarFraseSinPozo")
      : drawStreak === 0
        ? t("robo.frase1")
        : drawStreak === 1
          ? t("robo.frase2")
          : extra[(drawStreak - 2) % extra.length];
    if (phrase.textContent !== text) phrase.textContent = text;
  }

  const corner = document.getElementById("stockCorner");
  if (corner) {
    // En parejas se reparten todas: no hay esquina de pozo.
    // En Block quedan apartadas: se dice «Sin pozo», sin cuenta
    // que parezca que se puede robar.
    corner.classList.toggle("hidden", getMode(gameState) === "pairs");
    const label = document.getElementById("stockLabel");
    const count = document.getElementById("stockCount");
    const colon = document.getElementById("stockColon");
    if (colon) colon.classList.toggle("hidden", !pozo);
    if (!pozo) {
      if (label) label.textContent = t("juego.sinPozo");
      if (count) count.textContent = "";
      corner.setAttribute("aria-label", t("juego.sinPozoAria"));
      corner.classList.remove("stock-empty");
    } else {
      if (label) label.textContent = t("juego.pozo");
      if (count) count.textContent = String(stockCount);
      corner.setAttribute("aria-label", t("juego.pozoAria", { n: stockCount }));
      corner.classList.toggle("stock-empty", stockCount === 0);
    }
  }
}

// «1 ficha» en singular; el resto, «{n} fichas».
function fichasText(n) {
  return n === 1 ? t("juego.fichaUna") : t("juego.fichas", { n });
}

/**
 * Sitio para la etiqueta ●/▲ de un extremo libre (ayuda para
 * daltonismo, 0.26.4): fuera de la ficha y del hueco de
 * colocación, como pidió Petru, para no tapar puntos ni números.
 * Prueba los lados del rectángulo (centrada y pegada a cada
 * esquina) y se queda con el primero que no pise ninguna ficha
 * ni se salga del lienzo; si la cadena está muy apretada, el
 * que menos pise. Rectángulos en píxeles del lienzo.
 */
export function chooseEndMarkerRect(rect, obstacles, canvasW, canvasH, size = 18) {
  const gap = 3;
  const cx = rect.x + rect.w / 2 - size / 2;
  const cy = rect.y + rect.h / 2 - size / 2;
  const candidates = [
    { x: cx, y: rect.y - gap - size },
    { x: rect.x, y: rect.y - gap - size },
    { x: rect.x + rect.w - size, y: rect.y - gap - size },
    { x: cx, y: rect.y + rect.h + gap },
    { x: rect.x, y: rect.y + rect.h + gap },
    { x: rect.x + rect.w - size, y: rect.y + rect.h + gap },
    { x: rect.x - gap - size, y: cy },
    { x: rect.x - gap - size, y: rect.y },
    { x: rect.x - gap - size, y: rect.y + rect.h - size },
    { x: rect.x + rect.w + gap, y: cy },
    { x: rect.x + rect.w + gap, y: rect.y },
    { x: rect.x + rect.w + gap, y: rect.y + rect.h - size },
    { x: rect.x + rect.w + gap, y: rect.y - gap - size },
    { x: rect.x - gap - size, y: rect.y - gap - size },
    { x: rect.x + rect.w + gap, y: rect.y + rect.h + gap },
    { x: rect.x - gap - size, y: rect.y + rect.h + gap },
  ];
  const overlapArea = (a, b) => {
    const w = Math.min(a.x + size, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + size, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
  };
  let best = candidates[0];
  let bestScore = Infinity;
  candidates.forEach((c, i) => {
    let score = i * 0.01;
    for (const o of obstacles) score += overlapArea(c, o);
    // Salirse del lienzo penaliza el doble: la etiqueta debe
    // verse entera dentro de la mesa siempre que haya un hueco.
    const outW =
      Math.max(0, -c.x) + Math.max(0, c.x + size - canvasW);
    const outH =
      Math.max(0, -c.y) + Math.max(0, c.y + size - canvasH);
    score += (outW * size + outH * size) * 2;
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  });
  return { x: best.x, y: best.y, w: size, h: size };
}

/**
 * Renderiza la mesa de juego en serpiente: la ficha de salida en el
 * centro, la cadena crece a los dos lados y gira en los bordes como
 * en una mesa de verdad (ver snake-layout.js). Los extremos libres
 * brillan; si hay una ficha elegida que encaja en los dos, aparecen
 * además los huecos fantasma tocables para elegir lado.
 */
function updateBoard() {
  if (!domRefs.board) return;

  const gameState = getGameState();
  const board = gameState?.board;

  if (!board || board.tiles.length === 0) {
    domRefs.board.innerHTML = `
            <div class="empty-board-message">
                <div class="empty-icon" aria-hidden="true"><svg viewBox="0 0 34 58" focusable="false"><rect x="1.5" y="1.5" width="31" height="55" rx="6" fill="var(--tile-bg)" stroke="var(--tile-border)" stroke-width="2"/><line x1="5" y1="29" x2="29" y2="29" stroke="var(--tile-border)" stroke-width="2"/><circle cx="11" cy="15" r="3.4" fill="var(--tile-pip)"/><circle cx="23" cy="15" r="3.4" fill="var(--tile-pip)"/><circle cx="17" cy="43" r="3.4" fill="#c0272d"/></svg></div>
                <p>${t("ui.mesaVacia")}</p>
                <p class="hint">${t("ui.colocaPrimera")}</p>
            </div>
        `;
    lastBoardScrollKey = "";
    // Mano nueva: la ficha de salida vuelve a entrar con animación
    // aunque coincida con la de la mano anterior.
    lastAnimatedPlacementKey = "";
    lastAnimatedDrawKey = "";
    lastAnimatedOpponentDrawKey = "";
    return;
  }

  // Tamaño disponible de la zona de mesa. Si aún no se ve (menú),
  // se estima desde la ventana; al entrar en la partida se redibuja.
  const containerW = domRefs.board.clientWidth || window.innerWidth || 360;
  const containerH = domRefs.board.clientHeight || window.innerHeight * 0.4 || 300;
  const landscape = containerW > containerH;
  // Unas 6 fichas por fila en vertical y unas 9 en horizontal:
  // en apaisado, envolver un poco antes aprovecha el alto de la
  // mesa y permite fichas claramente mayores que con 10 por fila.
  const cols = landscape ? 16 : 12;
  const openingIndex = openingIndexOf(board);
  const { placements, bounds } = layoutSnake(board.tiles, openingIndex, cols);

  // Huecos fantasma en los extremos: mientras se elige lado
  // tocando (los dos) o mientras se arrastra una ficha (solo
  // los extremos donde esa ficha encaja).
  const pending = pendingEndSelection;
  const dragging = dragSelection;
  const selection = pending || dragging;
  const pendingTile = selection
    ? getHandOf(gameState, selection.who).find((t) => t.id === selection.tileId)
    : null;
  const ghostSides = pending
    ? ["left", "right"]
    : dragging?.sides?.length
      ? dragging.sides
      : [];
  const ghostSlots = pendingTile
    ? ghostSides.map((side) => ({
        side,
        slot: nextSlot(
          board.tiles,
          openingIndex,
          cols,
          side,
          pendingTile.a === pendingTile.b
        ),
      }))
    : [];

  // La caja que hay que dibujar incluye los huecos fantasma, para que
  // no queden fuera de la vista al elegir lado.
  const drawBounds = { ...bounds };
  ghostSlots.forEach(({ slot }) => {
    if (!slot) return;
    drawBounds.minX = Math.min(drawBounds.minX, slot.x);
    drawBounds.minY = Math.min(drawBounds.minY, slot.y);
    drawBounds.maxX = Math.max(drawBounds.maxX, slot.x + slot.w);
    drawBounds.maxY = Math.max(drawBounds.maxY, slot.y + slot.h);
  });
  const unitsW = drawBounds.maxX - drawBounds.minX;
  const unitsH = drawBounds.maxY - drawBounds.minY;

  // Tamaño de media ficha en píxeles según la vista elegida.
  const pad = landscape ? 4 : 8;
  // Tope de tamaño de media ficha: con pocas fichas la mesa se ve
  // grande; con muchas, «Mesa completa» encoge por debajo del tope
  // para que quepa la cadena entera sin cortes. En horizontal la
  // mesa compacta deja sitio para un tope algo mayor.
  const largeUnit = landscape ? 46 : 34;
  let unit;
  if (boardView === "large") {
    unit = largeUnit;
  } else {
    // Mesa completa: encoge para que quepa toda la cadena, sin
    // crecer más que el tamaño de fichas grandes.
    unit = Math.min(
      largeUnit,
      (containerW - pad * 2) / unitsW,
      (containerH - pad * 2) / unitsH
    );
    unit = Math.max(unit, 9);
  }
  const canvasW = Math.ceil(unitsW * unit);
  const canvasH = Math.ceil(unitsH * unit);
  // Centrado cuando sobra sitio; pegado a la esquina cuando hay
  // desplazamiento, para no recortar el principio de la cadena.
  const offsetX = Math.max(pad, Math.floor((containerW - canvasW) / 2));
  const offsetY = Math.max(pad, Math.floor((containerH - canvasH) / 2));

  const lastAction = gameState.lastAction || "";
  // Última ficha colocada: la que dice el estado, para que el
  // marco aguante robos y pases hasta la siguiente jugada. En
  // estados viejos sin ese dato se deduce de la última acción.
  let lastPlayed = gameState.lastPlayedTile || null;
  if (!lastPlayed) {
    const m = /^([a-z0-9]+)_played_(\d+-\d+)_(left|right|first)$/.exec(
      lastAction
    );
    if (m) lastPlayed = { seat: m[1], tileId: m[2] };
  }
  const isNewTile = (p) => !!lastPlayed && p.tile.id === lastPlayed.tileId;

  // La ficha recién colocada entra con una animación suave, pero solo
  // en el primer redibujado tras colocarla: los siguientes (girar el
  // teléfono, cambiar el tema o la vista) la dibujan ya quieta.
  const placementKey = `${gameState.round ?? 1}|${lastAction}|${board.tiles.length}`;
  const animatePlacement =
    placements.some((p) => isNewTile(p)) &&
    placementKey !== lastAnimatedPlacementKey;
  if (animatePlacement) lastAnimatedPlacementKey = placementKey;

  // La posición absoluta va también en línea, no solo en el CSS:
  // en el teléfono se vio la cadena separada y cortada porque el
  // position:relative genérico de .tile-wrapper (tiles.css, cargado
  // después) ganaba al absolute de .snake-tile. En línea no hay
  // CSS viejo de la caché que pueda pisarlo.
  const pos = (p) =>
    `position:absolute;margin:0;` +
    `left:${((p.x - drawBounds.minX) * unit).toFixed(1)}px;` +
    `top:${((p.y - drawBounds.minY) * unit).toFixed(1)}px;` +
    `width:${(p.w * unit).toFixed(1)}px;height:${(p.h * unit).toFixed(1)}px`;

  let tilesHTML = "";
  placements.forEach((p) => {
    const isEnd = p.end !== null;
    const endAttrs = isEnd
      ? ` data-end="${p.end}" title="${t(
          p.end === "left" ? "ui.extremoIzquierdo" : "ui.extremoDerecho",
          { valor: p.end === "left" ? board.leftValue : board.rightValue }
        )}"`
      : "";
    const endClick =
      isEnd && pendingTile
        ? ` onclick="window.handleEndClick && window.handleEndClick('${p.end}')"`
        : "";
    tilesHTML += `
            <div class="tile-wrapper board-tile snake-tile ${
              p.isDouble ? "double-tile" : ""
            } ${p.isCorner ? "corner-tile" : ""} ${markLastTile && isNewTile(p) ? `new-tile last-seat-${lastPlayed.seat}` : ""} ${
              animatePlacement && isNewTile(p) ? "tile-just-placed" : ""
            } ${
              isEnd ? "board-end-tile" : ""
            } ${isEnd && pendingTile ? "end-choosable" : ""}" data-id="${p.tile.id}"${endAttrs}${endClick}
                 style="${pos(p)}">
                ${renderTile(
                  {
                    a: p.first,
                    b: p.second,
                    id: p.tile.id,
                    isDouble: p.isDouble,
                    orientation: p.orientation,
                  },
                  {
                    width: unit,
                    height: unit * 2,
                    orientation: p.orientation,
                    tileStyle,
                    numberScale: tileNumberScale,
                    borderWidth: Math.max(1, unit * 0.06),
                    borderRadius: Math.max(2, unit * 0.18),
                    // La ficha llena su hueco exacto, en línea por
                    // la misma razón que la posición absoluta.
                    style: "width:100%;height:100%;max-width:none;display:block",
                  }
                )}${
                  markLastTile && isNewTile(p)
                    ? '<span class="last-tile-frame" aria-hidden="true"></span>'
                    : ""
                }
            </div>`;
  });

  // Huecos fantasma tocables, con zona de toque generosa (CSS).
  ghostSlots.forEach(({ side, slot }) => {
    if (!slot) return;
    tilesHTML += `
            <button type="button" class="board-end-target" data-end="${side}"
                    aria-label="${t(
                      side === "left"
                        ? "ui.colocarExtremoIzquierdo"
                        : "ui.colocarExtremoDerecho"
                    )}"
                    onclick="window.handleEndClick && window.handleEndClick('${side}')"
                    style="${pos(slot)}"></button>`;
  });

  // Etiquetas ●/▲ de los extremos libres, fuera de las fichas
  // y de los huecos (0.26.4, idea de Petru): buscan un sitio
  // libre junto a su extremo sin tapar la cadena. Van siempre
  // en el dibujo; el CSS las enseña solo con la ayuda activada.
  const rectOfPlacement = (p) => ({
    x: (p.x - drawBounds.minX) * unit,
    y: (p.y - drawBounds.minY) * unit,
    w: p.w * unit,
    h: p.h * unit,
  });
  const obstacles = [
    ...placements.map(rectOfPlacement),
    ...ghostSlots.filter(({ slot }) => slot).map(({ slot }) => rectOfPlacement(slot)),
  ];
  const labelTargets = [
    ...placements
      .filter((p) => p.end !== null)
      .map((p) => ({ side: p.end, rect: rectOfPlacement(p) })),
    ...ghostSlots
      .filter(({ slot }) => slot)
      .map(({ side, slot }) => ({ side, rect: rectOfPlacement(slot) })),
  ];
  for (const { side, rect } of labelTargets) {
    // En cadena muy apretada la etiqueta encoge un poco para
    // caber en el hueco entre filas sin pisar fichas.
    const labelSize = Math.max(14, Math.min(18, unit * 0.8));
    const label = chooseEndMarkerRect(rect, obstacles, canvasW, canvasH, labelSize);
    obstacles.push(label);
    tilesHTML += `<span class="end-marker end-marker-${side}" aria-hidden="true" style="left:${label.x.toFixed(1)}px;top:${label.y.toFixed(1)}px;width:${label.w.toFixed(1)}px;height:${label.h.toFixed(1)}px;font-size:${(label.w * 0.62).toFixed(1)}px">${side === "left" ? "●" : "▲"}</span>`;
  }

  const boardHTML = `
    <div class="board-wrapper snake-wrap" style="display:block;width:100%;height:100%">
      <div class="board-tiles-scroll snake-scroll" data-view="${boardView}" style="display:block;width:100%;height:100%;overflow:auto;padding:0">
        <div class="snake-canvas" style="position:relative;width:${canvasW}px;height:${canvasH}px;margin:${offsetY}px 0 0 ${offsetX}px">
          ${tilesHTML}
        </div>
      </div>
    </div>`;

  // Conservar el desplazamiento que tuviera el jugador al redibujar.
  const previousArea = domRefs.board.querySelector(".snake-scroll");
  const previousScrollLeft = previousArea?.scrollLeft || 0;
  const previousScrollTop = previousArea?.scrollTop || 0;
  domRefs.board.innerHTML = boardHTML;

  const scrollArea = domRefs.board.querySelector(".snake-scroll");
  if (!scrollArea) return;
  scrollArea.scrollLeft = previousScrollLeft;
  scrollArea.scrollTop = previousScrollTop;

  // En fichas grandes, al jugar se sigue el extremo donde cayó la
  // ficha nueva. Solo una vez por jugada: redibujar por otra cosa
  // (cambiar la vista, elegir ficha) no mueve la mesa.
  const scrollKey = `${lastAction}|${board.tiles.length}|${boardView}`;
  if (boardView === "large" && scrollKey !== lastBoardScrollKey) {
    lastBoardScrollKey = scrollKey;
    const target = placements.find((p) => isNewTile(p));
    if (target) {
      const cx = offsetX + (target.x - drawBounds.minX + target.w / 2) * unit;
      const cy = offsetY + (target.y - drawBounds.minY + target.h / 2) * unit;
      scrollArea.scrollLeft = Math.max(0, cx - containerW / 2);
      scrollArea.scrollTop = Math.max(0, cy - containerH / 2);
    }
  } else if (boardView !== "large") {
    lastBoardScrollKey = scrollKey;
  }
}

/**
 * Tamaño de ficha de mano para que la mano entera quepa a la vista,
 * sin cortarse por los lados ni necesitar desplazamiento: con el
 * tamaño fijo de antes, 8 fichas en vertical desbordaban y, al ir
 * centradas, la primera y la última quedaban cortadas. Si hay
 * pocas, manda el tamaño máximo de siempre; si hay muchas, las
 * fichas encogen lo justo. Va en línea en cada ficha, así tampoco
 * depende de que el CSS de la caché sea el nuevo.
 */
function handTileSize(container, count, maxWidth) {
  const gap = 6;
  const available =
    (container?.clientWidth || window.innerWidth || 360) - 16;
  const fitWidth = Math.floor((available - gap * (count - 1)) / count);
  const width = Math.max(18, Math.min(maxWidth, fitWidth));
  return { width, height: width * 2, gap };
}

function handRowStyle(player = false) {
  // La mano inferior reserva sitio arriba para el levantamiento
  // de las jugables y la elegida: con 3 px la ficha se cortaba
  // por el borde superior en vertical y en horizontal (v23,
  // capturas de Petru). La de arriba, boca abajo, no se levanta.
  // Con la ayuda para daltonismo, la insignia ✓ va fuera de la
  // esquina superior de la ficha (0.26.4): la fila reserva unos
  // píxeles más arriba para que no se corte con el levantamiento.
  const padding = player
    ? colorblindAid
      ? "24px 8px 6px"
      : "14px 6px 6px"
    : "3px 4px";
  return (
    "display:flex;align-items:center;justify-content:center;" +
    "flex-wrap:nowrap;width:100%;max-width:100%;overflow:hidden;" +
    `margin:0;padding:${padding};box-sizing:border-box`
  );
}

/**
 * Renderiza la mano inferior: en local, la de quien tiene el turno;
 * contra la IA, siempre la del jugador humano.
 */
function updatePlayerHand() {
  if (!domRefs.playerHand) return;

  const gameState = getGameState();
  const bottom = getBottomPlayer(gameState);
  const hand = getHandOf(gameState, bottom);

  if (hand.length === 0) {
    domRefs.playerHand.innerHTML = `
            <div class="empty-hand player">
                <p>${t("ui.noQuedanFichas")}</p>
                <p class="hint">${t("ui.esperaORoba")}</p>
            </div>
        `;
    return;
  }

  // Solo se resaltan si es su turno y la mano está en juego
  const isTheirTurn =
    gameState?.phase === "playing" && gameState?.currentPlayer === bottom;
  const playableIds = isTheirTurn ? getPlayableIds(bottom) : new Set();

  // Ficha recién robada: es la última de la mano de quien robó (se
  // añade al final). Entra deslizándose una sola vez, igual que la
  // colocada en la mesa; en redibujados posteriores ya está quieta.
  // Si robó la IA no se ve (su mano va boca abajo) y en local, si al
  // robar pasó el turno, manda la pantalla de pasar el teléfono.
  const lastAction = gameState.lastAction || "";
  const drawer = (gameState.seats || ["player", "opponent"]).find((seat) =>
    lastAction.startsWith(`${seat}_drew`)
  ) || null;
  const drawnTileId =
    drawer === bottom && hand.length > 0 ? hand[hand.length - 1].id : null;
  const drawKey = drawnTileId
    ? `${gameState.round ?? 1}|${drawer}|${gameState.stock?.length ?? 0}|${drawnTileId}`
    : "";
  const animateDraw = !!drawnTileId && drawKey !== lastAnimatedDrawKey;
  if (animateDraw) lastAnimatedDrawKey = drawKey;

  // En horizontal de móvil tu mano va ancha y centrada sobre el
  // tapete (0.31.0): fichas de 68 px de alto como máximo (48 en
  // pantallas muy bajas), suficientes para tocar sin robar mesa.
  const landscapePhone =
    window.innerWidth > window.innerHeight && window.innerHeight <= 600;
  const size = handTileSize(
    domRefs.playerHand,
    hand.length,
    landscapePhone ? (window.innerHeight <= 340 ? 24 : 34) : 56
  );
  let handHTML = `<div class="player-hand-tiles" style="${handRowStyle(true)}">`;

  hand.forEach((tile, index) => {
    const isPlayable = playableIds.has(tile.id);
    const isSelected =
      (pendingEndSelection?.tileId === tile.id &&
        pendingEndSelection?.who === bottom) ||
      (dragSelection?.tileId === tile.id && dragSelection?.who === bottom);
    const isDrawn = animateDraw && tile.id === drawnTileId;
    // Recomendada por la pista: ◆ y borde doble, no solo color.
    const isRecommended =
      isTheirTurn &&
      hintRecommendation?.who === bottom &&
      hintRecommendation?.tileId === tile.id;
    const recommendedLabel = isRecommended
      ? ` aria-label="${escapeHTML(
          t("pista.recomendadaAria", {
            a: tile.a,
            b: tile.b,
            extremo: t(
              hintRecommendation.side === "right"
                ? "pista.extremoDerecho"
                : "pista.extremoIzquierdo"
            ),
          })
        )}"`
      : "";

    handHTML += `
            <div class="tile-wrapper player-tile ${isPlayable ? "tile-playable" : isTheirTurn ? "tile-dimmed" : ""} ${isSelected ? "tile-selected" : ""} ${isDrawn ? "drawn" : ""} ${isRecommended ? "tile-recommended" : ""}"
                 data-id="${tile.id}"
                 data-owner="${bottom}"
                 data-playable="${isPlayable}"${recommendedLabel}
                 style="flex:0 0 auto;width:${size.width}px;height:${size.height}px;margin-right:${index === hand.length - 1 ? 0 : size.gap}px"
                 onclick="window.handleTileClick('${tile.id}')">
                ${renderTile(tile, {
                  tileStyle,
                    numberScale: tileNumberScale,
                  width: size.width,
                  height: size.height,
                  color: uiConfig.colors.playerTile,
                  orientation: "vertical",
                  style: "width:100%;height:100%;max-width:none;display:block",
                })}
                ${isPlayable ? '<div class="playable-indicator" aria-hidden="true">✓</div>' : ""}
                ${isRecommended ? '<div class="hint-indicator" aria-hidden="true">◆</div>' : ""}
            </div>
        `;
  });

  handHTML += "</div>";
  domRefs.playerHand.innerHTML = handHTML;
}

/**
 * Renderiza la mano superior, boca abajo: la contraria a la inferior
 * (en local, la de quien espera; contra la IA, la de la IA).
 */
function updateOpponentHand() {
  if (!domRefs.opponentHand) return;

  const gameState = getGameState();
  const hand = getHandOf(gameState, getTopPlayer(gameState));

  if (hand.length === 0) {
    domRefs.opponentHand.innerHTML = `
            <div class="empty-hand opponent">
                <p>${t("ui.sinFichas")}</p>
            </div>
        `;
    return;
  }

  const landscapePhone =
    window.innerWidth > window.innerHeight && window.innerHeight <= 600;
  const size = handTileSize(
    domRefs.opponentHand,
    hand.length,
    landscapePhone ? (window.innerHeight <= 340 ? 11 : 12) : 26
  );

  // Si quien está arriba acaba de robar (la máquina, de una en una),
  // su ficha nueva entra deslizándose una sola vez, igual que la
  // tuya. El vuelo desde el pozo lo añade index.html encima.
  const top = getTopPlayer(gameState);
  const lastAction = gameState.lastAction || "";
  const topDrew = lastAction.startsWith(`${top}_drew`);
  const opponentDrawKey = topDrew
    ? `${gameState.round ?? 1}|${top}|${gameState.stock?.length ?? 0}|${hand.length}`
    : "";
  const animateOpponentDraw =
    topDrew && opponentDrawKey !== lastAnimatedOpponentDrawKey;
  if (animateOpponentDraw) lastAnimatedOpponentDrawKey = opponentDrawKey;

  let handHTML = `<div class="opponent-hand-tiles" style="${handRowStyle()}">`;

  // Mostrar fichas boca abajo
  hand.forEach((tile, index) => {
    const isDrawn = animateOpponentDraw && index === hand.length - 1;
    handHTML += `
            <div class="tile-wrapper opponent-tile ${isDrawn ? "drawn" : ""}"
                 style="flex:0 0 auto;width:${size.width}px;height:${size.height}px;margin-right:${index === hand.length - 1 ? 0 : size.gap}px">
                ${renderTile(
                  {
                    a: 0,
                    b: 0,
                    id: "hidden",
                    isDouble: false,
                    orientation: "vertical",
                  },
                  {
                    width: size.width,
                    height: size.height,
                    color: uiConfig.colors.opponentTile,
                    dotColor: uiConfig.colors.opponentTile,
                    orientation: "vertical",
                    style: "width:100%;height:100%;max-width:none;display:block",
                  }
                )}
                <div class="tile-back"></div>
            </div>
        `;
  });

  handHTML += "</div>";
  domRefs.opponentHand.innerHTML = handHTML;
}

/**
 * Rivales de parejas, resumidos a los lados de la mesa:
 * nombre, fichas boca abajo en miniatura y cuenta. El de
 * turno va marcado con borde y símbolo, no solo con color.
 */
function updatePairsRivals() {
  const bar = document.getElementById("pairsRivals");
  if (!bar) return;
  const gameState = getGameState();
  const isPairs = getMode(gameState) === "pairs";
  bar.classList.toggle("hidden", !isPairs);
  if (!isPairs) {
    bar.innerHTML = "";
    return;
  }
  bar.innerHTML = ["rival1", "rival2"]
    .map((seat) => {
      const hand = getHandOf(gameState, seat);
      const label = getLabel(gameState, seat);
      const isTurn =
        gameState.phase === "playing" && gameState.currentPlayer === seat;
      const backs = hand
        .map(() => '<span class="rival-back" aria-hidden="true"></span>')
        .join("");
      return `
        <div class="pairs-rival seat-${seat} ${isTurn ? "is-turn" : ""}"
             role="img"
             ${isTurn ? 'aria-current="true"' : ""}
             aria-label="${escapeHTML(
               isTurn
                 ? `${t("juego.turno", { quien: label })}. ${t("ui.manoDe", { quien: label, n: hand.length })}`
                 : t("ui.manoDe", { quien: label, n: hand.length })
             )}">
          <span class="seat-dot" aria-hidden="true"></span>
          <span class="pairs-rival-name">${isTurn ? "▶ " : ""}${escapeHTML(label)}</span>
          <span class="pairs-rival-backs" aria-hidden="true">${backs}</span>
          <span class="pairs-rival-count">${escapeHTML(fichasText(hand.length))}</span>
        </div>`;
    })
    .join("");
}

/**
 * Renderiza el pozo de fichas
 */
function updateStock() {
  if (!domRefs.stock) return;

  const gameState = getGameState();
  const stock = gameState?.stock || [];

  let stockHTML = '<div class="stock-pile">';

  if (stock.length === 0) {
    stockHTML = `<div class="empty-stock">${t("ui.pozoVacio")}</div>`;
  } else {
    // Mostrar algunas fichas del pozo (máximo 5)
    const displayTiles = Math.min(stock.length, 5);

    for (let i = 0; i < displayTiles; i++) {
      const depth = i * 2;
      stockHTML += `
                <div class="stock-tile" style="transform: translateY(${depth}px)" 
                     onclick="window.handleDrawClick()">
                    ${renderTile(
                      {
                        a: 0,
                        b: 0,
                        id: "stock",
                        isDouble: false,
                        orientation: "vertical",
                      },
                      {
                        ...uiConfig.tileSizes.stock,
                        color: "var(--tile-bg-soft)",
                        dotColor: "var(--tile-bg-soft)",
                        borderRadius: 4,
                        orientation: "vertical",
                      }
                    )}
                </div>
            `;
    }

    stockHTML += `
            <div class="stock-count">
                <span class="count">${stock.length}</span>
                <span class="label">${t("ui.fichas")}</span>
            </div>
        `;
  }

  domRefs.stock.innerHTML = stockHTML;
}

/**
 * Actualiza el mensaje de estado
 */
function updateMessage() {
  if (!domRefs.message) return;

  const gameState = getGameState();
  if (!gameState) return;

  let message = "";
  let messageType = "info";

  const mode = getMode(gameState);
  const currentLabel = getLabel(gameState, gameState.currentPlayer);

  switch (gameState.phase) {
    case "setup":
      message = t("ui.preparando");
      break;
    case "playing":
      if (isHumanTurn(gameState)) {
        const prefix =
          isLocalMode(gameState)
            ? t("ui.turnoDe", { quien: currentLabel })
            : t("ui.tuTurno");
        if (getPlayableIds(gameState.currentPlayer).size > 0) {
          message = t("ui.seleccionaFicha", { prefijo: prefix });
        } else if (hasBoneyard(gameState) && (gameState.stock?.length ?? 0) > 0) {
          message = t("ui.noJugablesRoba", { prefijo: prefix });
          messageType = "warning";
        } else {
          message = t("ui.noJugablesPasa", { prefijo: prefix });
          messageType = "warning";
        }
      } else {
        message = t("ui.turnoIA");
      }
      break;
    case "finished":
      if (gameState.winner === "draw" || !gameState.winner) {
        message = t("ui.empate");
        messageType = "info";
      } else if (isLocalMode(gameState)) {
        message = t(
          gameState.matchWinner ? "ui.ganadoLocalPartida" : "ui.ganadoLocalMano",
          { quien: getLabel(gameState, gameState.winner) }
        );
        messageType = "success";
      } else if (gameState.winner === "player") {
        message = t(gameState.matchWinner ? "ui.hasGanadoPartida" : "ui.hasGanado");
        messageType = "success";
      } else {
        message = t(gameState.matchWinner ? "ui.iaGanadoPartida" : "ui.iaGanado");
        messageType = "error";
      }
      break;
  }

  domRefs.message.innerHTML = `
        <div class="message ${messageType}">
            ${message}
        </div>
    `;
}

/**
 * Actualiza las estadísticas del juego
 */
function updateStats() {
  const gameState = getGameState();
  const stats = getGameStats();
  if (!stats && !gameState) return;

  // En index.html, domRefs.stats apunta a un contenedor que ya tiene estructura.
  // Solo actualizamos los valores si los elementos existen.
  const roundEl = document.getElementById('roundNumber');
  const stockEl = document.getElementById('stockCount');
  const playerTilesEl = document.getElementById('playerCount');
  const opponentTilesEl = document.getElementById('opponentCount');
  const boardTilesEl = document.getElementById('boardCount');

  if (roundEl) roundEl.textContent = stats?.round || gameState?.round || 1;
  if (stockEl && hasBoneyard(gameState)) {
    stockEl.textContent = stats?.stockCount ?? gameState?.stock?.length ?? 0;
  }
  // Los contadores de cabecera siguen a la mano que se ve en cada zona
  if (playerTilesEl) {
    const count = gameState
      ? getHandOf(gameState, getBottomPlayer(gameState)).length
      : stats.playerTilesCount;
    playerTilesEl.textContent = fichasText(count);
  }
  if (opponentTilesEl) {
    const count = gameState
      ? getHandOf(gameState, getTopPlayer(gameState)).length
      : stats.opponentTilesCount;
    opponentTilesEl.textContent = fichasText(count);
  }
  if (boardTilesEl) {
    const count = stats?.boardCount ?? gameState?.board?.tiles?.length ?? 0;
    boardTilesEl.textContent = fichasText(count);
  }

  updateTargetScoreInfo(stats, gameState);
}

/**
 * Muestra la meta de puntos si existe #targetScoreInfo.
 */
function updateTargetScoreInfo(stats, gameState) {
  const targetEl = document.getElementById('targetScoreInfo');
  if (!targetEl) return;

  const target =
    stats?.targetScore ??
    gameState?.options?.rules?.targetScore ??
    gameState?.targetScore;
  targetEl.textContent = target != null ? t("juego.meta", { meta: target }) : "";
}

/**
 * Actualiza el indicador de turno actual
 */
function updateCurrentPlayerIndicator() {
  const gameState = getGameState();
  if (!gameState) return;

  // En mano terminada no hay turno: decir «Turno: ...» contradecía
  // las etiquetas (auditoría tanda 4). Mismo texto que updateLabels.
  const text = turnIndicatorText(gameState);

  if (domRefs.currentPlayer) domRefs.currentPlayer.textContent = text;
  const turnIndicator = document.getElementById("turnIndicator");
  if (turnIndicator && turnIndicator !== domRefs.currentPlayer) {
    turnIndicator.textContent = text;
  }
}

/**
 * Escribe un marcador y, si el número ha cambiado, le da un pequeño
 * salto para que se note dónde han caído los puntos. En la primera
 * escritura (al abrir) no salta: no ha cambiado nada todavía.
 */
function setScoreWithBump(el, value) {
  if (!el) return;
  const previous = el.textContent;
  el.textContent = String(value);
  if (previous !== "" && previous !== String(value)) {
    el.classList.remove("score-bump");
    // Forzar el recálculo para que la animación pueda repetirse
    // aunque el salto anterior aún no hubiera terminado.
    void el.offsetWidth;
    el.classList.add("score-bump");
  }
}

/**
 * Actualiza las puntuaciones
 */
function updateScores() {
  const gameState = getGameState();
  const stats = getGameStats();
  if (!stats && !gameState) return;

  const playerScore = stats?.playerScore ?? gameState?.playerScore ?? 0;
  const opponentScore = stats?.opponentScore ?? gameState?.opponentScore ?? 0;

  setScoreWithBump(domRefs.playerScore, playerScore);
  setScoreWithBump(domRefs.opponentScore, opponentScore);

  // Etiquetas del marcador y meta, por si updateScores se llama suelto
  updateLabels();
  updateTargetScoreInfo(stats, gameState);
}

/**
 * Resalta las fichas jugables en la mano del jugador
 */
export function highlightPlayableTiles() {
  const gameState = getGameState();
  const bottom = getBottomPlayer(gameState);
  const isTheirTurn =
    gameState?.phase === "playing" && gameState?.currentPlayer === bottom;
  const playableIds = isTheirTurn ? getPlayableIds(bottom) : new Set();
  const handTiles = domRefs.playerHand?.querySelectorAll(".tile-wrapper");

  if (!handTiles) return;

  handTiles.forEach((tileElement) => {
    const tileId = tileElement.getAttribute("data-id");
    const isPlayable = playableIds.has(tileId);

    if (isPlayable) {
      tileElement.classList.add("tile-playable");
      // Asegurarse de que el indicador exista
      if (!tileElement.querySelector(".playable-indicator")) {
        const indicator = document.createElement("div");
        indicator.className = "playable-indicator";
        indicator.textContent = "✓";
        tileElement.appendChild(indicator);
      }
    } else {
      tileElement.classList.remove("tile-playable");
      const indicator = tileElement.querySelector(".playable-indicator");
      if (indicator) indicator.remove();
    }

    // La recomendada de la pista conserva su ◆ al resaltar.
    const isRecommended =
      isTheirTurn &&
      hintRecommendation?.who === bottom &&
      hintRecommendation?.tileId === tileId;
    tileElement.classList.toggle("tile-recommended", !!isRecommended);
    if (isRecommended && !tileElement.querySelector(".hint-indicator")) {
      const badge = document.createElement("div");
      badge.className = "hint-indicator";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "◆";
      tileElement.appendChild(badge);
    }
    if (!isRecommended) {
      tileElement.querySelector(".hint-indicator")?.remove();
    }
  });
}

/**
 * Muestra una animación de error en una ficha
 * @param {string} tileId - ID de la ficha
 */
export function animateTileError(tileId) {
  const tileElement = domRefs.playerHand?.querySelector(
    `[data-id="${tileId}"]`
  );
  if (tileElement) {
    tileElement.classList.add("tile-error");
    setTimeout(() => tileElement.classList.remove("tile-error"), 500);
  }
}

/**
 * Muestra una notificación temporal
 * @param {string} text - Texto de la notificación
 * @param {string} type - Tipo (info, success, error, warning)
 */
export function showNotification(text, type = "info") {
  const notification = document.createElement("div");
  notification.className = `ui-notification ${type}`;
  notification.textContent = text;

  document.body.appendChild(notification);

  // Animación de entrada
  setTimeout(() => notification.classList.add("show"), 10);

  // Eliminar después de 3 segundos
  setTimeout(() => {
    notification.classList.remove("show");
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/**
 * Muestra un mensaje en el área de mensajes (alias para compatibilidad)
 */
export function showMessage(text, type = "info") {
    if (!domRefs.message) return;

    domRefs.message.innerHTML = `
        <div class="message ${type}">
            ${text}
        </div>
    `;
}

/**
 * Muestra un modal con configuración personalizada
 * @param {Object} config - Configuración del modal
 * @param {string} config.title - Título del modal
 * @param {string} config.body - Contenido HTML del cuerpo
 * @param {string} config.icon - Emoji o icono opcional
 * @param {string} config.type - Tipo de modal: 'success', 'error', 'warning', 'info'
 * @param {Array} config.buttons - Array de botones [{text, callback, primary}]
 */
let modalReturnFocus = null;

export function showModal(config) {
    // El foco vuelve a quien abrió la ventana al cerrarla
    // (p. ej. el botón ? de Ajustes, 0.26.5).
    if (!document.getElementById('modalOverlay')?.classList.contains('show')) {
        modalReturnFocus = document.activeElement;
    }
    const overlay = document.getElementById('modalOverlay');
    const container = document.getElementById('modalContainer');
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');
    const footerEl = document.getElementById('modalFooter');

    if (!overlay || !container) {
        console.warn('⚠️ Elementos de modal no encontrados');
        return;
    }

    // Establecer tipo de modal (success, error, warning, info)
    container.className = 'modal-container';
    if (config.type) {
        container.classList.add(`modal-${config.type}`);
    }

    // Establecer título (con icono opcional)
    const titleContent = config.icon
        ? `<span>${config.icon}</span><span>${config.title}</span>`
        : config.title;
    titleEl.innerHTML = titleContent;

    // Establecer cuerpo
    bodyEl.innerHTML = config.body;

    // Crear botones
    if (config.buttons && config.buttons.length > 0) {
        footerEl.innerHTML = config.buttons.map(btn => {
            const btnClass = btn.primary ? 'modal-btn btn-primary' : 'modal-btn btn-secondary';
            return `
                <button class="${btnClass}" data-action="${btn.action || 'close'}">
                    ${btn.text}
                </button>
            `;
        }).join('');

        // Agregar event listeners a los botones
        footerEl.querySelectorAll('button').forEach((btnEl, index) => {
            btnEl.addEventListener('click', () => {
                if (config.buttons[index].callback) {
                    config.buttons[index].callback();
                }
                hideModal();
            });
        });
    } else {
        // Botón por defecto
        footerEl.innerHTML = `
            <button class="modal-btn btn-primary">${t("modal.aceptar")}</button>
        `;
        footerEl.querySelector('button').addEventListener('click', hideModal);
    }

    // Los modales de fin de mano/partida no se cierran por accidente
    // (✕, Escape o clic fuera): son la única vía a la siguiente mano.
    const dismissible = config.dismissible !== false;
    const closeBtn = document.getElementById('modalClose');
    if (closeBtn) closeBtn.style.display = dismissible ? '' : 'none';

    // Mostrar modal
    overlay.classList.add('show');

    // El foco entra en el modal (primer botón del pie) para que
    // el lector de pantalla y el teclado no queden en la mesa de
    // detrás; quien llama puede moverlo después (Cancelar en las
    // confirmaciones, ✕ en la ayuda). Al cerrar vuelve a quien
    // lo abrió (hideModal).
    footerEl.querySelector('button')?.focus({ preventScroll: true });

    // Un solo listener de cada tipo, reutilizado en cada apertura
    // (antes se acumulaba uno nuevo por modal). Escape cierra si
    // se puede cerrar, y Tab se queda dentro del modal.
    document.onkeydown = (e) => {
        if (e.key === 'Escape' && dismissible) { hideModal(); return; }
        if (e.key !== 'Tab') return;
        const focusables = [...overlay.querySelectorAll('button')]
            .filter((b) => b.getClientRects().length > 0);
        if (!focusables.length) return;
        const primero = focusables[0];
        const ultimo = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === primero) {
            e.preventDefault(); ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
            e.preventDefault(); primero.focus();
        } else if (!overlay.contains(document.activeElement)) {
            e.preventDefault(); primero.focus();
        }
    };
    overlay.onclick = dismissible
        ? (e) => { if (e.target === overlay) hideModal(); }
        : null;
}

/**
 * Oculta el modal activo
 */
export function hideModal() {
    const overlay = document.getElementById('modalOverlay');
    if (overlay) {
        overlay.classList.remove('show');
        overlay.onclick = null;
    }
    document.onkeydown = null;
    const closeBtn = document.getElementById('modalClose');
    if (closeBtn) closeBtn.style.display = '';
    if (modalReturnFocus && document.contains(modalReturnFocus)) {
        modalReturnFocus.focus({ preventScroll: true });
    }
    modalReturnFocus = null;
}

/**
 * Etiquetas para los modales: las que traiga stats o, en su defecto,
 * las del modo actual (tú/IA contra la IA, jugador 1/2 en local).
 */
function getModalLabels(stats = {}) {
  const gameState = getGameState();
  return {
    playerLabel: stats.playerLabel || getSideLabel(gameState, "player"),
    opponentLabel: stats.opponentLabel || getSideLabel(gameState, "opponent"),
  };
}

/**
 * Panel de fin de mano: puntos sumados en grande, marcador con
 * progreso hacia la meta y fichas restantes de cada uno con su
 * suma. Todo texto, para que el lector de pantalla lo lea entero.
 */
function endPanelHTML(stats, labels, winnerLabel, pointsWon) {
  const gameState = getGameState();
  const target = gameState?.options?.rules?.targetScore ?? 100;
  // En parejas, las fichas restantes de cada lado son las de
  // sus dos manos juntas; el panel las enseña todas.
  const remainingOf = (side) => {
    if (getMode(gameState) !== "pairs") {
      return side === "player"
        ? gameState?.playerHand || []
        : gameState?.opponentHand || [];
    }
    const seatsOfSide =
      side === "player" ? ["player", "partner"] : ["rival1", "rival2"];
    return seatsOfSide.flatMap((seat) => getHandOf(gameState, seat));
  };
  const sides = [
    { who: "player", label: labels.playerLabel, score: stats.playerScore ?? gameState?.playerScore ?? 0, hand: remainingOf("player") },
    { who: "opponent", label: labels.opponentLabel, score: stats.opponentScore ?? gameState?.opponentScore ?? 0, hand: remainingOf("opponent") },
  ];
  const big =
    winnerLabel && pointsWon
      ? `<div class="end-points-big">${t("modal.puntosGrandes", { puntos: pointsWon, quien: escapeHTML(winnerLabel) })}</div>`
      : "";
  const rows = sides
    .map((side) => {
      const sum = side.hand.reduce((acc, tile) => acc + tile.a + tile.b, 0);
      const pct = Math.max(0, Math.min(100, Math.round((side.score / target) * 100)));
      const left = target - side.score;
      const tiles = side.hand.length
        ? side.hand
            .map(
              (tile) =>
                `<span class="end-mini-tile">${renderTile(tile, { tileStyle, numberScale: tileNumberScale, width: 22, height: 44, orientation: "vertical", style: "width:100%;height:100%;max-width:none;display:block" })}</span>`
            )
            .join("")
        : `<span class="end-no-tiles">${t("modal.sinFichasRestantes")}</span>`;
      return `
        <div class="end-side">
          <div class="end-side-head">
            <span class="end-side-name">${escapeHTML(side.label)}</span>
            <span class="end-side-score">${side.score}</span>
            <span class="end-side-left">${left > 0 ? t("modal.faltan", { n: left }) : t("modal.metaAlcanzada")}</span>
          </div>
          <div class="end-progress" role="img" aria-label="${escapeHTML(side.label)}: ${side.score} / ${target}">
            <div class="end-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="end-remaining">
            <span class="end-remaining-label">${t("modal.fichasRestantesDe", { quien: escapeHTML(side.label) })}:</span>
            <span class="end-mini-tiles">${tiles}</span>
            <strong>${t("modal.suman", { n: sum })}</strong>
          </div>
        </div>`;
    })
    .join("");
  return `<div class="end-panel">${big}${rows}</div>`;
}

function scoreboardHTML(stats, labels) {
  if (stats.playerScore === undefined && stats.opponentScore === undefined) {
    return "";
  }
  return `
            <div style="margin-top: 20px; display: flex; justify-content: space-around;">
                <div style="text-align: center;">
                    <div style="font-size: 2rem; font-weight: 700; color: var(--accent);">
                        ${stats.playerScore ?? 0}
                    </div>
                    <div style="font-size: 0.9rem; color: var(--text-secondary);">${escapeHTML(labels.playerLabel)}</div>
                </div>
                <div style="font-size: 2rem; color: var(--text-faint);">-</div>
                <div style="text-align: center;">
                    <div style="font-size: 2rem; font-weight: 700; color: var(--danger);">
                        ${stats.opponentScore ?? 0}
                    </div>
                    <div style="font-size: 0.9rem; color: var(--text-secondary);">${escapeHTML(labels.opponentLabel)}</div>
                </div>
            </div>
        `;
}

function dispatchUIEvent(name) {
  document.dispatchEvent(new CustomEvent(name));
}

/**
 * Muestra un modal de fin de mano o de fin de partida.
 * @param {string} winner - 'player', 'opponent' o 'draw'
 * @param {Object} stats - {playerScore, opponentScore, pointsWon,
 *   playerLabel, opponentLabel, matchWinner}
 */
export function showVictoryModal(winner, stats = {}) {
    const gameState = getGameState();
    const labels = getModalLabels(stats);
    const matchWinner =
        stats.matchWinner !== undefined
            ? stats.matchWinner
            : gameState?.matchWinner || null;
    const pointsWon = stats.pointsWon ?? gameState?.lastHandPoints;
    const winnerLabel =
        winner === "player"
            ? labels.playerLabel
            : winner === "opponent"
              ? labels.opponentLabel
              : null;
    const isDraw = winner === "draw" || !winnerLabel;
    // Las etiquetas vienen del idioma (nombres.tu / nombres.ia),
    // así que se comparan con el texto del idioma, no con un
    // texto español escrito aquí.
    const esTu = winnerLabel === t("nombres.tu");
    const esIA = winnerLabel === t("nombres.ia");

    let title;
    let icon;
    let type;
    let headline;
    let buttons;

    if (isDraw) {
        title = t("modal.empate");
        icon = "🤝";
        type = "info";
        headline = t("modal.empateNadieSuma");
        buttons = [
            {
                text: t("modal.siguienteMano"),
                primary: true,
                callback: () => dispatchUIEvent("newGameRequested"),
            },
            {
                text: t("modal.volverAlMenu"),
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ];
    } else if (matchWinner) {
        // Fin de partida: se alcanzó la meta
        title = esTu
            ? t("modal.hasGanadoPartidaTitulo")
            : esIA
              ? t("modal.iaGanadoPartidaTitulo")
              : t("modal.haGanadoPartidaTitulo", { quien: winnerLabel });
        icon = "";
        type = winner === "opponent" && esIA ? "error" : "success";
        headline = esTu
            ? t("modal.felicitaciones")
            : esIA
              ? t("modal.iaGanadoEstaVez")
              : t("modal.haGanadoPartida", { quien: winnerLabel });
        buttons = [
            {
                text: t("modal.jugarOtraPartida"),
                primary: true,
                callback: () => dispatchUIEvent("resetGameRequested"),
            },
            {
                text: t("modal.volverAlMenu"),
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ];
    } else {
        // Fin de mano: la partida sigue
        title = esTu
            ? t("modal.hasGanadoManoTitulo")
            : esIA
              ? t("modal.iaGanadoManoTitulo")
              : t("modal.haGanadoManoTitulo", { quien: winnerLabel });
        icon = esIA ? "😔" : "🏆";
        type = esIA ? "error" : "success";
        headline = esTu
            ? t("modal.hasGanadoEstaMano")
            : esIA
              ? t("modal.iaGanadoEstaMano")
              : t("modal.haGanadoEstaMano", { quien: winnerLabel });
        buttons = [
            {
                text: t("modal.siguienteMano"),
                primary: true,
                callback: () => dispatchUIEvent("newGameRequested"),
            },
            {
                text: t("modal.volverAlMenu"),
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ];
    }

    const dominoLine = isDraw
        ? headline
        : esTu
          ? t("modal.hasDominado")
          : t("modal.dominoDe", { quien: winnerLabel });

    showModal({
        title,
        icon,
        type,
        dismissible: false,
        body: `
            <div class="modal-icon">${isDraw ? "🤝" : esIA ? "💔" : "🎉"}</div>
            <p style="text-align: center; font-size: 1.2rem; font-weight: 600;">
                ${escapeHTML(dominoLine)}
            </p>
            ${endPanelHTML(stats, labels, isDraw ? null : winnerLabel, pointsWon)}
        `,
        buttons,
    });
}

/**
 * Muestra un modal de juego bloqueado.
 * @param {Object} stats - {playerPoints, opponentPoints,
 *   playerLabel, opponentLabel, winner}
 */
export function showBlockedModal(stats = {}) {
    const labels = getModalLabels(stats);
    const gameState = getGameState();
    const matchWinner =
        stats.matchWinner !== undefined
            ? stats.matchWinner
            : gameState?.matchWinner || null;
    const pointsWon = stats.pointsWon ?? gameState?.lastHandPoints;
    const winnerLabel =
        stats.winner === "player"
            ? labels.playerLabel
            : stats.winner === "opponent"
              ? labels.opponentLabel
              : null;
    const playerPoints = stats.playerPoints ?? stats.playerHandPoints;
    const opponentPoints = stats.opponentPoints ?? stats.opponentHandPoints;
    const hasPoints = playerPoints !== undefined && opponentPoints !== undefined;

    let resultLine = "";
    if (stats.winner === "draw" || (hasPoints && playerPoints === opponentPoints)) {
        resultLine = `
                <p style="text-align: center; margin-top: 16px; font-weight: 600; color: var(--warning);">
                    ${t("modal.empateLinea")}
                </p>`;
    } else if (hasPoints) {
        const playerWins = playerPoints < opponentPoints;
        const winnerLabel = playerWins ? labels.playerLabel : labels.opponentLabel;
        // Ojo: este winnerLabel es el de dentro del bloque (sombra
        // al de fuera), así que la comparación va con él.
        const resultText =
            winnerLabel === t("nombres.tu")
                ? t("modal.tuGanas")
                : winnerLabel === t("nombres.ia")
                  ? t("modal.iaGana")
                  : t("modal.gana", { quien: escapeHTML(winnerLabel) });
        resultLine = `
                <p style="text-align: center; margin-top: 16px; font-weight: 600; color: ${playerWins ? "var(--success)" : "var(--danger)"};">
                    ${resultText}
                </p>`;
    }

    const pointsLine =
        winnerLabel && pointsWon
            ? `<p style="text-align: center; margin-top: 10px; font-weight: 600;">
                   ${t("modal.puntosPara", {
                       puntos: pointsWon,
                       quien: escapeHTML(winnerLabel),
                   })}
               </p>`
            : "";
    const matchLine = matchWinner
        ? `<p style="text-align: center; margin-top: 10px; font-size: 1.2rem; font-weight: 700;">
               ${t("modal.haGanadoPartidaLinea", {
                   quien: escapeHTML(winnerLabel || ""),
               })}
           </p>`
        : "";

    showModal({
        title: matchWinner ? t("modal.finPartida") : t("modal.cierre"),
        icon: "🔒",
        type: "warning",
        dismissible: false,
        body: `
            <div class="modal-icon">🚫</div>
            <p style="text-align: center; font-size: 1.2rem; font-weight: 600;">
                ${t("modal.ningunJugadorPuedeMover")}
            </p>
            <p style="text-align: center; margin-top: 6px;">
                ${t("modal.menosPuntosGana")}
            </p>
            ${resultLine}
            ${endPanelHTML(stats, labels, winnerLabel, pointsWon)}
            ${matchLine}
        `,
        buttons: [
            {
                text: matchWinner
                    ? t("modal.jugarOtraPartida")
                    : t("modal.siguienteMano"),
                primary: true,
                callback: () =>
                    dispatchUIEvent(
                        matchWinner ? "resetGameRequested" : "newGameRequested"
                    ),
            },
            {
                text: t("modal.volverAlMenu"),
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ],
    });
}
