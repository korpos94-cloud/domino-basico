/**
 * Zona de soltado al arrastrar una ficha (0.26.6, corregida
 * en la 0.26.7).
 *
 * Zona acordada con Petru: el centro imaginario de la mesa
 * divide izquierda y derecha SIEMPRE. Si la ficha encaja en
 * un solo extremo, vale soltar en cualquier punto de la mesa;
 * si encaja en los dos, la mitad izquierda coloca en el
 * extremo izquierdo de la cadena y la derecha en el derecho,
 * sin importar dónde queden físicamente los extremos por la
 * serpiente (pueden estar los dos a la derecha de la pantalla
 * y aun así la mitad izquierda es el extremo izquierdo: es
 * como piensa un jugador de dominó, lado izquierdo y lado
 * derecho de la cadena). Soltar sobre la mano o fuera de la
 * mesa devuelve la ficha.
 *
 * Es lógica pura, sin pantalla: index.html le pasa el punto
 * del dedo y la mesa medida en pantalla, y las pruebas la
 * ejercitan con eventos de puntero simulados.
 */

/**
 * Extremo elegido por mitades de la mesa.
 * @param {{x:number,y:number}} point Punto del dedo
 * @param {{left:number,top:number,width:number,height:number}} boardRect Mesa en pantalla
 * @param {string[]} sides Extremos donde encaja la ficha
 * @returns {string|null} 'left' | 'right' | null fuera de la mesa
 */
export function pickBoardHalfTarget(point, boardRect, sides) {
  if (!point || !boardRect || !sides?.length) return null;
  const inside =
    point.x >= boardRect.left &&
    point.x <= boardRect.left + boardRect.width &&
    point.y >= boardRect.top &&
    point.y <= boardRect.top + boardRect.height;
  if (!inside) return null;
  if (sides.length === 1) return sides[0];
  const centerX = boardRect.left + boardRect.width / 2;
  return point.x < centerX ? "left" : "right";
}
