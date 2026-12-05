# Dysney Retro Fans

## Publicar gratis en GitHub Pages
1. Creá una cuenta en github.com y un repositorio público nuevo (ej. `dysney-retro-fans`).
2. "Add file > Upload files": arrastrá TODO el contenido de esta carpeta (respetando las subcarpetas) y hacé commit.
3. Settings > Pages > Source: "Deploy from a branch", rama `main`, carpeta `/ (root)` > Save.
4. En 1-2 minutos queda en `https://TUUSUARIO.github.io/dysney-retro-fans/`.

## Editar contenido
- Textos de la interfaz: `data/i18n.json`. Tarjetas, curiosidades y galería: `data/content.json`.
- Datos personales (contraseña, correo, redes, formulario): `js/config.js`.
- Fotos de la galería: subilas a `images/gallery/` con los nombres de `content.json`.
- Modo Admin: botón "Admin", agregá/editá/borrá/movés tarjetas. Los cambios quedan SOLO en tu navegador; para publicarlos: "Exportar JSON", y reemplazá `data/content.json` en GitHub con ese archivo.
- Videos: pegá la URL de YouTube en el campo "Video URL".
- Nuevo estilo por sección: copiá `css/cortos.css`, cambiá el nombre y el selector `[data-cat="..."]`, y agregá el `<link>` en `index.html`.
- Probar en tu PC: usá un servidor local (ej. extensión Live Server de VS Code); abrir `index.html` con doble clic no carga los JSON.

## Límites
- La contraseña de admin es visible en el código: no es seguridad real. Lo que protege tu sitio es que solo vos podés subir archivos al repositorio.
- Los "me gusta" se guardan por navegador (no hay contador global).
- El contenido de ejemplo es de muestra: reemplazalo por tus textos e imágenes propias.
