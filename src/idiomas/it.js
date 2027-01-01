/**
 * Textos en italiano del dominó.
 *
 * Traducción completa de es.js: mismas claves y mismos huecos
 * {nombre}, que se sustituyen al mostrarlos. Si una clave faltara,
 * la pantalla enseñaría el texto en español (ver src/js/i18n.js).
 */
export default {
  codigo: "it",
  nombre: "Italiano",
  textos: {
    "app.titulo": "Domino",
    "version.etiqueta": "Versione {numero}",
    "app.descripcion":
      "Gioco di domino doppio 6 contro il computer o contro un'altra persona sullo stesso telefono",

    "menu.titulo": "Domino",
    "menu.bienvenida":
      "Benvenuto! Il classico domino doppio 6: contro il computer o contro un'altra persona su questo stesso telefono.",
    "menu.continuar": "Continua la partita",
    "menu.continuarDetalle":
      "▶️ Continua la partita (mano {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.siguienteManoDetalle":
      "▶️ Mano successiva (mano {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.jugadorContraMaquina": "Giocatore contro computer",
    "menu.dificultadMaquina": "Difficoltà del computer",
    "menu.local": "1 contro 1 locale",
    "menu.parejas": "Coppie 2 contro 2",
    "menu.block": "Block senza monte contro computer",
    "menu.blockLocal": "Block senza monte 1 contro 1 in locale",
    "menu.online": "1 contro 1 online",
    "menu.proximamente": "Prossimamente",
    "menu.comoSeJuega": "Come si gioca",
    "menu.estadisticas": "Statistiche",
    "menu.seccionDiseno": "Design",
    "menu.seccionInicio": "Inizio",
    "menu.seccionesEtiqueta": "Sezioni del menu",
        "menu.proximamenteNota": "Le novità appariranno qui quando saranno pronte.",
    "menu.onlineNota": "Gioca contro un'altra persona su internet, ognuno sul proprio telefono.",
    "ajustes.fondos": "Sfondi",
    "ajustes.fondosNota": "Gratis, senza monete: tocca uno sfondo e si applica subito.",
    "ajustes.avatares": "Avatar",
    "ajustes.avataresNota": "Il tuo avatar si vede accanto al tuo nome nella partita.",
    "ajustes.avatarEtiqueta": "Avatar: {nombre}",
    "ajustes.avatarEstrella": "Stella",
    "ajustes.avatarLuna": "Luna",
    "ajustes.avatarSol": "Sole",
    "ajustes.avatarHoja": "Foglia",
    "ajustes.avatarOla": "Onda",
    "ajustes.avatarRombo": "Rombo",
    "ajustes.avatarCorona": "Corona",
    "ajustes.avatarFicha": "Tessera",
    "ajustes.avatarVolante": "Volante della Due Cavalli",

    "dificultad.facil": "Facile",
    "dificultad.medio": "Medio",
    "dificultad.dificil": "Difficile",
    "dificultad.facilDescripcion":
      "Gioca come un principiante: a volte non vede la mossa migliore e si tiene i doppi",
    "dificultad.medioDescripcion":
      "Gioca solido: si libera di doppi e di punti e conserva tessere per le estremità che lascia",
    "dificultad.dificilDescripcion":
      "Conta le tessere rimaste, sfrutta i passi e cura il finale della mano, senza vedere le tue tessere",

    "ajustes.titulo": "Impostazioni",
    "menu.ajustes": "Impostazioni",
    "ajustes.catReglas": "Regole del gioco",
    "ajustes.catMaquina": "Impostazioni della macchina",
    "ajustes.catSonidoImagen": "Audio e immagine",
    "ajustes.catAccesibilidad": "Accessibilità",
    "ajustes.catGeneral": "Generali",
    "ajustes.talkbackNota": "TalkBack e altri lettori di schermo: le tessere, le estremità e i turni sono già annunciati a parole. Un'impostazione dedicata a TalkBack arriverà più avanti se servirà; per ora non c'è nessun interruttore.",
    "ajustes.bloqueoDificultad": "Non si può cambiare la difficoltà durante una partita in corso: la partita mescolerebbe due difficoltà diverse. Finisci o abbandona la partita e cambiala prima di iniziare la successiva.",
    "ajustes.bloqueoRegla": "Non si può cambiare questa regola durante una partita in corso: le regole restano le stesse dall'inizio alla fine. Finisci o abbandona la partita e cambiala prima di iniziare la successiva.",
    "menu.onlineBloqueado": "L'1 contro 1 online non è ancora pronto: per questo non si può iniziare. Arriverà in una versione futura; intanto puoi giocare contro la macchina o in locale.",
    "bloqueo.noTuTurno": "Ora non è il tuo turno: aspetta che tocchi a te.",
    "bloqueo.robarSinPozo": "In questa modalità non c'è il pozzo: se non puoi giocare, passi.",
    "bloqueo.pistaNoTuTurno": "Il suggerimento si può chiedere solo nel tuo turno.",
    "bloqueo.pistaSinJugada": "Il suggerimento si può chiedere solo durante la mano, nel tuo turno.",
    "deshacer.bloqueadoOcupado": "Aspetta un momento: la macchina sta giocando o c'è un'animazione in corso, e annullare ora lascerebbe il tavolo a metà.",
    "deshacer.bloqueadoTurno": "Ora non si può annullare: si annulla solo all'inizio del tuo turno, prima di pescare o giocare.",
    "guiada.anteriorBloqueado": "Sei al primo passo della guida: non c'è nessun passo precedente.",
    "aviso.cerrar": "Chiudi avviso",
    "ajustes.idioma": "Lingua",
    "ajustes.metaPuntos": "Punti per vincere",
    "ajustes.metaCorta": "50 (partita breve)",
    "ajustes.metaNormal": "100 (normale)",
    "ajustes.alNoPoderJugar": "Quando non puoi giocare",
    "ajustes.roboHastaPoderJugar": "Pesca finché puoi giocare",
    "ajustes.roboUnaYPasar": "Una tessera e passa",
    "ajustes.quienSale": "Chi apre ogni mano",
    "ajustes.salidaAlterna": "L'apertura si alterna",
    "ajustes.salidaGanadorAnterior": "Chi ha vinto la precedente",
    "ajustes.puntosCierre": "Punti in caso di chiusura",
    "ajustes.cierrePuntosRival": "Punti dell'avversario",
    "ajustes.cierreSoloDiferencia": "Solo la differenza",
    "ajustes.velocidadMaquina": "Velocità del computer",
    "ajustes.velocidadNormal": "Normale",
    "ajustes.velocidadRapida": "Veloce",
    "ajustes.musica": "Musica di sottofondo",
    "ajustes.volumenMusica": "Volume della musica",
    "ajustes.volumenEfectos": "Volume degli effetti sonori",
    "ajustes.sonidoActivado": "Audio attivo",
    "ajustes.musicaAmbiente": "Ambiente musicale",
    "ajustes.ambienteAutomatico": "Automatico in base al tema",
    "ajustes.ambienteVillancico": "Natale di Petru",
    "ajustes.ambienteCalido": "Ambiente caldo",
    "ajustes.ambienteMadera": "Legno morbido",
    "ajustes.ambienteNoche": "Notte tranquilla",
    "ajustes.ambienteRock": "Rock di Petru",
    "ajustes.ambienteZoo": "Savana di Petru",
    "ajustes.ambienteCoches": "Strada classica",
    "ajustes.tonoFicha": "Suono di posa tessera",
    "ajustes.tonoAutomatico": "Automatico in base al tema",
    "ajustes.tonoClasico": "Classico",
    "ajustes.tonoCascabelesPetru": "Campanelli di Petru",
    "ajustes.tonoCascabelesSintetizados": "Campanelli sintetizzati",
    "ajustes.tonoMadera": "Legno morbido",
    "ajustes.tonoRock": "Accordo di chitarra",
    "ajustes.tonoRobo": "Suono di pesca dal tallone",
    "ajustes.roboDeslizar": "Scorrimento dolce",
    "ajustes.roboMadera": "Legno che scorre",
    "ajustes.roboCascabel": "Campanellino lieve",
    "ajustes.roboNoche": "Suono notturno",
    "ajustes.roboPua": "Sfregamento di plettro",
    "ajustes.barajado": "Animazione del mescolamento",
    "ajustes.barajadoMenosMovimiento":
      "Il tuo telefono chiede meno movimento: il mescolamento è spento anche se l'interruttore è acceso.",
    "ajustes.marcarUltimaFicha": "Evidenzia l'ultima tessera giocata",
    "ajustes.vistaMesa": "Vista del tavolo",
    "ajustes.vistaMesaCompleta": "Tavolo intero",
    "ajustes.vistaFichasGrandes": "Tessere grandi",
    "ajustes.pantallaCompleta": "Schermo intero",
    "ajustes.pantallaCompletaNota": "Nasconde la barra di stato del telefono. Disattivato per impostazione predefinita; il browser può richiedere un tocco per attivarlo.",
    "ajustes.daltonismo": "Aiuto per il daltonismo",
    "ajustes.daltonismoLeyendaBoton":
      "Vedi la legenda dell'aiuto per il daltonismo",
    "ajustes.leyendaDaltonismoTitulo": "Legenda dell'aiuto per il daltonismo",
    "ajustes.leyendaDaltonismoIntro":
      "Con l'aiuto attivo, niente di importante si distingue solo dal colore: ogni cosa porta il suo simbolo fuori dalla tessera.",
    "ajustes.leyendaJugable": "Tessera giocabile: puoi posarla in questo turno.",
    "ajustes.leyendaExtremoIzquierdo":
      "Estremità sinistra della catena, con bordo continuo.",
    "ajustes.leyendaExtremoDerecho":
      "Estremità destra della catena, con bordo tratteggiato.",
    "ajustes.leyendaUltimaFicha":
      "Ultima tessera giocata: cornice sottile con una tacca nell'angolo, fino alla mossa successiva.",
    "ajustes.leyendaHueco":
      "Se una tessera va bene a entrambe le estremità, tocca lo spazio illuminato dove vuoi posarla.",
    "ajustes.aspectoFichas": "Aspetto delle tessere",
    "ajustes.aspectoClasicas": "Classiche (solo punti)",
    "ajustes.aspectoPuntosNumero": "Punti e numero",
    "ajustes.aspectoSoloNumeros": "Solo numeri",

    "ajustes.aspectoRealistas": "Realistiche (avorio)",
    "ajustes.tamanoNumero": "Dimensione del numero",
    "ajustes.tamanoNormal": "Normale",
    "ajustes.tamanoGrande": "Grande",
    "ajustes.tamanoMuyGrande": "Molto grande",
    "ajustes.temaClasico": "Classico",
    "ajustes.temaMadera": "Legno e avorio",
    "ajustes.temaOscuro": "Scuro moderno",
    "ajustes.temaRock90": "Rock anni '90",
    
    "dado.clasico": "Tocca il dado",
    "dado.madera": "Tocca il dado di legno",
    "dado.oscuro": "Tocca il dado scuro",
    "dado.navidad": "Tocca il dado di Natale",
    "dado.rodando": "Il dado rotola e si ferma.",
    "dado.trineo": "Babbo Natale attraversa con la slitta, le renne e i sacchi di regali.",
    "dado.rock90": "Tocca il dado rock",
    "dado.rockLuces": "Si accendono le luci del palco e compaiono plettri.",
    "ajustes.temaNavidad": "Natale",
    "ajustes.temaZoo": "Zoo",
    "ajustes.temaCoches": "Auto classiche",
    "dado.zoo": "Tocca il dado dello zoo",
    "dado.elefantes": "Elefanti! Attraversano sollevando polvere e spostano i pulsanti. Tocca di nuovo il dado per chiamare la manutenzione.",
    "dado.mantenimiento": "Il personale di manutenzione dello zoo viene a spazzare e a sistemare i pulsanti.",
    "dado.zooArreglado": "Tutto sistemato: i pulsanti sono al loro posto.",
    "dado.coches": "Tocca il dado delle auto classiche",
    "dado.cocheCruza": "La Due Cavalli attraversa suonando il clacson e sposta i pulsanti! Tocca di nuovo il dado per chiamare la manutenzione.",
    "dado.cochesMantenimiento": "Il personale di manutenzione viene a raddrizzare i pulsanti.",
    "dado.cochesArreglado": "Tutto sistemato: i pulsanti sono al loro posto.",
    "zoo.tocaDado": "Tocca il dado!",
    "ajustes.funcionesEspeciales": "Funzioni speciali",
    "ajustes.codigoEspecial": "Codice",
    "ajustes.codigoAceptar": "OK",
    "ajustes.codigoCorrecto": "Codice corretto! Tema Natale sbloccato.",
    "ajustes.codigoIncorrecto": "Codice errato.",
    "ajustes.abandonar": "Abbandona la partita in corso",
    "desarrollador.titulo": "Sviluppatore",
    "desarrollador.versionActual": "Versione attuale: {numero}",
    "desarrollador.boton": "Cerca una versione nuova",
    "desarrollador.nota": "Cancella la copia salvata del gioco e lo scarica di nuovo, nel caso ci sia una versione più recente. La tua partita, le tue impostazioni e le tue statistiche vengono conservate.",
    "desarrollador.confirmarTitulo": "Cercare una versione nuova?",
    "desarrollador.confirmarTexto": "La copia salvata del gioco su questo telefono verrà cancellata e scaricata di nuovo, nel caso ci sia una versione più recente. La tua partita salvata, le tue impostazioni e le tue statistiche non vengono cancellate: vengono conservate. Serve una connessione a internet.",
    "desarrollador.confirmarBoton": "Sì, cerca una versione nuova",
    "desarrollador.buscando": "Ricerca in corso…",
    "ajustes.notaBloqueadas":
      "C'è una partita in corso: la difficoltà e le altre regole sono bloccate. Per cambiarle, abbandona la partita e iniziane un'altra. Audio, lingua, aiuto per il daltonismo, vista del tavolo, velocità del computer, tema e aspetto delle tessere, mescolamento e contrassegno dell'ultima tessera puoi invece cambiarli.",
    "ajustes.notaProximaPartida":
      "Le regole si applicano alla prossima partita che inizierai.",

    "como.titulo": "Come si gioca",
    "como.seccionBasico": "Le basi",
    "como.seccionModos": "Modalità di gioco",
    "como.seccionAccesibilidad": "Accessibilità",
    "como.seccionAjustes": "Impostazioni ed extra",
    "como.modoIndividual":
      "Singolo contro il computer: tu contro l'IA, con il monte da cui pescare quando non puoi giocare. La difficoltà si sceglie nel menu o nelle Impostazioni.",
    "como.modoLocal":
      "1 contro 1 in locale: due persone sullo stesso telefono, passandoselo a ogni turno perché nessuno veda le tessere dell'altro. C'è anche il Block in locale, senza monte.",
    "como.lectorPantalla":
      "Con lo screen reader, tessere, estremità, turni e passi vengono annunciati a parole, per seguire la partita senza vedere il tavolo.",
    "como.roboHastaPoderJugar":
      "Se non puoi giocare, peschi dal monte una tessera alla volta finché ne trovi una giocabile. Passi solo se il monte si svuota e continui a non poter giocare.",
    "como.roboUnaYPasar":
      "Se non puoi giocare, peschi una sola tessera dal monte; se non va bene nemmeno quella, passi il turno.",
    "como.salidaAlterna": "Nelle mani successive si alterna chi apre.",
    "como.salidaGanador":
      "Nelle mani successive apre chi ha vinto la mano precedente.",
    "como.cierrePuntosRival": "somma i punti delle tessere dell'avversario",
    "como.cierreDiferencia": "somma solo la differenza di punti",
    "como.fichas":
      "Si gioca con il doppio 6: 28 tessere. Ogni giocatore ne riceve 7 e ne restano 14 nel monte.",
    "como.salida":
      "Nella prima mano apre chi ha il doppio più alto, e lo posa. Se nessuno ha doppi, apre chi ha la tessera con più punti. {salidaSiguientes} In quelle mani successive, chi apre può iniziare con la tessera che vuole: non deve essere un doppio.",
    "como.colocar":
      "Puoi posare una tessera solo se uno dei suoi numeri coincide con un'estremità del tavolo. Puoi toccarla o trascinarla con il dito fino al tavolo: se va bene a una sola estremità puoi lasciarla in qualsiasi punto del tavolo, e se va bene a entrambe, decide il centro del tavolo: lasciarla nella metà sinistra la mette all'estremità sinistra della catena e nella metà destra a quella destra, anche se con il serpente le due estremità finiscono sullo stesso lato dello schermo. Mentre trascini si illumina l'estremità interessata. Lasciarla fuori dal tavolo la rimette nella tua mano. I doppi si posano di traverso, senza regole speciali.",
    "como.obligadoJugar":
      "Se hai una tessera giocabile, sei obbligato a giocarla: non puoi passare né pescare.",
    "como.dominar":
      "Chi posa la sua ultima tessera vince la mano e somma i punti delle tessere rimaste all'avversario.",
    "como.cierre":
      "Se nessuno può giocare e il monte è vuoto, c'è la chiusura: vince chi ha meno punti in mano e {puntuacionCierre}. In caso di pareggio, nessuno somma punti.",
    "como.serpiente":
      "La catena si dispone a serpente dal centro del tavolo, girando ai bordi come su un tavolo vero. Le due estremità libere brillano: se una tessera va bene a entrambe, trascinala nella metà del tavolo dell'estremità che vuoi, oppure toccala e poi tocca l'estremità illuminata.",
    "como.vistaMesa":
      "Nelle Impostazioni puoi scegliere la vista del tavolo: «Tavolo intero» rimpicciolisce le tessere per vedere tutta la catena e «Tessere grandi» le mantiene leggibili e sposta la vista. Si può cambiare a metà partita, anche con il pulsante del tavolo.",
    "como.tema":
      "In Design puoi scegliere lo sfondo (il tema): «Classico», «Legno e avorio», «Scuro moderno», «Zoo», «Rock anni '90» o «Auto classiche». Cambia solo i colori, si può cambiare a metà partita e resta salvato. Con i temi Zoo, Rock anni '90 e Auto classiche, prova a toccare il dado del titolo.",
    "como.daltonismo":
      "Nelle Impostazioni, l'«Aiuto per il daltonismo» segna le estremità con simboli (● e ▲) su etichette fuori dalle tessere e le tessere giocabili con un ✓ su un distintivo fuori dall'angolo, per non dipendere solo dal colore né coprire i punti. Si può cambiare a metà partita.",
    "como.aspectoFichas":
      "Nelle Impostazioni, l'«Aspetto delle tessere» permette di scegliere tra «Classiche» (solo punti), «Punti e numero» (il numero nell'angolo di ogni metà) e «Solo numeri» (numero grande in ogni metà, senza punti, con dimensione regolabile), per chi fatica a contare i punti. Si può cambiare anche a metà partita.",
    "como.ultimaFicha":
      "L'ultima tessera giocata viene segnata con un delicato impulso di luce quando viene posata e una cornice sottile con una tacca nell'angolo, che resta fino alla mossa successiva; nelle coppie la cornice porta il colore di chi l'ha posata. Nelle Impostazioni, «Evidenzia l'ultima tessera giocata» lo attiva o disattiva, anche a metà partita.",
    "como.barajado":
      "All'inizio di ogni mano le tessere vengono mescolate e distribuite con un'animazione e un delicato suono di tessere, come su un tavolo vero; toccando lo schermo si salta. Puoi disattivarla nelle Impostazioni; si spegne anche da sola se il tuo telefono chiede meno movimento.",
    "como.velocidadMaquina":
      "Nelle coppie i computer giocano uno alla volta, con una pausa per vedere chi gioca e quale tessera posa. Nelle Impostazioni, la «Velocità del computer» può essere impostata su veloce se preferisci aspettare meno.",
    "como.robar":
      "Se non puoi giocare, appare un grande pulsante per pescare una tessera dal monte, che si trova nell'angolo del tavolo con il suo contatore.",
    "como.guardado":
      "La partita si salva da sola su questo telefono dopo ogni mossa: se chiudi il gioco, al ritorno puoi continuarla dal menu. Nell'1 contro 1 in locale, alla ripresa il telefono passa prima a chi ha il turno.",
    "como.meta": "Vince la partita chi arriva a {meta} punti.",
    "como.parejas":
      "Coppie 2 contro 2: tu e il tuo compagno computer, seduti uno di fronte all'altro, contro due avversari computer. Si distribuiscono le 28 tessere, 7 a testa, e non c'è monte: chi non può giocare, passa. Nella prima mano apre chi ha il doppio sei e lo posa; poi l'apertura ruota al giocatore successivo, che inizia con la tessera che vuole. Quando qualcuno fa domino, la sua coppia somma i punti rimasti ai due avversari. Se c'è chiusura, vince la coppia con meno punti tra le sue due mani e somma quelli degli avversari; pareggio, nessuno somma punti. Alcuni tavoli contano anche i punti del compagno: qui no, come nel singolo. Il tuo compagno computer ricorda i passi che si sentono per non lasciarti i numeri che non hai.",
    "como.block":
      "Block senza monte: 7 tessere a testa e le 14 rimanenti restano da parte, inutilizzate. Non si pesca: chi non può giocare, passa. Apertura, chiusura e punti sono come nel domino di sempre: prima mano con il doppio più alto, chi fa domino somma i punti dell'avversario e nella chiusura vince chi ha meno punti e somma quelli dell'avversario. Su altri tavoli la chiusura somma solo la differenza; qui comanda la tua impostazione «Punti in caso di chiusura».",

    "juego.menu": "Menu",
    "juego.volverAlMenuTitulo": "Torna al menu",
    "juego.reiniciar": "Ricomincia",
    "juego.reiniciarTitulo": "Ricomincia l'intera partita da zero",
    "juego.fichas": "{n} tessere",
    "juego.fichaUna": "1 tessera",
    "juego.turno": "Turno: {quien}",
    "juego.meta": "Obiettivo: {meta}",
    "juego.robarUna": "Pesca una tessera",
    "juego.rendirse": "Arrenditi",
    "juego.rendirseTitulo": "Arrenditi e abbandona la partita",
    "juego.modoMaquina": "Contro il computer",
    "juego.modoLocal": "1 contro 1 locale",
    "juego.modoParejas": "Coppie 2 contro 2",
    "juego.modoBlock": "Block senza monte",
    "juego.modoBlockLocal": "Block in locale senza monte",
    "juego.sinPozo": "Senza monte",
    "juego.sinPozoAria": "Senza monte: chi non può giocare, passa",
    "juego.infoPartida": "{modo} · a {meta} · Mano {mano}",
    "juego.pozoAria": "Monte: {n} tessere",
    "robo.frase1": "Non puoi giocare, per favore pesca una tessera",
    "robo.frase2": "Continui a non poter giocare, pesca un'altra tessera",
    "robo.malaSuerte": "Che sfortuna, pesca ancora!",
    "robo.otraMas": "Ancora una, vediamo se c'è fortuna",
    "robo.castigando": "Il monte ti sta punendo oggi",
    "robo.pasarFrase": "Non puoi giocare e il monte è vuoto",
    "robo.pasarFraseSinPozo": "Non puoi giocare: in questa modalità si passa",
    "robo.barajando": "Mescolando le tessere…",
    "robo.repartiendo": "Distribuendo le tessere…",
    "juego.pasar": "Passa",
    "juego.pista": "Suggerimento",
    "juego.accionesAbrir": "Apri le azioni di gioco",
    "juego.accionesCerrar": "Chiudi le azioni di gioco",
    "juego.pozo": "Monte",

    "pasar.titulo": "Passa il telefono",
    "pasar.tituloA": "Passa il telefono a {quien}",
    "pasar.texto":
      "Che l'altro giocatore non guardi. Quando sei pronto, premi il pulsante per vedere le tue tessere.",
    "pasar.listo": "Sono pronto, vedi le mie tessere",

    "modal.titulo": "Titolo",
    "modal.contenido": "Contenuto della finestra",
    "modal.cerrar": "Chiudi",

    "nombres.tu": "Tu",
    "nombres.ia": "IA",
    "nombres.jugador1": "Giocatore 1",
    "nombres.jugador2": "Giocatore 2",
    "nombres.companero": "Compagno",
    "nombres.rival1": "Avversario 1",
    "nombres.rival2": "Avversario 2",
    "nombres.tuPareja": "La tua coppia",
    "nombres.rivales": "Avversari",

    "confirmar.abandonarYEmpezarOtra":
      "C'è una partita in corso. La abbandoni e ne inizi un'altra?",
    "confirmar.abandonar":
      "Abbandonare la partita in corso? Il punteggio andrà perso.",
    "confirmar.rendirse":
      "Arrenderti? Abbandoni questa partita e il punteggio andrà perso.",
    "confirmar.reiniciar":
      "Ricominciare l'intera partita? Il punteggio tornerà a zero.",
    "confirmar.cancelar": "Annulla",
    "confirmar.tituloRendirse": "Arrenderti?",
    "confirmar.rendirseBoton": "Sì, mi arrendo",
    "confirmar.tituloAbandonar": "Abbandonare la partita?",
    "confirmar.abandonarBoton": "Sì, abbandona",
    "confirmar.tituloReiniciar": "Ricominciare la partita?",
    "confirmar.reiniciarBoton": "Sì, ricomincia",

    "salida.conDoble": "Apre {quien} con il doppio {valor}.",
    "salida.conMasPuntos":
      "Apre {quien} con il {a}-{b}, la tessera con più punti.",
    "salida.simple": "Apre {quien}.",

    "mensaje.primeraFichaSalida":
      "La prima tessera deve essere quella di apertura.",
    "mensaje.fichaNoEncaja": "Quella tessera non va bene a nessuna estremità.",
    "mensaje.dosExtremos":
      "Quella tessera va bene a entrambe le estremità: tocca l'estremità illuminata dove vuoi posarla.",
    "mensaje.dosExtremosDaltonismo":
      "Quella tessera va bene a entrambe le estremità: tocca l'estremità ● o quella ▲ dove vuoi posarla.",
    "mensaje.tienesJugableNoRobar":
      "Hai una tessera giocabile: non puoi pescare.",
    "mensaje.pozoVacioPasar": "Il monte è vuoto: devi passare.",
    "mensaje.hasRobadoPuedesJugar": "Hai pescato e ora puoi giocare.",
    "mensaje.sigueSinEncajarRobaOtra": "Continua a non andare bene: pesca ancora.",
    "mensaje.hasRobadoPasaTurno":
      "Hai pescato e continua a non andare bene: passa il turno.",
    "mensaje.pasa": "{quien} passa.",
    "mensaje.tuTurno": "Tocca a te.",
    "mensaje.tuTurnoTrasAccion": "{accion} Tocca a te.",
    "mensaje.tienesJugableNoPasar":
      "Hai una tessera giocabile: non puoi passare.",
    "mensaje.quedanPozoRobar":
      "Restano ancora tessere nel monte: devi pescare.",
    "mensaje.pistaNingunaRoba": "Nessuna tessera va bene: pesca dal monte.",
    "mensaje.pistaNingunaPasa":
      "Nessuna tessera va bene e il monte è vuoto: passa.",
    "mensaje.pistaNingunaPasaSinPozo":
      "Nessuna tessera va bene e non c'è monte: passa.",

    "juego.deshacer": "Annulla",
    "juego.deshacerTitulo":
      "Annulla il tuo ultimo turno completo e la risposta del computer",
    "deshacer.noDisponibleModo":
      "Annullare è possibile solo contro il computer: a coppie e in locale mostrerebbe tessere già viste.",
    "deshacer.hecho": "Turno annullato. Tocca a te.",
    "deshacer.nada": "Non c'è nessun turno completo da annullare.",
    "pista.recomienda":
      "Ti consiglio la tessera {a}-{b} all'estremità {extremo}, segnata con ◆.",
    "pista.recomiendaSalida":
      "Ti consiglio di aprire con la tessera {a}-{b}, segnata con ◆.",
    "pista.extremoIzquierdo": "sinistra",
    "pista.extremoDerecho": "destra",
    "pista.recomendadaAria":
      "Tessera {a}-{b} consigliata dal suggerimento, per l'estremità {extremo}",
    "pista.motivo.ganaMano":
      "Con quella tessera resti senza tessere e vinci la mano.",
    "pista.motivo.muchosPuntos":
      "Ti togli {n} punti, che è ciò che pesa di più se la mano si chiude.",
    "pista.motivo.esDoble":
      "È un doppio: va bene solo sul {valor}, meglio giocarlo ora che tenerselo in attesa.",
    "pista.motivo.teDejaSeguir":
      "Ti lascia continuare a giocare: ti restano {n} tessere che vanno bene sulle estremità che lascia.",
    "pista.motivo.sinRespuesta":
      "Ti lascia senza risposta alle tue stesse estremità, ma è quella che ti penalizza meno tra quelle che vanno bene.",
    "pista.motivo.extremosIguales":
      "Lascia entrambe le estremità sul {valor}: all'avversario serve solo quel numero.",
    "pista.motivo.cierraExtremo":
      "Chiude quell'estremità: fuori non resta nessuna tessera con il {valor}, quindi l'avversario non può giocare da lì.",
    "pista.motivo.rivalPaso":
      "L'avversario ha già passato sul {valor} e questa mossa glielo lascia a un'estremità: potrebbe farlo passare di nuovo.",
    "pista.motivo.cuidaCompanero":
      "Non lascia al tuo compagno i numeri su cui ha già passato.",
    "pista.motivo.unicaJugada": "È la tua unica mossa possibile.",
    "pista.motivo.salidaForzada":
      "È la tessera di apertura della prima mano: devi aprire con quella.",
    "pista.motivo.salidaConRespuesta":
      "Ti restano {n} tessere che condividono un numero con lei, così conservi una risposta.",
    "pista.motivo.salidaEquilibrada":
      "È l'apertura che lascia la tua mano nella situazione migliore.",
    "pista.motivo.equilibrada":
      "È quella che ti lascia meglio tra quelle che vanno bene.",

    "maquina.noPuedeRoba": "Il computer non può giocare: pesca dal monte…",
    "maquina.robaUltima": "Il computer pesca l'ultima tessera del monte.",
    "maquina.robaUnaPasa":
      "Il computer pesca una tessera e continua a non poter giocare: passa.",
    "maquina.robaOtraYPuede":
      "Il computer pesca un'altra tessera (ne ha prese {n}) e ora può giocare.",
    "maquina.robaUnaYPuede": "Il computer pesca una tessera e ora può giocare.",
    "maquina.sigueRobaOtra":
      "Continua a non andare bene: il computer pesca un'altra tessera… (ne ha prese {n})",
    "maquina.robaUnaPozo": "Il computer pesca una tessera dal monte…",
    "maquina.noPuedePasa":
      "Il computer non può giocare e il monte è vuoto: passa.",
    "maquina.pasa": "{quien} non può giocare: passa.",
    "maquina.juega": "{quien} gioca.",
    "maquina.juegaMaquina": "Il computer gioca.",
    "maquina.turno": "Turno di {quien}…",
    "maquina.turnoMaquina": "Turno del computer…",

    "ui.oponenteIA": "🤖 Avversario (IA)",
    "ui.tuMano": "👤 La tua mano",
    "ui.companero": "🤝 Il tuo compagno",
    "ui.manoDe": "Mano di {quien}: {n} tessere a faccia in giù",
    "ui.partidaTerminada": "Partita finita",
    "ui.manoTerminada": "Mano finita",
    "ui.mesaVacia": "Tavolo vuoto",
    "ui.colocaPrimera": "Posa la prima tessera per iniziare",
    "ui.extremoIzquierdo": "Estremità sinistra: {valor}",
    "ui.extremoDerecho": "Estremità destra: {valor}",
    "ui.colocarExtremoIzquierdo": "Posa all'estremità sinistra",
    "ui.colocarExtremoDerecho": "Posa all'estremità destra",
    "ui.noQuedanFichas": "Non restano tessere!",
    "ui.esperaORoba": "Aspetta il tuo turno o pesca dal monte",
    "ui.sinFichas": "Senza tessere",
    "ui.pozoVacio": "Monte vuoto",
    "ui.fichas": "tessere",
    "ui.preparando": "Preparazione del gioco...",
    "ui.turnoDe": "Turno di {quien}",
    "ui.tuTurno": "Tocca a te",
    "ui.seleccionaFicha": "{prefijo} - Scegli una tessera da giocare",
    "ui.noJugablesRoba": "{prefijo} - Nessuna tessera giocabile. Pesca dal monte",
    "ui.noJugablesPasa": "{prefijo} - Nessuna tessera giocabile. Passa il turno",
    "ui.turnoIA": "Turno dell'IA...",
    "ui.empate": "🤝 Pareggio",
    "ui.ganadoLocalPartida": "🎉 {quien} ha vinto la partita! 🎉",
    "ui.ganadoLocalMano": "🎉 {quien} ha vinto la mano! 🎉",
    "ui.hasGanadoPartida": "🎉 Hai vinto la partita! 🎉",
    "ui.hasGanado": "🎉 Hai vinto! 🎉",
    "ui.iaGanadoPartida":
      "😔 L'IA ha vinto la partita. Riprova!",
    "ui.iaGanado": "😔 L'IA ha vinto. Riprova!",

    "modal.aceptar": "OK",
    "modal.siguienteMano": "Mano successiva",
    "modal.volverAlMenu": "Torna al menu",
    "modal.jugarOtraPartida": "Gioca un'altra partita",
    "modal.empate": "Pareggio",
    "modal.empateNadieSuma": "Pareggio: nessuno somma punti in questa mano",
    "modal.hasGanadoPartidaTitulo": "🏆 Hai vinto la partita!",
    "modal.iaGanadoPartidaTitulo": "🏆 L'IA ha vinto la partita",
    "modal.haGanadoPartidaTitulo": "🏆 {quien} ha vinto la partita",
    "modal.felicitaciones": "Congratulazioni! Hai vinto la partita",
    "modal.iaGanadoEstaVez": "L'IA ha vinto la partita questa volta",
    "modal.haGanadoPartida": "{quien} ha vinto la partita",
    "modal.hasGanadoManoTitulo": "Hai vinto la mano!",
    "modal.iaGanadoManoTitulo": "L'IA ha vinto la mano",
    "modal.haGanadoManoTitulo": "{quien} ha vinto la mano",
    "modal.hasGanadoEstaMano": "Hai vinto questa mano",
    "modal.iaGanadoEstaMano": "L'IA ha vinto questa mano",
    "modal.haGanadoEstaMano": "{quien} ha vinto questa mano",
    "modal.puntosPara": "+{puntos} punti per {quien}",
    "modal.finPartida": "Fine della partita",
    "modal.ningunJugadorPuedeMover": "Nessun giocatore può muovere",
    "modal.menosPuntosGana": "Vince il giocatore con meno punti",
    "modal.empateLinea": "🤝 Pareggio",
    "modal.tuGanas": "Vinci tu! 🎉",
    "modal.iaGana": "Vince l'IA 😔",
    "modal.gana": "{quien} vince! 🎉",
    "modal.haGanadoPartidaLinea": "🏆 {quien} ha vinto la partita",
    "modal.dominoDe": "Domino di {quien}",
    "modal.hasDominado": "Hai fatto domino!",
    "modal.cierre": "Chiusura",
    "modal.puntosGrandes": "+{puntos} per {quien}",
    "modal.faltan": "ne mancano {n}",
    "modal.metaAlcanzada": "obiettivo raggiunto",
    "modal.fichasRestantesDe": "Tessere rimaste a {quien}",
    "modal.sinFichasRestantes": "Nessuna tessera rimasta",
    "modal.suman": "sommano {n}",

    "estadisticas.titulo": "Statistiche",
    "estadisticas.nota":
      "Si conservano solo su questo telefono. Nei modi locali, il punteggio è Giocatore 1 – Giocatore 2 e la vittoria è del Giocatore 1.",
    "estadisticas.sinDatos":
      "Non ci sono ancora partite registrate. Finisci una partita e qui vedrai i tuoi numeri.",
    "estadisticas.total": "Totale",
    "estadisticas.partidasTerminadas": "Partite finite",
    "estadisticas.ganadas": "Vinte",
    "estadisticas.perdidas": "Perse",
    "estadisticas.abandonadas": "Abbandonate",
    "estadisticas.rachaActual": "Serie attuale di vittorie",
    "estadisticas.mejorRacha": "Migliore serie di vittorie",
    "estadisticas.manos": "Mani",
    "estadisticas.manosValor": "{ganadas} vinte – {perdidas} perse",
    "estadisticas.puntos": "Punti",
    "estadisticas.puntosValor": "{favor} a favore – {contra} contro",
    "estadisticas.dificultadValor": "Difficoltà: {dificultad}",
    "estadisticas.historial": "Ultime partite",
    "estadisticas.victoria": "Vittoria",
    "estadisticas.derrota": "Sconfitta",
    "estadisticas.abandonada": "Abbandonata",
    "estadisticas.modoConDificultad": "{modo} ({dificultad})",
    "estadisticas.marcador":
      "Punteggio {jugador}–{oponente} · mani {manosJugador}–{manosOponente}",
    "estadisticas.borrar": "Cancella le statistiche",
    "estadisticas.borrarTitulo": "Cancellare le statistiche?",
    "estadisticas.borrarTexto":
      "Verranno cancellate le statistiche e la cronologia di questo telefono. Non si cancella la partita salvata né le tue impostazioni. Non si può annullare.",
    "estadisticas.borrarBoton": "Sì, cancella",
    "estadisticas.borradas": "Statistiche cancellate.",
    "guiada.titulo": "La tua prima partita",
    "guiada.contador": "Passo {actual} di {total}",
    "guiada.anterior": "Indietro",
    "guiada.siguiente": "Avanti",
    "guiada.saltar": "Salta la guida",
    "guiada.empezar": "Si gioca!",
    "guiada.verDeNuevo": "Rivedi la guida della prima partita",
    "guiada.paso1Titulo": "L'obiettivo",
    "guiada.paso1Texto":
      "Sul tavolo si forma una catena di tessere. Al tuo turno metti una tua tessera attaccata a una delle due estremità della catena, facendo coincidere i numeri che si toccano. Vince la mano chi resta senza tessere.",
    "guiada.paso2Titulo": "Tocca una tessera giocabile",
    "guiada.paso2Texto":
      "Le tue tessere sono in basso. Quelle che puoi mettere in questo turno si illuminano (e portano un ✓ se hai attivato l'aiuto per il daltonismo nelle Impostazioni). Tocca una di loro per giocarla, o trascinala con il dito fino al tavolo.",
    "guiada.paso3Titulo": "Scegli l'estremità",
    "guiada.paso3Texto":
      "Se la tua tessera va bene su entrambe le estremità della catena, entrambe si illuminano: tocca l'estremità dove vuoi metterla. Se va bene solo su una, si mette da sola quando tocchi la tessera.",
    "guiada.paso4Titulo": "Se non puoi giocare, pesca o passa",
    "guiada.paso4Texto":
      "Se nessuna tua tessera va bene, apparirà un grande pulsante per pescare una tessera dal monte. Se il monte si svuota, o giochi un modo senza monte come Block o Coppie, passi il turno. Se hai una tessera giocabile, sei obbligato a giocarla.",
    "guiada.paso5Titulo": "Vincere la mano",
    "guiada.paso5Texto":
      "Chi mette la sua ultima tessera vince la mano e somma i punti delle tessere rimaste all'avversario. Se nessuno può muovere, c'è chiusura: vince la mano chi ha meno punti in mano.",
    "guiada.paso6Titulo": "Raggiungere l'obiettivo",
    "guiada.paso6Texto":
      "Le mani si sommano e vince la partita chi arriva a {meta} punti. Puoi cambiare l'obiettivo e altre regole nelle Impostazioni, e rivedere questa guida quando vuoi da «Come si gioca». Si gioca!",

    "reglas.nombre.espanola": "Domino spagnolo",
    "reglas.nombre.parejas": "Coppie spagnole",
    "reglas.nombre.block": "Block senza monte",
  },
};
