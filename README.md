# 🎲 Dominó

Juego de dominó doble 6 para jugar en el navegador, pensado sobre todo para el móvil, en vertical y en horizontal. Está hecho con HTML, CSS y JavaScript sin frameworks.

**Jugar ahora:** https://korpos94-cloud.github.io/domino-basico/

## Modos de juego

- **Jugador contra máquina:** con tres niveles de dificultad (fácil, medio y difícil).
- **1 contra 1 local:** dos personas en el mismo teléfono. Entre turno y turno aparece una pantalla de «pasa el teléfono» para que nadie vea las fichas del otro.
- **Parejas 2 contra 2:** tú con un compañero máquina frente a dos rivales máquina. Se reparten las 28 fichas, 7 a cada uno, sin pozo; en la primera mano abre quien tenga el 6-6 y lo coloca. Si no puedes jugar, pasas. La pareja que gana la mano suma los puntos que queden en las manos de los dos rivales (en algunas mesas también se cuentan los del compañero; aquí no). Si la mesa se cierra, gana la pareja con menos puntos entre los dos.
- **Block (sin pozo):** contra la máquina o 1 contra 1 local. 7 fichas a cada uno y las 14 restantes quedan apartadas: no se roba, se pasa cuando no se puede jugar. El cierre y la puntuación son como en el modo con pozo.
- **1 contra 1 online:** todavía no está disponible; en el menú aparece bloqueado como «Próximamente».

## Reglas que sigue

Es el dominó de dos jugadores con pozo, el habitual en casa y en el móvil:

- 28 fichas (del 0-0 al 6-6). Se reparten 7 a cada jugador y quedan 14 en el pozo.
- En la primera mano sale quien tenga el doble más alto, y lo coloca. Si nadie tiene dobles, sale la ficha de más puntos.
- Solo se puede colocar una ficha que encaje con uno de los dos extremos de la mesa. Si encaja en los dos, se iluminan los dos extremos de la mesa y se toca el extremo donde se quiere ponerla. Los dobles se colocan cruzados, pero no abren ramas nuevas: siempre hay dos extremos.
- Si tienes una ficha jugable, tienes que jugarla: no se puede robar ni pasar.
- Si no puedes jugar, robas del pozo hasta que te salga una ficha que encaje (esta forma de robar se puede cambiar en Ajustes). Solo se pasa cuando el pozo está vacío y sigue sin encajar ninguna.
- Gana la mano quien se quede sin fichas, y suma los puntos de las fichas que le queden al rival.
- Si la mesa se cierra y nadie puede jugar, gana la mano quien tenga menos puntos en la mano y suma los puntos del rival (o solo la diferencia, según el ajuste elegido). Si hay empate a puntos, nadie suma.
- La partida se juega a una meta de puntos: 100 en la partida normal o 50 en la corta. El marcador se acumula mano a mano hasta llegar a la meta.

## Ajustes

Desde el menú, en **Ajustes**:

- Meta de puntos: 50 o 100.
- Al no poder jugar: robar hasta poder jugar, o robar una ficha y pasar.
- Quién sale en cada mano: se alterna la salida, o sale quien ganó la mano anterior.
- Puntos si hay cierre: los puntos del rival, o solo la diferencia.
- Dificultad de la máquina, velocidad de la máquina (normal o rápida: en parejas las máquinas juegan una a una con pausa para seguir la ronda) y sonido (sección propia: efectos, música de fondo apagada por defecto con ambiente a elegir tono al colocar ficha a elegir, incluidos los cascabeles de Petru en Navidad, y sonido suave al robar del pozo a elegir según el tema).
- Vista de la mesa: «Mesa completa» encoge las fichas para ver toda la cadena en serpiente; «Fichas grandes» las mantiene legibles y desplaza la vista siguiendo el extremo jugado. También se cambia con el botón de la propia mesa.
- Tema visual: «Clásico» (tapete verde), «Madera y marfil», «Oscuro moderno», «Zoo» o «Rock de los 90» (escenario de club con franela, guitarra, casete y vinilo en la capa de fondo, sin encoger la mesa).
- Animación de barajado y reparto al empezar cada mano, como en una mesa de verdad (fichas sólidas con el dorso del tema, removido en círculo y reparto a cada puesto; tocando la pantalla se salta): se puede desactivar, y se apaga sola si el teléfono pide menos movimiento.
- Marcar la última ficha jugada: pulso suave al colocarse y marco fino con muesca hasta la siguiente jugada (en parejas, con el color del puesto). Activado por defecto y cambiable en mitad de partida.
- Idioma: español, inglés, francés, rumano, portugués o italiano. Los seis idiomas tienen los textos completos (435 por idioma). La primera vez se detecta el idioma del teléfono.
- Desarrollador (temporal, 0.43.1): botón circular discreto junto al dado del título en la pantalla principal y, al final de Ajustes, la versión actual y el botón «Buscar versión nueva»; borra la copia guardada del juego y lo descarga de nuevo sin tocar la partida, los ajustes ni las estadísticas. Ver «Botón de desarrollador» más abajo.

La dificultad y las demás reglas se eligen antes de empezar y quedan bloqueadas durante la partida en curso: para cambiarlas hay que abandonar la partida y empezar otra. El sonido, el idioma, la ayuda para daltonismo, la vista de la mesa, la velocidad de la máquina, el tema y el aspecto de las fichas, el barajado y la marca de la última ficha se pueden cambiar en cualquier momento, también en mitad de la partida. Los ajustes se guardan en el navegador.

En el menú también hay una pantalla de **Cómo se juega** que explica las reglas según los ajustes elegidos.

La partida se guarda sola en el navegador después de cada jugada: si cierras el juego, al volver el menú ofrece «Continuar partida» y sigues donde estabas, con las reglas y la dificultad con las que empezó. En 1 contra 1 local, al continuar se pasa primero el teléfono a quien tiene el turno. Al llegar a la meta, el guardado se borra.

## Botón de desarrollador (temporal, 0.43.1)

En la pantalla principal, junto al dado del título, hay un botón
circular discreto de refrescar, y al final de **Ajustes** una
sección **Desarrollador** con la versión actual y el botón
**«Buscar versión nueva»**. Los dos hacen lo mismo. Sirve para
cuando el teléfono se queda con una copia vieja del juego: al
pulsarlo pide confirmación (avisando de que la partida guardada,
los ajustes y las estadísticas se conservan) y, si se acepta, pide
al service worker que busque actualización, borra la Cache
Storage de este origen, desregistra el service worker y recarga
con una marca de tiempo en la dirección para saltarse también la
caché HTTP. Al recargar, el juego se registra y se descarga
entero de nuevo, ya en la versión más nueva publicada. No toca
`localStorage`, que es donde viven la partida, los ajustes y las
estadísticas. Hace falta conexión a internet.

Es una pieza separable, pensada para retirarla cuando ya no haga
falta. Para quitarla del todo:

1. Borrar el archivo `src/js/desarrollador.js`.
2. Borrar en `index.html` los dos bloques marcados
   `DESARROLLADOR` (el botón circular junto al dado del título y
   la sección de Ajustes) y su etiqueta
   `<script src="src/js/desarrollador.js">` al final de la página.
3. Borrar su línea (`'./src/js/desarrollador.js'`) de
   `ASSETS_TO_CACHE` en `service-worker.js`.
4. Opcional: borrar las claves `desarrollador.*` de los seis
   archivos de `src/idiomas/` (y bajar el contador de textos de
   este README).

Nada más del juego depende de ese módulo.

## Idiomas y variantes (preparación)

Los textos viven en archivos de idioma separados (`src/idiomas/es.js`, `en.js`, `fr.js`, `ro.js`, `pt.js`, `it.js`) con un motor común (`src/js/i18n.js`): añadir o completar un idioma es rellenar su archivo, y si falta un texto se ve el español. Las reglas son una ficha de configuración (`src/js/reglas.js`): hoy solo está la variante española, y las futuras (parejas españolas, Block, cubano, venezolano, mexicano, All Fives) se añadirán rellenando su ficha. La pantalla de partida tiene la mesa como protagonista, el pozo en una esquina con su cuenta y, cuando no puedes jugar, una frase y un botón grande para robar una ficha; al terminar la mano, un panel claro enseña los puntos sumados, el progreso hacia la meta y las fichas restantes de cada uno.

## Jugar e instalar

### En el navegador

Abre https://korpos94-cloud.github.io/domino-basico/ en el navegador del móvil o del ordenador. No hace falta instalar nada.

### Como app en el teléfono

El juego es una PWA (una web que se puede instalar como app):

1. Abre el enlace anterior en Chrome en Android.
2. Toca el menú (⋮) y elige **«Instalar aplicación»** o **«Añadir a pantalla de inicio»**, según lo que ofrezca tu navegador.
3. El juego quedará en tu pantalla de inicio con su icono y podrá jugarse sin conexión después de la primera visita.

En iPhone, abre el enlace en Safari, toca **Compartir** y después **«Añadir a pantalla de inicio»**.

### En local, para desarrollo

Sirve la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server 8000
```

y abre http://localhost:8000


## El dado del título: un botón por tema

El dado junto al título es un botón del sistema de temas, no
decoración muerta. Cada tema declara qué hace su dado al
pulsarlo en el registro de `src/js/dado-tema.js`:

```js
DadoTema.registrar('navidad', {
  etiqueta: 'dado.navidad',  // clave i18n: nombre del botón
  anuncio: 'dado.trineo',    // clave i18n: aviso lector pantalla
  accion: function () { /* ... */ }
});
```

Navidad declara su bolita y su trineo (desde
`src/js/navidad-fondo.js`); Zoo declara sus elefantes que
descolocan los botones y el personal de mantenimiento que
los arregla al pulsar otra vez, con flecha de aviso la
primera vez que se activa (desde `src/js/zoo-tema.js`); Rock de los 90 declara su rayo,
sus focos de escenario y su riff (desde
`src/js/rock90-tema.js`);
Clásico, Madera y Oscuro se
comportan de momento como parte del fondo, con un gesto
sutil: el dado rueda y se asienta con un destello. Un tema
nuevo solo rellena su ficha, y si no declara nada manda el
gesto por defecto. Para copiar el patrón a otro juego:
`dado-tema.js` tal cual, un botón `.menu-dice#menuDice` en el
título, una región viva `#dadoLive`, las claves `dado.*` en
los idiomas y los estilos `.menu-dice` de `themes.css`.

## Publicación

El juego se publica con GitHub Pages desde la rama `main` de este repositorio: al subir cambios a `main`, la página se actualiza sola en unos minutos en https://korpos94-cloud.github.io/domino-basico/

Si se cambian archivos del juego, hay que subir el número de `src/js/version.js` para que los teléfonos cojan la versión nueva entera.

> Nota sobre los iconos: son SVG, porque la vía de subida a GitHub que se usa en este proyecto solo acepta texto y los PNG quedaban corruptos. Android y Chrome aceptan iconos SVG para instalar la app. Quedan pendientes dos cosas para cuando haya una vía de subida binaria: el icono de iPhone (`apple-touch-icon`, que debe ser PNG; mientras tanto Safari usa una captura de la página) y un PNG de 512×512, que Play Store exige para la ficha de la tienda si algún día se publica allí.

## Estructura del proyecto

```
domino-basico/
├── index.html              # Pantallas; el código vive en src/js/app.js y compañía
├── manifest.json           # Datos de la app instalable (PWA)
├── service-worker.js       # Caché para jugar sin conexión
├── icons/                  # Iconos de la app en SVG (192, 512 y maskable para Android)
├── src/
│   ├── css/
│   │   ├── themes.css      # Temas visuales (variables de color)
│   │   ├── partida.css     # Mesa, manos y controles (antes layout.css)
│   │   ├── menu.css        # Menú, Diseño y Próximamente
│   │   ├── ajustes.css     # Panel de Ajustes y controles bloqueados
│   │   ├── tiles.css       # Aspecto de las fichas
│   │   └── tiles-states.css# Estados de las fichas (jugable, seleccionada…)
│   ├── idiomas/            # Textos por idioma (los seis completos)
│   └── js/
│       ├── version.js      # Versión visible y de la caché (única fuente)
│       ├── app.js          # Arranque y conexión de piezas
│       ├── ajustes.js      # Ajustes guardados (única fuente, también sonido)
│       ├── menu.js         # Menú, Diseño, Ajustes en pantalla
│       ├── partida.js      # Turnos, máquina, robo, barajado, arrastre
│       ├── i18n.js         # Motor de idiomas
│       ├── reglas.js       # Reglas como configuración (ficha de cada variante)
│       ├── game.js         # Estado de la partida y flujo del juego
│       ├── save.js         # Guardar y continuar la partida
│       ├── board.js        # Mesa y extremos
│       ├── tiles.js        # Fichas
│       ├── ai.js           # Jugador máquina y niveles de dificultad
│       ├── ui.js           # Dibujo de la pantalla
│       ├── snake-layout.js # Disposición de la mesa en serpiente
│       ├── render.js       # Dibujo de fichas
│       ├── audio.js        # Efectos de sonido
│       └── confetti.js     # Confeti de celebración
├── deploy.sh               # Ayuda para publicar (sube la rama main)
├── INSTALACION_ANDROID.md  # Cómo instalarlo en Android
└── README.md               # Este archivo
```

## Versión visible y memoria sin conexión

En la esquina inferior derecha se ve en pequeño la versión
que se está jugando, también con lector de
pantalla («Versión» y su número). El número vive en un único sitio,
`src/js/version.js`: de ahí salen el indicador y el nombre de
la caché sin conexión. Para publicar cualquier arreglo
futuro basta subir ese número; no hay que tocar el indicador
ni la caché a mano.

## Cómo se numeran las versiones

Este juego usa el sistema de versiones de tres números, como los
programas serios. La versión se ve en pequeño en la esquina inferior
derecha de la pantalla y su única fuente es `src/js/version.js`.

- **0.x.y** — antes de la primera publicación pública: el juego se
  está preparando y probando.
- **1.0.0** — la primera publicación pública (en itch.io).
- **1.1.0** — funciones nuevas: sube el número del medio.
- **1.1.1** — correcciones de fallos: sube el último número.
- **2.0.0** — cambios grandes que rompen lo anterior: sube el
  primer número.

El historial de qué lleva cada versión está en
[CHANGELOG.md](CHANGELOG.md). Aparte va un contador interno e
invisible (`CACHE_BUILD` en `version.js`) que solo renueva la
memoria sin conexión en cada subida, para que el teléfono descargue
siempre el juego nuevo entero.

> **Cambio de numeración (29 de diciembre de 2026):** hasta ahora contábamos las subidas de prueba y este juego iba por la «v26» interna (que venía de la «v25» que probó Petru, con el ritmo de máquinas ya dentro, más el aviso «Tu turno»). Desde hoy se usa el sistema serio de tres números y esa misma versión se ve como **0.26.0**. Es solo un cambio de nombre de la versión: no cambia cómo se juega.
