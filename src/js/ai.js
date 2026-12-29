/**
 * Sistema de IA para el juego de dominó: fácil, medio y difícil.
 *
 * REGLA DE HONESTIDAD (auditada): la máquina solo puede mirar
 *   - su propia mano,
 *   - las fichas ya puestas en la mesa y los dos extremos,
 *   - los pases que se han oído en la mesa (quién pasó y con qué
 *     extremos abiertos),
 *   - cuántas fichas le quedan a cada asiento y cuántas quedan
 *     en el pozo (cuentas que cualquiera ve),
 *   - el marcador y las reglas de la partida.
 * Nunca recibe ni lee la mano de ningún otro asiento ni el orden
 * del pozo: quien llama (game.js, aiContextFor) le pasa solo ese
 * contexto público. Contar las fichas que quedan por salir es
 * inferencia legítima: el conjunto de fichas no vistas es el
 * total menos la mesa menos su mano, pero dónde está cada una
 * (mano rival, compañero o pozo) no lo sabe; el nivel difícil
 * trabaja con probabilidades sobre ese conjunto y, además,
 * imagina repartos posibles de esas fichas no vistas para probar
 * sus jugadas. Son repartos inventados a partir de lo público,
 * nunca el reparto real.
 *
 * Qué hace cada nivel, en palabras llanas:
 *   - Fácil: juega como un principiante. A veces no ve la mejor
 *     jugada, se guarda los dobles «para luego», no se deshace
 *     de los puntos gordos y no piensa en los extremos que deja.
 *     Si puede dominar (quedarse sin fichas), eso sí lo ve.
 *   - Medio: juega sólido con reglas fijas de buen jugador:
 *     suelta dobles y puntos, conserva fichas que le sirvan para
 *     los extremos que deja y no se queda sin respuesta. No
 *     cuenta las fichas que quedan ni aprovecha los pases.
 *   - Difícil: todo lo del medio y además cuenta las fichas que
 *     quedan por salir, evita dejar extremos que el rival
 *     probablemente tenga (sobre todo si al rival le queda una
 *     sola ficha), aprovecha los pases oídos (si un rival pasó
 *     a un número, dejárselo otra vez le puede hacer pasar; en
 *     parejas no le cierra los extremos a su compañero), cierra
 *     la mano cuando le conviene por puntos y cuida el final de
 *     la mano. Para decidir imagina además muchos repartos
 *     posibles de las fichas no vistas y se queda con la jugada
 *     que mejor sale en promedio.
 *
 * @module AI
 */

import { getPlayableTiles } from './board.js';
import { t } from './i18n.js';

/**
 * Nivel de dificultad de la IA
 * @type {string} - 'easy', 'medium', 'hard'
 */
let currentDifficulty = 'medium';

/**
 * Establece el nivel de dificultad de la IA
 * @param {string} difficulty - 'easy', 'medium', 'hard'
 */
export function setAIDifficulty(difficulty) {
    if (['easy', 'medium', 'hard'].includes(difficulty)) {
        currentDifficulty = difficulty;
        console.log(`🤖 IA configurada en modo: ${difficulty}`);
    }
}

/**
 * Obtiene el nivel actual de dificultad
 * @returns {string} Nivel actual
 */
export function getAIDifficulty() {
    return currentDifficulty;
}

// ---------- Utilidades comunes ----------

/** Azar de esta decisión: el de siempre, salvo que quien llama
 * pase uno con semilla en el contexto (pruebas repetibles). */
function azarDe(context) {
    return context && typeof context.rng === 'function'
        ? context.rng
        : Math.random;
}

const puntos = (tile) => tile.a + tile.b;
const esDoble = (tile) => tile.a === tile.b;

/** Todas las jugadas posibles en una lista plana {tile, side}. */
function jugadasPosibles(board, hand) {
    const lista = [];
    for (const { tile, sides } of getPlayableTiles(board, hand)) {
        for (const side of sides) lista.push({ tile, side });
    }
    return lista;
}

/** Extremos que quedarían tras colocar `tile` en `side`. */
function extremosTras(board, tile, side) {
    const extremo = side === 'left' ? board.leftValue : board.rightValue;
    const nuevo = tile.a === extremo ? tile.b : tile.a;
    return side === 'left'
        ? { left: nuevo, right: board.rightValue, nuevo }
        : { left: board.leftValue, right: nuevo, nuevo };
}

function manoRestante(hand, tile) {
    return hand.filter((f) => f.id !== tile.id);
}

/** Cuántas fichas de una mano contienen el valor v. */
function cuantasCon(hand, v) {
    return hand.filter((f) => f.a === v || f.b === v).length;
}

/** Elige la jugada de mayor puntuación, con un pelín de azar
 * para desempatar y que no juegue siempre igual. */
function mejorSegun(jugadas, puntuar, rng, ruido = 0.6) {
    let mejor = null;
    let mejorPuntos = -Infinity;
    for (let indice = 0; indice < jugadas.length; indice++) {
        const jugada = jugadas[indice];
        const valor = puntuar(jugada, indice) + rng() * ruido;
        if (valor > mejorPuntos) {
            mejorPuntos = valor;
            mejor = jugada;
        }
    }
    return mejor;
}

// ---------- Nivel medio: la heurística sólida ----------
// También es la base sobre la que el difícil añade su cuenta.
// Solo mira la mano propia y los extremos de la mesa.

function puntuacionMedia(board, hand, tile, side) {
    if (hand.length === 1) return 1000; // dominar: siempre

    const resto = manoRestante(hand, tile);
    const { left, right, nuevo } = extremosTras(board, tile, side);
    const finalDeMano = hand.length <= 3;
    let score = 0;

    // Soltar puntos: si la mano se cierra, los puntos que te
    // quedan cuentan en tu contra; al final de la mano pesa más.
    score += puntos(tile) * (finalDeMano ? 2.4 : 1.7);

    // Soltar los dobles pronto: solo encajan por un número y es
    // fácil quedarse con ellos en la mano.
    if (esDoble(tile)) score += finalDeMano ? 14 : 11;

    // Conservar respuesta: fichas que sirvan para el extremo que
    // dejas y para cualquiera de los dos extremos.
    score += cuantasCon(resto, nuevo) * 4;
    const conRespuesta = resto.filter(
        (f) => f.a === left || f.b === left || f.a === right || f.b === right
    ).length;
    score += conRespuesta * 3.5;
    if (conRespuesta === 0 && resto.length > 0) score -= 16;
    if (cuantasCon(resto, nuevo) === 0 && resto.length > 0) score -= 6;

    // No quedarse con un doble que ya no encaja en ningún extremo.
    for (const f of resto) {
        if (esDoble(f) && f.a !== left && f.a !== right) score -= 6;
    }

    // Si te queda una sola ficha, que encaje en algún extremo
    // para poder dominar en tu siguiente turno.
    if (resto.length === 1) {
        const ultima = resto[0];
        const encaja =
            ultima.a === left || ultima.b === left ||
            ultima.a === right || ultima.b === right;
        score += encaja ? 18 : -14;
    }

    // Puntos que te quedan: cuantos menos, mejor si hay cierre.
    score -= resto.reduce((s, f) => s + puntos(f), 0) * 0.2;

    return score;
}

function selectMediumMove(board, hand, jugadas, rng) {
    return mejorSegun(
        jugadas,
        ({ tile, side }) => puntuacionMedia(board, hand, tile, side),
        rng
    );
}

// ---------- Nivel fácil: errores de principiante ----------
// No es azar puro: valora un poco los puntos, pero se guarda los
// dobles, mira sobre todo las primeras fichas de su mano, a veces
// no ve la mejor jugada y no piensa en los extremos que deja ni
// en conservar respuesta.

function selectEasyMove(board, hand, jugadas, rng) {
    if (hand.length === 1) return jugadas[0]; // dominar sí lo ve

    let candidatas = jugadas;
    // A veces no ve la mejor jugada: si hay alternativa, en torno
    // a una de cada cinco veces la descarta sin darse cuenta.
    if (jugadas.length > 1 && rng() < 0.2) {
        const mejor = mejorSegun(
            jugadas,
            ({ tile, side }) => puntuacionMedia(board, hand, tile, side),
            rng,
            0
        );
        candidatas = jugadas.filter((j) => j !== mejor);
    }

    return mejorSegun(
        candidatas,
        ({ tile }, indice) => {
            let score = puntos(tile) * 0.35;
            if (esDoble(tile)) score -= 16; // se guarda los dobles
            score -= indice * 1.2; // mira primero el principio de su mano
            return score;
        },
        rng,
        34 // mucho despiste: el orden final es muy irregular
    );
}

// ---------- Nivel difícil: cuenta, pases y repartos imaginados ----------

/**
 * Lo que la máquina puede saber del resto de la mesa sin ver
 * ninguna ficha oculta. Si el contexto viene incompleto (un
 * llamador antiguo), se rellena con lo deducible de las cuentas
 * públicas y el nivel sigue funcionando, algo menos fino.
 */
function informacionPublica(board, hand, context) {
    const ctx = context || {};
    const partnerSeat = ctx.partnerSeat || null;
    const rivalSeats = Array.isArray(ctx.rivalSeats) ? ctx.rivalSeats : [];

    // Asiento propio y orden de turno. En parejas los nombres son
    // fijos y el compañero dice quién eres; a dos basta un nombre
    // inventado para uno mismo y el rival que venga en el contexto.
    const ORDEN_PAREJAS = ['player', 'rival1', 'partner', 'rival2'];
    let seat = ctx.seat || null;
    if (!seat && partnerSeat && ORDEN_PAREJAS.includes(partnerSeat)) {
        seat = ORDEN_PAREJAS[(ORDEN_PAREJAS.indexOf(partnerSeat) + 2) % 4];
    }
    if (!seat) seat = '__propio';
    let seats = Array.isArray(ctx.seats) && ctx.seats.includes(seat)
        ? [...ctx.seats]
        : partnerSeat
            ? ORDEN_PAREJAS.filter(
                (s) => s === seat || s === partnerSeat || rivalSeats.includes(s)
            )
            : [seat, rivalSeats[0] || '__rival'];
    if (!seats.includes(seat)) seats = [seat, ...seats];
    const nextSeat = ctx.nextSeat && seats.includes(ctx.nextSeat)
        ? ctx.nextSeat
        : seats[(seats.indexOf(seat) + 1) % seats.length];

    // Cuentas públicas de fichas por asiento.
    const tileCounts = { ...(ctx.tileCounts || {}) };
    if (partnerSeat && tileCounts[partnerSeat] === undefined &&
        Number.isInteger(ctx.partnerTiles)) {
        tileCounts[partnerSeat] = ctx.partnerTiles;
    }
    rivalSeats.forEach((rival, i) => {
        if (tileCounts[rival] === undefined &&
            Array.isArray(ctx.rivalTiles) &&
            Number.isInteger(ctx.rivalTiles[i])) {
            tileCounts[rival] = ctx.rivalTiles[i];
        }
    });
    for (const s of seats) {
        if (s !== seat && !Number.isInteger(tileCounts[s])) tileCounts[s] = 7;
    }

    // Fichas no vistas: todas menos mesa menos mano propia. Se
    // conoce el conjunto, no dónde está cada ficha.
    const enMesa = board.tiles || [];
    const maxVista = Math.max(
        0,
        ...hand.flatMap((f) => [f.a, f.b]),
        ...enMesa.flatMap((f) => [f.a, f.b])
    );
    const maxValue = Number.isInteger(ctx.maxValue)
        ? ctx.maxValue
        : Math.max(6, maxVista);
    const vistas = new Set([
        ...enMesa.map((f) => f.id),
        ...hand.map((f) => f.id),
    ]);
    const noVistas = [];
    for (let a = 0; a <= maxValue; a++) {
        for (let b = a; b <= maxValue; b++) {
            const id = `${a}-${b}`;
            if (!vistas.has(id)) noVistas.push({ a, b, id });
        }
    }

    const otros = seats.filter((s) => s !== seat);
    const sumaOtros = otros.reduce((s, asiento) => s + tileCounts[asiento], 0);
    const hasStock = typeof ctx.hasStock === 'boolean'
        ? ctx.hasStock
        : Number.isInteger(ctx.stockCount)
            ? ctx.stockCount > 0
            : noVistas.length > sumaOtros;
    // Fichas no vistas que no están en manos ajenas: pozo si lo
    // hay, o apartadas sin usar (Block). Si las cuentas no
    // cuadran (situación artificial de prueba), se ajusta aquí
    // sin inventar manos: sobrante al pozo/apartadas, faltante
    // se descuenta primero de ahí.
    let restoNoVisto = Math.max(0, noVistas.length - sumaOtros);
    if (Number.isInteger(ctx.stockCount) && hasStock) {
        restoNoVisto = Math.max(ctx.stockCount, restoNoVisto);
        if (sumaOtros + restoNoVisto > noVistas.length) {
            restoNoVisto = Math.max(0, noVistas.length - sumaOtros);
        }
    }

    // Pases oídos. Un pase dice «no tengo ninguno de estos dos
    // números» en ese momento. Es seguro para el resto de la mano
    // si no hay pozo o si solo se pasa con el pozo vacío (robar
    // hasta poder jugar). Con «robar una y pasar» puede robar
    // después una ficha de ese número: ahí el pase solo es una
    // pista débil y se trata como tal.
    const paseSeguro = !hasStock || ctx.drawRule !== 'unaYPasar';
    const faltasSeguras = new Map();
    const faltasDebiles = new Map();
    for (const pase of ctx.passes || []) {
        if (!pase || pase.seat === seat || !Array.isArray(pase.ends)) continue;
        const destino = paseSeguro ? faltasSeguras : faltasDebiles;
        if (!destino.has(pase.seat)) destino.set(pase.seat, new Set());
        for (const v of pase.ends) {
            if (Number.isInteger(v)) destino.get(pase.seat).add(v);
        }
    }

    return {
        seat,
        seats,
        nextSeat,
        partnerSeat,
        rivalSeats: otros.filter((s) => s !== partnerSeat),
        tileCounts,
        noVistas,
        restoNoVisto,
        hasStock,
        drawRule: ctx.drawRule === 'unaYPasar' ? 'unaYPasar' : 'hastaPoderJugar',
        cierrePuntuacion: ctx.blockedScoring === 'diferencia'
            ? 'diferencia'
            : 'puntosDelRival',
        faltasSeguras,
        faltasDebiles,
    };
}

/** Probabilidad de que una mano de k fichas, sacada de un grupo
 * de `grupo` fichas de las que `utiles` sirven, tenga al menos
 * una útil. Cuenta hipergeométrica sencilla. */
function probAlMenosUna(grupo, utiles, k) {
    if (k <= 0 || utiles <= 0) return 0;
    if (k >= grupo) return 1;
    let sinUtil = 1;
    for (let i = 0; i < k; i++) {
        sinUtil *= (grupo - utiles - i) / (grupo - i);
        if (sinUtil <= 0) return 1;
    }
    return 1 - sinUtil;
}

/**
 * Probabilidad estimada de que un asiento pueda jugar en los
 * extremos dados, solo con información pública: las fichas no
 * vistas, cuántas tiene y los números a los que ya pasó. Si pasó
 * seguro a un número, las fichas de ese número están en otra
 * parte y salen del grupo posible para su mano.
 */
function probPuedeJugar(info, asiento, left, right) {
    const k = info.tileCounts[asiento] ?? 0;
    if (k <= 0) return 0;
    const seguras = info.faltasSeguras.get(asiento) || new Set();
    const debiles = info.faltasDebiles.get(asiento) || new Set();

    const probConFaltas = (faltas) => {
        const grupo = info.noVistas.filter(
            (f) => !faltas.has(f.a) && !faltas.has(f.b)
        );
        const utiles = grupo.filter(
            (f) =>
                (!faltas.has(left) && (f.a === left || f.b === left)) ||
                (!faltas.has(right) && (f.a === right || f.b === right))
        ).length;
        return probAlMenosUna(grupo.length, utiles, Math.min(k, grupo.length));
    };

    const p = probConFaltas(seguras);
    if (debiles.size === 0) return p;
    // Pista débil: entre «seguro que no lo tiene» y no saber nada.
    const pBaja = probConFaltas(new Set([...seguras, ...debiles]));
    return pBaja + 0.45 * (p - pBaja);
}

/** Valoración del difícil sin imaginar repartos: medio + cuenta. */
function puntuacionDificil(board, hand, tile, side, info) {
    const resto = manoRestante(hand, tile);
    const { left, right, nuevo } = extremosTras(board, tile, side);
    let score = puntuacionMedia(board, hand, tile, side) * 0.85;

    const noVistasCon = (v) =>
        info.noVistas.filter((f) => f.a === v || f.b === v).length;
    const restoCon = (v) => cuantasCon(resto, v);
    const puntosResto = resto.reduce((s, f) => s + puntos(f), 0);
    const mediaNoVista = info.noVistas.length
        ? info.noVistas.reduce((s, f) => s + puntos(f), 0) / info.noVistas.length
        : 0;
    const pozoConFichas = info.hasStock && info.restoNoVisto > 0;

    // El rival que juega justo después: no dejarle extremos que
    // probablemente tenga. Pesa muchísimo más si le queda una
    // sola ficha (podría dominar) o dos, y si a ti te quedan
    // pocas (es una carrera por salir).
    const rivalSiguiente = info.nextSeat !== info.partnerSeat
        ? info.nextSeat
        : info.rivalSeats[0];
    if (rivalSiguiente) {
        const pRival = probPuedeJugar(info, rivalSiguiente, left, right);
        const fichasRival = info.tileCounts[rivalSiguiente] ?? 7;
        let peso = 26;
        if (fichasRival <= 1) peso = 64;
        else if (fichasRival === 2) peso = 42;
        if (hand.length <= 2) peso *= 1.25;
        score -= peso * pRival;
        // Hacerle pasar (o robar) es ganar un turno: con pozo
        // vale menos, porque robando puede encontrar jugada.
        score += (1 - pRival) * (pozoConFichas ? 6 : 13);
    }

    // Los demás rivales (parejas) juegan más tarde: pesa menos.
    for (const rival of info.rivalSeats) {
        if (rival === rivalSiguiente) continue;
        score -= 7 * probPuedeJugar(info, rival, left, right);
    }

    // En parejas, dejarle jugada al compañero, sobre todo si le
    // quedan pocas fichas y puede dominar. Si pasó a los dos
    // extremos, su probabilidad es cero y esto ya lo castiga.
    if (info.partnerSeat) {
        const pCompanero = probPuedeJugar(info, info.partnerSeat, left, right);
        const fichasCompanero = info.tileCounts[info.partnerSeat] ?? 7;
        score += (fichasCompanero <= 2 ? 30 : 15) * pCompanero;
        const faltas = info.faltasSeguras.get(info.partnerSeat);
        if (faltas && faltas.has(left) && faltas.has(right)) score -= 14;
    }

    // Control de un número: si de un extremo apenas quedan
    // fichas por salir y tú conservas de ese número, ese extremo
    // es casi tuyo. Si quedan muchas por salir, es un extremo
    // que probablemente le sirve a alguien.
    for (const v of new Set([left, right])) {
        const quedan = noVistasCon(v);
        if (quedan === 0 && restoCon(v) > 0) score += 13;
        else if (quedan <= 1 && restoCon(v) >= 2) score += 7;
        score -= Math.max(0, quedan - restoCon(v) * 1.5) * 0.8;
    }
    // Firmeza en el número que dejas: tus fichas de ese número
    // contra las que quedan por salir.
    score += Math.min(10, restoCon(nuevo) * 3 - noVistasCon(nuevo) * 0.5);

    // Cierre: si ya no queda ninguna ficha por salir que encaje
    // en los extremos, nadie más puede jugar salvo tú con tu
    // reserva. Cerrar conviene si tus puntos (y los esperados de
    // tu compañero) son menos que los esperados de los rivales;
    // si vas cargado de puntos, cerrar es perder la mano.
    const noVistasUtiles = info.noVistas.filter(
        (f) => f.a === left || f.b === left || f.a === right || f.b === right
    ).length;
    if (noVistasUtiles === 0 && resto.length > 0) {
        const yoPuedo = resto.some(
            (f) => f.a === left || f.b === left || f.a === right || f.b === right
        );
        if (yoPuedo) {
            score += 30; // los demás pasan y tú sigues jugando
        } else {
            const puntosPropios = puntosResto +
                (info.partnerSeat
                    ? (info.tileCounts[info.partnerSeat] ?? 0) * mediaNoVista
                    : 0);
            const puntosRivales = info.rivalSeats.reduce(
                (s, r) => s + (info.tileCounts[r] ?? 0) * mediaNoVista,
                0
            );
            if (puntosPropios < puntosRivales - 2) score += 26;
            else if (puntosPropios > puntosRivales + 2) score -= 32;
        }
    } else if (noVistasUtiles <= 2 && restoCon(left) + restoCon(right) > 0) {
        score += 6; // casi cerrado y con reserva propia
    }

    // Final de mano propio: con dos fichas, que formen camino
    // (una encaja en la mesa y la otra encaja con ella); con
    // una, que encaje en los dos extremos si puede ser.
    if (resto.length === 2) {
        const [f1, f2] = resto;
        const encaja = (f) =>
            f.a === left || f.b === left || f.a === right || f.b === right;
        const conectan =
            f1.a === f2.a || f1.a === f2.b || f1.b === f2.a || f1.b === f2.b;
        if (conectan && (encaja(f1) || encaja(f2))) score += 9;
        if (!encaja(f1) && !encaja(f2) && !pozoConFichas) score -= 12;
    }
    if (resto.length === 1) {
        const ultima = resto[0];
        const enAmbos =
            (ultima.a === left || ultima.b === left) &&
            (ultima.a === right || ultima.b === right);
        if (enAmbos) score += 14;
        else if (!pozoConFichas &&
            !(ultima.a === left || ultima.b === left ||
              ultima.a === right || ultima.b === right)) {
            score -= 12;
        }
    }

    // Al final, soltar puntos pesa más que al principio.
    if (info.noVistas.length <= 9 || hand.length <= 3) {
        score += puntos(tile) * 0.8;
    }

    return score;
}

// --- Repartos imaginados de las fichas no vistas ---
// Se inventan repartos compatibles con lo público (cuentas por
// asiento, pozo/apartadas y pases seguros) y se juega el resto
// de la mano en cada reparto con la heurística del nivel medio
// para todos. La jugada que mejor sale en promedio, gana. Los
// mismos repartos se prueban con cada jugada candidata, para
// comparar en igualdad.

function mezclar(lista, rng) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

/** Un reparto imaginado: { manos: {asiento: [fichas]}, pozo: [] }.
 * Las fichas apartadas (Block) van en `pozo` pero nunca se roban
 * porque hasStock es falso. */
function repartoImaginado(info, rng) {
    const otros = info.seats.filter((s) => s !== info.seat);
    const destinos = [
        ...otros.map((s) => ({ asiento: s, cuantas: info.tileCounts[s] })),
        { asiento: null, cuantas: info.restoNoVisto },
    ];
    const total = destinos.reduce((s, d) => s + d.cuantas, 0);
    if (total > info.noVistas.length) return null;

    const puedeRecibir = (asiento, ficha) => {
        if (!asiento) return true;
        const faltas = info.faltasSeguras.get(asiento);
        return !faltas || (!faltas.has(ficha.a) && !faltas.has(ficha.b));
    };

    for (let intento = 0; intento < 60; intento++) {
        const barajadas = mezclar(info.noVistas, rng);
        const manos = {};
        const pozo = [];
        let indice = 0;
        let vale = true;
        for (const destino of destinos) {
            const fichas = barajadas.slice(indice, indice + destino.cuantas);
            indice += destino.cuantas;
            if (destino.asiento) {
                if (!fichas.every((f) => puedeRecibir(destino.asiento, f))) {
                    vale = false;
                    break;
                }
                manos[destino.asiento] = fichas;
            } else {
                pozo.push(...fichas);
            }
        }
        if (vale) return { manos, pozo };
    }

    // Reparto guiado: primero las fichas que menos asientos
    // pueden recibir (por los pases), a un destino válido al azar.
    for (let intento = 0; intento < 60; intento++) {
        const capacidad = new Map(destinos.map((d) => [d.asiento, d.cuantas]));
        const manos = {};
        for (const s of otros) manos[s] = [];
        const pozo = [];
        const fichas = mezclar(info.noVistas, rng).sort((f1, f2) => {
            const opciones = (f) =>
                otros.filter((s) => puedeRecibir(s, f)).length;
            return opciones(f1) - opciones(f2);
        });
        let vale = true;
        for (const ficha of fichas) {
            const opciones = destinos.filter(
                (d) => capacidad.get(d.asiento) > 0 &&
                    puedeRecibir(d.asiento, ficha)
            );
            if (opciones.length === 0) {
                // Sobran fichas no vistas respecto a las cuentas:
                // van a las apartadas/pozo aunque no se roben.
                pozo.push(ficha);
                continue;
            }
            const destino = opciones[Math.floor(rng() * opciones.length)];
            capacidad.set(destino.asiento, capacidad.get(destino.asiento) - 1);
            if (destino.asiento) manos[destino.asiento].push(ficha);
            else pozo.push(ficha);
        }
        if (vale && otros.every((s) => manos[s].length === info.tileCounts[s])) {
            return { manos, pozo };
        }
    }
    return null;
}

/** Jugada rápida de la heurística media para los repartos
 * imaginados (todos juegan así dentro de la imaginación). */
function jugadaImaginada(mano, left, right, rng) {
    let mejor = null;
    let mejorPuntos = -Infinity;
    for (const ficha of mano) {
        for (const side of ['left', 'right']) {
            const extremo = side === 'left' ? left : right;
            if (ficha.a !== extremo && ficha.b !== extremo) continue;
            if (side === 'right' && left === right) continue;
            const nuevo = ficha.a === extremo ? ficha.b : ficha.a;
            const nLeft = side === 'left' ? nuevo : left;
            const nRight = side === 'right' ? nuevo : right;
            const resto = mano.filter((f) => f.id !== ficha.id);
            let score = puntos(ficha) * 1.7 + (esDoble(ficha) ? 11 : 0);
            score += resto.filter(
                (f) => f.a === nLeft || f.b === nLeft ||
                    f.a === nRight || f.b === nRight
            ).length * 3.5;
            score += cuantasCon(resto, nuevo) * 4;
            if (resto.length === 1) {
                const u = resto[0];
                score += (u.a === nLeft || u.b === nLeft ||
                    u.a === nRight || u.b === nRight) ? 18 : -14;
            }
            score += rng() * 1.5;
            if (score > mejorPuntos) {
                mejorPuntos = score;
                mejor = { ficha, left: nLeft, right: nRight };
            }
        }
    }
    return mejor;
}

/**
 * Juega el resto de la mano en un reparto imaginado tras una
 * jugada candidata y devuelve los puntos de la mano desde el
 * punto de vista de la máquina (positivo: suma su lado).
 */
function resultadoImaginado(info, reparto, restoPropio, left, right, rng) {
    const manos = {};
    for (const s of info.seats) {
        manos[s] = s === info.seat
            ? [...restoPropio]
            : [...(reparto.manos[s] || [])];
    }
    const pozo = [...reparto.pozo];
    const esMiLado = (s) => s === info.seat || s === info.partnerSeat;
    const puntosLado = (miLado) => info.seats
        .filter((s) => esMiLado(s) === miLado)
        .reduce((suma, s) => suma + manos[s].reduce((x, f) => x + puntos(f), 0), 0);

    let turno = info.nextSeat;
    let pasesSeguidos = 0;
    for (let paso = 0; paso < 300; paso++) {
        const mano = manos[turno];
        let jugada = jugadaImaginada(mano, left, right, rng);

        if (!jugada && info.hasStock && pozo.length > 0) {
            // Robar según la regla de la partida.
            do {
                mano.push(pozo.pop());
                jugada = jugadaImaginada(mano, left, right, rng);
            } while (!jugada && info.drawRule !== 'unaYPasar' && pozo.length > 0);
        }

        if (!jugada) {
            pasesSeguidos += 1;
            if (pasesSeguidos >= info.seats.length) {
                // Cierre: gana el lado con menos puntos.
                const mios = puntosLado(true);
                const suyos = puntosLado(false);
                if (mios === suyos) return 0;
                const ganaMiLado = mios < suyos;
                const premio = info.cierrePuntuacion === 'diferencia'
                    ? Math.abs(suyos - mios)
                    : Math.max(mios, suyos);
                return (ganaMiLado ? premio : -premio) + (ganaMiLado ? 6 : -6);
            }
        } else {
            pasesSeguidos = 0;
            manos[turno] = mano.filter((f) => f.id !== jugada.ficha.id);
            left = jugada.left;
            right = jugada.right;
            if (manos[turno].length === 0) {
                // Dominó de ese asiento.
                return esMiLado(turno)
                    ? puntosLado(false) + 6
                    : -puntosLado(true) - 6;
            }
        }
        turno = info.seats[(info.seats.indexOf(turno) + 1) % info.seats.length];
    }
    return 0; // no debería pasar; empate prudente
}

function selectHardMove(board, hand, jugadas, context, rng) {
    const info = informacionPublica(board, hand, context);

    // Repartos imaginados: presupuesto total acotado para que la
    // máquina responda al instante también en el teléfono.
    const porJugada = Math.max(
        40,
        Math.min(400, Math.floor(3000 / Math.max(1, jugadas.length)))
    );
    const repartos = [];
    if (info.noVistas.length > 0) {
        for (let i = 0; i < porJugada; i++) {
            const reparto = repartoImaginado(info, rng);
            if (reparto) repartos.push(reparto);
        }
    }

    return mejorSegun(
        jugadas,
        ({ tile, side }) => {
            let score = puntuacionDificil(board, hand, tile, side, info) * 0.45;
            if (repartos.length > 0) {
                const { left, right } = extremosTras(board, tile, side);
                const resto = manoRestante(hand, tile);
                let suma = 0;
                for (const reparto of repartos) {
                    suma += resultadoImaginado(
                        info, reparto, resto, left, right, rng
                    );
                }
                score += (suma / repartos.length) * 2.0;
            }
            return score;
        },
        rng
    );
}

// ---------- Entrada principal ----------

/**
 * Selecciona la jugada de la máquina según la dificultad.
 * @param {Object} board - Mesa (fichas puestas y extremos)
 * @param {Array} hand - Mano propia de la máquina
 * @param {Object} [context] - Solo información pública: pases
 *   oídos, cuentas de fichas por asiento, pozo (cuántas quedan,
 *   nunca cuáles ni su orden), compañero/rivales, turno siguiente
 *   y reglas. Ver aiContextFor en game.js.
 * @returns {Object|null} {tile, side} o null si no tiene jugada
 */
export function selectBestMove(board, hand, context = null) {
    const jugadas = jugadasPosibles(board, hand);
    if (jugadas.length === 0) return null;
    if (jugadas.length === 1) return jugadas[0];

    const rng = azarDe(context);
    switch (currentDifficulty) {
        case 'easy':
            return selectEasyMove(board, hand, jugadas, rng);
        case 'hard':
            return selectHardMove(board, hand, jugadas, context, rng);
        case 'medium':
        default:
            return selectMediumMove(board, hand, jugadas, rng);
    }
}

/**
 * Selecciona la ficha de salida cuando la mesa está vacía y no
 * hay ficha de apertura forzada (manos siguientes a la primera).
 * - easy: como un principiante, a menudo sale con una ficha
 *   floja y se guarda el doble.
 * - medium: ficha de muchos puntos, prefiriendo dobles y que le
 *   queden respuestas.
 * - hard: además busca salir de un número del que tenga varias
 *   fichas (control del palo) sin regalar puntos.
 * @param {Array} hand - Mano de la IA
 * @param {Object} [context] - Contexto público (solo se usa el
 *   azar con semilla en pruebas)
 * @returns {Object|null} Ficha elegida o null si la mano está vacía
 */
export function selectOpeningMove(hand, context = null) {
    if (!hand || hand.length === 0) return null;
    if (hand.length === 1) return hand[0];

    const rng = azarDe(context);
    const candidatas = hand.map((tile) => ({ tile, side: 'left' }));

    if (currentDifficulty === 'easy') {
        const elegida = mejorSegun(
            candidatas,
            ({ tile }, indice) =>
                puntos(tile) * 0.3 - (esDoble(tile) ? 14 : 0) - indice * 1.2,
            rng,
            30
        );
        return elegida.tile;
    }

    const elegida = mejorSegun(
        candidatas,
        ({ tile }) => {
            const resto = manoRestante(hand, tile);
            const respuestas = resto.filter(
                (f) => f.a === tile.a || f.b === tile.a ||
                    f.a === tile.b || f.b === tile.b
            ).length;
            if (currentDifficulty === 'hard') {
                const control =
                    cuantasCon(hand, tile.a) + cuantasCon(hand, tile.b);
                return puntos(tile) * 1.1 + respuestas * 2.2 +
                    control * 1.4 + (esDoble(tile) ? 2 : 0);
            }
            return puntos(tile) * 1.2 + respuestas * 1.5 +
                (esDoble(tile) ? 3 : 0);
        },
        rng
    );
    return elegida.tile;
}

/**
 * Obtiene un resumen de la estrategia de IA
 * @returns {Object} Información sobre la IA
 */
export function getAIInfo() {
    const descriptions = {
        easy: t('dificultad.facilDescripcion'),
        medium: t('dificultad.medioDescripcion'),
        hard: t('dificultad.dificilDescripcion')
    };

    return {
        difficulty: currentDifficulty,
        description: descriptions[currentDifficulty]
    };
}
