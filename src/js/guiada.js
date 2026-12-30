/**
 * Primera partida guiada: una guía breve de 6 pasos, en lenguaje
 * llano, que se enseña sola la primera vez que se abre el juego
 * (sobre el menú, sin tocar ninguna partida) y se puede saltar en
 * cualquier paso. Al cerrarla queda una marca en localStorage
 * para que no vuelva a salir sola; se puede volver a ver cuando
 * se quiera desde «Cómo se juega».
 *
 * Todo el texto sale de los archivos de idioma (claves guiada.*)
 * a través de la función t que pasa index.html: este módulo no
 * importa i18n.js, así la lógica de pasos y de la marca se puede
 * probar en Node sin navegador (ver pruebas-guiada.mjs).
 *
 * Si algo falla (almacenamiento bloqueado, un error al dibujar),
 * la guía simplemente no sale y el juego sigue como siempre:
 * nunca debe bloquear una partida.
 *
 * @module Guiada
 */

// Marca de «ya vio la guía». Clave propia, separada de los
// ajustes y de la partida guardada: borrarla (o jugar en otro
// teléfono) hace que la guía vuelva a salir una vez.
export const CLAVE_GUIA_VISTA = "domino_guiada_vista_v1";

// Los 6 pasos, en orden: objetivo, tocar una ficha jugable,
// elegir extremo, robar o pasar, ganar la mano y llegar a la
// meta. Cada paso es un título corto y una explicación llana.
export const PASOS_GUIADA = [
  { titulo: "guiada.paso1Titulo", texto: "guiada.paso1Texto" },
  { titulo: "guiada.paso2Titulo", texto: "guiada.paso2Texto" },
  { titulo: "guiada.paso3Titulo", texto: "guiada.paso3Texto" },
  { titulo: "guiada.paso4Titulo", texto: "guiada.paso4Texto" },
  { titulo: "guiada.paso5Titulo", texto: "guiada.paso5Texto" },
  { titulo: "guiada.paso6Titulo", texto: "guiada.paso6Texto" },
];

/**
 * ¿Toca enseñar la guía sola al abrir? Solo si nunca se ha
 * cerrado y no hay una partida guardada: si la hay, quien juega
 * ya conoce el juego (o la guía ya salió en su día) y no se le
 * interrumpe al volver a continuar.
 */
export function debeMostrarGuiada({ vista, hayPartidaGuardada } = {}) {
  return !vista && !hayPartidaGuardada;
}

/**
 * Recorrido de pasos sin pantalla: en qué paso estamos y qué
 * pasa al avanzar, retroceder, saltar o terminar. Saltar y
 * terminar cierran igual (la marca se pone al cerrar); la
 * diferencia es solo el botón que se pulsa.
 */
export function crearRecorrido(total = PASOS_GUIADA.length) {
  const pasos = Math.max(1, Math.floor(total) || 1);
  let indice = 0;
  let cerrado = false;
  return {
    get indice() {
      return indice;
    },
    get total() {
      return pasos;
    },
    get cerrado() {
      return cerrado;
    },
    esPrimero() {
      return indice === 0;
    },
    esUltimo() {
      return indice === pasos - 1;
    },
    siguiente() {
      if (cerrado) return false;
      if (indice >= pasos - 1) {
        cerrado = true;
        return false;
      }
      indice += 1;
      return true;
    },
    anterior() {
      if (cerrado || indice === 0) return false;
      indice -= 1;
      return true;
    },
    saltar() {
      cerrado = true;
    },
    terminar() {
      cerrado = true;
    },
  };
}

/** Lee la marca sin que un almacenamiento bloqueado rompa nada. */
export function leerMarca(storage) {
  try {
    return storage?.getItem(CLAVE_GUIA_VISTA) === "1";
  } catch {
    return false;
  }
}

/** Guarda la marca; devuelve si se pudo guardar. */
export function guardarMarca(storage) {
  try {
    if (!storage) return false;
    storage.setItem(CLAVE_GUIA_VISTA, "1");
    return true;
  } catch {
    return false;
  }
}

/**
 * Monta la guía (sin enseñarla todavía) y devuelve sus mandos:
 *   mostrarSiToca()  la enseña solo la primera vez, si puede
 *   abrir()          la enseña siempre (botón de «Cómo se juega»)
 *   refrescar()      repinta los textos (al cambiar de idioma)
 *   cerrar()         la cierra y pone la marca
 *   estaAbierta()
 *
 * Opciones:
 *   t                 función de textos de i18n.js
 *   storage           localStorage ya protegido (o null)
 *   hayPartidaGuardada  función que dice si hay partida guardada
 *   puedeMostrar      función que dice si ahora se puede enseñar
 *                     sola (en el menú y sin otro cartel abierto)
 *   meta              función con la meta de puntos actual, para
 *                     el paso 6 («llega a {meta} puntos»)
 */
export function iniciarGuiada(opciones = {}) {
  const t = typeof opciones.t === "function" ? opciones.t : (clave) => clave;
  const storage = opciones.storage || null;
  const hayPartidaGuardada =
    typeof opciones.hayPartidaGuardada === "function"
      ? opciones.hayPartidaGuardada
      : () => false;
  const puedeMostrar =
    typeof opciones.puedeMostrar === "function"
      ? opciones.puedeMostrar
      : () => true;
  const meta = typeof opciones.meta === "function" ? opciones.meta : () => 100;

  // Vista en esta visita aunque el almacenamiento falle: sin esto,
  // con localStorage bloqueado la guía saldría en cada visita al
  // menú dentro de la misma sesión.
  let vistaEnSesion = leerMarca(storage);
  let recorrido = null;
  let fondo = null;
  let focoAnterior = null;

  function texto(clave, parametros) {
    try {
      return t(clave, parametros);
    } catch {
      return clave;
    }
  }

  function cerrar() {
    if (!fondo) return;
    const elemento = fondo;
    fondo = null;
    recorrido = null;
    vistaEnSesion = true;
    guardarMarca(storage);
    elemento.remove();
    // El foco vuelve a donde estaba (el botón que la abrió o el
    // menú), para no dejar al lector de pantalla en el vacío.
    try {
      if (focoAnterior?.isConnected) focoAnterior.focus();
    } catch {}
    focoAnterior = null;
  }

  function pintar(moverFoco) {
    if (!fondo || !recorrido) return;
    const paso = PASOS_GUIADA[recorrido.indice];
    const parametros = { meta: meta() };
    fondo.querySelector(".guiada-titulo").textContent = texto("guiada.titulo");
    fondo.querySelector(".guiada-contador").textContent = texto(
      "guiada.contador",
      { actual: recorrido.indice + 1, total: recorrido.total }
    );
    fondo.querySelector(".guiada-numero").textContent = String(
      recorrido.indice + 1
    );
    const tituloPaso = fondo.querySelector(".guiada-paso-titulo");
    tituloPaso.textContent = texto(paso.titulo, parametros);
    fondo.querySelector(".guiada-paso-texto").textContent = texto(
      paso.texto,
      parametros
    );
    fondo.querySelectorAll(".guiada-punto").forEach((punto, i) => {
      punto.classList.toggle("guiada-punto-actual", i === recorrido.indice);
      punto.classList.toggle("guiada-punto-visto", i < recorrido.indice);
    });
    const btnAnterior = fondo.querySelector(".guiada-anterior");
    const btnSiguiente = fondo.querySelector(".guiada-siguiente");
    const btnSaltar = fondo.querySelector(".guiada-saltar");
    btnAnterior.textContent = texto("guiada.anterior");
    // Bloqueado en el primer paso, pero tocable: al tocarlo
    // explica por qué en vez de no responder (0.31.1).
    const esPrimero = recorrido.esPrimero();
    btnAnterior.removeAttribute("disabled");
    if (esPrimero) {
      btnAnterior.setAttribute("aria-disabled", "true");
      btnAnterior.classList.add("is-bloqueado");
    } else {
      btnAnterior.removeAttribute("aria-disabled");
      btnAnterior.classList.remove("is-bloqueado");
      const aviso = fondo.querySelector(".guiada-aviso");
      if (aviso) aviso.textContent = "";
    }
    btnSiguiente.textContent = texto(
      recorrido.esUltimo() ? "guiada.empezar" : "guiada.siguiente"
    );
    btnSaltar.textContent = texto("guiada.saltar");
    if (moverFoco) {
      // El foco va al título del paso: el lector de pantalla lo
      // lee al abrir y en cada paso, y desde ahí Tab llega a los
      // botones en orden (Anterior, Siguiente, Saltar).
      try {
        tituloPaso.focus({ preventScroll: true });
      } catch {}
    }
  }

  function abrir() {
    if (fondo || typeof document === "undefined") return false;
    try {
      recorrido = crearRecorrido();
      focoAnterior = document.activeElement || null;

      fondo = document.createElement("div");
      fondo.className = "guiada-fondo";
      fondo.innerHTML =
        '<div class="guiada-tarjeta" role="dialog" aria-modal="true" ' +
        'aria-labelledby="guiadaTitulo" aria-describedby="guiadaTexto">' +
        '<p class="guiada-titulo" id="guiadaTitulo"></p>' +
        '<p class="guiada-contador" aria-live="polite"></p>' +
        '<div class="guiada-cuerpo">' +
        '<span class="guiada-numero" aria-hidden="true"></span>' +
        '<div class="guiada-paso">' +
        '<h2 class="guiada-paso-titulo" tabindex="-1"></h2>' +
        '<p class="guiada-paso-texto" id="guiadaTexto"></p>' +
        "</div></div>" +
        '<div class="guiada-puntos" aria-hidden="true">' +
        PASOS_GUIADA.map(() => '<span class="guiada-punto"></span>').join("") +
        "</div>" +
        '<div class="guiada-botones">' +
        '<button type="button" class="guiada-btn guiada-anterior"></button>' +
        '<button type="button" class="guiada-btn guiada-btn-principal guiada-siguiente"></button>' +
        "</div>" +
        '<p class="guiada-aviso" aria-live="polite"></p>' +
        '<button type="button" class="guiada-btn guiada-saltar"></button>' +
        "</div>";

      fondo
        .querySelector(".guiada-anterior")
        .addEventListener("click", () => {
          if (recorrido?.esPrimero()) {
            const aviso = fondo.querySelector(".guiada-aviso");
            if (aviso) aviso.textContent = texto("guiada.anteriorBloqueado");
            return;
          }
          if (recorrido?.anterior()) pintar(true);
        });
      fondo
        .querySelector(".guiada-siguiente")
        .addEventListener("click", () => {
          if (!recorrido) return;
          if (recorrido.esUltimo()) {
            recorrido.terminar();
            cerrar();
          } else if (recorrido.siguiente()) {
            pintar(true);
          }
        });
      fondo.querySelector(".guiada-saltar").addEventListener("click", () => {
        recorrido?.saltar();
        cerrar();
      });
      // Escape salta la guía, como el botón Saltar. Tab se queda
      // dentro de la tarjeta mientras está abierta (es modal).
      fondo.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          recorrido?.saltar();
          cerrar();
          return;
        }
        if (e.key !== "Tab") return;
        const botones = [...fondo.querySelectorAll("button")];
        if (!botones.length) return;
        const primero = botones[0];
        const ultimo = botones[botones.length - 1];
        const activo = document.activeElement;
        if (e.shiftKey && (activo === primero || !botones.includes(activo))) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && activo === ultimo) {
          e.preventDefault();
          primero.focus();
        }
      });

      document.body.appendChild(fondo);
      pintar(true);
      return true;
    } catch {
      // Si algo falla al dibujarla, se retira y el juego sigue.
      try {
        fondo?.remove();
      } catch {}
      fondo = null;
      recorrido = null;
      vistaEnSesion = true;
      return false;
    }
  }

  function mostrarSiToca() {
    try {
      if (fondo) return false;
      if (
        !debeMostrarGuiada({
          vista: vistaEnSesion,
          hayPartidaGuardada: !!hayPartidaGuardada(),
        })
      ) {
        // Con partida guardada la guía no sale sola nunca más:
        // la marca se pone ya, para que tampoco salga el día que
        // esa partida se abandone.
        if (!vistaEnSesion && hayPartidaGuardada()) {
          vistaEnSesion = true;
          guardarMarca(storage);
        }
        return false;
      }
      if (!puedeMostrar()) return false;
      return abrir();
    } catch {
      return false;
    }
  }

  return {
    mostrarSiToca,
    abrir,
    cerrar,
    refrescar() {
      // Al cambiar de idioma con la guía abierta, los textos se
      // repintan en el mismo paso y sin mover el foco.
      if (fondo) pintar(false);
    },
    estaAbierta() {
      return !!fondo;
    },
  };
}
