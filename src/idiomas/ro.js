/**
 * Texte în română pentru jocul de domino.
 *
 * Complet: fiecare cheie din es.js are aici varianta în română,
 * așa că alegând româna nu apare niciodată text în spaniolă.
 * Terminologie: piesă = ficha, rezervă = pozo (piesele de tras),
 * mână = mano (runda), capăt = extremo, blocare = cierre.
 */
export default {
  codigo: "ro",
  nombre: "Română",
  textos: {
    "app.titulo": "Domino",
    "version.etiqueta": "Versiunea {numero}",
    "app.descripcion":
      "Joc de domino dublu 6 contra calculatorului sau contra altei persoane pe același telefon",

    "menu.titulo": "Domino",
    "menu.bienvenida":
      "Bun venit! Domino dublu 6 ca pe vremuri: contra calculatorului sau contra altei persoane pe acest telefon.",
    "menu.continuar": "Continuă partida",
    "menu.continuarDetalle":
      "▶️ Continuă partida (mâna {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.siguienteManoDetalle":
      "▶️ Mâna următoare (mâna {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.jugadorContraMaquina": "Jucător contra calculator",
    "menu.dificultadMaquina": "Dificultatea calculatorului",
    "menu.local": "1 contra 1 local",
    "menu.parejas": "Perechi 2 contra 2",
    "menu.block": "Block fără rezervă contra calculator",
    "menu.blockLocal": "Block fără rezervă 1 contra 1 local",
    "menu.online": "1 contra 1 online",
    "menu.proximamente": "În curând",
    "menu.comoSeJuega": "Cum se joacă",
    "menu.estadisticas": "Statistici",
    "menu.seccionDiseno": "Design",
    "menu.seccionInicio": "Acasă",
    "menu.seccionesEtiqueta": "Secțiunile meniului",
        "menu.proximamenteNota": "Noutățile vor apărea aici când vor fi gata.",
    "menu.onlineNota": "Joacă împotriva altei persoane pe internet, fiecare pe telefonul lui.",
    "ajustes.fondos": "Fundaluri",
    "ajustes.fondosNota": "Gratuit, fără monede: atinge un fundal și se aplică imediat.",
    "ajustes.avatares": "Avatare",
    "ajustes.avataresNota": "Avatarul tău se vede lângă numele tău în joc.",
    "ajustes.avatarEtiqueta": "Avatar: {nombre}",
    "ajustes.avatarEstrella": "Stea",
    "ajustes.avatarLuna": "Lună",
    "ajustes.avatarSol": "Soare",
    "ajustes.avatarHoja": "Frunză",
    "ajustes.avatarOla": "Val",
    "ajustes.avatarRombo": "Romb",
    "ajustes.avatarCorona": "Coroană",
    "ajustes.avatarFicha": "Piesă",
    "ajustes.avatarVolante": "Volanul lui 2CV",

    "dificultad.facil": "Ușor",
    "dificultad.medio": "Mediu",
    "dificultad.dificil": "Greu",
    "dificultad.facilDescripcion":
      "Joacă precum un începător: uneori nu vede cea mai bună mutare și își păstrează dublele",
    "dificultad.medioDescripcion":
      "Joacă solid: scapă de duble și de puncte și păstrează piese pentru capetele pe care le lasă",
    "dificultad.dificilDescripcion":
      "Numără piesele rămase, profită de pasări și are grijă de finalul mâinii, fără să-ți vadă piesele",

    "ajustes.titulo": "Setări",
    "menu.ajustes": "Setări",
    "ajustes.catReglas": "Regulile jocului",
    "ajustes.catMaquina": "Setările mașinii",
    "ajustes.catSonidoImagen": "Sunet și imagine",
    "ajustes.catAccesibilidad": "Accesibilitate",
    "ajustes.catGeneral": "General",
    "ajustes.talkbackNota": "TalkBack și alte cititoare de ecran: piesele, capetele și turele sunt deja anunțate în cuvinte. O setare dedicată TalkBack va veni mai târziu dacă va fi nevoie; deocamdată nu există comutator.",
    "ajustes.bloqueoDificultad": "Nu poți schimba dificultatea în timpul unei partide în curs: partida ar amesteca două dificultăți diferite. Termină sau abandonează partida și schimb-o înainte de a începe următoarea.",
    "ajustes.bloqueoRegla": "Nu poți schimba această regulă în timpul unei partide în curs: regulile rămân aceleași de la început până la sfârșit. Termină sau abandonează partida și schimb-o înainte de a începe următoarea.",
    "menu.onlineBloqueado": "1 contra 1 online nu este încă gata: de aceea nu poate fi început. Va veni într-o versiune viitoare; între timp poți juca împotriva mașinii sau local.",
    "bloqueo.noTuTurno": "Acum nu este rândul tău: așteaptă să-ți vină rândul.",
    "bloqueo.robarSinPozo": "În acest mod nu există grămadă de tras: dacă nu poți juca, pasezi.",
    "bloqueo.pistaNoTuTurno": "Indiciul se poate cere doar la rândul tău.",
    "bloqueo.pistaSinJugada": "Indiciul se poate cere doar în timpul mâinii, la rândul tău.",
    "deshacer.bloqueadoOcupado": "Așteaptă un moment: mașina joacă sau rulează o animație, iar anularea acum ar lăsa masa pe jumătate.",
    "deshacer.bloqueadoTurno": "Acum nu se poate anula: se anulează doar la începutul rândului tău, înainte de a trage sau a juca.",
    "guiada.anteriorBloqueado": "Ești la primul pas al ghidului: nu există niciun pas anterior.",
    "aviso.cerrar": "Închide anunțul",
    "ajustes.idioma": "Limbă",
    "ajustes.metaPuntos": "Punctaj țintă",
    "ajustes.metaCorta": "50 (partidă scurtă)",
    "ajustes.metaNormal": "100 (normal)",
    "ajustes.alNoPoderJugar": "Când nu poți juca",
    "ajustes.roboHastaPoderJugar": "Tragi până poți juca",
    "ajustes.roboUnaYPasar": "O piesă și pasezi",
    "ajustes.quienSale": "Cine începe fiecare mână",
    "ajustes.salidaAlterna": "Începutul se alternează",
    "ajustes.salidaGanadorAnterior": "Cine a câștigat mâna trecută",
    "ajustes.puntosCierre": "Puncte la blocare",
    "ajustes.cierrePuntosRival": "Punctele rivalului",
    "ajustes.cierreSoloDiferencia": "Doar diferența",
    "ajustes.velocidadMaquina": "Viteza calculatorului",
    "ajustes.velocidadNormal": "Normală",
    "ajustes.velocidadRapida": "Rapidă",
    "ajustes.musica": "Muzică de fundal",
    "ajustes.volumenMusica": "Volumul muzicii",
    "ajustes.volumenEfectos": "Volumul efectelor sonore",
    "ajustes.sonidoActivado": "Sunet activat",
    "ajustes.musicaAmbiente": "Ambianță muzicală",
    "ajustes.ambienteAutomatico": "Automat după temă",
    "ajustes.ambienteVillancico": "Crăciunul lui Petru",
    "ajustes.ambienteCalido": "Ambianță caldă",
    "ajustes.ambienteMadera": "Lemn moale",
    "ajustes.ambienteNoche": "Noapte liniștită",
    "ajustes.ambienteRock": "Rock-ul lui Petru",
    "ajustes.ambienteZoo": "Savana lui Petru",
    "ajustes.ambienteCoches": "Drum clasic",
    "ajustes.tonoFicha": "Sunet la punerea piesei",
    "ajustes.tonoAutomatico": "Automat după temă",
    "ajustes.tonoClasico": "Clasic",
    "ajustes.tonoCascabelesPetru": "Clopoțeii lui Petru",
    "ajustes.tonoCascabelesSintetizados": "Clopoței sintetizați",
    "ajustes.tonoMadera": "Lemn moale",
    "ajustes.tonoRock": "Acord de chitară",
    "ajustes.tonoRobo": "Sunet la luarea din grămadă",
    "ajustes.roboDeslizar": "Alunecare ușoară",
    "ajustes.roboMadera": "Lemn care alunecă",
    "ajustes.roboCascabel": "Clopoțel slab",
    "ajustes.roboNoche": "Sunet de noapte",
    "ajustes.roboPua": "Frecare de pană",
    "ajustes.barajado": "Animația de amestecare",
    "ajustes.barajadoMenosMovimiento":
      "Telefonul tău cere mai puțină mișcare: amestecarea este oprită chiar dacă întrerupătorul este pornit.",
    "ajustes.marcarUltimaFicha": "Marchează ultima piesă jucată",
    "ajustes.vistaMesa": "Vederea mesei",
    "ajustes.vistaMesaCompleta": "Masa întreagă",
    "ajustes.vistaFichasGrandes": "Piese mari",
    "ajustes.pantallaCompleta": "Ecran complet",
    "ajustes.pantallaCompletaNota": "Ascunde bara de stare a telefonului. Dezactivat implicit; browserul poate cere o atingere pentru activare.",
    "ajustes.daltonismo": "Ajutor pentru daltonism",
    "ajustes.daltonismoLeyendaBoton":
      "Vezi legenda ajutorului pentru daltonism",
    "ajustes.leyendaDaltonismoTitulo": "Legenda ajutorului pentru daltonism",
    "ajustes.leyendaDaltonismoIntro":
      "Cu ajutorul pornit, nimic important nu se deosebește doar prin culoare: fiecare lucru își are simbolul în afara piesei.",
    "ajustes.leyendaJugable": "Piesă care poate fi jucată: o poți pune în acest rând.",
    "ajustes.leyendaExtremoIzquierdo":
      "Capătul din stânga al șirului, cu chenar continuu.",
    "ajustes.leyendaExtremoDerecho":
      "Capătul din dreapta al șirului, cu chenar întrerupt.",
    "ajustes.leyendaUltimaFicha":
      "Ultima piesă jucată: chenar fin cu o crestătură în colț, până la mutarea următoare.",
    "ajustes.leyendaHueco":
      "Dacă o piesă se potrivește la ambele capete, atinge spațiul luminat unde vrei s-o pui.",
    "ajustes.aspectoFichas": "Aspectul pieselor",
    "ajustes.aspectoClasicas": "Clasice (doar puncte)",
    "ajustes.aspectoPuntosNumero": "Puncte și număr",
    "ajustes.aspectoSoloNumeros": "Doar numere",

    "ajustes.aspectoRealistas": "Realiste (fildeș)",
    "ajustes.tamanoNumero": "Mărimea numărului",
    "ajustes.tamanoNormal": "Normală",
    "ajustes.tamanoGrande": "Mare",
    "ajustes.tamanoMuyGrande": "Foarte mare",
    "ajustes.temaClasico": "Clasică",
    "ajustes.temaMadera": "Lemn și fildeș",
    "ajustes.temaOscuro": "Întunecată modernă",
    "ajustes.temaRock90": "Rock din anii '90",
    
    "dado.clasico": "Apasă zarul",
    "dado.madera": "Apasă zarul de lemn",
    "dado.oscuro": "Apasă zarul închis",
    "dado.navidad": "Apasă zarul de Crăciun",
    "dado.rodando": "Zarul se rostogolește și se oprește.",
    "dado.trineo": "Moș Crăciun traversează cu sania, renii și sacii cu cadouri.",
    "dado.rock90": "Apasă zarul rock",
    "dado.rockLuces": "Se aprind luminile scenei și apar pene de chitară.",
    "ajustes.temaNavidad": "Crăciun",
    "ajustes.temaZoo": "Zoo",
    "ajustes.temaCoches": "Mașini clasice",
    "dado.zoo": "Apasă zarul grădinii zoologice",
    "dado.elefantes": "Elefanți! Trec ridicând praf și mută butoanele din loc. Apasă zarul din nou ca să chemi întreținerea.",
    "dado.mantenimiento": "Personalul de întreținere al grădinii zoologice vine să măture și să repare butoanele.",
    "dado.zooArreglado": "Totul este reparat: butoanele sunt la locul lor.",
    "dado.coches": "Apasă zarul mașinilor clasice",
    "dado.cocheCruza": "2CV-ul traversează claxonând și mută butoanele din loc! Apasă zarul din nou ca să chemi întreținerea.",
    "dado.cochesMantenimiento": "Personalul de întreținere vine să îndrepte butoanele.",
    "dado.cochesArreglado": "Totul este reparat: butoanele sunt la locul lor.",
    "zoo.tocaDado": "Apasă zarul!",
    "ajustes.funcionesEspeciales": "Funcții speciale",
    "ajustes.codigoEspecial": "Cod",
    "ajustes.codigoAceptar": "OK",
    "ajustes.codigoCorrecto": "Cod corect! Tema de Crăciun este deblocată.",
    "ajustes.codigoIncorrecto": "Cod incorect.",
    "ajustes.abandonar": "Abandonează partida în curs",
    "desarrollador.titulo": "Dezvoltator",
    "desarrollador.versionActual": "Versiunea actuală: {numero}",
    "desarrollador.boton": "Caută o versiune nouă",
    "desarrollador.nota": "Șterge copia salvată a jocului și îl descarcă din nou, în caz că există o versiune mai nouă. Partida, setările și statisticile tale se păstrează.",
    "desarrollador.confirmarTitulo": "Cauți o versiune nouă?",
    "desarrollador.confirmarTexto": "Copia salvată a jocului de pe acest telefon va fi ștearsă și descărcată din nou, în caz că există o versiune mai nouă. Partida salvată, setările și statisticile tale nu se șterg: se păstrează. Este nevoie de conexiune la internet.",
    "desarrollador.confirmarBoton": "Da, caută o versiune nouă",
    "desarrollador.buscando": "Se caută…",
    "ajustes.notaBloqueadas":
      "Există o partidă în curs: dificultatea și celelalte reguli sunt blocate. Ca să le schimbi, abandonează partida și începe alta. Sunetul, limba, ajutorul pentru daltonism, vederea mesei, viteza calculatorului, tema și aspectul pieselor, amestecarea și marcarea ultimei piese le poți schimba.",
    "ajustes.notaProximaPartida":
      "Regulile se aplică la următoarea partidă pe care o începi.",

    "como.titulo": "Cum se joacă",
    "como.seccionBasico": "Lucrurile de bază",
    "como.seccionModos": "Moduri de joc",
    "como.seccionAccesibilidad": "Accesibilitate",
    "como.seccionAjustes": "Setări și extra",
    "como.modoIndividual":
      "Individual contra calculatorului: tu contra IA, cu rezervă din care tragi când nu poți juca. Dificultatea se alege în meniu sau în Setări.",
    "como.modoLocal":
      "1 contra 1 local: două persoane pe același telefon, dându-l din mână în mână la fiecare rând ca nimeni să nu vadă piesele celuilalt. Există și Block local, fără rezervă.",
    "como.lectorPantalla":
      "Cu cititorul de ecran, piesele, capetele, rândurile și pasările se anunță în cuvinte, ca să poți urmări partida fără să vezi masa.",
    "como.roboHastaPoderJugar":
      "Dacă nu poți juca, tragi din rezervă câte o piesă până primești una care poate fi jucată. Pasezi doar dacă rezerva se golește și tot nu poți juca.",
    "como.roboUnaYPasar":
      "Dacă nu poți juca, tragi o singură piesă din rezervă; dacă nici aceea nu ajută, îți pasezi rândul.",
    "como.salidaAlterna": "În mâinile următoare se alternează cine începe.",
    "como.salidaGanador":
      "În mâinile următoare începe cine a câștigat mâna anterioară.",
    "como.cierrePuntosRival": "primește punctele pieselor rivalului",
    "como.cierreDiferencia": "primește doar diferența de puncte",
    "como.fichas":
      "Se joacă cu dublu 6: 28 de piese. Fiecare jucător primește 7 și 14 rămân în rezervă.",
    "como.salida":
      "În prima mână începe cine are dubla cea mai mare și o pune pe masă. Dacă nimeni nu are duble, începe cine are piesa cu cele mai multe puncte. {salidaSiguientes} În acele mâini următoare, cine începe poate deschide cu ce piesă vrea: nu trebuie să fie o dublă.",
    "como.colocar":
      "Poți pune o piesă doar dacă unul dintre numerele ei coincide cu un capăt al mesei. O poți atinge sau o poți trage cu degetul până pe masă: dacă se potrivește la un singur capăt, ajunge s-o lași oriunde pe masă, iar dacă se potrivește la ambele, mijlocul mesei hotărăște: lăsată în jumătatea stângă ajunge la capătul din stânga al șirului, iar în jumătatea dreaptă la cel din dreapta, chiar dacă din cauza șarpelui cele două capete ajung în aceeași parte a ecranului. Cât timp tragi piesa, se luminează capătul unde ar ajunge. Dacă o lași în afara mesei, se întoarce în mâna ta. Dublele se pun de-a curmezișul, fără reguli speciale.",
    "como.obligadoJugar":
      "Dacă ai o piesă care poate fi jucată, ești obligat s-o joci: nu poți pasa și nici trage din rezervă.",
    "como.dominar":
      "Cine își pune ultima piesă câștigă mâna și primește punctele pieselor rămase rivalului.",
    "como.cierre":
      "Dacă nimeni nu poate juca și rezerva este goală, jocul se blochează: câștigă cine are mai puține puncte în mână și {puntuacionCierre}. Dacă e egalitate, nimeni nu primește puncte.",
    "como.serpiente":
      "Șirul se așază ca un șarpe din mijlocul mesei, cotind la margini ca pe o masă adevărată. Cele două capete libere strălucesc: dacă o piesă se potrivește la ambele, trage-o în jumătatea mesei corespunzătoare capătului dorit sau atinge-o și apoi atinge capătul luminat.",
    "como.vistaMesa":
      "În Setări poți alege vederea mesei: „Masa întreagă” micșorează piesele ca să vezi tot șirul, iar „Piese mari” le păstrează lizibile și deplasează vederea. Se poate schimba în mijlocul partidei, și cu butonul de pe masă.",
    "como.tema":
      "În Design poți alege fundalul (tema): „Clasică”, „Lemn și fildeș”, „Întunecată modernă”, „Zoo”, „Rock din anii '90” sau „Mașini clasice”. Schimbă doar culorile, se poate schimba în mijlocul partidei și rămâne salvată. Cu temele Zoo, Rock din anii '90 și Mașini clasice, încearcă să apeși zarul din titlu.",
    "como.daltonismo":
      "În Setări, „Ajutorul pentru daltonism” marchează capetele cu simboluri (● și ▲) pe etichete în afara pieselor și piesele care pot fi jucate cu un ✓ pe o insignă în afara colțului, ca să nu depinzi doar de culoare și să nu fie acoperite punctele. Se poate schimba în mijlocul partidei.",
    "como.aspectoFichas":
      "În Setări, „Aspectul pieselor” te lasă să alegi între „Clasice” (doar puncte), „Puncte și număr” (numărul în colțul fiecărei jumătăți) și „Doar numere” (număr mare pe fiecare jumătate, fără puncte, cu mărime reglabilă), pentru cine are greutăți la număratul punctelor. Se poate schimba și în mijlocul partidei.",
    "como.ultimaFicha":
      "Ultima piesă jucată se marchează cu un puls ușor de lumină când este pusă și cu un chenar fin cu o crestătură în colț, care rămâne până la mutarea următoare; la perechi, chenarul are culoarea celui care a pus-o. În Setări, „Marchează ultima piesă jucată” îl pornește sau îl oprește, și în mijlocul partidei.",
    "como.barajado":
      "La începutul fiecărei mâini piesele se amestecă și se împart cu o animație și un sunet ușor de piese, ca pe o masă adevărată; atingând ecranul sari peste. Poți dezactiva animația în Setări; se oprește și singură dacă telefonul tău cere mai puțină mișcare.",
    "como.velocidadMaquina":
      "La perechi, calculatoarele joacă pe rând, cu o pauză ca să vezi cine joacă și ce piesă pune. În Setări, „Viteza calculatorului” poate fi pusă pe rapid dacă preferi mai puțină așteptare.",
    "como.robar":
      "Dacă nu poți juca, apare un buton mare ca să tragi o piesă din rezervă, care stă în colțul mesei cu numărul ei de piese.",
    "como.guardado":
      "Partida se salvează singură pe acest telefon după fiecare mutare: dacă închizi jocul, la întoarcere o poți continua din meniu. La 1 contra 1 local, la continuare telefonul se dă mai întâi celui al cărui rând este.",
    "como.meta": "Câștigă partida cine ajunge la {meta} de puncte.",
    "como.parejas":
      "Perechi 2 contra 2: tu și coechipierul tău calculator, așezați față în față, contra a doi rivali calculator. Se împart toate cele 28 de piese, câte 7 fiecăruia, și nu există rezervă: cine nu poate juca, pasează. În prima mână începe cine are dubla șase și o pune pe masă; apoi începutul trece la jucătorul următor, care deschide cu ce piesă vrea. Când cineva își termină piesele, perechea lui primește punctele rămase celor doi rivali. Dacă jocul se blochează, câștigă perechea cu mai puține puncte între cele două mâini ale ei și primește punctele rivalilor; la egalitate, nimeni nu primește puncte. Unele mese numără și punctele coechipierului: aici nu, ca la jocul individual. Coechipierul tău calculator ține minte pasările care se aud, ca să nu-ți lase numerele pe care nu le ai.",
    "como.block":
      "Block fără rezervă: câte 7 piese fiecăruia, iar cele 14 rămase se pun deoparte, nefolosite. Nu se trage din rezervă: cine nu poate juca, pasează. Începutul, blocarea și punctele sunt ca la domino-ul obișnuit: prima mână cu dubla cea mai mare, cine își termină piesele primește punctele rivalului, iar la blocare câștigă cine are mai puține puncte și primește punctele rivalului. La alte mese, blocarea aduce doar diferența; aici hotărăște setarea ta „Puncte la blocare”.",

    "juego.menu": "Meniu",
    "juego.volverAlMenuTitulo": "Înapoi la meniu",
    "juego.reiniciar": "Reîncepe",
    "juego.reiniciarTitulo": "Reîncepe toată partida de la zero",
    "juego.fichas": "{n} piese",
    "juego.fichaUna": "1 piesă",
    "juego.turno": "Rândul: {quien}",
    "juego.meta": "Țintă: {meta}",
    "juego.robarUna": "Trage o piesă",
    "juego.rendirse": "Renunță",
    "juego.rendirseTitulo": "Renunță și abandonează partida",
    "juego.modoMaquina": "Contra calculatorului",
    "juego.modoLocal": "1 contra 1 local",
    "juego.modoParejas": "Perechi 2 contra 2",
    "juego.modoBlock": "Block fără rezervă",
    "juego.modoBlockLocal": "Block local fără rezervă",
    "juego.sinPozo": "Fără rezervă",
    "juego.sinPozoAria": "Fără rezervă: cine nu poate juca, pasează",
    "juego.infoPartida": "{modo} · până la {meta} · Mâna {mano}",
    "juego.pozoAria": "Rezervă: {n} piese",
    "robo.frase1": "Nu poți juca, trage te rog o piesă",
    "robo.frase2": "Tot nu poți juca, mai trage o piesă",
    "robo.malaSuerte": "Ghinion, mai trage o dată!",
    "robo.otraMas": "Încă una, poate ai noroc",
    "robo.castigando": "Rezerva te pedepsește astăzi",
    "robo.pasarFrase": "Nu poți juca și rezerva este goală",
    "robo.pasarFraseSinPozo": "Nu poți juca: în acest mod se pasează",
    "robo.barajando": "Se amestecă piesele…",
    "robo.repartiendo": "Se împart piesele…",
    "juego.pasar": "Pasează",
    "juego.pista": "Indiciu",
    "juego.accionesAbrir": "Deschide acțiunile jocului",
    "juego.accionesCerrar": "Închide acțiunile jocului",
    "juego.pozo": "Rezervă",

    "pasar.titulo": "Dă telefonul mai departe",
    "pasar.tituloA": "Dă telefonul către {quien}",
    "pasar.texto":
      "Celălalt jucător să nu se uite. Când ești gata, apasă butonul ca să-ți vezi piesele.",
    "pasar.listo": "Sunt gata, arată-mi piesele",

    "modal.titulo": "Titlu",
    "modal.contenido": "Conținutul ferestrei",
    "modal.cerrar": "Închide",

    "nombres.tu": "Tu",
    "nombres.ia": "IA",
    "nombres.jugador1": "Jucătorul 1",
    "nombres.jugador2": "Jucătorul 2",
    "nombres.companero": "Coechipier",
    "nombres.rival1": "Rival 1",
    "nombres.rival2": "Rival 2",
    "nombres.tuPareja": "Echipa ta",
    "nombres.rivales": "Rivalii",

    "confirmar.abandonarYEmpezarOtra":
      "Există o partidă în curs. O abandonezi și începi alta?",
    "confirmar.abandonar":
      "Abandonezi partida în curs? Scorul se va pierde.",
    "confirmar.rendirse":
      "Renunți? Abandonezi această partidă și scorul se va pierde.",
    "confirmar.reiniciar":
      "Reîncepi toată partida? Scorul va reveni la zero.",
    "confirmar.cancelar": "Anulează",
    "confirmar.tituloRendirse": "Renunți?",
    "confirmar.rendirseBoton": "Da, renunț",
    "confirmar.tituloAbandonar": "Abandonezi partida?",
    "confirmar.abandonarBoton": "Da, abandonez",
    "confirmar.tituloReiniciar": "Reîncepi partida?",
    "confirmar.reiniciarBoton": "Da, reîncep",

    "salida.conDoble": "Începe {quien} cu dubla {valor}.",
    "salida.conMasPuntos":
      "Începe {quien} cu {a}-{b}, piesa cu cele mai multe puncte.",
    "salida.simple": "Începe {quien}.",

    "mensaje.primeraFichaSalida":
      "Prima piesă trebuie să fie cea de început.",
    "mensaje.fichaNoEncaja": "Piesa aceea nu se potrivește la niciun capăt.",
    "mensaje.dosExtremos":
      "Piesa aceea se potrivește la ambele capete: atinge capătul luminat unde vrei s-o pui.",
    "mensaje.dosExtremosDaltonismo":
      "Piesa aceea se potrivește la ambele capete: atinge capătul ● sau capătul ▲ unde vrei s-o pui.",
    "mensaje.tienesJugableNoRobar":
      "Ai o piesă care poate fi jucată: nu poți trage din rezervă.",
    "mensaje.pozoVacioPasar": "Rezerva este goală: trebuie să pasezi.",
    "mensaje.hasRobadoPuedesJugar": "Ai tras o piesă și acum poți juca.",
    "mensaje.sigueSinEncajarRobaOtra": "Tot nu se potrivește: mai trage una.",
    "mensaje.hasRobadoPasaTurno":
      "Ai tras o piesă și tot nu se potrivește: rândul trece mai departe.",
    "mensaje.pasa": "{quien} pasează.",
    "mensaje.tuTurno": "Rândul tău.",
    "mensaje.tuTurnoTrasAccion": "{accion} Rândul tău.",
    "mensaje.tienesJugableNoPasar":
      "Ai o piesă care poate fi jucată: nu poți pasa.",
    "mensaje.quedanPozoRobar":
      "Mai sunt piese în rezervă: trebuie să tragi una.",
    "mensaje.pistaNingunaRoba": "Nicio piesă nu se potrivește: trage din rezervă.",
    "mensaje.pistaNingunaPasa":
      "Nicio piesă nu se potrivește și rezerva este goală: pasează.",
    "mensaje.pistaNingunaPasaSinPozo":
      "Nicio piesă nu se potrivește și nu există rezervă: pasează.",

    "juego.deshacer": "Anulează",
    "juego.deshacerTitulo":
      "Anulează ultima ta tură completă și răspunsul calculatorului",
    "deshacer.noDisponibleModo":
      "Anularea e posibilă doar contra calculatorului: la perechi și local ar arăta piese deja văzute.",
    "deshacer.hecho": "Tură anulată. E rândul tău.",
    "deshacer.nada": "Nu există nicio tură completă de anulat.",
    "pista.recomienda":
      "Îți recomand piesa {a}-{b} la capătul {extremo}, marcată cu ◆.",
    "pista.recomiendaSalida":
      "Îți recomand să începi cu piesa {a}-{b}, marcată cu ◆.",
    "pista.extremoIzquierdo": "stâng",
    "pista.extremoDerecho": "drept",
    "pista.recomendadaAria":
      "Piesa {a}-{b} recomandată de indiciu, pentru capătul {extremo}",
    "pista.motivo.ganaMano":
      "Cu piesa asta rămâi fără piese și câștigi mâna.",
    "pista.motivo.muchosPuntos":
      "Scapi de {n} puncte, ceea ce contează cel mai mult dacă mâna se blochează.",
    "pista.motivo.esDoble":
      "E o dublă: se potrivește doar la {valor}, mai bine o joci acum decât s-o ții așteptând.",
    "pista.motivo.teDejaSeguir":
      "Te lasă să joci mai departe: îți rămân {n} piese care se potrivesc la capetele pe care le lasă.",
    "pista.motivo.sinRespuesta":
      "Te lasă fără răspuns la propriile capete, dar e cea care te dezavantajează cel mai puțin dintre cele care se potrivesc.",
    "pista.motivo.extremosIguales":
      "Lasă ambele capete la {valor}: adversarului îi trebuie doar numărul ăsta.",
    "pista.motivo.cierraExtremo":
      "Închide capătul ăsta: nu mai rămâne afară nicio piesă cu {valor}, așa că adversarul nu poate juca pe acolo.",
    "pista.motivo.rivalPaso":
      "Adversarul a pasat deja la {valor}, iar mutarea asta i-l lasă la un capăt: s-ar putea să-l facă să paseze din nou.",
    "pista.motivo.cuidaCompanero":
      "Nu-i lasă coechipierului tău numerele la care a pasat deja.",
    "pista.motivo.unicaJugada": "E singura ta mutare posibilă.",
    "pista.motivo.salidaForzada":
      "E piesa de început a primei mâini: trebuie să începi cu ea.",
    "pista.motivo.salidaConRespuesta":
      "Îți rămân {n} piese care au un număr comun cu ea, așa că păstrezi un răspuns.",
    "pista.motivo.salidaEquilibrada":
      "E începutul care îți lasă mâna cel mai bine.",
    "pista.motivo.equilibrada":
      "E cea care te lasă cel mai bine dintre cele care se potrivesc.",

    "maquina.noPuedeRoba": "Calculatorul nu poate juca: trage din rezervă…",
    "maquina.robaUltima": "Calculatorul trage ultima piesă din rezervă.",
    "maquina.robaUnaPasa":
      "Calculatorul trage o piesă și tot nu poate juca: pasează.",
    "maquina.robaOtraYPuede":
      "Calculatorul mai trage o piesă (a tras {n} până acum) și acum poate juca.",
    "maquina.robaUnaYPuede": "Calculatorul trage o piesă și acum poate juca.",
    "maquina.sigueRobaOtra":
      "Tot nu se potrivește: calculatorul mai trage o piesă… (a tras {n} până acum)",
    "maquina.robaUnaPozo": "Calculatorul trage o piesă din rezervă…",
    "maquina.noPuedePasa":
      "Calculatorul nu poate juca și rezerva este goală: pasează.",
    "maquina.pasa": "{quien} nu poate juca: pasează.",
    "maquina.juega": "{quien} joacă.",
    "maquina.juegaMaquina": "Calculatorul joacă.",
    "maquina.turno": "Rândul: {quien}…",
    "maquina.turnoMaquina": "Rândul calculatorului…",

    "ui.oponenteIA": "🤖 Adversar (IA)",
    "ui.tuMano": "👤 Mâna ta",
    "ui.companero": "🤝 Coechipierul tău",
    "ui.manoDe": "Mâna lui {quien}: {n} piese cu fața în jos",
    "ui.partidaTerminada": "Partidă terminată",
    "ui.manoTerminada": "Mână terminată",
    "ui.mesaVacia": "Masă goală",
    "ui.colocaPrimera": "Pune prima piesă ca să începi",
    "ui.extremoIzquierdo": "Capătul din stânga: {valor}",
    "ui.extremoDerecho": "Capătul din dreapta: {valor}",
    "ui.colocarExtremoIzquierdo": "Pune la capătul din stânga",
    "ui.colocarExtremoDerecho": "Pune la capătul din dreapta",
    "ui.noQuedanFichas": "Nu mai sunt piese!",
    "ui.esperaORoba": "Așteaptă-ți rândul sau trage din rezervă",
    "ui.sinFichas": "Fără piese",
    "ui.pozoVacio": "Rezervă goală",
    "ui.fichas": "piese",
    "ui.preparando": "Se pregătește jocul...",
    "ui.turnoDe": "Rândul: {quien}",
    "ui.tuTurno": "Rândul tău",
    "ui.seleccionaFicha": "{prefijo} - Alege o piesă de jucat",
    "ui.noJugablesRoba": "{prefijo} - Nu ai piese care pot fi jucate. Trage din rezervă",
    "ui.noJugablesPasa": "{prefijo} - Nu ai piese care pot fi jucate. Pasează-ți rândul",
    "ui.turnoIA": "Rândul IA...",
    "ui.empate": "🤝 Egalitate",
    "ui.ganadoLocalPartida": "🎉 {quien} a câștigat partida! 🎉",
    "ui.ganadoLocalMano": "🎉 {quien} a câștigat mâna! 🎉",
    "ui.hasGanadoPartida": "🎉 Ai câștigat partida! 🎉",
    "ui.hasGanado": "🎉 Ai câștigat! 🎉",
    "ui.iaGanadoPartida":
      "😔 IA a câștigat partida. Mai încearcă o dată!",
    "ui.iaGanado": "😔 IA a câștigat. Mai încearcă o dată!",

    "modal.aceptar": "OK",
    "modal.siguienteMano": "Mâna următoare",
    "modal.volverAlMenu": "Înapoi la meniu",
    "modal.jugarOtraPartida": "Joacă altă partidă",
    "modal.empate": "Egalitate",
    "modal.empateNadieSuma": "Egalitate: nimeni nu primește puncte în această mână",
    "modal.hasGanadoPartidaTitulo": "🏆 Ai câștigat partida!",
    "modal.iaGanadoPartidaTitulo": "🏆 IA a câștigat partida",
    "modal.haGanadoPartidaTitulo": "🏆 {quien} a câștigat partida",
    "modal.felicitaciones": "Felicitări! Ai câștigat partida",
    "modal.iaGanadoEstaVez": "IA a câștigat partida de data aceasta",
    "modal.haGanadoPartida": "{quien} a câștigat partida",
    "modal.hasGanadoManoTitulo": "Ai câștigat mâna!",
    "modal.iaGanadoManoTitulo": "IA a câștigat mâna",
    "modal.haGanadoManoTitulo": "{quien} a câștigat mâna",
    "modal.hasGanadoEstaMano": "Ai câștigat această mână",
    "modal.iaGanadoEstaMano": "IA a câștigat această mână",
    "modal.haGanadoEstaMano": "{quien} a câștigat această mână",
    "modal.puntosPara": "+{puntos} puncte pentru {quien}",
    "modal.finPartida": "Sfârșitul partidei",
    "modal.ningunJugadorPuedeMover": "Niciun jucător nu poate muta",
    "modal.menosPuntosGana": "Jucătorul cu mai puține puncte câștigă",
    "modal.empateLinea": "🤝 Egalitate",
    "modal.tuGanas": "Tu câștigi! 🎉",
    "modal.iaGana": "IA câștigă 😔",
    "modal.gana": "{quien} câștigă! 🎉",
    "modal.haGanadoPartidaLinea": "🏆 {quien} a câștigat partida",
    "modal.dominoDe": "{quien} a făcut domino",
    "modal.hasDominado": "Ai făcut domino!",
    "modal.cierre": "Blocare",
    "modal.puntosGrandes": "+{puntos} pentru {quien}",
    "modal.faltan": "mai trebuie {n}",
    "modal.metaAlcanzada": "țintă atinsă",
    "modal.fichasRestantesDe": "Piesele rămase ale lui {quien}",
    "modal.sinFichasRestantes": "Nicio piesă rămasă",
    "modal.suman": "însumează {n}",

    "estadisticas.titulo": "Statistici",
    "estadisticas.nota":
      "Se păstrează doar pe acest telefon. În modurile locale, scorul e Jucător 1 – Jucător 2, iar victoria e a Jucătorului 1.",
    "estadisticas.sinDatos":
      "Încă nu există partide înregistrate. Termină o partidă și aici îți vei vedea cifrele.",
    "estadisticas.total": "Total",
    "estadisticas.partidasTerminadas": "Partide terminate",
    "estadisticas.ganadas": "Câștigate",
    "estadisticas.perdidas": "Pierdute",
    "estadisticas.abandonadas": "Abandonate",
    "estadisticas.rachaActual": "Serie actuală de victorii",
    "estadisticas.mejorRacha": "Cea mai bună serie de victorii",
    "estadisticas.manos": "Mâini",
    "estadisticas.manosValor": "{ganadas} câștigate – {perdidas} pierdute",
    "estadisticas.puntos": "Puncte",
    "estadisticas.puntosValor": "{favor} pentru – {contra} contra",
    "estadisticas.dificultadValor": "Dificultate: {dificultad}",
    "estadisticas.historial": "Ultimele partide",
    "estadisticas.victoria": "Victorie",
    "estadisticas.derrota": "Înfrângere",
    "estadisticas.abandonada": "Abandonată",
    "estadisticas.modoConDificultad": "{modo} ({dificultad})",
    "estadisticas.marcador":
      "Scor {jugador}–{oponente} · mâini {manosJugador}–{manosOponente}",
    "estadisticas.borrar": "Șterge statisticile",
    "estadisticas.borrarTitulo": "Ștergi statisticile?",
    "estadisticas.borrarTexto":
      "Se vor șterge statisticile și istoricul de pe acest telefon. Nu se șterge partida salvată și nici setările tale. Nu se poate anula.",
    "estadisticas.borrarBoton": "Da, șterge",
    "estadisticas.borradas": "Statistici șterse.",
    "guiada.titulo": "Prima ta partidă",
    "guiada.contador": "Pasul {actual} din {total}",
    "guiada.anterior": "Înapoi",
    "guiada.siguiente": "Înainte",
    "guiada.saltar": "Sari peste ghid",
    "guiada.empezar": "Hai la joc!",
    "guiada.verDeNuevo": "Vezi ghidul primei partide",
    "guiada.paso1Titulo": "Obiectivul",
    "guiada.paso1Texto":
      "Pe masă se formează un șir de piese. La rândul tău pui o piesă de-a ta lipită de unul dintre cele două capete ale șirului, potrivind numerele care se ating. Câștigă mâna cine rămâne fără piese.",
    "guiada.paso2Titulo": "Atinge o piesă care se poate juca",
    "guiada.paso2Texto":
      "Piesele tale sunt jos. Cele pe care le poți pune la tura asta se luminează (și au un ✓ dacă ai activat ajutorul pentru daltonism din Setări). Atinge una ca s-o joci sau trage-o cu degetul până pe masă.",
    "guiada.paso3Titulo": "Alege capătul",
    "guiada.paso3Texto":
      "Dacă piesa ta se potrivește la ambele capete ale șirului, ambele se luminează: atinge capătul unde vrei s-o pui. Dacă se potrivește doar la unul, se pune singură când atingi piesa.",
    "guiada.paso4Titulo": "Dacă nu poți juca, trage din rezervă sau pasează",
    "guiada.paso4Texto":
      "Dacă nicio piesă de-a ta nu se potrivește, va apărea un buton mare ca să tragi o piesă din rezervă. Dacă rezerva se golește sau joci un mod fără rezervă, ca Block sau Perechi, pasezi tura. Dacă ai o piesă care se poate juca, ești obligat s-o joci.",
    "guiada.paso5Titulo": "Câștigarea mâinii",
    "guiada.paso5Texto":
      "Cine își pune ultima piesă câștigă mâna și adună punctele pieselor rămase adversarului. Dacă nimeni nu se poate mișca, e blocare: câștigă mâna cine are mai puține puncte în mână.",
    "guiada.paso6Titulo": "Atingerea țintei",
    "guiada.paso6Texto":
      "Mâinile se adună, iar partida o câștigă cine ajunge la {meta} de puncte. Poți schimba ținta și alte reguli din Setări și poți revedea ghidul ăsta oricând din „Cum se joacă”. Hai la joc!",

    "reglas.nombre.espanola": "Domino spaniol",
    "reglas.nombre.parejas": "Perechi spaniole",
    "reglas.nombre.block": "Block fără rezervă",
  },
};
