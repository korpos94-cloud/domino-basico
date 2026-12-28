/**
 * Disposición de la mesa en serpiente (solo dibujo, sin reglas).
 *
 * La ficha de salida queda en el centro. El brazo derecho crece hacia
 * la derecha y, al llegar al borde, gira hacia abajo y vuelve en
 * sentido contrario; el brazo izquierdo crece hacia la izquierda y
 * gira hacia arriba. Así cada brazo ocupa su mitad de la mesa y nunca
 * se cruzan, y cada ficha toca a la siguiente como en una mesa real.
 *
 * Coordenadas en unidades de «media ficha»: una ficha normal mide
 * 2 x 1, un doble cruzado 1 x 2 y la ficha de la esquina 1 x 2 en
 * vertical. Quien dibuja multiplica por el tamaño en píxeles.
 *
 * @module SnakeLayout
 */

// Distancia entre filas. Los dobles cruzados se dibujan con esta
// misma longitud (un pelín menos que una ficha normal) para que
// sobresalgan por arriba y por abajo sin tocarse con los dobles de
// la fila siguiente, aunque queden alineados.
export const ROW_PITCH = 1.8;

/**
 * Índice de la ficha de salida dentro de la cadena: la primera que se
 * colocó, según el historial de la mesa. Si no hay historial (mesa
 * construida a mano en pruebas), se usa la ficha central.
 */
export function openingIndexOf(board) {
  const tiles = board?.tiles || [];
  if (tiles.length === 0) return -1;
  const firstPlace = (board.history || []).find((h) => h.action === "place");
  if (firstPlace?.tile?.id) {
    const idx = tiles.findIndex((t) => t.id === firstPlace.tile.id);
    if (idx >= 0) return idx;
  }
  return Math.floor(tiles.length / 2);
}

function isDoubleTile(tile) {
  return tile.isDouble || tile.a === tile.b;
}

/**
 * Coloca un brazo de la cadena.
 *
 * @param {Array} armTiles - Fichas del brazo en orden de salida desde
 *   el centro (la primera es la que toca a la ficha de salida).
 * @param {Object} start - {cursor, dir, rowY, vertical} estado inicial:
 *   cursor es el borde libre desde el que se sigue colocando, dir el
 *   sentido horizontal (+1 derecha, -1 izquierda) y vertical el sentido
 *   de los giros (+1 hacia abajo, -1 hacia arriba).
 * @param {number} limit - Borde horizontal de la mesa (en unidades).
 * @param {Function} valuesOf - Para cada ficha devuelve
 *   {inner, outer}: el valor que toca a la cadena y el que queda libre.
 * @returns {Array} Colocaciones {tile, x, y, w, h, orientation, first,
 *   second, isDouble, isCorner} con x,y en la esquina superior izquierda.
 *   first/second son los valores tal como se leen en pantalla
 *   (izquierda/derecha en horizontal, arriba/abajo en vertical).
 */
function placeArm(armTiles, start, limit, valuesOf) {
  const placements = [];
  let { cursor, dir, rowY } = start;
  const vertical = start.vertical;

  for (const tile of armTiles) {
    const dbl = isDoubleTile(tile);
    const len = dbl ? 1 : 2;
    const { inner, outer } = valuesOf(tile);

    const exceeds =
      dir > 0 ? cursor + len > limit : cursor - len < -limit;

    if (exceeds) {
      // Giro: la ficha se pone en vertical en la esquina, bajando (o
      // subiendo) a la fila siguiente, y la cadena vuelve en sentido
      // contrario. Un doble en la esquina queda igual: perpendicular
      // a la fila que trae, como en una mesa de verdad.
      const x = dir > 0 ? cursor : cursor - 1;
      const cy = rowY + (vertical * ROW_PITCH) / 2;
      placements.push({
        tile,
        x,
        y: cy - ROW_PITCH / 2,
        w: 1,
        h: ROW_PITCH,
        orientation: "vertical",
        // El valor que conecta queda del lado de la fila que trae;
        // el libre, del lado de la fila nueva. Nunca boca abajo:
        // en el brazo que baja, inner arriba y outer abajo; en el
        // que sube, al revés.
        first: vertical > 0 ? inner : outer,
        second: vertical > 0 ? outer : inner,
        isDouble: dbl,
        isCorner: true,
      });
      rowY += vertical * ROW_PITCH;
      dir = -dir;
      // El cursor queda en el borde de la esquina desde el que sigue
      // la fila nueva: si ahora vamos hacia la izquierda, el borde
      // derecho de la esquina; si vamos a la derecha, el izquierdo
      // más su ancho... en ambos casos, el borde que toca a la
      // siguiente ficha es el que mira hacia el centro de la fila.
      cursor = dir > 0 ? x + 1 : x;
      continue;
    }

    if (dbl) {
      // Doble cruzado: perpendicular a la fila.
      const x = dir > 0 ? cursor : cursor - 1;
      placements.push({
        tile,
        x,
        y: rowY - ROW_PITCH / 2,
        w: 1,
        h: ROW_PITCH,
        orientation: "vertical",
        first: tile.a,
        second: tile.b,
        isDouble: true,
        isCorner: false,
      });
      cursor += dir * 1;
    } else {
      const x = dir > 0 ? cursor : cursor - 2;
      placements.push({
        tile,
        x,
        y: rowY - 0.5,
        w: 2,
        h: 1,
        orientation: "horizontal",
        // Se lee en el sentido de la cadena: el valor que conecta
        // queda hacia el centro y el libre hacia fuera.
        first: dir > 0 ? inner : outer,
        second: dir > 0 ? outer : inner,
        isDouble: false,
        isCorner: false,
      });
      cursor += dir * 2;
    }
  }

  return placements;
}

/**
 * Calcula la disposición completa de la cadena.
 *
 * @param {Array} tiles - Fichas de la mesa en orden de cadena
 *   (tiles[0] es el extremo izquierdo, tiles.at(-1) el derecho; en
 *   cada ficha, a mira hacia la izquierda de la cadena y b hacia la
 *   derecha, tal como las guarda board.js).
 * @param {number} openingIndex - Índice de la ficha de salida.
 * @param {number} colsHalfUnits - Ancho de la mesa en medias fichas
 *   (12 ≈ 6 fichas por fila en vertical, 20 ≈ 10 en horizontal).
 * @returns {{placements: Array, bounds: Object, limit: number}}
 *   placements en el mismo orden que tiles, con end: 'left' | 'right'
 *   en las dos fichas de los extremos libres.
 */
export function layoutSnake(tiles, openingIndex, colsHalfUnits) {
  const limit = colsHalfUnits / 2;
  if (!tiles || tiles.length === 0) {
    return { placements: [], bounds: { minX: 0, minY: 0, maxX: 0, maxY: 0 }, limit };
  }
  const opening = Math.min(Math.max(openingIndex, 0), tiles.length - 1);
  const openingTile = tiles[opening];
  const openingDouble = isDoubleTile(openingTile);

  const placements = new Array(tiles.length);

  // Ficha de salida en el centro: cruzada si es doble, horizontal si no.
  placements[opening] = openingDouble
    ? {
        tile: openingTile,
        x: -0.5,
        y: -ROW_PITCH / 2,
        w: 1,
        h: ROW_PITCH,
        orientation: "vertical",
        first: openingTile.a,
        second: openingTile.b,
        isDouble: true,
        isCorner: false,
      }
    : {
        tile: openingTile,
        x: -1,
        y: -0.5,
        w: 2,
        h: 1,
        orientation: "horizontal",
        first: openingTile.a,
        second: openingTile.b,
        isDouble: false,
        isCorner: false,
      };

  const rightEdge = openingDouble ? 0.5 : 1;
  const leftEdge = -rightEdge;

  // Brazo derecho: fichas opening+1..., gira hacia abajo.
  const rightArm = tiles.slice(opening + 1);
  const rightPlacements = placeArm(
    rightArm,
    { cursor: rightEdge, dir: 1, rowY: 0, vertical: 1 },
    limit,
    (tile) => ({ inner: tile.a, outer: tile.b })
  );
  rightPlacements.forEach((p, i) => {
    placements[opening + 1 + i] = p;
  });

  // Brazo izquierdo: fichas opening-1...0, en orden de salida desde el
  // centro, gira hacia arriba. En estas fichas b toca a la cadena y
  // a es el valor que queda libre.
  const leftArm = tiles.slice(0, opening).reverse();
  const leftPlacements = placeArm(
    leftArm,
    { cursor: leftEdge, dir: -1, rowY: 0, vertical: -1 },
    limit,
    (tile) => ({ inner: tile.b, outer: tile.a })
  );
  leftPlacements.forEach((p, i) => {
    placements[opening - 1 - i] = p;
  });

  placements.forEach((p, i) => {
    p.index = i;
    p.end = i === 0 ? "left" : i === tiles.length - 1 ? "right" : null;
    // Con una sola ficha, los dos extremos son la misma: se marca
    // como derecho y la interfaz ilumina la ficha entera.
    if (tiles.length === 1) p.end = "right";
  });

  const bounds = placements.reduce(
    (b, p) => ({
      minX: Math.min(b.minX, p.x),
      minY: Math.min(b.minY, p.y),
      maxX: Math.max(b.maxX, p.x + p.w),
      maxY: Math.max(b.maxY, p.y + p.h),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
  );

  return { placements, bounds, limit };
}

/**
 * Dónde iría la siguiente ficha en un extremo: sirve para dibujar el
 * hueco fantasma que se toca para elegir lado. Se calcula colocando
 * una ficha de mentira y mirando dónde cae, así el hueco coincide
 * exactamente con la posición real, giros incluidos.
 *
 * @param {Array} tiles - Cadena actual.
 * @param {number} openingIndex - Índice de la ficha de salida.
 * @param {number} colsHalfUnits - Ancho de la mesa en medias fichas.
 * @param {string} side - 'left' | 'right'
 * @param {boolean} nextIsDouble - Si la ficha elegida es un doble
 *   (ocupa la mitad y se cruza, el hueco cambia).
 * @returns {Object|null} Colocación del hueco, o null si no hay cadena.
 */
export function nextSlot(tiles, openingIndex, colsHalfUnits, side, nextIsDouble) {
  if (!tiles || tiles.length === 0) return null;
  const ghost = nextIsDouble
    ? { a: 0, b: 0, id: "__ghost", isDouble: true }
    : side === "right"
      ? { a: tiles[tiles.length - 1].b, b: 0, id: "__ghost", isDouble: false }
      : { a: 0, b: tiles[0].a, id: "__ghost", isDouble: false };
  const extended = side === "right" ? [...tiles, ghost] : [ghost, ...tiles];
  const opening = side === "right" ? openingIndex : openingIndex + 1;
  const { placements } = layoutSnake(extended, opening, colsHalfUnits);
  return side === "right" ? placements[placements.length - 1] : placements[0];
}
