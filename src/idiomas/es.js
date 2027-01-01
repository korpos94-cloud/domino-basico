/**
 * Textos en español del dominó.
 *
 * Es el idioma completo y el de reserva: si en otro idioma falta
 * una clave, la pantalla enseña este texto en español. Las claves
 * son planas y con puntos; {nombre} se sustituye al mostrarlo.
 */
export default {
  codigo: "es",
  nombre: "Español",
  textos: {
    "app.titulo": "Dominó",
    "version.etiqueta": "Versión {numero}",
    "app.descripcion":
      "Juego de dominó doble 6 contra la máquina o contra otra persona en el mismo teléfono",

    "menu.titulo": "Dominó",
    "menu.bienvenida":
      "¡Bienvenido! Dominó doble 6 de toda la vida: contra la máquina o contra otra persona en este mismo teléfono.",
    "menu.continuar": "Continuar partida",
    "menu.continuarDetalle":
      "▶️ Continuar partida (mano {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.siguienteManoDetalle":
      "▶️ Siguiente mano (mano {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.jugadorContraMaquina": "Jugador contra máquina",
    "menu.dificultadMaquina": "Dificultad de la máquina",
    "menu.local": "1 contra 1 local",
    "menu.parejas": "Parejas 2 contra 2",
    "menu.block": "Block sin pozo contra máquina",
    "menu.blockLocal": "Block sin pozo 1 contra 1 local",
    "menu.online": "1 contra 1 online",
    "menu.proximamente": "Próximamente",
    "menu.comoSeJuega": "Cómo se juega",
    "menu.estadisticas": "Estadísticas",
    "menu.seccionDiseno": "Diseño",
    "menu.seccionInicio": "Inicio",
    "menu.seccionesEtiqueta": "Secciones del menú",
        "menu.proximamenteNota": "Aquí irán apareciendo las novedades cuando estén listas.",
    "menu.onlineNota": "Jugar contra otra persona por internet, cada uno en su teléfono.",
    "ajustes.fondos": "Fondos",
    "ajustes.fondosNota": "Gratis, sin monedas: toca un fondo y se aplica al momento.",
    "ajustes.avatares": "Avatares",
    "ajustes.avataresNota": "Tu avatar se ve junto a tu nombre en la partida.",
    "ajustes.avatarEtiqueta": "Avatar: {nombre}",
    "ajustes.avatarEstrella": "Estrella",
    "ajustes.avatarLuna": "Luna",
    "ajustes.avatarSol": "Sol",
    "ajustes.avatarHoja": "Hoja",
    "ajustes.avatarOla": "Ola",
    "ajustes.avatarRombo": "Rombo",
    "ajustes.avatarCorona": "Corona",
    "ajustes.avatarFicha": "Ficha",
    "ajustes.avatarVolante": "Volante del dos caballos",

    "dificultad.facil": "Fácil",
    "dificultad.medio": "Medio",
    "dificultad.dificil": "Difícil",
    "dificultad.facilDescripcion": "Juega como un principiante: a veces no ve la mejor jugada y se guarda los dobles",
    "dificultad.medioDescripcion": "Juega sólido: suelta dobles y puntos y conserva fichas para los extremos que deja",
    "dificultad.dificilDescripcion": "Cuenta las fichas que quedan, aprovecha los pases y cuida el final de la mano, sin ver tus fichas",

    "ajustes.titulo": "Ajustes",
    "menu.ajustes": "Ajustes",
    "ajustes.catReglas": "Reglas del juego",
    "ajustes.catMaquina": "Ajustes de máquina",
    "ajustes.catSonidoImagen": "Sonido e imagen",
    "ajustes.catAccesibilidad": "Accesibilidad",
    "ajustes.catGeneral": "General",
    "ajustes.talkbackNota": "TalkBack y otros lectores de pantalla: las fichas, los extremos y los turnos ya se anuncian con palabras. Un ajuste propio para TalkBack llegará más adelante si hace falta; de momento no hay interruptor.",
    "ajustes.bloqueoDificultad": "No se puede cambiar la dificultad con una partida en curso: la partida mezclaría dos dificultades distintas. Termina o abandona la partida y cámbiala antes de empezar la siguiente.",
    "ajustes.bloqueoRegla": "No se puede cambiar esta regla con una partida en curso: las reglas son las mismas de principio a fin. Termina o abandona la partida y cámbiala antes de empezar la siguiente.",
    "menu.onlineBloqueado": "El 1 contra 1 online aún no está listo: por eso no se puede empezar. Llegará en una versión futura; mientras tanto puedes jugar contra la máquina o en local.",
    "bloqueo.noTuTurno": "Ahora no es tu turno: espera a que te toque.",
    "bloqueo.robarSinPozo": "En este modo no hay pozo: si no puedes jugar, pasas.",
    "bloqueo.pistaNoTuTurno": "La pista solo se puede pedir en tu turno.",
    "bloqueo.pistaSinJugada": "La pista solo se puede pedir durante la mano, en tu turno.",
    "deshacer.bloqueadoOcupado": "Espera un momento: la máquina está jugando o hay una animación en marcha, y deshacer ahora dejaría la mesa a medias.",
    "deshacer.bloqueadoTurno": "Ahora no se puede deshacer: solo se deshace al empezar tu turno, antes de robar o jugar.",
    "guiada.anteriorBloqueado": "Estás en el primer paso de la guía: no hay ningún paso anterior.",
    "aviso.cerrar": "Cerrar aviso",
    "ajustes.idioma": "Idioma",
    "ajustes.metaPuntos": "Meta de puntos",
    "ajustes.metaCorta": "50 (partida corta)",
    "ajustes.metaNormal": "100 (normal)",
    "ajustes.alNoPoderJugar": "Al no poder jugar",
    "ajustes.roboHastaPoderJugar": "Hasta poder jugar",
    "ajustes.roboUnaYPasar": "Una ficha y pasar",
    "ajustes.quienSale": "Quién sale en cada mano",
    "ajustes.salidaAlterna": "Se alterna la salida",
    "ajustes.salidaGanadorAnterior": "Quien ganó la anterior",
    "ajustes.puntosCierre": "Puntos si hay cierre",
    "ajustes.cierrePuntosRival": "Puntos del rival",
    "ajustes.cierreSoloDiferencia": "Solo la diferencia",
    "ajustes.velocidadMaquina": "Velocidad de la máquina",
    "ajustes.velocidadNormal": "Normal",
    "ajustes.velocidadRapida": "Rápida",
    "ajustes.musica": "Música de fondo",
    "ajustes.volumenMusica": "Volumen de la música",
    "ajustes.volumenEfectos": "Volumen de los efectos",
    "ajustes.sonidoActivado": "Sonido activado",
    "ajustes.musicaAmbiente": "Ambiente musical",
    "ajustes.ambienteAutomatico": "Automático según el tema",
    "ajustes.ambienteVillancico": "Navidad de Petru",
    "ajustes.ambienteCalido": "Ambiente cálido",
    "ajustes.ambienteMadera": "Madera suave",
    "ajustes.ambienteNoche": "Noche tranquila",
    "ajustes.ambienteRock": "Rock de Petru",
    "ajustes.ambienteZoo": "Sabana de Petru",
    "ajustes.ambienteCoches": "Carretera clásica",
    "ajustes.tonoFicha": "Tono al colocar ficha",
    "ajustes.tonoAutomatico": "Automático según el tema",
    "ajustes.tonoClasico": "Clásico",
    "ajustes.tonoCascabelesPetru": "Cascabeles de Petru",
    "ajustes.tonoCascabelesSintetizados": "Cascabeles sintetizados",
    "ajustes.tonoMadera": "Madera suave",
    "ajustes.tonoRock": "Golpe de guitarra",
    "ajustes.tonoRobo": "Sonido al robar del pozo",
    "ajustes.roboDeslizar": "Deslizar suave",
    "ajustes.roboMadera": "Madera al deslizar",
    "ajustes.roboCascabel": "Cascabel flojito",
    "ajustes.roboNoche": "Barrido de noche",
    "ajustes.roboPua": "Roce de púa",
    "ajustes.barajado": "Animación de barajado",
    "ajustes.barajadoMenosMovimiento":
      "Tu teléfono pide menos movimiento: el barajado está apagado aunque el interruptor esté encendido.",
    "ajustes.marcarUltimaFicha": "Marcar la última ficha jugada",
    "ajustes.vistaMesa": "Vista de la mesa",
    "ajustes.vistaMesaCompleta": "Mesa completa",
    "ajustes.vistaFichasGrandes": "Fichas grandes",
    "ajustes.pantallaCompleta": "Pantalla completa",
    "ajustes.pantallaCompletaNota": "Oculta la barra de estado del teléfono. Apagada por defecto; el navegador puede pedir un toque para activarla.",
    "ajustes.daltonismo": "Ayuda para daltonismo",
    "ajustes.daltonismoLeyendaBoton":
      "Ver la leyenda de la ayuda para daltonismo",
    "ajustes.leyendaDaltonismoTitulo": "Leyenda de la ayuda para daltonismo",
    "ajustes.leyendaDaltonismoIntro":
      "Con la ayuda activada, nada importante se distingue solo por el color: cada cosa lleva su símbolo fuera de la ficha.",
    "ajustes.leyendaJugable": "Ficha jugable: puedes colocarla en este turno.",
    "ajustes.leyendaExtremoIzquierdo":
      "Extremo izquierdo de la cadena, con borde continuo.",
    "ajustes.leyendaExtremoDerecho":
      "Extremo derecho de la cadena, con borde discontinuo.",
    "ajustes.leyendaUltimaFicha":
      "Última ficha jugada: marco fino con muesca en la esquina, hasta la siguiente jugada.",
    "ajustes.leyendaHueco":
      "Si una ficha encaja en los dos extremos, toca el hueco iluminado donde quieres ponerla.",
    "ajustes.aspectoFichas": "Aspecto de las fichas",
    "ajustes.aspectoClasicas": "Clásicas (solo puntos)",
    "ajustes.aspectoPuntosNumero": "Puntos y número",
    "ajustes.aspectoSoloNumeros": "Solo números",

    "ajustes.aspectoRealistas": "Realistas (marfil)",
    "ajustes.tamanoNumero": "Tamaño del número",
    "ajustes.tamanoNormal": "Normal",
    "ajustes.tamanoGrande": "Grande",
    "ajustes.tamanoMuyGrande": "Muy grande",
    "ajustes.temaClasico": "Clásico",
    "ajustes.temaMadera": "Madera y marfil",
    "ajustes.temaOscuro": "Oscuro moderno",
    "ajustes.temaRock90": "Rock de los 90",
    
    "dado.clasico": "Pulsar el dado",
    "dado.madera": "Pulsar el dado de madera",
    "dado.oscuro": "Pulsar el dado oscuro",
    "dado.navidad": "Pulsar el dado de Navidad",
    "dado.rodando": "El dado rueda y se asienta.",
    "dado.trineo": "Papá Noel cruza en su trineo con los renos y los sacos de regalos.",
    "dado.rock90": "Pulsar el dado rock",
    "dado.rockLuces": "Se encienden los focos del escenario y aparecen púas de guitarra.",
    "ajustes.temaNavidad": "Navidad",
    "ajustes.temaZoo": "Zoo",
    "ajustes.temaCoches": "Coches clásicos",
    "dado.zoo": "Pulsar el dado del zoo",
    "dado.elefantes": "¡Elefantes! Cruzan levantando polvo y descolocan los botones. Pulsa el dado otra vez para llamar a mantenimiento.",
    "dado.mantenimiento": "El personal de mantenimiento del zoo viene a barrer y arreglar los botones.",
    "dado.zooArreglado": "Todo arreglado: los botones están en su sitio.",
    "dado.coches": "Pulsar el dado de coches clásicos",
    "dado.cocheCruza": "¡El dos caballos cruza tocando la bocina y descoloca los botones! Pulsa el dado otra vez para llamar a mantenimiento.",
    "dado.cochesMantenimiento": "El personal de mantenimiento viene a enderezar los botones.",
    "dado.cochesArreglado": "Todo arreglado: los botones están en su sitio.",
    "zoo.tocaDado": "¡Toca el dado!",
    "ajustes.funcionesEspeciales": "Funciones especiales",
    "ajustes.codigoEspecial": "Código",
    "ajustes.codigoAceptar": "Aceptar",
    "ajustes.codigoCorrecto": "¡Código correcto! Tema Navidad desbloqueado.",
    "ajustes.codigoIncorrecto": "Código incorrecto.",
    "ajustes.abandonar": "Abandonar la partida en curso",
    "desarrollador.titulo": "Desarrollador",
    "desarrollador.versionActual": "Versión actual: {numero}",
    "desarrollador.boton": "Buscar versión nueva",
    "desarrollador.nota": "Borra la copia guardada del juego y lo descarga de nuevo, por si hay una versión más nueva. Tu partida, tus ajustes y tus estadísticas se conservan.",
    "desarrollador.confirmarTitulo": "¿Buscar versión nueva?",
    "desarrollador.confirmarTexto": "Se borrará la copia guardada del juego en este teléfono y se descargará de nuevo, por si hay una versión más nueva. Tu partida guardada, tus ajustes y tus estadísticas no se borran: se conservan. Hace falta conexión a internet.",
    "desarrollador.confirmarBoton": "Sí, buscar versión nueva",
    "desarrollador.buscando": "Buscando…",
    "ajustes.notaBloqueadas":
      "Hay una partida en curso: la dificultad y las demás reglas están bloqueadas. Para cambiarlas, abandona la partida y empieza otra. Sí puedes cambiar el sonido, el idioma, la ayuda para daltonismo, la vista de la mesa, la velocidad de la máquina, el tema y el aspecto de las fichas, el barajado y la marca de la última ficha.",
    "ajustes.notaProximaPartida":
      "Las reglas se aplican a la próxima partida que empieces.",

    "como.titulo": "Cómo se juega",
    "como.seccionBasico": "Lo básico",
    "como.seccionModos": "Modos de juego",
    "como.seccionAccesibilidad": "Accesibilidad",
    "como.seccionAjustes": "Ajustes y extras",
    "como.modoIndividual":
      "Individual contra la máquina: tú contra la IA, con pozo para robar cuando no puedas jugar. La dificultad se elige en el menú o en Ajustes.",
    "como.modoLocal":
      "1 contra 1 local: dos personas en el mismo teléfono, pasándolo en cada turno para que nadie vea las fichas del otro. También hay Block local, sin pozo.",
    "como.lectorPantalla":
      "Con lector de pantalla, las fichas, los extremos, los turnos y los pases se anuncian con palabras, para poder seguir la partida sin ver la mesa.",
    "como.roboHastaPoderJugar":
      "Si no puedes jugar, robas del pozo de una en una hasta conseguir una ficha jugable. Solo pasas si el pozo se vacía y sigues sin poder jugar.",
    "como.roboUnaYPasar":
      "Si no puedes jugar, robas una sola ficha del pozo; si tampoco sirve, pasas el turno.",
    "como.salidaAlterna": "En las manos siguientes se alterna quién sale.",
    "como.salidaGanador":
      "En las manos siguientes sale quien ganó la mano anterior.",
    "como.cierrePuntosRival": "suma los puntos de las fichas del rival",
    "como.cierreDiferencia": "suma solo la diferencia de puntos",
    "como.fichas":
      "Se juega con el doble 6: 28 fichas. Cada jugador recibe 7 y quedan 14 en el pozo.",
    "como.salida":
      "En la primera mano sale quien tenga el doble más alto, y lo coloca. Si nadie tiene dobles, sale quien tenga la ficha de más puntos. {salidaSiguientes} En esas manos siguientes, quien sale puede abrir con la ficha que quiera: no tiene que ser un doble.",
    "como.colocar":
      "Solo puedes colocar una ficha si uno de sus números coincide con un extremo de la mesa. Puedes tocarla o arrastrarla con el dedo hasta la mesa: si encaja en un solo extremo vale soltarla en cualquier punto de la mesa, y si encaja en los dos, el centro de la mesa manda: soltarla en la mitad izquierda la pone en el extremo izquierdo de la cadena y en la mitad derecha en el derecho, aunque por la serpiente los dos extremos queden en el mismo lado de la pantalla. Mientras arrastras se ilumina el extremo que tocaría. Soltarla fuera de la mesa la devuelve a tu mano. Los dobles se ponen cruzados, sin reglas especiales.",
    "como.obligadoJugar":
      "Si tienes una ficha jugable, estás obligado a jugarla: no puedes pasar ni robar.",
    "como.dominar":
      "Quien coloca su última ficha gana la mano y suma los puntos de las fichas que le queden al rival.",
    "como.cierre":
      "Si nadie puede jugar y el pozo está vacío, hay cierre: gana quien tenga menos puntos en la mano y {puntuacionCierre}. Si hay empate, nadie suma.",
    "como.serpiente":
      "La cadena se coloca en serpiente desde el centro de la mesa, girando en los bordes como en una mesa de verdad. Los dos extremos libres brillan: si una ficha encaja en los dos, arrástrala a la mitad de la mesa del extremo que quieras, o tócala y luego toca el extremo iluminado.",
    "como.vistaMesa":
      "En Ajustes puedes elegir la vista de la mesa: «Mesa completa» encoge las fichas para ver toda la cadena y «Fichas grandes» las mantiene legibles y desplaza la vista. Se puede cambiar en mitad de la partida, también con el botón de la mesa.",
    "como.tema":
      "En Diseño puedes elegir el fondo (el tema): «Clásico», «Madera y marfil», «Oscuro moderno», «Zoo», «Rock de los 90» o «Coches clásicos». Solo cambia los colores, se puede cambiar en mitad de la partida y queda guardado. En los temas Zoo, Rock de los 90 y Coches clásicos, prueba a pulsar el dado del título.",
    "como.daltonismo":
      "En Ajustes, la «Ayuda para daltonismo» marca los extremos con símbolos (● y ▲) en etiquetas fuera de las fichas y las fichas jugables con un ✓ en una insignia fuera de la esquina, para no depender solo del color ni tapar los puntos. Se puede cambiar en mitad de la partida.",
    "como.aspectoFichas":
      "En Ajustes, el «Aspecto de las fichas» deja elegir entre «Clásicas» (solo puntos), «Puntos y número» (el número en la esquina de cada mitad) y «Solo números» (número grande en cada mitad, sin puntos, con tamaño ajustable), para quien le cuesta contar los puntos. También se puede cambiar en mitad de la partida.",
    "como.ultimaFicha":
      "La última ficha jugada se marca con un pulso suave de luz al colocarse y un marco fino con una muesca en la esquina, que se queda hasta la siguiente jugada; en parejas el marco lleva el color de quien la puso. En Ajustes, «Marcar la última ficha jugada» lo activa o desactiva, también en mitad de partida.",
    "como.barajado":
      "Al empezar cada mano se barajan y reparten las fichas con una animación y sonido suave de fichas, como en una mesa de verdad; tocando la pantalla se salta. Puedes desactivarla en Ajustes; también se apaga sola si tu teléfono pide menos movimiento.",
    "como.velocidadMaquina":
      "En parejas las máquinas juegan una a una, con una pausa para ver quién juega y qué ficha pone. En Ajustes, «Velocidad de la máquina» puede ponerse rápida si prefieres menos espera.",
    "como.robar":
      "Si no puedes jugar, aparece un botón grande para robar una ficha del pozo, que está en la esquina de la mesa con su cuenta.",
    "como.guardado":
      "La partida se guarda sola en este teléfono después de cada jugada: si cierras el juego, al volver puedes continuarla desde el menú. En 1 contra 1 local, al continuar se pasa primero el teléfono a quien tiene el turno.",
    "como.meta": "Gana la partida quien llegue a {meta} puntos.",
    "como.parejas":
      "Parejas 2 contra 2: tú y tu compañero máquina, sentados enfrente, contra dos rivales máquina. Se reparten las 28 fichas, 7 a cada uno, y no hay pozo: quien no puede jugar, pasa. En la primera mano sale quien tenga el doble seis y lo coloca; después la salida rota al siguiente jugador y abre con la ficha que quiera. Cuando alguien domina, su pareja suma los puntos que les queden a los dos rivales. Si hay cierre, gana la pareja con menos puntos entre sus dos manos y suma los de los rivales; empate, nadie suma. Hay mesas que también cuentan los puntos del compañero: aquí no, como en el individual. Tu compañero máquina recuerda los pases que se oyen para no dejarte los números que no tienes.",
    "como.block":
      "Block sin pozo: 7 fichas para cada uno y las 14 restantes quedan apartadas, sin usar. No se roba: quien no puede jugar, pasa. La salida, el cierre y los puntos son como en el dominó de siempre: primera mano con el doble más alto, quien domina suma los puntos del rival y en el cierre gana quien tenga menos puntos y suma los del rival. En otras mesas el cierre suma solo la diferencia; aquí manda tu ajuste de «Puntos si hay cierre».",

    "juego.menu": "Menú",
    "juego.volverAlMenuTitulo": "Volver al menú",
    "juego.reiniciar": "Reiniciar",
    "juego.reiniciarTitulo": "Reiniciar la partida completa a cero",
    "juego.fichas": "{n} fichas",
    "juego.fichaUna": "1 ficha",
    "juego.turno": "Turno: {quien}",
    "juego.meta": "Meta: {meta}",
    "juego.robarUna": "Robar una ficha",
    "juego.rendirse": "Rendirse",
    "juego.rendirseTitulo": "Rendirse y abandonar la partida",
    "juego.modoMaquina": "Contra la máquina",
    "juego.modoLocal": "1 contra 1 local",
    "juego.modoParejas": "Parejas 2 contra 2",
    "juego.modoBlock": "Block sin pozo",
    "juego.modoBlockLocal": "Block local sin pozo",
    "juego.sinPozo": "Sin pozo",
    "juego.sinPozoAria": "Sin pozo: quien no puede jugar, pasa",
    "juego.infoPartida": "{modo} · a {meta} · Mano {mano}",
    "juego.pozoAria": "Pozo: {n} fichas",
    "robo.frase1": "No puedes jugar, por favor roba una ficha",
    "robo.frase2": "Sigues sin poder jugar, roba otra ficha",
    "robo.malaSuerte": "¡Mala suerte, vuelve a robar!",
    "robo.otraMas": "Otra más, a ver si hay suerte",
    "robo.castigando": "El pozo te está castigando hoy",
    "robo.pasarFrase": "No puedes jugar y el pozo está vacío",
    "robo.pasarFraseSinPozo": "No puedes jugar: en este modo se pasa",
    "robo.barajando": "Barajando las fichas…",
    "robo.repartiendo": "Repartiendo las fichas…",
    "juego.pasar": "Pasar",
    "juego.pista": "Pista",
    "juego.accionesAbrir": "Abrir acciones de partida",
    "juego.accionesCerrar": "Cerrar acciones de partida",
    "juego.pozo": "Pozo",

    "pasar.titulo": "Pasa el teléfono",
    "pasar.tituloA": "Pasa el teléfono a {quien}",
    "pasar.texto":
      "Que el otro jugador no mire. Cuando estés listo, pulsa el botón para ver tus fichas.",
    "pasar.listo": "Estoy listo, ver mis fichas",

    "modal.titulo": "Título",
    "modal.contenido": "Contenido del modal",
    "modal.cerrar": "Cerrar",

    "nombres.tu": "Tú",
    "nombres.ia": "IA",
    "nombres.jugador1": "Jugador 1",
    "nombres.jugador2": "Jugador 2",
    "nombres.companero": "Compañero",
    "nombres.rival1": "Rival 1",
    "nombres.rival2": "Rival 2",
    "nombres.tuPareja": "Tu pareja",
    "nombres.rivales": "Rivales",

    "confirmar.abandonarYEmpezarOtra":
      "Hay una partida en curso. ¿La abandonas y empiezas otra?",
    "confirmar.abandonar":
      "¿Abandonar la partida en curso? Se perderá el marcador.",
    "confirmar.rendirse":
      "¿Rendirse? Abandonas esta partida y se perderá el marcador.",
    "confirmar.reiniciar":
      "¿Reiniciar la partida completa? El marcador volverá a cero.",
    "confirmar.cancelar": "Cancelar",
    "confirmar.tituloRendirse": "¿Rendirse?",
    "confirmar.rendirseBoton": "Sí, rendirme",
    "confirmar.tituloAbandonar": "¿Abandonar la partida?",
    "confirmar.abandonarBoton": "Sí, abandonar",
    "confirmar.tituloReiniciar": "¿Reiniciar la partida?",
    "confirmar.reiniciarBoton": "Sí, reiniciar",

    "salida.conDoble": "Sale {quien} con el doble {valor}.",
    "salida.conMasPuntos":
      "Sale {quien} con el {a}-{b}, la ficha de más puntos.",
    "salida.simple": "Sale {quien}.",

    "mensaje.primeraFichaSalida":
      "La primera ficha tiene que ser la de salida.",
    "mensaje.fichaNoEncaja": "Esa ficha no encaja en ningún extremo.",
    "mensaje.dosExtremos":
      "Esa ficha encaja en los dos extremos: toca el extremo iluminado donde quieres ponerla.",
    "mensaje.dosExtremosDaltonismo":
      "Esa ficha encaja en los dos extremos: toca el extremo ● o el ▲ donde quieres ponerla.",
    "mensaje.tienesJugableNoRobar":
      "Tienes una ficha jugable: no puedes robar.",
    "mensaje.pozoVacioPasar": "El pozo está vacío: tienes que pasar.",
    "mensaje.hasRobadoPuedesJugar": "Has robado y ya puedes jugar.",
    "mensaje.sigueSinEncajarRobaOtra": "Sigue sin encajar: roba otra.",
    "mensaje.hasRobadoPasaTurno":
      "Has robado y sigue sin encajar: pasa el turno.",
    "mensaje.pasa": "{quien} pasa.",
    "mensaje.tuTurno": "Tu turno.",
    "mensaje.tuTurnoTrasAccion": "{accion} Tu turno.",
    "mensaje.tienesJugableNoPasar":
      "Tienes una ficha jugable: no puedes pasar.",
    "mensaje.quedanPozoRobar":
      "Todavía quedan fichas en el pozo: tienes que robar.",
    "mensaje.pistaNingunaRoba": "Ninguna ficha encaja: roba del pozo.",
    "mensaje.pistaNingunaPasa":
      "Ninguna ficha encaja y el pozo está vacío: pasa.",
    "mensaje.pistaNingunaPasaSinPozo":
      "Ninguna ficha encaja y no hay pozo: pasa.",

    "juego.deshacer": "Deshacer",
    "juego.deshacerTitulo":
      "Deshace tu último turno completo y la respuesta de la máquina",
    "deshacer.noDisponibleModo":
      "Deshacer solo está disponible contra la máquina: en parejas y en local enseñaría fichas ya vistas.",
    "deshacer.hecho": "Turno deshecho. Tu turno.",
    "deshacer.nada": "No hay ningún turno completo que deshacer.",

    "pista.recomienda":
      "Te recomiendo el {a}-{b} en el extremo {extremo}, marcado con ◆.",
    "pista.recomiendaSalida":
      "Te recomiendo salir con el {a}-{b}, marcado con ◆.",
    "pista.extremoIzquierdo": "izquierdo",
    "pista.extremoDerecho": "derecho",
    "pista.recomendadaAria":
      "Ficha {a}-{b} recomendada por la pista, para el extremo {extremo}",
    "pista.motivo.ganaMano":
      "Con esa ficha te quedas sin fichas y ganas la mano.",
    "pista.motivo.muchosPuntos":
      "Te quitas {n} puntos de encima, que es lo que más pesa si la mano se cierra.",
    "pista.motivo.esDoble":
      "Es un doble: solo encaja por el {valor}, mejor soltarlo ahora que quedártelo esperando.",
    "pista.motivo.teDejaSeguir":
      "Te deja seguir jugando: te quedan {n} fichas que encajan en los extremos que deja.",
    "pista.motivo.sinRespuesta":
      "Te deja sin respuesta a tus propios extremos, pero es la que menos te perjudica de las que encajan.",
    "pista.motivo.extremosIguales":
      "Deja los dos extremos con el {valor}: al rival solo le vale ese número.",
    "pista.motivo.cierraExtremo":
      "Cierra ese extremo: ya no queda fuera ninguna ficha con el {valor}, así que el rival no puede jugar por ahí.",
    "pista.motivo.rivalPaso":
      "El rival ya pasó al {valor} y esta jugada se lo deja en un extremo: puede hacerle pasar otra vez.",
    "pista.motivo.cuidaCompanero":
      "No le deja a tu compañero los números a los que ya pasó.",
    "pista.motivo.unicaJugada": "Es tu única jugada posible.",
    "pista.motivo.salidaForzada":
      "Es la ficha de salida de la primera mano: hay que salir con ella.",
    "pista.motivo.salidaConRespuesta":
      "Te quedan {n} fichas que comparten número con ella, así conservas respuesta.",
    "pista.motivo.salidaEquilibrada":
      "Es la salida que mejor te deja de tu mano.",
    "pista.motivo.equilibrada":
      "Es la que mejor te deja de las que encajan.",

    "maquina.noPuedeRoba": "La máquina no puede jugar: roba del pozo…",
    "maquina.robaUltima": "La máquina roba la última ficha del pozo.",
    "maquina.robaUnaPasa":
      "La máquina roba una ficha y sigue sin poder jugar: pasa.",
    "maquina.robaOtraYPuede":
      "La máquina roba otra ficha (lleva {n}) y ya puede jugar.",
    "maquina.robaUnaYPuede": "La máquina roba una ficha y ya puede jugar.",
    "maquina.sigueRobaOtra":
      "Sigue sin encajar: la máquina roba otra ficha… (lleva {n})",
    "maquina.robaUnaPozo": "La máquina roba una ficha del pozo…",
    "maquina.noPuedePasa":
      "La máquina no puede jugar y el pozo está vacío: pasa.",
    "maquina.pasa": "{quien} no puede jugar: pasa.",
    "maquina.juega": "{quien} juega.",
    "maquina.juegaMaquina": "La máquina juega.",
    "maquina.turno": "Turno de {quien}…",
    "maquina.turnoMaquina": "Turno de la máquina…",

    "ui.oponenteIA": "🤖 Oponente (IA)",
    "ui.tuMano": "👤 Tu mano",
    "ui.companero": "🤝 Tu compañero",
    "ui.manoDe": "Mano de {quien}: {n} fichas boca abajo",
    "ui.partidaTerminada": "Partida terminada",
    "ui.manoTerminada": "Mano terminada",
    "ui.mesaVacia": "Mesa vacía",
    "ui.colocaPrimera": "Coloca la primera ficha para comenzar",
    "ui.extremoIzquierdo": "Extremo izquierdo: {valor}",
    "ui.extremoDerecho": "Extremo derecho: {valor}",
    "ui.colocarExtremoIzquierdo": "Colocar en el extremo izquierdo",
    "ui.colocarExtremoDerecho": "Colocar en el extremo derecho",
    "ui.noQuedanFichas": "¡No quedan fichas!",
    "ui.esperaORoba": "Espera tu turno o roba del pozo",
    "ui.sinFichas": "Sin fichas",
    "ui.pozoVacio": "Pozo vacío",
    "ui.fichas": "fichas",
    "ui.preparando": "Preparando juego...",
    "ui.turnoDe": "Turno de {quien}",
    "ui.tuTurno": "Tu turno",
    "ui.seleccionaFicha": "{prefijo} - Selecciona una ficha para jugar",
    "ui.noJugablesRoba": "{prefijo} - No hay fichas jugables. Roba del pozo",
    "ui.noJugablesPasa": "{prefijo} - No hay fichas jugables. Pasa turno",
    "ui.turnoIA": "Turno de la IA...",
    "ui.empate": "🤝 Empate",
    "ui.ganadoLocalPartida": "🎉 ¡{quien} ha ganado la partida! 🎉",
    "ui.ganadoLocalMano": "🎉 ¡{quien} ha ganado la mano! 🎉",
    "ui.hasGanadoPartida": "🎉 ¡Has ganado la partida! 🎉",
    "ui.hasGanado": "🎉 ¡Has ganado! 🎉",
    "ui.iaGanadoPartida":
      "😔 La IA ha ganado la partida. ¡Inténtalo de nuevo!",
    "ui.iaGanado": "😔 La IA ha ganado. ¡Inténtalo de nuevo!",

    "modal.aceptar": "Aceptar",
    "modal.siguienteMano": "Siguiente mano",
    "modal.volverAlMenu": "Volver al menú",
    "modal.jugarOtraPartida": "Jugar otra partida",
    "modal.empate": "Empate",
    "modal.empateNadieSuma": "Empate: nadie suma puntos en esta mano",
    "modal.hasGanadoPartidaTitulo": "🏆 ¡Has ganado la partida!",
    "modal.iaGanadoPartidaTitulo": "🏆 La IA ha ganado la partida",
    "modal.haGanadoPartidaTitulo": "🏆 {quien} ha ganado la partida",
    "modal.felicitaciones": "¡Felicitaciones! Has ganado la partida",
    "modal.iaGanadoEstaVez": "La IA ha ganado la partida esta vez",
    "modal.haGanadoPartida": "{quien} ha ganado la partida",
    "modal.hasGanadoManoTitulo": "¡Has ganado la mano!",
    "modal.iaGanadoManoTitulo": "La IA ha ganado la mano",
    "modal.haGanadoManoTitulo": "{quien} ha ganado la mano",
    "modal.hasGanadoEstaMano": "Has ganado esta mano",
    "modal.iaGanadoEstaMano": "La IA ha ganado esta mano",
    "modal.haGanadoEstaMano": "{quien} ha ganado esta mano",
    "modal.puntosPara": "+{puntos} puntos para {quien}",
    "modal.finPartida": "Fin de la partida",
    "modal.ningunJugadorPuedeMover": "Ningún jugador puede mover",
    "modal.menosPuntosGana": "El jugador con menos puntos gana",
    "modal.empateLinea": "🤝 Empate",
    "modal.tuGanas": "¡Tú ganas! 🎉",
    "modal.iaGana": "IA gana 😔",
    "modal.gana": "¡{quien} gana! 🎉",
    "modal.haGanadoPartidaLinea": "🏆 {quien} ha ganado la partida",
    "modal.dominoDe": "Dominó de {quien}",
    "modal.hasDominado": "¡Has dominado!",
    "modal.cierre": "Cierre",
    "modal.puntosGrandes": "+{puntos} para {quien}",
    "modal.faltan": "faltan {n}",
    "modal.metaAlcanzada": "meta alcanzada",
    "modal.fichasRestantesDe": "Fichas restantes de {quien}",
    "modal.sinFichasRestantes": "Sin fichas restantes",
    "modal.suman": "suman {n}",

    "estadisticas.titulo": "Estadísticas",
    "estadisticas.nota":
      "Se guardan solo en este teléfono. En los modos locales, el marcador es Jugador 1 – Jugador 2 y la victoria es de Jugador 1.",
    "estadisticas.sinDatos":
      "Todavía no hay partidas registradas. Termina una partida y aquí verás tus números.",
    "estadisticas.total": "Total",
    "estadisticas.partidasTerminadas": "Partidas terminadas",
    "estadisticas.ganadas": "Ganadas",
    "estadisticas.perdidas": "Perdidas",
    "estadisticas.abandonadas": "Abandonadas",
    "estadisticas.rachaActual": "Racha actual de victorias",
    "estadisticas.mejorRacha": "Mejor racha de victorias",
    "estadisticas.manos": "Manos",
    "estadisticas.manosValor": "{ganadas} ganadas – {perdidas} perdidas",
    "estadisticas.puntos": "Puntos",
    "estadisticas.puntosValor": "{favor} a favor – {contra} en contra",
    "estadisticas.dificultadValor": "Dificultad: {dificultad}",
    "estadisticas.historial": "Últimas partidas",
    "estadisticas.victoria": "Victoria",
    "estadisticas.derrota": "Derrota",
    "estadisticas.abandonada": "Abandonada",
    "estadisticas.modoConDificultad": "{modo} ({dificultad})",
    "estadisticas.marcador":
      "Marcador {jugador}–{oponente} · manos {manosJugador}–{manosOponente}",
    "estadisticas.borrar": "Borrar estadísticas",
    "estadisticas.borrarTitulo": "¿Borrar las estadísticas?",
    "estadisticas.borrarTexto":
      "Se borrarán las estadísticas y el historial de este teléfono. No se borra la partida guardada ni tus ajustes. No se puede deshacer.",
    "estadisticas.borrarBoton": "Sí, borrar",
    "estadisticas.borradas": "Estadísticas borradas.",
    "guiada.titulo": "Tu primera partida",
    "guiada.contador": "Paso {actual} de {total}",
    "guiada.anterior": "Anterior",
    "guiada.siguiente": "Siguiente",
    "guiada.saltar": "Saltar la guía",
    "guiada.empezar": "¡A jugar!",
    "guiada.verDeNuevo": "Ver la guía de la primera partida",
    "guiada.paso1Titulo": "El objetivo",
    "guiada.paso1Texto":
      "En la mesa se forma una cadena de fichas. En tu turno colocas una ficha tuya pegada a uno de los dos extremos de la cadena, haciendo coincidir los números que se tocan. Gana la mano quien se quede sin fichas.",
    "guiada.paso2Titulo": "Toca una ficha jugable",
    "guiada.paso2Texto":
      "Tus fichas están abajo. Las que puedes colocar en este turno se iluminan (y llevan un ✓ si activaste la ayuda para daltonismo en Ajustes). Toca una de ellas para jugarla, o arrástrala con el dedo hasta la mesa.",
    "guiada.paso3Titulo": "Elige el extremo",
    "guiada.paso3Texto":
      "Si tu ficha encaja en los dos extremos de la cadena, los dos se iluminan: toca el extremo donde quieres ponerla. Si solo encaja en uno, se coloca sola al tocar la ficha.",
    "guiada.paso4Titulo": "Si no puedes jugar, roba o pasa",
    "guiada.paso4Texto":
      "Si ninguna ficha tuya encaja, aparecerá un botón grande para robar una ficha del pozo. Si el pozo se vacía, o juegas un modo sin pozo como Block o Parejas, pasas el turno. Si tienes una ficha jugable, estás obligado a jugarla.",
    "guiada.paso5Titulo": "Ganar la mano",
    "guiada.paso5Texto":
      "Quien coloca su última ficha gana la mano y suma los puntos de las fichas que le queden al rival. Si nadie puede mover, hay cierre: gana la mano quien tenga menos puntos en la mano.",
    "guiada.paso6Titulo": "Llegar a la meta",
    "guiada.paso6Texto":
      "Las manos se van sumando y gana la partida quien llegue a {meta} puntos. Puedes cambiar la meta y otras reglas en Ajustes, y volver a ver esta guía cuando quieras desde «Cómo se juega». ¡A jugar!",

    "reglas.nombre.espanola": "Dominó español",
    "reglas.nombre.parejas": "Parejas españolas",
    "reglas.nombre.block": "Block sin pozo",
  },
};
