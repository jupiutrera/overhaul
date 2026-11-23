# Reglas de UI/UX para apps web

Los valores numéricos son heurísticas de partida, no leyes; lo que importa son las relaciones entre ellos. Las reglas están agrupadas por componente y se repiten allí donde aplican, para poder revisar cada componente por separado.

## Índice

1. [Anti-slop](#1-anti-slop)
2. [Botones](#2-botones)
3. [Inputs y campos de texto](#3-inputs-y-campos-de-texto)
4. [Formularios (conjunto)](#4-formularios-conjunto)
5. [Checkbox, radio y switch](#5-checkbox-radio-y-switch)
6. [Menús, dropdowns y selects](#6-menús-dropdowns-y-selects)
7. [Modales y diálogos](#7-modales-y-diálogos)
8. [Tooltips y popovers](#8-tooltips-y-popovers)
9. [Toasts, alertas y mensajes inline](#9-toasts-alertas-y-mensajes-inline)
10. [Cards y contenedores](#10-cards-y-contenedores)
11. [Tablas](#11-tablas)
12. [Listas](#12-listas)
13. [Navegación](#13-navegación-sidebar-tabs-migas-de-pan)
14. [Cabecera y barras sticky](#14-cabecera-y-barras-sticky)
15. [Imágenes, avatares y medios](#15-imágenes-avatares-y-medios)
16. [Iconos](#16-iconos)
17. [Badges, chips y tags](#17-badges-chips-y-tags)
18. [Carga: skeleton, spinner y progreso](#18-carga-skeleton-spinner-y-progreso)
19. [Estados vacíos](#19-estados-vacíos)
20. [Búsqueda y filtros](#20-búsqueda-y-filtros)
21. [Texto: titulares, párrafos y enlaces](#21-texto-titulares-párrafos-y-enlaces)
22. [Ajustes](#22-ajustes)
23. [Página y layout global](#23-página-y-layout-global)
24. [Modo oscuro](#24-modo-oscuro-transversal)

---

## 1. Anti-slop

Reglas para que la interfaz no parezca generada por defecto, sin decisiones detrás. El criterio común: cada elemento visual debe poder justificarse por su función; si la respuesta es "porque venía así" o "porque queda moderno", sobra.

### Color y efectos

- Nada de degradados morado→azul (ni rosa→naranja) como identidad por defecto.
- Nada de texto con degradado en titulares.
- No usar la paleta de la librería sin tocar (el índigo/violeta por defecto de Tailwind o shadcn): elige y ajusta tus colores.
- Nada de glassmorphism o `backdrop-filter` sin una función real (contenido que pasa por debajo).
- Nada de resplandores de neón, bordes brillantes ni sombras de colores.
- Nada de fondos decorativos: manchas difuminadas, rejillas de puntos, partículas, auroras.
- El modo oscuro con acentos de neón no es una identidad; es el valor por defecto de todas las demos.
- No teñir de color cada bloque: los fondos de color se reservan para estados con significado.

### Forma y estructura

- No meter todo en cards; una card agrupa algo que es una unidad, no cada párrafo.
- Nunca cards dentro de cards.
- Nada de borde izquierdo de color como adorno en cards y avisos.
- No aplicar el mismo radio grande a todo; el radio sigue la escala y la regla de anidado.
- No aplicar sombra a todo: si todo flota, nada flota.
- No centrar todo: las apps se leen alineadas a la izquierda.
- No recurrir siempre a la rejilla simétrica de tres columnas con icono, título y dos líneas.
- No dar el mismo peso visual a todo: decide qué es lo primero que debe verse.
- Densidad de herramienta, no de landing: en una app no van paddings ni tipografías de página de marketing.
- No hacer un dashboard de tarjetas KPI y gráficos si nadie toma decisiones con ellos.

### Iconos y adornos

- Nada de emojis como iconos ni en títulos, botones o etiquetas.
- No poner un icono a cada título, cada ítem y cada card "para que no quede vacío".
- Nada de icono dentro de un cuadrado redondeado de color encima de cada título.
- Nada de destellos (✨) ni degradados para señalar que algo "lleva IA".
- Nada de badges "Nuevo", "Pro" o "Beta" decorativos.
- Nada de puntos de estado de colores que no reflejan un estado real.
- No mezclar familias de iconos ni grosores de trazo.
- Nada de ilustraciones genéricas de stock en estados vacíos.

### Animación

- No hacer `scale(1.05)` ni levantar la card en cada hover.
- No animar la aparición de cada sección al hacer scroll.
- Nada de rebotes ni muelles exagerados en interfaz de trabajo.
- Nada de animaciones de entrada en contenido que el usuario ve cien veces al día.
- Nada de contadores que suben desde cero ni barras que se llenan solas para impresionar.
- Si una animación no explica de dónde viene o a dónde va algo, se quita.

### Texto

- Nada de frases de marketing vacías: "potencia tu flujo de trabajo", "sin fricciones", "lleva tu productividad al siguiente nivel".
- Nada de subtítulos que repiten el título con más palabras.
- Nada de texto de ayuda que repite la etiqueta ("Nombre: introduce tu nombre").
- Nada de saludos de relleno ("¡Bienvenido de nuevo! 👋") ocupando la mejor zona de la pantalla.
- Nada de "¡Ups! Algo ha salido mal": di qué ha fallado y qué hacer.
- Nada de exclamaciones ni tono entusiasta en mensajes de sistema.
- Mayúscula solo en la primera palabra, no En Cada Palabra Del Título.
- Verbos concretos y cifras reales en lugar de adjetivos ("Exporta 3 informes", no "Gestión avanzada de informes").
- Un mismo concepto se llama igual en toda la app.
- Nada de lorem ipsum, métricas inventadas ("+10.000 usuarios") ni testimonios falsos.

### Contenido y alcance

- Diseña con datos reales: nombres largos, cifras grandes, listas vacías, listas de 500 elementos, errores.
- No añadir funciones, ajustes o conmutadores que nadie ha pedido para que la pantalla parezca completa.
- No añadir secciones de relleno (estadísticas, actividad reciente, consejos) para ocupar espacio.
- No duplicar la misma acción en tres sitios de la pantalla.
- Cada pantalla responde a una pregunta o permite una tarea; si no sabes cuál, falta diseño, no decoración.
- Toma al menos una decisión propia y sostenla en toda la app (tipografía, color, densidad): la coherencia de un criterio distingue más que cualquier efecto.
- Elige la tipografía a propósito; usar la que viene por defecto es válido solo si es una decisión.

---

## 2. Botones

- En cada pantalla hay una sola acción primaria.
- La etiqueta nombra la acción ("Eliminar proyecto"), nunca "Sí / No / OK".
- Padding horizontal ≈ 2× el vertical.
- Con icono, reduce un poco el padding del lado del icono.
- Misma altura que los inputs adyacentes (escala 32/36/40 px).
- Un botón sin borde junto a uno con borde lleva borde transparente para medir lo mismo.
- Los estados no alteran el tamaño: usa `outline` o `box-shadow`, no añadas borde ni cambies el `font-weight`.
- El ancho no cambia al pasar a "cargando".
- Se desactiva tras el primer clic para evitar envíos dobles.
- Responde visualmente en menos de 100 ms (estado pulsado).
- Hover y active se derivan del color base (±4–8 % de luminosidad con `oklch` o `color-mix`).
- Los estilos de hover van dentro de `@media (hover: hover)`, con entrada instantánea y salida con transición.
- Usa `:focus-visible`, y el anillo de foco sigue el radio del botón más su `outline-offset`.
- Área táctil mínima de 44×44 px, ampliada con pseudo-elemento si el botón es pequeño.
- `cursor: pointer` y `user-select: none`.
- Deshabilitado no es solo opacidad, y debe poder explicarse por qué; en "Enviar", mejor dejar pulsar y mostrar qué falta.
- Los de solo icono llevan `aria-label` y tooltip.
- Los destructivos van separados físicamente de los habituales y nunca reciben el foco por defecto.
- El rojo se reserva para los destructivos.
- Radio de píldora con `9999px`, no `50%`.
- Radio coherente con el resto de elementos de su nivel y proporcional a su tamaño.

## 3. Inputs y campos de texto

- Etiqueta siempre visible; el placeholder no es una etiqueta.
- La etiqueta va más cerca de su campo que del campo anterior.
- 16 px o más en móvil para evitar el zoom de iOS.
- Misma altura que los botones adyacentes.
- El ancho sugiere la longitud esperada (el código postal es corto).
- Tipo de input y `autocomplete` correctos (teclado numérico, email, gestores de contraseñas).
- Permitir pegar siempre, también en contraseñas y códigos.
- Aceptar formatos flexibles (espacios en teléfonos, IBAN) y normalizar por detrás.
- Validar al salir del campo, no mientras se escribe ni solo al enviar.
- Error junto al campo, diciendo qué pasa y cómo arreglarlo.
- Reservar el espacio del mensaje de error o ayuda para que no desplace el layout.
- El error no se comunica solo con color: añade icono o texto.
- El borde de error o foco no cambia el tamaño (`outline` o `box-shadow`).
- `:focus-visible` con anillo que sigue el radio.
- Bordes semitransparentes para que funcionen sobre cualquier fondo.
- Deshabilitado no es solo opacidad.
- Radio interior = radio exterior − padding si lleva elementos anidados (botón dentro del input, chips).

## 4. Formularios (conjunto)

- El espacio dentro de un grupo de campos es menor que entre grupos.
- No borrar nunca lo escrito tras un error.
- Avisar antes de salir con cambios sin guardar.
- No deshabilitar "Enviar" sin explicación.
- Desactivar el envío tras el primer clic.
- En formularios largos, barra de acciones sticky abajo.
- Una sola acción primaria.
- Confirmar el éxito de forma discreta y el error de forma persistente.
- Elegir como valor por defecto el más seguro y el más común.
- Orden de tabulación lógico.

## 5. Checkbox, radio y switch

- Un clic en la etiqueta activa el control; mejor aún, toda la fila.
- Área táctil de 44×44 px mediante pseudo-elemento.
- `cursor: pointer` y `user-select: none` en la etiqueta.
- `:focus-visible` visible.
- El estado no se comunica solo con color (marca, posición del switch).
- El valor por defecto es el más seguro.
- Animación de 150–250 ms, solo con `transform` y `opacity`.
- El switch aplica el cambio al instante; si requiere "Guardar", usa checkbox.

## 6. Menús, dropdowns y selects

- Padding en vez de margin entre ítems, para no dejar zonas muertas sin clic.
- `transform-origin` en el botón que lo abre.
- Entra desde escala 0,9–0,95 con opacidad, nunca desde 0.
- `ease-out` al entrar, `ease-in` al salir, y la salida más rápida.
- Se recoloca al chocar con el borde del viewport.
- Submenús con "triángulo seguro" para que no se cierren al mover el ratón en diagonal.
- Se cierra con Esc y clic fuera.
- Navegable con teclado, sin animación en la navegación por teclado.
- Los ítems destructivos van separados, al final, y en rojo.
- Los iconos no universales van acompañados de texto.
- Radio interior del ítem = radio del menú − padding.
- Sombras superpuestas y suaves, o anillo de 1 px a baja opacidad en lugar de borde sólido.
- En modo oscuro, superficie más clara en lugar de sombra.
- `z-index` de la escala de tokens.
- `overscroll-behavior: contain` si tiene scroll.

## 7. Modales y diálogos

- Se cierran con Esc y clic fuera, salvo que haya datos sin guardar.
- No apilar un modal sobre otro.
- Ancho máximo de 480–600 px en formularios.
- `overscroll-behavior: contain`.
- Reservar el hueco de la barra de scroll (`scrollbar-gutter: stable`) para que el fondo no salte al abrirse.
- Botones con el nombre de la acción.
- El foco inicial nunca va en el botón destructivo.
- La confirmación se reserva para lo irreversible; en el resto, deshacer. Confirmar siempre genera ceguera al diálogo.
- En borrados graves, pedir que se escriba el nombre del recurso.
- Una sola acción primaria.
- Entra desde escala 0,9–0,95 con opacidad, en 150–250 ms, con la salida más rápida.
- Radio interior = radio exterior − padding para el contenido anidado.
- Elevación máxima: más blur y offset, menos opacidad.
- `100dvh` y `env(safe-area-inset-*)` si ocupa toda la pantalla en móvil.
- El foco queda atrapado dentro y vuelve al disparador al cerrar.

## 8. Tooltips y popovers

- 300–500 ms de retardo al entrar y 0 al salir; los siguientes, inmediatos.
- Se recolocan al chocar con el viewport.
- `transform-origin` en el elemento disparador.
- No esconden acciones ni información crítica (el hover no existe en táctil).
- Obligatorios en botones de solo icono.
- Muestran el texto completo de lo truncado y la fecha absoluta de las relativas.
- El popover se cierra con Esc y clic fuera.
- `z-index` de la escala de tokens.

## 9. Toasts, alertas y mensajes inline

- Los errores importantes no van en toasts que desaparecen.
- El éxito se comunica de forma discreta y el error de forma persistente.
- Ofrecen "Deshacer" tras acciones destructivas reversibles (unos 10 s).
- No se insertan encima de lo que el usuario está leyendo o a punto de pulsar.
- Los mensajes inline tienen el espacio reservado para no desplazar el texto.
- Los colores semánticos no se reutilizan, y siempre van con icono o texto.
- El mensaje dice qué pasa y cómo arreglarlo.
- `env(safe-area-inset-*)` en móvil.
- Entrada con `ease-out` y salida más rápida.

## 10. Cards y contenedores

- Radio interior = radio exterior − padding (si da ≤ 0, esquina recta).
- Las cards del mismo nivel llevan el mismo radio.
- El padding de la card es mayor o igual que el gap entre sus hijos.
- El espacio dentro de un grupo es menor que entre grupos.
- Antes de una línea divisoria, prueba con más espacio.
- Sombras superpuestas y suaves, con una sola fuente de luz y teñidas con el tono del fondo.
- A más elevación, más offset y blur y menos opacidad (blur ≈ 2× el offset).
- No combines sombra con borde sólido oscuro: usa un anillo de 1 px (`0 0 0 1px`) a baja opacidad.
- Bordes semitransparentes.
- En modo oscuro, la elevación se expresa con una superficie más clara.
- Si toda la card es clicable: `cursor: pointer`, hover solo en `@media (hover: hover)` y foco visible.
- El hover no cambia el tamaño.
- Las imágenes llevan `aspect-ratio` y `object-fit: cover`.
- `isolation: isolate` para no filtrar `z-index`.
- Container queries para adaptar su contenido.

## 11. Tablas

- Cabecera sticky, y primera columna sticky con scroll horizontal.
- Fila de 40–48 px en modo cómodo y 32 px en compacto.
- Líneas horizontales finas o cebra, no ambas, y sin líneas verticales.
- Texto a la izquierda, números a la derecha, y la cabecera alineada igual que su columna.
- Números tabulares (`font-variant-numeric: tabular-nums`).
- Unidades en la cabecera, no en cada celda.
- Las acciones de fila van siempre en la misma columna y no aparecen solo en hover.
- Las acciones destructivas de fila van separadas de las habituales.
- Truncado con elipsis y acceso al texto completo.
- Fechas absolutas, al menos en tooltip, junto a las relativas.
- Skeleton con las dimensiones reales de las filas.
- Estado vacío diseñado.
- Filtros, orden y página se reflejan en la URL.
- Scroll y filtros se conservan al volver de un detalle.
- `overscroll-behavior: contain` si tiene scroll propio.

## 12. Listas

- Padding en vez de margin entre ítems.
- Toda la fila es clicable si lleva a un detalle.
- El espacio dentro de un ítem es menor que entre ítems.
- Truncado con `min-width: 0` en el hijo flex.
- Skeleton con dimensiones reales.
- Estado vacío diseñado.
- No insertar ítems encima de lo que el usuario está leyendo.
- La posición de scroll se conserva al volver.
- Stagger de entrada de 20–50 ms como máximo.
- Borrado con deshacer o papelera.

## 13. Navegación (sidebar, tabs, migas de pan)

- Indica siempre dónde está el usuario (ítem activo, migas de pan).
- El ítem activo no se marca solo con color.
- La pestaña activa no cambia el `font-weight` sin reservar el ancho.
- El estado se refleja en la URL (filtros, pestañas, página) y "atrás" funciona.
- La misma acción tiene el mismo nombre, icono y posición en toda la app.
- Los iconos no universales van con texto.
- Padding en vez de margin entre ítems.
- `:focus-visible` y orden de tabulación lógico.
- Área táctil de 44×44 px.
- El `<title>` refleja la vista actual.
- `z-index` de la escala de tokens.

## 14. Cabecera y barras sticky

- `scroll-margin-top` igual a su altura para los anclajes.
- `env(safe-area-inset-*)` para notch y barras del sistema.
- `z-index` de la escala de tokens.
- Altura fija, para que no provoque saltos al cargar.
- Sombra o borde solo cuando hay contenido desplazado debajo.
- La barra de acciones va sticky abajo en formularios largos.

## 15. Imágenes, avatares y medios

- Reservar siempre ancho y alto, o `aspect-ratio`.
- `object-fit: cover`.
- Borde interior de 1 px al 10 % para que las claras no se fundan con el fondo.
- Los avatares solapados llevan un anillo del color del fondo.
- El texto sobre imagen lleva degradado o velo detrás.
- El radio es coherente con su contenedor (interior = exterior − padding).
- Texto alternativo.

## 16. Iconos

- Bájales un punto de contraste respecto al texto, porque pesan más visualmente.
- Centrado óptico, no matemático (un "play" va algo desplazado a la derecha).
- Los no universales van con texto.
- Si son el único contenido de un botón: `aria-label`, tooltip y área táctil de 44×44 px.
- Mismo grosor de trazo y estilo en toda la app.
- El mismo icono significa siempre la misma acción.
- No comunican estado solo con color.

## 17. Badges, chips y tags

- Radio de píldora con `9999px`.
- Mínimo 12 px de texto.
- Mayúsculas solo si son cortas y con tracking positivo (+0,04 a +0,08em).
- Los colores semánticos no se reutilizan, y siempre van con texto.
- Números tabulares en contadores.
- Si se pueden eliminar, la "x" tiene área táctil ampliada.
- En modo oscuro, colores desaturados.

## 18. Carga: skeleton, spinner y progreso

- Skeleton con las dimensiones reales del contenido, no spinners que luego empujan todo.
- No mostrar spinner antes de ~200 ms; si aparece, mantenerlo al menos ~400 ms para que no parpadee.
- Barra de progreso si la espera es larga y medible; spinner solo en esperas cortas.
- UI optimista en lo que casi nunca falla.
- El botón en carga conserva su ancho.
- Respetar `prefers-reduced-motion`.

## 19. Estados vacíos

- Explican qué va ahí y ofrecen la primera acción.
- Una sola acción primaria.
- Texto centrado solo si son 2–3 líneas.
- Se distinguen "sin datos", "sin resultados del filtro" y "error".

## 20. Búsqueda y filtros

- Debounce de 200–300 ms.
- El estado se refleja en la URL.
- Se conservan al volver de un detalle.
- Skeleton o resultados anteriores atenuados en lugar de un salto de layout.
- Estado vacío propio de "sin resultados", con opción de limpiar filtros.
- Input a 16 px o más en móvil.

## 21. Texto: titulares, párrafos y enlaces

- Ancho de lectura de 45–75 caracteres (`max-width: 65ch`).
- Interlineado inverso al tamaño: 1,4–1,6 en cuerpo y 1,1–1,25 en titulares.
- Tracking negativo en titulares grandes (−0,01 a −0,03em) y positivo en mayúsculas pequeñas.
- El titular va más cerca de lo que encabeza que de lo anterior (margen superior > inferior).
- `text-wrap: balance` en titulares y `pretty` en párrafos.
- La jerarquía se marca con peso y color antes que con tamaño; bastan 2–3 colores de texto.
- Escala con ratio fijo y como máximo 2 familias.
- Mínimo 12 px, cuerpo de 14–16 px y pesos de 400 o más.
- Texto alineado a la izquierda, nunca justificado.
- Tamaños en `rem` y fluidos con `clamp()`; bordes en `px`.
- Contraste mínimo de 4,5:1, sin llegar a negro puro sobre blanco puro.
- Los enlaces en párrafo van subrayados; el color solo no basta.
- Fechas absolutas junto a las relativas ("hace 3 h").

## 22. Ajustes

- Reservar una "danger zone" al final, separada del resto.
- Confirmación en lo irreversible, escribiendo el nombre del recurso en lo grave.
- Borrado lógico o papelera con periodo de recuperación.
- Valores por defecto seguros.
- El switch es de efecto inmediato; si no lo es, aviso de cambios sin guardar.
- El éxito al guardar se comunica de forma discreta y el error de forma persistente.

## 23. Página y layout global

- Escala de espaciado fija (4/8 px), sin valores sueltos.
- Ancho máximo del contenido de 1200–1440 px; no estires a pantalla completa.
- `100dvh` en lugar de `100vh` en móvil.
- `scrollbar-gutter: stable`.
- Breakpoints según el contenido, no según dispositivos.
- Proporción de color 60/30/10 (neutro, secundario, acento), con un solo acento reservado a lo interactivo.
- Grises teñidos hacia el tono de la marca, no gris puro.
- Escala de `z-index` con tokens; nada de 9999.
- Respetar `prefers-reduced-motion` y el tamaño de fuente del sistema.
- Animaciones de 150–250 ms, solo con `transform` y `opacity`, y nunca `transition: all`.
- Foco de teclado visible y en orden lógico en toda la app.
- No comunicar nada solo con color.

## 24. Modo oscuro (transversal)

- Rediseña la paleta, no la inviertas.
- La elevación se expresa con superficies más claras, no con sombras.
- Acentos desaturados, porque vibran sobre fondo oscuro.
- Texto con un punto menos de peso o de contraste.
- Desactiva las transiciones al cambiar de tema.
- Declara `color-scheme` para que scrollbars y controles nativos acompañen.
