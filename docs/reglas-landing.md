# Reglas de UI/UX para landings y webs de marketing

Borrador para revisar. Sigue el formato de [reglas-ui-ux-web.md](reglas-ui-ux-web.md): los valores numéricos son heurísticas de partida y las reglas se agrupan por parte de la página.

Quien llega a una landing no conoce el producto y decide en segundos si sigue leyendo. Por eso aquí valen tamaños, aire y movimiento que en una app sobran.

El texto de la landing sigue además [reglas-texto.md](reglas-texto.md).

## Índice

0. [Qué se hereda de las reglas de app](#0-qué-se-hereda-de-las-reglas-de-app)
1. [Hero](#1-hero)
2. [Secciones y ritmo](#2-secciones-y-ritmo)
3. [Tipografía](#3-tipografía)
4. [Llamadas a la acción y conversión](#4-llamadas-a-la-acción-y-conversión)
5. [Imágenes y medios](#5-imágenes-y-medios)
6. [Movimiento](#6-movimiento)
7. [Navegación y pie](#7-navegación-y-pie)
8. [Texto y prueba social](#8-texto-y-prueba-social)
9. [Rendimiento y técnica](#9-rendimiento-y-técnica)

---

## 0. Qué se hereda de las reglas de app

- Se aplican enteras: botones (§2), inputs (§3), formularios (§4), imágenes (§15), iconos (§16), modo oscuro (§24).
- Se aplican salvo lo que este documento cambia: texto (§21) y página (§23).
- El anti-slop (§1) se aplica entero con cuatro excepciones:
  - "No centrar todo" se relaja en el hero y en bloques cortos.
  - "Densidad de herramienta, no de landing" no aplica.
  - "No animar la aparición de cada sección al hacer scroll" se sustituye por las reglas de movimiento de este documento.
  - "No hacer un dashboard de tarjetas KPI" no aplica.
- No aplican las secciones de componentes de app que la landing no tenga (tablas, ajustes, etc.).

## 1. Hero

- El primer viewport dice qué es el producto, para quién es y qué hacer a continuación, sin hacer scroll.
- Un solo titular, y la frase concreta gana a la ingeniosa ("Facturas para autónomos en 2 minutos", no "Reinventa tu negocio").
- Una sola acción primaria; si hay secundaria, se ve claramente secundaria (enlace o botón sin relleno).
- Muestra el producto real (captura, demo, vídeo), no una ilustración abstracta.
- El hero no ocupa toda la altura a la fuerza: asoma el inicio de la sección siguiente para invitar al scroll.
- El titular cabe en 2–3 líneas en escritorio y en 4 como mucho en móvil.
- El contenido del hero es legible al instante, sin depender de una animación ni de JavaScript.
- La imagen del hero es el elemento más pesado de la carga: precargada, con dimensiones y sin carga diferida.

## 2. Secciones y ritmo

- Cada sección responde a una pregunta del visitante (qué es, cómo funciona, para quién, cuánto cuesta, por qué fiarse); si no responde a ninguna, se quita.
- El orden sigue las dudas del visitante, no el organigrama de la empresa.
- Varía la composición: no repitas en cada sección el bloque centrado de título, subtítulo y rejilla.
- El espacio vertical entre secciones sale de una escala (96–160 px en escritorio, la mitad en móvil) y es mayor que cualquier espacio interior.
- Alterna densidades: tras una sección cargada, una con aire.
- Un cambio de fondo marca un cambio de tema, no decora; 2–3 fondos distintos en toda la página como mucho.
- El ancho de contenido es constante entre secciones y solo se rompe a propósito (una imagen a sangre).
- La página termina con una sección de cierre que repite la acción primaria, no directamente con el pie.

## 3. Tipografía

- El titular puede ser grande (fluido con `clamp()`, hasta 72–96 px en escritorio); el cuerpo se queda en 16–20 px.
- 3–4 tamaños en toda la página como mucho.
- La familia de los titulares se elige a propósito y tiene carácter; la del cuerpo, legible.
- Interlineado de 1,0–1,15 y tracking negativo en titulares grandes.
- Los párrafos no pasan de 65ch aunque la sección sea ancha.
- Texto centrado solo en bloques cortos (titular y 1–2 líneas); el texto largo va a la izquierda.
- Las fuentes web cargan con `font-display: swap` y una fuente de respaldo ajustada para que el texto no salte.

## 4. Llamadas a la acción y conversión

- La acción primaria es la misma en toda la página y lleva el mismo texto.
- La etiqueta dice lo que ocurre al pulsar ("Empieza gratis", "Reserva una demo"), no "Enviar" ni "Saber más".
- Junto a la acción se resuelve la duda que frena ("Sin tarjeta", "Cancela cuando quieras"), solo si es verdad.
- La acción primaria reaparece tras cada bloque largo de argumentos, no en todas las secciones.
- Los formularios piden lo mínimo: cada campo extra se justifica.
- Los precios se ven claros, con lo que incluye cada plan; "Contacta con ventas" no es la única opción si existe un precio.
- Tras enviar un formulario, se confirma qué va a pasar a continuación.
- Cuando el hero deja de verse, la cabecera fija muestra la acción primaria.

## 5. Imágenes y medios

- Capturas reales del producto, actuales y legibles; nada de maquetas con datos absurdos.
- Nada de fotos de stock genéricas.
- El vídeo no se reproduce con sonido; la reproducción automática va en silencio, con controles y con imagen de póster.
- Imágenes adaptables (`srcset` y `sizes`) y en formatos modernos (AVIF o WebP).
- Carga diferida por debajo del primer viewport, con las dimensiones reservadas.
- Los logos de clientes van en un solo color y a la misma altura óptica, y solo de clientes reales.
- Un mismo tratamiento para todas las imágenes: misma luz, mismo encuadre, mismo radio.

## 6. Movimiento

- La animación de entrada al hacer scroll se admite solo en el elemento principal de cada sección, una vez y sutil (400 ms como mucho, 8–16 px de desplazamiento).
- El contenido se ve sin JavaScript y sin esperar a ninguna animación.
- Nada de scroll secuestrado ni de parallax que marea.
- Una sola pieza de movimiento protagonista por página; el resto acompaña.
- La animación explica cómo funciona el producto, no decora.
- `prefers-reduced-motion` desactiva todo lo que no sea esencial.
- Solo `transform` y `opacity`; no se anima el layout.

## 7. Navegación y pie

- La cabecera lleva 4–6 enlaces como mucho y la acción primaria a la derecha.
- En móvil, el menú se maneja con teclado y se cierra con Esc; la acción primaria queda fuera del menú, siempre visible.
- Los enlaces de ancla respetan `scroll-margin-top` y actualizan la URL.
- El pie contiene lo que se busca al final (legal, contacto, enlaces secundarios); no repite la navegación en otro orden.
- El logo lleva al inicio.
- Hay un enlace "Saltar al contenido" para teclado.

## 8. Texto y prueba social

- El titular nombra el resultado o la tarea con sustantivos y verbos concretos.
- Cada afirmación lleva su prueba: una cifra con fuente, una captura o un cliente con nombre.
- Testimonios reales, con nombre, cargo y empresa; si no los hay, no hay sección de testimonios.
- Nada de cifras inventadas ni de números redondos sin fuente.
- El título de una sección dice algo por sí solo ("Importa tu banco en un clic"), no es una etiqueta ("Características").
- Las características se escriben como lo que consigue el usuario, no como lo que tiene el producto.
- Nada de superlativos sin respaldo ("el mejor", "revolucionario", "de última generación").
- La página se entiende leyendo solo los titulares.
- Las preguntas frecuentes recogen objeciones reales, no relleno.

## 9. Rendimiento y técnica

- LCP por debajo de 2,5 s, CLS por debajo de 0,1 e INP por debajo de 200 ms.
- El contenido llega en el HTML (estático o renderizado en servidor), no depende de JavaScript para verse.
- `<title>`, descripción, etiquetas Open Graph e imagen para compartir.
- Un solo `h1` y una jerarquía de encabezados sin saltos.
- HTML semántico (`header`, `main`, `section`, `footer`).
- 2 familias tipográficas como mucho, recortadas a los caracteres usados, y la del titular precargada.
- Los scripts de terceros se cargan en diferido; el aviso de cookies no tapa el contenido ni la acción primaria.
- Funciona a 320 px de ancho y con zoom al 200 %.
