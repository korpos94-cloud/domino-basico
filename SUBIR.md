# Lista de comprobación antes de subir el dominó

Para cada tanda, en este orden. Nada se sube sin el
«adelante» expreso de Petru.

1. **Copia de retorno**: antes de tocar lo que ya funciona,
   guardar la copia buena de la versión anterior
   (`copia-trabajo-<versión>-buena`, hermana de
   `copia-trabajo/`). Conservar solo la última buena y la de
   la versión publicada; las demás ya están en GitHub (se
   borran solo cuando Petru lo diga).
2. **Pruebas en verde**: `node pruebas/todas.mjs` en el día
   a día y `node pruebas/todas.mjs --completo` antes de
   subir. Incluyen el reparto de la memoria sin conexión
   (núcleo precargado + temas e idiomas diferidos, sin que
   falte ni sobre ningún archivo), la paridad de los seis
   idiomas, el presupuesto de tamaño de la primera descarga
   y que versión, contador de caché e historial vayan juntos.
3. **Capturas**: menú y partida en vertical y en horizontal,
   revisadas a ojo (y los temas e idiomas que toque la
   tanda). Sin errores en la consola del navegador.
4. **Versión + caché + historial, juntos**: subir la versión
   visible y el `CACHE_BUILD` en `src/js/version.js` y
   añadir la entrada en `CHANGELOG.md`, todo en la misma
   tanda. Nunca reutilizar un `CACHE_BUILD` con archivos
   distintos: el teléfono mezclaría versiones.
5. **Prueba en el móvil de Petru**: la candidata en local o
   en el borrador, jugada en su teléfono, antes de publicar.
   Lo que él no pueda reproducir en su móvil no se da por
   bueno.
6. **Subida agrupada y solo con su «adelante»**: todo lo de
   la tanda en una sola operación, para pedir el mínimo de
   permisos. Solo archivos de texto (nada binario hasta que
   haya una vía de subida que no los corrompa).
7. **ZIP de itch.io**: armarlo desde la misma copia que se
   sube, con la versión en el nombre
   (`domino-<versión>-itch.zip`), `index.html` en la raíz
   del ZIP y sin pruebas, carpeta `trabajo/` ni
   documentación interna (README, CHANGELOG, este archivo).
   Armarlo no es publicarlo: publicar también necesita su
   «adelante».

## Preparada: 0.43.0 (31 de diciembre de 2026)

- Versión visible **0.43.0**, `CACHE_BUILD` **77**, entrada
  0.43.0 en `CHANGELOG.md`. GitHub servía 0.42.0.
- Integrado: tema «Coches clásicos» (tapete, reversos,
  volante avatar, dado con dos caballos y bocina, mecánico,
  intermitente/freno/barajado y dos músicas CC0 alternando
  por sesión), sobre Zoo y Navidad de la 0.42.0. Carga
  diferida por tema; tapete horizontal pendiente.
- Pruebas: `node pruebas/todas.mjs --completo` **13/13 en
  verde** (terreno 19.343, dificultad 118.478, paridad
  427 claves × 6 idiomas, núcleo 808.486 B).
- Capturas Chromium vertical/horizontal coches en
  `trabajo/coches-clasicos/capturas/` (01–06).
- ZIP itch.io armado, no publicado:
  `../04-paquetes-futuros/domino/domino-0.43.0-itch.zip`,
  61 archivos, `index.html` en la raíz, hash verificado.
- **Subida GitHub con el «adelante» de Petru** (31-12-2026
  23:48): una operación agrupada con los **76 archivos de
  texto** de la copia (sin `trabajo/`), sin borrados.
  Esperar a Pages y comprobar esquina **v0.43.0**.
- **Prueba en el móvil**: esquina v0.43.0; Coches: avatar
  volante, dado (dos caballos + bocina) y segundo toque
  (mecánico), música alternando, barajado; Zoo y Navidad
  dados; volúmenes; toque/arrastre; vertical/horizontal;
  una partida contra la máquina.
- Biblioteca: catálogo agrupado a
  `biblioteca-recursos-juegos` (privado) en la misma tanda.
