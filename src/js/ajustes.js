/* ============================================================
   ajustes.js — Ajustes guardados (0.40.0, tanda A)
   ------------------------------------------------------------
   Valores de fábrica, lectura con lista blanca y guardado en
   domino_settings_v1: la única fuente de ajustes, incluido el
   sonido (antes audio.js guardaba otra copia). Sacado de
   index.html sin cambiar el comportamiento.
   ============================================================ */
import { setIdioma, esIdiomaValido, detectarIdioma } from './i18n.js'

// ---------- Ajustes guardados ----------
export const DEFAULT_SETTINGS = {
  targetScore: 100,
  drawRule: 'untilPlayable',
  nextStarter: 'alternate',
  blockedScoring: 'opponentPoints',
  difficulty: 'medium',
  aiSpeed: 'normal',
  sound: true,
  music: false,
  // Volumen 0-100 (0.39.0); 50/70 son los valores que
  // ya usaba audio.js por dentro, para que nadie note
  // un cambio solo por estrenar los deslizadores.
  musicVolume: 50,
  sfxVolume: 70,
  musicAmbience: 'auto',
  tileTone: 'auto',
  drawTone: 'auto',
  shuffle: true,
  markLastTile: true,
  boardView: 'full',
  fullscreen: false,
  theme: 'clasico',
  navidadDesbloqueado: false,
  colorblind: false,
  tileStyle: 'clasicas',
  tileNumberSize: 1,
  avatar: 'estrella',
  // La primera vez se detecta el idioma del teléfono; si
  // no es uno de los seis, español. Luego manda lo guardado.
  language: detectarIdioma()
}

// Acceder a localStorage puede lanzar (cookies bloqueadas o el
// juego dentro de un iframe como el de itch.io): sin esta
// protección, persistSavedGame/loadSavedGame rompían el arranque
// antes de que save.js pudiera protegerse (auditoría tanda 4).
// Sin almacenamiento el juego funciona igual; solo no recuerda
// ajustes ni partida entre visitas.
export function safeStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadSettings() {
  try {
    const saved = JSON.parse(safeStorage()?.getItem('domino_settings_v1') || '{}')
    // Migración de sonido (0.40.0): antes el sonido se guardaba
    // también en domino_audio_settings (audio.js). Ahora la única
    // fuente es domino_settings_v1; la clave vieja se lee una sola
    // vez y solo para los campos que falten aquí, para que un
    // teléfono antiguo conserve interruptores y volúmenes. La
    // clave vieja ya no se escribe nunca más.
    try {
      const audioViejo = JSON.parse(
        safeStorage()?.getItem('domino_audio_settings') || 'null'
      )
      if (audioViejo && typeof audioViejo === 'object') {
        if (saved.sound === undefined && typeof audioViejo.sfxEnabled === 'boolean') {
          saved.sound = audioViejo.sfxEnabled
        }
        if (saved.music === undefined && typeof audioViejo.musicEnabled === 'boolean') {
          saved.music = audioViejo.musicEnabled
        }
        if (saved.musicVolume === undefined && Number.isFinite(audioViejo.musicVolume)) {
          saved.musicVolume = audioViejo.musicVolume * 100
        }
        if (saved.sfxVolume === undefined && Number.isFinite(audioViejo.sfxVolume)) {
          saved.sfxVolume = audioViejo.sfxVolume * 100
        }
        for (const campo of ['musicAmbience', 'tileTone', 'drawTone']) {
          if (saved[campo] === undefined && typeof audioViejo[campo] === 'string') {
            saved[campo] = audioViejo[campo]
          }
        }
      }
    } catch {}
    // Lista blanca: un valor guardado inválido (versión vieja o
    // manipulado) no debe dejar los selectores en blanco ni que
    // «Cómo se juega» diga una cosa y la lógica haga otra.
    const valid = {
      targetScore: [50, 100],
      drawRule: ['untilPlayable', 'oneAndPass'],
      nextStarter: ['alternate', 'winner'],
      blockedScoring: ['opponentPoints', 'difference'],
      difficulty: ['easy', 'medium', 'hard'],
      aiSpeed: ['normal', 'fast'],
      musicAmbience: ['auto', 'navidad', 'clasico', 'madera', 'oscuro', 'zoo', 'rock90', 'coches'],
      tileTone: ['auto', 'clasico', 'petru', 'sintetizados', 'madera', 'rock'],
      drawTone: ['auto', 'deslizar', 'madera', 'cascabel', 'noche', 'pua'],
      boardView: ['full', 'large'],
      theme: ['clasico', 'madera', 'oscuro', 'navidad', 'zoo', 'rock90', 'coches'],
      tileStyle: ['clasicas', 'solo-numeros', 'realistas'],
      tileNumberSize: [0.85, 1, 1.25],
      avatar: ['estrella', 'luna', 'sol', 'hoja', 'ola', 'rombo', 'corona', 'ficha', 'volante']
    }
    const clean = { ...DEFAULT_SETTINGS }
    for (const [key, allowed] of Object.entries(valid)) {
      if (allowed.includes(saved[key])) clean[key] = saved[key]
    }
    for (const key of ['musicVolume', 'sfxVolume']) {
      if (Number.isFinite(saved[key])) {
        clean[key] = Math.max(0, Math.min(100, Math.round(saved[key])))
      }
    }
    if (typeof saved.sound === 'boolean') clean.sound = saved.sound
    if (typeof saved.music === 'boolean') clean.music = saved.music
    if (typeof saved.shuffle === 'boolean') clean.shuffle = saved.shuffle
    if (typeof saved.markLastTile === 'boolean') clean.markLastTile = saved.markLastTile
    if (typeof saved.colorblind === 'boolean') clean.colorblind = saved.colorblind
    if (typeof saved.fullscreen === 'boolean') clean.fullscreen = saved.fullscreen
    if (typeof saved.navidadDesbloqueado === 'boolean') clean.navidadDesbloqueado = saved.navidadDesbloqueado
    // Migración (0.44.1): «Puntos y número» ya no existe; quien
    // lo tuviera guardado pasa a «Clásicas» (la lista blanca ya
    // lo deja en el valor de fábrica, esto lo dice en claro).
    if (saved.tileStyle === 'puntos-numero') clean.tileStyle = 'clasicas'
    // Sin desbloquear, el tema oculto no existe para el jugador.
    if (clean.theme === 'navidad' && !clean.navidadDesbloqueado) clean.theme = 'clasico'
    if (esIdiomaValido(saved.language)) clean.language = saved.language
    return clean
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export const settings = loadSettings()
// El idioma manda desde el arranque, antes de dibujar nada:
// ui.js y ai.js leen sus textos del motor de idiomas.
setIdioma(settings.language)

export function saveSettings() {
  try {
    safeStorage()?.setItem('domino_settings_v1', JSON.stringify(settings))
  } catch {}
}


export function rulesFromSettings() {
  return {
    targetScore: settings.targetScore,
    drawRule: settings.drawRule,
    nextStarter: settings.nextStarter,
    blockedScoring: settings.blockedScoring
  }
}
