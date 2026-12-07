# Cambios en las reglas respecto a los documentos originales

Las reglas que usa la skill están en `skills/overhaul/reference/rules/`. Parten de [reglas-ui-ux-web.md](reglas-ui-ux-web.md), [reglas-landing.md](reglas-landing.md) y [reglas-texto.md](reglas-texto.md), que se conservan como estaban. Este archivo recoge lo que se ha añadido o cambiado después, para poder revisarlo.

Las ideas salen de comparar la skill con otras de diseño (impeccable, emil-design-eng, design-taste-frontend, redesign-existing-projects, ui-ux-pro-max, animate y review-animations). Están redactadas de nuevo: ninguna frase está copiada de esas skills.

## Reglas enmendadas

Reglas tuyas cuyo texto ha cambiado. Si alguna enmienda no te convence, basta con restaurar la línea en su archivo.

| Regla | Antes | Ahora | Motivo |
|---|---|---|---|
| BTN-07 | Los estados no alteran el tamaño | No alteran el tamaño de layout; escalar al pulsar con `transform` (0,95–0,98) es válido | Un auditor podía leer el pulsado con escala como infracción |
| BTN-12 | Hover dentro de `@media (hover: hover)` | `(hover: hover) and (pointer: fine)` | Hay pantallas táctiles que declaran hover |
| INP-15 | Bordes semitransparentes | El borde de un campo mantiene 3:1 sobre cada fondo donde aparece | Un borde con transparencia suele quedarse en 1,5:1 y el campo deja de verse |
| MENU-04 | `ease-out` al entrar, `ease-in` al salir | `ease-out` fuerte en ambos, con la salida en dos tercios del tiempo | Con `ease-in` el primer tercio apenas se mueve y parece retraso tras el clic |
| MODAL-11 | Entra desde escala 0,9–0,95 | Entra desde el centro; una hoja lateral, desde su borde | Faltaba el origen |
| TOAST-09 | Entrada con `ease-out` | Entrada y salida con `ease-out` | Coherencia con MENU-04 |
| TIP-02 | Se recolocan al chocar con el viewport | Además, nunca los recorta un ancestro con scroll u `overflow: hidden` | Fallo frecuente tras un rediseño |
| TEXT-10 | Tamaños fluidos con `clamp()` | En apps, escala fija en `rem`; `clamp()` queda para landings | En una app el mismo rol debe medir igual en todos los paneles |
| PAGE-07 | Grises teñidos hacia la marca | Una sola familia de neutros, teñida o no, sin mezclar cálidos y fríos | Un tinte obligatorio daría a todos los rediseños un rasgo común |
| PAGE-10 | Solo `transform` y `opacity` | Una excepción: un desplegable puede animar su altura unos 200 ms | Caso legítimo que la regla prohibía |
| DARK-04 | Texto con un punto menos de peso o contraste | Los pesos altos bajan un punto, los finos suben uno, y se evita el blanco puro | La regla solo era cierta para pesos altos |
| SLOP-05 | Nada de sombras de colores | Aclara que una sombra teñida hacia el fondo (CARD-06) no cuenta | Las dos reglas parecían contradecirse |
| MOTION-06 | Reduced motion desactiva lo no esencial | Se quita el movimiento y se conserva la respuesta de opacidad y color | "Desactivar todo" invita a poner todas las duraciones a cero |
| WRITE-14 | Pocas rayas e incisos | Ninguna raya en titulares, botones, etiquetas ni pies; una por párrafo como mucho | La raya es hoy el delator más reconocible en inglés |

## Reglas nuevas

- **Anti-slop:** SLOP-50 (el aspecto no es ni el típico de la categoría ni su contrario de plantilla), SLOP-51 (sin etiquetas pequeñas en mayúsculas sobre los titulares), SLOP-52 (sin numerar secciones porque sí), SLOP-53 (en una app los controles estándar conservan su forma).
- **Botones e inputs:** BTN-22, BTN-23, INP-18, INP-19.
- **Formularios:** FORM-11 (foco al primer error tras un envío fallido), FORM-12, FORM-13.
- **Menús, modales y avisos:** MENU-16 (menús que no se recortan dentro de contenedores), MODAL-16, TOAST-10, TOAST-11.
- **Cards, navegación y barras:** CARD-16, NAV-12, NAV-13, BAR-07.
- **Carga y vacíos:** LOAD-07, EMPTY-05.
- **Texto:** TEXT-14 (plurales y formatos con `Intl`), TEXT-15, TEXT-16.
- **Página:** PAGE-13 (contraste 3:1 de lo que no es texto), PAGE-14 (anchos intermedios), PAGE-15 (salto de layout al cargar), PAGE-16 a PAGE-18 (qué no se anima y cómo), PAGE-19 (alto contraste de Windows), PAGE-20 (no bloquear el zoom), PAGE-21, PAGE-22 (lo que dibuja el navegador sigue la paleta).
- **Modo oscuro:** DARK-07.
- **Gráficos:** sección nueva, CHART-01 a CHART-10.
- **Landing:** SECT-09, LTYPE-08, CTA-09, MOTION-08.
- **Código de frontend:** FE-25 (atributos que leen otros sistemas), FE-26 (controles que no llevan a nada).

## Reglas con respaldo comprobado

En noviembre de 2026 se buscó en fuentes con investigación propia o con rango de estándar (Nielsen Norman Group, Baymard, W3C, GOV.UK, web.dev, las guías de Apple, Google y Microsoft) qué consejos de UI y UX se sostienen al leer la fuente. Cada cifra se leyó en su página. El resultado está en `skills/overhaul/reference/rules/sources.md`, que dice para cada regla qué tipo de respaldo tiene: criterio de WCAG con su nivel, estudio con su muestra, o guía sin medición.

Solo han entrado reglas con fuente. Las que propuse antes sin respaldo no están.

### Enmendadas

| Regla | Antes | Ahora | Motivo |
|---|---|---|---|
| TEXT-01 | Ancho de lectura de 45 a 75 caracteres | 80 caracteres como máximo, con 65 de referencia | El rango venía de la tipografía impresa; los estudios en pantalla no dan un óptimo y el único tope de un estándar es 80 |
| INP-09 | Validar al salir del campo | Ningún error antes de que el usuario termine de escribir; se comprueba al salir o al enviar | GOV.UK desaconseja validar al salir; lo que todas las fuentes aceptan es no adelantarse |
| BTN-14 | Objetivo táctil de 44×44 px | Igual, y añade que por debajo de 24×24 sin espacio alrededor incumple WCAG 2.5.8 | 44 es comodidad y nivel AAA; el mínimo exigible es 24 |
| MODAL-09 | En borrados graves, escribir el nombre del recurso | Solo en borrados raros e imposibles de deshacer | Las fuentes discrepan sobre su utilidad |
| IMG-07 | Texto alternativo | Qué texto según el caso: vacío si es decoración, la acción si está en un botón o enlace, el propio texto si la imagen lo muestra | La regla no decía qué comprobar |
| LOAD-03 | Barra de progreso si la espera es larga | A partir de unos 10 s, barra con estimación y forma de cancelar | Faltaba el umbral |

### Nuevas

- **Primera pantalla y scroll:** sección nueva, FOLD-01 a FOLD-07. Qué se ve antes de hacer scroll, que la página no parezca terminada, cuándo vale el scroll infinito, no secuestrar el scroll, nada imprescindible escondido en carruseles o acordeones, y que el contenido no parezca publicidad.
- **Navegación y búsqueda:** NAV-14 (navegación visible en escritorio), NAV-15 (migas de pan), NAV-16 (ayuda siempre en el mismo sitio), SEARCH-07 (buscador abierto y ancho).
- **Formularios:** FORM-14 (una columna), FORM-15 (etiquetas encima), FORM-16 (solo los campos necesarios), FORM-17 (enviar a la izquierda bajo los campos), FORM-18 (revisar o deshacer en envíos de dinero, legales o de borrado), INP-20, INP-21, CHK-09 (opciones a la vista si son menos de cinco).
- **Botones, diálogos y avisos:** BTN-24 (8 px entre objetivos táctiles), MODAL-17 (un solo orden de botones), MODAL-18 (ningún diálogo que se abra solo), TIP-09.
- **Accesibilidad:** PAGE-23 (alternativa al arrastre), PAGE-24 (límites de tiempo), PAGE-25 (parpadeo), IMG-08 (subtítulos).
- **Texto:** WRITE-29 (empezar por las palabras que cuentan), WRITE-30 (partir las frases de más de 25 palabras).

### Lo que se buscó y no se ha convertido en regla

- Colocar las acciones en una "zona del pulgar". El autor de los dibujos de los que sale pide que se ignoren.
- La acción principal arriba a la derecha. Ninguna fuente lo mide; lo único medido es la alineación a la izquierda en formularios.
- Topes de scroll por tipo de pantalla, de pasos en un asistente o de clics hasta una tarea. Ninguna fuente da una cifra.
- Un máximo de siete elementos en un menú, un mínimo de 16 px de letra y que el modo oscuro se lee mejor. Las tres afirmaciones caen al leer la fuente.

## Imágenes en las landings

En diciembre de 2026 la skill pasó a proponer imágenes en las landings. Antes solo revisaba las que ya había: que faltara una imagen no era un hallazgo, y ninguna dirección tenía dónde decidirla.

### Enmendadas

| Regla | Antes | Ahora | Motivo |
|---|---|---|---|
| MEDIA-02 | Nada de fotos de stock genéricas | Ninguna foto genérica, venga de donde venga: muestra el asunto propio del producto y no podría estar igual en la página de un competidor | Lo que falla es que la foto sea genérica, no que venga de un banco; la regla anterior se leía como "nada de fotos" |
| HERO-04 | Muestra el producto real (captura, demo, vídeo), no una ilustración abstracta | Igual para software; para lo demás, una fotografía del objeto, el lugar o el resultado | Un restaurante o un taller no tienen captura que enseñar |
| SECT-09 | Sin microtexto decorativo, incluidos los créditos sobre fotos de stock | Añade que el crédito que exija una licencia va en una página de créditos enlazada desde el pie | Una foto CC BY obliga a nombrar al autor |

### Nuevas

- **MEDIA-08:** el primer viewport lleva una imagen de lo que se ofrece; el hero solo tipográfico es una decisión escrita en `DESIGN.md`.
- **MEDIA-09:** cada imagen hace un trabajo que el texto de al lado no puede.
- **MEDIA-10:** pocas imágenes y grandes.
- **MEDIA-11:** una página larga tiene, después del hero, al menos una imagen a todo el ancho donde cambia el tema.
- **MEDIA-12:** el encuadre se elige y aguanta a 390 px.
- **MEDIA-13:** una imagen no afirma nada falso.
- **MEDIA-14:** una foto ajena se guarda en el repositorio con su origen, autor y licencia.

MEDIA-02 y MEDIA-09 se apoyan en ejemplos de seguimiento ocular de Nielsen Norman Group de 2010, sin tamaño de muestra; está en `sources.md`. Las demás no tienen fuente medida.

### De dónde salen las imágenes

Por este orden: una captura real del producto, un archivo del proyecto, una fotografía con licencia abierta, o un hueco con un brief cuando la imagen solo la tiene el dueño. Quedan fuera la ilustración hecha para la ocasión y las imágenes generadas.

Las fotografías se buscan con `skills/overhaul/scripts/image.mjs` en Openverse, que no pide clave. Solo se aceptan CC0, la marca de dominio público y CC BY, que permiten uso comercial y modificación. Unsplash y Pexels no se usan: sus API piden clave, obligan a servir la foto desde sus servidores y a mostrar la atribución junto a la imagen. Cómo se decide y se coloca cada imagen está en `skills/overhaul/reference/imagery.md`.

## La pieza protagonista de una landing

Añadido el 6 de diciembre de 2026, después de la primera ejecución real sobre una landing. El resultado gustó, pero casi todo lo que lo hacía bueno lo propuso el dueño: las imágenes, la moneda en 3D de la primera vista, los grabados de fondo, las paradas del scroll. La skill ejecutó bien cada cosa en cuanto se le pidió. Lo que faltaba era que la propusiera, y que sus reglas no la prohibieran: el contrato final declaró como desviación «pedida por la propiedad» una docena de reglas.

### Qué se vio

- Las tres direcciones cumplieron «al menos dos mandan con imagen» sin una sola imagen: una contó el lienzo de la página, otra unas láminas dibujadas en SVG y la tercera el logotipo.
- El integrador convirtió «no me gustan los vídeos generados» en «no hay fotos» al escribir el encargo de los diseñadores, y después recomendó la opción sin imágenes cuando el dueño acababa de echarlas en falta.
- La primera vista que salió sola era un texto a la izquierda y una forma a la derecha, en un solo plano.
- Nadie miró el movimiento: las capturas lo congelan. Todas las correcciones de ritmo fueron del dueño.
- En las dos puertas la skill recomendó seguir, y lo que mejor funcionó (el panel de paletas, la prueba de tipografías, las composiciones alternativas) lo improvisó a petición.

### Qué cambia

- **`skills/overhaul/reference/landing-craft.md`**, nuevo. Cada dirección de una landing nombra su pieza protagonista: qué es, qué representa del producto, su medio (objeto, escena, tipografía, imagen o demo) y el modelo de movimiento de la página. Dice cómo se compone la primera vista en planos, que una portada y un cierre hechos con el nombre y la marca son dirección de arte, y qué reglas de forma puede incumplir la pieza y qué sigue valiendo en cada caso.
- **Qué cuenta como imagen**, en `imagery.md`: una fotografía, una reproducción, una captura, un render de un objeto real o película, como archivo. Lo que la página dibuja por código son gráficos. Dos papeles nuevos: ambiente (un plano de fondo bajo un velo) y material (la textura de la pieza).
- **`skills/overhaul/scripts/directions-check.mjs`**, nuevo: comprueba contra los archivos lo que declaran las tres direcciones, antes de que nadie las mire.
- **Las puertas proponen.** Cada diseñador deja dos o tres formas de llevar su dirección más lejos, y en el piloto de una landing se pregunta por el ritmo y la primera vista y se ofrece lo que falta, con su coste.
- **La entrevista** de una landing pide siempre dos o tres páginas de referencia y pregunta por las imágenes aparte, por géneros.
- **`image.mjs`** busca también en Wikimedia Commons y en la colección abierta del Met, de donde salieron todas las imágenes del resultado.

### Lo que añadió la primera ejecución con los cambios

El 7 de diciembre de 2026 se ejecutaron las fases 1 a 3 sobre `fixtures/flawed-landing` a nivel `bold`. Dos de las tres direcciones mandaron con una imagen real que buscó su diseñador (una lámina de horarios de 1885 y un reloj de bolsillo del Met por sus dos caras), y la tercera con una escena ligada al scroll. El dueño eligió la tercera y pidió una imagen, igual que en la ejecución anterior.

- Una dirección que no manda con imagen deja entre sus formas de ir más lejos una imagen para la primera vista, ya buscada.
- Los argumentos de las direcciones se guardan en `.overhaul/directions/args.json`. Sin eso, el diseñador elegido no se podía volver a lanzar con sus parámetros después de limpiar la sesión.
- Lo que el dueño pide en la puerta va al diseñador en `gate.json`, con la forma de una crítica, y la muestra revisada se enseña antes de escribir el contrato.
- El diseñador elegido escribe `DESIGN.md` en su carpeta y el integrador lo copia a la raíz. El encargo pedía la raíz y el agente solo puede escribir en su carpeta, así que el contrato se quedó dentro.
- Una pieza ligada al scroll se juzga con fotogramas: la captura de página entera la dibuja una vez, arriba, y deja vacío su recorrido.
- Una instantánea de personas reconocibles, y cualquiera de menores, no se usa aunque su licencia lo permita.

### Reglas tocadas

- **MEDIA-08:** una figura dibujada por código no es una imagen.
- **MEDIA-09:** una imagen también puede dar lugar a un tema como plano de fondo, una por tema y con el contraste del texto medido encima. No es un fondo decorativo (SLOP-06).
- **MOTION-04:** la pieza de movimiento que manda se diseña a propósito.
- **`landing/00-scope.md`:** la pieza protagonista puede apartarse de MOTION-01, MOTION-03, MOTION-05, MOTION-08, PAGE-10, FOLD-04, HERO-05, HERO-07, MOTION-02, SLOP-05, SLOP-29 y MEDIA-07, declarándolo. Nada más en la página lo hace.

No cambia ningún identificador de regla. Las imágenes generadas siguen fuera de las fuentes, y nada de esto se aplica a las pantallas de una app.

## Código moderno: modern-web-guidance

Fuente: [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance), mantenido por los equipos de Chrome, Edge, Firefox y MDN. Son 211 guías sobre qué ofrece hoy la plataforma web, con el estado Baseline de cada función y su alternativa para los navegadores que no la tienen. El código está bajo Apache 2.0 y el texto de las guías bajo CC BY 4.0.

Las guías no se copian al repositorio. Se republican cada semana y una copia caducaría. Los agentes las consultan durante la ejecución con `skills/overhaul/scripts/platform.mjs`, que llama al paquete de npm con la telemetría apagada y guarda cada guía en `.overhaul/guides/`. Cómo se usan está en `skills/overhaul/reference/code/modern-web.md`.

Lo que sí vive aquí son tres prácticas de frontend, redactadas de nuevo:

- **FE-27:** lo que el navegador ya hace no se reconstruye en script ni se trae de una dependencia.
- **FE-28:** una función fuera del objetivo de navegadores va tras detección y con alternativa.
- **FE-29:** sin código de compatibilidad para navegadores que quedan fuera del objetivo.

El objetivo de navegadores se detecta en el setup y se guarda en `state.json` (`platform.browsers`). Si el proyecto no declara ninguno, vale el criterio del propio paquete: lo que es Baseline Widely available va sin alternativa y lo más nuevo lleva la que da su guía.

Lo que no se ha tomado:

- La instrucción de cerrar cada respuesta con una sección que cite las guías usadas. Aquí el implementador las apunta en las notas de su tarea, que es donde el verificador las lee.
- Las guías de funciones en origin trial o disponibles en un solo motor. El paquete las bloquea por defecto y la skill no las desbloquea.
- La skill `chrome-extensions` del mismo repositorio, que trata de extensiones y no de interfaces web.
- La instalación del plugin de Google junto a este. Los subagentes solo leen su brief, así que una skill aparte no les llegaría.

## Lo que no se ha tomado de esas skills

- Catálogos que asignan estilo, paleta y tipografía según la categoría del producto: devuelven por construcción el aspecto típico que SLOP-48 y SLOP-50 quieren evitar.
- Listas de tipografías o librerías de iconos recomendadas: una lista recomendada se convierte en el siguiente tic.
- Efectos decorativos (grano, bordes con foco de luz, degradados de malla, parallax, muelles en todo) y animación obligatoria en el hero. Desde diciembre de 2026 la pieza protagonista de una landing puede llevar una luz y unas físicas propias; el resto de la página sigue sin efectos.
- Contenido inventado: imágenes de relleno, marcas ficticias o cifras "creíbles". Un rediseño usa el contenido real del producto. Desde diciembre de 2026 una fotografía elegida con las reglas MEDIA no cuenta como contenido inventado mientras no afirme nada (MEDIA-13); la imagen de relleno sigue fuera (MEDIA-09).
- Puntuaciones numéricas de usabilidad: una opinión presentada como número. La skill cuenta hallazgos verificados con evidencia.
