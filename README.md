# Monções Apple, prévia do site

Página estática servida pelo GitHub Pages. O código da cena 3D fica em `fonte/`.

Para remontar o `app.js`: copie os `.js` de `fonte/` para uma pasta `src/`, rode `npm i three lenis esbuild` e
`npx esbuild src/main.js --bundle --minify --format=esm --outfile=app.js`.
