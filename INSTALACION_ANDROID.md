# 📱 Instalar Dominó en Android

El juego ya está publicado en internet, así que no hay que desplegar nada para instalarlo:

**https://korpos94-cloud.github.io/domino-basico/**

## Instalarlo como app

1. En tu móvil Android, abre **Chrome**.
2. Entra en https://korpos94-cloud.github.io/domino-basico/
3. Toca el menú (⋮) y elige **«Instalar aplicación»** o **«Añadir a pantalla de inicio»**, según lo que ofrezca tu navegador.
4. El juego quedará en tu pantalla de inicio con su icono, como una app más.

Después de la primera visita también funciona sin conexión.

## Publicar cambios

GitHub Pages publica el juego desde la rama `main` de este repositorio. Para publicar cambios basta con subirlos a `main`; la página se actualiza sola en unos minutos. El script `deploy.sh` hace esa subida y avisa si no estás en la rama correcta.

Si cambias archivos del juego, sube antes el número de `src/js/version.js` (de ahí salen el indicador de la esquina y la caché), para que los teléfonos cojan la versión nueva entera y no mezclen archivos de dos versiones.

## Solución de problemas

**No veo la opción de instalar:**
- Usa Chrome y comprueba que la página carga con HTTPS (candado en la barra de direcciones).
- Recarga la página y vuelve a abrir el menú (⋮).

**Sigo viendo la versión anterior del juego:**
- Cierra la app o la pestaña del todo y vuelve a abrirla.
- Si aún así no se actualiza, espera unos minutos: GitHub Pages tarda un poco en reconstruir la página tras subir cambios.

**No funciona sin conexión:**
- Ábrelo una primera vez con conexión para que se guarde en el teléfono.
- Si sigue fallando, borra los datos del sitio en Chrome y vuelve a entrar con conexión.
