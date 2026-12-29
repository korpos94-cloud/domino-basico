/**
 * Pista explicada del dominó.
 *
 * Recomienda UNA jugada concreta (ficha y extremo) y dice por qué
 * en lenguaje llano, con claves de idioma que la pantalla traduce.
 * Solo mira lo que cualquiera en la mesa puede saber: tu mano, las
 * fichas ya puestas y los pases que se han oído. Nunca mira las
 * fichas ocultas del rival ni el orden del pozo.
 *
 * La valoración sigue la misma idea que la heurística de la
 * máquina (ai.js: dobles, quitarse puntos, conservar respuesta),
 * pero aquí cada motivo que suma de verdad se puede contar en
 * palabras, y el desempate es determinista para que la misma
 * posición recomiende siempre lo mismo.
 *
 * No dibuja nada ni conoce la pantalla.
 *
 * @module Pista
 */

import { getPlayableTiles } from "./board.js";

/** Puntos de una ficha. */
function puntos(tile) {
  return tile.a + tile.b;
}

/**
 * Extremos que quedarían tras poner `tile` en `side`.
 * Con la mesa vacía (salida) los extremos son los de la ficha.
 */
function extremosTras(board, tile, side) {
  if (!board || board.tiles.length === 0) {
    return [tile.a, tile.b];
  }
  const abierto = side === "left" ? board.leftValue : board.rightValue;
  const nuevo = tile.a === abierto ? tile.b : tile.a;
  return side === "left"
    ? [nuevo, board.rightValue]
    : [board.leftValue, nuevo];
}

/**
 * Cuántas fichas con el número `valor` no se han visto todavía
 * (ni en la mesa ni en tu mano). Si son cero, ese extremo queda
 * cerrado para el rival con seguridad: todas las fichas de ese
 * número están ya a la vista. Es información pública, no trampa.
 * En el doble 6 hay 7 fichas por número (valorMaximo + 1).
 */
function noVistasCon(board, hand, valor, valorMaximo) {
  const vistas = new Set();
  for (const tile of board?.tiles || []) vistas.add(tile.id);
  for (const tile of hand || []) vistas.add(tile.id);
  let vistasConValor = 0;
  for (const id of vistas) {
    const [a, b] = id.split("-").map(Number);
    if (a === valor || b === valor) vistasConValor += 1;
  }
  return valorMaximo + 1 - vistasConValor;
}

/** Números a los que un asiento ya pasó en esta mano (oídos en la mesa). */
function numerosPasados(passes, seat) {
  const valores = new Set();
  for (const pass of passes || []) {
    if (pass.seat !== seat) continue;
    for (const valor of pass.ends || []) {
      if (valor !== null && valor !== undefined) valores.add(valor);
    }
  }
  return valores;
}

/**
 * Valora una jugada concreta y recoge los motivos que la apoyan.
 * Cada motivo es { clave, params, peso }: la pantalla traduce la
 * clave y enseña los de más peso, en orden.
 */
function valorarJugada(contexto, tile, side) {
  const { board, hand, passes, partnerSeat, rivalSeats, valorMaximo } =
    contexto;
  const salida = !board || board.tiles.length === 0;
  const resto = hand.filter((t) => t.id !== tile.id);
  const extremos = extremosTras(board, tile, side);
  const motivos = [];
  let score = 0;

  const anadir = (clave, params, peso) => {
    motivos.push({ clave, params, peso });
    score += peso;
  };

  // Ganar la mano manda sobre todo lo demás.
  if (resto.length === 0) {
    anadir("pista.motivo.ganaMano", {}, 1000);
    return { tile, side, extremos, motivos, score };
  }

  // Quitarse puntos de encima: si la mano se cierra, los puntos
  // que te queden juegan en tu contra.
  const pts = puntos(tile);
  score += pts * 2;
  if (pts >= 9) {
    anadir("pista.motivo.muchosPuntos", { n: pts }, pts);
  }

  // Los dobles solo encajan por un número: mejor soltarlos en
  // cuanto se puede que quedárselos esperando.
  if (tile.a === tile.b) {
    anadir("pista.motivo.esDoble", { valor: tile.a }, 12);
  }

  if (salida) {
    // Al salir, conservar respuesta: cuántas fichas de tu mano
    // comparten número con la de salida.
    const comparten = resto.filter(
      (t) =>
        t.a === tile.a || t.b === tile.a || t.a === tile.b || t.b === tile.b
    ).length;
    score += comparten * 4;
    if (comparten >= 2) {
      anadir("pista.motivo.salidaConRespuesta", { n: comparten }, comparten * 2);
    }
    if (motivos.length === 0) {
      anadir("pista.motivo.salidaEquilibrada", {}, 1);
    }
    return { tile, side, extremos, motivos, score };
  }

  // Seguir pudiendo jugar: fichas que te quedan y encajan en
  // alguno de los dos extremos que deja esta jugada.
  const respuesta = resto.filter(
    (t) =>
      t.a === extremos[0] ||
      t.b === extremos[0] ||
      t.a === extremos[1] ||
      t.b === extremos[1]
  ).length;
  score += respuesta * 6;
  if (respuesta >= 2) {
    anadir("pista.motivo.teDejaSeguir", { n: respuesta }, respuesta * 3);
  } else if (respuesta === 0) {
    // Quedarte sin respuesta a tus propios extremos es arriesgado:
    // si el rival no abre un número nuevo, robas o pasas.
    score -= 20;
    motivos.push({ clave: "pista.motivo.sinRespuesta", params: {}, peso: -20 });
  }

  // Dejar los dos extremos con el mismo número aprieta al rival:
  // solo le vale ese número.
  if (extremos[0] === extremos[1]) {
    anadir("pista.motivo.extremosIguales", { valor: extremos[0] }, 14);
  }

  // Cerrar un extremo de verdad: ya no queda fuera ninguna ficha
  // de ese número, así que el rival no puede jugar por ahí.
  const nuevoExtremo = side === "left" ? extremos[0] : extremos[1];
  if (noVistasCon(board, hand, nuevoExtremo, valorMaximo) === 0) {
    anadir("pista.motivo.cierraExtremo", { valor: nuevoExtremo }, 16);
  }

  // Pases oídos: si un rival ya pasó a un número, dejárselo en un
  // extremo puede hacerle pasar otra vez. Al compañero, al revés:
  // no dejarle los números que no tiene.
  for (const rival of rivalSeats || []) {
    const pasados = numerosPasados(passes, rival);
    const repetido = extremos.find((valor) => pasados.has(valor));
    if (repetido !== undefined) {
      anadir("pista.motivo.rivalPaso", { valor: repetido }, 10);
      break;
    }
  }
  if (partnerSeat) {
    const pasados = numerosPasados(passes, partnerSeat);
    for (const valor of extremos) {
      if (pasados.has(valor)) score -= 18;
    }
    if (
      pasados.size > 0 &&
      extremos.every((valor) => !pasados.has(valor))
    ) {
      anadir("pista.motivo.cuidaCompanero", {}, 6);
    }
  }

  // No gastar la única ficha que tienes de un número si con ella
  // pierdes ese número para siempre (la heurística de ai.js hace
  // lo mismo): pequeña penalización sin motivo que contar, salvo
  // que sea la única jugada posible.
  const unicoDeSuNumero =
    hand.filter((t) => t.a === nuevoExtremo || t.b === nuevoExtremo)
      .length === 1;
  if (unicoDeSuNumero && respuesta === 0) score -= 6;

  return { tile, side, extremos, motivos, score };
}

/**
 * Recomienda una jugada para quien tiene el turno.
 *
 * @param {Object} entrada
 * @param {Object} entrada.board - Mesa { tiles, leftValue, rightValue }
 * @param {Array} entrada.hand - Mano de quien pide la pista (solo la suya)
 * @param {Array} [entrada.playable] - Jugables ya calculadas
 *   ([{ tile, sides }], como getPlayableFor); si no vienen, se
 *   calculan de la mesa y la mano. Pasarlas permite respetar la
 *   ficha de salida forzada de la primera mano.
 * @param {Array} [entrada.passes] - Pases oídos [{ seat, ends }]
 * @param {string|null} [entrada.partnerSeat] - Compañero en parejas
 * @param {Array} [entrada.rivalSeats] - Asientos rivales
 * @param {boolean} [entrada.salidaForzada] - La única jugada es la
 *   ficha de salida obligada de la primera mano
 * @param {number} [entrada.valorMaximo] - 6 en el doble 6
 * @returns {Object|null} null si no hay ninguna jugada (robar o
 *   pasar, como hasta ahora). Si la hay:
 *   { tile, side, salida, extremos, motivos, score, opciones }
 *   motivos: hasta 3 { clave, params } ordenados por peso, ya
 *   sin los negativos salvo que no haya ningún motivo positivo.
 */
export function recomendarPista(entrada = {}) {
  const {
    board,
    hand,
    passes = [],
    partnerSeat = null,
    rivalSeats = [],
    salidaForzada = false,
    valorMaximo = 6,
  } = entrada;
  if (!board || !Array.isArray(hand) || hand.length === 0) return null;

  const playable =
    entrada.playable || getPlayableTiles(board, hand);
  if (!playable.length) return null;

  const contexto = { board, hand, passes, partnerSeat, rivalSeats, valorMaximo };
  const candidatas = [];
  for (const { tile, sides } of playable) {
    for (const side of sides) {
      candidatas.push(valorarJugada(contexto, tile, side));
    }
  }

  // Desempate determinista: más puntos, doble antes que no doble,
  // y por último el id de la ficha y el extremo, para que la
  // misma posición recomiende siempre lo mismo.
  candidatas.sort(
    (x, y) =>
      y.score - x.score ||
      puntos(y.tile) - puntos(x.tile) ||
      Number(y.tile.a === y.tile.b) - Number(x.tile.a === x.tile.b) ||
      x.tile.id.localeCompare(y.tile.id) ||
      x.side.localeCompare(y.side)
  );
  const mejor = candidatas[0];
  const salida = board.tiles.length === 0;

  let motivos = mejor.motivos
    .filter((m) => m.peso > 0)
    .sort((x, y) => y.peso - x.peso)
    .slice(0, 3)
    .map(({ clave, params }) => ({ clave, params }));

  if (salidaForzada) {
    motivos = [{ clave: "pista.motivo.salidaForzada", params: {} }];
  } else if (candidatas.length === 1 && motivos.length === 0) {
    motivos = [{ clave: "pista.motivo.unicaJugada", params: {} }];
  } else if (motivos.length === 0) {
    // Sin motivo brillante: decir la verdad, es la que mejor te
    // deja de las que encajan, sin inventar una ventaja.
    const negativo = mejor.motivos.find((m) => m.peso < 0);
    motivos = [
      negativo
        ? { clave: negativo.clave, params: negativo.params }
        : { clave: "pista.motivo.equilibrada", params: {} },
    ];
  } else if (
    candidatas.length === 1 &&
    motivos[0].clave !== "pista.motivo.ganaMano"
  ) {
    motivos = [
      { clave: "pista.motivo.unicaJugada", params: {} },
      ...motivos.slice(0, 2),
    ];
  }

  return {
    tile: mejor.tile,
    side: mejor.side,
    salida,
    extremos: mejor.extremos,
    motivos,
    score: mejor.score,
    opciones: candidatas.length,
  };
}
