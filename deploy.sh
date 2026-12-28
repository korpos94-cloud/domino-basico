#!/bin/bash
# Publicar el dominó en GitHub Pages.
#
# GitHub Pages ya está configurado para publicar desde la rama main,
# así que publicar es simplemente subir los cambios a main: la página
# se actualiza sola en unos minutos.
#
# Recuerda: si has cambiado archivos del juego, sube antes el número
# de versión de la caché en service-worker.js para que los teléfonos
# cojan la versión nueva entera.

set -e

rama_actual=$(git branch --show-current)
if [ "$rama_actual" != "main" ]; then
  echo "Estás en la rama '$rama_actual', no en 'main'."
  echo "GitHub Pages publica desde 'main', así que cambia a esa rama antes de publicar."
  exit 1
fi

echo "Subiendo la rama main a GitHub..."
git push origin main

echo ""
echo "✅ Cambios subidos."
echo "GitHub Pages reconstruirá la página en unos minutos."
echo "Tu juego estará en: https://korpos94-cloud.github.io/domino-basico/"
echo ""
echo "Si en el teléfono sigue viéndose la versión anterior, cierra la"
echo "app o la pestaña del todo y vuelve a abrirla: puede ser la caché."
