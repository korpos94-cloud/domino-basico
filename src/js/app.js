/* ============================================================
   app.js — Arranque y conexión de piezas (0.40.0, tanda A)
   ------------------------------------------------------------
   Es el único script que carga index.html (el último): monta
   audio, interfaz, guía y menú, continúa la partida guardada,
   aplica atajos de la app instalada y registra la memoria sin
   conexión. El resto vive en ajustes.js, menu.js y partida.js.
   ============================================================ */
import {
  getGameState, clearGame, restoreGame, changeAIDifficulty
} from './game.js'
import { initUI, updateUI } from './ui.js'
import { initAudio } from './audio.js'
import { initConfetti } from './confetti.js'
import { loadSavedGame, clearSavedGame } from './save.js'
import { t, cargarIdioma } from './i18n.js'
import { cargarTema } from './temas-carga.js'
import { iniciarGuiada } from './guiada.js'
import { settings, saveSettings, safeStorage } from './ajustes.js'
import {
  screen, setAudioManager, setGuiada, guiada, bindMenu,
  applyLanguage, applySettingsToUI, showMenu, applySound, askConfirm
} from './menu.js'
import {
  rulesLocked, registrarAbandonoActual, persistSavedGame, startMatch,
  bindGameButtons, updateGameState, setGameInterval,
  setFinishedResultShown, detenerTemporizadoresPartida
} from './partida.js'

const $ = (id) => document.getElementById(id)

// ---------- Arranque ----------
document.addEventListener('DOMContentLoaded', async () => {
  setAudioManager(initAudio())
  applySound()
  initConfetti()
  changeAIDifficulty(settings.difficulty)

  initUI({
    board: $('gameBoard'),
    playerHand: $('playerHand'),
    opponentHand: $('opponentHand'),
    stock: null,
    message: null,
    stats: null,
    currentPlayer: $('turnIndicator'),
    playerScore: $('playerScore'),
    opponentScore: $('opponentScore')
  })

  // Guía de la primera partida: montada antes de enlazar
  // los botones del menú (el de «Cómo se juega» la reabre).
  // Si algo fallara al montarla, el juego sigue sin guía.
  try {
    setGuiada(iniciarGuiada({
      t,
      storage: safeStorage(),
      hayPartidaGuardada: () => !!getGameState(),
      // Solo se enseña sola en el menú y sin otro cartel
      // abierto (p. ej. el atajo de partida nueva pidiendo
      // abandonar la guardada): nunca sobre una partida.
      puedeMostrar: () =>
        screen === 'menu' &&
        !$('modalOverlay').classList.contains('show'),
      meta: () => settings.targetScore
    }))
  } catch {
    setGuiada(null)
  }

  bindMenu()
  bindGameButtons()
  // Continuar la partida guardada, si la hay y es válida. Mandan
  // las reglas y la dificultad con las que empezó la partida, no
  // las que hubiera en los ajustes: así no cambian a mitad. El
  // sonido, la vista y el tema se quedan como estén.
  const saved = loadSavedGame(safeStorage())
  if (saved && restoreGame(saved.state)) {
    const rules = saved.state.options.rules
    settings.targetScore = rules.targetScore
    settings.drawRule = rules.drawRule
    settings.nextStarter = rules.nextStarter
    settings.blockedScoring = rules.blockedScoring
    settings.difficulty = saved.difficulty
    saveSettings()
    changeAIDifficulty(saved.difficulty)
    setFinishedResultShown(saved.finishedResultShown)
  }
  // Idioma: textos del HTML, título y descripción, selector
  // de Ajustes y repintado de menú y partida si la hay.
  // 0.41.0: si el idioma guardado no es el español, su
  // diccionario se trae ahora (de su caché sin conexión o de
  // la red) y se espera antes de enseñar el menú, para que
  // la primera pantalla ya salga en ese idioma. La partida
  // guardada ya está restaurada arriba: esperar aquí no la
  // toca. Si no se pudo traer, applyLanguage pinta en
  // español de reserva y la elección se conserva.
  await cargarIdioma(settings.language)
  await applyLanguage(settings.language)
  // Tema guardado con arte propio (Navidad/Zoo/Rock): se
  // trae su decoración sin bloquear el menú; el tema visual
  // CSS ya lo puso applySettingsToUI al aplicar el idioma.
  cargarTema(settings.theme).catch(() => {})
  // Aspecto «Realistas» guardado: sus caras también se traen al
  // arrancar (0.44.1; antes solo al elegirlo en Diseño, y al
  // reabrir el juego la mano salía con puntos clásicos).
  if (settings.tileStyle === 'realistas') {
    cargarTema('realistas').then(() => updateUI()).catch(() => {})
  }
  showMenu()
  applyShortcutParams()
  // Primera vez que se abre el juego: guía breve sobre el
  // menú, saltable. Con partida guardada o si el atajo ya
  // empezó una partida, no sale (guiada.js lo decide).
  guiada?.mostrarSiToca()
  // Si cambia «menos movimiento» del teléfono con el juego
  // abierto, el aviso de Ajustes se actualiza al momento.
  window
    .matchMedia?.('(prefers-reduced-motion: reduce)')
    ?.addEventListener?.('change', applySettingsToUI)

  setGameInterval(setInterval(updateGameState, 1000))

  if ('serviceWorker' in navigator) {
    // Si ya había una versión anterior controlando la página y
    // entra una nueva (memoria subida de versión), recargar una
    // sola vez para jugar ya con la nueva entera, sin mezclar
    // archivos viejos y nuevos en la misma pantalla. En la
    // primera visita no hay controlador previo y no se recarga.
    const hadController = !!navigator.serviceWorker.controller
    let reloadingForUpdate = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloadingForUpdate) return
      reloadingForUpdate = true
      window.location.reload()
    })
    navigator.serviceWorker
      .register('./service-worker.js', { updateViaCache: 'none' })
      .then((registration) => registration.update())
      .catch((error) => console.warn('⚠️ Service Worker:', error))
  }
})

// Atajos de la app instalada (manifest): ?action=new&difficulty=hard
// Sin esto, el atajo abría el menú sin empezar partida ni aplicar
// la dificultad que promete.
function applyShortcutParams() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('action') !== 'new') return
  // La dificultad pedida se guarda ANTES de limpiar la URL:
  // si hay que preguntar por abandonar la partida en curso,
  // al confirmar la URL ya no la lleva y volver a leerla
  // dejaba el atajo sin empezar la partida prometida.
  const difficulty = params.get('difficulty')
  const startShortcutMatch = () => {
    if (['easy', 'medium', 'hard'].includes(difficulty)) {
      settings.difficulty = difficulty
      saveSettings()
      changeAIDifficulty(difficulty)
      applySettingsToUI()
    }
    startMatch('ai')
  }
  // Limpiar la URL para que recargar no empiece otra partida
  window.history.replaceState(null, '', window.location.pathname)
  // Si hay partida en curso, preguntar ANTES de tocar nada: la
  // dificultad está bloqueada durante la partida y antes el atajo
  // la cambiaba aunque luego se cancelara el abandono (tanda 4).
  // Cancelar no toca ni la partida ni la dificultad; solo tras
  // abandonar expresamente empieza la nueva, ya con la pedida.
  if (rulesLocked()) {
    askConfirm({
      title: t('confirmar.tituloAbandonar'),
      text: t('confirmar.abandonarYEmpezarOtra'),
      confirmText: t('confirmar.abandonarBoton'),
      onConfirm: () => {
        registrarAbandonoActual()
        clearGame()
        clearSavedGame(safeStorage())
        startShortcutMatch()
      }
    })
    return
  }
  startShortcutMatch()
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') persistSavedGame()
})

window.addEventListener('beforeunload', () => {
  persistSavedGame()
  detenerTemporizadoresPartida()
})

// Para depurar desde la consola
window.dominoGame = { getGameState, startMatch, showMenu }
