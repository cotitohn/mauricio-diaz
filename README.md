# Mauricio Diaz

Sitio personal de producción. Se publica en [https://cotitohn.github.io/mauricio-diaz/](https://cotitohn.github.io/mauricio-diaz/) con GitHub Pages (Source: GitHub Actions).

Astro estático. `site` es `https://cotitohn.github.io` y `base` es `/mauricio-diaz`. La raíz es la página x-default, con enlaces visibles a `/es/` y `/en/`. No hay redirección por idioma.

## Comandos

Requiere Node 22.23.4 o mayor.

```bash
npm ci
npm run build
npm run validate
```

`npm run build` lee en el build el id público de github.com/cotitohn (semilla del monograma) y los repos públicos `cotitohn/demos-locales` y `cotitohn/cotitohn.github.io` (bitácora). Si GitHub no responde, el monograma usa una semilla fija y la bitácora no aparece.

## Documentos

- `docs/diseno.md` — dirección de arte
- `docs/pendientes.md` — lo que falta validar o no se publica
- `docs/insumos.md` — cada afirmación y su respaldo
- `docs/perfiles.md` — textos para GitHub y LinkedIn
- `docs/robots-raiz.txt` — robots.txt que debe vivir en `https://cotitohn.github.io/robots.txt`

El despliegue a `main` está en `.github/workflows/deploy.yml`. El pull request solo construye y valida (`.github/workflows/ci.yml`).
