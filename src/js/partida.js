/* ============================================================
   partida.js — La partida en pantalla (0.40.0, tanda A)
   ------------------------------------------------------------
   Turnos, temporizadores de la máquina, robo, barajado,
   arrastre de fichas, pista, deshacer y fin de mano.
   Sacado de index.html sin cambiar el comportamiento.
   ============================================================ */
import {
  initGame, playTile, drawTile, passTurn, aiPlayStepFor, isMachineSeat,
  getGameState, getPlayableFor, restartGame, resetGame, clearGame,
  restoreGame, changeAIDifficulty
} from './game.js'
import {
  updateUI, highlightPlayableTiles, hideModal, showVictoryModal,
  showBlockedModal, setPendingEndSelection, setDragSelection,
  updateBoardOnly, animatePlacementFlight, animateDrawFlight,
  setDrawStreak, setHintRecommendation, setUndoChecker
} from './ui.js'
import { recomendarPista } from './pista.js'
import { crearHistorialDeshacer, esModoDeshacible } from './deshacer.js'
import { pickBoardHalfTarget } from './drag.js'
import { launchConfetti } from './confetti.js'
import { saveGame, clearSavedGame } from './save.js'
import { registrarPartidaTerminada, registrarAbandono } from './estadisticas.js'
import { t } from './i18n.js'
import {
  settings, saveSettings, safeStorage, rulesFromSettings
} from './ajustes.js'
import {
  screen, setScreen, audioManager, sfx, marcarBloqueo, askConfirm,
  applySettingsToUI, refreshMenu, showMenu, applyFullscreenPreference,
  exitFullscreen, applyBoardView, applySound, applyMusic
} from './menu.js'

const $ = (id) => document.getElementById(id)

let gameInterval = null
let aiTimer = null
let aiAnnounceTimer = null
// Secuencia del turno de la máquina paso a paso: el número
// invalida pasos viejos si se va al menú o se reinicia en
// mitad de un robo, y el contador lleva las fichas robadas
// seguidas para el mensaje y para acortar la pausa.
let aiSequence = 0
let aiDrawnThisTurn = 0
// Evita repetir sonido, confeti y modal en cada revisión del temporizador
let finishedResultShown = false
// Ficha elegida que encaja en los dos extremos, a la espera de
// que se toque el extremo deseado: {tileId, who} o null
let pendingEnd = null
// Arrastre de ficha desde la mano (0.26.6): puntero que lo
// lleva, ficha y lados donde encaja, copia que sigue al
// dedo y extremo marcado. Un toque normal no arrastra:
// hace falta mover el dedo unos píxeles.
let dragState = null
let suppressClickUntil = 0
// Robos seguidos del humano en este turno, para la frase del
// botón grande de robar. Hasta cuándo dura el barajado, para
// que la máquina no juegue en mitad de la animación.
let humanDrawStreak = 0
let shufflingUntil = 0
let shufflePending = false
// Barajado en curso: el número invalida secuencias viejas
// si se salta, se va al menú o empieza otra mano; los
// temporizadores se guardan para poder pararlos, y la
// continuación (mensaje de salida y primer turno) espera
// a que termine el reparto.
export let shuffleToken = 0
let shuffleTimers = []
let shuffleDone = null
let shuffleStartedAt = 0
let shuffleSoundStop = null
let confettiLaunchedForHand = -1
// Deshacer seguro (src/js/deshacer.js): fotos del estado al
// empezar cada turno humano, solo contra la máquina. La
// clave de mano evita borrar el historial al ir al menú y
// volver a la misma mano; el temporizador reactiva el
// botón cuando termina el vuelo de una ficha.
const historialDeshacer = crearHistorialDeshacer()
let undoHandKey = null
let undoRefreshTimer = null

// Las reglas quedan bloqueadas mientras hay una partida en curso
export function rulesLocked() {
  const state = getGameState()
  return !!state && !state.matchWinner
}

export function names(state) {
  if (state?.mode === 'pairs') {
    return {
      player: t('nombres.tu'),
      partner: t('nombres.companero'),
      rival1: t('nombres.rival1'),
      rival2: t('nombres.rival2'),
      // Lados del marcador, por parejas
      sidePlayer: t('nombres.tuPareja'),
      sideOpponent: t('nombres.rivales')
    }
  }
  if (state?.mode === 'local' || state?.mode === 'block-local') {
    return { player: t('nombres.jugador1'), opponent: t('nombres.jugador2') }
  }
  return { player: t('nombres.tu'), opponent: t('nombres.ia') }
}

export function isLocalMode(state) {
  return state?.mode === 'local' || state?.mode === 'block-local'
}

export function hasBoneyard(state) {
  return state?.options?.reglas?.pozo?.presente !== false
}

export function setMessage(text) {
  const el = $('gameMessage')
  if (!el) return
  const next = text || ''
  // Si el mensaje no cambia, no se toca: así su animación de
  // entrada no se repite en cada redibujado de la pantalla.
  if (el.textContent === next) return
  el.textContent = next
  el.classList.remove('message-in')
  if (next) {
    // Recálculo forzado para poder repetir la animación
    // aunque el mensaje anterior aún estuviera entrando.
    void el.offsetWidth
    el.classList.add('message-in')
  }
}

// Mensaje de a quién le toca ahora (v26). Antes, al terminar
// la secuencia de máquinas, el mensaje se quedaba con el
// último jugador máquina («Rival 2 juega») y nunca decía
// que volvía tu turno (Petru). Ahora la última acción se
// conserva y se le añade «Tu turno.»: se sabe quién jugó y
// que te toca a ti. En local nombra a quien le toca tras
// pasar el teléfono. El mensaje va en la zona aria-live,
// así el lector de pantalla lo anuncia igual.
export function announceTurnMessage(actionText = '') {
  const state = getGameState()
  if (!state || state.phase !== 'playing') return false
  if (isLocalMode(state)) {
    setMessage(
      t('ui.turnoDe', { quien: names(state)[state.currentPlayer] })
    )
    return true
  }
  if (state.currentPlayer === 'player') {
    setMessage(
      actionText
        ? t('mensaje.tuTurnoTrasAccion', { accion: actionText })
        : t('mensaje.tuTurno')
    )
    return true
  }
  return false
}

// Mensaje de una acción máquina: si con ella el turno vuelve
// a ti, se le añade «Tu turno.» en el mismo aviso.
export function setActionMessage(actionText) {
  if (!announceTurnMessage(actionText)) setMessage(actionText)
}


// Guarda la partida en curso en el teléfono tras cada acción,
// para poder continuarla si se cierra el juego. Si la partida ya
// se ganó, saveGame borra el guardado en vez de guardar.
// Estadísticas: si la partida llegó a la meta se registra
// aquí, que es por donde pasan todas las jugadas (también
// la última) y el cierre de la página. Es idempotente por
// matchId: llamarlo en cada guardado no cuenta dos veces.
export function registrarFinSiProcede() {
  registrarPartidaTerminada(
    safeStorage(),
    getGameState(),
    settings.difficulty
  )
}

// Rendirse/abandonar/reiniciar a mitad: cuenta como
// abandonada (nunca como victoria de nadie) si ya se había
// jugado algo; ver estadisticas.js.
export function registrarAbandonoActual() {
  // Si en realidad ya había terminado, se registra el fin
  // y el abandono no hace nada (nunca cuentan las dos).
  registrarFinSiProcede()
  registrarAbandono(safeStorage(), getGameState(), settings.difficulty)
}

export function persistSavedGame() {
  registrarFinSiProcede()
  saveGame(safeStorage(), getGameState(), {
    difficulty: settings.difficulty,
    finishedResultShown
  })
}

// ---------- Pista explicada y deshacer seguro ----------
// La recomendación de la pista se quita en cuanto deja de
// valer: al jugar, robar, pasar, deshacer o cambiar de mano.
export function clearHintRecommendation() {
  setHintRecommendation(null)
}

// ¿Hay algo en marcha que impida deshacer ahora? Turno de
// la máquina programado, barajado, arrastre o vuelo de una
// ficha. El estado ya es el final durante el vuelo, pero
// deshacer en mitad de la animación se vería raro.
export function undoBusy() {
  return (
    screen !== 'game' ||
    !!aiTimer ||
    !!aiAnnounceTimer ||
    shufflePending ||
    Date.now() < shufflingUntil ||
    !!dragState ||
    !!document.querySelector('.tile-flight')
  )
}

// Lo que ui.js pinta en el botón Deshacer en cada updateUI.
export function undoInfo(state) {
  if (document.querySelector('.tile-flight') && !undoRefreshTimer) {
    undoRefreshTimer = setTimeout(() => {
      undoRefreshTimer = null
      refreshUndoButton()
    }, 700)
  }
  const enabled = historialDeshacer.puedeDeshacer(state, undoBusy())
  // Motivo concreto si está bloqueado, para explicarlo al
  // tocarlo (0.31.1) en vez de no responder.
  let reason = 'deshacer.nada'
  if (state && !esModoDeshacible(state.mode)) {
    reason = 'deshacer.noDisponibleModo'
  } else if (undoBusy()) {
    reason = 'deshacer.bloqueadoOcupado'
  } else if (
    state &&
    (state.phase !== 'playing' ||
      state.matchWinner ||
      state.currentPlayer !== 'player' ||
      historialDeshacer.haActuadoEsteTurno())
  ) {
    reason = 'deshacer.bloqueadoTurno'
  }
  return {
    enabled,
    reason,
    title:
      state && !esModoDeshacible(state.mode)
        ? t('deshacer.noDisponibleModo')
        : t('juego.deshacerTitulo')
  }
}

export function refreshUndoButton() {
  const btn = $('btn-undo')
  if (!btn) return
  const info = undoInfo(getGameState())
  marcarBloqueo(btn, !info.enabled, info.reason)
  btn.title = info.title
}

// Mano nueva, partida nueva o continuada: historial limpio
// y foto del primer turno humano si ya le toca. Sin forzar,
// volver del menú a la misma mano conserva el historial.
export function syncUndoHand(force = false) {
  const state = getGameState()
  if (!state) return
  const key = `${state.mode}|${state.round}|${state.starter}`
  if (force || key !== undoHandKey) {
    historialDeshacer.empezarMano(state)
    undoHandKey = key
  }
  refreshUndoButton()
}

// ---------- Partida ----------
export function startMatch(mode) {
  cancelPendingEnd(false)
  if (rulesLocked()) {
    askConfirm({
      title: t('confirmar.tituloAbandonar'),
      text: t('confirmar.abandonarYEmpezarOtra'),
      confirmText: t('confirmar.abandonarBoton'),
      onConfirm: () => {
        registrarAbandonoActual()
        clearGame()
        clearSavedGame(safeStorage())
        startMatch(mode)
      }
    })
    return
  }
  initGame({ mode, rules: rulesFromSettings() })
  finishedResultShown = false
  clearHintRecommendation()
  syncUndoHand(true)
  persistSavedGame()
  enterGame(true)
}

export function continueMatch() {
  const state = getGameState()
  if (!state) return
  // Mano terminada: continuar es ir a la siguiente mano
  // (con su barajado), no reabrir la mano acabada.
  if (state.phase === 'finished' && !state.matchWinner) {
    enterGame(false)
    nextHand()
    return
  }
  enterGame(false)
}

function resetDrawStreak() {
  humanDrawStreak = 0
  setDrawStreak(0)
}

// ---------- Barajado y reparto al empezar la mano ----------
// Como en una mesa de verdad (0.26.1): las 28 fichas sólidas
// boca abajo, con el dorso del tema, se extienden en el
// centro, se remueven en círculo, se recogen en un montón y
// se reparten volando a cada puesto (y al pozo, o apartadas
// en Block). Las manos y el mensaje de salida aparecen solo
// al terminar el reparto. Tocando la pantalla se salta.
// Desactivable en Ajustes y apagado si el teléfono pide
// menos movimiento: entonces la mano empieza directa.
// La partida ya está guardada antes de animar, así que
// cerrar en mitad del barajado y reabrir deja la mano tal
// cual, sin repetir ni perder fichas.
function shuffleWanted() {
  return settings.shuffle && !aiReducedMotion()
}

function clearShuffleTimers() {
  shuffleTimers.forEach(clearTimeout)
  shuffleTimers = []
}

function hideShuffle() {
  // Si el barajado se salta o se cancela, su sonido para
  // con él; al terminar natural ya ha acabado solo.
  shuffleSoundStop?.()
  shuffleSoundStop = null
  const overlay = $('shuffleOverlay')
  overlay.classList.add('hidden')
  overlay.innerHTML = ''
  $('gameContainer').classList.remove('is-dealing')
  $('shuffleLive').textContent = ''
  shufflingUntil = 0
}

// Termina el barajado ya (salto tocando la pantalla o fin
// natural) y sigue con lo que esperaba: mensaje de salida
// y primer turno.
export function finishShuffle(token) {
  if (token !== shuffleToken || !shuffleDone) return
  clearShuffleTimers()
  hideShuffle()
  const done = shuffleDone
  shuffleDone = null
  done()
}

// Cancela sin continuar: al ir al menú o empezar otra mano.
export function cancelShuffle() {
  shuffleToken += 1
  clearShuffleTimers()
  shuffleDone = null
  shufflePending = false
  hideShuffle()
}

// A dónde vuela cada ficha al repartir, en fracciones de la
// mesa: tú abajo, compañero o rival arriba, rivales de
// parejas a los lados y el pozo en su esquina.
function dealDestinations(state) {
  const seats = state.seats?.length ? state.seats : ['player', 'opponent']
  const bottom =
    isLocalMode(state) && state.currentPlayer === 'opponent'
      ? 'opponent'
      : 'player'
  const top =
    state.mode === 'pairs'
      ? 'partner'
      : bottom === 'player'
        ? 'opponent'
        : 'player'
  const spots = {
    [bottom]: { x: 0.5, y: 1.04 },
    [top]: { x: 0.5, y: -0.04 },
    rival1: { x: 0.05, y: 0.16 },
    rival2: { x: 0.95, y: 0.16 },
    stock: { x: 0.93, y: 0.09 }
  }
  const counts = {}
  seats.forEach((seat, i) => {
    counts[seat] = state.hands?.[i]?.length ?? 0
  })
  // Reparto de una en una por turnos, como en la mesa, y
  // al final las del pozo (o las apartadas en Block).
  const queue = []
  const maxHand = Math.max(0, ...Object.values(counts))
  for (let i = 0; i < maxHand; i++) {
    for (const seat of seats) {
      if (i < counts[seat]) queue.push(spots[seat])
    }
  }
  for (let i = 0; i < (state.stock?.length ?? 0); i++) {
    queue.push(spots.stock)
  }
  return queue
}

function startShuffle(done) {
  const overlay = $('shuffleOverlay')
  const state = getGameState()
  if (!overlay || !state || !shuffleWanted()) return false
  if (state.board.tiles.length > 0) return false
  cancelShuffle()
  const token = shuffleToken
  const destinations = dealDestinations(state)
  const total = destinations.length
  if (!total) return false
  // Mostrar la capa ANTES de medirla (0.26.3): con la clase
  // hidden (display:none) getBoundingClientRect mide cero y
  // el barajado se cancelaba siempre sin verse, aunque el
  // ajuste estuviera activado (Petru, 0.26.1 y 0.26.2). La
  // causa no era el fotograma de arranque.
  overlay.innerHTML = ''
  $('gameContainer').classList.add('is-dealing')
  overlay.classList.remove('hidden')
  const rect = overlay.getBoundingClientRect()
  if (!rect.width || !rect.height) {
    hideShuffle()
    return false
  }
  shuffleDone = done
  const tileW = Math.max(
    22,
    Math.min(36, rect.width / 11, rect.height / 8.5)
  )
  const tileH = tileW * 2
  const tiles = []
  for (let i = 0; i < total; i++) {
    const tile = document.createElement('div')
    tile.className = 'shuffle-tile'
    tile.style.width = `${tileW}px`
    tile.style.height = `${tileH}px`
    tile.style.marginLeft = `${-tileW / 2}px`
    tile.style.marginTop = `${-tileH / 2}px`
    overlay.appendChild(tile)
    tiles.push(tile)
  }
  $('shuffleLive').textContent = t('robo.barajando')
  shufflingUntil = Date.now() + 1650
  shuffleStartedAt = Date.now()
  const label = document.createElement('div')
  label.className = 'shuffle-label'
  label.textContent = t('robo.barajando')
  overlay.appendChild(label)
  // Sonido suave de fichas (0.26.4) solo si el barajado se
  // ve y el sonido está encendido: remover, recoger y
  // repartir, en las mismas fases que la animación.
  if (settings.sound && audioManager?.playShuffleSound) {
    audioManager.sfxEnabled = true
    shuffleSoundStop = audioManager.playShuffleSound({
      gatherAt: 1180,
      dealAt: 1220,
      totalMs: 1650
    })
  }

  const place = (x, y, rot, scale = 1, opacity = 1) => ({
    transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${scale})`,
    opacity
  })
  // Extender y remover en círculo: cada ficha parte de un
  // punto de la espiral y gira alrededor del centro unas
  // vueltas suaves, con su propio giro, antes de recogerse.
  const gatherAt = 1180
  tiles.forEach((tile, i) => {
    const frac = Math.sqrt((i + 0.5) / total)
    const angle = i * 2.399963
    const rx = Math.cos(angle) * rect.width * 0.37 * frac
    const ry = Math.sin(angle) * rect.height * 0.35 * frac
    const baseRot = ((i * 47) % 140) - 70
    const orbit = (deg) => {
      const a = angle + (deg * Math.PI) / 180
      return place(
        Math.cos(a) * rect.width * 0.37 * frac,
        Math.sin(a) * rect.height * 0.35 * frac,
        baseRot + deg * 0.55
      )
    }
    const stackX = ((i % 5) - 2) * 2.5
    const stackY = ((i % 3) - 1) * 2.5
    tile.dataset.gather = JSON.stringify(
      place(stackX, stackY, baseRot + 176)
    )
    tile.animate(
      [
        { ...place(rx * 0.25, ry * 0.25, baseRot, 0.8, 0), offset: 0 },
        { ...place(rx, ry, baseRot), offset: 0.16 },
        { ...orbit(80), offset: 0.36 },
        { ...orbit(165), offset: 0.55 },
        { ...orbit(255), offset: 0.74 },
        { ...orbit(330), offset: 0.88 },
        { ...place(stackX, stackY, baseRot + 176), offset: 1 }
      ],
      {
        duration: gatherAt,
        delay: i * 4,
        easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)',
        fill: 'forwards'
      }
    )
  })
  // Reparto: del montón a cada puesto, de una en una.
  shuffleTimers.push(
    setTimeout(() => {
      if (token !== shuffleToken) return
      $('shuffleLive').textContent = t('robo.repartiendo')
      overlay.querySelector('.shuffle-label')?.remove()
      tiles.forEach((tile, i) => {
        const dest = destinations[i]
        const from = JSON.parse(tile.dataset.gather)
        tile.animate(
          [
            from,
            place(
              (dest.x - 0.5) * rect.width,
              (dest.y - 0.5) * rect.height,
              0,
              0.62,
              0
            )
          ],
          {
            duration: 330,
            delay: i * 7,
            easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)',
            fill: 'forwards'
          }
        )
      })
    }, gatherAt + 40)
  )
  shuffleTimers.push(
    setTimeout(() => finishShuffle(token), gatherAt + 470)
  )
  return true
}

// Presentación de una mano nueva: primero barajar y
// repartir, después manos, mensaje de salida y turno. En
// local manda primero pasar el teléfono: el barajado
// espera a que quien sale pulse «Estoy listo», para que
// nadie vea las fichas del otro.
function presentNewHand() {
  const state = getGameState()
  if (state && isLocalMode(state)) {
    maybeShowPassScreen()
    if (!$('passScreen').classList.contains('hidden')) {
      shufflePending = shuffleWanted()
      return
    }
  }
  const after = () => {
    announceOpening()
    maybeScheduleAi()
  }
  if (!shuffleWanted()) {
    after()
    return
  }
  // Arrancar en el siguiente fotograma: la pantalla de juego
  // acaba de mostrarse y el navegador aún no la ha pintado;
  // empezando en el mismo toque que abrió la partida, el
  // barajado podía no llegar a verse (Petru, 0.26.1). Si la
  // mesa aún mide cero, se reintenta unos fotogramas.
  let tries = 0
  const begin = () => {
    if (screen !== 'game') return
    if (startShuffle(after)) return
    tries += 1
    if (tries < 12) requestAnimationFrame(begin)
    else after()
  }
  requestAnimationFrame(() => requestAnimationFrame(begin))
}

export function enterGame(isNewMatch) {
  setScreen('game')
  if (isNewMatch) finishedResultShown = false
  // Continuar una guardada: sin historial de deshacer de
  // antes de cerrar (las fotos no se guardan). Volver del
  // menú a la misma mano lo conserva (syncUndoHand).
  if (!isNewMatch) syncUndoHand()
  $('menuScreen').classList.add('hidden')
  $('gameContainer').classList.remove('hidden')
  hideModal()
  resetDrawStreak()
  updateUI()
  if (isNewMatch) {
    presentNewHand()
  } else {
    announceOpening()
    // Al continuar una partida guardada justo en tu turno, el
    // mensaje lo dice; no se queda el de la última máquina.
    if (getGameState()?.board.tiles.length > 0) announceTurnMessage()
    maybeShowPassScreen()
    maybeScheduleAi()
  }
  // Si volvemos a una mano ya terminada y anunciada, se reenseña el
  // cartel de resultado (por si se cerró) sin repetir sonido/confeti.
  const state = getGameState()
  if (state?.phase === 'finished' && finishedResultShown) {
    setTimeout(showEndModal, 300)
  }
}

function announceOpening() {
  const state = getGameState()
  if (!state || state.board.tiles.length > 0) return
  const who = names(state)[state.starter]
  let openingText
  if (state.openingTileId) {
    const [a, b] = state.openingTileId.split('-')
    openingText =
      a === b
        ? t('salida.conDoble', { quien: who, valor: a })
        : t('salida.conMasPuntos', { quien: who, a, b })
  } else {
    openingText = t('salida.simple', { quien: who })
  }
  // Si sales tú contra la máquina, que se lea también que
  // es tu turno; en local lo dice la pantalla de pasar el
  // teléfono y el mensaje al pulsar «Estoy listo».
  if (!isLocalMode(state) && state.starter === 'player') {
    openingText = t('mensaje.tuTurnoTrasAccion', {
      accion: openingText
    })
  }
  setMessage(openingText)
}

export function nextHand() {
  cancelPendingEnd(false)
  cancelShuffle()
  restartGame()
  finishedResultShown = false
  clearHintRecommendation()
  syncUndoHand(true)
  persistSavedGame()
  hideModal()
  resetDrawStreak()
  updateUI()
  presentNewHand()
}

export function resetMatch(applyCurrentSettings = false) {
  registrarAbandonoActual()
  cancelPendingEnd(false)
  cancelShuffle()
  if (applyCurrentSettings) {
    // Partida terminada: la siguiente es una partida nueva, así que
    // mandan los ajustes actuales (meta, reglas), no los de la
    // partida que acaba de terminar. Se conserva el modo.
    const mode = getGameState()?.mode || 'ai'
    initGame({ mode, rules: rulesFromSettings() })
  } else {
    resetGame()
  }
  finishedResultShown = false
  clearHintRecommendation()
  syncUndoHand(true)
  persistSavedGame()
  hideModal()
  resetDrawStreak()
  updateUI()
  presentNewHand()
}

document.addEventListener('newGameRequested', () => {
  sfx('start')
  if (getGameState()?.matchWinner) resetMatch(true)
  else nextHand()
})
document.addEventListener('resetGameRequested', () => { sfx('start'); resetMatch(true) })
document.addEventListener('menuRequested', () => showMenu(true))

// ---------- Pasar el teléfono (local) ----------
export function maybeShowPassScreen() {
  const state = getGameState()
  if (!state || !isLocalMode(state) || state.phase !== 'playing') {
    $('passScreen').classList.add('hidden')
    if (screen === 'game') $('gameContainer').classList.remove('hidden')
    return
  }
  const who = names(state)[state.currentPlayer]
  $('passTitle').textContent = t('pasar.tituloA', { quien: who })
  $('passText').textContent = t('pasar.texto')
  // Primero pasar el teléfono y solo al pulsar «Estoy listo»
  // enseñar el juego: nadie ve las fichas del otro ni un instante.
  $('gameContainer').classList.add('hidden')
  $('passScreen').classList.remove('hidden')
}


// Acciones desplegables (0.30.12): el botón redondo abre
// Pista, Deshacer, Reiniciar y Rendirse sobre la mesa;
// tocar fuera, pulsar Escape o elegir una acción cierra.
function setControlMenuOpen(open, focusToggle = false) {
  const toggle = $('btnControlToggle')
  const buttons = $('controlButtons')
  if (!toggle || !buttons) return
  buttons.hidden = !open
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute(
    'aria-label',
    t(open ? 'juego.accionesCerrar' : 'juego.accionesAbrir')
  )
  toggle.dataset.i18nAriaLabel = open
    ? 'juego.accionesCerrar'
    : 'juego.accionesAbrir'
  if (focusToggle) toggle.focus()
}

function bindControlMenu() {
  const panel = $('controlPanel')
  const toggle = $('btnControlToggle')
  if (!panel || !toggle) return
  toggle.addEventListener('click', (e) => {
    e.stopPropagation()
    const open = $('controlButtons').hidden
    sfx(open ? 'panelOpen' : 'panelClose')
    setControlMenuOpen(open)
  })
  panel.querySelectorAll('.control-btn').forEach((btn) => {
    btn.addEventListener('click', () => setControlMenuOpen(false))
  })
  document.addEventListener('pointerdown', (e) => {
    if (!$('controlButtons').hidden && !panel.contains(e.target)) {
      setControlMenuOpen(false)
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('controlButtons').hidden) {
      setControlMenuOpen(false, true)
    }
  })
}

// ---------- Botones del juego ----------
export function bindGameButtons() {
  bindControlMenu()
  $('btnMenu').addEventListener('click', () => showMenu(true))
  $('btnResetMatch').addEventListener('click', () => {
    askConfirm({
      title: t('confirmar.tituloReiniciar'),
      text: t('confirmar.reiniciar'),
      confirmText: t('confirmar.reiniciarBoton'),
      onConfirm: () => resetMatch(!!getGameState()?.matchWinner)
    })
  })
  $('btnSurrender').addEventListener('click', () => {
    askConfirm({
      title: t('confirmar.tituloRendirse'),
      text: t('confirmar.rendirse'),
      confirmText: t('confirmar.rendirseBoton'),
      onConfirm: () => {
        registrarAbandonoActual()
        cancelPendingEnd(false)
        cancelAiSequence()
        clearHintRecommendation()
        undoHandKey = null
        clearGame()
        clearSavedGame(safeStorage())
        showMenu()
      }
    })
  })
  $('btn-draw').addEventListener('click', handleDrawTile)
  $('btn-pass').addEventListener('click', handlePassTurn)
  $('btn-hint').addEventListener('click', handleHint)
  setUndoChecker(undoInfo)
  $('btn-undo').addEventListener('click', (e) => {
    // Sin propagar: el clic en el contenedor cancelaría la
    // elección de extremo y borraría el mensaje de deshecho.
    e.stopPropagation()
    handleUndo()
  })
  $('btnPassReady').addEventListener('click', () => {
    sfx('turn')
    $('passScreen').classList.add('hidden')
    $('gameContainer').classList.remove('hidden')
    updateUI()
    if (shufflePending) {
      shufflePending = false
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!startShuffle(() => announceTurnMessage())) {
            announceTurnMessage()
          }
        })
      )
    } else {
      announceTurnMessage()
    }
  })
  $('modalClose').addEventListener('click', () => { sfx('panelClose'); hideModal() })
  // Tocar la pantalla salta el barajado y el reparto.
  $('shuffleOverlay').addEventListener('pointerdown', () => {
    // Gracia inicial: el toque que abrió la partida (o un
    // doble toque) no debe saltarse el barajado sin verlo.
    if (shuffleDone && Date.now() - shuffleStartedAt > 600) {
      finishShuffle(shuffleToken)
    }
  })
  // Tocar fuera de la mano y de los extremos cancela la
  // elección de lado (tocar otra ficha la cambia o la juega).
  $('gameContainer').addEventListener('click', (e) => {
    if (!pendingEnd) return
    if (
      e.target.closest(
        '.player-tile, .board-end-target, .board-end-tile'
      )
    ) {
      return
    }
    sfx('deselect')
    cancelPendingEnd(true)
  })
  // Tema Zoo (0.32.0): zoo-tema.js pide el sonido de
  // cada paso y aquí se toca respetando sonido sí/no.
  document.addEventListener('zoo-sonido', (e) => {
    if (e.detail === 'elefantes' || e.detail === 'mantenimiento') sfx(e.detail)
  })
  // Tema Rock: rock90-tema.js pide el riff solo al
  // empezar el concierto, no en cada pulsación.
  document.addEventListener('rock90-sonido', () => sfx('riff'))
  // Tema Navidad: navidad-fondo.js pide el «ho ho ho»
  // solo al empezar cada vuelo del trineo.
  document.addEventListener('navidad-sonido', () => sfx('hohoho'))
  // Tema Coches clásicos: coches-tema.js pide la bocina al
  // cruzar el dos caballos y el mantenimiento al segundo toque.
  document.addEventListener('coches-sonido', (e) => {
    if (e.detail === 'bocina' || e.detail === 'mantenimiento') sfx(e.detail)
  })
  // Dado del tema y guía: suenan según el tema (0.30.11).
  document.addEventListener('click', (e) => {
    if (e.target.closest('#menuDice')) {
      // En Zoo el sonido lo pide zoo-tema.js según el
      // paso (elefantes o mantenimiento) y en Navidad el
      // «ho ho ho» lo pide navidad-fondo.js al despegar
      // el trineo, no este clic: así repulsar no repite.
      if (settings.theme !== 'zoo' && settings.theme !== 'rock90' &&
          settings.theme !== 'navidad' && settings.theme !== 'coches') {
        sfx('dice')
      }
    } else if (e.target.closest('.guiada-saltar')) {
      sfx('panelClose')
    } else if (e.target.closest('.guiada-tarjeta button')) {
      sfx('tick')
    }
  })
  window.handleTileClick = handleTileClick
  window.handleDrawClick = handleDrawTile
  window.handleEndClick = handleEndClick
  bindTileDrag()
}


function isHumanTurn(state) {
  if (!state || state.phase !== 'playing') return false
  return isLocalMode(state) || state.currentPlayer === 'player'
}

// Rectángulo en pantalla de un elemento, copiado para poder
// animar el vuelo de una ficha desde ahí aunque la pantalla
// se redibuje entre medias.
function rectOf(el) {
  const r = el?.getBoundingClientRect?.()
  if (!r || !r.width || !r.height) return null
  return { left: r.left, top: r.top, width: r.width, height: r.height }
}

// De dónde sale volando la ficha robada: el contador del pozo.
function stockRect() {
  return rectOf($('stockCorner')) || rectOf($('btn-draw'))
}

export function cancelAiSequence() {
  aiSequence += 1
  clearTimeout(aiTimer)
  clearTimeout(aiAnnounceTimer)
  aiTimer = null
  aiAnnounceTimer = null
  aiDrawnThisTurn = 0
}

// Tras una acción humana: actualizar y pasar el turno a quien toque
function afterHumanAction(previousPlayer) {
  persistSavedGame()
  const state = getGameState()
  // En local, si cambió el turno, pasar el teléfono antes de
  // dibujar, para no enseñar la mano del siguiente ni un instante.
  if (
    state &&
    state.phase === 'playing' &&
    isLocalMode(state) &&
    state.currentPlayer !== previousPlayer
  ) {
    maybeShowPassScreen()
  }
  updateUI()
  if (!state || state.phase === 'finished') return
  if (
    isLocalMode(state) &&
    state.phase === 'playing' &&
    state.currentPlayer !== previousPlayer
  ) {
    announceTurnMessage()
  }
  if (isMachineSeat(state.currentPlayer)) {
    maybeScheduleAi()
  }
}

// Cancela la elección de lado pendiente, si la hay.
export function cancelPendingEnd(redraw) {
  if (!pendingEnd) return
  pendingEnd = null
  setPendingEndSelection(null)
  if (redraw) {
    setMessage('')
    updateUI()
  }
}


// ---------- Arrastrar fichas desde la mano (0.26.6) ----------
// Tocar sigue valiendo igual; arrastrar es el gesto natural
// en el móvil. Solo fichas jugables en tu turno, con un
// umbral de movimiento para que un toque normal nunca se
// convierta en arrastre accidental. Zona de soltado
// (src/js/drag.js, idea de Petru): el centro imaginario
// de la mesa divide izquierda y derecha siempre. Si
// encaja en un solo extremo vale cualquier punto de la
// mesa; si encaja en los dos, la mitad izquierda pone la
// ficha en el extremo izquierdo de la cadena y la
// derecha en el derecho, estén donde estén físicamente
// los extremos por la serpiente. Soltar sobre la mano o
// fuera de la mesa devuelve la ficha.
function reducedMotionDrag() {
  try {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  } catch {
    return false
  }
}


function markDragTarget(side) {
  document
    .querySelectorAll('.board-end-target, .snake-tile.end-choosable, .empty-board-message')
    .forEach((el) => {
      const elSide = el.dataset?.end || (el.classList.contains('empty-board-message') ? 'left' : null)
      el.classList.toggle('drag-over', !!side && elSide === side)
    })
}

function moveDragClone(e) {
  if (!dragState?.clone) return
  const x = e.clientX - dragState.grabX
  const y = e.clientY - dragState.grabY - 14
  dragState.clone.style.transform = `translate(${x}px, ${y}px)`
  dragState.point = { x: e.clientX, y: e.clientY }
  const boardEl = $('gameBoard')
  const r = boardEl?.getBoundingClientRect()
  const boardRect = r
    ? { left: r.left, top: r.top, width: r.width, height: r.height }
    : null
  const side = pickBoardHalfTarget(
    dragState.point,
    boardRect,
    dragState.sides
  )
  dragState.targetSide = side
  markDragTarget(side)
}

function cleanupDrag() {
  if (!dragState) return
  dragState.clone?.remove()
  dragState.sourceEl?.classList.remove('tile-drag-source')
  document.body.classList.remove('tile-dragging')
  markDragTarget(null)
  setDragSelection(null)
  dragState = null
}

function cancelDrag(returnHome = true) {
  if (!dragState) return
  const { clone, sourceRect, active } = dragState
  suppressClickUntil = Date.now() + 350
  if (!active || !clone || !returnHome || reducedMotionDrag()) {
    cleanupDrag()
    updateBoardOnly()
    return
  }
  // Vuelta suave a su sitio en la mano, sin castigo. La
  // copia vive en la esquina 0,0 y se mueve por transform,
  // así que volver es traducirla al centro de su hueco.
  clone.style.transition = 'transform 0.18s ease-out'
  const backX = sourceRect.left + sourceRect.width / 2 - clone.offsetWidth / 2
  const backY = sourceRect.top + sourceRect.height / 2 - clone.offsetHeight / 2
  clone.style.transform = `translate(${backX}px, ${backY}px)`
  const state = dragState
  setTimeout(() => {
    if (dragState === state) {
      cleanupDrag()
      updateBoardOnly()
    }
  }, 190)
}

function startDrag(e) {
  const d = dragState
  if (!d || d.active) return
  d.active = true
  cancelPendingEnd(false)
  setMessage('')
  sfx(d.sides.length > 1 ? 'selectBoth' : 'select')
  const scale = 1.08
  const clone = document.createElement('div')
  clone.className = 'tile-drag-clone'
  clone.setAttribute('aria-hidden', 'true')
  clone.innerHTML = d.sourceEl.innerHTML
  clone.style.left = '0'
  clone.style.top = '0'
  clone.style.width = `${d.sourceRect.width * scale}px`
  clone.style.height = `${d.sourceRect.height * scale}px`
  d.grabX = (e.clientX - d.sourceRect.left) * scale
  d.grabY = (e.clientY - d.sourceRect.top) * scale
  d.clone = clone
  document.body.appendChild(clone)
  d.sourceEl.classList.add('tile-drag-source')
  document.body.classList.add('tile-dragging')
  // Huecos fantasma de los extremos donde encaja, sin
  // redibujar la mano: la ficha original sigue en su sitio.
  setDragSelection({ tileId: d.tileId, who: d.who, sides: d.sides })
  updateBoardOnly()
  moveDragClone(e)
}

export function bindTileDrag() {
  const hand = $('playerHand')
  if (!hand) return
  hand.addEventListener('pointerdown', (e) => {
    if (dragState) {
      // Segundo toque en mitad del arrastre: cancelar seguro.
      cancelDrag(true)
      return
    }
    if (e.button !== undefined && e.button !== 0) return
    const tileEl = e.target.closest('.player-tile')
    if (!tileEl) return
    const state = getGameState()
    if (!isHumanTurn(state)) return
    const who = state.currentPlayer
    const tileId = tileEl.dataset.id
    const playable = getPlayableFor(who).find((p) => p.tile.id === tileId)
    if (!playable) return // el toque normal ya avisa de que no encaja
    dragState = {
      pointerId: e.pointerId,
      tileId,
      who,
      sides: [...playable.sides],
      sourceEl: tileEl,
      sourceRect: rectOf(tileEl),
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      clone: null,
      targetSide: null,
      point: { x: e.clientX, y: e.clientY }
    }
  })
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return
      if (!dragState.active) {
        if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) < 9) return
        startDrag(e)
      } else {
        moveDragClone(e)
      }
      e.preventDefault()
    },
    { passive: false }
  )
  window.addEventListener('pointerup', (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return
    if (!dragState.active) {
      dragState = null // toque normal: manda el click de siempre
      return
    }
    const { who, tileId, targetSide } = dragState
    suppressClickUntil = Date.now() + 350
    cleanupDrag()
    if (targetSide) {
      const playable = getPlayableFor(who).find((p) => p.tile.id === tileId)
      if (playable?.sides.includes(targetSide)) {
        doPlay(who, tileId, targetSide)
        return
      }
    }
    updateBoardOnly()
  })
  window.addEventListener('pointercancel', (e) => {
    if (dragState && e.pointerId === dragState.pointerId) cancelDrag(true)
  })
  window.addEventListener('blur', () => cancelDrag(false))
  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < suppressClickUntil) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    true
  )
}

export function handleTileClick(tileId) {
  const state = getGameState()
  if (!isHumanTurn(state)) {
    audioManager?.playSFX('invalid')
    return
  }
  const who = state.currentPlayer
  const playable = getPlayableFor(who).find((p) => p.tile.id === tileId)
  if (!playable) {
    cancelPendingEnd(false)
    setMessage(
      state.board.tiles.length === 0 && state.openingTileId
        ? t('mensaje.primeraFichaSalida')
        : t('mensaje.fichaNoEncaja')
    )
    audioManager?.playSFX('invalid')
    updateUI()
    return
  }

  if (playable.sides.length > 1) {
    sfx('selectBoth')
    // Encaja en los dos extremos: se iluminan los dos huecos
    // de la mesa y se toca el deseado, como poner la ficha
    // con la mano. Tocar otra ficha cambia la elección y
    // tocar fuera la cancela.
    pendingEnd = { tileId, who }
    setPendingEndSelection(pendingEnd)
    setMessage(
      settings.colorblind
        ? t('mensaje.dosExtremosDaltonismo')
        : t('mensaje.dosExtremos')
    )
    updateUI()
    return
  }
  cancelPendingEnd(false)
  doPlay(who, tileId, playable.sides[0])
}

// Toque en un extremo iluminado (o en su hueco fantasma).
export function handleEndClick(side) {
  if (!pendingEnd) return
  const state = getGameState()
  if (!isHumanTurn(state) || state.currentPlayer !== pendingEnd.who) {
    cancelPendingEnd(true)
    return
  }
  const { tileId, who } = pendingEnd
  // Se comprueba otra vez que la ficha sigue encajando ahí:
  // la mesa no ha cambiado mientras se elegía, pero así un
  // toque por error nunca coloca una ficha ilegal.
  const playable = getPlayableFor(who).find((p) => p.tile.id === tileId)
  if (!playable || !playable.sides.includes(side)) {
    cancelPendingEnd(true)
    return
  }
  cancelPendingEnd(false)
  doPlay(who, tileId, side)
}

function doPlay(who, tileId, side) {
  // Sitio de la ficha en tu mano antes de colocarla, para que
  // se la vea llegar volando a su hueco de la cadena.
  const fromRect = rectOf(
    $('playerHand')?.querySelector(`.player-tile[data-id="${tileId}"]`)
  )
  if (playTile(who, tileId, side)) {
    historialDeshacer.registrarAccionHumana()
    clearHintRecommendation()
    resetDrawStreak()
    audioManager?.playSFX('place')
    setMessage('')
    afterHumanAction(who)
    if (!isLocalMode(getGameState())) {
      animatePlacementFlight(tileId, fromRect)
    }
  }
}

export function handleDrawTile() {
  // Con redibujado: si no, los huecos fantasma de elección de
  // extremo quedaban visibles pero muertos (auditoría tanda 4).
  cancelPendingEnd(true)
  const state = getGameState()
  if (!isHumanTurn(state)) return
  const who = state.currentPlayer

  if (getPlayableFor(who).length > 0) {
    setMessage(t('mensaje.tienesJugableNoRobar'))
    audioManager?.playSFX('invalid')
    return
  }
  if (!hasBoneyard(state) || state.stock.length === 0) {
    setMessage(t('mensaje.pozoVacioPasar'))
    audioManager?.playSFX('invalid')
    return
  }

  const fromRect = stockRect()
  const drawn = drawTile(who)
  if (!drawn) return
  historialDeshacer.registrarAccionHumana()
  clearHintRecommendation()
  audioManager?.playSFX('draw')

  const after = getGameState()
  if (
    after.phase === 'playing' &&
    after.currentPlayer === who &&
    getPlayableFor(who).length === 0
  ) {
    // Sigue sin poder jugar: el siguiente robo es el segundo,
    // el tercero... y la frase del botón lo refleja.
    humanDrawStreak += 1
    setDrawStreak(humanDrawStreak)
  } else {
    resetDrawStreak()
  }
  if (after.phase === 'playing' && after.currentPlayer === who) {
    setMessage(
      getPlayableFor(who).length > 0
        ? t('mensaje.hasRobadoPuedesJugar')
        : t('mensaje.sigueSinEncajarRobaOtra')
    )
  } else if (after.phase === 'playing') {
    setMessage(t('mensaje.hasRobadoPasaTurno'))
    audioManager?.playSFX('pass')
  }
  afterHumanAction(who)
  // La ficha se ve venir del pozo a tu mano. En local no: si
  // al robar pasó el turno, manda la pantalla de pasar el
  // teléfono y no hay que enseñar la ficha robada.
  if (!isLocalMode(getGameState())) {
    animateDrawFlight(who, fromRect, drawn.id)
  }
}

export function handlePassTurn() {
  // Con redibujado: si no, los huecos fantasma de elección de
  // extremo quedaban visibles pero muertos (auditoría tanda 4).
  cancelPendingEnd(true)
  const state = getGameState()
  if (!isHumanTurn(state)) return
  const who = state.currentPlayer

  if (passTurn(who)) {
    historialDeshacer.registrarAccionHumana()
    clearHintRecommendation()
    resetDrawStreak()
    audioManager?.playSFX('pass')
    setMessage(t('mensaje.pasa', { quien: names(state)[who] }))
    afterHumanAction(who)
  } else {
    setMessage(
      getPlayableFor(who).length > 0
        ? t('mensaje.tienesJugableNoPasar')
        : t('mensaje.quedanPozoRobar')
    )
    audioManager?.playSFX('invalid')
  }
}

export function handleHint() {
  // Con redibujado: si no, los huecos fantasma de elección de
  // extremo quedaban visibles pero muertos (auditoría tanda 4).
  cancelPendingEnd(true)
  const state = getGameState()
  if (!isHumanTurn(state)) return
  const who = state.currentPlayer
  const playable = getPlayableFor(who)
  if (playable.length === 0) {
    sfx('hintNone')
    clearHintRecommendation()
    setMessage(
      hasBoneyard(state) && state.stock.length > 0
        ? t('mensaje.pistaNingunaRoba')
        : t(hasBoneyard(state) ? 'mensaje.pistaNingunaPasa' : 'mensaje.pistaNingunaPasaSinPozo')
    )
    updateUI()
    return
  }
  // Pista explicada (src/js/pista.js): una jugada concreta
  // y el porqué, solo con tu mano, la mesa y los pases
  // oídos. La ficha queda marcada con ◆ y borde doble, y
  // el mensaje va en la zona aria-live: el lector de
  // pantalla lo anuncia igual que se lee.
  const seats = state.seats?.length ? state.seats : ['player', 'opponent']
  const hand =
    state.hands?.[seats.indexOf(who)] ||
    (who === 'opponent' ? state.opponentHand : state.playerHand)
  const recomendacion = recomendarPista({
    board: state.board,
    hand,
    playable,
    passes: state.passes || [],
    partnerSeat: state.mode === 'pairs' ? 'partner' : null,
    rivalSeats:
      state.mode === 'pairs'
        ? ['rival1', 'rival2']
        : seats.filter((seat) => seat !== who),
    salidaForzada:
      state.board.tiles.length === 0 &&
      !!state.openingTileId &&
      playable.length === 1 &&
      playable[0].tile.id === state.openingTileId,
    valorMaximo: state.options?.reglas?.valorMaximo ?? 6
  })
  if (!recomendacion) {
    sfx('hintNone')
    clearHintRecommendation()
    updateUI()
    return
  }
  sfx('hint')
  setHintRecommendation({
    tileId: recomendacion.tile.id,
    who,
    side: recomendacion.side
  })
  const motivos = recomendacion.motivos
    .map((motivo) => t(motivo.clave, motivo.params))
    .join(' ')
  setMessage(
    (recomendacion.salida
      ? t('pista.recomiendaSalida', {
          a: recomendacion.tile.a,
          b: recomendacion.tile.b
        })
      : t('pista.recomienda', {
          a: recomendacion.tile.a,
          b: recomendacion.tile.b,
          extremo: t(
            recomendacion.side === 'right'
              ? 'pista.extremoDerecho'
              : 'pista.extremoIzquierdo'
          )
        })) +
      ' ' +
      motivos
  )
  updateUI()
  highlightPlayableTiles()
}

// Deshacer seguro: revierte tu último turno completo y la
// respuesta de la máquina, restaurando la foto exacta de
// antes de ese turno. Sin confirmación: no se pierde nada
// que no sea ese turno, y se puede volver a jugar. Al
// restaurar se guarda enseguida la partida, así que cerrar
// y reabrir no resucita el turno deshecho.
export function handleUndo() {
  const state = getGameState()
  if (!historialDeshacer.puedeDeshacer(state, undoBusy())) {
    sfx('invalid')
    setMessage(t(undoInfo(state).reason))
    refreshUndoButton()
    return
  }
  const foto = historialDeshacer.deshacer()
  if (!foto || !restoreGame(foto)) {
    setMessage(t('deshacer.nada'))
    refreshUndoButton()
    return
  }
  cancelPendingEnd(false)
  cancelAiSequence()
  clearHintRecommendation()
  resetDrawStreak()
  aiDrawnThisTurn = 0
  finishedResultShown = false
  persistSavedGame()
  updateUI()
  setMessage(t('deshacer.hecho'))
  refreshUndoButton()
  sfx('undo')
}

// ---------- Turno de la máquina ----------
// Paso a paso, como un jugador humano: si no puede jugar roba
// UNA ficha, se ve crecer su mano y bajar el pozo, espera una
// pausa breve y repite hasta poder jugar o vaciar el pozo.
// Antes robaba todas de golpe dentro de una sola llamada y
// resultaba confuso (Petru, 2026-12-28). Tras cada paso se
// guarda la partida: si se cierra en mitad del robo, al
// continuar la máquina sigue desde ahí, con el estado coherente.
export function aiReducedMotion() {
  try {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)')
      ?.matches
  } catch {
    return false
  }
}

// Ritmo de las máquinas (v25): en parejas juegan tres
// seguidas y a 750 ms por turno no daba tiempo a ver quién
// jugaba ni qué ficha caía («demasiado fluido», Petru).
// Ahora cada turno máquina tiene dos tiempos: se deja ver
// la jugada anterior (mensaje y última ficha marcada) y
// después se anuncia e ilumina el siguiente puesto antes
// de que actúe. En normal son unos 1,45 s entre acciones
// máquina; en rápido, unos 0,65 s. Con menos movimiento
// no hay vuelos y las pausas se acortan, pero los turnos
// siguen siendo uno a uno y anunciados.
function aiPace() {
  const fast = settings.aiSpeed === 'fast'
  if (aiReducedMotion()) {
    return fast
      ? { post: 250, pre: 200, first: 350, draw: 260, flight: 0 }
      : { post: 450, pre: 400, first: 550, draw: 380, flight: 0 }
  }
  return fast
    ? { post: 350, pre: 300, first: 450, draw: 420, flight: 320 }
    : { post: 800, pre: 650, first: 900, draw: 800, flight: 550 }
}

// Pausa antes del siguiente paso dentro del mismo turno
// (robar de una en una y luego colocar): se acorta si roba
// muchas seguidas, sin bajar del vuelo de la ficha.
function aiStepDelay() {
  const pace = aiPace()
  if (aiDrawnThisTurn === 0) return pace.pre
  return Math.max(
    aiReducedMotion() ? 240 : 460,
    pace.draw - (aiDrawnThisTurn - 1) * 60
  )
}

export function announceMachineTurn(state) {
  // Al salir, manda el mensaje de salida ya puesto.
  if (!state.board?.tiles?.length) return
  const who = state.currentPlayer
  if (
    hasBoneyard(state) &&
    getPlayableFor(who).length === 0 &&
    state.stock.length > 0
  ) {
    setMessage(t('maquina.noPuedeRoba'))
  } else if (state.mode === 'pairs') {
    setMessage(t('maquina.turno', { quien: names(state)[who] }))
  } else {
    setMessage(t('maquina.turnoMaquina'))
  }
}

// Programa el turno máquina en curso. Sin opciones es el
// primer turno máquina tras jugar tú (o al continuar): se
// anuncia ya y actúa tras la pausa inicial. Con
// { afterMachine: true } viene de otra máquina: primero se
// deja ver su jugada o su pase y luego se anuncia el
// siguiente puesto, para que en parejas se siga la ronda
// puesto a puesto.
export function maybeScheduleAi(options = {}) {
  if (Date.now() < shufflingUntil) return
  cancelAiSequence()
  const state = getGameState()
  // Deshacer: solo cuando la máquina acaba de responder y
  // el turno vuelve a ti se completa tu turno anterior y
  // se fotografía el nuevo. En cualquier otro aviso (la
  // revisión periódica, continuar, salir tú) no se toca:
  // fotografiar a mitad de tu turno tras robar rompería
  // el deshacer.
  if (
    options.afterMachine &&
    state?.phase === 'playing' &&
    state.currentPlayer === 'player'
  ) {
    historialDeshacer.alEmpezarTurnoHumano(state)
    refreshUndoButton()
  }
  // Si la secuencia de máquinas terminó y te toca a ti, el
  // mensaje no puede quedarse con el último jugador máquina.
  if (
    options.afterMachine &&
    screen === 'game' &&
    state?.phase === 'playing' &&
    !isLocalMode(state) &&
    state.currentPlayer === 'player' &&
    !$('gameMessage').textContent.includes(t('ui.tuTurno'))
  ) {
    announceTurnMessage()
    sfx('turn')
  }
  if (
    screen !== 'game' ||
    !state ||
    state.phase !== 'playing' ||
    !isMachineSeat(state.currentPlayer)
  ) {
    return
  }
  const sequence = aiSequence
  const pace = aiPace()
  if (options.afterMachine) {
    aiAnnounceTimer = setTimeout(() => {
      aiAnnounceTimer = null
      if (sequence !== aiSequence) return
      const current = getGameState()
      if (
        screen === 'game' &&
        current?.phase === 'playing' &&
        isMachineSeat(current.currentPlayer)
      ) {
        announceMachineTurn(current)
        updateUI()
      }
    }, pace.post)
    scheduleAiStep(sequence, pace.post + pace.pre)
  } else {
    announceMachineTurn(state)
    scheduleAiStep(sequence, pace.first)
  }
}

function scheduleAiStep(sequence, delay = aiStepDelay()) {
  clearTimeout(aiTimer)
  aiTimer = setTimeout(() => runAiStep(sequence), delay)
}

// De dónde sale volando la ficha de un asiento máquina:
// compañero arriba, rivales en su resumen lateral.
function machineHandRect(who) {
  if (who === 'partner' || who === 'opponent') {
    return rectOf($('opponentHand'))
  }
  const rivals = document.querySelectorAll('.pairs-rival')
  return rectOf(who === 'rival1' ? rivals[0] : rivals[1])
}

function runAiStep(sequence) {
  if (sequence !== aiSequence) return
  aiTimer = null
  const before = getGameState()
  if (
    screen !== 'game' ||
    !before ||
    before.phase !== 'playing' ||
    !isMachineSeat(before.currentPlayer)
  ) {
    return
  }
  const who = before.currentPlayer
  const whoLabel = names(before)[who]
  // Orígenes de vuelo antes de actuar: su mano si va a colocar,
  // el pozo si va a robar.
  const handRect = machineHandRect(who)
  const pozoRect = stockRect()
  const result = aiPlayStepFor(who)
  if (!result) return

  if (result.action === 'draw') {
    aiDrawnThisTurn += 1
    audioManager?.playSFX('draw')
    const after = getGameState()
    let drawText
    if (after.phase !== 'playing') {
      drawText = t('maquina.robaUltima')
    } else if (after.currentPlayer !== who) {
      drawText = t('maquina.robaUnaPasa')
      audioManager?.playSFX('pass')
    } else if (getPlayableFor(who).length > 0) {
      drawText =
        aiDrawnThisTurn > 1
          ? t('maquina.robaOtraYPuede', { n: aiDrawnThisTurn })
          : t('maquina.robaUnaYPuede')
    } else {
      drawText =
        aiDrawnThisTurn > 1
          ? t('maquina.sigueRobaOtra', { n: aiDrawnThisTurn })
          : t('maquina.robaUnaPozo')
    }
    setActionMessage(drawText)
    persistSavedGame()
    updateUI()
    animateDrawFlight(
      who,
      pozoRect,
      null,
      aiReducedMotion()
        ? 0
        : Math.max(300, aiPace().flight - aiDrawnThisTurn * 35)
    )
    if (result.continuesTurn) scheduleAiStep(sequence)
    else {
      aiDrawnThisTurn = 0
      maybeScheduleAi({ afterMachine: true })
    }
    return
  }

  if (result.action === 'play') {
    audioManager?.playSFX('place')
    setActionMessage(
      before.mode === 'pairs'
        ? t('maquina.juega', { quien: whoLabel })
        : t('maquina.juegaMaquina')
    )
    persistSavedGame()
    updateUI()
    animatePlacementFlight(result.tile?.id, handRect, aiPace().flight)
  } else if (result.action === 'pass') {
    audioManager?.playSFX('pass')
    setActionMessage(
      before.mode === 'pairs'
        ? t('maquina.pasa', { quien: whoLabel })
        : t('maquina.noPuedePasa')
    )
    persistSavedGame()
    updateUI()
  }
  aiDrawnThisTurn = 0
  // En parejas puede tocar a otro asiento máquina seguido:
  // se deja ver esta jugada o pase antes de anunciar el
  // siguiente puesto.
  maybeScheduleAi({ afterMachine: true })
}

// ---------- Revisión periódica y fin de mano ----------
export function updateGameState() {
  if (screen !== 'game') return
  const state = getGameState()
  if (!state) return

  if (state.phase === 'playing') {
    // No se redibuja la pantalla aquí: cada acción ya actualiza la
    // interfaz, y redibujar cada segundo recreaba la mesa y perdía
    // el desplazamiento si el jugador lo había movido.
    // Red de seguridad: si es turno de la máquina y no hay temporizador
    // en marcha (se perdió por lo que sea), se vuelve a programar su
    // jugada para que la partida nunca se quede parada esperándola.
    if (!aiTimer) maybeScheduleAi()
    return
  }

  if (state.phase === 'finished') {
    // El temporizador revisa cada segundo: anunciar el resultado solo una vez
    if (finishedResultShown) return
    finishedResultShown = true
    persistSavedGame()
    updateUI()

    const n = names(state)
    const humanWon =
      isLocalMode(state) ? state.winner !== 'draw' : state.winner === 'player'
    if (humanWon) {
      audioManager?.playSFX('win')
    } else if (state.winner === 'opponent' && !isLocalMode(state)) {
      audioManager?.playSFX('lose')
    } else if (state.isBlocked) {
      audioManager?.playSFX('blocked')
    }

    setTimeout(showEndModal, 500)
  }
}

// Cartel de fin de mano/partida (victoria o cierre)
export function showEndModal() {
      const current = getGameState()
      if (!current || current.phase !== 'finished' || screen !== 'game') return
      // Confeti con el panel de fin de mano ya en pantalla,
      // una sola vez por mano, nunca tardío sobre el menú.
      const humanWonModal =
        isLocalMode(current) ? current.winner !== 'draw' : current.winner === 'player'
      if (humanWonModal && confettiLaunchedForHand !== current.round) {
        confettiLaunchedForHand = current.round
        launchConfetti(2600)
      }
      const n = names(current)
      const sidePoints = (seatsOfSide) =>
        seatsOfSide.reduce(
          (sum, seat) =>
            sum +
            (current.hands?.[current.seats.indexOf(seat)] || []).reduce(
              (s2, tile) => s2 + tile.a + tile.b,
              0
            ),
          0
        )
      if (current.isBlocked) {
        showBlockedModal({
          playerPoints:
            current.mode === 'pairs'
              ? sidePoints(['player', 'partner'])
              : current.playerHand.reduce((s, t) => s + t.a + t.b, 0),
          opponentPoints:
            current.mode === 'pairs'
              ? sidePoints(['rival1', 'rival2'])
              : current.opponentHand.reduce((s, t) => s + t.a + t.b, 0),
          pointsWon: current.lastHandPoints,
          playerLabel: n.sidePlayer || n.player,
          opponentLabel: n.sideOpponent || n.opponent,
          winner: current.winner,
          matchWinner: current.matchWinner,
          playerScore: current.playerScore,
          opponentScore: current.opponentScore
        })
      } else {
        showVictoryModal(current.winner, {
          playerScore: current.playerScore,
          opponentScore: current.opponentScore,
          pointsWon: current.lastHandPoints,
          playerLabel: n.sidePlayer || n.player,
          opponentLabel: n.sideOpponent || n.opponent,
          matchWinner: current.matchWinner
        })
      }
}

// Para app.js: la revisión periódica y el temporizador de la
// máquina se paran al cerrar la página, como antes.
export function setGameInterval(valor) { gameInterval = valor }
export function setFinishedResultShown(valor) { finishedResultShown = valor }
export function detenerTemporizadoresPartida() {
  if (gameInterval) clearInterval(gameInterval)
  clearTimeout(aiTimer)
}
