# Diseño: plano vivo de Mauricio Diaz

## a) Cliente, rubro, lugar, público y objetivo

- Cliente: Mauricio Diaz.
- Rubro: ingeniería de producto. Software a medida, consultoría y agentes de IA, como fundador de CotitoHN Autonomous Digital Studio.
- Lugar: Honduras. No hay ciudad confirmada, así que la página no nombra ninguna.
- Público: quien busca un proyecto o una consultoría, en cualquier país, incluidos los de habla inglesa y Europa.
- Objetivo: que escriba por WhatsApp al +504 3395-7261.

## b) Adjetivos

Trazado, sobrio, directo.

## c) Referencias y anti-referencias

1. [Pentagram](https://www.pentagram.com/): el nombre ocupa el lugar de la foto. Se toma la escala del titular y el papel casi vacío. No se toma el archivo de proyectos de un estudio de diseño.
2. [It's Nice That](https://www.itsnicethat.com/): lectura larga, serif de texto, ritmo editorial. Se toma la medida del párrafo. No se toma el muro de noticias.
3. [Klim Type Foundry](https://klim.co.nz/): la letra se mide como un objeto. Se toman las cotas en mono. No se toma el catálogo de fuentes.

Anti-referencias:

1. [Linear](https://linear.app/): hero de producto, índigo, filas de funciones iguales.
2. [shadcn/ui](https://ui.shadcn.com/): radio de kit, gris y componentes genéricos. También queda fuera el azul cian de plano de arquitecto: la retícula de esta web es tinta sobre papel.

## d) Tipografía

- Display: Bricolage Grotesque, peso 700, OFL (The Bricolage Grotesque Project Authors). Grotesca con carácter para el nombre y los nodos. No es Inter, Roboto, Arial ni una grotesca neutra de plantilla.
- Texto: Newsreader, peso 400, OFL (The Newsreader Project Authors, Production Type). Serif de lectura, para que el plano no parezca un diagrama de SaaS.
- Cotas: IBM Plex Mono, peso 400, OFL (IBM). Números de build, semilla, teléfono y nodos.

Los tres archivos están en `src/fonts/` en woff2, subconjunto latin de Fontsource (incluye ñ, tildes, ¿ y ¡). `font-display: swap`. Solo se precarga Bricolage Grotesque, la del hero. Las licencias viajan en `public/fonts/`.

## e) Paleta

No hay logo ni foto de los que sacar color. La paleta sale del concepto de plano: papel cálido, tinta y el lápiz rojo de una revisión. Falta el visto bueno de Mau (ver `docs/pendientes.md`).

| Token | OKLCH | Hex de respaldo en SVG |
| --- | --- | --- |
| `--paper` | `oklch(0.955 0.014 95)` | `#f3f0e6` |
| `--ink` | `oklch(0.24 0.02 50)` | `#271d17` |
| `--muted` | `oklch(0.4 0.025 60)` | `#52453a` |
| `--accent` | `oklch(0.46 0.145 28)` | `#992c25` |
| `--rule` | `oklch(0.78 0.02 90)` | |
| `--grid` | `oklch(0.9 0.012 95)` | |
| `--stamp` | `oklch(0.93 0.02 90)` | |

Contraste medido en `scripts/validate.mjs`: tinta, cota y acento sobre papel superan 4.5:1. El acento sobre papel da unos 6.7:1, así que sirve para texto y para el sello de WhatsApp.

Radio: 0. Esquinas de lámina, no el radio de 0.5rem de un kit. Espaciado propio (`--gutter`, márgenes de lámina). Un solo acento.

## f) Interacción firma

El pulso. Una línea de tinta baja por la izquierda (en móvil es la troncal; en escritorio sigue en el margen de la lámina). Un punto del color de acento va pegado al scroll con `position: sticky` dentro de esa línea: es el pedido del visitante recorriendo Cliente, Producto, App móvil, Web, Datos, Infraestructura, Agentes de IA y Entrega.

Al entrar una caja al viewport, su trazo de acento se dibuja con `stroke-dashoffset` y `animation-timeline: view()`, solo dentro de `@supports (animation-timeline: view())`. El borde de tinta ya está: el contenido no espera a la animación.

Con `prefers-reduced-motion: reduce` el punto no se muestra, el trazo queda completo y quieto, y no hay transición de página. Sin JavaScript se ve el mismo HTML: la animación es CSS.

El monograma MD se dibuja en cada build. La regla es fija (las letras, el marco y las marcas de corte). La semilla es el `id` público de github.com/cotitohn. Mueve la cantidad de marcas rojas, la muesca derecha y la esquina del cuadrado de registro. Si GitHub no responde, la semilla fija es `20161201` y la bitácora no se inventa. Nunca se calcula en el cliente.

## g) Nivel y movimiento

Nivel A. El brief pide nivel B y GSAP solo si CSS no alcanza. El pulso, el trazo y las transiciones entre páginas salen con CSS (`animation-timeline`, `position: sticky` y `@view-transition`). GSAP añadiría JavaScript y esta página publica 0 KB de JS.

Curvas: `linear` para el trazo atado al scroll, y `cubic-bezier(0.16, 0.84, 0.32, 1)` para el cambio de página. Duraciones: 480 ms en escritorio y 280 ms en móvil, solo opacidad. Excepción documentada: el trazo anima `stroke-dashoffset` porque la firma es una línea que se dibuja, y no mueve layout.

## Prueba de intercambio

Quitar el nombre deja el teléfono de Honduras, CotitoHN Autonomous Digital Studio, el recorrido Flutter, React/TypeScript, PostgreSQL, Docker y agentes de IA, y el texto de confidencialidad. No describe a un diseñador ni a un front genérico.

## Checklist anti-slop

1. Sin degradado índigo, sin glow, sin orbes.
2. La tipografía principal no es Inter, Roboto, Arial ni una pila del sistema.
3. El hero no es un bloque centrado con píldora, subtítulo gris y dos botones. Hay un nombre enorme, un cajetín de lámina y un solo sello de WhatsApp.
4. No hay tres tarjetas iguales con ícono. Los problemas tienen medidas distintas y las capas cambian de escala.
5. Sin glass, sin sombra de color, sin modo oscuro.
6. Sin emojis ni íconos de librería. El nodo es un cuadrado de la lámina.
7. Tokens propios. Radio 0. Sin anillo azul.
8. Sin etiquetas en mayúsculas sobre cada título y sin 01/02/03 decorativos. Los nodos nombran el recorrido real.
9. El texto nombra a Mauricio Diaz, las herramientas y el teléfono. No hay cifras ni clientes.
10. La prueba de intercambio está arriba.

## Móvil

Columna única, troncal a la izquierda, nombre con `clamp`, cajetín debajo del nombre, sello a ancho de contenido. Escritorio: el nombre y el cajetín comparten la cabecera; la lámina mide como máximo 74rem.

## Medición de esta entrega

Hecha el 2026-12-01 sobre el HTML construido, servido en `http://127.0.0.1:4173/mauricio-diaz/` para que el `base` sea el de GitHub Pages. Lighthouse 13.6.0, móvil, categorías performance, accessibility, best-practices y seo.

| Página | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/es/` | 100 | 100 | 100 | 100 | 0,9 s | 0 | 0 ms |
| `/en/` | 100 | 100 | 100 | 100 | 0,9 s | 0 | 0 ms |

El primer load de `/es/` pesa 73 KB gzip (99 327 bytes sin comprimir). El JavaScript de la página pesa 0 KB. Lighthouse midió 98 KiB de transferencia en esa misma URL. No hay auditoría de INP de campo: con 0 KB de JS, el TBT de laboratorio es 0 ms.

`validator.schema.org` sobre el HTML de `/es/` devolvió 0 errores y 0 avisos. El Rich Results Test de Google no se corrió: pide una URL pública y esta entrega no se fusiona.
