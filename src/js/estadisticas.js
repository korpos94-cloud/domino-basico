/**
 * Estadísticas e historial locales del dominó.
 *
 * Todo vive solo en este teléfono (localStorage, clave propia
 * `domino_estadisticas_v1`): no se envía nada a ningún servidor
 * y borrarlas no toca la partida guardada ni los ajustes, que
 * viven en claves distintas.
 *
 * Qué se cuenta, por modo y —en los modos con máquina— también
 * por dificultad (ai/pairs/block × easy/medium/hard; local y
 * block-local no tienen dificultad):
 *   - partidas terminadas, ganadas y perdidas,
 *   - partidas abandonadas (rendirse, abandonar o reiniciar a
 *     mitad): NO son victoria de nadie y cortan la racha,
 *   - racha actual de victorias y mejor racha,
 *   - manos ganadas/perdidas y puntos a favor/en contra
 *     (en una abandonada cuentan las manos y puntos que ya
 *     había, porque se jugaron de verdad).
 * El punto de vista es siempre el lado «player»: tú contra la
 * máquina, tu pareja en parejas y Jugador 1 en local.
 *
 * Cada partida lleva un `matchId` único (game.js lo crea al
 * empezar y save.js lo conserva al continuar). Registrar es
 * idempotente: si ese matchId ya está en `registrados`, no se
 * vuelve a contar, aunque el cartel de fin se enseñe varias
 * veces, se recargue la página o se llame dos veces seguidas.
 * Una partida sin ninguna jugada (mesa vacía, marcador a cero,
 * primera mano) no se cuenta como abandonada si se abandona:
 * abrir y salir no ensucia las estadísticas.
 *
 * Como save.js, ninguna función rompe si el almacenamiento no
 * está disponible (iframe, cookies bloqueadas): se devuelve
 * vacío/false y el juego sigue igual.
 *
 * @module Estadisticas
 */

export const ESTADISTICAS_KEY = "domino_estadisticas_v1";
export const ESTADISTICAS_VERSION = 1;
export const LIMITE_HISTORIAL = 30;
// Marcas de partidas ya contadas que se recuerdan para no
// contar dos veces; de sobra para cualquier recarga.
const LIMITE_REGISTRADOS = 200;

export const MODOS = ["ai", "local", "pairs", "block", "block-local"];
export const MODOS_CON_MAQUINA = ["ai", "pairs", "block"];
export const DIFICULTADES = ["easy", "medium", "hard"];
export const RESULTADOS = ["victoria", "derrota", "abandonada"];

function esEnteroNoNegativo(valor) {
  return Number.isInteger(valor) && valor >= 0;
}

function enteroSeguro(valor) {
  return esEnteroNoNegativo(valor) ? valor : 0;
}

function categoriaVacia() {
  return {
    jugadas: 0, // terminadas: ganadas + perdidas
    ganadas: 0,
    perdidas: 0,
    abandonadas: 0,
    rachaActual: 0,
    mejorRacha: 0,
    manosGanadas: 0,
    manosPerdidas: 0,
    puntosFavor: 0,
    puntosContra: 0,
  };
}

export function estadisticasVacias() {
  return {
    version: ESTADISTICAS_VERSION,
    categorias: {},
    historial: [],
    registrados: [],
  };
}

/**
 * Clave de categoría: 'ai:medium', 'pairs:hard', 'block:easy',
 * 'local', 'block-local'. Dificultad desconocida en un modo con
 * máquina cae a 'medium' (la de por defecto del juego).
 */
export function claveCategoria(mode, difficulty) {
  if (!MODOS_CON_MAQUINA.includes(mode)) return mode;
  const dif = DIFICULTADES.includes(difficulty) ? difficulty : "medium";
  return `${mode}:${dif}`;
}

function limpiarCategoria(bruta) {
  const limpia = categoriaVacia();
  if (!bruta || typeof bruta !== "object") return limpia;
  for (const campo of Object.keys(limpia)) {
    limpia[campo] = enteroSeguro(bruta[campo]);
  }
  // Coherencia mínima ante datos manipulados o de otra versión.
  limpia.jugadas = limpia.ganadas + limpia.perdidas;
  if (limpia.mejorRacha < limpia.rachaActual) {
    limpia.mejorRacha = limpia.rachaActual;
  }
  return limpia;
}

function limpiarEntradaHistorial(bruta) {
  if (!bruta || typeof bruta !== "object") return null;
  if (!MODOS.includes(bruta.mode)) return null;
  if (!RESULTADOS.includes(bruta.resultado)) return null;
  const fecha = new Date(bruta.fecha);
  if (Number.isNaN(fecha.getTime())) return null;
  return {
    id: typeof bruta.id === "string" ? bruta.id.slice(0, 80) : "",
    fecha: fecha.toISOString(),
    mode: bruta.mode,
    difficulty: MODOS_CON_MAQUINA.includes(bruta.mode)
      ? DIFICULTADES.includes(bruta.difficulty)
        ? bruta.difficulty
        : "medium"
      : null,
    resultado: bruta.resultado,
    playerScore: enteroSeguro(bruta.playerScore),
    opponentScore: enteroSeguro(bruta.opponentScore),
    playerWins: enteroSeguro(bruta.playerWins),
    opponentWins: enteroSeguro(bruta.opponentWins),
  };
}

/** Datos guardados (objeto ya parseado) -> datos limpios. */
export function limpiarEstadisticas(brutas) {
  const limpias = estadisticasVacias();
  if (!brutas || typeof brutas !== "object") return limpias;
  if (brutas.version !== ESTADISTICAS_VERSION) return limpias;

  if (brutas.categorias && typeof brutas.categorias === "object") {
    for (const mode of MODOS) {
      const claves = MODOS_CON_MAQUINA.includes(mode)
        ? DIFICULTADES.map((dif) => `${mode}:${dif}`)
        : [mode];
      for (const clave of claves) {
        if (brutas.categorias[clave] !== undefined) {
          limpias.categorias[clave] = limpiarCategoria(
            brutas.categorias[clave]
          );
        }
      }
    }
  }

  if (Array.isArray(brutas.historial)) {
    const vistos = new Set();
    for (const entradaBruta of brutas.historial) {
      const entrada = limpiarEntradaHistorial(entradaBruta);
      if (!entrada) continue;
      if (entrada.id && vistos.has(entrada.id)) continue;
      if (entrada.id) vistos.add(entrada.id);
      limpias.historial.push(entrada);
      if (limpias.historial.length >= LIMITE_HISTORIAL) break;
    }
  }

  if (Array.isArray(brutas.registrados)) {
    const vistos = new Set();
    for (const id of brutas.registrados) {
      if (typeof id !== "string" || !id || vistos.has(id)) continue;
      vistos.add(id);
      limpias.registrados.push(id.slice(0, 80));
      if (limpias.registrados.length >= LIMITE_REGISTRADOS) break;
    }
  }
  // Las del historial también cuentan como ya registradas.
  for (const entrada of limpias.historial) {
    if (entrada.id && !limpias.registrados.includes(entrada.id)) {
      limpias.registrados.push(entrada.id);
    }
  }
  limpias.registrados = limpias.registrados.slice(-LIMITE_REGISTRADOS);
  return limpias;
}

export function cargarEstadisticas(storage) {
  try {
    const texto = storage?.getItem(ESTADISTICAS_KEY);
    if (!texto) return estadisticasVacias();
    return limpiarEstadisticas(JSON.parse(texto));
  } catch {
    return estadisticasVacias();
  }
}

function guardarEstadisticas(storage, datos) {
  try {
    storage.setItem(ESTADISTICAS_KEY, JSON.stringify(datos));
    return true;
  } catch {
    return false;
  }
}

/**
 * Borra SOLO las estadísticas y el historial. La partida
 * guardada y los ajustes viven en otras claves y no se tocan.
 */
export function borrarEstadisticas(storage) {
  try {
    storage.removeItem(ESTADISTICAS_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Registra el resultado de una partida, una sola vez por
 * matchId. Devuelve { registrado, motivo } sin lanzar nunca:
 * motivo 'ok' | 'ya-registrada' | 'datos-no-validos' |
 * 'sin-almacenamiento'.
 */
export function registrarResultado(storage, resultado) {
  if (!storage) return { registrado: false, motivo: "sin-almacenamiento" };
  const {
    matchId,
    mode,
    difficulty,
    resultado: desenlace,
    playerScore,
    opponentScore,
    playerWins,
    opponentWins,
    fecha,
  } = resultado || {};
  if (
    typeof matchId !== "string" ||
    !matchId ||
    !MODOS.includes(mode) ||
    !RESULTADOS.includes(desenlace)
  ) {
    return { registrado: false, motivo: "datos-no-validos" };
  }

  const datos = cargarEstadisticas(storage);
  if (datos.registrados.includes(matchId)) {
    return { registrado: false, motivo: "ya-registrada" };
  }

  const clave = claveCategoria(mode, difficulty);
  const categoria = datos.categorias[clave] || categoriaVacia();
  if (desenlace === "victoria") {
    categoria.ganadas += 1;
    categoria.rachaActual += 1;
    categoria.mejorRacha = Math.max(
      categoria.mejorRacha,
      categoria.rachaActual
    );
  } else if (desenlace === "derrota") {
    categoria.perdidas += 1;
    categoria.rachaActual = 0;
  } else {
    // Abandonada: no es victoria de nadie y corta la racha.
    categoria.abandonadas += 1;
    categoria.rachaActual = 0;
  }
  categoria.jugadas = categoria.ganadas + categoria.perdidas;
  categoria.manosGanadas += enteroSeguro(playerWins);
  categoria.manosPerdidas += enteroSeguro(opponentWins);
  categoria.puntosFavor += enteroSeguro(playerScore);
  categoria.puntosContra += enteroSeguro(opponentScore);
  datos.categorias[clave] = categoria;

  const fechaValida = fecha ? new Date(fecha) : new Date();
  datos.historial.unshift({
    id: matchId,
    fecha: Number.isNaN(fechaValida.getTime())
      ? new Date().toISOString()
      : fechaValida.toISOString(),
    mode,
    difficulty: MODOS_CON_MAQUINA.includes(mode)
      ? DIFICULTADES.includes(difficulty)
        ? difficulty
        : "medium"
      : null,
    resultado: desenlace,
    playerScore: enteroSeguro(playerScore),
    opponentScore: enteroSeguro(opponentScore),
    playerWins: enteroSeguro(playerWins),
    opponentWins: enteroSeguro(opponentWins),
  });
  datos.historial = datos.historial.slice(0, LIMITE_HISTORIAL);
  datos.registrados.push(matchId);
  datos.registrados = datos.registrados.slice(-LIMITE_REGISTRADOS);

  if (!guardarEstadisticas(storage, datos)) {
    return { registrado: false, motivo: "sin-almacenamiento" };
  }
  return { registrado: true, motivo: "ok" };
}

/**
 * Registra una partida que llegó a la meta (matchWinner). Si la
 * partida no ha terminado, no hace nada. Seguro de llamar en
 * cada revisión de pantalla: la marca matchId evita duplicados.
 */
export function registrarPartidaTerminada(storage, state, difficulty) {
  if (!state?.matchWinner) {
    return { registrado: false, motivo: "no-terminada" };
  }
  return registrarResultado(storage, {
    matchId: state.matchId,
    mode: state.mode,
    difficulty,
    resultado: state.matchWinner === "player" ? "victoria" : "derrota",
    playerScore: state.playerScore,
    opponentScore: state.opponentScore,
    playerWins: state.playerWins,
    opponentWins: state.opponentWins,
  });
}

/** ¿Se ha jugado algo en esta partida o solo se ha abierto? */
export function huboJuego(state) {
  if (!state) return false;
  return (
    state.round > 1 ||
    state.playerScore > 0 ||
    state.opponentScore > 0 ||
    state.playerWins > 0 ||
    state.opponentWins > 0 ||
    (state.board?.tiles?.length ?? 0) > 0
  );
}

/**
 * Registra una partida abandonada/rendida/reiniciada a mitad.
 * No cuenta si ya terminó (eso lo registra
 * registrarPartidaTerminada) ni si no se había jugado nada.
 */
export function registrarAbandono(storage, state, difficulty) {
  if (!state || state.matchWinner) {
    return { registrado: false, motivo: "no-abandonable" };
  }
  if (!huboJuego(state)) {
    return { registrado: false, motivo: "sin-jugar" };
  }
  return registrarResultado(storage, {
    matchId: state.matchId,
    mode: state.mode,
    difficulty,
    resultado: "abandonada",
    playerScore: state.playerScore,
    opponentScore: state.opponentScore,
    playerWins: state.playerWins,
    opponentWins: state.opponentWins,
  });
}

function sumarCategorias(categorias) {
  const total = categoriaVacia();
  for (const categoria of categorias) {
    for (const campo of [
      "jugadas",
      "ganadas",
      "perdidas",
      "abandonadas",
      "manosGanadas",
      "manosPerdidas",
      "puntosFavor",
      "puntosContra",
    ]) {
      total[campo] += categoria[campo];
    }
    // La racha del total no es una suma: se enseña la mejor
    // racha de cualquier categoría y la racha actual más
    // larga en curso, sin inventar una racha mezclada.
    total.rachaActual = Math.max(total.rachaActual, categoria.rachaActual);
    total.mejorRacha = Math.max(total.mejorRacha, categoria.mejorRacha);
  }
  return total;
}

/**
 * Resumen para pintar: total, una entrada por modo (con el
 * desglose por dificultad en los modos con máquina) y el
 * historial tal cual (más reciente primero). Los modos sin
 * ninguna partida vienen con `vacio: true` para poder
 * enseñarlos a cero o esconderlos.
 */
export function resumenEstadisticas(datos) {
  const limpios = limpiarEstadisticas(datos);
  const modos = MODOS.map((mode) => {
    if (!MODOS_CON_MAQUINA.includes(mode)) {
      const categoria = limpios.categorias[mode] || categoriaVacia();
      return { mode, total: categoria, porDificultad: null, vacio: sinPartidas(categoria) };
    }
    const porDificultad = DIFICULTADES.map((difficulty) => ({
      difficulty,
      categoria:
        limpios.categorias[`${mode}:${difficulty}`] || categoriaVacia(),
    }));
    const total = sumarCategorias(porDificultad.map((d) => d.categoria));
    return { mode, total, porDificultad, vacio: sinPartidas(total) };
  });
  const total = sumarCategorias(modos.map((m) => m.total));
  return {
    total,
    modos,
    historial: limpios.historial,
    vacio: sinPartidas(total),
  };
}

function sinPartidas(categoria) {
  return categoria.jugadas === 0 && categoria.abandonadas === 0;
}

// ---------- Pintar el panel ----------
// Recibe la función t() del motor de idiomas para no acoplarse
// a él; todos los valores que se interpolan son números o
// claves internas conocidas, nunca texto libre del jugador.

const CLAVE_MODO = {
  ai: "juego.modoMaquina",
  local: "juego.modoLocal",
  pairs: "juego.modoParejas",
  block: "juego.modoBlock",
  "block-local": "juego.modoBlockLocal",
};
const CLAVE_DIFICULTAD = {
  easy: "dificultad.facil",
  medium: "dificultad.medio",
  hard: "dificultad.dificil",
};
// Símbolo + palabra: el resultado nunca se distingue solo por
// el color (ayuda para daltonismo y lector de pantalla).
const SIMBOLO_RESULTADO = {
  victoria: "✓",
  derrota: "✕",
  abandonada: "↩",
};
const CLAVE_RESULTADO = {
  victoria: "estadisticas.victoria",
  derrota: "estadisticas.derrota",
  abandonada: "estadisticas.abandonada",
};

function filasCategoria(t, categoria) {
  const fila = (clave, valor) =>
    `<div class="stats-row"><dt>${t(clave)}</dt><dd>${valor}</dd></div>`;
  return (
    `<dl class="stats-list">` +
    fila("estadisticas.partidasTerminadas", categoria.jugadas) +
    fila("estadisticas.ganadas", categoria.ganadas) +
    fila("estadisticas.perdidas", categoria.perdidas) +
    fila("estadisticas.abandonadas", categoria.abandonadas) +
    fila("estadisticas.rachaActual", categoria.rachaActual) +
    fila("estadisticas.mejorRacha", categoria.mejorRacha) +
    fila(
      "estadisticas.manos",
      t("estadisticas.manosValor", {
        ganadas: categoria.manosGanadas,
        perdidas: categoria.manosPerdidas,
      })
    ) +
    fila(
      "estadisticas.puntos",
      t("estadisticas.puntosValor", {
        favor: categoria.puntosFavor,
        contra: categoria.puntosContra,
      })
    ) +
    `</dl>`
  );
}

export function htmlEstadisticas(datos, { t, idioma = "es" } = {}) {
  const resumen = resumenEstadisticas(datos);
  if (resumen.vacio) {
    return `<p class="stats-empty">${t("estadisticas.sinDatos")}</p>`;
  }

  let html = `<section class="stats-block" aria-label="${t("estadisticas.total")}">`;
  html += `<h3>${t("estadisticas.total")}</h3>`;
  html += filasCategoria(t, resumen.total);
  html += `</section>`;

  for (const modo of resumen.modos) {
    if (modo.vacio) continue;
    const nombreModo = t(CLAVE_MODO[modo.mode]);
    html += `<section class="stats-block" aria-label="${nombreModo}">`;
    html += `<h3>${nombreModo}</h3>`;
    html += filasCategoria(t, modo.total);
    if (modo.porDificultad) {
      for (const { difficulty, categoria } of modo.porDificultad) {
        if (sinPartidas(categoria)) continue;
        const nombreDif = t(CLAVE_DIFICULTAD[difficulty]);
        html += `<h4>${t("estadisticas.dificultadValor", { dificultad: nombreDif })}</h4>`;
        html += filasCategoria(t, categoria);
      }
    }
    html += `</section>`;
  }

  if (resumen.historial.length) {
    const formatoFecha = new Intl.DateTimeFormat(idioma, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    html += `<section class="stats-block" aria-label="${t("estadisticas.historial")}">`;
    html += `<h3>${t("estadisticas.historial")}</h3>`;
    html += `<ol class="stats-history">`;
    for (const entrada of resumen.historial) {
      const modoTexto = entrada.difficulty
        ? t("estadisticas.modoConDificultad", {
            modo: t(CLAVE_MODO[entrada.mode]),
            dificultad: t(CLAVE_DIFICULTAD[entrada.difficulty]),
          })
        : t(CLAVE_MODO[entrada.mode]);
      html +=
        `<li class="stats-history-item stats-${entrada.resultado}">` +
        `<span class="stats-history-result"><span aria-hidden="true">${SIMBOLO_RESULTADO[entrada.resultado]}</span> ${t(CLAVE_RESULTADO[entrada.resultado])}</span> ` +
        `<span class="stats-history-mode">${modoTexto}</span> ` +
        `<span class="stats-history-score">${t("estadisticas.marcador", {
          jugador: entrada.playerScore,
          oponente: entrada.opponentScore,
          manosJugador: entrada.playerWins,
          manosOponente: entrada.opponentWins,
        })}</span> ` +
        `<time datetime="${entrada.fecha}">${formatoFecha.format(new Date(entrada.fecha))}</time>` +
        `</li>`;
    }
    html += `</ol></section>`;
  }
  return html;
}
