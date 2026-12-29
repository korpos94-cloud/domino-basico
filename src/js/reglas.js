/**
 * Reglas del dominó como configuración.
 *
 * Cada variante es una «ficha» de datos como la española de
 * abajo: cuántos jugadores, si hay equipos, hasta qué número
 * llegan las fichas, cuántas se reparten, si hay pozo y cómo
 * se roba, la meta de puntos, quién sale, qué pasa si hay
 * cierre, cuántos extremos se pueden jugar y si los dobles
 * van cruzados. El motor (game.js) lee de la ficha en vez de
 * llevar esos valores escritos por dentro, así añadir una
 * variante mañana será rellenar su ficha aquí y enseñarla en
 * el menú, sin rehacer el juego.
 *
 * Hoy funcionan la española (dos jugadores con pozo), las
 * parejas españolas (cuatro jugadores, equipos [[0, 2],
 * [1, 3]] con compañeros enfrentados, 7 fichas cada uno y
 * sin pozo: quien no puede jugar pasa) y Block (dos
 * jugadores, 7 fichas cada uno, las 14 restantes apartadas
 * y sin robar: quien no puede jugar pasa). Las futuras
 * irán en VARIANTES con la misma forma.
 * - Cubano, venezolano y mexicano: valorMaximo mayor (doble
 *   9 en las de parejas), jugadores 4, equipos por parejas,
 *   fichasPorJugador según la variante y metasPermitidas
 *   propias; salida y cierre se rellenan con sus costumbres
 *   cuando se hagan, sin inventarlas ahora.
 * - All Fives: extremosJugables 4 (los dobles abren ramas) y
 *   hará falta un campo nuevo de puntuación durante la mano
 *   (sumar cuando los extremos suman múltiplo de 5); hasta
 *   entonces extremosJugables vale 2 y nadie suma a mitad.
 *
 * @module Reglas
 */

/**
 * Ficha de la variante española actual: la que ya se juega.
 * Los valores con opciones son los que Petru puede cambiar
 * en Ajustes; el resto describe la variante y no se toca
 * desde la pantalla.
 */
export const VARIANTE_ESPANOLA = {
  id: "espanola",
  claveNombre: "reglas.nombre.espanola",
  jugadores: 2,
  equipos: null, // sin equipos: cada uno va por su cuenta
  valorMaximo: 6, // doble 6: 28 fichas
  fichasPorJugador: 7,
  pozo: {
    presente: true,
    // 'hastaPoderJugar': robar de una en una hasta poder jugar.
    // 'unaYPasar': robar una sola y, si no sirve, pasar.
    robo: "hastaPoderJugar",
    opcionesRobo: ["hastaPoderJugar", "unaYPasar"],
  },
  metaPuntos: 100,
  metasPermitidas: [50, 100],
  salida: {
    // Primera mano: sale quien tenga el doble más alto (y si
    // nadie tiene dobles, la ficha de más puntos), obligado a
    // colocar esa ficha.
    primeraMano: "dobleMasAlto",
    fichaForzada: true,
    // Manos siguientes: 'alternar' o 'ganadorAnterior'.
    siguientes: "alternar",
    opcionesSiguientes: ["alternar", "ganadorAnterior"],
  },
  cierre: {
    // Si nadie puede jugar: gana quien tenga menos puntos.
    ganador: "menosPuntos",
    // Suma 'puntosDelRival' o solo la 'diferencia'.
    puntuacion: "puntosDelRival",
    opcionesPuntuacion: ["puntosDelRival", "diferencia"],
    empate: "nadieSuma",
  },
  // Al quedarse sin fichas (dominar), suma los puntos del rival.
  puntuacionAlDominar: "puntosDelRival",
  extremosJugables: 2,
  doblesCruzados: true,
};


/**
 * Parejas españolas: 4 jugadores, compañeros enfrentados
 * (asientos 0 y 2 contra 1 y 3), 7 fichas cada uno y sin
 * pozo. Primera mano: sale quien tenga el 6-6 y lo coloca;
 * después la salida rota al siguiente jugador y abre con la
 * ficha que quiera (salida.siguientes 'alternar' rota por los
 * cuatro asientos). Si una pareja domina o gana el cierre,
 * suma los puntos que les queden a los dos rivales; hay
 * mesas que también cuentan los del compañero, pero aquí se
 * sigue el mismo criterio que en el individual.
 */
export const VARIANTE_PAREJAS = {
  ...JSON.parse(JSON.stringify(VARIANTE_ESPANOLA)),
  id: "parejas",
  claveNombre: "reglas.nombre.parejas",
  jugadores: 4,
  equipos: [[0, 2], [1, 3]],
  pozo: { presente: false, robo: "sinPozo", opcionesRobo: ["sinPozo"] },
};

/**
 * Block (sin pozo): 2 jugadores, 7 fichas cada uno y las 14
 * restantes apartadas sin usar. Quien no puede jugar pasa.
 * Salida, cierre y puntuación como en la española, para no
 * cambiar de criterio entre modos de la misma casa.
 */
export const VARIANTE_BLOCK = {
  ...JSON.parse(JSON.stringify(VARIANTE_ESPANOLA)),
  id: "block",
  claveNombre: "reglas.nombre.block",
  pozo: { presente: false, robo: "sinPozo", opcionesRobo: ["sinPozo"] },
};

/** Variantes conocidas, por id. */
export const VARIANTES = {
  espanola: VARIANTE_ESPANOLA,
  parejas: VARIANTE_PAREJAS,
  block: VARIANTE_BLOCK,
};

export const VARIANTE_POR_DEFECTO = "espanola";

function copiaProfunda(valor) {
  return JSON.parse(JSON.stringify(valor));
}

/** Ficha (copia) de una variante; si no existe, la española. */
export function obtenerVariante(id) {
  return copiaProfunda(VARIANTES[id] || VARIANTE_ESPANOLA);
}

export function esVarianteValida(id) {
  return typeof id === "string" && Object.hasOwn(VARIANTES, id);
}

// Traducción entre los nombres viejos de las reglas (los que
// ya guardaban los ajustes y las partidas guardadas) y los
// campos de la ficha. Se mantiene para que initGame siga
// aceptando {rules: {targetScore, drawRule, nextStarter,
// blockedScoring}} y las partidas guardadas de antes sigan
// cargando igual.
const ROBO_DESDE_LEGACY = {
  untilPlayable: "hastaPoderJugar",
  oneAndPass: "unaYPasar",
};
const ROBO_A_LEGACY = {
  hastaPoderJugar: "untilPlayable",
  unaYPasar: "oneAndPass",
  // Sin pozo no hay robo que traducir; la forma vieja guarda
  // el valor por defecto y manda la ficha (pozo.presente).
  sinPozo: "untilPlayable",
};
const SALIDA_DESDE_LEGACY = {
  alternate: "alternar",
  winner: "ganadorAnterior",
};
const SALIDA_A_LEGACY = {
  alternar: "alternate",
  ganadorAnterior: "winner",
};
const CIERRE_DESDE_LEGACY = {
  opponentPoints: "puntosDelRival",
  difference: "diferencia",
};
const CIERRE_A_LEGACY = {
  puntosDelRival: "opponentPoints",
  diferencia: "difference",
};

/**
 * Normaliza unas reglas a la ficha completa de su variante.
 * Acepta tres formas, mezclables:
 * - la ficha nueva, entera o solo los campos cambiados
 *   ({metaPuntos, pozo: {robo}, salida: {siguientes},
 *    cierre: {puntuacion}});
 * - la forma vieja de Ajustes ({targetScore, drawRule,
 *   nextStarter, blockedScoring});
 * - nada (la ficha tal cual).
 * Lo que no valga para la variante (una meta no permitida,
 * una forma de robar que no existe) cae al valor de la ficha,
 * igual que antes caía al valor por defecto.
 */
export function normalizarReglas(entrada = {}, varianteId = VARIANTE_POR_DEFECTO) {
  const ficha = obtenerVariante(varianteId);
  if (!entrada || typeof entrada !== "object") return ficha;

  // Meta de puntos (nueva o vieja), solo entre las permitidas.
  const meta = entrada.metaPuntos ?? entrada.targetScore;
  if (ficha.metasPermitidas.includes(meta)) ficha.metaPuntos = meta;

  // Forma de robar del pozo.
  const robo = entrada.pozo?.robo ?? ROBO_DESDE_LEGACY[entrada.drawRule];
  if (ficha.pozo.opcionesRobo.includes(robo)) ficha.pozo.robo = robo;

  // Quién sale en las manos siguientes.
  const siguientes =
    entrada.salida?.siguientes ?? SALIDA_DESDE_LEGACY[entrada.nextStarter];
  if (ficha.salida.opcionesSiguientes.includes(siguientes)) {
    ficha.salida.siguientes = siguientes;
  }

  // Puntuación si hay cierre.
  const puntuacionCierre =
    entrada.cierre?.puntuacion ?? CIERRE_DESDE_LEGACY[entrada.blockedScoring];
  if (ficha.cierre.opcionesPuntuacion.includes(puntuacionCierre)) {
    ficha.cierre.puntuacion = puntuacionCierre;
  }

  // Fichas por jugador: la ficha manda, pero se respeta un
  // reparto distinto si quien llama lo pide expresamente
  // (initGame aceptaba tilesPerPlayer desde el principio).
  const fichas = entrada.fichasPorJugador ?? entrada.tilesPerPlayer;
  if (Number.isInteger(fichas) && fichas >= 1 && fichas <= 14) {
    ficha.fichasPorJugador = fichas;
  }

  return ficha;
}

/** La ficha, en la forma vieja de reglas (para compatibilidad). */
export function reglasLegacyDesdeConfig(ficha) {
  const reglas = normalizarReglas(ficha, ficha?.id);
  return {
    targetScore: reglas.metaPuntos,
    drawRule: ROBO_A_LEGACY[reglas.pozo.robo],
    nextStarter: SALIDA_A_LEGACY[reglas.salida.siguientes],
    blockedScoring: CIERRE_A_LEGACY[reglas.cierre.puntuacion],
  };
}

/**
 * Normaliza las opciones de una partida a la forma nueva,
 * aceptando la de antes. Devuelve:
 * { tilesPerPlayer, enableHints, mode, variante, reglas, rules }
 * donde `reglas` es la ficha completa que lee el motor y
 * `rules` es su traducción a la forma vieja, para que la
 * pantalla y las partidas guardadas de antes sigan
 * entendiéndose con el código de siempre.
 */
export function normalizarOpcionesJuego(options = {}) {
  const entrada = options && typeof options === "object" ? options : {};
  const MODOS = ["ai", "local", "pairs", "block", "block-local"];
  const mode = MODOS.includes(entrada.mode) ? entrada.mode : "ai";
  // El modo manda sobre la variante: parejas y Block traen su
  // ficha; el resto, la española de siempre.
  const variantePorModo =
    mode === "pairs" ? "parejas" : mode.startsWith("block") ? "block" : "espanola";
  const variante = variantePorModo;
  // La ficha puede venir en `reglas` (forma nueva) o solo los
  // ajustes viejos en `rules`; si vienen las dos, manda la
  // ficha nueva y los ajustes viejos rellenan lo que falte.
  const reglas = normalizarReglas(
    {
      ...(entrada.rules || {}),
      ...(entrada.reglas || {}),
      tilesPerPlayer:
        entrada.reglas?.fichasPorJugador ?? entrada.tilesPerPlayer,
    },
    variante
  );
  return {
    tilesPerPlayer: reglas.fichasPorJugador,
    enableHints: entrada.enableHints ?? true,
    mode,
    variante,
    reglas,
    rules: reglasLegacyDesdeConfig(reglas),
  };
}
