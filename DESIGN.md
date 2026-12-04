# DESIGN.md · Diagnóstico

Contrato de diseño de los informes de overhaul: el informe de hallazgos (con direcciones, o en modo auditoría sin ellas) y el informe final. Las dos plantillas viven en `skills/overhaul/templates/report.html`, que rellena `skills/overhaul/scripts/build-report.mjs`; los textos salen de `labels.es.json` y `labels.en.json`.

Las fichas están en `.overhaul/directions/c/tokens.css`. En el producto se copian tal cual, como propiedades personalizadas en `:root`, al principio del bloque `<style>` de `report.html`, con su bloque `@media (prefers-color-scheme: light)` y su bloque `@media (pointer: coarse)`. Si `report.html` y `tokens.css` difieren, se corrige `report.html`.

## 1. Tesis

El informe se lee como la salida de la herramienta que lo generó, abierto en el navegador al lado del editor. Lo lee quien acaba de lanzar overhaul, desarrollador o diseñador, y confía en él en la medida en que es exacto: cada id, regla y archivo:línea está a la vista y alineado. Usa las fuentes del sistema, grises sin tinte, esquinas rectas y ningún movimiento, y su única marca propia es la costura: la línea de petróleo del antes y después, que en todo el informe señala lo que está en uso. Renuncia a la primera impresión: en una demostración parece austero, y a quien no lee identificadores le ofrece poca guía.

## 2. Principios

1. **La línea de diagnóstico es la unidad.** Un hallazgo cerrado ocupa una línea de 24 px: gravedad, id, regla, título y archivo:línea, sobre seis columnas con nombre (`ctl sev id rule text file`; el informe final añade `st`). Toda fila de la columna principal (índice de direcciones, notas, resumen, cambios, puntos de verificación, detalle abierto) coloca sus partes en esas columnas. Una pieza que no cae en una columna está mal colocada.
2. **El dato va en monoespaciada y el texto en la sans del sistema, y no se descarga nada.** Ids, reglas, rutas, recuentos, rama y fecha usan `--font-data`; todo lo demás usa `--font-text`. Ningún `<link>` a fuentes y ninguna petición de red para pintar.
3. **La costura es la única marca, y el petróleo el único tono del marco.** 2 px de `--seam` en el borde de entrada de lo que está en uso: la sección actual y los filtros activos del raíl, la fila de dirección del visor, cada hallazgo abierto y el deslizador antes y después. El petróleo aparece además en enlaces, foco, cursor de texto y radios marcadas, y en nada más. Los botones son de tinta.
4. **Gravedad y estado se leen sin color.** Glifo, palabra y peso: «Alta», «Abierto» y «Falla» van en 600 y tinta plena, y lo que ya no pide nada baja a tinta secundaria o terciaria. Nunca un fondo de color ni una insignia.
5. **Nada se mueve y nada flota.** Ninguna transición ni animación. Sin sombras, tarjetas, filetes de separación ni paneles tintados: las regiones se separan por espacio y por la retícula, y las esquinas son rectas.

## 3. Color

Neutros de croma 0, ni cálidos ni fríos. El oscuro es la referencia y el claro se dibuja aparte. `:root` declara `color-scheme: dark light`; la página lleva `<meta name="color-scheme" content="dark light">` y `theme-color` #171717 en oscuro y #f5f5f5 en claro.

| Ficha | Oscuro | Claro | Uso |
|---|---|---|---|
| `--bg` | `oklch(20.5% 0 0)` #171717 | `oklch(97% 0 0)` #f5f5f5 | Página, raíl, barra, bloques fijos |
| `--field` | `oklch(16.5% 0 0)` | `oklch(100% 0 0)` | Interior de campos; fondo del visor y de las capturas mientras cargan |
| `--raised` | `oklch(25% 0 0)` | `oklch(100% 0 0)` | Diálogos, cajón, tirador del deslizador, enlace de salto |
| `--sel` | `oklch(29.5% 0 0)` | `oklch(91.5% 0 0)` | Fila de dirección elegida, segmento pulsado, tirador pulsado |
| `--hover` | `oklch(100% 0 0 / 0.045)` | `oklch(0% 0 0 / 0.045)` | Fondo con el puntero encima |
| `--press` | `oklch(100% 0 0 / 0.09)` | `oklch(0% 0 0 / 0.09)` | Fondo pulsado |
| `--ink` | `oklch(91% 0 0)` | `oklch(23% 0 0)` | Texto, títulos, ids; 13,7:1 y 15,5:1 sobre `--bg` |
| `--ink-2` | `oklch(75% 0 0)` | `oklch(40% 0 0)` | Texto secundario, reglas, tesis de una línea; 8,1:1 y 8,4:1 |
| `--ink-3` | `oklch(64.5% 0 0)` | `oklch(51% 0 0)` | Rutas, recuentos, etiquetas; 5,4:1 y 5,3:1. Nunca sobre `--sel` |
| `--edge` | `oklch(54% 0 0)` | `oklch(58% 0 0)` | Borde de campos, botones y segmentos; 3,5:1 y 3,9:1 |
| `--img-edge` | `oklch(100% 0 0 / 0.1)` | `oklch(0% 0 0 / 0.14)` | Filo de muestras, capturas, miniaturas y diálogos |
| `--glyph-off` | `oklch(40% 0 0)` | `oklch(82% 0 0)` | Barras apagadas del glifo de gravedad; parte vacía de la barra de progreso |
| `--stuck-edge` | `oklch(38% 0 0)` | `oklch(84% 0 0)` | Filo de 1 px de un bloque fijo con contenido debajo |
| `--primary` | `oklch(88% 0 0)` | `oklch(23% 0 0)` | Botón principal |
| `--primary-hover` | `oklch(93% 0 0)` | `oklch(29% 0 0)` | Principal con el puntero encima |
| `--primary-active` | `oklch(82% 0 0)` | `oklch(17% 0 0)` | Principal pulsado |
| `--on-primary` | `oklch(20.5% 0 0)` | `oklch(99% 0 0)` | Texto del principal; 12,5:1 y 16,4:1 |
| `--accent` | `oklch(80% 0.075 215)` #84cbdc | `oklch(47% 0.085 220)` #02657c | Petróleo de la marca: enlaces, cursor de texto; 9,8:1 y 6,1:1 sobre `--bg`, 7,6:1 y 5,2:1 sobre `--sel` |
| `--accent-hover` | `oklch(86% 0.06 215)` | `oklch(42% 0.075 220)` | Enlace con el puntero encima |
| `--accent-active` | `oklch(74% 0.085 216)` | `oklch(37% 0.065 220)` | Enlace pulsado |
| `--seam` | `var(--accent)` | `var(--accent)` | La costura |
| `--focus` | `var(--accent)` | `var(--accent)` | Anillo de foco |
| `--control-accent` | `oklch(58% 0.09 216)` #2a879c | `var(--accent)` | `accent-color` de radios y casillas; 4,3:1 sobre la página y 4,2:1 para la marca blanca que dibuja el navegador |
| `--danger` | `oklch(72% 0.13 25)` | `oklch(50% 0.17 27)` | Solo el borde y el texto de un campo con error |
| `--selection` | `--accent` al 30 % | `--accent` al 20 % | `::selection` |
| `--scrim` | `oklch(0% 0 0 / 0.6)` | `oklch(15% 0 0 / 0.45)` | Cortina bajo diálogos y cajón |
| `--scroll-thumb` | `oklch(45% 0 0)` | `oklch(70% 0 0)` | `scrollbar-color` |

**El petróleo está reservado.** `--accent`, `--seam`, `--focus` y `--control-accent` aparecen solo en: la costura; el texto de enlaces y de botones con aspecto de enlace («Quitar filtros», «Abrir en otra pestaña»); el anillo de foco; `caret-color`; `accent-color` de radios y casillas; `::selection`. Nunca en botones rellenos, títulos, iconos sueltos, fondos, gravedad ni estado.

**Proporción.** El marco es gris; el color de la pantalla lo ponen las muestras y las capturas. El petróleo solo aparece como líneas de 2 px y como texto. El botón principal es el único bloque claro en oscuro (u oscuro en claro) y hay uno por pantalla.

**Colores forzados** (`@media (forced-colors: active)`): la sección actual, el filtro activo, la fila elegida y el segmento pulsado pasan a `forced-color-adjust: none; background: Highlight; color: HighlightText`, y su costura a `HighlightText`. La costura de un hallazgo abierto queda como borde y el sistema la pinta en `CanvasText`. Glifo de gravedad: barras encendidas `CanvasText`, apagadas `GrayText`. Principal: borde `ButtonText`. Miniaturas, visor y marco del antes y después: borde `CanvasText`. Deslizador: costura `CanvasText` con halo `Canvas`; tirador con borde `ButtonText`, fondo `ButtonFace` y marca `ButtonText`. Barra de progreso: borde de 1 px `CanvasText`.

## 4. Tipografía

**Familias.** Ninguna se descarga; la licencia es la del sistema operativo.

- `--font-text`: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif`. Texto, títulos, controles, etiquetas.
- `--font-data`: `ui-monospace, "SF Mono", "Cascadia Mono", "Segoe UI Mono", Menlo, Consolas, "Roboto Mono", "Liberation Mono", "DejaVu Sans Mono", monospace`. Ids, reglas, rutas y archivo:línea, recuentos del raíl, rama, fecha, la letra de cada dirección, la ruta de la muestra, el progreso de la verificación y todo `<code>`.

**Escala** de razón 1,125 sobre 14 px, en `rem`:

| Ficha | Tamaño | Uso |
|---|---|---|
| `--t-s` | 0.7778rem · 12,4 px | Etiquetas de grupo del raíl, etiquetas de campo, ayudas, error de campo, cabeceras de la tabla, «Antes» y «Después» sobre el marco, metadatos del raíl |
| `--t-m` | 0.875rem · 14 px | Líneas de hallazgo, texto, controles, títulos de grupo y de bloque (h3) |
| `--t-l` | 0.9844rem · 15,75 px | Tesis de la dirección del visor, primer párrafo del resumen, nombre del proyecto en la barra estrecha |
| `--t-xl` | 1.1074rem · 17,7 px | Títulos de sección (h2) y de diálogo |
| `--t-2xl` | 1.2458rem · 19,9 px | Nombre del proyecto en el raíl (h1) |

**Pesos:** 400 y 600. 600 en títulos, el nombre de cada dirección, «Alta», «Abierto», «Falla», las etiquetas «Corrección propuesta», «Qué se hizo» y «Motivo», el título de cada cambio, el error de campo y la confirmación «Enviado». No hay otros pesos.

**Interlineado:** `--lh-text` 1,55 en texto y líneas; `--lh-lead` 1,5 en `--t-l`; `--lh-tight` 1,25 en títulos. **Tracking:** −0,01em en `--t-xl` y `--t-2xl`; 0 en lo demás. **Cifras:** `tabular-nums` en todo `--font-data`. Títulos con `text-wrap: balance`, párrafos con `pretty`. En oscuro, `-webkit-font-smoothing: antialiased`. Con puntero táctil los campos suben a 1rem para que iOS no amplíe.

## 5. Espacio y composición

**Escala** en pasos de 4 px, con uno de 2 px para líneas apiladas: `--s-0` 2, `--s-1` 4, `--s-2` 8, `--s-3` 12, `--s-4` 16, `--s-5` 24, `--s-6` 32, `--s-7` 48, `--s-8` 64. No se usan otros valores.

**Retícula.** Cada fila de la columna principal declara su propia plantilla:

```css
grid-template-columns: var(--cols-lead) var(--col-1) [id] var(--col-2) [rule] var(--col-3) [text] minmax(0, 1fr) [file] var(--col-file) [end];
column-gap: var(--col-gap);
```

| Columna | Ancho | Qué lleva |
|---|---|---|
| `ctl` | `--col-0` 1rem | Radio, triángulo de desplegar |
| `st` | `--col-st` 7.5rem | Estado; solo en el informe final, hasta «Se deja como está» |
| `sev` | `--col-1` 4.5rem | Glifo y palabra de gravedad |
| `id` | `--col-2` 3rem | `F-001` |
| `rule` | `--col-3` 7rem | Regla, hasta `SEARCH-02 +1` |
| `text` | `minmax(0, 1fr)` | Título, tesis, texto del detalle, notas, resumen, cambios, puntos de verificación; 62ch como mucho (`--measure`): con las fuentes del sistema son unas 80 letras por línea, el tope de TEXT-01 (F-051) |
| `file` | `--col-file`: `--col-5` 14rem, `auto` al plegarse | archivo:línea, «Elegir esta dirección», miniatura, pantalla de un punto de verificación |

`--cols-lead` vale `[ctl] var(--col-0) [data sev]` y, bajo `.final`, `[ctl] var(--col-0) [data st] var(--col-st) [sev]`. `data` nombra el comienzo de las columnas de datos: los títulos de bloque van en `data / text` y los textos en `text / end`. Las piezas se colocan por nombre, nunca por número. Hueco entre columnas: `--col-gap` 12 px. `--lead-w` mide desde el borde hasta la línea `text` (`--lead-w-final` en el informe final) y sirve a lo que no es retícula, como la primera columna de la tabla de comprobaciones.

**Anchos.** Raíl 16rem. Columna principal hasta `--main-max` 80rem, con relleno 24 px arriba, 32 px a los lados y 64 px abajo; en ventana estrecha, 16 px a los lados (o el área segura si es mayor) y 64 px abajo. Barra estrecha 52 px más `env(safe-area-inset-top)`. Cajón `min(22rem, 100vw − 48px)`. Diálogo `min(36rem, 100vw − 32px)`. Visor de capturas `min(100rem, 100vw − 32px)`.

**Densidad.** `--row` 24 px (línea de hallazgo, elemento del raíl, respuesta de verificación); `--row-dir` 44 px (fila de dirección); `--control` 32 px (botones, campos, segmentos, filas de la tabla). Con `pointer: coarse`: 44, 56 y 44 px. A 1440×900 caben más de treinta líneas de hallazgo en una pantalla.

**Separaciones verticales.** Entre secciones 64 px; entre grupos de hallazgos 16 px; entre bloques de comparación 48 px; bajo la cabecera de sección 12 px; entre notas, entre cambios y entre campos de un formulario 16 px; detalle abierto: 8 px arriba, 24 px abajo, 12 px entre sus partes.

**Puntos de corte.** Siguen al contenido; los de columna son consultas de contenedor sobre `main` (`container: main / inline-size`).

| Condición | Qué cambia |
|---|---|
| Ventana < 64rem | El raíl pasa a barra de 52 px y su contenido a un cajón |
| Ventana ≥ 64rem y alto ≥ 40rem | El índice de direcciones queda fijo arriba |
| `main` ≤ 52rem (≤ 60rem en el informe final) | `file` pasa a `auto`; cada línea se pliega en dos renglones (fila 1: gravedad, id, regla, archivo:línea a la derecha; fila 2: título en dos líneas como mucho); la tesis de cada dirección baja a un segundo renglón; el detalle se apila en `data / end` con la miniatura a 20rem; la pantalla de un punto de verificación baja bajo su texto |
| `main` < 40rem | Cada bloque de comparación abre en «Móvil» si tiene captura móvil (F-059) |
| `main` ≤ 34rem, un teléfono | Tres renglones por hallazgo (gravedad, id y regla; título; ruta completa); en el final el estado va al final del primer renglón; cabeceras, notas, formularios, mensajes, resumen, cambios y verificación a una columna; visor y marco de comparación a 70dvh; la tabla de comprobaciones se apila |
| `pointer: coarse` | Filas y controles a 44 px, filas de dirección a 56 px, campos a 16 px |

### Composición por plantilla

- **Hallazgos con direcciones y la puerta abierta** (`findings`, `/sample-gate/report/findings.html`, pantalla clave). No hay barra superior ni cabecera. A la izquierda, el raíl fijo: marca, «ProjectHub» (h1), «Hallazgos de UI/UX y direcciones», Rama y Fecha; las secciones Direcciones 3 y Hallazgos 265; «Buscar hallazgos»; los filtros Gravedad, Tipo y Pantalla como listas con recuento. La columna principal abre con Direcciones: cabecera de sección, el índice de tres filas (fijo arriba con ventana alta), la barra del visor y la muestra a todo el ancho, la tesis y las notas de la dirección del visor, y «Ninguna de las tres». Debajo, Hallazgos: cabecera con «N de 265 hallazgos» y «Quitar filtros», y los grupos por pantalla en el orden del recorrido, cada uno con su cabecera fija y sus líneas.
- **Hallazgos con la dirección ya elegida** (`findings` cuando hay `chosenDirection`). Igual, salvo que la cabecera dice «La misma pantalla en tres direcciones. La elegida está marcada.», la fila elegida lleva «Dirección elegida» con su marca en la columna `file`, las otras filas no tienen botón y no hay «Ninguna de las tres» ni mensaje para pegar.
- **Auditoría sin direcciones** (`audit`, `/sample-audit/report/findings.html`). El raíl dice «Hallazgos de UI/UX» y solo lista la sección Hallazgos. La columna principal abre directamente con la cabecera de Hallazgos y los grupos.
- **Informe final** (`final`, `/sample/report/final.html`). `.final` en `<body>`. El raíl dice «Informe final» y lleva Rama, Fecha y Dirección (letra y nombre, en sans); las secciones con recuento en este orden: Resumen, Cambios 6, Antes y después 6, Comprobaciones 4, Tu verificación 3/9, Hallazgos 265; «Buscar hallazgos»; los filtros Estado (Todos, Resuelto, Abierto, Aplazado; Se deja como está solo si hay alguno), Gravedad, Tipo y Pantalla. La columna principal sigue el mismo orden (F-065): el resumen de la ejecución; la lista de cambios; un bloque de comparación por pantalla con «Comparación» elegida una vez en la cabecera de la sección; la tabla de comprobaciones; la lista de verificación con su línea de progreso y su mensaje para Claude; los hallazgos con la columna de estado.
- **Ventana estrecha, cualquier plantilla** (< 64rem). Barra de 52 px con el símbolo, el nombre del proyecto y «Secciones y filtros», que abre en un cajón el contenido entero del raíl: identidad, todas las secciones (las seis del informe final, F-064) y todos los filtros. La columna principal no cambia de orden.

Ningún bloque usa `content-visibility`: con líneas de 24 px la lista entera mide unos 7.000 px a 1440 px, y un enlace de sección llega siempre a su sitio (F-057).

## 6. Forma

`--radius: 0` en todo: botones, campos, selección, segmentos, diálogos, cajón, visor, miniaturas, marco y tirador del deslizador, barra de progreso. La radio nativa conserva su círculo y la casilla nativa su cuadrado; no se redondea ni se cuadra nada a mano. Regla de anidado: radio interior = radio exterior − relleno, siempre 0. Bordes de 1 px (`--line-w`); costura y anillo de foco de 2 px (`--seam-w`, `--focus-w`); desplazamiento del foco 2 px por fuera, o −2 px por dentro en elementos que tocan su vecino (elementos del raíl, líneas de hallazgo, segmentos, campos).

## 7. Elevación

No hay sombras. La altura se dice con superficies:

| Nivel | Superficie | Elementos |
|---|---|---|
| 0 | `--bg` | Página, raíl, barra, índice fijo, cabeceras de grupo fijas |
| −1 | `--field` | Interior de campos, fondo del visor y del marco de comparación |
| 1 | `--raised` + filo 1 px `--img-edge` | Diálogos, cajón, tirador, enlace de salto con foco |
| Cortina | `--scrim` | `::backdrop` de diálogos y del cajón |

Un bloque fijo (índice, cabecera de grupo, barra estrecha) dibuja `box-shadow: 0 1px 0 var(--stuck-edge)` solo con la clase `.is-stuck`, que pone un `IntersectionObserver` sobre un centinela de 1 px colocado justo antes del bloque. Capas: `--z-sticky` 10, `--z-bar` 20, `--z-skip` 40; diálogos y cajón van en la capa superior del navegador (`showModal()`, `popover`), sin `z-index`.

## 8. Movimiento

Ninguno. `--duration: 0ms`, sin curvas de aceleración, sin `transition` ni `@keyframes` en ninguna hoja. Hover, pulsado, foco, abrir y cerrar un hallazgo, marcar una dirección, abrir y cerrar diálogos y cajón, pasar de deslizador a lado a lado y mover la costura cambian en el mismo fotograma. La costura sigue al dedo, al ratón o a las flechas: es manipulación directa, no una animación.

Los desplazamientos que hace la página (ir a una sección desde el raíl, aplicar un filtro, llevar al mensaje para pegar, abrir en el ancla del enlace) son instantáneos: `scrollIntoView({ block: 'start' })` sin `behavior: 'smooth'`. Con `prefers-reduced-motion` no hay nada que quitar. Al cambiar el tema del sistema no hay transiciones que suspender.

Un implementador no añade movimiento. Si una tarea parece pedirlo, se resuelve con un cambio de estado inmediato.

## 9. Componentes

Equivalencias con los nombres del inventario: TopBar → Raíl y Barra estrecha; SectionNav → Elemento del raíl; Masthead → identidad del raíl y Resumen; SeverityCounts y FindingFilters → filtros del raíl; DirectionCarousel y DirectionTabs → Índice de direcciones y Visor de muestra; SampleFrame → Visor de muestra; SegmentedControl, ChooseDialog, RetryForm, PasteMessage, FindingRow, SeverityGlyph, EvidenceThumb, Lightbox, EmptyState, CompareSlider, SideBySide, ChecksTable, Checklist, ProgressLine y ChangesList tienen su bloque con nombre en castellano. Las clases que se citan son las de `screen.html` y `system.html`.

### 9.1 Raíl (`.rail`)

`<header class="rail">` fijo (`position: sticky; top: 0; height: 100dvh`), 16rem de ancho, desplazamiento propio con `overscroll-behavior: contain` y barra fina; relleno 24 16 32 24. De arriba abajo, con 24 px entre bloques:

- Identidad (`.rail-id`, `.rail-about`): la marca completa de overhaul a 14 px de alto en `--ink-3`; el nombre del proyecto en `<h1>` a `--t-2xl` 600; el tipo de informe en `--ink-2`; un `<dl class="rail-meta">` a `--t-s` con términos en `--ink-3` y valores en mono `--ink-2` (la dirección elegida del informe final va en sans, `.text`). Fechas con `Intl` en el idioma del informe y `<time datetime>`.
- Secciones: `<nav aria-label="Secciones">` con una `.rail-list`.
- Búsqueda y filtros: `<search aria-label="Filtrar hallazgos">` con el campo «Buscar hallazgos» y un `.rail-group` por filtro: etiqueta `--t-s` `--ink-3` y una `.rail-list`, 2 px entre etiqueta y lista.

### 9.2 Elemento del raíl (`.rail-list a`)

Enlace de 24 px (44 con táctil) con `margin: 0 −8px; padding: 0 8px`, en una retícula `minmax(0, 1fr) auto`: lo que es (texto, o glifo y palabra) y su recuento en mono `--ink-3` alineado a la derecha. Sin hueco entre elementos.

- Reposo: `--ink-2`. Hover (solo `hover: hover` y `pointer: fine`): fondo `--hover`, `--ink`. Pulsado: `--press`. Foco: anillo de 2 px `--focus` a −2 px.
- Actual (`aria-current="true"`): `--ink`, recuento `--ink-2` y la costura: `::before` absoluto de alto completo con `border-inline-start: 2px solid var(--seam)` en el borde izquierdo del elemento. Sin relleno de fondo.
- Una sección marca su enlace por `IntersectionObserver` con `rootMargin: −20% 0px −70% 0px`; un clic va a la sección sin animar y añade una entrada al historial.
- Cada filtro es un enlace que escribe su fragmento (`#findings?severity=high`, `#findings?status=deferred`) conservando los demás parámetros. «Todos» quita su clave. Gravedad lleva el glifo; Estado lleva el glifo de estado. Abierto 0 se muestra aunque sea 0.

### 9.3 Barra estrecha y cajón (< 64rem)

La misma cabecera pasa a una barra fija de 52 px (+ área segura superior), fondo `--bg`, relleno lateral 16 px o el área segura, con `.is-stuck` cuando la página se ha desplazado. Contiene el símbolo de la marca a 18 px de alto, el nombre del proyecto a `--t-l` 600 con puntos suspensivos y el botón secundario «Secciones y filtros» (`aria-expanded`, `aria-controls`).

El cajón es el mismo `.rail-drawer` con `popover="manual"`; al abrirse recibe `role="dialog"`, `aria-label="Secciones y filtros"` y `aria-modal="true"`, y `main` y la identidad quedan `inert`. Ocupa el alto de la ventana a la izquierda, `min(22rem, 100vw − 48px)` de ancho, fondo `--raised`, relleno 0 16 32 24, desplazamiento propio y `::backdrop` `--scrim`. Su cabecera fija de 52 px dice «Secciones y filtros» en 600 y lleva «Cerrar» (secundario), que recibe el foco al abrir. Lo cierran «Cerrar», Esc, un clic fuera y elegir una sección o un filtro; el foco vuelve a «Secciones y filtros».

### 9.4 Botón (`.btn`)

`<button>` de 32 px de alto (44 con táctil), relleno 0 16 px, borde 1 px, radio 0, `--t-m` 400, hueco de 8 px con icono, `white-space: nowrap`, `cursor: pointer`, `user-select: none`.

| Variante | Reposo | Hover | Pulsado | Foco | Deshabilitado |
|---|---|---|---|---|---|
| Secundario | Fondo transparente, borde `--edge`, `--ink` | Borde `--ink-3`, fondo `--hover` | Fondo `--press` | 2 px `--focus` a +2 px | Borde continuo `--glyph-off`, texto `--ink-3`, `cursor: default` (F-017: el estado se dice con el color atenuado, sin cambiar la forma del borde) |
| Principal (`.btn-primary`) | Fondo y borde `--primary`, texto `--on-primary` | `--primary-hover` | `--primary-active` | 2 px `--focus` a +2 px | Fondo transparente, borde `--edge`, texto `--ink-3` |

- Uno principal por pantalla: «Elegir esta dirección» en la fila de la dirección del visor (las otras dos filas lo llevan secundario) y «Confirmar elección» dentro del diálogo. «Diseñar tres nuevas», «Copiar», «Cancelar», «Cerrar», «Quitar filtros» del estado vacío y «Secciones y filtros» son secundarios.
- Enviando: el botón pasa a deshabilitado con «Enviando» y conserva su ancho (`min-width` igual al ancho previo); un segundo envío no hace nada.
- El nombre accesible contiene el texto visible: `aria-label="Elegir esta dirección: B · Instrumento"`.
- No hay botones solo con icono ni botones rojos.

### 9.5 Enlace, botón con aspecto de enlace y enlace de salto

Enlace: `--accent`, subrayado de 1 px a 0,2em. Hover: `--accent-hover` y subrayado de 2 px. Pulsado: `--accent-active`. Foco: anillo de 2 px. `.linkish` es un `<button>` con el mismo aspecto y 24 px de alto mínimo («Quitar filtros» junto al recuento). «Abrir en otra pestaña» lleva un icono de salida de 14 px tras el texto y `rel="noopener"`.

Enlace de salto: primer elemento enfocable, «Saltar a las direcciones» (en el informe final y en auditoría, «Saltar a los hallazgos»), oculto hasta recibir foco; entonces fijo a 8 px de la esquina, 32 px de alto, relleno 0 16, borde `--edge`, fondo `--raised`, `--ink`, capa `--z-skip`.

### 9.6 Control segmentado (`.seg`)

`role="group"` con `aria-label` o `aria-labelledby` y botones con `aria-pressed`. Marco de 1 px `--edge`; botones de 30 px (32 menos el borde; 42 con táctil), relleno 0 12, `--ink-2`, separados por 1 px `--edge`. Hover: fondo `--hover`, `--ink`. Pulsado: `--press`. Elegido: fondo `--sel`, `--ink` y un `outline` interior de 1 px `--ink-2` a −3 px, que se conserva en colores forzados. Foco: 2 px `--focus` a −2 px. Usos: Vista (Pantalla clave, Hoja de sistema), Nivel de imaginación (Conservador, Equilibrado, Imaginativo; Equilibrado por defecto), Comparación (Deslizador, Lado a lado), Tamaño (Escritorio, Móvil), Tema (Claro, Oscuro) y Estado de la pantalla cuando tiene cuatro estados o menos. Con etiqueta visible encima (`.field`, 4 px).

### 9.7 Campo, búsqueda y área de texto (`.input`, `.textarea`)

Etiqueta siempre visible encima, a 4 px, `--t-s` `--ink-2` (en el raíl, `.rail-label` `--ink-3`). Campo: 32 px de alto (44 con táctil), relleno 0 8, borde 1 px `--edge`, fondo `--field`, `--ink`, `--t-m` (1rem con táctil). Área de texto: relleno 4 8, alto mínimo 5,5rem (4,125rem en la nota de verificación), `resize: vertical`. Marcador `--ink-3`. Ayuda debajo a `--t-s` `--ink-3`.

- Hover: borde `--ink-3`. Foco: 2 px `--focus` a −1 px.
- Error (`aria-invalid="true"`): borde `--danger` y una línea `.field-error` a `--t-s` 600 `--danger` que ocupa su alto aunque esté vacía; enlazada con `aria-describedby` junto a la ayuda. Al enviar vacío «Por dónde tirar», el foco va al campo y dice «Escribe por dónde deben ir las direcciones nuevas.»; el error se va al escribir.
- Solo lectura (mensaje para pegar): texto `--ink-2`.
- Búsqueda: `type="search"`, `autocomplete="off"`, `spellcheck="false"`, marcador «Id, regla, texto o archivo», 250 ms de espera antes de filtrar; el texto se guarda en `q` del fragmento.

### 9.8 Selección nativa (`.select`)

`<select>` nativo cuando un control tiene cinco opciones o más (Estado de la pantalla en Projects tiene siete). Mismo alto, borde, fondo y tipo que el campo; relleno 0 8; la flecha la dibuja el navegador. Hover: borde `--ink-3`. Foco: 2 px `--focus` a −1 px. 1rem con táctil. No hay menús ni desplegables hechos a mano.

### 9.9 Radio y casilla

Nativos, 16×16, `accent-color: var(--control-accent)` heredado de `html`, `cursor: pointer`. Con su texto van en una `<label class="choice">`: `inline-flex`, hueco 8 px, alto mínimo `--row` (44 con táctil), `--ink-2`; `--ink` con el puntero encima o marcada. Toda la etiqueta es el blanco. Foco: 2 px `--focus` a +2 px sobre el control. Las radios de dirección van en filas (9.13); las respuestas de verificación en `.ck-answers` (9.31). Hoy no hay casillas.

### 9.10 Glifo de gravedad (`.sev`)

SVG de 12×12 con tres barras de 3 px de ancho y 4, 8 y 12 px de alto, a 1,5 px; encendidas en `currentColor` y apagadas en `--glyph-off`. Alta enciende tres, Media dos, Baja una. Seguido de la palabra a 8 px: «Alta» 600 `--ink`, «Media» `--ink`, «Baja» `--ink-2`. En el raíl hereda el color y el peso del elemento.

### 9.11 Glifo de estado (`.st`)

Icono de trazo de 12×12 (trazo 1,5, `stroke-linecap: square`) y palabra a 8 px, sin salto de línea.

| Estado | Glifo | Tinta |
|---|---|---|
| Abierto, Falla | cruz | `--ink` 600 |
| Aplazado | guion | `--ink` |
| Resuelto, Correcto | marca | `--ink-2` |
| Se deja como está, No ejecutado | guion | `--ink-3` |

### 9.12 Cabecera de sección (`.sec-head`)

Fila de la retícula: `<h2>` a `--t-xl` 600 en `ctl / text`; a su lado, en `text / end` y a `--measure`, `.sec-aside` en `--ink-2`, en flex con 16 px de hueco y salto de línea. En Hallazgos lleva «N de M hallazgos» (`role="status"`, con plural) y «Quitar filtros» si hay algún filtro; con Estado = Aplazado añade `.sec-note` a todo el ancho: «No se han cambiado en esta ejecución. Cada uno indica por qué y qué haría falta.». En Antes y después, el control «Comparación». 12 px debajo. En el teléfono, una columna.

### 9.13 Índice de direcciones (`.dir-index`, `.dir-row`)

Un `<fieldset>` con `<legend class="sr-only">Dirección en el visor</legend>` y una fila por dirección. La selección es la radio marcada, nunca una posición de desplazamiento (F-076); las flechas la mueven y el fragmento la guarda (`#directions?direction=b`). Con ventana ≥ 64rem y alto ≥ 40rem el índice es `sticky` arriba con fondo `--bg` y `.is-stuck`.

Fila de 44 px (56 con táctil), `margin: 0 −8px; padding: 0 8px`, `cursor: pointer`; toda la fila marca su radio. Radio en `ctl`; en `data / text`, la letra en mono `--ink-2` y el nombre en 600, a 12 px; en `text`, la tesis en una línea con puntos suspensivos, `--ink-2`; en `file`, «Elegir esta dirección», alineado a la izquierda.

- Hover: fondo `--hover`. Elegida: fondo `--sel`, tesis en `--ink`, costura en el borde izquierdo, botón principal. Foco: en la radio.
- Bajo 52rem: la tesis baja a una segunda fila (`data / end`) y el botón se alinea a la derecha en la primera; 8 px de relleno vertical y 2 px entre filas. En el teléfono la tesis ocupa dos líneas como mucho.
- Tras elegir: en `file`, «Dirección elegida» con la marca de 14 px en 600 en la fila elegida; las otras filas no llevan botón.

### 9.14 Visor de muestra (`.viewer`)

12 px bajo el índice. Barra (`.viewer-bar`, fila de la retícula, 8 px debajo): el segmentado Vista en `ctl / text`; en `text`, el nombre «A · Libro mayor» en 600 y la ruta de la muestra en mono `--ink-3`; en `file`, «Abrir en otra pestaña». Bajo 52rem la barra pasa a flex con el enlace a la derecha; en el teléfono la ruta va en su propia línea.

Debajo, `<iframe>` a todo el ancho de la columna, alto `--viewer-h` (`clamp(26rem, 100dvh − 15rem, 64rem)`; 70dvh en el teléfono), borde 1 px `--img-edge`, fondo `--field`, con `title="Libro mayor: Pantalla"`. La página no le quita el foco a quien entra en la muestra con Tab (F-075). Mientras carga, la línea «Cargando la muestra de B…»; si no carga, «La muestra de B no ha cargado.» con su motivo y, cuando existe, su captura debajo (F-042). No hay botón de reintento: volver a la dirección la pide otra vez.

- Cargando (`.viewer-loading`): si a los 200 ms no ha llegado el evento `load`, una línea dentro del marco, arriba a la izquierda con relleno 12 16, en `--ink-3`: «Cargando la muestra de B…». Se quita con `load`. Sin indicador giratorio.
- Fallida (`.viewer-failed`): en lugar del marco, borde 1 px `--img-edge` y relleno 32: «La muestra de B no ha cargado.» en 600, qué falta («Falta `directions/b/screen.html` o el navegador la ha bloqueado. Debajo, su captura.»), «Abrir en otra pestaña» y la captura de la muestra si existe (F-042).

### 9.15 Notas de la dirección (`.notes`)

`<dl>` de filas de la retícula, 24 px bajo el visor y 16 px entre notas: `<dt>` en `data / text`, `--ink-2`; `<dd>` en `text / end`, a 62ch. La primera es la tesis a `--t-l`, interlineado 1,5. Solo se muestran las de la dirección del visor. En el teléfono, una columna.

### 9.16 Diálogo de elección (`dialog#choose`)

`<dialog closedby="any">` abierto con `showModal()`. Si el navegador no tiene `closedBy`, un clic fuera de su rectángulo lo cierra por script. Con una nota escrita pasa a `closedby="closerequest"`, y un clic fuera ya no la borra. `<form class="dlg">` de `min(36rem, 100vw − 32px)`, relleno 16 24 24, 16 px entre partes; fondo `--raised`, borde 1 px `--img-edge`, `::backdrop` `--scrim`, `overscroll-behavior: contain`. Título `<h1>` a `--t-xl`: «Elegir B · Instrumento». Campo «Cambios o mezcla (opcional)», área de texto de tres filas con el foco al abrir y la ayuda «Por ejemplo: con la tipografía de A. Déjalo vacío para quedarte la dirección tal cual.». Acciones a la derecha, 8 px entre sí: «Cancelar» (secundario) y «Confirmar elección» (principal). Esc, «Cancelar» y el clic fuera cierran; el foco vuelve al botón de la fila.

### 9.17 Formulario «Ninguna de las tres» (`.retry`)

`<form novalidate>` de la retícula, 48 px bajo las notas, 16 px entre filas. En `data / text`: `<h3>` «Ninguna de las tres» a `--t-m` 600 y su explicación en `--ink-2`, a 8 px. En `text / end`, a 62ch y con 16 px entre campos: «Por dónde tirar» (área de texto de tres filas, máximo 2000 caracteres, ayuda y línea de error), «Nivel de imaginación» (segmentado, Equilibrado marcado) y el botón secundario «Diseñar tres nuevas», alineado a la izquierda bajo los campos. Error descrito en 9.7.

### 9.18 Mensaje para pegar (`.decision`)

Fila de la retícula en `text / end`, a 62ch, con 8 px entre partes y 12 px arriba y 16 abajo. Sin sesión: «Esta página no está conectada a la sesión. Pega este mensaje en la conversación con Claude:» (o «La sesión ya no escucha esta página…»), un área de texto de solo lectura con el mensaje y «Copiar», que pasa a «Copiado» al copiar (con el portapapeles bloqueado, selecciona el texto). Al aparecer, la página se desplaza sin animar hasta él y el contenedor (`tabindex="-1"`) recibe el foco; un párrafo aparte `.sr-only` con `role="status"` anuncia «Mensaje listo para pegar: Elijo la dirección B (Instrumento).». Un segundo envío reemplaza el mensaje; nunca hay dos cajas. Con sesión: `.sent`, la marca de 14 px y «Enviado: dirección B, Instrumento. Claude sigue desde aquí.» en 600.

El mismo componente cierra la lista de verificación (9.31).

### 9.19 Cabecera de grupo (`.group-head`)

Fija arriba (bajo la barra en ventana estrecha), fondo `--bg`, `margin: 0 −8px`, relleno 8 8 4, `.is-stuck` con contenido debajo. `<h3>` con el nombre de la pantalla a `--t-m` 600 en `data / text`; la ruta en mono `--ink-3` en `text`, omitida cuando es «/» (F-070); «N hallazgos» en `--ink-2` en `file` (a la derecha al plegarse). En el teléfono: `auto minmax(0, 1fr) auto`. Los grupos van en el orden del recorrido, con «Toda la app» primero.

### 9.20 Línea de hallazgo (`details.f`)

`<details>` nativo con `margin-inline: −8px`; su `<summary>` (relleno 0 8, sin marcador del sistema) contiene `.f-line`, una fila de la retícula de 24 px de alto mínimo sin saltos de línea:

- `ctl`: triángulo de 10 px `--ink-3` (abierto: girado 90° y `--ink`, sin transición).
- `st` (solo en el informe final): glifo y palabra de estado (9.11).
- `sev`: glifo y palabra de gravedad.
- `id`: mono `--ink`.
- `rule`: mono `--ink-2`; si incumple más reglas, « +N» en `--ink-3` con `aria-hidden` y «, y N más» para lectores; sin regla, «sin regla» en `--ink-3`. Nunca se corta.
- `text`: título en una línea con puntos suspensivos; las comillas invertidas del dato se pintan como `<code>`.
- `file`: archivo:línea en mono; la carpeta en `--ink-3` cede primero con puntos suspensivos y el nombre con la línea, en `--ink-2`, queda entero; `title` con la ruta completa.

Estados: hover fondo `--hover`; pulsado `--press`; foco 2 px `--focus` a −2 px; abierto, la costura recorre el borde izquierdo de la línea y de todo el detalle.

Detalle (`.f-body`, fila de la retícula, relleno 8 8 24, 12 px entre partes): en `data / text`, `.f-facts` en `--ink-2` con 2 px entre líneas (tipo, «Requiere trabajo de backend» si aplica, «También incumple» a `--t-s` `--ink-3` y una regla en mono por línea); en `text`, `.f-text` a 62ch con 8 px entre párrafos (descripción; «Corrección propuesta:»; en el informe final «Qué se hizo:» para los resueltos con nota, F-063, y «Motivo:» para los aplazados; la ubicación `archivo:línea · selector` en mono). Las etiquetas van en 600 `--ink-2`. En `file`, la miniatura.

Plegado (≤ 52rem, ≤ 60rem en el final): fila 1 triángulo, [estado], gravedad, id, regla y archivo:línea a la derecha; fila 2 el título en dos líneas como mucho; el detalle se apila en `data / end`, con los datos en una línea que salta y la miniatura a 20rem. Teléfono: fila 1 gravedad, id y regla (que puede saltar de línea), y en el final el estado al final; fila 2 el título; fila 3 la ruta completa con `overflow-wrap: anywhere`.

Filtrar oculta líneas y grupos sin animar, recalcula «N hallazgos» de cada grupo y «N de M hallazgos», y escribe el fragmento. La búsqueda mira id, reglas, título, detalle, corrección, nota de resolución y archivo.

### 9.21 Miniatura de evidencia (`.f-shot`)

`<button aria-label="Ampliar captura: F-001">` con la imagen a 4:3, `object-fit: cover` arriba a la izquierda, `alt=""`, `width`/`height` reservados, `loading="lazy"`. Ancho de la columna `file` (14rem); plegada, hasta 20rem. Borde 1 px `--img-edge`, fondo `--field`, `cursor: zoom-in`. Hover: borde `--ink-3`. Foco: 2 px `--focus` a +2 px. Si el archivo no carga, la caja conserva su 4:3 con «La captura no ha cargado.» (`shotFailed`) y la ruta del archivo, y no hay botón de ampliar (F-043).

### 9.22 Visor de capturas (`dialog.lightbox`)

`<dialog closedby="any">` con `showModal()`, hasta `min(100rem, 100vw − 32px)` × `100dvh − 32px`, fondo `--raised`, borde 1 px `--img-edge`, `::backdrop` `--scrim`, en columna. Barra: relleno 8 8 8 16, el id en mono `--ink` y « · REGLA · título» en `--ink-2`, y «Cerrar» (secundario) con el foco al abrir. Cuerpo con desplazamiento propio y fondo `--bg`; la imagen a su tamaño, como mucho al ancho del diálogo, con `alt` «F-001 · título». Esc, «Cerrar» y un clic fuera cierran; el foco vuelve a la miniatura.

### 9.23 Estado vacío (`.empty`, `.missing`)

En `text / end`, relleno 32 arriba y abajo, 8 px entre partes, `--ink-2`. Tres casos distintos:

- Filtros sin resultados: «Ningún hallazgo coincide con estos filtros.» y «Quitar filtros» (secundario), que vacía filtros y búsqueda y lleva el foco al buscador.
- Auditoría sin hallazgos: «La auditoría no ha encontrado nada que señalar.», sin acción.
- Comparación sin la captura pedida: «No hay captura para esta combinación.» sobre el marco, y la captura que sí existe con su etiqueta («Después») encima.

### 9.24 Estado de carga

Las listas y el resumen salen ya completos de los datos incrustados: no hay esqueletos. Cargan tres cosas: la muestra del visor (línea «Cargando la muestra de B…» a los 200 ms, 9.14), las capturas de comparación y las miniaturas (tamaño reservado con `width`/`height`, fondo `--field` mientras llegan) y los envíos a la sesión (botón «Enviando», deshabilitado y del mismo ancho). No hay indicadores giratorios.

### 9.25 Resumen (`.summary`, informe final)

Primera sección de la columna principal, `id="summary"`. Fila de la retícula con 12 px entre filas: `<h2>` «Resumen» en `ctl / text`; los párrafos del resumen en `text / end` a 62ch, el primero a `--t-l` con interlineado 1,5 en la misma fila que el título. Las cifras del texto son las del informe; los recuentos que filtran están en el raíl.

### 9.26 Lista de cambios (`dl.changes`, informe final)

Segunda sección. Una fila de la retícula por cambio, 16 px entre cambios, sin filetes: `<dt>` con el título en 600 en `data / text`; `<dd>` con el detalle en `text / end` a 62ch. En el teléfono, una columna.

### 9.27 Bloque de comparación (`.route-block`, informe final)

Un `<section>` por pantalla en el orden del recorrido, 48 px entre bloques. Cabecera (`.ba-head`, fila de la retícula, 8 px debajo): `<h3>` con la pantalla a `--t-m` 600 en `data / text` y la ruta en mono `--ink-3` en `text` (omitida si es «/»). Controles (`.dims`, flex con 12 px entre filas y 24 entre campos, sangrado hasta la línea `data`, 12 px debajo): Tamaño (Escritorio, Móvil), Tema (Claro, Oscuro) y Estado de la pantalla (segmentado hasta cuatro estados, selección nativa con cinco o más); un control solo aparece si tiene dos valores o más. Los estados se muestran con su título en el idioma del informe («Inicial», «Menú de usuario», «Diálogo de borrado», «Sin resultados»…), nunca con su id (F-061). Cada bloque abre en Escritorio, Claro e Inicial; con `main` por debajo de 40rem, en Móvil.

El marco (`.ba`) nunca es más ancho que la captura: `max-width: calc(var(--vw) * 1px + 2px)`, donde `--vw` es el ancho del viewport capturado. Encima, «Antes» a la izquierda y «Después» a la derecha a `--t-s` `--ink-2`, 4 px sobre el marco. El marco (`.ba-view`): borde 1 px `--img-edge`, fondo `--field`, `overflow: clip`. Dentro, `.ba-scroll` de alto `--viewer-h` (70dvh en el teléfono), desplazamiento en los dos ejes, `overscroll-behavior: contain`, barra fina, con `role="region"`, `tabindex="0"` y `aria-label="Capturas de Projects"` (F-071). Las dos capturas van a la misma escala: cada imagen mide `calc(var(--w) / var(--vw) * 100%)` del marco, con `--w` su ancho en píxeles; una página que se desbordaba al capturarla sobresale y el marco se desplaza de lado.

### 9.28 Deslizador antes y después (informe final)

Las dos capturas apiladas en `.ba-canvas`; la de después recortada con `clip-path: inset(0 0 0 calc(var(--pos) * 1%))`. Encima, `.ba-track` (sin eventos de puntero), del ancho de las capturas: `inset-inline: 0 var(--sbw)`, con `--sbw` el ancho de la barra de desplazamiento del marco que mide el script.

- Control: un `<input type="range" min="0" max="100" step="2">` nativo con `aria-label="Mostrar antes o después: Projects"` y `aria-valuetext="50 %"`, que cubre el marco con 22 px de más a cada lado para que el centro de su pulgar llegue a 0 y a 100 %. Pista transparente y sin eventos de puntero; solo el pulgar los recibe: 44 px de ancho (`--hit`) por el alto del marco, transparente, `cursor: ew-resize`. Su valor pone `--pos`.
- La costura (`.ba-seam`): 2 px de `--seam` a `--pos`, de arriba abajo, con un `outline` de 1 px `--bg` como halo, para que se lea sobre capturas claras y oscuras.
- El tirador (`.ba-knob`): un cuadrado de 32 px centrado en la costura a media altura, fondo `--raised`, borde 1 px `--edge`, con el símbolo de overhaul a 18 px en `--ink`. La costura le pasa por el centro y cae en el hueco del símbolo: el medio octógono queda del lado del antes y el medio círculo del lado del después. Hover sobre el pulgar: borde `--ink-3`. Arrastrando: fondo `--sel`. Foco en el rango: anillo de 2 px `--focus` a +2 px alrededor del tirador.
- Teclado: el foco va al rango; flechas ±2, Inicio a 0, Fin a 100, nativo.
- Ratón: arrastrar la costura, o pulsar y arrastrar en cualquier punto de las capturas, mueve la costura (por script; no desde la barra de desplazamiento).
- Táctil: un dedo sobre las capturas las desplaza; la costura solo se arrastra desde la franja de 44 px; un toque sin desplazar en las capturas lleva la costura allí.
- Abre en 50 %; la posición no se guarda.

### 9.29 Lado a lado (informe final)

Mismo marco (`.ba.ba-side`, hasta `--vw` × 2 + 16 px): «Antes» y «Después» encima de cada mitad en una retícula de dos columnas con 16 px de hueco, y dentro de un solo `.ba-scroll` las dos capturas en `minmax(0, 1fr) minmax(0, 1fr)` con 16 px entre ellas, cada una recortada a su columna, de modo que se desplazan a la vez. No hay costura: entre las dos queda `--field`.

### 9.30 Tabla de comprobaciones (`table.checks`, informe final)

Un `<table>` real con `<caption class="sr-only">`, `table-layout: fixed`, `border-collapse: collapse`, a todo el ancho. `<colgroup>`: la primera columna mide `--lead-w` (así «Antes» empieza en la línea de texto), Antes y Después 9rem cada una, Nota el resto. Cabecera: 24 px de alto, `--t-s` `--ink-3`. Filas de `--control` (32 px; 44 con táctil), sin filetes ni rayado, relleno derecho 12 px. `<th scope="row">` en 400 `--ink`, sangrado hasta la línea `data`. Antes y Después llevan el glifo de estado (Correcto, Falla, No ejecutado); Nota en `--ink-2`. Los nombres de comprobación conocidos van traducidos: Build, Tests de humo, Lint, Tests unitarios (F-068).

En el teléfono (`main` ≤ 34rem; guía responsive-table) cada fila es un bloque con 8 px arriba y abajo: el nombre en 600; Antes y Después en una línea, cada uno con su etiqueta inyectada (`content: var(--label-before) ":"`, en `--ink-3`, las etiquetas como propiedades personalizadas en la tabla); la nota debajo si la hay. `<thead>` y `<colgroup>` se ocultan. Nada se desplaza de lado (F-032).

### 9.31 Punto de verificación (`ol.checklist > li.ck`, informe final)

Cada punto es una fila de la retícula, alineada arriba, con 2 px arriba y abajo y 8 px entre filas internas:

- En `text`: la instrucción (`.ck-text`, `id` propio), a 62ch, centrada en la altura de una fila de 24 px. `--ink-2` cuando la respuesta es «Funciona».
- En `file`: la pantalla del punto en `--ink-3` (vacía si no tiene). Al plegarse baja bajo la instrucción.
- En `data / text`: `.ck-answers`, un `role="radiogroup"` con `aria-labelledby` hacia la instrucción y dos `label.choice`: «Funciona» y «Falla», 16 px entre ellas.
- Con «Falla» marcada aparece debajo, en `text / end`, el campo «Qué has visto (opcional)», un área de texto de dos filas, con 8 px debajo (F-062).
- Las respuestas y las notas se guardan en `localStorage` con la clave `overhaul-checklist:<proyecto>:<fecha>` y sobreviven a una recarga.
- Debajo de la lista, 16 px más abajo y en cuanto haya una respuesta, el mensaje para pegar (9.18) con «Mensaje para Claude con lo que has comprobado:», el texto («Tu verificación de ProjectHub: 2 de 9 funcionan y 1 falla.» y una línea «Falla: …» por punto, con su nota) y «Copiar».

### 9.32 Línea de progreso (`.progress-line`, informe final)

Fila de la retícula entre la cabecera de «Tu verificación» y la lista, 12 px debajo. En `data / text`, un `<progress max="9" value="3">` nativo con estilo propio (guía progress): `appearance: none`, 4 px de alto, sin borde, pista `--glyph-off`, valor `--ink`, esquinas rectas, sin transición. En `text / end`, el recuento con `role="status"`: «3 de 9 comprobados · 2 funcionan · 1 falla», con las cifras en mono `--ink` y el resto en `--ink-2`; sin respuestas, «0 de 9 comprobados». En el teléfono, una columna. El recuento de la sección en el raíl es «3/9».

### No se usan

- **Tarjeta:** ningún bloque va en una caja; las regiones se separan por espacio y retícula.
- **Insignia o etiqueta de color:** gravedad y estado son glifo y palabra (9.10, 9.11).
- **Aviso emergente (toast):** las confirmaciones se dicen donde ocurrió la acción («Copiado», «Enviado», el mensaje para pegar) y se anuncian con `role="status"`.
- **Ayuda flotante (tooltip):** no hay botones solo con icono; la ruta completa de un archivo cortado va en `title` y entera en el detalle.
- **Menú o desplegable hecho a mano:** filtros como listas en el raíl; cinco opciones o más, selección nativa (9.8).
- **Pestañas:** las vistas y modos son controles segmentados (9.6).
- **Interruptor:** ninguna opción se aplica sola; las respuestas de verificación son radios.

## 10. Voz

El informe habla como una herramienta que entrega un resultado: frases cortas que empiezan por el dato, verbos concretos, sin exclamaciones ni saludos. Una frase de interfaz no pasa de 25 palabras.

**Términos.** Un concepto, un nombre:

| Término | No |
|---|---|
| hallazgo | problema, issue, incidencia |
| dirección (A · Libro mayor) | propuesta, opción, tema |
| muestra (la pantalla clave o la hoja de sistema de una dirección) | demo, preview, ejemplo |
| pantalla (Dashboard, Projects) | página, ruta, vista |
| Estado de la pantalla (Inicial, Menú de usuario) | estado de la página, el id `user-menu` |
| regla (FE-03) | criterio, norma |
| captura | screenshot, imagen |
| comprobación (Build, Tests de humo) | check, test a secas |
| Tu verificación, punto | checklist, tarea |
| Informe final | Antes y después, que es el nombre de una sección (F-069) |
| Resuelto, Abierto, Aplazado, Se deja como está | Done, pendiente, cerrado |

**Acciones** con su verbo y su objeto: «Elegir esta dirección», «Confirmar elección», «Diseñar tres nuevas», «Copiar», «Quitar filtros», «Abrir en otra pestaña», «Cerrar», «Secciones y filtros». Nunca «Sí», «No», «Aceptar» ni «OK».

**Errores** dicen qué falta y qué hacer: «Escribe por dónde deben ir las direcciones nuevas.»; «La muestra de B no ha cargado. Falta `directions/b/screen.html` o el navegador la ha bloqueado. Debajo, su captura.».

**Vacíos y esperas** dicen qué pasa sin adornos: «Ningún hallazgo coincide con estos filtros.» con «Quitar filtros»; «La auditoría no ha encontrado nada que señalar.»; «No hay captura para esta combinación.»; «Cargando la muestra de B…».

**Recuentos y fechas** con las formas del idioma: «1 hallazgo», «12 de 265 hallazgos», «3 de 9 comprobados»; fechas con `Intl` («24 nov 2026») y `<time datetime>`. Ningún mensaje se arma pegando trozos sin plural.

**Textos nuevos.** Cada uno lleva su clave en `labels.es.json` y `labels.en.json`:

| Clave | es | en |
|---|---|---|
| `titleFinal` (cambia) | Informe final | Final report |
| `route` (cambia) | Pantalla | Screen |
| `state` (cambia) | Estado de la pantalla | Screen state |
| `skipDirections` | Saltar a las direcciones | Skip to the directions |
| `skipFindings` | Saltar a los hallazgos | Skip to the findings |
| `sectionsAndFilters` | Secciones y filtros | Sections and filters |
| `filterFindings` | Filtrar hallazgos | Filter findings |
| `searchPlaceholder` | Id, regla, texto o archivo | Id, rule, text or file |
| `noRule` | sin regla | no rule |
| `andMore` | , y {n} más | , and {n} more |
| `whatWasDone` | Qué se hizo | What was done |
| `loadingSample` | Cargando la muestra de {letter}… | Loading sample {letter}… |
| `sampleFailed` | La muestra de {letter} no ha cargado. | Sample {letter} did not load. |
| `checklistIntro` (cambia) | Prueba cada punto en la app y di si funciona o falla. Lo que falla, con lo que hayas visto, va en un mensaje para Claude. | Try each item in the app and say whether it works or fails. What fails, with what you saw, goes into a message for Claude. |
| `works` | Funciona | Works |
| `checklistNote` | Qué has visto (opcional) | What you saw (optional) |
| `checklistMessage` | Mensaje para Claude con lo que has comprobado: | Message for Claude with what you checked: |
| `checklistWorks` | funcionan | work |
| `checklistFails` | falla / fallan | fails / fail |
| `shotFailed` | La captura no ha cargado. | The screenshot did not load. |
| `viewScreen` (cambia) | Pantalla | Screen |
| `levelBold` (cambia) | Audaz | Bold |
| `directionOnView` | Dirección en el visor | Direction on view |
| `thesis` | Tesis | Thesis |
| `sampleFailedWhy` | Falta {path} o el navegador la ha bloqueado. | {path} is missing or the browser blocked it. |
| `sampleShotBelow` | Debajo, su captura. | Its screenshot is below. |
| `sampleShot` | Captura de la muestra {letter}, {name} | Screenshot of sample {letter}, {name} |
| `sentBefore` | el aviso de que la sesión ya había recibido una decisión (respuesta 409) | the notice that the session had already received a decision (409 reply) |
| `readyToPaste` | Mensaje listo para pegar: {message} | Message ready to paste: {message} |
| `charLimit` | Hasta {max} caracteres. | Up to {max} characters. |
| `charCount` | {n} de {max} caracteres | {n} of {max} characters |
| `charOver` | Tiene {n} caracteres y el máximo es {max}. Acórtalo. | It has {n} characters and the maximum is {max}. Shorten it. |
| `stateTitles` | títulos de cada estado de captura, en el manifiesto | titles of each capture state, in the manifest |

## 11. Desviaciones

Reglas del manual que este diseño incumple a propósito. Auditores y verificadores no las señalan.

- **BTN-12, PAGE-10, MODAL-11, MENU-04, CHK-07, TOAST-09, LIST-09.** No hay transición de salida en el hover ni animación de entrada o salida en diálogos, cajón, casillas ni listas. La dirección no tiene movimiento: todo cambio de estado es inmediato, porque el informe se lee como la salida de una herramienta y lo que se abre parte siempre de donde se pulsó.
- **MODAL-13.** Los diálogos no llevan sombra; su altura se dice con `--raised`, un filo de 1 px y la cortina. Ningún elemento de la dirección lleva sombra.
- **SLOP-11.** La costura es una línea de color en el borde izquierdo de filas y de hallazgos abiertos. No decora tarjetas ni avisos: marca el elemento en uso y es la línea del deslizador, la marca de la dirección.
- **NAV-14.** En el teléfono las secciones no quedan a la vista en la barra: van en el cajón junto a los filtros, porque secciones y filtros forman un solo raíl y la barra conserva el nombre del proyecto y una sola acción.
- **BTN-24.** Elementos del raíl, líneas de hallazgo y filas de dirección son contiguos, sin 8 px entre ellos, como los elementos de una lista o un menú (MENU-01, NAV-07). Con puntero táctil cada uno mide 44 px de alto.
- **FOLD-05.** El detalle de cada hallazgo está plegado en su `<details>`. La línea ya dice gravedad, id, regla, título y archivo:línea; con los 265 detalles abiertos la página medía 90.885 px (F-078).
- **TABLE-01.** La tabla de comprobaciones no tiene cabecera fija: tiene de una a una docena de filas y nunca pasa de una pantalla, y en el teléfono se apila en lugar de desplazarse de lado.

## Referencia

- `.overhaul/directions/c/tokens.css`: las fichas, en oscuro, claro y táctil.
- `.overhaul/directions/c/screen.html`: la pantalla clave, el informe de hallazgos con direcciones y la puerta abierta, con los 265 hallazgos de la muestra.
- `.overhaul/directions/c/system.html`: la hoja de sistema, con cada componente de los dos informes en sus variantes y estados, el informe final incluido.

El CSS de esos tres archivos es la especificación exacta de cada componente: los implementadores copian sus valores y sus selectores en lugar de aproximarlos. Lo que este documento dice manda; si un archivo de muestra lo contradice, se corrige la muestra.

## Enmiendas durante la implementación

- **Límite de texto (9.7, 9.16, 9.17).** Los dos cuadros de texto no llevan `maxlength`: la línea bajo el campo dice «Hasta 2000 caracteres.», muestra el recuento desde 1.500 y, pasado el límite, el error «Tiene N caracteres y el máximo es 2000. Acórtalo.» (F-085).
- **Nota del diálogo de elección (9.16).** El ejemplo de la pista nombra otra letra que la elegida («con la tipografía de B» al elegir A, F-081). Una nota escrita para una dirección se guarda para ella al cerrar el diálogo y no aparece al elegir otra (F-080). Esc cierra el diálogo; un clic fuera no lo cierra mientras haya nota (F-050).
- **Etiquetas.** «Pantalla clave» pasa a «Pantalla» (F-025) e «Imaginativo» a «Audaz» (F-028).
- **Tabla de comprobaciones (9.30).** Se apila cuando la columna principal mide 56rem o menos, no solo en el teléfono; las filas apiladas empiezan en la línea de datos y solo en el teléfono, a 34rem, empiezan en el borde (F-032).
- **Tu verificación (9.31, 9.32).** El recuento dice «3 de 9 verificados», y el mensaje se presenta con «Mensaje para Claude con lo que has verificado:» (F-026). Las claves de sus textos están en los dos archivos de etiquetas: `works`, `fails`, `checklistNote`, `checklistMessage`, `checklistWorks`, `checklistWorksOne`, `checklistFails`, `checklistFailsOne`, `msgChecklist`, `msgChecklistFail`, `msgChecklistNote`, `andWord`.
- **Fragmento (9.2, 9.14, 9.27).** Además de la dirección y los filtros, el fragmento guarda `view=system` para el visor, `compare=side` para la comparación y `ba-<pantalla>=<tamaño>.<tema>.<estado>` por bloque (F-012). Quien escribe el fragmento avisa a los enlaces de filtro del raíl, que conservan esos parámetros.
- **Bloque de comparación (9.27).** Su cabecera es la cabecera de pantalla compartida (`.group-head`). El estado de la pantalla se nombra con el título que el manifiesto de captura le da (`states[].title`) y, si no lo tiene, con su id en forma legible; lo mismo vale para una pantalla sin título (F-061).
- **Otras claves nuevas.** `shotsOf`, `shotOf`, `checksCaption`, `checkBuild`, `checkSmoke`, `checkLint`, `checkUnit`.
