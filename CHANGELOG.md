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
