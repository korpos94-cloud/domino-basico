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
 * Aspecto de las fichas, ajuste aparte de la ayuda para
 * daltonismo: 'clasicas' (solo puntos), 'puntos-numero' (puntos
 * con el número en la esquina) o 'solo-numeros' (número grande
 * en cada mitad, sin puntos, para quien le cuesta contarlos),
 * con la escala del número grande. La lista admite aspectos
 * futuros (estrellas, corazones, puntos más grandes) sin
 * rehacerla. Solo cambia cómo se ve; lo guarda index.html y
 * nos lo pasa con setTileStyle(). Nunca se aplica boca abajo.
 */
const TILE_STYLES = ["clasicas", "puntos-numero", "solo-numeros"];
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
function getBottomPlayer(gameState) {
  if (getMode(gameState) === "local") {
    return gameState?.currentPlayer === "opponent" ? "opponent" : "player";
  }
  return "player";
}

function getTopPlayer(gameState) {
  return getBottomPlayer(gameState) === "player" ? "opponent" : "player";
}

function getHandOf(gameState, who) {
  if (!gameState) return [];
  return (who === "opponent" ? gameState.opponentHand : gameState.playerHand) || [];
}

/**
 * Etiqueta corta de cada participante según el modo.
 */
function getLabel(gameState, who) {
  if (getMode(gameState) === "local") {
    return who === "opponent" ? "Jugador 2" : "Jugador 1";
  }
  return who === "opponent" ? "IA" : "Tú";
}

/**
 * ¿Es turno de un humano que puede actuar con los botones?
 * En local siempre; contra la IA, solo cuando juega el humano.
 */
function isHumanTurn(gameState) {
  if (!gameState || gameState.phase !== "playing") return false;
  return getMode(gameState) === "local" || gameState.currentPlayer === "player";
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
function flyTileTo(toElement, fromRect, duration = 430) {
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
  const scaleX = Math.min(1.6, Math.max(0.45, fromRect.width / toRect.width));
  const scaleY = Math.min(1.6, Math.max(0.45, fromRect.height / toRect.height));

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
  return flyTileTo(toElement, fromRect, duration);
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
 * Etiquetas dinámicas según el modo (si los elementos existen en el DOM).
 * Arriba se muestra la mano contraria a la inferior.
 */
function updateLabels() {
  const gameState = getGameState();
  if (!gameState) return;

  const mode = getMode(gameState);
  const bottom = getBottomPlayer(gameState);
  const top = getTopPlayer(gameState);

  const opponentTitle = document.getElementById("opponentTitle");
  const playerTitle = document.getElementById("playerTitle");
  const playerScoreLabel = document.getElementById("playerScoreLabel");
  const opponentScoreLabel = document.getElementById("opponentScoreLabel");
  const turnIndicator = document.getElementById("turnIndicator");

  if (mode === "local") {
    if (opponentTitle) opponentTitle.textContent = getLabel(gameState, top);
    if (playerTitle) playerTitle.textContent = getLabel(gameState, bottom);
    if (playerScoreLabel) playerScoreLabel.textContent = "Jugador 1";
    if (opponentScoreLabel) opponentScoreLabel.textContent = "Jugador 2";
  } else {
    if (opponentTitle) opponentTitle.textContent = "🤖 Oponente (IA)";
    if (playerTitle) playerTitle.textContent = "👤 Tu mano";
    if (playerScoreLabel) playerScoreLabel.textContent = "Tus puntos";
    if (opponentScoreLabel) opponentScoreLabel.textContent = "IA puntos";
  }
  if (turnIndicator) {
    turnIndicator.textContent =
      gameState.phase === "finished"
        ? gameState.matchWinner
          ? "Partida terminada"
          : "Mano terminada"
        : `Turno: ${getLabel(gameState, gameState.currentPlayer)}`;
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
  if (!btnDraw && !btnPass && !btnHint) return;

  const humanTurn = isHumanTurn(gameState);
  const noPlayable =
    humanTurn && getPlayableIds(gameState.currentPlayer).size === 0;
  const stockCount = gameState.stock?.length ?? 0;

  if (btnDraw) btnDraw.disabled = !(humanTurn && noPlayable && stockCount > 0);
  if (btnPass) btnPass.disabled = !(humanTurn && noPlayable && stockCount === 0);
  if (btnHint) btnHint.disabled = !humanTurn;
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
                <div class="empty-icon">🀰</div>
                <p>Mesa vacía</p>
                <p class="hint">Coloca la primera ficha para comenzar</p>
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
  // Unas 6 fichas por fila en vertical, unas 10 en horizontal.
  const cols = landscape ? 20 : 12;
  const openingIndex = openingIndexOf(board);
  const { placements, bounds } = layoutSnake(board.tiles, openingIndex, cols);

  // Huecos fantasma en los extremos, solo mientras se elige lado.
  const pending = pendingEndSelection;
  const pendingTile = pending
    ? getHandOf(gameState, pending.who).find((t) => t.id === pending.tileId)
    : null;
  const ghostSlots = pendingTile
    ? ["left", "right"].map((side) => ({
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
  const pad = 8;
  // Tope de tamaño de media ficha: con pocas fichas la mesa se ve
  // grande; con muchas, «Mesa completa» encoge por debajo del tope
  // para que quepa la cadena entera sin cortes.
  const largeUnit = 34;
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
  const isNewTile = (p) =>
    (lastAction.endsWith("_right") && p.end === "right") ||
    ((lastAction.endsWith("_left") || lastAction.endsWith("_first")) &&
      p.index === 0) ||
    (lastAction.endsWith("_first") && p.index === openingIndex);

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
      ? ` data-end="${p.end}" title="Extremo ${p.end === "left" ? "izquierdo" : "derecho"}: ${
          p.end === "left" ? board.leftValue : board.rightValue
        }"`
      : "";
    const endClick =
      isEnd && pendingTile
        ? ` onclick="window.handleEndClick && window.handleEndClick('${p.end}')"`
        : "";
    tilesHTML += `
            <div class="tile-wrapper board-tile snake-tile ${
              p.isDouble ? "double-tile" : ""
            } ${p.isCorner ? "corner-tile" : ""} ${isNewTile(p) ? "new-tile" : ""} ${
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
                  isEnd
                    ? `<span class="end-marker end-marker-${p.end}" aria-hidden="true">${p.end === "left" ? "●" : "▲"}</span>`
                    : ""
                }
            </div>`;
  });

  // Huecos fantasma tocables, con zona de toque generosa (CSS).
  ghostSlots.forEach(({ side, slot }) => {
    if (!slot) return;
    tilesHTML += `
            <button type="button" class="board-end-target" data-end="${side}"
                    aria-label="Colocar en el extremo ${side === "left" ? "izquierdo" : "derecho"}"
                    onclick="window.handleEndClick && window.handleEndClick('${side}')"
                    style="${pos(slot)}"><span class="end-marker end-marker-${side}" aria-hidden="true">${side === "left" ? "●" : "▲"}</span></button>`;
  });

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

function handRowStyle() {
  return (
    "display:flex;align-items:center;justify-content:center;" +
    "flex-wrap:nowrap;width:100%;max-width:100%;overflow:hidden;" +
    "margin:0;padding:6px 8px;box-sizing:border-box"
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
                <p>¡No quedan fichas!</p>
                <p class="hint">Espera tu turno o roba del pozo</p>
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
  const drawer = lastAction.startsWith("player_drew")
    ? "player"
    : lastAction.startsWith("opponent_drew")
      ? "opponent"
      : null;
  const drawnTileId =
    drawer === bottom && hand.length > 0 ? hand[hand.length - 1].id : null;
  const drawKey = drawnTileId
    ? `${gameState.round ?? 1}|${drawer}|${gameState.stock?.length ?? 0}|${drawnTileId}`
    : "";
  const animateDraw = !!drawnTileId && drawKey !== lastAnimatedDrawKey;
  if (animateDraw) lastAnimatedDrawKey = drawKey;

  // En horizontal la mano es una tira más baja: fichas algo menores.
  const landscape = window.innerWidth > window.innerHeight;
  const size = handTileSize(
    domRefs.playerHand,
    hand.length,
    landscape ? 34 : 55
  );
  let handHTML = `<div class="player-hand-tiles" style="${handRowStyle()}">`;

  hand.forEach((tile, index) => {
    const isPlayable = playableIds.has(tile.id);
    const isSelected =
      pendingEndSelection?.tileId === tile.id &&
      pendingEndSelection?.who === bottom;
    const isDrawn = animateDraw && tile.id === drawnTileId;

    handHTML += `
            <div class="tile-wrapper player-tile ${isPlayable ? "tile-playable" : ""} ${isSelected ? "tile-selected" : ""} ${isDrawn ? "drawn" : ""}"
                 data-id="${tile.id}"
                 data-owner="${bottom}"
                 data-playable="${isPlayable}"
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
                <p>Sin fichas</p>
            </div>
        `;
    return;
  }

  const landscape = window.innerWidth > window.innerHeight;
  const size = handTileSize(
    domRefs.opponentHand,
    hand.length,
    landscape ? 20 : 32
  );

  // Si quien está arriba acaba de robar (la máquina, de una en una),
  // su ficha nueva entra deslizándose una sola vez, igual que la
  // tuya. El vuelo desde el pozo lo añade index.html encima.
  const top = getTopPlayer(gameState);
  const lastAction = gameState.lastAction || "";
  const topDrew =
    (top === "opponent" && lastAction.startsWith("opponent_drew")) ||
    (top === "player" && lastAction.startsWith("player_drew"));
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
 * Renderiza el pozo de fichas
 */
function updateStock() {
  if (!domRefs.stock) return;

  const gameState = getGameState();
  const stock = gameState?.stock || [];

  let stockHTML = '<div class="stock-pile">';

  if (stock.length === 0) {
    stockHTML = '<div class="empty-stock">Pozo vacío</div>';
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
                <span class="label">fichas</span>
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
      message = "Preparando juego...";
      break;
    case "playing":
      if (isHumanTurn(gameState)) {
        const prefix =
          mode === "local" ? `Turno de ${currentLabel}` : "Tu turno";
        if (getPlayableIds(gameState.currentPlayer).size > 0) {
          message = `${prefix} - Selecciona una ficha para jugar`;
        } else if ((gameState.stock?.length ?? 0) > 0) {
          message = `${prefix} - No hay fichas jugables. Roba del pozo`;
          messageType = "warning";
        } else {
          message = `${prefix} - No hay fichas jugables. Pasa turno`;
          messageType = "warning";
        }
      } else {
        message = "Turno de la IA...";
      }
      break;
    case "finished":
      if (gameState.winner === "draw" || !gameState.winner) {
        message = "🤝 Empate";
        messageType = "info";
      } else if (mode === "local") {
        message = `🎉 ¡${getLabel(gameState, gameState.winner)} ha ganado${
          gameState.matchWinner ? " la partida" : " la mano"
        }! 🎉`;
        messageType = "success";
      } else if (gameState.winner === "player") {
        message = `🎉 ¡Has ganado${
          gameState.matchWinner ? " la partida" : ""
        }! 🎉`;
        messageType = "success";
      } else {
        message = `😔 La IA ha ganado${
          gameState.matchWinner ? " la partida" : ""
        }. ¡Inténtalo de nuevo!`;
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
  if (stockEl) {
    stockEl.textContent = stats?.stockCount ?? gameState?.stock?.length ?? 0;
  }
  // Los contadores de cabecera siguen a la mano que se ve en cada zona
  if (playerTilesEl) {
    const count = gameState
      ? getHandOf(gameState, getBottomPlayer(gameState)).length
      : stats.playerTilesCount;
    playerTilesEl.textContent = `${count} fichas`;
  }
  if (opponentTilesEl) {
    const count = gameState
      ? getHandOf(gameState, getTopPlayer(gameState)).length
      : stats.opponentTilesCount;
    opponentTilesEl.textContent = `${count} fichas`;
  }
  if (boardTilesEl) {
    const count = stats?.boardCount ?? gameState?.board?.tiles?.length ?? 0;
    boardTilesEl.textContent = `${count} fichas`;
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
  targetEl.textContent = target != null ? `Meta: ${target}` : "";
}

/**
 * Actualiza el indicador de turno actual
 */
function updateCurrentPlayerIndicator() {
  const gameState = getGameState();
  if (!gameState) return;

  // En mano terminada no hay turno: decir «Turno: ...» contradecía
  // las etiquetas (auditoría tanda 4). Mismo texto que updateLabels.
  const text =
    gameState.phase === "finished"
      ? gameState.matchWinner
        ? "Partida terminada"
        : "Mano terminada"
      : `Turno: ${getLabel(gameState, gameState.currentPlayer)}`;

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
export function showModal(config) {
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
            <button class="modal-btn btn-primary">Aceptar</button>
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

    // Un solo listener de cada tipo, reutilizado en cada apertura
    // (antes se acumulaba uno nuevo por modal).
    document.onkeydown = dismissible
        ? (e) => { if (e.key === 'Escape') hideModal(); }
        : null;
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
}

/**
 * Etiquetas para los modales: las que traiga stats o, en su defecto,
 * las del modo actual ('Tú'/'IA' contra la IA, 'Jugador 1'/'Jugador 2'
 * en local).
 */
function getModalLabels(stats = {}) {
  const gameState = getGameState();
  return {
    playerLabel: stats.playerLabel || getLabel(gameState, "player"),
    opponentLabel: stats.opponentLabel || getLabel(gameState, "opponent"),
  };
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

    let title;
    let icon;
    let type;
    let headline;
    let buttons;

    if (isDraw) {
        title = "Empate";
        icon = "🤝";
        type = "info";
        headline = "Empate: nadie suma puntos en esta mano";
        buttons = [
            {
                text: "Siguiente mano",
                primary: true,
                callback: () => dispatchUIEvent("newGameRequested"),
            },
            {
                text: "Volver al menú",
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ];
    } else if (matchWinner) {
        // Fin de partida: se alcanzó la meta
        title =
            winnerLabel === "Tú"
                ? "🏆 ¡Has ganado la partida!"
                : winnerLabel === "IA"
                  ? "🏆 La IA ha ganado la partida"
                  : `🏆 ${winnerLabel} ha ganado la partida`;
        icon = "";
        type = winner === "opponent" && winnerLabel === "IA" ? "error" : "success";
        headline =
            winnerLabel === "Tú"
                ? "¡Felicitaciones! Has ganado la partida"
                : winnerLabel === "IA"
                  ? "La IA ha ganado la partida esta vez"
                  : `${winnerLabel} ha ganado la partida`;
        buttons = [
            {
                text: "Jugar otra partida",
                primary: true,
                callback: () => dispatchUIEvent("resetGameRequested"),
            },
            {
                text: "Volver al menú",
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ];
    } else {
        // Fin de mano: la partida sigue
        title =
            winnerLabel === "Tú"
                ? "¡Has ganado la mano!"
                : winnerLabel === "IA"
                  ? "La IA ha ganado la mano"
                  : `${winnerLabel} ha ganado la mano`;
        icon = winnerLabel === "IA" ? "😔" : "🏆";
        type = winnerLabel === "IA" ? "error" : "success";
        headline =
            winnerLabel === "Tú"
                ? "Has ganado esta mano"
                : winnerLabel === "IA"
                  ? "La IA ha ganado esta mano"
                  : `${winnerLabel} ha ganado esta mano`;
        buttons = [
            {
                text: "Siguiente mano",
                primary: true,
                callback: () => dispatchUIEvent("newGameRequested"),
            },
            {
                text: "Volver al menú",
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ];
    }

    const pointsLine =
        !isDraw && pointsWon !== undefined && pointsWon !== null
            ? `<p style="text-align: center; margin-top: 10px; font-weight: 600;">
                   +${pointsWon} puntos para ${escapeHTML(winnerLabel)}
               </p>`
            : "";

    showModal({
        title,
        icon,
        type,
        dismissible: false,
        body: `
            <div class="modal-icon">${isDraw ? "🤝" : winnerLabel === "IA" ? "💔" : "🎉"}</div>
            <p style="text-align: center; font-size: 1.2rem; font-weight: 600;">
                ${escapeHTML(headline)}
            </p>
            ${pointsLine}
            ${scoreboardHTML(stats, labels)}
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
                    🤝 Empate
                </p>`;
    } else if (hasPoints) {
        const playerWins = playerPoints < opponentPoints;
        const winnerLabel = playerWins ? labels.playerLabel : labels.opponentLabel;
        const resultText =
            winnerLabel === "Tú"
                ? "¡Tú ganas! 🎉"
                : winnerLabel === "IA"
                  ? "IA gana 😔"
                  : `¡${escapeHTML(winnerLabel)} gana! 🎉`;
        resultLine = `
                <p style="text-align: center; margin-top: 16px; font-weight: 600; color: ${playerWins ? "var(--success)" : "var(--danger)"};">
                    ${resultText}
                </p>`;
    }

    const pointsLine =
        winnerLabel && pointsWon
            ? `<p style="text-align: center; margin-top: 10px; font-weight: 600;">
                   +${pointsWon} puntos para ${escapeHTML(winnerLabel)}
               </p>`
            : "";
    const matchLine = matchWinner
        ? `<p style="text-align: center; margin-top: 10px; font-size: 1.2rem; font-weight: 700;">
               🏆 ${escapeHTML(winnerLabel || "")} ha ganado la partida
           </p>`
        : "";

    showModal({
        title: matchWinner ? "Fin de la partida" : "Juego Bloqueado",
        icon: "🔒",
        type: "warning",
        dismissible: false,
        body: `
            <div class="modal-icon">🚫</div>
            <p style="text-align: center; font-size: 1.2rem; font-weight: 600;">
                Ningún jugador puede mover
            </p>
            <p style="text-align: center; margin-top: 10px;">
                El jugador con menos puntos gana
            </p>
            ${hasPoints ? `
                <div style="margin-top: 20px; display: flex; justify-content: space-around;">
                    <div style="text-align: center;">
                        <div style="font-size: 2rem; font-weight: 700; color: var(--accent);">
                            ${playerPoints}
                        </div>
                        <div style="font-size: 0.9rem; color: var(--text-secondary);">${escapeHTML(labels.playerLabel)}</div>
                    </div>
                    <div style="font-size: 2rem; color: var(--text-faint);">vs</div>
                    <div style="text-align: center;">
                        <div style="font-size: 2rem; font-weight: 700; color: var(--danger);">
                            ${opponentPoints}
                        </div>
                        <div style="font-size: 0.9rem; color: var(--text-secondary);">${escapeHTML(labels.opponentLabel)}</div>
                    </div>
                </div>
                ${resultLine}
            ` : resultLine}
            ${pointsLine}
            ${matchLine}
            ${scoreboardHTML(stats, labels)}
        `,
        buttons: [
            {
                text: matchWinner ? "Jugar otra partida" : "Siguiente mano",
                primary: true,
                callback: () =>
                    dispatchUIEvent(
                        matchWinner ? "resetGameRequested" : "newGameRequested"
                    ),
            },
            {
                text: "Volver al menú",
                primary: false,
                callback: () => dispatchUIEvent("menuRequested"),
            },
        ],
    });
}
