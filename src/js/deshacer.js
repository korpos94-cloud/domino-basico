/**
 * Deshacer seguro del dominó.
 *
 * Guarda una foto exacta del estado al empezar cada turno del
 * jugador humano (solo contra la máquina: individual y Block).
 * Deshacer devuelve la foto de antes del último turno completo:
 * se van tu jugada, robo o pase y también la respuesta de la
 * máquina, y vuelven manos, pozo, mesa, marcador y turno tal
 * cual estaban. Se puede deshacer varias veces, turno a turno,
 * hasta el principio de la mano.
 *
 * En parejas y en local no hay deshacer: deshacer ahí enseñaría
 * fichas que ya se han visto o desharía jugadas de otros.
 *
 * La foto se limpia con la misma comprobación que la partida
 * guardada (save.js), así una foto corrupta nunca se restaura.
 * Las fotos viven solo en memoria: no se guardan en el teléfono.
 * Al deshacer, la pantalla guarda enseguida el estado restaurado
 * como partida guardada, así que cerrar y reabrir no resucita
 * el turno deshecho; lo que no sobrevive a cerrar es poder
 * seguir deshaciendo turnos anteriores.
 *
 * No dibuja nada ni conoce la pantalla.
 *
 * @module Deshacer
 */

import { cleanGameState } from "./save.js";

/** Modos contra la máquina en los que deshacer es seguro. */
export const MODOS_DESHACIBLES = ["ai", "block"];

export function esModoDeshacible(mode) {
  return MODOS_DESHACIBLES.includes(mode);
}

/**
 * Crea el historial de deshacer de una mano.
 *
 * Uso desde la pantalla:
 * - empezarMano(state): al repartir, continuar o cambiar de mano.
 * - alEmpezarTurnoHumano(state): cuando el turno vuelve al
 *   humano sin haber actuado todavía en ese turno. Si es el
 *   mismo turno ya fotografiado, no hace nada.
 * - registrarAccionHumana(): tras cada jugada, robo o pase del
 *   humano, para no deshacer a mitad de su propio turno (un
 *   robo a medias no es un turno completo).
 * - puedeDeshacer(state, ocupado): si el botón debe estar activo.
 * - deshacer(): devuelve la foto a restaurar, o null.
 */
export function crearHistorialDeshacer() {
  // Fotos de turnos ya completados, la última al final. La foto
  // del turno en curso va aparte hasta que el turno se completa
  // (tu acción + respuesta de la máquina + turno de vuelta).
  let completados = [];
  let fotoTurnoActual = null;
  let accionesEsteTurno = 0;
  // Huella de la foto actual, para no fotografiar dos veces el
  // mismo turno si la pantalla avisa de más.
  let huellaActual = null;

  function huella(state) {
    return [
      state?.mode,
      state?.round,
      state?.currentPlayer,
      state?.board?.tiles?.length,
      state?.playerHand?.length,
      state?.opponentHand?.length,
      state?.stock?.length,
      state?.lastAction,
    ].join("|");
  }

  function fotografiar(state) {
    if (!state || !esModoDeshacible(state.mode)) return null;
    if (state.phase !== "playing" || state.currentPlayer !== "player") {
      return null;
    }
    // Copia limpia y profunda: la misma comprobación que al
    // guardar, para restaurar solo estados que el juego acepta.
    return cleanGameState(JSON.parse(JSON.stringify(state)));
  }

  return {
    /** Mano nueva o partida continuada: historial vacío. */
    empezarMano(state) {
      completados = [];
      fotoTurnoActual = null;
      accionesEsteTurno = 0;
      huellaActual = null;
      this.alEmpezarTurnoHumano(state);
    },

    /**
     * El turno acaba de llegar al humano. La foto del turno
     * anterior pasa a deshacible y se fotografía el nuevo.
     * Avisar dos veces del mismo turno no duplica nada.
     */
    alEmpezarTurnoHumano(state) {
      const foto = fotografiar(state);
      if (!foto) return false;
      const h = huella(state);
      if (fotoTurnoActual && h === huellaActual && accionesEsteTurno === 0) {
        return false;
      }
      if (fotoTurnoActual && accionesEsteTurno > 0) {
        completados.push(fotoTurnoActual);
      }
      fotoTurnoActual = foto;
      huellaActual = h;
      accionesEsteTurno = 0;
      return true;
    },

    /** El humano ha jugado, robado o pasado en este turno. */
    registrarAccionHumana() {
      accionesEsteTurno += 1;
    },

    /** ¿Ha actuado ya el humano en el turno en curso? */
    haActuadoEsteTurno() {
      return accionesEsteTurno > 0;
    },

    /** Turnos completos que se pueden deshacer ahora mismo. */
    turnosDeshacibles() {
      return completados.length;
    },

    /**
     * ¿Debe estar activo el botón Deshacer?
     * No durante el turno de la máquina ni animaciones (ocupado),
     * no con la mano o la partida terminadas, no a mitad de tu
     * propio turno tras robar, y no en parejas ni en local.
     */
    puedeDeshacer(state, ocupado = false) {
      if (ocupado) return false;
      if (!state || !esModoDeshacible(state.mode)) return false;
      if (state.phase !== "playing" || state.matchWinner) return false;
      if (state.currentPlayer !== "player") return false;
      if (accionesEsteTurno > 0) return false;
      return completados.length > 0;
    },

    /**
     * Deshace el último turno completo y devuelve la foto exacta
     * de antes de ese turno, lista para restoreGame(). Esa foto
     * pasa a ser la del turno en curso, así que se puede seguir
     * deshaciendo el turno anterior. Devuelve null si no hay
     * nada que deshacer.
     */
    deshacer() {
      const foto = completados.pop();
      if (!foto) return null;
      fotoTurnoActual = foto;
      huellaActual = huella(foto);
      accionesEsteTurno = 0;
      // Copia nueva: quien restaura se queda con su estado y la
      // foto guardada no se toca si luego se juega otra cosa.
      return JSON.parse(JSON.stringify(foto));
    },
  };
}
