/**
 * Zona de soltado al arrastrar una ficha (0.26.6).
 *
 * Zona acordada con Petru: cada mitad de la mesa es punto de
 * soltado. Si la ficha encaja en un solo extremo, vale soltar
 * en cualquier punto de la mesa; si encaja en los dos, la mitad
 * izquierda coloca en el extremo izquierdo y la derecha en el
 * derecho, iluminándose el extremo al cruzar el dedo la mitad.
 * Refinamiento: si por la serpiente ambos extremos quedan
 * visualmente en la misma mitad, manda el extremo más cercano
 * al dedo para no confundir. Soltar sobre la mano o fuera de
 * la mesa devuelve la ficha. El radio de vez y media la ficha
 * queda como medida de cercanía para ese desempate.
 *
 * Es lógica pura, sin pantalla: index.html le pasa el punto del
 * dedo y los huecos medidos en pantalla, y las pruebas la
 * ejercitan con eventos de puntero simulados.
 */

export const DRAG_DROP_RADIUS_FACTOR = 1.5;
export const DRAG_DROP_MIN_RADIUS = 64;

/** Radio de soltado de un hueco medido en pantalla. */
export function dragDropRadius(rect) {
  const longSide = Math.max(rect?.width || 0, rect?.height || 0);
  return Math.max(DRAG_DROP_MIN_RADIUS, longSide * DRAG_DROP_RADIUS_FACTOR);
}

/**
 * Hueco válido más cercano al punto, dentro de su zona.
 * @param {{x:number,y:number}} point Punto del dedo en pantalla
 * @param {Array<{side:string,left:number,top:number,width:number,height:number}>} targets
 * @returns {{side:string,distance:number,radius:number}|null}
 */
export function pickDragTarget(point, targets) {
  if (!point || !Array.isArray(targets)) return null;
  let best = null;
  for (const target of targets) {
    if (!target || !target.width || !target.height) continue;
    const cx = target.left + target.width / 2;
    const cy = target.top + target.height / 2;
    const distance = Math.hypot(point.x - cx, point.y - cy);
    const radius = dragDropRadius(target);
    if (distance > radius) continue;
    if (!best || distance < best.distance) {
      best = { side: target.side, distance, radius };
    }
  }
  return best;
}

/**
 * Extremo elegido por mitades de la mesa.
 * @param {{x:number,y:number}} point Punto del dedo
 * @param {{left:number,top:number,width:number,height:number}} boardRect Mesa en pantalla
 * @param {string[]} sides Extremos donde encaja la ficha
 * @param {Array} targets Huecos medidos, para el desempate
 * @returns {string|null} 'left' | 'right' | null fuera de la mesa
 */
export function pickBoardHalfTarget(point, boardRect, sides, targets = []) {
  if (!point || !boardRect || !sides?.length) return null;
  const inside =
    point.x >= boardRect.left &&
    point.x <= boardRect.left + boardRect.width &&
    point.y >= boardRect.top &&
    point.y <= boardRect.top + boardRect.height;
  if (!inside) return null;
  if (sides.length === 1) return sides[0];
  const centerX = boardRect.left + boardRect.width / 2;
  const centers = targets
    .filter((t) => sides.includes(t.side) && t.width && t.height)
    .map((t) => ({ side: t.side, x: t.left + t.width / 2, y: t.top + t.height / 2 }));
  const sameHalf =
    centers.length === 2 &&
    ((centers[0].x < centerX && centers[1].x < centerX) ||
      (centers[0].x >= centerX && centers[1].x >= centerX));
  if (sameHalf) {
    centers.sort(
      (a, b) =>
        Math.hypot(point.x - a.x, point.y - a.y) -
        Math.hypot(point.x - b.x, point.y - b.y)
    );
    return centers[0].side;
  }
  return point.x < centerX ? "left" : "right";
}
