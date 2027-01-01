/* ============================================================
   menu.js — Menú y ajustes en pantalla (0.40.0, tanda A)
   ------------------------------------------------------------
   Secciones Diseño / Inicio / Próximamente, panel de Ajustes,
   tema, idioma, controles bloqueados que explican por qué
   (toque o arrastre, 0.39.1) y aplicación del sonido.
   Sacado de index.html sin cambiar el comportamiento.
   ============================================================ */
import {
  getGameState, clearGame, changeAIDifficulty
} from './game.js'
import {
  updateUI, hideModal, showModal, setBoardView, setColorblindAid,
  setMarkLastTile, setTileStyle
} from './ui.js'
import { stopConfetti } from './confetti.js'
import { clearSavedGame } from './save.js'
import {
  cargarEstadisticas, borrarEstadisticas, resumenEstadisticas,
  htmlEstadisticas
} from './estadisticas.js'
import {
  t, setIdioma, cargarIdioma, aplicarTextos, rellenarSelectorIdioma
} from './i18n.js'
import { cargarTema } from './temas-carga.js'
import { settings, saveSettings, safeStorage } from './ajustes.js'
import {
  rulesLocked, names, announceTurnMessage, registrarAbandonoActual,
  startMatch, continueMatch, cancelShuffle, finishShuffle, shuffleToken,
  enterGame, maybeShowPassScreen, cancelAiSequence, cancelPendingEnd,
  aiReducedMotion, announceMachineTurn, showEndModal
} from './partida.js'

const $ = (id) => document.getElementById(id)

// ---------- Estado de pantalla ----------
export let screen = 'menu' // 'menu' | 'game'
export let audioManager = null
// Sonido de interfaz (0.30.11): mapa temático en audio.js.
export const sfx = (name) => { if (settings.sound) audioManager?.playSFX(name) }

// Primera partida guiada (guiada.js): se monta al arrancar
// y solo se enseña sola la primera vez, sobre el menú.
export let guiada = null

// ---------- Controles bloqueados que explican por qué (0.31.1) ----------
// Un control bloqueado por un motivo concreto ya no usa
// disabled (que no recibe toques ni foco): lleva
// aria-disabled, se puede enfocar y tocar, y al tocarlo un
// aviso claro dice por qué no se puede y qué hacer. La
// clave del motivo va en data-bloqueo y se traduce al
// mostrarlo, así sigue al idioma elegido.
let avisoBloqueoTimer = null
export function mostrarAvisoBloqueo(clave) {
  const aviso = $('avisoBloqueo')
  const texto = $('avisoBloqueoTexto')
  if (!aviso || !texto) return
  texto.textContent = t(clave)
  aviso.classList.remove('hidden')
  sfx('invalid')
  clearTimeout(avisoBloqueoTimer)
  avisoBloqueoTimer = setTimeout(
    () => aviso.classList.add('hidden'),
    7000
  )
}
export function marcarBloqueo(el, bloqueado, claveMotivo) {
  if (!el) return
  el.removeAttribute('disabled')
  if (bloqueado) {
    el.setAttribute('aria-disabled', 'true')
    el.classList.add('is-bloqueado')
    if (claveMotivo) el.dataset.bloqueo = claveMotivo
  } else {
    el.removeAttribute('aria-disabled')
    el.classList.remove('is-bloqueado')
    delete el.dataset.bloqueo
  }
}
function controlBloqueadoDe(evento) {
  const directo = evento.target.closest?.(
    '[aria-disabled="true"][data-bloqueo]'
  )
  if (directo) return directo
  // Tocar la etiqueta de un selector bloqueado también
  // debe explicar, no abrirlo.
  const etiqueta = evento.target.closest?.('label[for]')
  if (etiqueta) {
    const control = $(etiqueta.htmlFor)
    if (control?.getAttribute('aria-disabled') === 'true') return control
  }
  return null
}
export function bindControlesBloqueados() {
  // Toque o arrastre para desplazar el menú (0.39.1,
  // petición de Petru): al apoyar el dedo no se decide
  // nada. Si el dedo se mueve más de 10 px, o el
  // navegador cancela el puntero porque empieza el
  // desplazamiento, era un arrastre: el menú se mueve
  // (touch-action: pan-y en la tarjeta) y el clic que
  // pudiera llegar después se suprime, sin explicación
  // ni acción. Si se levanta casi en el mismo sitio,
  // era un toque y actúa como siempre. Solo en la
  // tarjeta del menú: arrastrar fichas en partida no
  // pasa por aquí.
  const UMBRAL_ARRASTRE_PX = 10
  let gestoMenu = null
  let suprimirClicHasta = 0
  let suprimirClicEn = null
  const controlMenuDe = (e) =>
    e.target.closest?.(
      '.menu-card button, .menu-card select, ' +
        '.menu-card label, .menu-card input[type="checkbox"]'
    )
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse') {
        // Con ratón no hay desplazamiento que distinguir:
        // el selector bloqueado explica sin abrirse.
        const bloqueado = controlBloqueadoDe(e)
        if (bloqueado && bloqueado.tagName === 'SELECT') {
          e.preventDefault()
          bloqueado.focus({ preventScroll: true })
          mostrarAvisoBloqueo(bloqueado.dataset.bloqueo)
          suprimirClicHasta = Date.now() + 800
          suprimirClicEn = bloqueado
        }
        return
      }
      const el = controlMenuDe(e)
      gestoMenu = el
        ? { id: e.pointerId, x: e.clientX, y: e.clientY, el, arrastrando: false }
        : null
    },
    true
  )
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!gestoMenu || e.pointerId !== gestoMenu.id) return
      if (
        Math.hypot(e.clientX - gestoMenu.x, e.clientY - gestoMenu.y) >
        UMBRAL_ARRASTRE_PX
      ) {
        gestoMenu.arrastrando = true
      }
    },
    true
  )
  const cerrarGestoMenu = (e, cancelado) => {
    if (!gestoMenu || e.pointerId !== gestoMenu.id) return
    const gesto = gestoMenu
    gestoMenu = null
    const lejos =
      Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) >
      UMBRAL_ARRASTRE_PX
    if (cancelado || gesto.arrastrando || lejos) {
      // Era desplazamiento: que ningún clic posterior
      // dispare el control donde empezó el dedo.
      suprimirClicHasta = Date.now() + 800
      suprimirClicEn = gesto.el
      return
    }
    // Toque de verdad sobre un selector bloqueado: la
    // explicación sale al levantar el dedo, no al
    // apoyarlo, y sin abrir su lista.
    const bloqueado = controlBloqueadoDe(e)
    if (bloqueado && bloqueado.tagName === 'SELECT') {
      e.preventDefault()
      bloqueado.focus({ preventScroll: true })
      mostrarAvisoBloqueo(bloqueado.dataset.bloqueo)
      suprimirClicHasta = Date.now() + 800
      suprimirClicEn = gesto.el
    }
  }
  document.addEventListener(
    'pointerup',
    (e) => cerrarGestoMenu(e, false),
    true
  )
  document.addEventListener(
    'pointercancel',
    (e) => cerrarGestoMenu(e, true),
    true
  )
  // En captura y antes que el resto: si el gesto era
  // arrastre, su clic no llega a ningún botón del menú,
  // bloqueado o normal.
  document.addEventListener(
    'click',
    (e) => {
      if (!suprimirClicEn || Date.now() > suprimirClicHasta) return
      const el = controlMenuDe(e)
      if (el !== suprimirClicEn && !suprimirClicEn.contains?.(e.target)) return
      suprimirClicEn = null
      e.preventDefault()
      e.stopPropagation()
    },
    true
  )
  // En captura: el aviso manda y el control no hace su
  // acción (ni abre su lista, si es un selector).
  document.addEventListener(
    'click',
    (e) => {
      const el = controlBloqueadoDe(e)
      if (!el) return
      e.preventDefault()
      e.stopPropagation()
      mostrarAvisoBloqueo(el.dataset.bloqueo)
    },
    true
  )
  document.addEventListener(
    'keydown',
    (e) => {
      const el = controlBloqueadoDe(e)
      if (!el || el.tagName !== 'SELECT') return
      if (e.key === 'Tab' || e.key === 'Escape') return
      e.preventDefault()
      mostrarAvisoBloqueo(el.dataset.bloqueo)
    },
    true
  )
  $('avisoBloqueoCerrar')?.addEventListener('click', () => {
    clearTimeout(avisoBloqueoTimer)
    $('avisoBloqueo')?.classList.add('hidden')
  })
}

// Pone el idioma elegido y repinta todo lo que lleva texto
// sin tocar la partida: menú, ajustes, cómo se juega y, si
// hay partida, la pantalla de juego con updateUI(). Vale en
// mitad de partida, como el sonido o el tema: no es una
// regla. El mensaje que ya estuviera en pantalla se queda
// como estaba; los mensajes nuevos ya salen en el idioma
// elegido. También guarda la elección (así la detección de
// la primera vez queda guardada y no se repite).
let idiomaPedido = 0
export async function applyLanguage(language) {
  // 0.41.0: el diccionario se trae solo la primera vez que
  // se elige ese idioma. Se espera a que llegue antes de
  // repintar, para no enseñar un instante en español; si se
  // cambia otra vez mientras tanto, manda la última elección
  // y esta llamada ya no pinta nada. Si no se pudo traer
  // (sin conexión y nunca abierto), se pinta en español de
  // reserva sin perder la elección guardada.
  const pedido = ++idiomaPedido
  await cargarIdioma(language)
  if (pedido !== idiomaPedido) return
  settings.language = setIdioma(language)
  saveSettings()
  document.title = t('app.titulo')
  const description = document.querySelector('meta[name="description"]')
  if (description) description.setAttribute('content', t('app.descripcion'))
  const appleTitle = document.querySelector(
    'meta[name="apple-mobile-web-app-title"]'
  )
  if (appleTitle) appleTitle.setAttribute('content', t('app.titulo'))
  const select = $('setLanguage')
  if (select) {
    if (!select.options.length) rellenarSelectorIdioma(select)
    select.value = settings.language
  }
  aplicarTextos()
  renderHowTo()
  if (!$('statsPanel').classList.contains('hidden')) renderStats()
  applySettingsToUI()
  refreshMenu()
  // La pantalla de juego se repinta si se está viendo. Si
  // estamos en el menú (también al arrancar con una partida
  // guardada), al continuar enterGame() la repinta ya en el
  // idioma nuevo; dibujarla oculta consumiría la animación
  // de entrada de la última ficha colocada o robada.
  if (screen === 'game' && getGameState()) {
    updateUI()
    // El mensaje de turno no se queda en el idioma anterior
    // ni diciendo que juega otro: se repone según a quién
    // le toque ahora (la salida ya la anuncia su mensaje).
    const estadoIdioma = getGameState()
    if (
      estadoIdioma.phase === 'playing' &&
      estadoIdioma.board.tiles.length > 0
    ) {
      if (!announceTurnMessage()) announceMachineTurn(estadoIdioma)
    }
  }
  // Si se está pasando el teléfono, su pantalla también
  // cambia de idioma sin enseñar ninguna ficha.
  if (!$('passScreen').classList.contains('hidden')) {
    maybeShowPassScreen()
  }
  // Y un cartel de fin de mano abierto se vuelve a enseñar
  // en el idioma nuevo (aplicarTextos le habría puesto el
  // título de relleno del HTML).
  if ($('modalOverlay').classList.contains('show')) {
    showEndModal()
  }
  // Y la guía de la primera partida, si está abierta.
  guiada?.refrescar()
}

// Ventana de confirmación propia del juego (0.26.2): nada de
// confirm nativo del navegador con el dominio en el título.
// Botones grandes, Escape/clic fuera/✕ cancelan y el foco va
// a Cancelar para no abandonar por un toque accidental.
export function askConfirm({ title, text, confirmText, onConfirm, icon = '🏳️' }) {
  // Preguntar antes de rendirse, reiniciar, abandonar o
  // borrar tiene su sonido serio; confirmar y cancelar,
  // los suyos (0.30.11).
  sfx('ask')
  showModal({
    title,
    icon,
    type: 'warning',
    body: `<p>${text}</p>`,
    buttons: [
      { text: t('confirmar.cancelar'), callback: () => sfx('cancel') },
      { text: confirmText, primary: true, callback: () => { sfx('confirmDanger'); onConfirm() } }
    ]
  })
  document.querySelector('#modalFooter .btn-secondary')?.focus()
}

// ---------- Menú ----------
// Enseña un panel bajando solo dentro de la tarjeta del
// menú. scrollIntoView también desplazaba la pantalla
// entera y la tarjeta quedaba rara (0.31.1).
function scrollPanelEnTarjeta(panel) {
  const tarjeta = document.querySelector('.menu-card')
  if (!tarjeta || !panel) return
  tarjeta.scrollTo({
    top: Math.max(0, panel.offsetTop - 8),
    behavior: 'smooth'
  })
}

export function bindMenu() {
  bindControlesBloqueados()
  document.querySelectorAll('.menu-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => mostrarSeccion(btn.dataset.seccion))
  })
  $('btnPlayAi').addEventListener('click', () => { sfx('start'); applyFullscreenPreference(); startMatch('ai') })
  $('btnPlayLocal').addEventListener('click', () => { sfx('start'); applyFullscreenPreference(); startMatch('local') })
  $('btnPlayPairs').addEventListener('click', () => { sfx('start'); applyFullscreenPreference(); startMatch('pairs') })
  $('btnPlayBlock').addEventListener('click', () => { sfx('start'); applyFullscreenPreference(); startMatch('block') })
  $('btnPlayBlockLocal').addEventListener('click', () => { sfx('start'); applyFullscreenPreference(); startMatch('block-local') })
  $('btnContinue').addEventListener('click', () => { sfx('start'); applyFullscreenPreference(); continueMatch() })
  $('btnSettings').addEventListener('click', () => {
    const panel = $('settingsPanel')
    panel.classList.toggle('hidden')
    $('btnSettings').setAttribute(
      'aria-expanded',
      String(!panel.classList.contains('hidden'))
    )
    sfx(panel.classList.contains('hidden') ? 'panelClose' : 'panelOpen')
    $('howtoPanel').classList.add('hidden')
    hideStatsPanel()
    refreshMenu()
    if (!panel.classList.contains('hidden')) {
      scrollPanelEnTarjeta(panel)
    }
  })
  $('btnHowTo').addEventListener('click', () => {
    renderHowTo()
    const panel = $('howtoPanel')
    panel.classList.toggle('hidden')
    sfx(panel.classList.contains('hidden') ? 'panelClose' : 'panelOpen')
    $('settingsPanel').classList.add('hidden')
    hideStatsPanel()
    if (!panel.classList.contains('hidden')) {
      scrollPanelEnTarjeta(panel)
    }
  })
  $('btnStats').addEventListener('click', () => {
    const panel = $('statsPanel')
    const abrir = panel.classList.contains('hidden')
    $('settingsPanel').classList.add('hidden')
    $('howtoPanel').classList.add('hidden')
    panel.classList.toggle('hidden', !abrir)
    sfx(abrir ? 'panelOpen' : 'panelClose')
    $('btnStats').setAttribute('aria-expanded', String(abrir))
    if (abrir) {
      renderStats()
      scrollPanelEnTarjeta(panel)
    }
  })
  $('btnDeleteStats').addEventListener('click', () => {
    askConfirm({
      title: t('estadisticas.borrarTitulo'),
      text: t('estadisticas.borrarTexto'),
      confirmText: t('estadisticas.borrarBoton'),
      icon: '🗑️',
      onConfirm: () => {
        // Solo su clave: ni la partida guardada ni ajustes.
        borrarEstadisticas(safeStorage())
        renderStats()
        $('statsLive').textContent = t('estadisticas.borradas')
        $('btnStats').focus()
      }
    })
  })
  $('btnVerGuiada').addEventListener('click', () => { sfx('panelOpen'); guiada?.abrir() })
  document.querySelectorAll('[data-ayuda]').forEach((btn) => {
    btn.addEventListener('click', () => { sfx('panelOpen'); openSettingHelp(btn.dataset.ayuda) })
  })
  $('btnAbandon').addEventListener('click', () => {
    askConfirm({
      title: t('confirmar.tituloAbandonar'),
      text: t('confirmar.abandonar'),
      confirmText: t('confirmar.abandonarBoton'),
      onConfirm: () => {
        registrarAbandonoActual()
        clearGame()
        clearSavedGame(safeStorage())
        refreshMenu()
      }
    })
  })

  // Dificultad desde el menú y desde Ajustes (sincronizadas)
  const onDifficulty = (value) => {
    if (rulesLocked()) {
      applySettingsToUI()
      return
    }
    settings.difficulty = value
    saveSettings()
    changeAIDifficulty(value)
    applySettingsToUI()
  }
  $('setDifficulty').addEventListener('change', (e) => onDifficulty(e.target.value))

  // Reglas
  document.querySelectorAll('[data-rule]').forEach((select) => {
    select.addEventListener('change', () => {
      if (rulesLocked()) {
        applySettingsToUI()
        return
      }
      const rule = select.dataset.rule
      settings[rule] = rule === 'targetScore' ? Number(select.value) : select.value
      saveSettings()
      renderHowTo()
    })
  })

  // Sonido: se puede cambiar siempre
  $('setSound').addEventListener('change', (e) => {
    settings.sound = e.target.checked
    saveSettings()
    applySound()
    if (settings.sound) sfx('soundOn')
  })

  // Música de fondo por tema: apagada por defecto,
  // cambiable siempre; sin sonido general no suena.
  $('setMusic').addEventListener('change', (e) => {
    settings.music = e.target.checked
    saveSettings()
    applyMusic()
    sfx(settings.music ? 'soundOn' : 'toggle')
  })

  // Volumen de la música: manda en vivo sobre el
  // bucle que suene y sobre las notas sintetizadas.
  $('setMusicVolume').addEventListener('input', (e) => {
    settings.musicVolume = Number(e.target.value)
    saveSettings()
    $('setMusicVolumeValor').textContent = settings.musicVolume + '%'
    audioManager?.setMusicVolume(settings.musicVolume / 100)
  })

  // Volumen de los efectos: al soltar el deslizador
  // suena un toque suave para juzgar el nivel.
  $('setSfxVolume').addEventListener('input', (e) => {
    settings.sfxVolume = Number(e.target.value)
    saveSettings()
    $('setSfxVolumeValor').textContent = settings.sfxVolume + '%'
    audioManager?.setSFXVolume(settings.sfxVolume / 100)
  })
  $('setSfxVolume').addEventListener('change', () => sfx('toggle'))

  // Ambiente musical fijado o automático según el tema.
  $('setMusicAmbience').addEventListener('change', (e) => {
    settings.musicAmbience = e.target.value
    saveSettings()
    applyMusic()
  })

  // Tono al colocar ficha, con escucha previa al elegir.
  $('setTileTone').addEventListener('change', (e) => {
    settings.tileTone = e.target.value
    saveSettings()
    if (audioManager) {
      audioManager.setTileTone(settings.tileTone)
      if (settings.sound) audioManager.previewTileTone()
    }
  })

  // Sonido al robar del pozo, con escucha previa al elegir.
  $('setDrawTone').addEventListener('change', (e) => {
    settings.drawTone = e.target.value
    saveSettings()
    if (audioManager) {
      audioManager.setDrawTone(settings.drawTone)
      if (settings.sound) audioManager.previewDrawSound()
    }
  })

  // Barajado animado: solo es una animación, cambiable siempre.
  // Si se apaga en mitad del barajado, este termina al momento.
  $('setShuffle').addEventListener('change', (e) => {
    settings.shuffle = e.target.checked
    saveSettings()
    if (!settings.shuffle) finishShuffle(shuffleToken)
  })

  // Marcar la última ficha jugada: pulso y marco suave.
  // Cambiable en mitad de partida: al apagarlo desaparecen
  // y al encenderlo vuelve el marco sobre la última ficha.
  $('setMarkLastTile').addEventListener('change', (e) => {
    settings.markLastTile = e.target.checked
    saveSettings()
    setMarkLastTile(settings.markLastTile)
    updateUI()
  })

  // Velocidad de la máquina: solo cambia el ritmo entre
  // turnos, así que se puede cambiar en mitad de partida y
  // manda ya en el siguiente turno máquina.
  $('setAiSpeed').addEventListener('change', (e) => {
    settings.aiSpeed = e.target.value === 'fast' ? 'fast' : 'normal'
    saveSettings()
    applySettingsToUI()
  })

  // Vista de la mesa: es solo cómo se ve, no una regla, así
  // que también se puede cambiar en mitad de la partida.
  $('setBoardView').addEventListener('change', (e) => {
    applyBoardView(e.target.value)
  })

  // Pantalla completa opcional: apagada por defecto y
  // cambiable siempre. El navegador solo la concede tras
  // un toque, así que se pide aquí y al empezar partida.
  $('setFullscreen').addEventListener('change', (e) => {
    settings.fullscreen = e.target.checked
    saveSettings()
    if (settings.fullscreen) applyFullscreenPreference()
    else exitFullscreen()
  })

  // Ayuda para daltonismo: solo cambia cómo se ve (símbolos
  // además de color), así que también se puede cambiar en
  // mitad de la partida.
  $('setColorblind').addEventListener('change', (e) => {
    applyColorblind(e.target.checked)
  })

  // Aspecto de las fichas: ajuste aparte de la ayuda para
  // daltonismo, también solo visual y cambiable en mitad de
  // partida. El tamaño del número solo se enseña con
  // «Solo números».
  $('setTileNumberSize').addEventListener('change', (e) => {
    applyTileStyle(settings.tileStyle, Number(e.target.value))
  })

  // Idioma: solo cambia los textos, así que también se
  // puede cambiar en mitad de la partida.
  $('setLanguage').addEventListener('change', (e) => {
    applyLanguage(e.target.value)
    refrescarTemaNavidad()
  })
  // Cada ajuste cambiado suena flojito, salvo los que ya
  // tienen escucha previa o su propio sonido (0.30.11).
  $('settingsPanel')?.addEventListener('change', (e) => {
    if (['setTileTone','setDrawTone','setSound','setMusic'].includes(e.target.id)) return
    sfx('tick')
  })
  $('btnSpecial')?.addEventListener('click', () => {
    sfx('panelOpen')
    $('specialCodeRow')?.classList.toggle('hidden')
    $('specialCode')?.focus()
  })
  $('btnSpecialOk')?.addEventListener('click', intentarDesbloqueo)
  $('specialCode')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') intentarDesbloqueo()
  })
}

// Pone el tema elegido y lo guarda. El tema manda desde el
// atributo data-theme del <html> y las variables de
// src/css/themes.css; no toca lógica ni reglas.
export function applyTheme(theme) {
  const temas = settings.navidadDesbloqueado
    ? ['clasico', 'madera', 'oscuro', 'navidad', 'zoo', 'rock90', 'coches']
    : ['clasico', 'madera', 'oscuro', 'zoo', 'rock90', 'coches']
  settings.theme = temas.includes(theme) ? theme : 'clasico'
  document.documentElement.dataset.theme = settings.theme
  applyThemeColor()
  saveSettings()
  // 0.41.0: arte y decoración de Navidad/Zoo/Rock se traen
  // solo al elegir el tema (y quedan en su caché para sin
  // conexión). El tema visual CSS ya está puesto; la
  // decoración aparece cuando llega. Si falla, el juego
  // sigue entero y se reintenta al volver a elegirlo.
  cargarTema(settings.theme).catch(() => {})
  // El ambiente musical sigue al tema visual.
  audioManager?.setMusicTheme(settings.theme)
  renderDiseno()
}

// La barra del navegador sigue al tema (antes se quedaba en el
// verde azulado antiguo, que ya no es ningún tema).
export function applyThemeColor() {
  const colors = { clasico: '#14532d', madera: '#3f2718', oscuro: '#0f172a', navidad: '#0b2e1a', zoo: '#14301f', rock90: '#171114', coches: '#33291f' }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', colors[settings.theme] || colors.clasico)
}

// Activa o apaga la ayuda para daltonismo y la guarda. El
// atributo data-colorblind del <html> manda en el CSS de
// símbolos que sustituyen al color. El número de las fichas
// ya no va aquí: es el ajuste «Aspecto de las fichas».
export function applyColorblind(on) {
  settings.colorblind = !!on
  document.documentElement.dataset.colorblind = settings.colorblind
    ? 'on'
    : 'off'
  setColorblindAid(settings.colorblind)
  saveSettings()
  const box = $('setColorblind')
  if (box) box.checked = settings.colorblind
  updateUI()
}

// Pone el aspecto de las fichas y el tamaño del número
// grande, y los guarda. setTileStyle hace que mesa y mano
// se redibujen con el aspecto elegido; la lista admite
// aspectos futuros sin rehacer el ajuste.
export function applyTileStyle(style, numberSize) {
  settings.tileStyle = ['clasicas', 'puntos-numero', 'solo-numeros', 'realistas'].includes(style)
    ? style
    : 'clasicas'
  settings.tileNumberSize = [0.85, 1, 1.25].includes(Number(numberSize))
    ? Number(numberSize)
    : 1
  setTileStyle(settings.tileStyle, settings.tileNumberSize)
  // «Realistas» trae sus caras solo al elegirlo (0.44.0);
  // mientras llegan se ven los puntos clásicos y al llegar
  // se repinta mesa y mano.
  if (settings.tileStyle === 'realistas' && !globalThis.FICHAS_REALISTAS) {
    cargarTema('realistas').then(() => { updateUI(); renderDiseno() }).catch(() => {})
  }
  saveSettings()
  const sizeSelect = $('setTileNumberSize')
  if (sizeSelect) sizeSelect.value = String(settings.tileNumberSize)
  const sizeRow = $('tileNumberSizeRow')
  if (sizeRow) {
    sizeRow.classList.toggle('hidden', settings.tileStyle !== 'solo-numeros')
  }
  updateUI()
  renderDiseno()
}

// ---------- Menú de tres secciones y Diseño (0.31.0) ----------
// Diseño, Inicio y Próximamente comparten tarjeta y barra
// inferior en vertical y en horizontal. En Diseño todo es
// gratis: fondos (los temas de siempre), aspecto de las
// fichas (el ajuste de siempre) y avatares dibujados por
// código que se ven junto a tu nombre en la partida.
const AVATARES = [
  { id: 'estrella', clave: 'ajustes.avatarEstrella', fondo: '#1d3557', dibujo: '<path d="M24 9l4.4 9.6 10.5 1.2-7.8 7.1 2.1 10.3L24 32l-9.2 5.2 2.1-10.3-7.8-7.1 10.5-1.2Z" fill="#f2c94c" stroke="#8a6d1a" stroke-width="1.4" stroke-linejoin="round"/>' },
  { id: 'luna', clave: 'ajustes.avatarLuna', fondo: '#2b2d5c', dibujo: '<path d="M31 8a15 15 0 1 0 9 24A17 17 0 0 1 31 8Z" fill="#ffe9a8"/><circle cx="36" cy="13" r="2" fill="#ffffff"/>' },
  { id: 'sol', clave: 'ajustes.avatarSol', fondo: '#7ec8e3', dibujo: '<g stroke="#e08a00" stroke-width="2.6" stroke-linecap="round"><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l3.5 3.5M33.5 33.5L37 37M37 11l-3.5 3.5M14.5 33.5L11 37"/></g><circle cx="24" cy="24" r="9" fill="#ffd93b" stroke="#e08a00" stroke-width="1.6"/>' },
  { id: 'hoja', clave: 'ajustes.avatarHoja', fondo: '#dff2e2', dibujo: '<path d="M38 10C24 12 13 20 12 34c-.2 3 1 4 4 4 13-1 21-12 22-28Z" fill="#2e9e5b"/><path d="M15 35C20 27 28 19 36 13" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round"/>' },
  { id: 'ola', clave: 'ajustes.avatarOla', fondo: '#dceffb', dibujo: '<path d="M6 30c6-9 12-9 18 0s12 9 18 0v8c-6 5-12 5-18 0s-12-5-18 0Z" fill="#2f7fc4"/><path d="M6 20c6-9 12-9 18 0s12 9 18 0" fill="none" stroke="#2f7fc4" stroke-width="3.4" stroke-linecap="round"/>' },
  { id: 'rombo', clave: 'ajustes.avatarRombo', fondo: '#efe3f7', dibujo: '<path d="M24 7l13 17-13 17L11 24Z" fill="#8e5bb5" stroke="#5b3580" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 7l6 17-6 17-6-17Z" fill="#b98ad9"/>' },
  { id: 'corona', clave: 'ajustes.avatarCorona', fondo: '#7a1f2b', dibujo: '<path d="M9 35l-2-17 10 8 7-13 7 13 10-8-2 17Z" fill="#f2c94c" stroke="#8a6d1a" stroke-width="1.5" stroke-linejoin="round"/><rect x="10" y="35" width="28" height="4.5" rx="2" fill="#e0a458"/>' },
  { id: 'ficha', clave: 'ajustes.avatarFicha', fondo: '#17663c', dibujo: '<rect x="16" y="6" width="16" height="36" rx="3.5" fill="#fff8e7" stroke="#26302b" stroke-width="1.6"/><line x1="18.5" y1="24" x2="29.5" y2="24" stroke="#26302b" stroke-width="1.4"/><circle cx="20.5" cy="13" r="2.2" fill="#26302b"/><circle cx="27.5" cy="13" r="2.2" fill="#26302b"/><circle cx="24" cy="33" r="2.4" fill="#c0272d"/>' },
  { id: 'volante', clave: 'ajustes.avatarVolante', fondo: '#7d1f26', img: 'data:image/webp;base64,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' }
]

function avatarSvg(id) {
  const avatar = AVATARES.find((a) => a.id === id) || AVATARES[0]
  // Avatar con ilustración (volante del dos caballos, 0.43.0):
  // imagen pequeña incrustada, circular como los demás.
  if (avatar.img) {
    return `<img class="avatar-img" alt="" draggable="false" src="${avatar.img}">`
  }
  return (
    '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    `<circle cx="24" cy="24" r="23" fill="${avatar.fondo}"/>` +
    avatar.dibujo +
    '</svg>'
  )
}

function pintarAvatar() {
  const hueco = $('playerAvatar')
  if (hueco) hueco.innerHTML = avatarSvg(settings.avatar)
}

function aplicarAvatar(id) {
  if (!AVATARES.some((a) => a.id === id)) return
  settings.avatar = id
  saveSettings()
  pintarAvatar()
  renderDiseno()
}

export function mostrarSeccion(nombre, sinSonido) {
  const secciones = {
    diseno: 'seccionDiseno',
    inicio: 'seccionInicio',
    proximamente: 'seccionProximamente'
  }
  if (!secciones[nombre]) nombre = 'inicio'
  for (const [clave, id] of Object.entries(secciones)) {
    $(id)?.classList.toggle('hidden', clave !== nombre)
  }
  document.querySelectorAll('.menu-nav-btn').forEach((btn) => {
    const activa = btn.dataset.seccion === nombre
    btn.classList.toggle('is-activa', activa)
    btn.setAttribute('aria-pressed', String(activa))
    if (activa) btn.setAttribute('aria-current', 'page')
    else btn.removeAttribute('aria-current')
  })
  if (!sinSonido) sfx('panelOpen')
  document.querySelector('.menu-card')?.scrollTo({ top: 0 })
}

// Rellena fondos, fichas y avatares con la elección actual
// marcada (borde, ✓ y aria-pressed: no solo color). Se
// repinta al cambiar idioma, tema, aspecto o avatar.
export function renderDiseno() {
  // Al repintar (cambiar fondo, aspecto o avatar) la
  // tarjeta no debe saltar ni perder el foco del botón
  // tocado: se guarda el desplazamiento y, si el foco
  // estaba en una opción, vuelve a la opción elegida.
  const tarjeta = document.querySelector('.menu-card')
  const desplazamiento = tarjeta?.scrollTop || 0
  const focoEnDiseno = !!document.activeElement?.closest?.(
    '#seccionDiseno .diseno-opcion'
  )
  const fondos = $('opcionesFondo')
  const fichas = $('opcionesFicha')
  const avatares = $('opcionesAvatar')
  if (!fondos || !fichas || !avatares) return
  const boton = (clase, elegido, etiqueta, interior) =>
    `<button type="button" class="diseno-opcion ${clase}${elegido ? ' is-elegida' : ''}" aria-pressed="${elegido}" aria-label="${etiqueta}">${interior}<span class="diseno-nombre">${etiqueta}</span>${elegido ? '<span class="diseno-marca" aria-hidden="true">✓</span>' : ''}</button>`
  const temas = [
    ['clasico', 'ajustes.temaClasico'],
    ['madera', 'ajustes.temaMadera'],
    ['oscuro', 'ajustes.temaOscuro'],
    ['zoo', 'ajustes.temaZoo'],
    ['rock90', 'ajustes.temaRock90'],
    ['coches', 'ajustes.temaCoches'],
  ]
  if (settings.navidadDesbloqueado) temas.push(['navidad', 'ajustes.temaNavidad'])
  fondos.innerHTML = temas
    .map(([valor, clave]) =>
      boton(
        'diseno-fondo',
        settings.theme === valor,
        t(clave),
        `<span class="diseno-muestra fondo-${valor}" aria-hidden="true"><span class="fondo-ficha"></span></span>`
      ).replace('<button ', `<button data-fondo="${valor}" `)
    )
    .join('')
  fondos.querySelectorAll('[data-fondo]').forEach((btn) =>
    btn.addEventListener('click', () => { sfx('tick'); applyTheme(btn.dataset.fondo) })
  )
  const aspectos = [
    ['clasicas', 'ajustes.aspectoClasicas', '● ●'],
    ['puntos-numero', 'ajustes.aspectoPuntosNumero', '● 6'],
    ['solo-numeros', 'ajustes.aspectoSoloNumeros', '6 · 3'],
    ['realistas', 'ajustes.aspectoRealistas', '▭']
  ]
  fichas.innerHTML = aspectos
    .map(([valor, clave, muestra]) =>
      boton(
        'diseno-ficha-opcion',
        settings.tileStyle === valor,
        t(clave),
        `<span class="ficha-muestra" aria-hidden="true">${muestra}</span>`
      ).replace('<button ', `<button data-aspecto="${valor}" `)
    )
    .join('')
  fichas.querySelectorAll('[data-aspecto]').forEach((btn) =>
    btn.addEventListener('click', () => {
      sfx('tick')
      applyTileStyle(btn.dataset.aspecto, settings.tileNumberSize)
    })
  )
  avatares.innerHTML = AVATARES.map((avatar) =>
    boton(
      'diseno-avatar-opcion',
      settings.avatar === avatar.id,
      t('ajustes.avatarEtiqueta', { nombre: t(avatar.clave) }),
      `<span class="avatar-muestra" aria-hidden="true">${avatarSvg(avatar.id)}</span>`
    )
      .replace('<button ', `<button data-avatar="${avatar.id}" `)
      .replace(
        `<span class="diseno-nombre">${t('ajustes.avatarEtiqueta', { nombre: t(avatar.clave) })}</span>`,
        `<span class="diseno-nombre">${t(avatar.clave)}</span>`
      )
  ).join('')
  avatares.querySelectorAll('[data-avatar]').forEach((btn) =>
    btn.addEventListener('click', () => { sfx('tick'); aplicarAvatar(btn.dataset.avatar) })
  )
  pintarAvatar()
  if (tarjeta) tarjeta.scrollTop = desplazamiento
  if (focoEnDiseno) {
    document
      .querySelector('#seccionDiseno .diseno-opcion.is-elegida')
      ?.focus({ preventScroll: true })
    if (tarjeta) tarjeta.scrollTop = desplazamiento
  }
}

// Tema oculto tras código (cerradura de juguete, idea de
// Petru): sin desbloquear no aparece en el selector ni se
// anuncia; al acertar queda guardado en el aparato.
function refrescarTemaNavidad() {
  // El fondo Navidad aparece en Diseño al desbloquearlo;
  // en Ajustes solo queda el botón del código mientras
  // no esté desbloqueado.
  $('specialRow')?.classList.toggle('hidden', settings.navidadDesbloqueado)
  renderDiseno()
}

function intentarDesbloqueo() {
  const input = $('specialCode')
  const msg = $('specialMsg')
  const codigo = (input?.value || '').trim().toUpperCase()
  msg?.classList.remove('hidden')
  if (codigo === 'NAVIDAD2026') {
    settings.navidadDesbloqueado = true
    saveSettings()
    refrescarTemaNavidad()
    applyTheme('navidad')
    if (msg) msg.textContent = t('ajustes.codigoCorrecto')
    sfx('unlock')
    $('specialCodeRow')?.classList.add('hidden')
  } else if (msg) {
    msg.textContent = t('ajustes.codigoIncorrecto')
    sfx('invalid')
  }
}

export function applySettingsToUI() {
  $('setTargetScore').value = String(settings.targetScore)
  $('setDrawRule').value = settings.drawRule
  $('setNextStarter').value = settings.nextStarter
  $('setBlockedScoring').value = settings.blockedScoring
  $('setDifficulty').value = settings.difficulty
  $('setAiSpeed').value = settings.aiSpeed
  $('setSound').checked = settings.sound
  $('setMusic').checked = settings.music
  $('setMusicVolume').value = String(settings.musicVolume)
  $('setMusicVolumeValor').textContent = settings.musicVolume + '%'
  $('setSfxVolume').value = String(settings.sfxVolume)
  $('setSfxVolumeValor').textContent = settings.sfxVolume + '%'
  $('setMusicAmbience').value = settings.musicAmbience
  $('setTileTone').value = settings.tileTone
  $('setDrawTone').value = settings.drawTone
  $('setShuffle').checked = settings.shuffle
  // El interruptor refleja el valor guardado real; si el
  // teléfono pide menos movimiento, el aviso lo dice claro
  // para que no parezca activado sin verse (0.26.3).
  $('shuffleReducedMotionNote')?.classList.toggle(
    'hidden',
    !aiReducedMotion()
  )
  $('setMarkLastTile').checked = settings.markLastTile
  setMarkLastTile(settings.markLastTile)
  $('setColorblind').checked = settings.colorblind
  document.documentElement.dataset.colorblind = settings.colorblind
    ? 'on'
    : 'off'
  setColorblindAid(settings.colorblind)
  $('setTileNumberSize').value = String(settings.tileNumberSize)
  $('tileNumberSizeRow').classList.toggle(
    'hidden',
    settings.tileStyle !== 'solo-numeros'
  )
  setTileStyle(settings.tileStyle, settings.tileNumberSize)
  $('setBoardView').value = settings.boardView
  setBoardView(settings.boardView)
  $('setFullscreen').checked = settings.fullscreen
  document.documentElement.dataset.theme = settings.theme
  applyThemeColor()
  refrescarTemaNavidad()
  const languageSelect = $('setLanguage')
  if (languageSelect && languageSelect.options.length) {
    languageSelect.value = settings.language
  }
  renderDiseno()
}

function hideStatsPanel() {
  $('statsPanel').classList.add('hidden')
  $('btnStats').setAttribute('aria-expanded', 'false')
}

export function renderStats() {
  const datos = cargarEstadisticas(safeStorage())
  $('statsContent').innerHTML = htmlEstadisticas(datos, {
    t,
    idioma: settings.language
  })
  $('statsLive').textContent = ''
  $('btnDeleteStats').classList.toggle(
    'hidden',
    resumenEstadisticas(datos).vacio
  )
}

export function refreshMenu() {
  const locked = rulesLocked()
  const state = getGameState()

  // Una partida ya ganada no se continúa (igual que el guardado,
  // que se borra al llegar a la meta): antes el menú la ofrecía
  // en la misma sesión aunque al reabrir ya no saliera (tanda 4).
  const continuable = !!state && !state.matchWinner
  $('btnContinue').classList.toggle('hidden', !continuable)
  if (continuable) {
    const n = names(state)
    $('btnContinue').textContent = t(
      state.phase === 'finished'
        ? 'menu.siguienteManoDetalle'
        : 'menu.continuarDetalle',
      {
      mano: state.phase === 'finished' ? state.round + 1 : state.round,
      jugador: n.sidePlayer || n.player,
      puntosJugador: state.playerScore,
      oponente: n.sideOpponent || n.opponent,
      puntosOponente: state.opponentScore
      }
    )
  }
  $('btnAbandon').classList.toggle('hidden', !locked)
  $('settingsLockNote').textContent = locked
    ? t('ajustes.notaBloqueadas')
    : t('ajustes.notaProximaPartida')

  document
    .querySelectorAll('[data-rule]')
    .forEach((sel) => marcarBloqueo(sel, locked, 'ajustes.bloqueoRegla'))
  marcarBloqueo($('setDifficulty'), locked, 'ajustes.bloqueoDificultad')
}

// Leyenda de la ayuda para daltonismo, dibujada como se ve
// en el juego (0.26.5). La usan el botón ? de Ajustes y la
// sección de Accesibilidad de «Cómo se juega».
function legendDaltonismoHtml() {
  const fila = (simbolo, texto) =>
    `<li class="legend-row"><span class="legend-symbol" aria-hidden="true">${simbolo}</span><span>${texto}</span></li>`
  return (
    `<p>${t('ajustes.leyendaDaltonismoIntro')}</p><ul class="legend-list">` +
    fila('<span class="legend-badge-check">✓</span>', t('ajustes.leyendaJugable')) +
    fila(
      '<span class="legend-end legend-end-left">●</span><span class="legend-slot legend-slot-solid"></span>',
      t('ajustes.leyendaExtremoIzquierdo')
    ) +
    fila(
      '<span class="legend-end legend-end-right">▲</span><span class="legend-slot legend-slot-dashed"></span>',
      t('ajustes.leyendaExtremoDerecho')
    ) +
    fila('<span class="legend-last-tile"></span>', t('ajustes.leyendaUltimaFicha')) +
    fila('<span class="legend-slot legend-slot-solid"></span>', t('ajustes.leyendaHueco')) +
    '</ul>'
  )
}

// Botones ? de Ajustes: patrón reutilizable (data-ayuda).
// Hoy solo la leyenda de daltonismo; mañana, otros ajustes.
const AYUDAS_AJUSTES = {
  daltonismo: () => ({
    title: t('ajustes.leyendaDaltonismoTitulo'),
    body: legendDaltonismoHtml()
  })
}
function openSettingHelp(clave) {
  const ayuda = AYUDAS_AJUSTES[clave]
  if (!ayuda) return
  const { title, body } = ayuda()
  showModal({
    title,
    icon: '❓',
    type: 'info',
    body,
    buttons: [{ text: t('modal.cerrar'), primary: true, callback: () => sfx('panelClose') }]
  })
  $('modalClose')?.focus()
}

// Secciones abiertas de «Cómo se juega»: «Lo básico» al
// entrar y las que Petru abra, sin perderlas al cambiar
// de idioma o reabrir el panel en la misma visita.
const howtoOpen = new Set(['basico'])

export function renderHowTo() {
  const drawText =
    settings.drawRule === 'untilPlayable'
      ? t('como.roboHastaPoderJugar')
      : t('como.roboUnaYPasar')
  const starterText =
    settings.nextStarter === 'alternate'
      ? t('como.salidaAlterna')
      : t('como.salidaGanador')
  const blockedText =
    settings.blockedScoring === 'opponentPoints'
      ? t('como.cierrePuntosRival')
      : t('como.cierreDiferencia')

  // Por secciones (0.26.5, idea de Petru): el jugador
  // normal lee «Lo básico» y ya está; el resto, solo si
  // lo busca. Mismos textos de siempre, reorganizados.
  const sections = [
    {
      id: 'basico',
      title: t('como.seccionBasico'),
      lines: [
        t('como.fichas'),
        t('como.salida', { salidaSiguientes: starterText }),
        t('como.colocar'),
        t('como.obligadoJugar'),
        drawText,
        t('como.robar'),
        t('como.dominar'),
        t('como.cierre', { puntuacionCierre: blockedText }),
        t('como.serpiente'),
        t('como.meta', { meta: settings.targetScore })
      ]
    },
    {
      id: 'modos',
      title: t('como.seccionModos'),
      lines: [
        t('como.modoIndividual'),
        t('como.parejas'),
        t('como.block'),
        t('como.modoLocal')
      ]
    },
    {
      id: 'accesibilidad',
      title: t('como.seccionAccesibilidad'),
      lines: [t('como.daltonismo'), t('como.aspectoFichas'), t('como.lectorPantalla')],
      extra: legendDaltonismoHtml()
    },
    {
      id: 'ajustes',
      title: t('como.seccionAjustes'),
      lines: [
        t('como.vistaMesa'),
        t('como.tema'),
        t('como.barajado'),
        t('como.ultimaFicha'),
        t('como.velocidadMaquina'),
        t('como.guardado')
      ]
    }
  ]

  $('howtoText').innerHTML = sections
    .map((sec) => {
      const open = howtoOpen.has(sec.id)
      return (
        `<div class="howto-section">` +
        `<h3 class="howto-heading"><button type="button" class="howto-toggle" ` +
        `data-howto-section="${sec.id}" aria-expanded="${open}" ` +
        `aria-controls="howtoBody-${sec.id}" id="howtoHead-${sec.id}">` +
        `<span>${sec.title}</span><span class="howto-chevron" aria-hidden="true">${open ? '▾' : '▸'}</span>` +
        `</button></h3>` +
        `<div class="howto-body${open ? '' : ' hidden'}" id="howtoBody-${sec.id}" ` +
        `role="region" aria-labelledby="howtoHead-${sec.id}">` +
        '<ul>' +
        sec.lines.map((line) => `<li>${line}</li>`).join('') +
        '</ul>' +
        (sec.extra || '') +
        '</div></div>'
      )
    })
    .join('')

  document.querySelectorAll('[data-howto-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx(howtoOpen.has(btn.dataset.howtoSection) ? 'panelClose' : 'panelOpen')
      const id = btn.dataset.howtoSection
      if (howtoOpen.has(id)) howtoOpen.delete(id)
      else howtoOpen.add(id)
      renderHowTo()
      document
        .querySelector(`[data-howto-section="${id}"]`)
        ?.focus({ preventScroll: true })
    })
  })
}

export function showMenu(conSonido) {
  if (conSonido === true) sfx('menu')
  cancelPendingEnd(false)
  cancelShuffle()
  stopConfetti()
  screen = 'menu'
  cancelAiSequence()
  hideModal()
  $('passScreen').classList.add('hidden')
  $('gameContainer').classList.add('hidden')
  $('menuScreen').classList.remove('hidden')
  mostrarSeccion('inicio', true)
  refreshMenu()
}

// Pantalla completa (0.30.12): preferencia guardada,
// apagada por defecto. Sin soporte o sin gesto del
// usuario, el navegador la rechaza y el juego sigue igual.
export function applyFullscreenPreference() {
  if (!settings.fullscreen || document.fullscreenElement) return
  const root = document.documentElement
  try {
    const request = root.requestFullscreen?.({ navigationUI: 'hide' })
    request?.catch?.(() => {
      try { root.requestFullscreen?.()?.catch?.(() => {}) } catch {}
    })
  } catch {
    try { root.requestFullscreen?.()?.catch?.(() => {}) } catch {}
  }
}

export function exitFullscreen() {
  if (!document.fullscreenElement) return
  try { document.exitFullscreen?.()?.catch?.(() => {}) } catch {}
}


// Cambia la vista de la mesa y la guarda. Vale en mitad de la
// partida: no toca reglas ni marcador, solo cómo se dibuja.
export function applyBoardView(view) {
  settings.boardView = view === 'large' ? 'large' : 'full'
  saveSettings()
  applySettingsToUI()
  updateUI()
}

export function applySound() {
  if (audioManager) {
    audioManager.sfxEnabled = settings.sound
    audioManager.setSFXVolume(settings.sfxVolume / 100)
  }
  // Sin sonido general tampoco hay música.
  applyMusic()
}

// Música de fondo (0.30.7): ambiente suave distinto por
// tema, apagada por defecto. Solo suena con el sonido
// general activado y la pestaña visible; audio.js la
// pausa sola al ocultarse la pestaña.
export function applyMusic() {
  if (!audioManager) return
  audioManager.setMusicVolume(settings.musicVolume / 100)
  audioManager.setMusicAmbience(settings.musicAmbience)
  audioManager.setTileTone(settings.tileTone)
  audioManager.setDrawTone(settings.drawTone)
  audioManager.musicEnabled = settings.music && settings.sound
  if (audioManager.musicEnabled) {
    audioManager.startMusic(settings.theme)
  } else {
    audioManager.stopMusic()
  }
}

// Estado compartido: la pantalla actual y el gestor de audio
// viven aquí porque el menú y los ajustes los aplican; partida.js
// los lee y app.js los crea al arrancar.
export function setScreen(valor) { screen = valor }
export function setAudioManager(valor) { audioManager = valor }
export function setGuiada(valor) { guiada = valor }
