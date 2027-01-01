/**
 * Textes en français du jeu de dominos.
 *
 * Complet : chaque clé de es.js a sa version française ici,
 * dans le même ordre, avec les mêmes {emplacements}. Si une
 * clé manquait un jour, l'écran montrerait le texte espagnol
 * (voir src/js/i18n.js), jamais une clé brute.
 */
export default {
  codigo: "fr",
  nombre: "Français",
  textos: {
    "app.titulo": "Dominos",
    "version.etiqueta": "Version {numero}",
    "app.descripcion":
      "Jeu de dominos double-six contre l'ordinateur ou contre une autre personne sur le même téléphone",

    "menu.titulo": "Dominos",
    "menu.bienvenida":
      "Bienvenue ! Les dominos double-six de toujours : contre l'ordinateur ou contre une autre personne sur ce même téléphone.",
    "menu.continuar": "Continuer la partie",
    "menu.continuarDetalle":
      "▶️ Continuer la partie (manche {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.siguienteManoDetalle":
      "▶️ Manche suivante (manche {mano} · {jugador} {puntosJugador} – {oponente} {puntosOponente})",
    "menu.jugadorContraMaquina": "Joueur contre ordinateur",
    "menu.dificultadMaquina": "Difficulté de l'ordinateur",
    "menu.local": "1 contre 1 en local",
    "menu.parejas": "En équipes 2 contre 2",
    "menu.block": "Block sans pioche contre l'ordinateur",
    "menu.blockLocal": "Block sans pioche 1 contre 1 en local",
    "menu.online": "1 contre 1 en ligne",
    "menu.proximamente": "Bientôt",
    "menu.comoSeJuega": "Comment jouer",
    "menu.estadisticas": "Statistiques",
    "menu.seccionDiseno": "Design",
    "menu.seccionInicio": "Accueil",
    "menu.seccionesEtiqueta": "Sections du menu",
        "menu.proximamenteNota": "Les nouveautés apparaîtront ici quand elles seront prêtes.",
    "menu.onlineNota": "Jouer contre une autre personne sur internet, chacun sur son téléphone.",
    "ajustes.fondos": "Fonds",
    "ajustes.fondosNota": "Gratuit, sans pièces : touchez un fond et il s'applique tout de suite.",
    "ajustes.avatares": "Avatars",
    "ajustes.avataresNota": "Votre avatar s'affiche à côté de votre nom dans la partie.",
    "ajustes.avatarEtiqueta": "Avatar : {nombre}",
    "ajustes.avatarEstrella": "Étoile",
    "ajustes.avatarLuna": "Lune",
    "ajustes.avatarSol": "Soleil",
    "ajustes.avatarHoja": "Feuille",
    "ajustes.avatarOla": "Vague",
    "ajustes.avatarRombo": "Losange",
    "ajustes.avatarCorona": "Couronne",
    "ajustes.avatarFicha": "Domino",
    "ajustes.avatarVolante": "Volant de la deux-chevaux",

    "dificultad.facil": "Facile",
    "dificultad.medio": "Moyen",
    "dificultad.dificil": "Difficile",
    "dificultad.facilDescripcion":
      "Joue comme un débutant : parfois il ne voit pas le meilleur coup et garde ses doubles",
    "dificultad.medioDescripcion":
      "Joue solidement : il se débarrasse des doubles et des points et garde des dominos pour les extrémités qu'il laisse",
    "dificultad.dificilDescripcion":
      "Compte les dominos restants, profite des passes et soigne la fin de manche, sans voir tes dominos",

    "ajustes.titulo": "Réglages",
    "menu.ajustes": "Réglages",
    "ajustes.catReglas": "Règles du jeu",
    "ajustes.catMaquina": "Réglages de la machine",
    "ajustes.catSonidoImagen": "Son et image",
    "ajustes.catAccesibilidad": "Accessibilité",
    "ajustes.catGeneral": "Général",
    "ajustes.talkbackNota": "TalkBack et autres lecteurs d'écran : les pièces, les extrémités et les tours sont déjà annoncés en mots. Un réglage propre à TalkBack viendra plus tard si besoin ; pour l'instant il n'y a pas d'interrupteur.",
    "ajustes.bloqueoDificultad": "On ne peut pas changer la difficulté pendant une partie en cours : la partie mélangerait deux difficultés différentes. Termine ou abandonne la partie et change-la avant de commencer la suivante.",
    "ajustes.bloqueoRegla": "On ne peut pas changer cette règle pendant une partie en cours : les règles restent les mêmes du début à la fin. Termine ou abandonne la partie et change-la avant de commencer la suivante.",
    "menu.onlineBloqueado": "Le 1 contre 1 en ligne n'est pas encore prêt : on ne peut donc pas le commencer. Il arrivera dans une version future ; en attendant, tu peux jouer contre la machine ou en local.",
    "bloqueo.noTuTurno": "Ce n'est pas ton tour pour l'instant : attends ton tour.",
    "bloqueo.robarSinPozo": "Dans ce mode il n'y a pas de pioche : si tu ne peux pas jouer, tu passes.",
    "bloqueo.pistaNoTuTurno": "On ne peut demander un indice qu'à ton tour.",
    "bloqueo.pistaSinJugada": "On ne peut demander un indice que pendant la manche, à ton tour.",
    "deshacer.bloqueadoOcupado": "Attends un moment : la machine joue ou une animation est en cours, et annuler maintenant laisserait la table à moitié faite.",
    "deshacer.bloqueadoTurno": "On ne peut pas annuler maintenant : l'annulation ne marche qu'au début de ton tour, avant de piocher ou de jouer.",
    "guiada.anteriorBloqueado": "Tu es à la première étape du guide : il n'y a pas d'étape précédente.",
    "aviso.cerrar": "Fermer l'avis",
    "ajustes.idioma": "Langue",
    "ajustes.metaPuntos": "Objectif de points",
    "ajustes.metaCorta": "50 (partie courte)",
    "ajustes.metaNormal": "100 (normal)",
    "ajustes.alNoPoderJugar": "Quand tu ne peux pas jouer",
    "ajustes.roboHastaPoderJugar": "Piocher jusqu'à pouvoir jouer",
    "ajustes.roboUnaYPasar": "Un domino et passer",
    "ajustes.quienSale": "Qui commence chaque manche",
    "ajustes.salidaAlterna": "On commence à tour de rôle",
    "ajustes.salidaGanadorAnterior":
      "Le vainqueur de la manche précédente",
    "ajustes.puntosCierre": "Points en cas de blocage",
    "ajustes.cierrePuntosRival": "Les points de l'adversaire",
    "ajustes.cierreSoloDiferencia": "Seulement la différence",
    "ajustes.velocidadMaquina": "Vitesse de l'ordinateur",
    "ajustes.velocidadNormal": "Normale",
    "ajustes.velocidadRapida": "Rapide",
    "ajustes.musica": "Musique de fond",
    "ajustes.volumenMusica": "Volume de la musique",
    "ajustes.volumenEfectos": "Volume des effets sonores",
    "ajustes.sonidoActivado": "Son activé",
    "ajustes.musicaAmbiente": "Ambiance musicale",
    "ajustes.ambienteAutomatico": "Automatique selon le thème",
    "ajustes.ambienteVillancico": "Noël de Petru",
    "ajustes.ambienteCalido": "Ambiance chaleureuse",
    "ajustes.ambienteMadera": "Bois doux",
    "ajustes.ambienteNoche": "Nuit tranquille",
    "ajustes.ambienteRock": "Rock de Petru",
    "ajustes.ambienteZoo": "Savane de Petru",
    "ajustes.ambienteCoches": "Route classique",
    "ajustes.tonoFicha": "Son de pose de tuile",
    "ajustes.tonoAutomatico": "Automatique selon le thème",
    "ajustes.tonoClasico": "Classique",
    "ajustes.tonoCascabelesPetru": "Grelots de Petru",
    "ajustes.tonoCascabelesSintetizados": "Grelots synthétisés",
    "ajustes.tonoMadera": "Bois doux",
    "ajustes.tonoRock": "Accord de guitare",
    "ajustes.tonoRobo": "Son de pioche",
    "ajustes.roboDeslizar": "Glissement doux",
    "ajustes.roboMadera": "Bois qui glisse",
    "ajustes.roboCascabel": "Grelot léger",
    "ajustes.roboNoche": "Balayage nocturne",
    "ajustes.roboPua": "Frottement de médiator",
    "ajustes.barajado": "Animation de mélange",
    "ajustes.barajadoMenosMovimiento":
      "Ton téléphone demande moins d'animations : le mélange est désactivé même si l'interrupteur est activé.",
    "ajustes.marcarUltimaFicha": "Marquer le dernier domino posé",
    "ajustes.vistaMesa": "Vue de la table",
    "ajustes.vistaMesaCompleta": "Table entière",
    "ajustes.vistaFichasGrandes": "Gros dominos",
    "ajustes.pantallaCompleta": "Plein écran",
    "ajustes.pantallaCompletaNota": "Masque la barre d'état du téléphone. Désactivé par défaut ; le navigateur peut exiger un toucher pour l'activer.",
    "ajustes.daltonismo": "Aide pour les daltoniens",
    "ajustes.daltonismoLeyendaBoton":
      "Voir la légende de l'aide pour les daltoniens",
    "ajustes.leyendaDaltonismoTitulo":
      "Légende de l'aide pour les daltoniens",
    "ajustes.leyendaDaltonismoIntro":
      "Avec l'aide activée, rien d'important ne se distingue seulement par la couleur : chaque chose porte son symbole en dehors du domino.",
    "ajustes.leyendaJugable":
      "Domino jouable : tu peux le poser à ce tour.",
    "ajustes.leyendaExtremoIzquierdo":
      "Extrémité gauche de la chaîne, avec un bord continu.",
    "ajustes.leyendaExtremoDerecho":
      "Extrémité droite de la chaîne, avec un bord en pointillés.",
    "ajustes.leyendaUltimaFicha":
      "Dernier domino posé : cadre fin avec une encoche dans le coin, jusqu'au coup suivant.",
    "ajustes.leyendaHueco":
      "Si un domino va aux deux extrémités, touche l'emplacement illuminé où tu veux le mettre.",
    "ajustes.aspectoFichas": "Aspect des dominos",
    "ajustes.aspectoClasicas": "Classique (points seulement)",
    "ajustes.aspectoPuntosNumero": "Points et chiffre",
    "ajustes.aspectoSoloNumeros": "Chiffres seulement",

    "ajustes.aspectoRealistas": "Réaliste (ivoire)",
    "ajustes.tamanoNumero": "Taille du chiffre",
    "ajustes.tamanoNormal": "Normale",
    "ajustes.tamanoGrande": "Grande",
    "ajustes.tamanoMuyGrande": "Très grande",
    "ajustes.temaClasico": "Classique",
    "ajustes.temaMadera": "Bois et ivoire",
    "ajustes.temaOscuro": "Sombre moderne",
    "ajustes.temaRock90": "Rock des années 90",
    
    "dado.clasico": "Toucher le dé",
    "dado.madera": "Toucher le dé en bois",
    "dado.oscuro": "Toucher le dé sombre",
    "dado.navidad": "Toucher le dé de Noël",
    "dado.rodando": "Le dé roule et se pose.",
    "dado.trineo": "Le Père Noël traverse dans son traîneau avec les rennes et les sacs de cadeaux.",
    "dado.rock90": "Toucher le dé rock",
    "dado.rockLuces": "Les projecteurs de la scène s'allument et des médiators apparaissent.",
    "ajustes.temaNavidad": "Noël",
    "ajustes.temaZoo": "Zoo",
    "ajustes.temaCoches": "Voitures classiques",
    "dado.zoo": "Toucher le dé du zoo",
    "dado.elefantes": "Des éléphants ! Ils traversent en soulevant de la poussière et déplacent les boutons. Touche encore le dé pour appeler l’entretien.",
    "dado.mantenimiento": "Le personnel d’entretien du zoo vient balayer et réparer les boutons.",
    "dado.zooArreglado": "Tout est réparé : les boutons sont à leur place.",
    "dado.coches": "Toucher le dé des voitures classiques",
    "dado.cocheCruza": "La deux-chevaux traverse en klaxonnant et déplace les boutons ! Touche encore le dé pour appeler l’entretien.",
    "dado.cochesMantenimiento": "Le personnel d’entretien vient redresser les boutons.",
    "dado.cochesArreglado": "Tout est réparé : les boutons sont à leur place.",
    "zoo.tocaDado": "Touche le dé !",
    "ajustes.funcionesEspeciales": "Fonctions spéciales",
    "ajustes.codigoEspecial": "Code",
    "ajustes.codigoAceptar": "Valider",
    "ajustes.codigoCorrecto": "Code correct ! Thème Noël débloqué.",
    "ajustes.codigoIncorrecto": "Code incorrect.",
    "ajustes.abandonar": "Abandonner la partie en cours",
    "desarrollador.titulo": "Développeur",
    "desarrollador.versionActual": "Version actuelle : {numero}",
    "desarrollador.boton": "Chercher une nouvelle version",
    "desarrollador.nota": "Efface la copie enregistrée du jeu et le télécharge à nouveau, au cas où il existerait une version plus récente. Ta partie, tes réglages et tes statistiques sont conservés.",
    "desarrollador.confirmarTitulo": "Chercher une nouvelle version ?",
    "desarrollador.confirmarTexto": "La copie enregistrée du jeu sur ce téléphone sera effacée et téléchargée à nouveau, au cas où il existerait une version plus récente. Ta partie enregistrée, tes réglages et tes statistiques ne sont pas effacés : ils sont conservés. Une connexion internet est nécessaire.",
    "desarrollador.confirmarBoton": "Oui, chercher une nouvelle version",
    "desarrollador.buscando": "Recherche…",
    "ajustes.notaBloqueadas":
      "Une partie est en cours : la difficulté et les autres règles sont verrouillées. Pour les changer, abandonne la partie et commence-en une autre. Le son, la langue, l'aide pour les daltoniens, la vue de la table, la vitesse de l'ordinateur, le thème et l'aspect des dominos, le mélange et le marquage du dernier domino, eux, peuvent encore être changés.",
    "ajustes.notaProximaPartida":
      "Les règles s'appliquent à la prochaine partie que tu commences.",

    "como.titulo": "Comment jouer",
    "como.seccionBasico": "L'essentiel",
    "como.seccionModos": "Modes de jeu",
    "como.seccionAccesibilidad": "Accessibilité",
    "como.seccionAjustes": "Réglages et extras",
    "como.modoIndividual":
      "En solo contre l'ordinateur : toi contre l'IA, avec une pioche où piocher quand tu ne peux pas jouer. La difficulté se choisit dans le menu ou dans les Réglages.",
    "como.modoLocal":
      "1 contre 1 en local : deux personnes sur le même téléphone, en se le passant à chaque tour pour que personne ne voie les dominos de l'autre. Il y a aussi le Block en local, sans pioche.",
    "como.lectorPantalla":
      "Avec un lecteur d'écran, les dominos, les extrémités, les tours et les passes sont annoncés en mots, pour pouvoir suivre la partie sans voir la table.",
    "como.roboHastaPoderJugar":
      "Si tu ne peux pas jouer, tu pioches dans la pioche un domino à la fois jusqu'à en obtenir un jouable. Tu passes seulement si la pioche se vide et que tu ne peux toujours pas jouer.",
    "como.roboUnaYPasar":
      "Si tu ne peux pas jouer, tu pioches un seul domino dans la pioche ; s'il ne sert pas non plus, tu passes ton tour.",
    "como.salidaAlterna":
      "Aux manches suivantes, on commence à tour de rôle.",
    "como.salidaGanador":
      "Aux manches suivantes, c'est le vainqueur de la manche précédente qui commence.",
    "como.cierrePuntosRival":
      "marque les points des dominos de l'adversaire",
    "como.cierreDiferencia": "marque seulement la différence de points",
    "como.fichas":
      "On joue avec le double-six : 28 dominos. Chaque joueur en reçoit 7 et il en reste 14 dans la pioche.",
    "como.salida":
      "À la première manche, celui qui a le plus grand double commence et le pose. Si personne n'a de double, c'est celui qui a le domino avec le plus de points qui commence. {salidaSiguientes} À ces manches suivantes, celui qui commence peut ouvrir avec le domino qu'il veut : pas besoin que ce soit un double.",
    "como.colocar":
      "Tu ne peux poser un domino que si l'un de ses chiffres correspond à une extrémité de la table. Tu peux le toucher ou le faire glisser avec le doigt jusqu'à la table : s'il ne va qu'à une extrémité, le lâcher n'importe où sur la table suffit, et s'il va aux deux, c'est le centre de la table qui décide : le lâcher dans la moitié gauche le met à l'extrémité gauche de la chaîne et dans la moitié droite à l'extrémité droite, même si, à cause du serpent, les deux extrémités se retrouvent du même côté de l'écran. Pendant que tu le fais glisser, l'extrémité concernée s'illumine. Le lâcher hors de la table le renvoie dans ta main. Les doubles se posent en travers, sans règles spéciales.",
    "como.obligadoJugar":
      "Si tu as un domino jouable, tu es obligé de le jouer : tu ne peux ni passer ni piocher.",
    "como.dominar":
      "Celui qui pose son dernier domino gagne la manche et marque les points des dominos qui restent à l'adversaire.",
    "como.cierre":
      "Si personne ne peut jouer et que la pioche est vide, il y a blocage : celui qui a le moins de points en main gagne et {puntuacionCierre}. En cas d'égalité, personne ne marque.",
    "como.serpiente":
      "La chaîne se pose en serpent depuis le centre de la table, en tournant aux bords comme sur une vraie table. Les deux extrémités libres brillent : si un domino va aux deux, fais-le glisser vers la moitié de la table de l'extrémité que tu veux, ou touche-le puis touche l'extrémité illuminée.",
    "como.vistaMesa":
      "Dans les Réglages, tu peux choisir la vue de la table : « Table entière » rétrécit les dominos pour voir toute la chaîne et « Gros dominos » les garde lisibles et déplace la vue. On peut la changer en pleine partie, aussi avec le bouton de la table.",
    "como.tema":
      "Dans Design, tu peux choisir le fond (le thème) : « Classique », « Bois et ivoire », « Sombre moderne », « Zoo », « Rock des années 90 » ou « Voitures classiques ». Il ne change que les couleurs, on peut le changer en pleine partie et il reste enregistré. Avec les thèmes Zoo, Rock des années 90 et Voitures classiques, essaie de toucher le dé du titre.",
    "como.daltonismo":
      "Dans les Réglages, l'« Aide pour les daltoniens » marque les extrémités avec des symboles (● et ▲) sur des étiquettes en dehors des dominos et les dominos jouables avec un ✓ dans un badge en dehors du coin, pour ne pas dépendre seulement de la couleur ni cacher les points. On peut la changer en pleine partie.",
    "como.aspectoFichas":
      "Dans les Réglages, l'« Aspect des dominos » permet de choisir entre « Classique » (points seulement), « Points et chiffre » (le chiffre dans le coin de chaque moitié) et « Chiffres seulement » (gros chiffre sur chaque moitié, sans points, avec une taille réglable), pour ceux qui ont du mal à compter les points. On peut aussi le changer en pleine partie.",
    "como.ultimaFicha":
      "Le dernier domino posé est marqué d'une douce pulsation de lumière quand on le pose et d'un cadre fin avec une encoche dans le coin, qui reste jusqu'au coup suivant ; en équipes, le cadre porte la couleur de celui qui l'a posé. Dans les Réglages, « Marquer le dernier domino posé » l'active ou le désactive, aussi en pleine partie.",
    "como.barajado":
      "Au début de chaque manche, les dominos sont mélangés et distribués avec une animation et un doux bruit de dominos, comme sur une vraie table ; toucher l'écran la saute. Tu peux la désactiver dans les Réglages ; elle s'éteint aussi toute seule si ton téléphone demande moins d'animations.",
    "como.velocidadMaquina":
      "En équipes, les ordinateurs jouent un par un, avec une pause pour voir qui joue et quel domino il pose. Dans les Réglages, la « Vitesse de l'ordinateur » peut être mise sur rapide si tu préfères moins d'attente.",
    "como.robar":
      "Si tu ne peux pas jouer, un grand bouton apparaît pour piocher un domino dans la pioche, qui se trouve dans le coin de la table avec son compte.",
    "como.guardado":
      "La partie s'enregistre toute seule sur ce téléphone après chaque coup : si tu fermes le jeu, à ton retour tu peux la continuer depuis le menu. En 1 contre 1 en local, en la continuant on passe d'abord le téléphone à celui dont c'est le tour.",
    "como.meta": "Celui qui arrive à {meta} points gagne la partie.",
    "como.parejas":
      "En équipes 2 contre 2 : toi et ton partenaire ordinateur, assis face à face, contre deux adversaires ordinateurs. Les 28 dominos sont distribués, 7 à chacun, et il n'y a pas de pioche : celui qui ne peut pas jouer passe. À la première manche, celui qui a le double-six commence et le pose ; ensuite, c'est au joueur suivant de commencer, et il ouvre avec le domino qu'il veut. Quand quelqu'un fait domino, son équipe marque les points qui restent aux deux adversaires. En cas de blocage, l'équipe avec le moins de points entre ses deux mains gagne et marque ceux des adversaires ; égalité, personne ne marque. Il y a des tables qui comptent aussi les points du partenaire : ici non, comme en solo. Ton partenaire ordinateur se souvient des passes qu'il entend pour ne pas te laisser les chiffres que tu n'as pas.",
    "como.block":
      "Block sans pioche : 7 dominos pour chacun et les 14 restants restent de côté, sans servir. On ne pioche pas : celui qui ne peut pas jouer passe. Le commencement, le blocage et les points sont comme aux dominos de toujours : première manche avec le plus grand double, celui qui fait domino marque les points de l'adversaire et, en cas de blocage, celui qui a le moins de points gagne et marque ceux de l'adversaire. Sur d'autres tables, le blocage ne marque que la différence ; ici, c'est ton réglage « Points en cas de blocage » qui décide.",

    "juego.menu": "Menu",
    "juego.volverAlMenuTitulo": "Retour au menu",
    "juego.reiniciar": "Recommencer",
    "juego.reiniciarTitulo": "Recommencer toute la partie à zéro",
    "juego.fichas": "{n} dominos",
    "juego.fichaUna": "1 domino",
    "juego.turno": "Tour : {quien}",
    "juego.meta": "Objectif : {meta}",
    "juego.robarUna": "Piocher un domino",
    "juego.rendirse": "Abandonner",
    "juego.rendirseTitulo": "Abandonner et quitter la partie",
    "juego.modoMaquina": "Contre l'ordinateur",
    "juego.modoLocal": "1 contre 1 en local",
    "juego.modoParejas": "En équipes 2 contre 2",
    "juego.modoBlock": "Block sans pioche",
    "juego.modoBlockLocal": "Block en local sans pioche",
    "juego.sinPozo": "Sans pioche",
    "juego.sinPozoAria": "Sans pioche : celui qui ne peut pas jouer passe",
    "juego.infoPartida": "{modo} · à {meta} · Manche {mano}",
    "juego.pozoAria": "Pioche : {n} dominos",
    "robo.frase1": "Tu ne peux pas jouer, pioche un domino, s'il te plaît",
    "robo.frase2": "Tu ne peux toujours pas jouer, pioche un autre domino",
    "robo.malaSuerte": "Pas de chance, pioche encore !",
    "robo.otraMas": "Encore un, on croise les doigts",
    "robo.castigando": "La pioche t'en veut, aujourd'hui",
    "robo.pasarFrase": "Tu ne peux pas jouer et la pioche est vide",
    "robo.pasarFraseSinPozo":
      "Tu ne peux pas jouer : dans ce mode, on passe",
    "robo.barajando": "Mélange des dominos…",
    "robo.repartiendo": "Distribution des dominos…",
    "juego.pasar": "Passer",
    "juego.pista": "Indice",
    "juego.accionesAbrir": "Ouvrir les actions de la partie",
    "juego.accionesCerrar": "Fermer les actions de la partie",
    "juego.pozo": "Pioche",

    "pasar.titulo": "Passe le téléphone",
    "pasar.tituloA": "Passe le téléphone à {quien}",
    "pasar.texto":
      "Que l'autre joueur ne regarde pas. Quand tu es prêt, appuie sur le bouton pour voir tes dominos.",
    "pasar.listo": "Je suis prêt, voir mes dominos",

    "modal.titulo": "Titre",
    "modal.contenido": "Contenu de la fenêtre",
    "modal.cerrar": "Fermer",

    "nombres.tu": "Toi",
    "nombres.ia": "IA",
    "nombres.jugador1": "Joueur 1",
    "nombres.jugador2": "Joueur 2",
    "nombres.companero": "Partenaire",
    "nombres.rival1": "Adversaire 1",
    "nombres.rival2": "Adversaire 2",
    "nombres.tuPareja": "Ton équipe",
    "nombres.rivales": "Adversaires",

    "confirmar.abandonarYEmpezarOtra":
      "Une partie est en cours. Tu l'abandonnes et tu en commences une autre ?",
    "confirmar.abandonar":
      "Abandonner la partie en cours ? Le score sera perdu.",
    "confirmar.rendirse":
      "Abandonner ? Tu quittes cette partie et le score sera perdu.",
    "confirmar.reiniciar":
      "Recommencer toute la partie ? Le score reviendra à zéro.",
    "confirmar.cancelar": "Annuler",
    "confirmar.tituloRendirse": "Abandonner ?",
    "confirmar.rendirseBoton": "Oui, abandonner",
    "confirmar.tituloAbandonar": "Abandonner la partie ?",
    "confirmar.abandonarBoton": "Oui, abandonner",
    "confirmar.tituloReiniciar": "Recommencer la partie ?",
    "confirmar.reiniciarBoton": "Oui, recommencer",

    "salida.conDoble": "{quien} commence avec le double {valor}.",
    "salida.conMasPuntos":
      "{quien} commence avec le {a}-{b}, le domino avec le plus de points.",
    "salida.simple": "{quien} commence.",

    "mensaje.primeraFichaSalida":
      "Le premier domino doit être celui d'ouverture.",
    "mensaje.fichaNoEncaja": "Ce domino ne va à aucune extrémité.",
    "mensaje.dosExtremos":
      "Ce domino va aux deux extrémités : touche l'extrémité illuminée où tu veux le mettre.",
    "mensaje.dosExtremosDaltonismo":
      "Ce domino va aux deux extrémités : touche l'extrémité ● ou l'extrémité ▲ où tu veux le mettre.",
    "mensaje.tienesJugableNoRobar":
      "Tu as un domino jouable : tu ne peux pas piocher.",
    "mensaje.pozoVacioPasar": "La pioche est vide : tu dois passer.",
    "mensaje.hasRobadoPuedesJugar":
      "Tu as pioché et tu peux maintenant jouer.",
    "mensaje.sigueSinEncajarRobaOtra":
      "Ça ne va toujours pas : pioche-en un autre.",
    "mensaje.hasRobadoPasaTurno":
      "Tu as pioché et ça ne va toujours pas : tu passes ton tour.",
    "mensaje.pasa": "{quien} passe.",
    "mensaje.tuTurno": "À toi de jouer.",
    "mensaje.tuTurnoTrasAccion": "{accion} À toi de jouer.",
    "mensaje.tienesJugableNoPasar":
      "Tu as un domino jouable : tu ne peux pas passer.",
    "mensaje.quedanPozoRobar":
      "Il reste encore des dominos dans la pioche : tu dois piocher.",
    "mensaje.pistaNingunaRoba": "Aucun domino ne va : pioche.",
    "mensaje.pistaNingunaPasa":
      "Aucun domino ne va et la pioche est vide : passe.",
    "mensaje.pistaNingunaPasaSinPozo":
      "Aucun domino ne va et il n'y a pas de pioche : passe.",

    "juego.deshacer": "Annuler",
    "juego.deshacerTitulo":
      "Annule ton dernier tour complet et la réponse de l'ordinateur",
    "deshacer.noDisponibleModo":
      "Annuler n'est possible que contre l'ordinateur : en équipes et en local, cela montrerait des dominos déjà vus.",
    "deshacer.hecho": "Tour annulé. À toi de jouer.",
    "deshacer.nada": "Aucun tour complet à annuler.",
    "pista.recomienda":
      "Je te conseille le {a}-{b} à l'extrémité {extremo}, marqué d'un ◆.",
    "pista.recomiendaSalida":
      "Je te conseille d'ouvrir avec le {a}-{b}, marqué d'un ◆.",
    "pista.extremoIzquierdo": "gauche",
    "pista.extremoDerecho": "droite",
    "pista.recomendadaAria":
      "Domino {a}-{b} conseillé par l'indice, pour l'extrémité {extremo}",
    "pista.motivo.ganaMano":
      "Avec ce domino, tu n'as plus de dominos et tu gagnes la manche.",
    "pista.motivo.muchosPuntos":
      "Tu te débarrasses de {n} points, ce qui compte le plus si la manche se bloque.",
    "pista.motivo.esDoble":
      "C'est un double : il ne va que sur le {valor}, mieux vaut le jouer maintenant que le garder en attendant.",
    "pista.motivo.teDejaSeguir":
      "Il te laisse continuer à jouer : il te reste {n} dominos qui vont sur les extrémités qu'il laisse.",
    "pista.motivo.sinRespuesta":
      "Il te laisse sans réponse à tes propres extrémités, mais c'est celui qui te pénalise le moins parmi ceux qui vont.",
    "pista.motivo.extremosIguales":
      "Il laisse les deux extrémités sur le {valor} : seul ce numéro convient à ton adversaire.",
    "pista.motivo.cierraExtremo":
      "Il ferme cette extrémité : il ne reste dehors aucun domino avec le {valor}, donc ton adversaire ne peut pas jouer de ce côté.",
    "pista.motivo.rivalPaso":
      "Ton adversaire a déjà passé sur le {valor} et ce coup le lui laisse à une extrémité : il pourrait le faire passer encore.",
    "pista.motivo.cuidaCompanero":
      "Il ne laisse pas à ton partenaire les numéros sur lesquels il a déjà passé.",
    "pista.motivo.unicaJugada": "C'est ton seul coup possible.",
    "pista.motivo.salidaForzada":
      "C'est le domino d'ouverture de la première manche : tu dois ouvrir avec lui.",
    "pista.motivo.salidaConRespuesta":
      "Il te reste {n} dominos qui partagent un numéro avec lui, tu gardes donc une réponse.",
    "pista.motivo.salidaEquilibrada":
      "C'est l'ouverture qui laisse ta main dans le meilleur état.",
    "pista.motivo.equilibrada":
      "C'est celui qui te laisse le mieux parmi ceux qui vont.",

    "maquina.noPuedeRoba": "L'ordinateur ne peut pas jouer : il pioche…",
    "maquina.robaUltima":
      "L'ordinateur pioche le dernier domino de la pioche.",
    "maquina.robaUnaPasa":
      "L'ordinateur pioche un domino et ne peut toujours pas jouer : il passe.",
    "maquina.robaOtraYPuede":
      "L'ordinateur pioche un autre domino (ça fait {n}) et peut maintenant jouer.",
    "maquina.robaUnaYPuede":
      "L'ordinateur pioche un domino et peut maintenant jouer.",
    "maquina.sigueRobaOtra":
      "Ça ne va toujours pas : l'ordinateur pioche un autre domino… (ça fait {n})",
    "maquina.robaUnaPozo": "L'ordinateur pioche un domino…",
    "maquina.noPuedePasa":
      "L'ordinateur ne peut pas jouer et la pioche est vide : il passe.",
    "maquina.pasa": "{quien} ne peut pas jouer : il passe.",
    "maquina.juega": "{quien} joue.",
    "maquina.juegaMaquina": "L'ordinateur joue.",
    "maquina.turno": "Tour de {quien}…",
    "maquina.turnoMaquina": "Tour de l'ordinateur…",

    "ui.oponenteIA": "🤖 Adversaire (IA)",
    "ui.tuMano": "👤 Ta main",
    "ui.companero": "🤝 Ton partenaire",
    "ui.manoDe": "Main de {quien} : {n} dominos face cachée",
    "ui.partidaTerminada": "Partie terminée",
    "ui.manoTerminada": "Manche terminée",
    "ui.mesaVacia": "Table vide",
    "ui.colocaPrimera": "Pose le premier domino pour commencer",
    "ui.extremoIzquierdo": "Extrémité gauche : {valor}",
    "ui.extremoDerecho": "Extrémité droite : {valor}",
    "ui.colocarExtremoIzquierdo": "Poser à l'extrémité gauche",
    "ui.colocarExtremoDerecho": "Poser à l'extrémité droite",
    "ui.noQuedanFichas": "Il ne reste plus de dominos !",
    "ui.esperaORoba": "Attends ton tour ou pioche",
    "ui.sinFichas": "Aucun domino",
    "ui.pozoVacio": "Pioche vide",
    "ui.fichas": "dominos",
    "ui.preparando": "Préparation de la partie...",
    "ui.turnoDe": "Tour de {quien}",
    "ui.tuTurno": "À toi de jouer",
    "ui.seleccionaFicha": "{prefijo} - Choisis un domino à jouer",
    "ui.noJugablesRoba": "{prefijo} - Aucun domino jouable. Pioche",
    "ui.noJugablesPasa":
      "{prefijo} - Aucun domino jouable. Passe ton tour",
    "ui.turnoIA": "Tour de l'IA...",
    "ui.empate": "🤝 Égalité",
    "ui.ganadoLocalPartida": "🎉 {quien} a gagné la partie ! 🎉",
    "ui.ganadoLocalMano": "🎉 {quien} a gagné la manche ! 🎉",
    "ui.hasGanadoPartida": "🎉 Tu as gagné la partie ! 🎉",
    "ui.hasGanado": "🎉 Tu as gagné ! 🎉",
    "ui.iaGanadoPartida": "😔 L'IA a gagné la partie. Réessaie !",
    "ui.iaGanado": "😔 L'IA a gagné. Réessaie !",

    "modal.aceptar": "OK",
    "modal.siguienteMano": "Manche suivante",
    "modal.volverAlMenu": "Retour au menu",
    "modal.jugarOtraPartida": "Jouer une autre partie",
    "modal.empate": "Égalité",
    "modal.empateNadieSuma":
      "Égalité : personne ne marque de points à cette manche",
    "modal.hasGanadoPartidaTitulo": "🏆 Tu as gagné la partie !",
    "modal.iaGanadoPartidaTitulo": "🏆 L'IA a gagné la partie",
    "modal.haGanadoPartidaTitulo": "🏆 {quien} a gagné la partie",
    "modal.felicitaciones": "Félicitations ! Tu as gagné la partie !",
    "modal.iaGanadoEstaVez": "L'IA a gagné la partie cette fois-ci",
    "modal.haGanadoPartida": "{quien} a gagné la partie",
    "modal.hasGanadoManoTitulo": "Tu as gagné la manche !",
    "modal.iaGanadoManoTitulo": "L'IA a gagné la manche",
    "modal.haGanadoManoTitulo": "{quien} a gagné la manche",
    "modal.hasGanadoEstaMano": "Tu as gagné cette manche",
    "modal.iaGanadoEstaMano": "L'IA a gagné cette manche",
    "modal.haGanadoEstaMano": "{quien} a gagné cette manche",
    "modal.puntosPara": "+{puntos} points pour {quien}",
    "modal.finPartida": "Fin de la partie",
    "modal.ningunJugadorPuedeMover": "Aucun joueur ne peut jouer",
    "modal.menosPuntosGana":
      "Le joueur avec le moins de points gagne",
    "modal.empateLinea": "🤝 Égalité",
    "modal.tuGanas": "Tu gagnes ! 🎉",
    "modal.iaGana": "L'IA gagne 😔",
    "modal.gana": "{quien} gagne ! 🎉",
    "modal.haGanadoPartidaLinea": "🏆 {quien} a gagné la partie",
    "modal.dominoDe": "{quien} fait domino",
    "modal.hasDominado": "Tu as fait domino !",
    "modal.cierre": "Blocage",
    "modal.puntosGrandes": "+{puntos} pour {quien}",
    "modal.faltan": "encore {n}",
    "modal.metaAlcanzada": "objectif atteint",
    "modal.fichasRestantesDe": "Dominos restants de {quien}",
    "modal.sinFichasRestantes": "Aucun domino restant",
    "modal.suman": "total : {n}",

    "estadisticas.titulo": "Statistiques",
    "estadisticas.nota":
      "Elles ne sont gardées que sur ce téléphone. Dans les modes locaux, le score est Joueur 1 – Joueur 2 et la victoire est celle du Joueur 1.",
    "estadisticas.sinDatos":
      "Aucune partie enregistrée pour le moment. Termine une partie et tu verras tes chiffres ici.",
    "estadisticas.total": "Total",
    "estadisticas.partidasTerminadas": "Parties terminées",
    "estadisticas.ganadas": "Gagnées",
    "estadisticas.perdidas": "Perdues",
    "estadisticas.abandonadas": "Abandonnées",
    "estadisticas.rachaActual": "Série de victoires en cours",
    "estadisticas.mejorRacha": "Meilleure série de victoires",
    "estadisticas.manos": "Manches",
    "estadisticas.manosValor": "{ganadas} gagnées – {perdidas} perdues",
    "estadisticas.puntos": "Points",
    "estadisticas.puntosValor": "{favor} pour – {contra} contre",
    "estadisticas.dificultadValor": "Difficulté : {dificultad}",
    "estadisticas.historial": "Dernières parties",
    "estadisticas.victoria": "Victoire",
    "estadisticas.derrota": "Défaite",
    "estadisticas.abandonada": "Abandonnée",
    "estadisticas.modoConDificultad": "{modo} ({dificultad})",
    "estadisticas.marcador":
      "Score {jugador}–{oponente} · manches {manosJugador}–{manosOponente}",
    "estadisticas.borrar": "Effacer les statistiques",
    "estadisticas.borrarTitulo": "Effacer les statistiques ?",
    "estadisticas.borrarTexto":
      "Les statistiques et l'historique de ce téléphone seront effacés. Ta partie sauvegardée et tes réglages ne seront pas effacés. Impossible d'annuler.",
    "estadisticas.borrarBoton": "Oui, effacer",
    "estadisticas.borradas": "Statistiques effacées.",
    "guiada.titulo": "Ta première partie",
    "guiada.contador": "Étape {actual} sur {total}",
    "guiada.anterior": "Précédent",
    "guiada.siguiente": "Suivant",
    "guiada.saltar": "Passer le guide",
    "guiada.empezar": "À toi de jouer !",
    "guiada.verDeNuevo": "Revoir le guide de la première partie",
    "guiada.paso1Titulo": "Le but",
    "guiada.paso1Texto":
      "Une chaîne de dominos se forme sur la table. À ton tour, tu poses un de tes dominos contre l'une des deux extrémités de la chaîne, en faisant correspondre les numéros qui se touchent. Celui qui n'a plus de dominos gagne la manche.",
    "guiada.paso2Titulo": "Touche un domino jouable",
    "guiada.paso2Texto":
      "Tes dominos sont en bas. Ceux que tu peux poser ce tour-ci s'allument (et portent un ✓ si tu as activé l'aide daltonisme dans les Réglages). Touche-en un pour le jouer, ou fais-le glisser du doigt jusqu'à la table.",
    "guiada.paso3Titulo": "Choisis l'extrémité",
    "guiada.paso3Texto":
      "Si ton domino va sur les deux extrémités de la chaîne, les deux s'allument : touche l'extrémité où tu veux le mettre. S'il ne va que sur une seule, il se pose tout seul quand tu touches le domino.",
    "guiada.paso4Titulo": "Si tu ne peux pas jouer, pioche ou passe",
    "guiada.paso4Texto":
      "Si aucun de tes dominos ne va, un gros bouton apparaîtra pour piocher un domino. Si la pioche est vide, ou si tu joues un mode sans pioche comme Block ou Équipes, tu passes ton tour. Si tu as un domino jouable, tu es obligé de le jouer.",
    "guiada.paso5Titulo": "Gagner la manche",
    "guiada.paso5Texto":
      "Celui qui pose son dernier domino gagne la manche et marque les points des dominos restés à son adversaire. Si personne ne peut bouger, il y a blocage : celui qui a le moins de points en main gagne la manche.",
    "guiada.paso6Titulo": "Atteindre l'objectif",
    "guiada.paso6Texto":
      "Les manches s'additionnent et celui qui atteint {meta} points gagne la partie. Tu peux changer l'objectif et d'autres règles dans les Réglages, et revoir ce guide quand tu veux depuis « Comment jouer ». À toi de jouer !",

    "reglas.nombre.espanola": "Domino espagnol",
    "reglas.nombre.parejas": "Équipes à l'espagnole",
    "reglas.nombre.block": "Block sans pioche",
  },
};
