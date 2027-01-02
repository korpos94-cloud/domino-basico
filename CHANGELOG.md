# Historial de versiones — Dominó

## Cómo se numeran

Sistema de tres números, como los programas serios:

- **0.x.y** — antes de la primera publicación pública: el juego se
  está preparando y probando.
- **1.0.0** — la primera publicación pública (en itch.io).
- **1.1.0** — funciones nuevas: sube el número del medio.
- **1.1.1** — correcciones de fallos: sube el último número.
- **2.0.0** — cambios grandes que rompen lo anterior: sube el
  primer número.

La versión visible sale de `src/js/version.js` y se ve en pequeño en
la esquina inferior derecha. El contador interno de caché de ese
mismo archivo no es la versión: solo renueva la copia sin conexión
en cada subida.

## Versiones

### 0.44.1 — 2 de enero de 2027 (local, sin subir)

Correcciones de la auditoría de la 0.44.0. La mano con
«Realistas» salía en blanco: la imagen iba antes del
rectángulo de fondo y el CSS de la mano que tiñe los
rectángulos de marfil ganaba al `fill="none"` y tapaba los
puntos (al arrastrar o colocar se veían porque ahí esa
regla no manda); ahora la imagen va sobre el fondo y el
borde se repinta encima sin relleno. Las caras realistas se
regeneran desde la hoja original de la biblioteca: la
extracción anterior dejaba agujeros de transparencia en lo
más oscuro de los puntos y el tapete se veía como franjas
verdes, y el recorte incluía el grosor inferior y bandas
laterales transparentes. Ahora la silueta es opaca entera,
el recorte es la cara (56×118), con contraste y color
realzados, suavizada y ampliada ×3 a 168×354 con enfoque
suave: se ve mejor en mano, mesa y arrastre, también con
zoom. El archivo diferido pasa de unos 89 KB a unos 149 KB
y solo se descarga al elegir el aspecto; si era el aspecto
guardado, ahora también se trae al arrancar. El rectángulo
extraño sobre «Mesa vacía» era el glifo de dominó U+1F030 sin fuente que lo
dibujara: se sustituye por una fichita dibujada por código.
«Puntos y número» desaparece del todo (opción, dibujo,
textos en los seis idiomas); quedan «Clásicas», «Solo
números» y «Realistas», y quien tuviera «Puntos y número»
guardado pasa a «Clásicas». Copia de retorno:
`rollback-0.44.0`.

### 0.44.0 — 1 de enero de 2027

Aspecto de fichas nuevo «Realistas» en Diseño, gratis y sin
ser el de fábrica (sigue «Clásicas»): fichas cenitales de
marfil del pack CC0 «2D Dominoes» de Screaming Brain
Studios que Petru subió a Drive, archivado en la biblioteca
común (`comun/domino-realista`, 28 caras recortadas, el 0-0
desde la ficha en blanco). Las caras viajan diferidas
(`src/js/fichas-realistas.js`, unos 89 KB) y solo se
descargan al elegir el aspecto, con su propia caché para
sin conexión; mientras llegan se ven los puntos clásicos.
Cada cara se gira para que cada mitad caiga en su sitio en
vertical y en horizontal, los temas siguen por capas sin
encoger la mesa y la ayuda para daltonismo sigue fuera de
la ficha. Los números conservan sus aspectos propios
(«Puntos y número» y «Solo números»).

### 0.43.1 — 1 de enero de 2027

Botón de desarrollador temporal: botón circular discreto
junto al dado del título en la pantalla principal y sección
«Desarrollador» al final de Ajustes con la versión actual y
el botón «Buscar versión nueva», en los seis idiomas. Al pulsarlo pide
confirmación explicando que la partida guardada, los ajustes
y las estadísticas se conservan; si se acepta, pide al
service worker que busque actualización, borra la Cache
Storage de este origen, desregistra el service worker y
recarga con marca de tiempo en la dirección, para descargar
el juego entero de nuevo en la versión más nueva publicada.
No toca `localStorage`. Vive en un módulo separable
(`src/js/desarrollador.js`) más dos bloques marcados en
`index.html`: para retirarlo basta borrar el módulo, esos
bloques y su etiqueta `<script>`, su línea de
`ASSETS_TO_CACHE` en `service-worker.js` y, si se quiere,
las claves `desarrollador.*` de los idiomas (pasos en el
README, «Botón de desarrollador»).

### 0.43.0 — 31 de diciembre de 2026

Tema nuevo «Coches clásicos», gratis en Diseño, con las
ilustraciones de Gemini de Petru archivadas en la biblioteca
común: tapete de carretera de pueblo como marca de agua bajo
la mesa (vertical; en horizontal se recorta por los lados sin
encoger la mesa, a la espera del tapete horizontal) y más
presente tras el menú, dos caballos y volante coloridos junto
al título, reversos alternando dos caballos, escarabajo, faro
y rueda sobrios, y el volante del dos caballos como avatar
elegible en Diseño. Al pulsar el dado, el dos caballos cruza
como pieza entera levantando polvo y tocando la bocina
«ahooga» clásica (CC0 de Freesound, recortada y subida de
nivel); al pulsar otra vez viene el mecánico de Gemini con
el personal de mantenimiento a enderezar los botones.
Seleccionar ficha suena a tic-tac de intermitente (CC0),
colocar a carraca breve de freno de mano y el barajado suena
a llaves tintineando con golpes de palanca de cambios
(CC0 de Freesound, mezcla propia). Ambiente musical
«Carretera clásica» en Ajustes, apagado por defecto como los
demás, con el volumen de música de siempre: bucle
instrumental años 50-60 CC0 de Freesound recortado con
fundido cruzado, con la música sintetizada de respaldo si
el archivo no carga. A Petru le gustaron las dos opciones
de música, así que el ambiente alterna por sesión entre
ese bucle y un rock años 50 CC0 de Freesound, también en
bucle de 30 s con fundido cruzado. Todo el arte y
el audio del tema se cargan solo al abrirlo; sin conexión y
sin haberlo abierto en esta versión quedan los dibujos y
sonidos por código de respaldo.

### 0.42.0 — 31 de diciembre de 2026

El tema Zoo estrena las ilustraciones de Gemini de Petru,
archivadas en la biblioteca común de recursos: los seis
hábitats sobrios como marca de agua bajo la mesa —sabana en
el centro y selva, polar, acuario, bambú y desierto en los
bordes—, los hábitats coloridos suaves tras el menú, mono y
panda jóvenes junto al título, reversos de ficha con
elefante, jirafa, cebra y león adultos alternados, y la
manada del dado con elefantes de verdad cruzando como
piezas enteras y, al pulsar otra vez, el personal de
mantenimiento de Gemini (caja de herramientas y llave
inglesa, variante sobria) entrando a enderezar los
botones. Sin arte cargado, quedan los dibujos por código. El
arte se carga solo al abrir el tema Zoo, como el de Rock;
sin conexión y sin haber abierto el tema en esta versión,
el Zoo se ve con su decoración por código de siempre.
En Navidad, al pulsar el dado y cruzar Papá Noel suena
su «ho ho ho» clásico con cascabeles de trineo (CC0 de
Freesound, elegido por Petru entre tres candidatos), una
vez por vuelo sobre la música de fondo y también con
«menos movimiento»; respeta sonido sí/no y el volumen de
efectos, y se carga solo con el tema Navidad.
Navidad estrena también las ilustraciones de Gemini de
Petru (hojas sobria y colorida archivadas en la biblioteca):
piezas sobrias en marca de agua en los bordes de la mesa,
coloridas suaves tras el menú, Papá Noel y muñeco de nieve
coloridos junto al título y reversos alternando Papá Noel,
reno, árbol y regalos sobrios. Todo por capas, sin encoger
la mesa; el arte se carga solo al abrir Navidad y sin él
queda la decoración por código de siempre.

### 0.41.0 — 31 de diciembre de 2026 (local, sin subir)

Descarga más ligera, sin cambios de reglas ni de textos
(tanda B del plan de optimización): al abrir el juego por
primera vez —y en cada actualización— ya no se descarga
todo. La memoria sin conexión precarga solo el núcleo
(reglas, mesa, español de reserva y temas sin arte propio):
772.747 bytes frente a los 2.979.904 de la 0.40.0. El arte,
la decoración y la música de Navidad, Zoo y Rock de los 90
se traen la primera vez que se elige ese tema (o al arrancar
si era el guardado) y quedan guardados en la caché de ese
tema; cada idioma se trae la primera vez que se elige y
queda en su caché. Todas las cachés llevan el contador de
la versión y las de versiones anteriores se borran al
actualizar, para no mezclar nunca archivos de dos versiones:
tras actualizar, un tema o idioma se vuelve a traer la
primera vez que se abre. Si un tema o idioma aún no se ha
abierto en esta versión y no hay conexión, el juego sigue
entero: el tema se ve sin su decoración y los textos caen
al español hasta que vuelva la red, sin perder lo elegido.
También queda escrita la lista de comprobación de subida
(`SUBIR.md`). Copia de retorno: `copia-trabajo-0.40.0-buena`.

### 0.40.0 — 31 de diciembre de 2026 (local, sin subir)

Orden por dentro, sin cambios para el jugador (tanda A del plan
de optimización): el código que vivía dentro de `index.html`
ahora está en archivos con nombre claro —`ajustes.js` (ajustes
guardados), `menu.js` (Diseño, Inicio, Próximamente y el panel
de Ajustes), `partida.js` (turnos, máquina, robo, barajado,
arrastre y fin de mano) y `app.js` (arranque)—, y la hoja de
estilos grande se parte por zonas en `partida.css`, `menu.css`
y `ajustes.css`. El sonido deja de guardarse en dos sitios: la
única fuente es el guardado de ajustes, leyendo el antiguo una
sola vez para que cada teléfono conserve sus interruptores y
volúmenes. Todas las pruebas se ejecutan con un solo comando
(`node pruebas/todas.mjs`, rápido o `--completo`). Verificado
con las baterías completas y capturas antes/después en vertical
y horizontal: ni un píxel cambiado. Copia de retorno:
`copia-trabajo-0.39.1-buena`.

### 0.39.1 — 31 de diciembre de 2026 (local, sin subir)

Toque o arrastre en el menú, petición de Petru tras probarlo en
su teléfono: empezar a desplazar el menú con el dedo sobre un
botón o selector bloqueado disparaba la explicación y no dejaba
desplazar. Ahora al apoyar el dedo no se decide nada: si se mueve
más de 10 px (o el navegador cancela el puntero al empezar el
desplazamiento), el menú se desplaza sobre cualquier control de
la tarjeta, bloqueado o normal (`touch-action: pan-y`), y el clic
posterior se suprime; si se levanta casi en el mismo sitio, era un
toque y la explicación sale al levantar. Arrastrar fichas en
partida no cambia. Copia de retorno: `copia-trabajo-0.39.0-buena`.

### 0.39.0 — 30 de diciembre de 2026

Volumen a mano en Ajustes, petición de Petru tras probar la
0.38.0 en su móvil: la música de fondo del tema Rock sonaba
más alta que las demás y tapaba los sonidos al tocar cosas.
El fondo rock se suaviza un poco (factor 0,44 → 0,36) y
Ajustes > Sonido e imagen estrena dos deslizadores separados
con porcentaje visible, «Volumen de la música» y «Volumen de
los efectos», guardados y cambiables siempre, también en
mitad de partida; el de efectos suena un toque suave al
soltarlo para juzgar el nivel. Valores de partida 50 % y
70 %, los que ya usaba el audio por dentro. Seis idiomas.

### 0.38.0 — 30 de diciembre de 2026

El tema «Rock de los 90» estrena el arte ilustrado de Petru,
generado por él con Gemini: el tapete de franela con marcas
de agua suaves (guitarra, llamas, rayos, casetes y vinilos
apenas visibles) es la capa de fondo de la mesa y del menú
sin encoger la superficie de juego; los reversos de ficha
alternan sus pegatinas sobrias de guitarra, rayo, casete y
vinilo en el tamaño de siempre; la mano haciendo los cuernos
y la llamarada flanquean el título del menú; y al pulsar el
dado aparece su guitarra colorida con rayos pequeños
saliendo de ella mientras suena el solo, entre los focos y
las púas de siempre. Pegatinas recortadas del fondo negro a
transparencia, sin halo, e imágenes incrustadas como texto
base64 WebP igual que el trineo de Navidad. Con «menos
movimiento» la guitarra y los rayos quedan quietos.
Accesibilidad y seis idiomas intactos.

### 0.37.0 — 30 de diciembre de 2026

El ambiente musical del tema «Navidad» ahora es la pista de
Petru «Cozy Fireside Motif», generada por él con Suno: un
bucle de 34,3 segundos recortado a compás de su pista de
2:25, con fundido cruzado para que la unión no se note y a
volumen suave de fondo. Suena en automático con el tema
Navidad o fijando el ambiente «Navidad de Petru» en
Ajustes, siempre con la música apagada por defecto y
respetando el interruptor y el volumen de música de
siempre; al ocultar la pestaña se pausa como los demás
ambientes. El villancico sintetizado anterior queda solo
como respaldo si el audio no pudiera cargarse. Etiqueta del
ambiente actualizada en los seis idiomas. Accesibilidad
intacta.

### 0.36.0 — 30 de diciembre de 2026

El ambiente musical del tema «Zoo» ahora es la pista de
Petru «Savanna Morning», generada por él con Suno: un bucle
de 29,62 segundos recortado a compás de su pista de 3:30,
con fundido cruzado para que la unión no se note y a volumen
suave de fondo. Suena en automático con el tema Zoo o
fijando el ambiente «Sabana de Petru» en Ajustes, siempre
con la música apagada por defecto y respetando el
interruptor y el volumen de música de siempre; al ocultar la
pestaña se pausa como los demás ambientes. La marimba
sintetizada anterior queda solo como respaldo si el audio no
pudiera cargarse. Etiqueta del ambiente actualizada en los
seis idiomas. Accesibilidad intacta.

### 0.35.0 — 30 de diciembre de 2026

Los riffs de guitarra de Petru («Three Riffs, One Loop» y su
variante, generados por él con Suno) suenan en el tema «Rock
de los 90»: al pulsar el dado, un solo de guitarra eléctrica
de 4 segundos —tres cortes que rotan en cada concierto— sobre
la música de fondo si está sonando; y al barajar, un riff
corto de 1,65 segundos —otros tres que rotan— en vez de los
choques de fichas, solo en este tema. Respetan el interruptor
de sonido y el volumen de efectos, se cargan solo cuando
suenan y el riff sintetizado anterior queda de respaldo si el
audio no pudiera cargarse. Sin textos nuevos: los seis idiomas
quedan igual. Accesibilidad intacta.

### 0.34.0 — 30 de diciembre de 2026

El ambiente musical del tema «Rock de los 90» ahora es el tema
rock de Petru, «Raw Energy Riff», generado por él con Suno:
un bucle de 24 segundos recortado a compás de su pista de
89,5 segundos, con fundido cruzado para que la unión no se
note y a volumen suave de fondo. Suena en automático con el
tema Rock o fijando el ambiente «Rock de Petru» en Ajustes,
siempre con la música apagada por defecto y respetando el
interruptor y el volumen de música de siempre; al ocultar la
pestaña se pausa como los demás ambientes. El riff
sintetizado anterior queda solo como respaldo si el audio no
pudiera cargarse. Etiqueta del ambiente actualizada en los
seis idiomas. Accesibilidad intacta.

### 0.33.0 — 30 de diciembre de 2026

Tema nuevo «Rock de los 90», gratis en Diseño como los demás:
escenario de club casi negro con franela roja y negra, pegatina
ámbar y crema de cartel. La decoración —guitarra, rayo, casete,
vinilo y estrellas dibujados por código— va en la capa de fondo
de toda la mesa y del menú, sin encoger nada: las fichas y los
textos van encima. Botones con marco de franela y centro oscuro
liso para leerlos perfecto, fichas crema con marco negro y
reversos que alternan guitarra, rayo, casete y vinilo. El dado
del título lleva un rayo en el punto rojo y, al pulsarlo, se
encienden los focos del escenario, caen púas y suena un riff
corto de guitarra sintetizado; con «menos movimiento» los focos
quedan quietos. Sonidos en la voz del tema, ambiente musical
«Riff rock tranquilo» a elegir en Ajustes (y automático con el
tema), golpe apagado al colocar ficha y roce de púa al robar.
En los seis idiomas. Accesibilidad intacta: símbolos fuera de
las fichas, lector de pantalla y menos movimiento.

### 0.32.0 — 30 de diciembre de 2026

Tema nuevo: **Zoo**, en Diseño junto a los demás fondos,
gratis y sin código. Sabana y recinto dibujados por código
bajo la mesa y el menú (acacia, sol, hierba y huellas), sin
encoger nada: las fichas tapan los dibujos donde caigan.
Botones con marco de bambú y centro oscuro para leerse
perfecto, reversos con huella, manchas de jirafa, rayas de
cebra y hoja, ambiente musical de sabana tranquila (también
elegible en Ajustes), tono de ficha de bambú y sonido de
robo de madera en automático.

El dado del título es el botón del tema: la primera vez que
se activa el Zoo, una flecha señala el dado con «¡Toca el
dado!». Al pulsarlo, unos elefantes cruzan la pantalla
levantando polvo y dejan los botones descolocados y alguno
con grieta (siguen funcionando); a los pocos segundos todo
vuelve a su sitio solo. Si pulsas el dado otra vez durante
el caos, viene el personal de mantenimiento del zoo con
escoba y llave inglesa, barre el polvo y endereza los
botones antes. Con «menos movimiento» no hay cruce ni
temblor: elefantes quietos abajo y botones apenas torcidos.
Todo anunciado para lector de pantalla y en los seis
idiomas, con trompetazo y pasos suaves sintetizados.

### 0.31.1 — 30 de diciembre de 2026

Ajustes ordenados por categorías: «Reglas del juego», «Ajustes
de máquina» (solo dificultad y velocidad), «Sonido e imagen»
(música, sonidos al colocar y al robar, barajado, marca de la
última ficha, vista de la mesa y pantalla completa),
«Accesibilidad» (ayuda para daltonismo y una nota sobre
TalkBack, sin interruptor falso) y «General» (idioma y
funciones especiales). El botón del inicio se llama ahora
«Ajustes», sin «adicionales», en los seis idiomas.

Sin duplicados: cada cosa se cambia en un solo sitio. El fondo
(tema) y el aspecto de las fichas se eligen solo en «Diseño»
(el tamaño del número va junto al aspecto); la dificultad solo
en «Ajustes de máquina»; el sonido y la vista de la mesa solo
en «Sonido e imagen» (fuera el botón de sonido de la franja
superior y el de vista de la esquina de la mesa).

Si tocas algo bloqueado, ahora te dice por qué: la dificultad
y las reglas con una partida en curso, la pista y deshacer
cuando no tocan, el online que aún no está y el «Anterior» de
la guía en el primer paso explican el motivo en un aviso, en
vez de no responder.

Arreglado el desplazamiento: en el tema Navidad no se podía
bajar en Ajustes (una regla de la decoración tapaba el
desplazamiento de la tarjeta), y al cambiar de fondo la
pantalla podía quedar rara; ahora la tarjeta desplaza igual
en todos los temas, en vertical y en horizontal, y cambiar de
fondo no mueve la pantalla ni pierde el foco.

### 0.31.0 — 30 de diciembre de 2026

Menú nuevo y simple, con tres secciones abajo: «Diseño»,
«Inicio» y «Próximamente». En Inicio están los modos de juego
en botones grandes, continuar partida, cómo se juega, las
estadísticas y un botón de «Ajustes adicionales» con todo lo
demás (reglas, sonido, pantalla completa, idioma y funciones
especiales). En Diseño se eligen gratis, sin monedas, el fondo
(los temas de siempre), el aspecto de las fichas y un avatar
dibujado por código que se ve junto a tu nombre en la partida.
El 1 contra 1 online pasa a «Próximamente», porque aún no está.
Vertical y horizontal se ven igual: misma tarjeta, misma barra
inferior y mismos botones; al girar solo cambia el ancho.

En partida, la mesa es ahora un solo tapete: tus fichas y las
del rival viven sobre la misma superficie que la cadena, sin
bandejas ni marcos entre zonas. Tu mano va ancha y centrada
abajo; la del rival solo asoma lo justo para contar sus fichas,
con su cuenta en la insignia de la esquina, y ese sitio que
sobra pasa a la mesa. Se mantiene todo lo demás: insignias de
esquina, aviso de turno flotante, botón de funciones en la
franja superior, accesibilidad y versión visible.

### 0.30.13 — 30 de diciembre de 2026

Correcciones de ubicación (Petru probando la 0.30.12): las
fichas de la mano no quedaban centradas porque la insignia
de esquina ocupaba sitio en la fila; ahora las insignias
flotan fuera del flujo y las fichas se centran en todo el
ancho, en tu mano y en la del rival. El aviso de turno
(«La máquina juega. Tu turno.») flota en capa aparte sobre
la raya de unión entre la mesa y tu mano, sin capturar
toques ni desplazar fichas. El botón de funciones sale de
la esquina de la mesa y vive discreto en la franja
superior, junto al sonido; el desplegable cae sobre la
mesa solo mientras está abierto. Solo local.

### 0.30.12 — 30 de diciembre de 2026

Pantalla completa opcional en Ajustes, apagada por defecto y
en los seis idiomas: al activarla se oculta la barra de
estado del teléfono; si el navegador exige un toque, se pide
al empezar o continuar la partida. Jugadores en las esquinas
también en los modos individuales —oponente arriba, tú abajo,
compañero y rivales en parejas— con nombre, fichas restantes
y turno marcado con ▶ y borde, sin quitar espacio a la mesa.
Pista, Deshacer, Reiniciar y Rendirse dejan la columna lateral:
viven tras un botón redondo discreto en la esquina, se
despliegan sobre la mesa solo mientras están abiertos y se
cierran tocando fuera, con Escape o al elegir una acción; la
mesa gana todo el ancho en horizontal. Solo local.

### 0.30.11 — 30 de diciembre de 2026

Todos los sonidos mejorados y adaptados por tema (Petru).
Cada acción tiene su melodía corta y suave en la voz del
tema —Clásico cálida, Madera grave con golpecito, Oscuro
tenue y espaciada, Navidad brillante con cascabelito—:
seleccionar ficha, poder ponerla en ambos lados (una nota
a cada oído), soltar la elección, pasar, pista y pista sin
jugada, deshacer, volver al menú, abrir y cerrar paneles,
preguntar antes de rendirse/reiniciar/abandonar/borrar,
confirmar, cancelar, empezar y siguiente mano, tu turno,
vista de la mesa, sonido y música al encender, código
especial, dado y trineo, guía, ajustes, victoria, derrota,
cierre y jugada inválida. Fuera las ondas cuadradas y de
sierra ásperas, incluido el tono clásico al colocar.
Respeta sonido sí/no y el volumen de efectos. Solo local.

### 0.30.10 — 30 de diciembre de 2026

Correcciones en horizontal (Petru, probando la 0.30.8 instalada
desde Chrome): al abrir Ajustes o Cómo se juega, los botones del
menú se mezclaban con el panel. La fila de botones ya no encoge
por debajo de su contenido y los paneles tienen fondo casi opaco,
así nada se transparenta. Estadísticas en horizontal ocupaba una
columna estrecha con medio pantalla vacía: ahora el panel usa
todo el ancho y el contenido va en dos columnas, historial
incluido. En vertical no cambia nada.

### 0.30.9 — 30 de diciembre de 2026

Sonido al robar del pozo pulido (Petru: el anterior era
demasiado ruidoso y feo). Fuera el tono de sierra; ahora son
sonidos suaves sintetizados a volumen bajo, elegibles en
Ajustes > Sonido con escucha previa: automático según el tema
(cascabel flojito en Navidad, deslizar suave en Clásico,
madera al deslizar en Madera y barrido de noche en Oscuro) o
cualquiera de los cuatro fijo en todos los temas.

### 0.30.8 — 30 de diciembre de 2026

Sección «Sonido» en Ajustes: sonido activado o no, música de
fondo (apagada por defecto) con ambiente a elegir —automático
según el tema, villancico tranquilo, ambiente cálido, madera
suave o noche tranquila— y tono al colocar ficha a elegir, con
escucha previa al cambiarlo. Tonos: automático (los cascabeles
de Petru, su audio de ElevenLabs incrustado como texto en
`src/js/tonos-audio.js`, en el tema Navidad y el clásico en los
demás), clásico, cascabeles de Petru, cascabeles sintetizados y
madera suave, un golpecito cálido nuevo sintetizado por código
(Runway pedía plan de pago para generar el efecto). Todo en los
seis idiomas y cambiable en mitad de partida.

### 0.30.7 — 30 de diciembre de 2026

En el tema Navidad, al colocar una ficha suenan cascabeles
suaves sintetizados por código (idea de la novia de Petru) en
vez del sonido normal: tres golpecitos metálicos de parciales
agudos con caída rápida, unos 0,15 segundos en total como el
sonido de siempre y a volumen flojo, sin archivos. Respeta el
ajuste de efectos; los demás temas no cambian.

Además, música de fondo con un ambiente suave distinto por
tema —villancico tranquilo en Navidad, ambiente cálido en
Clásico, tonos de madera en Madera y marfil y notas
espaciadas en Oscuro—, sintetizada por código sin archivos,
con interruptor en Ajustes, apagada por defecto, volumen
bajo, pausa al ocultar la pestaña y respeto al sonido
general. Nombre del ajuste en los seis idiomas.

### 0.30.6 — 30 de diciembre de 2026

Zigzag del trineo suavizado: la curva en S se genera por código
con movimiento lateral senoidal, bajada y escala con smoothstep
y volteo continuo al girar, sin cambios bruscos de sentido.
Misma duración de unos 11 segundos y misma ilustración.

### 0.30.5 — 30 de diciembre de 2026

El trineo del tema Navidad ya no se dibuja por código: es la
ilustración que Petru generó con Gemini, con el fondo negro
recortado a transparencia y optimizada a 1000 px en WebP,
incrustada como texto en `src/js/trineo-imagen.js` para que
sobreviva la subida a GitHub (que es solo de texto) y cargada
solo al pulsar el dado. Se mantienen los tres recorridos
(diagonales de unos 6 segundos y zigzag de unos 11 creciendo),
la estela de estrellitas y el polvo dorado de las pezuñas por
código detrás de la imagen, el volteo en los recorridos hacia
la izquierda con los renos siempre delante, «menos movimiento»
quieto y el dado original con su bolita.

### 0.30.4 — 30 de diciembre de 2026

Redibujado el trineo del tema Navidad tras verlo Petru en el
render: renos bien separados entre sí, Papá Noel con pelo blanco
bajo el gorro y gorro icónico bien formado, y sombreado con
degradados, brillos y volúmenes en renos, trineo y traje para
acercarse algo a una figura realista sin copiar ninguna imagen.
El primer reno sigue con la nariz roja.

### 0.30.3 — 29 de diciembre de 2026

Pulido el trineo del tema Navidad con las referencias que mandó
Petru, como inspiración fusionada y sin copiar ninguna imagen:
ornamento dorado en remolinos en el costado, farol encendido
colgando de la parte trasera, bastones de caramelo asomando del
saco, arnés de los renos con fila de cascabeles dorados y estela
de estrellitas parpadeantes detrás y polvo dorado saliendo de las
pezuñas de los renos. Duraciones a su gusto: diagonales de unos
6 segundos y zigzag de unos 11. Renos más grandes y casco del
trineo con respaldo y morro enroscado. Sigue en local, sin subir,
hasta que Petru lo autorice.

### 0.30.2 — 29 de diciembre de 2026

Corregido el trineo de Papá Noel del tema Navidad: ahora los
renos van delante tirando con las riendas visibles, el trineo
detrás, Papá Noel más grande y con detalle —sombrero rojo
icónico con borla bien visible, barba, cinturón y mano con las
riendas— y el saco de regalos en la parte trasera sin taparlo.
El cruce dura unos 9 segundos, con calma, en diagonal de
esquina a esquina alternando el sentido en cada pulsación,
con el trineo orientado según la marcha y un tercer recorrido
en zigzag redondeado descendente, apareciendo pequeño arriba
y desapareciendo más grande abajo, como acercándose; con «menos
movimiento» sigue apareciendo quieto unos segundos.

### 0.30.1 — 29 de diciembre de 2026

Restaurado el diseño original del dado del título en todos
los temas, tal como le gustaba a Petru. En Navidad el único
cambio visual es que el punto rojo lleva el detalle de una
bolita de árbol dentro de su mismo tamaño; la función de
botón por tema se mantiene.

### 0.30.0 — 29 de diciembre de 2026

El dado del título pasa a ser un botón del sistema de temas
(patrón reutilizable, idea de Petru): cada tema declara qué
hace su dado al pulsarlo en el registro de
`src/js/dado-tema.js`. Navidad declara su bolita y su trineo;
Clásico, Madera y Oscuro se comportan de momento como parte
del fondo, con un gesto sutil: el dado rueda y se asienta con
un destello. Un tema futuro solo rellena su ficha (etiqueta,
anuncio y acción), y el patrón se puede copiar a otros juegos.
Botón de verdad en todos los temas, con nombre en los seis
idiomas según el tema, foco visible, anuncio para lector de
pantalla y «menos movimiento» respetado.

### 0.29.3 — 29 de diciembre de 2026

Menú navideño ajustado a la mezcla de las seis referencias de
Petru: el bastón de caramelo es el relleno completo de cada
botón, alternando rojo/blanco y rojo/verde, con banda central
oscura semitransparente y sombra fuerte para que el texto se
lea perfecto (contraste calculado 8,7:1 en el centro).
Esquinas de bastón, nieve posada, acebo, bola colgando,
bastones junto al título y laterales discretos de fondo, sin
encoger nada ni cambiar el tamaño de toque. Solo tema Navidad.
El punto rojo del dado del título es una bolita de árbol del
mismo tamaño y, solo en este tema, al pulsar el dado cruza el
trineo de Papá Noel con los renos y los sacos de regalos,
dibujado por código, sin bloquear toques, con anuncio para
lector de pantalla y quieto si hay «menos movimiento».

### 0.29.2 — 29 de diciembre de 2026

Menú del tema Navidad inspirado en las referencias que generó
Petru: el bastón de caramelo es el marco de cada botón
—franjas rojas y blancas en diagonal— con nieve posada encima,
acebo en una esquina, bola colgando en la otra y lazo rojo;
botones principales con centro rojo y el online deshabilitado
con escarcha. Centro verde oscuro liso para que el texto se
lea perfecto y tamaño de toque intacto. Solo cambia el tema
Navidad; el resto de temas queda como estaba.

### 0.29.1 — 29 de diciembre de 2026

Refuerzo del tema oculto tras probarlo Petru en su móvil: la
decoración pasa a ser la capa de fondo de toda la mesa y del
menú —marco de luces de colores, copos, acebo, árbol, reno,
bolas y guirnaldas dibujados por código con opacidad suave— y
las fichas van encima tapando los dibujos donde caigan, sin
cambiar el tamaño ni la geometría de la mesa. Fichas marfil
con borde rojo grueso y divisoria dorada; reversos rojos con
dibujos pequeños en vez del rombo, mayormente regalo y bola
de Navidad, algún árbol y el bastón de caramelo solo en
pocas fichas sueltas y repartido por la decoración. Menú y
botones rojo/verde/dorado, con copo y bola sutiles en las
esquinas de los botones, y nieve suave que respeta «menos
movimiento».

### 0.29.0 — 29 de diciembre de 2026

Tema oculto desbloqueable con código desde «Funciones
especiales» en Ajustes, dibujado por código sin imágenes:
mesa verde oscuro entera con decoración solo en bordes y
menú, fichas marfil con detalles rojos y dorados y nieve
suave en el fondo que respeta «menos movimiento». Sin
desbloquear no aparece en el selector. Preparada en local;
pendiente de confirmación de Petru antes de subir.

### 0.28.2 — 29 de diciembre de 2026

Revisión a fondo en local de la candidata 0.28.1, a petición de
Petru, sin dar por bueno el resumen de la noche. Correcciones:
botones de la barra que aún se cortaban en horizontal bajo
(«Suggerimento»/«Ricomincia» en italiano a 640×360) y un recorte
de 2 px en vertical de 360 («Recommencer» en francés), con el
icono encima del texto también en horizontal; panel de
robar/pasar en fila, unos 40 px más bajo, para tapar menos
cadena sin dejar de ser grande; el foco entra en los carteles
(fin de mano incluido) y Tab se queda dentro, con Escape y
retorno del foco como antes; y la prueba de pista/deshacer ya
no falla a veces por azar buscando un pase. El paquete de
itch.io del dominó se pone al día con esta versión (su guion
seguía esperando la 0.28.0). Preparada en local; pendiente de
confirmación de Petru antes de subir.

### 0.28.1 — 29 de diciembre de 2026

Auditoría de ajustes en mitad de partida, adaptada de la copia
antigua ya auditada (0.27.2) sin perder las funciones nuevas.
La dificultad y las demás reglas (meta, robo, quién sale y
puntos al cierre) ya quedaban bloqueadas con la partida en
curso —selectores deshabilitados y manejadores que revierten
cualquier cambio— y la comodidad (sonido, idioma, daltonismo,
vista, velocidad de la máquina, tema y aspecto de las fichas,
barajado y marca de la última ficha) ya se podía cambiar
siempre; eso no se ha tocado. Dos arreglos: el atajo de la app
instalada («Nivel Difícil») guarda la dificultad pedida antes
de limpiar la URL, así que si hay partida en curso y se
confirma abandonarla —contando el abandono en las
estadísticas, como en el resto de la 0.28.0—, la nueva empieza
de verdad con esa dificultad (antes no empezaba ninguna), y
cancelar sigue sin tocar ni la partida ni la dificultad; y la
nota de Ajustes que explica el bloqueo ahora nombra también
la dificultad bloqueada y todo lo que sí se puede cambiar,
idioma, barajado y marca de la última ficha incluidos, en los
seis idiomas. Preparada en local; pendiente de confirmación
de Petru antes de subir.

### 0.28.0 — 29 de diciembre de 2026

Seis idiomas completos (339 textos por idioma: español, inglés, francés, rumano, portugués e italiano). Estadísticas e historial locales con borrado, pista explicada con motivos, deshacer el último turno completo contra la máquina (individual y Block), dificultad fácil/medio/difícil rehecha sin ver fichas ocultas y primera partida guiada de 6 pasos saltable. Fuera la fuente externa de Google: se usa la del sistema, como en los demás juegos, sin peticiones fuera. Preparada en local en las tandas nocturnas; pendiente de confirmación de Petru antes de subir.

### 0.27.1 — 29 de diciembre de 2026

Tapete liso en la primera versión, decisión de Petru:
«Te pedí anteriormente un tapete decorado porque olvidé que
los tradicionales de dominó son verde liso enteros, ya veo
que en una primera versión no encaja. Posteriormente sí, le
pondremos decoraciones florales, navideñas, de animales,
etc, incluso a las fichas, pero no ahora.» Fuera la
decoración del tapete de la 0.26.7 —cenefa, pespunte, patrón
y medallón— y fuera también los márgenes anchos que en su
captura reducían mucho la zona jugable. La superficie de
juego es ahora lisa y entera a todo lo ancho y alto
disponible, verde liso en Clásico y superficie lisa acorde
a cada tema en Madera y marfil y Oscuro moderno, con solo un
marco fino de mesa. Pozo, mensaje de turno y botón de vista
flotan en las esquinas sobre la superficie, sin reservar
franjas, y la cadena es protagonista con el tamaño de antes
del tapete. El sistema de variables por tema queda
preparado para las decoraciones futuras, sin aplicar
ninguna ahora.

### 0.27.0 — 29 de diciembre de 2026

Inglés completo antes de publicar en itch.io, decisión de
Petru: «Inglés completo antes de publicar, resto después».
Todos los textos del juego están traducidos en
`src/idiomas/en.js` —menú, ajustes, «Cómo se juega» por
secciones, leyenda de daltonismo, mensajes de turno, robo y
pase, fin de mano, parejas, Block y lector de pantalla— con
inglés natural de juego («Your turn», «Draw a tile»,
«Partner», «Rivals»). Al elegir English no queda ningún texto
en español, y con el teléfono en inglés el juego arranca en
inglés. Francés, rumano, portugués e italiano siguen
preparados con caída al español y vendrán en tandas después
de publicar, como 1.1.0, revisados por Petru. La descripción
de la página de itch.io queda bilingüe y declara español e
inglés.

### 0.26.7 — 29 de diciembre de 2026

Dos cosas de Petru. Al arrastrar, el centro imaginario de la
mesa divide izquierda y derecha siempre: si la ficha encaja
en los dos extremos, soltarla en la mitad izquierda la pone
en el extremo izquierdo de la cadena y en la derecha en el
derecho, aunque por la serpiente los dos extremos queden en
el mismo lado de la pantalla. Se retira el desempate por
cercanía de la 0.26.6, que era más complicado y no es como
piensa un jugador. Y la mesa estrena tapete: la mesa es el
marco con su color por tema y sobre ella va un tapete central
donde vive la cadena, con cenefa, pespunte, patrón suave y
motivo central tenue; el pozo y los botones quedan fuera del
tapete, sobre el margen de mesa. Cada tema tiene el suyo de
la misma familia —paño verde con cenefa dorada en Clásico,
cuero cálido con pespunte crema en Madera y marfil y pizarra
oscura con puntos tenues en Oscuro moderno— y el sistema
queda preparado para temas futuros: cada tema define su
tapete en su ficha y la mesa lo dibuja siempre igual.

### 0.26.6 — 29 de diciembre de 2026

Arrastrar fichas, petición de Petru antes de publicar en
itch.io: una ficha jugable se puede arrastrar con el dedo o el
ratón desde la mano hasta la mesa, un poco más grande y con
sombra, y tocar sigue valiendo igual como alternativa. La zona
de soltado es cada mitad de la mesa, como pidió Petru: si la
ficha encaja en un solo extremo vale soltarla en cualquier
punto de la mesa; si encaja en los dos, la mitad izquierda la
pone en el extremo izquierdo y la derecha en el derecho, con
el extremo iluminándose al cruzar el dedo la mitad. Si por la
serpiente ambos extremos quedan visualmente en la misma mitad,
manda el más cercano al dedo. Soltar sobre la mano o fuera de
la mesa devuelve la ficha a su sitio sin castigo. Además, el
marcador de parejas en vertical ya no se corta por la derecha:
«Tu pareja» y «Rivales» se ven enteros con su cifra.

### 0.26.5 — 29 de diciembre de 2026

Dos ideas de Petru para que la información no pese. En Ajustes,
junto a «Ayuda para daltonismo», un botón «?» despliega la
leyenda dibujada como se ve en el juego: insignia ✓ de ficha
jugable, etiquetas ●/▲ de los extremos con su borde continuo o
discontinuo, muesca de la última ficha y el hueco de colocación.
Se cierra tocando fuera o en su botón, y el foco vuelve al «?».
Y «Cómo se juega» se divide en secciones desplegables —«Lo
básico» abierta al entrar, «Modos de juego», «Accesibilidad» con
la misma leyenda y «Ajustes y extras»— para que el jugador
normal lea solo lo que necesita. Mismos textos, reorganizados.

### 0.26.4 — 29 de diciembre de 2026

Dos ideas de Petru tras ver el barajado ya funcionando. Las
ayudas para daltonismo salen fuera de las fichas: el ✓ de ficha
jugable es ahora una insignia pegada a la esquina superior, sin
tapar puntos ni números, y las etiquetas ●/▲ de los extremos
libres buscan un hueco libre junto a su extremo o junto al hueco
de colocación, sin pisar la cadena ni salirse de la mesa. La
muesca de la última ficha ya estaba fuera y se queda. Y el
barajado tiene sonido suave de fichas de verdad chocando flojito
al remover, recoger y repartir, sintetizado sin archivos y a
volumen bajo; respeta el ajuste de sonido y solo suena cuando
el barajado se ve.

### 0.26.3 — 29 de diciembre de 2026

El barajado seguía sin verse en el móvil de Petru aunque el
interruptor estaba activado. Causa raíz encontrada: la capa del
barajado se medía estando oculta (`display:none`), así que medía
cero y la animación se cancelaba siempre antes de mostrarse; no
era el fotograma de arranque, como se creyó en la 0.26.2. Ahora
la capa se muestra antes de medirla y el barajado se ve en todos
los modos. Además, si el teléfono pide menos movimiento, Ajustes
lo avisa junto al interruptor («Tu teléfono pide menos
movimiento: el barajado está apagado aunque el interruptor esté
encendido») en vez de parecer activado sin efecto.

### 0.26.2 — 29 de diciembre de 2026

Correcciones de la prueba en vídeo de Petru antes de itch.io. El
barajado, activado en Ajustes, no se veía al empezar la mano:
ahora arranca en el fotograma siguiente a mostrarse la pantalla
de juego, con rótulo «Barajando las fichas…», y el toque que
abrió la partida ya no puede saltárselo sin verlo. En horizontal
la mesa es más protagonista: tiras de manos y columna lateral más
compactas y cadena que envuelve antes, con fichas mayores.
Rendirse, abandonar y reiniciar usan ventana propia del juego, no
la del navegador. Además: opciones de Ajustes legibles enteras,
un solo aviso de turno sin fantasmas solapados, «Continuar»
tras terminar una mano lleva a la siguiente mano y lo dice,
confeti con el panel de fin de mano y no sobre el menú, y
«1 ficha» en singular. Las fichas resumidas de los rivales en
parejas siguen pequeñas, como le gusta a Petru.

### 0.26.1 — 29 de diciembre de 2026

Corrección visual del barajado, que se veía raro: fichas
transparentes con borde neón desparramadas mientras la mano ya
estaba repartida. Ahora las fichas son sólidas, con el dorso del
tema, se remueven en círculo en el centro de la mesa, se recogen
y se reparten volando a cada puesto; las manos y el mensaje de
salida aparecen al terminar el reparto. Tocando la pantalla se
salta, y sigue desactivable en Ajustes y apagado con «menos
movimiento». También cambia la marca de la última ficha jugada:
fuera la estrella, ahora un pulso suave de luz al colocarse y un
marco fino doble con muesca en la esquina hasta la siguiente
jugada, con el color del puesto en parejas y ajuste propio en
Ajustes («Marcar la última ficha jugada», activado por defecto).
No cambia cómo se juega.

> **Cambio de numeración (29 de diciembre de 2026):** hasta ahora contábamos las subidas de prueba y este juego iba por la «v26» interna (que venía de la «v25» que probó Petru, con el ritmo de máquinas ya dentro, más el aviso «Tu turno»). Desde hoy se usa el sistema serio de tres números y esa misma versión se ve como **0.26.0**. Es solo un cambio de nombre de la versión: no cambia cómo se juega.

### 0.26.0 — 29 de diciembre de 2026

Primera versión con numeración seria. Antes se contaban las subidas
de prueba (la última fue la «v26»); esa misma versión pasa a
llamarse 0.26.0, sin cambiar cómo se juega. Incluye: Modo individual con pozo, parejas 2 contra 2 y Block sin pozo (también 1 contra 1 local); mesa grande tipo serpiente, botón grande de robar con frases, barajado desactivable, ritmo visible turno a turno en parejas con velocidad normal/rápida, aviso «Tu turno», guardado y continuar, accesibilidad (ayuda para daltonismo, aspecto de las fichas con números, lector de pantalla) y archivos de idioma para seis lenguas (español completo, resto con caída al español).
