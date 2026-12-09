# DESIGN.md: FlowSync, «La línea»

Contrato de diseño de la landing de FlowSync. Quien implemente o verifique una pantalla lee este archivo y no otro sobre el diseño. El texto de interfaz sigue en inglés; este documento está en español.

## 1. Tesis

La página es el plano de una línea de metro. Un solo encargo, dibujado como una ficha, sale de la «o» de FlowSync en la portada, baja por una línea de 12 px que recorre la página entera, pasa por seis estaciones y cambia de color cuando el trabajo pasa a otras manos. Está pensada para el responsable de equipo de una pyme que compara dos o tres herramientas en un portátil: entiende qué hace el producto con solo mover la rueda, antes de leer. Renuncia a enseñar gente real y una captura del producto, a la densidad (es la pestaña con menos palabras) y a la cabecera horizontal de siempre.

## 2. Principios

1. **Una línea compone la página.** Todo el contenido cuelga a la derecha de una línea vertical de 12 px situada a 33,333vw del borde izquierdo (28 px por debajo de 861 px), con 56 px de separación (32 px en móvil). No hay tarjetas, fondos de sección ni filetes: las secciones se separan con espacio y con la propia línea.
2. **Los colores son líneas, nunca texto.** Azul, verde, amarillo y magenta solo dibujan líneas, estaciones, la ficha y el tono de las fotografías. El texto y la acción principal van en tinta (#10141c). Nada se dice solo con color: un estado lleva siempre forma o palabra.
3. **Una estación, una idea.** Cada función es una estación con un nombre en tamaño display y una frase; ocupa como mínimo 92svh (66svh en móvil).
4. **Una sola acción principal, con una sola etiqueta: «Start free».** Está en el riel (o en la barra superior en móvil), en la primera estación, en el plan Starter y en la terminal, que es donde acaba la línea.
5. **Si el scroll para, todo para.** La pieza depende solo de la posición de scroll; nada se mueve solo. Con movimiento reducido o sin JavaScript la página es un documento normal con la línea dibujada entera.

## 3. Color

Solo tema claro. Valores en `tokens.css`.

| Token | Valor | Uso |
|---|---|---|
| `--paper` | #f6f8fb | Fondo de toda la página (blanco frío). |
| `--paper-raised` | #ffffff | Campos de texto, plano abierto en popover, marcas blancas de la ficha (`--ficha-mark`). |
| `--paper-sunk` | #e8ecf2 | Hover de controles discretos, relleno de deshabilitado, hueco de fotografía. |
| `--ink` | #10141c | Texto, anillos de estación, botón principal. 17:1 sobre `--paper`. |
| `--ink-2` | #444c5b | Texto secundario, frases de estación, enlaces del riel. 8,3:1. |
| `--ink-3` | #626b7d | Ayuda, placeholder, texto deshabilitado. 5,2:1. |
| `--rule` | #cdd3dd | Solo bordes de botón deshabilitado. |
| `--field-border` | #6f7889 | Borde de campo, anillo discontinuo del hueco. 4,4:1 sobre papel, 4,6:1 sobre blanco. |
| `--line-blue` | #1e5bdb | Línea de la ruta hasta el transbordo, ficha antes del transbordo, plan Pro, foco. |
| `--line-green` | #00a35c | Línea de la ruta desde el transbordo hasta la terminal, ficha después del transbordo. |
| `--line-yellow` | #f5b300 | Línea del plan Starter. Fondo de `::selection`. |
| `--line-magenta` | #d0157f | Línea del plan Enterprise. |
| `--action` | = `--ink` | Fondo del botón principal. |
| `--action-hover` | #2a3140 | Hover del botón principal. |
| `--action-active` | #05070a | Pulsado del botón principal. |
| `--action-text` | = `--paper` | Texto del botón principal. |
| `--quiet-hover` | = `--paper-sunk` | Hover del botón secundario. |
| `--quiet-active` | #d6dce6 | Pulsado del botón secundario. |
| `--danger` | #b42318 | Borde y mensaje de error. 5,9:1. |
| `--danger-wash` | #fdecea | Reservado; hoy no se usa. |
| `--success` | #00703f | Mensaje de confirmación. 6,0:1. |
| `--success-wash` | #e3f5ec | Reservado; hoy no se usa. |
| `--focus` | = `--line-blue` | Anillo de foco: 3 px sólido, 3 px de separación (2 px en campos). 5,5:1 sobre papel. |
| `--veil` | rgb(246 248 251 / 0.45) | Velo sobre la lámina de la portada, detrás del nombre. |
| `--veil-rail` | rgb(246 248 251 / 0.8) | Velo sobre la lámina detrás del riel; degradado de 96 px hasta `--veil`. |

No hay color de acento aparte de las líneas: el acento de la acción es la tinta. El azul es el único color de la primera vista (la lámina va en gris). Neutros teñidos hacia el azul de la línea.

## 4. Tipografía

- **Familia única: Jost**, variable, pesos 400 a 800. Fuente: Google Fonts, subconjunto latino en `public/fonts/jost-latin-var.woff2` (26,6 KB). Licencia SIL Open Font License 1.1. Se precarga (`<link rel="preload" as="font" type="font/woff2" crossorigin>`), `font-display: swap`, y `font-size-adjust: from-font` en `body`. Pila de respaldo: `'Futura', 'Century Gothic', 'Avenir Next', 'Segoe UI', system-ui, sans-serif`. Por qué Jost: geométrica de señalética, monolineal; a 95 px y peso 700 su trazo tiene casi el grosor de la línea, y su «o» es el círculo de las estaciones.
- **Escala** (no modular; dos tamaños fluidos):
  - Nombre de portada: `min(15vw, …)` = 216 px a 1440, peso 800, interlineado 1, tracking −0,03 em. Solo una vez, en la portada.
  - `--size-display`: `clamp(2.75rem, 1.2rem + 5.6vw, 7.5rem)` = 44 px a 390, 95 px a 1440, 120 px máximo. Peso 700, interlineado 1,02, tracking −0,025 em. h1, nombres de estación, titular de precios y de cierre. `text-wrap: balance`.
  - `--size-lead`: `clamp(1.25rem, 1rem + 0.6vw, 1.5rem)` = 20 a 24 px, peso 400, interlineado 1,3. La frase de cada estación, el rótulo de la línea, la marca, el precio de cada plan (peso 800, tracking −0,01 em).
  - `--size-body`: 18 px, interlineado 1,5. Cuerpo, botones (peso 700, interlineado 1), campos, nombre del plan (peso 600).
  - `--size-small`: 14 px. Enlaces del riel, nota de precios, nombres de las seis paradas sobre los planes (a −45°), leyenda, ayuda y errores, pie.
- **Pesos:** 400 texto, 600 énfasis y etiquetas, 700 display y botones, 800 nombre de portada, marca y precios.
- **Cifras:** `font-variant-numeric: tabular-nums` en los precios.
- **Frase normal** en todo: nunca mayúsculas sostenidas. Medida máxima: 14ch el h1, 12ch los nombres de estación (11ch en precios), 34ch la frase de cabecera, 30ch la frase de estación.

## 5. Espacio y composición

- **Escala de espacio:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160 px (`--space-1` a `--space-11`).
- **Geometría del plano** (escritorio / ≤860 px):
  - `--line-x` 33,333vw / 28 px; `--hang` 56 / 32 px; `--rail-width` 208 / 0 px; `--topbar-h` 60 px.
  - Relleno de cada bloque colgado: izquierda `calc(--line-x + --hang)`, derecha 64 px (24 px en móvil).
  - Estación vertical: `--pad-top` 48 px (32 px en móvil); el centro de la estación queda a la altura de la mitad de la primera línea del nombre: `--dot-y: calc(--pad-top + --size-display * 1.02 / 2)`.
  - Alto mínimo: portada 100svh; primera estación 92svh (sin mínimo en móvil); estación 92svh / 66svh.
- **Puntos de corte:**
  - **≥1280 px:** las fotografías cuelgan a la izquierda de la línea, a 48 px, centradas en su estación.
  - **<1280 px:** las fotografías bajan bajo el texto de su estación, 32 px por debajo.
  - **≥1200 × 820 px y sin movimiento reducido:** el panel de precios queda fijo 450 px de scroll (`--stop-hold`).
  - **<1200 px:** el nombre de portada va a la derecha de la línea (`min(18vw, (100vw − line-x − hang − 24px) / 4.3)`), con su «o» a la altura de la estación de cabecera; cada plan se apila (línea, nombre y precio, frase, acción).
  - **≤860 px:** el riel pasa a barra superior de 60 px + `env(safe-area-inset-top)`; el plano abre en popover; tokens de geometría móviles (estación 30 px, anillo 6 px, transbordo 46 px, cruce 18 px, ramal 20 px); el formulario permite que el botón baje de línea.
- **Anchos:** planes hasta 860 px (`--plans-max`), columnas del plan `minmax(0,1fr) 10rem 12rem`; formulario 34rem; lámina de portada nunca más ancha de 1920 px.
- **`scroll-padding-top`:** 24 px; en móvil 60 px + 8 px + área segura.

**Composición por plantilla de ruta.** El inventario tiene una sola plantilla:

- **home (`/`):** la navegación es un riel fijo en el borde izquierdo (barra superior en móvil). Abre una portada a toda la altura con el nombre FlowSync, la ficha en su «o» y la lámina de Ogilby detrás; a un paso de scroll, la primera estación lleva el h1, la frase de qué es y para quién, «Start free» y la nota de precios. Las seis funciones son seis estaciones de la línea, en este orden: Your tools, Safe by default, Fast anywhere, Handover (transbordo azul → verde), AI suggestions, Analytics. Los planes son tres ramales que salen de la línea con las mismas seis paradas. El cierre termina la línea en «Start free». El boletín y el pie quedan después del final de la línea. Se retiran los logos, las cifras, los testimonios, la frase de urgencia y el bloque «Built for the way you work».
- **Página de créditos (`/credits.html`, nueva):** columna de 44rem centrada, padding 96 px arriba, enlace «Back to FlowSync», h1 en display, y por imagen un artículo con la miniatura circular de 160 px y una lista de autor, licencia, fuente y cambios a 14 px. Sin línea ni riel. Copia la de `.overhaul/directions/c/credits.html`. Vite tiene que conocerla: `build.rollupOptions.input` con `index.html` y `credits.html`.
- **No hay más rutas:** Vite sirve `index.html` para cualquier ruta; no hay página 404 propia.

Anclas: se mantienen `#features`, `#pricing` y `#cta` (la sección de cierre). Se añaden `#top` (portada), `#overview` (primera estación), `#updates` (boletín) y `#main`. Desaparecen `#metrics` y `#testimonials` con sus secciones.

## 6. Forma

| Elemento | Medida |
|---|---|
| Líneas (ruta, planes, cruce, ramales) | 12 px, extremos redondeados (`--radius-round`); quiebros a 45°. |
| Estación | círculo de 36 px con anillo de 7 px en `--ink`, relleno `--paper` (30/6 px en móvil). |
| Transbordo | cápsula de 76 × 36 px (46 px de ancho en móvil). |
| Terminal (ruta y planes) | círculo de 44 px, anillo de 8 px. |
| Parada de plan | círculo de 24 px, anillo discontinuo de 3 px mientras no se confirme qué incluye; confirmada, anillo continuo de 6 px. |
| Ficha | 52 × 34 px, radio 8 px; dos marcas de 26 y 16 × 4 px, radio 2 px. |
| Ficha del riel | 20 × 14 px, radio 4 px. Estaciones del riel 14 px con anillo de 3 px; línea del riel de 4 px. |
| Botones y campos | rectángulo, radio 6 px (`--radius-control`), 48 px de alto (44 px en la barra móvil). |
| Plano abierto (popover) | radio 12 px (`--radius-menu`). |
| Fotografías y hueco | círculo de 160 px. |

Regla de anidado: nada se anida dentro de un contenedor con radio salvo el plano en popover, cuyos enlaces no tienen fondo propio. Lo redondo es del plano (líneas, estaciones, fotografías); lo rectangular de 6 px es de lo que se pulsa o se escribe.

## 7. Elevación

Una sola elevación: `--shadow-menu: 0 12px 32px rgb(16 20 28 / 0.16), 0 2px 6px rgb(16 20 28 / 0.08)`, solo en el plano abierto en popover (≤860 px). La ficha lleva un anillo de 4 px en `--paper` (`box-shadow: 0 0 0 4px var(--paper)`) para separarse de la línea, y la del riel uno de 3 px; no es sombra. La barra superior móvil no lleva sombra ni borde. Capas (`z-index`): línea 1, estación 2, portada 3, ficha 5, riel 20, menú y enlace de salto 30.

## 8. Movimiento

Modelo de la página: **escena ligada al scroll**, ligera y rápida. Scroll nativo; no hay entradas por sección.

| Token | Valor | Uso |
|---|---|---|
| `--dur-draw` / `--ease-draw` | 600 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)` | La línea de la portada se dibuja al cargar (`clip-path: inset(0 0 100% 0)` → 0). |
| `--dur-land` / `--ease-land` | 240 ms, `cubic-bezier(0.3, 0.7, 0.3, 1)`, retraso 80 ms | La ficha se posa en la «o»: opacidad 0 → 1 y `translate` −16 px → 0. |
| `--follow` | 80 ms | Constante de tiempo con la que la ficha sigue al scroll: `y += (objetivo − y) · (1 − e^(−dt/80))`. |
| `--dur-transfer` | 160 ms | La ficha (y la del riel) cambia de azul a verde en el transbordo. |
| `--dur-ui-exit` | 120 ms | Hover: entra en 0 ms y sale en 120 ms (la salida es la entrada más 120 ms; la entrada es instantánea). |
| pulsado | 80 ms | Botones: `scale(0.98)` al pulsar. |

- La primera vista se asienta en 600 ms. El titular, el riel y la acción no esperan a nada.
- Solo se animan `transform`, `opacity`, `clip-path` en la carga y `background-color`.
- **Nunca se anima:** abrir y cerrar el plano en popover, el foco, los mensajes de validación, el envío del formulario, escribir, el salto a un ancla pedido desde el teclado (el `scroll-behavior: smooth` solo existe con `prefers-reduced-motion: no-preference`).
- **Movimiento reducido** (`prefers-reduced-motion: reduce`): no se añade la clase `scene` a `<html>`. La línea está entera, nada se dibuja, nada queda fijo, la ficha queda en la «o» de la portada, el scroll es instantáneo. El riel sigue marcando la estación actual (`aria-current` y ficha pequeña, sin transición de posición). Si la preferencia cambia con la página abierta, se reinicia a ese estado.
- **Sin JavaScript:** igual que con movimiento reducido.

## 9. Componentes

El CSS de `screen.html` y `system.html` es la especificación exacta; aquí van las decisiones en números. Correspondencia con el inventario: nav → riel y barra superior; hero → portada y estación de cabecera; feature card → estación y transbordo; pricing card → plano de precios; newsletter form → formulario de boletín; footer → pie; logo row, metric y testimonial card → retirados (inventados según F-023 y F-017).

### Botón
- Alto mínimo 48 px (44 px en la barra móvil), padding horizontal 24 px (16 px en la barra), borde 2 px, radio 6 px, Jost 700 18 px, interlineado 1, sin salto de línea.
- **Primario** («Start free»): fondo `--ink`, texto `--paper`. Hover `--action-hover`; pulsado `--action-active` y `scale(0.98)`.
- **Secundario** («Start Pro trial», «Contact sales», «Subscribe», «Stations»): fondo transparente, borde y texto `--ink`. Hover `--paper-sunk`; pulsado `#d6dce6` y `scale(0.98)`.
- **Foco:** anillo 3 px `--focus`, separación 3 px. **Deshabilitado:** fondo `--paper-sunk`, texto `--ink-3`, borde `--rule`, cursor `not-allowed`, sin escala.
- Hover solo con `(hover: hover) and (pointer: fine)`.
- **Terminal** (`.button--end`): el primario del cierre lleva a su izquierda un tramo verde de 12 px de alto y `--hang − 2px` de largo que lo une con la terminal.

### Enlace de texto
- «Book a demo»: alto mínimo 44 px, peso 600, subrayado de 2 px a 4 px del texto. Hover: el subrayado toma `--line-blue`. Foco: anillo general.
- Enlaces del pie y de créditos: mismo subrayado, hover igual.

### Enlace de salto
- «Skip to content» → `#main`. Fuera de la pantalla (`translateY(-200%)`) hasta tener foco; entonces fijo a 16 px de arriba y de la izquierda, fondo `--ink`, texto `--paper`, padding 12 × 16 px, radio 6 px, capa 30.

### Marca
- «FlowSync» en texto, Jost 800 a `--size-lead`, tracking −0,02 em, sin subrayado, padding vertical 8 px. Enlaza a `#top`.

### Riel (navegación, ≥861 px)
- `<header>` fijo a la izquierda, 208 px de ancho, alto completo, columna con 48 px entre bloques, padding 32 / 24 / 32 / 32 px. Sin fondo propio: sobre la portada lo lleva el velo `--veil-rail`.
- Contenido: marca; `<nav aria-label="Sections">` con el plano; «Start free» al pie (`margin-top: auto`).
- **Plano en miniatura:** lista ordenada de cuatro enlaces, Overview (`#overview`), Features (`#features`), Pricing (`#pricing`), Start (`#cta`). Filas de 44 px con 4 px entre ellas; estación de 14 px con anillo de 3 px; texto 14 px `--ink-2`. Línea de 4 px detrás, azul hasta el 58 % y verde después.
- **Estados del enlace:** actual (`aria-current="location"`): texto `--ink` subrayado 2 px; hover: texto `--ink`, subrayado `--ink-3`; foco: anillo general.
- **Ficha del riel:** 20 × 14 px, azul o verde como la grande, se desplaza `--at × 48 px` según la posición del visitante entre estaciones.

### Barra superior y plano en popover (≤860 px)
- Barra fija arriba: 60 px + área segura, fondo `--paper`, sin sombra, padding 0 16 px, gap 12 px. Marca a la izquierda; «Stations» (secundario) y «Start free» (primario), ambos de 44 px, centrados en vertical. «Start free» nunca entra en el menú.
- «Stations» abre el mismo `<div id="map" popover="auto">` con `popovertarget`. Popover fijo a 68 px + área segura del borde superior y 12 px del derecho, ancho `min(84vw, 18rem)`, padding 16 × 24 px, fondo `--paper-raised`, radio 12 px, `--shadow-menu`. Enlaces a 18 px. Se cierra con Esc, clic fuera o al pulsar un enlace. Sin animación.
- En ≥861 px el mismo elemento popover se muestra en línea (`display: block; position: static`), sin estilo de menú.

### Portada (`#top`)
- Bloque de 100svh. Tres planos, de atrás adelante: la lámina de Ogilby a sangre bajo su velo; el nombre FlowSync (texto, `<p>`, peso 800, 216 px a 1440); la línea azul, la estación de cabecera y la ficha por delante del nombre.
- Estación de cabecera al 40 % del alto de ventana (`--dot-y: 40svh`); la línea empieza ahí, con extremo redondeado arriba, y sale por el borde inferior.
- Desde 1200 px el centro de la «o» cae en la línea: `left: calc(line-x − 1.091em)`, `top: calc(dot-y − 0.615em)`, con `--name: min(15vw, (line-x − rail-width − 24px) / 1.091)`. Por debajo de 1200 px, ver §5.
- Velo: `--veil-rail` hasta 208 px y degradado de 96 px hasta `--veil`; en móvil, `--veil` en toda la portada. `object-position` 50 % 30 % (22 % 50 % en móvil).

### Estación de cabecera (primera estación, `#overview`)
- h1 «Pass work from hand to hand and see where it is.» a display, 14ch. Frase a lead, 34ch, `--ink-2`, con la primera oración en `--ink` 600. 32 px por debajo, «Start free» y la nota «Starter is $0. Pro is $29.» a 14 px `--ink-2`, gap 12 × 24 px.
- Padding superior 64 px (48 px en móvil), inferior 96 px. Fotografía de la carta a la izquierda de la línea, centrada en la estación (≥1280 px).

### Rótulo de línea
- h2 «Six stops between your hands and your team's» a lead, peso 700, precedido de una pastilla de dos tramos de 24 × 12 px (azul y verde) con 4 px entre ellos. Padding 48 px arriba, 32 abajo.

### Estación (función)
- `<li>` de una `<ol>`. h3 a display, 12ch; frase a lead, 30ch, `--ink-2`, 24 px por debajo. Alto mínimo 92svh (66svh), padding 48 / 64 / 96 px (32 px arriba en móvil). Estación de 36 px centrada a la altura de la primera línea del nombre.
- Textos actuales, sin afirmaciones que la página no sostenga: Your tools, Safe by default, Fast anywhere, Handover, AI suggestions, Analytics, con las frases de `screen.html`.

### Transbordo (estación Handover)
- La línea es azul hasta el centro de la estación y verde desde ahí. Cápsula de 76 px. Un tramo de 12 px a −45° cruza la cápsula: azul en su mitad inferior izquierda (la línea azul se va), verde en la superior derecha (llega la verde); cada brazo recorre 80 px en cada eje (18 px en móvil). Fotografía del testigo encima, a 24 px por arriba del centro.

### Plano de precios (`#pricing`)
- h2 «Starter is free. Pro is $29.» a display, 11ch, con su estación en la línea verde.
- Encima de los planes, los nombres de las seis paradas una sola vez, a 14 px y −45°, en una banda de 84 px; a su derecha la leyenda «Which of the six stops each plan includes is not confirmed yet.» con una parada discontinua de muestra.
- Tres filas, 16 px entre ellas (48 px apiladas): Starter (amarillo, $0, «For one person getting started.», primario «Start free»), Pro (azul, $29, «For a team that passes work between several people.», secundario «Start Pro trial»), Enterprise (magenta, «Custom», «For an organization that needs its own terms.», secundario «Contact sales»).
- Cada línea sale de la ruta 36 px por encima de su fila a 45° (20 px en móvil), corre en horizontal de 12 px, pasa por seis paradas de 24 px repartidas a `(i − 0,5) / 6` del tramo y acaba en una terminal de 44 px. Pista de 44 px de alto.
- Nombre del plan 18 px peso 600; precio a lead, peso 800, cifras tabulares; frase a 14 px `--ink-2`; botón ocupa su columna de 12rem.
- **Estado «por confirmar»** (el actual): las seis paradas huecas con anillo discontinuo de 3 px y la leyenda visible. **Estado confirmado** (cuando el propietario diga qué incluye cada plan): parada incluida con anillo continuo de 6 px; la que no se incluye se quita de su línea; la leyenda se retira y el contenido incluido se escribe también en texto para lectores de pantalla (la pista es `aria-hidden`).
- Sin plan «recomendado» ni urgencia.

### Fotografía y hueco
- Círculo de 160 px, `overflow: hidden`, fondo del color de su línea, imagen en `grayscale(1) contrast(1.25) brightness(1.06)` con `mix-blend-mode: screen`. Como mucho una por estación. Posición en §5.
- **Hueco:** el mismo círculo en `--paper-sunk` con anillo discontinuo de 2 px `--field-border` y su encargo a 14 px `--ink-2`, centrado; `role="img"` con `aria-label`.

### Terminal (cierre, `#cta`)
- h2 «Start your first task for $0.» a display; frase «Starter is the free plan. Move to Pro when the team grows.» a lead. 48 px por debajo, «Start free» (`.button--end`) y el enlace «Book a demo», gap 12 × 32 px.
- La línea verde acaba con extremo redondeado en una terminal de 44 px con anillo de 8 px, centrada 24 px por encima del borde inferior de la sección, a la altura del centro del botón. Padding inferior 0. El hueco de la tercera fotografía a la izquierda de la línea, centrado en la terminal.

### Formulario de boletín (`#updates`)
- Después del final de la línea: padding 128 px arriba (96 px en móvil). h2 «Product updates by email» a lead, peso 700. Formulario de 34rem, 16 px por debajo.
- Campo: etiqueta «Email» peso 600, 8 px encima; input 48 px, padding 0 16 px, 18 px, fondo `--paper-raised`, borde 2 px `--field-border`, radio 6 px; placeholder «ana@company.com» en `--ink-3`; `type="email" autocomplete="email" required`. «Subscribe» (secundario) a 12 px a su derecha. Mensaje debajo, a 8 px, alto mínimo 1,5 líneas, 14 px.
- **Estados:** vacío (sin mensaje); foco (anillo 3 px, separación 2 px); error al salir de un campo con texto o al enviar: borde `--danger`, `aria-invalid="true"`, mensaje en `--danger` peso 600 precedido de «Error: », foco devuelto al campo y anunciado en una región `aria-live="polite"`; enviando: botón deshabilitado con «Subscribing», el campo sigue editable; enviado: mensaje en `--success` peso 600 «Subscribed. Product updates will go to {email}.»; deshabilitado: fondo `--paper-sunk`, borde discontinuo, texto `--ink-3`.
- El estado «enviado» solo se muestra tras una respuesta correcta del servicio de suscripción (dato del propietario, §10). La muestra lo simula; la implementación no.

### Pie
- `<footer>` con padding 32 / 64 / 48 px y la misma sangría izquierda que el contenido. Texto 14 px `--ink-2`, gap 8 × 32 px: «© 2025 FlowSync Inc. All rights reserved.» y el enlace «Image credits» a `/credits.html` (hover: subrayado `--line-blue`).

### Componentes que el producto no usa
Diálogo, tabla, select, checkbox, switch, pestañas, tooltip, toast, insignia, tarjeta, estado vacío y estado de carga: la landing no tiene ninguno y no se añaden. El único estado de espera es el botón «Subscribing».

## 10. Voz

- Inglés, frases cortas, verbos concretos. Habla del trabajo como algo que pasa de mano en mano: «task», «pass», «hands», «the next person». Las funciones son «stops» o estaciones; el plano es «Stations» en la barra móvil.
- Acciones que dicen lo que pasa: «Start free», «Start Pro trial», «Contact sales», «Book a demo», «Subscribe». La acción principal siempre se llama «Start free».
- Errores: «Error: » y una frase en minúscula que dice qué falta y cómo escribirlo: «Error: this address has no @ or no domain. Write it like ana@company.com.» / «Error: add your email address, like ana@company.com.»
- Confirmación que dice qué pasa después: «Subscribed. Product updates will go to ana@company.com.»
- Sin cifras, logos, testimonios, superlativos ni urgencia que no tengan fuente. Un dato que solo tiene el propietario se marca como pendiente («not confirmed yet»), no se inventa.
- **Datos pendientes del propietario:** qué funciones incluye cada plan y si los 29 dólares de Pro son por mes o por persona y mes; las URL de registro, de prueba de Pro, de ventas y de demo (la muestra usa `/signup`, `/signup?plan=pro`, `/contact` y `/demo`, que el proyecto no tiene); el servicio que recibe las suscripciones; la tercera fotografía.

## 11. Imágenes

- **Qué muestran:** manos que pasan algo a otras manos (una carta, un testigo, una herramienta) y, detrás de la portada, una lámina de rutas del siglo XVII. **Nunca:** personas presentadas como clientes o equipo, capturas de una interfaz que no existe, maquetas (se retiran `mockup.svg` y los tres avatares), logos.
- **Qué manda:** el gráfico. En la portada lleva la composición la línea con la ficha sobre el nombre, que para MEDIA-08 cuenta como tipografía; gana que se entiende el producto moviendo la página y que no hay foto que la iguale a otras pestañas.
- **Tratamiento de las fotografías** (uno para todas): 1:1, 160 px, recorte circular, escala de grises con contraste 1,25 y brillo 1,06, fundidas en `screen` sobre el color de su línea (`--line-blue` o `--line-green`). Recorte cerrado a las manos, que ocupan al menos la mitad del círculo.
- **Tratamiento de la lámina:** gris, a sangre, `object-fit: cover`, nunca más ancha de 1920 px, bajo `--veil` / `--veil-rail` (§3). Contraste medido contra su tinta más oscura: 3,7:1 para el nombre (texto grande, pide 3:1) y 5,1:1 para el texto de 14 px del riel en `--ink-2`.
- **Carpeta:** `public/img/`. Créditos en `/credits.html`.
- **Entrega:** WebP con `srcset`/`sizes` para la lámina (`fetchpriority="high"`, precargada, con `width` y `height`). Las fotografías se sirven ya recortadas al cuadrado visible, en WebP y con `loading="lazy"`: carta, cuadrado de 273 px desde (649, 439) del original; testigo, cuadrado de 227 px desde (211, 282). Entonces el `<img>` ocupa el círculo entero y desaparecen `--w`, `--x` e `--y`.

| Archivo | Muestra | Papel | Dónde | Fuente |
|---|---|---|---|---|
| `img/ogilby-800.webp`, `-1280.webp`, `-1920.webp` | La lámina de John Ogilby del camino de Londres a Bristol (1675), en gris | `atmosphere` | Detrás de la portada, solo allí | Wikimedia Commons, dominio público |
| `img/letter.webp` (de `letter.jpg`) | Una mano pasa una carta a otra mano | `support` | Primera estación, tono azul | Wikimedia Commons (Library of Congress), dominio público |
| `img/baton.webp` (de `baton.jpg`) | Un corredor pasa el testigo a la mano abierta del siguiente | `support` | Estación Handover, tono verde | Wikimedia Commons, Patrick Bell, CC BY 2.0 (crédito obligatorio) |
| `img/tool` | Una mano entrega una herramienta a otra mano | `support` | Junto a la terminal, tono verde | Hueco. Encargo: una mano pasa una llave o un destornillador a otra mano abierta, cerrado sobre las dos manos, luz lateral, fondo liso, 1:1, 1200 px o más. |

Los originales y los créditos están en `.overhaul/directions/c/img/` y `img/credits.json`.

## 12. Pieza protagonista

- **Qué es:** la ruta de un encargo. Una ficha sale de la «o» de FlowSync, baja por una línea de metro de 12 px que recorre la página, pasa por seis estaciones, transborda de la línea azul a la verde en «Handover», se detiene en los precios y atraca en la terminal, que es «Start free».
- **Qué representa:** la idea del nombre: un trabajo que pasa de mano en mano y llega, con FlowSync como la línea que lo lleva sin que se pierda.
- **Medio:** `scene`. **Movimiento:** ligado al scroll (`scrubbed`).
- **Planos de la primera vista:** atrás la lámina bajo su velo; en medio el nombre FlowSync; delante la línea, la estación de cabecera y la ficha, que tapan la «o» del nombre (el texto sigue entero en el HTML). El riel, por encima de todo, a la izquierda.
- **Al cargar:** la línea se dibuja desde la estación de cabecera hasta el borde inferior en 600 ms (`--ease-draw`); la ficha se posa en la «o» en 240 ms tras 80 ms. La vista se asienta en 600 ms. Nada espera a la lámina.
- **Con el scroll:** la ficha va al 40 % del alto de la ventana (o a la altura de la cabecera si queda más arriba) y sigue al scroll con la constante de 80 ms. Nunca sube de la cabecera ni baja de la terminal. Al pasar el centro del transbordo toma el verde en 160 ms, y la del riel también.
- **En los precios:** desde 1200 × 820 px el panel es `position: sticky` con `top: calc(40vh − dot-y)` y le sigue un espaciador de 450 px; mientras está fijo, la ficha está sobre su estación. En pantallas menores la ficha espera en la estación durante el 30 % de una ventana de scroll y la alcanza en el 30 % siguiente, a doble velocidad.
- **Al final:** si la terminal no llega al 40 % porque la página acaba antes, la última media ventana de scroll lleva la ficha hasta ella. Atracada en la terminal, se queda allí mientras se leen el boletín y el pie.
- **Bajo el puntero:** nada. La pieza no responde al puntero.
- **Riel:** marca con `aria-current` la estación en la que está la ficha y mueve su ficha pequeña entre filas.
- **Movimiento reducido, sin JavaScript o si el script falla:** documento normal, la línea entera, sin parada fija, la ficha en la «o», el riel con sus enlaces.
- **Presupuesto:** `piece.js` sin librerías, ≤ 6 KB sin comprimir (2,2 KB gzip); fuente 26,6 KB; lámina 82 / 228 / 506 KB según ancho; cada fotografía ≤ 30 KB tras el recorte. El script se carga con `defer` y no retiene el texto. Sin dependencias.

## 13. Desviaciones

Los auditores y verificadores no informan de estas reglas en los puntos indicados.

| Regla | Motivo | Lo que se mantiene |
|---|---|---|
| HERO-05 (y HERO-01 en la primera vista sola) | El propietario pidió una portada de apertura: el nombre con la ficha en su «o» y la lámina detrás, a 100svh. El titular, para quién es y «Start free» van a un paso de scroll; las dos vistas juntas cumplen HERO-01. | La portada enseña que la página sigue: la línea sale por el borde inferior, y el riel (o la barra móvil) con «Start free» está siempre a la vista. Con movimiento reducido o sin JavaScript es un bloque más del documento. |
| HERO-04, MEDIA-01, MEDIA-08 | No hay aplicación en el repositorio ni capturas reales; la primera vista la lleva el gráfico de la línea, decisión de la dirección. | No se muestra ninguna interfaz inventada; `mockup.svg` se retira. Las capturas reales sustituirán a las fotografías cuando el propietario las dé. |
| MEDIA-07 | La lámina de ambiente tiene su tratamiento (gris, a sangre, bajo velo). | Las tres fotografías comparten uno solo (§11). |
| MEDIA-10 | Las fotografías son pequeñas a propósito (160 px): el gráfico manda y ellas acompañan. | Como mucho una por estación, nunca en fila. |
| MEDIA-11 | No hay imagen a ancho completo después de la portada: la línea, que recorre la página entera, hace ese papel. | Un solo plano de ambiente en toda la página (MEDIA-09). |
| LNAV-01, CTA-08 | La navegación es el plano de la línea en un riel izquierdo, no una cabecera con la acción a la derecha. | Cuatro enlaces y «Start free» siempre a la vista; en móvil, barra superior con la acción fuera del menú (LNAV-02); las anclas cambian la URL. |
| LTYPE-01 | El nombre de portada llega a 216 px y los nombres de estación a 120 px: la escala de un plano de señalética. | Cuerpo a 18 px; interlineado 1 a 1,02 con tracking negativo; acentos y descendentes sin cortar (LTYPE-08). |
| LTYPE-02 | Cinco tamaños: el nombre de portada se suma a los cuatro de la página. | El nombre aparece una sola vez; el resto de la página usa cuatro. |
| MOTION-01, PAGE-10 | La pieza: la línea se dibuja en 600 ms y la ficha sigue al scroll en toda la página. | El texto está entero cuando la página está quieta; ninguna sección tiene entrada. |
| HERO-07, MOTION-02 | La pieza tiene una entrada al cargar (línea y ficha). | Todo está en el HTML; la entrada acaba en 600 ms y no espera a ningún archivo; el titular y la acción no esperan a nada. |
| MOTION-03 | El panel de precios queda fijo 450 px de scroll para que la ficha se detenga en su estación. | El scroll es nativo (CSS `sticky`, sin interceptar la rueda ni el tacto); solo desde 1200 × 820 px y sin movimiento reducido. |

## Referencia

- `.overhaul/directions/c/tokens.css`: los tokens. En el proyecto viven en `tokens.css` en la raíz, enlazado antes de `style.css`, con la fuente en `/fonts/jost-latin-var.woff2` y sin la URL de respaldo de Google Fonts. Si este archivo y `tokens.css` discrepan, el de tokens está mal.
- `.overhaul/directions/c/screen.html` (con `piece.js`): la landing completa.
- `.overhaul/directions/c/system.html`: todos los componentes en sus variantes y estados.
- `.overhaul/directions/c/credits.html`: la página de créditos.

El CSS de estas muestras es la especificación exacta de cada componente: los valores se copian de ahí, no se aproximan. Si una muestra y este documento discrepan, manda este documento y se corrige la muestra.
