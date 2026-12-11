# CLAUDE.md — camaravla-web

> Memoria para Claude Code. El PORQUÉ y el CÓMO, no listados de archivos.

## Qué es
Sitio institucional de la Cámara de Comercio, Turismo, Industria y Producción de
Villa La Angostura (`camaravla.org.ar`), y la casa del Observatorio Económico
OE-VLA (`/observatorio`). Lo opera Pity con una secretaria: **todo lo que
requiera mantenimiento humano periódico está fuera de alcance** por diseño.

## Arquitectura
- **Estático puro.** HTML + una hoja CSS + un JS. Sin framework ni build: no hay
  Node en la PC de Pity y no hace falta. Cabecera y pie se inyectan desde
  `assets/js/sitio.js` para no repetirlos en cinco páginas.
- **Datos como scripts, no como JSON.** `data/noticias.js` y
  `data/observatorio.js` definen variables globales (`window.NOTICIAS`,
  `window.OBSERVATORIO`). Motivo: `fetch()` de JSON falla desde `file://`, y
  queremos que el sitio se pueda revisar abriendo el archivo. Para el servidor
  regenerar un `.js` es tan trivial como un `.json`.
- **Rutas relativas** con `data-raiz` en `<html>` (`./` en la raíz, `../` en
  `observatorio/`). Si se agrega un nivel de carpeta, ese atributo cambia.
- **Quién escribe qué:** SERVIL regenera `data/*.js` (noticias desde el canal de
  carga, indicadores el día 10) y publica; las páginas fijas las edita Pity.
- **Hosting previsto:** Cloudflare Pages (gratis) con cuenta **propia de la
  Cámara**, no la de Grupo Caldas que administra Joaquín (doctrina 5 de
  independencia técnica). Correo `info@camaravla.org.ar` por Email Routing de
  Cloudflare, reenviado a casilla(s) existentes.

## Comandos reales
```bash
# ver: abrir index.html en el navegador (file://)
# no hay instalación, tests ni build
```

## Datos / integraciones
- Sin secretos, sin `.env`.
- Contenido con fuente y fecha:
  - Historia, propósito/misión/visión y mapa institucional: *Entregable Cámara
    03.11.2020* (Drive `15. CÁMARA\00. Varios\`). Gestión anterior; Pity lo
    validó "chequeo mediante".
  - Comisión Directiva y órgano de fiscalización 2025-2027, nombre registral,
    legajo y decreto: *Constancia IPJ Neuquén N° 06360/2025* (11/12/2025).
    Tildes agregadas por convención; **Pity debe confirmarlas**.
  - CUIT 30-67296347-4: dicho por Pity el 24/09/2026.
  - Sede Cerro Inacayal 586: ficha de Google del sitio anterior. **Verificar.**
  - Fuentes del Observatorio: verificadas una por una el 24/09/2026 (ver memoria
    de sesión / brújula).

## Rama-deploy
Repo: `github.com/josepitisuarez/camaravla-web` (público, creado 24/09/2026).
Rama única `main`. **⚠️ `main` ES la rama-deploy desde el 24/09/2026:** el
Worker `camaravla-web` de Cloudflare (cuenta de Pity, id `8708…`) está conectado
al repo por Git y **cada push a `main` publica el sitio** (build automático con
`wrangler deploy`, que lee `wrangler.jsonc` y sirve el repo como assets
estáticos; `.assetsignore` deja afuera docs, scripts y archivos de proyecto).
Commitear es seguro; **pushear es publicar**. No es un proyecto "Pages": es un
Worker con Static Assets, que es el camino actual de Cloudflare.

## Gotchas
- **Un enlace con `#ancla` no tiene vista previa propia en WhatsApp**: toma la
  foto y el título de la página entera. Cada capacitación o noticia que se vaya
  a compartir necesita **página propia** con sus etiquetas `og:` y su tarjeta
  en `assets/img/og/` (pasó con el webinar del 16/11/2026: la página
  `capacitaciones.html` es el índice, cada propuesta externa vive en
  `capacitaciones/<clave>.html` y se suma a `FIJAS` en `generar-noticias.mjs`
  para el sitemap). La de García Fraga sigue dentro de `capacitaciones.html`
  porque ese enlace ya circuló con el formulario.
- **Una compilación de Cloudflare puede no arrancar nunca** (04/11/2026: el
  push `e9e09fb` no se publicó en 20 minutos; el push siguiente salió en 30 s
  y trajo los dos). Si un push no aparece en vivo en dos minutos, antes de
  buscar errores conviene mirar Deployments en la cuenta de Pity o pushear
  otro commit.
- **Paleta:** desde el 04/11/2026 el acento es bordó (`--rojo: #8e1b24`,
  `--rojo-oscuro: #6e1319`, tinte `#f4e4e6`, rosado sobre fondo oscuro
  `#e9a7ab`), por pedido de Pity ("menos chillón"); el logo PNG conserva su
  rojo original. `theme-color` de cada página y el generador de tarjetas
  usan el mismo bordó. Logo de la cabecera a 72 px, barra de 92 px.
- **Financiación** (`financiacion.html`, 05/11/2026): directorio de fuentes de
  crédito y garantía, **una tarjeta por fuente y toda la tarjeta es el enlace al
  sitio oficial**. La Cámara no otorga financiamiento y la página lo dice
  arriba. **No se escriben montos, tasas, plazos ni cupos**: cambian y los
  define cada organismo; la tarjeta dice a quién va dirigida la línea y qué
  financia, resumido del sitio de la fuente. Cada enlace se comprobó el día
  que se cargó (fecha al pie de la página); al sumar o revisar fuentes,
  comprobar que respondan y actualizar esa fecha. Para sumar una: copiar un
  bloque `a.tarjeta.fuente` en el grupo que corresponda (Neuquén, nacionales,
  garantías). Descartadas por no tener página útil o vigente: Garantizar y
  FOGANEU (se cubren con la tarjeta de SGR), CNV pymes, líneas nacionales de
  turismo (las que aparecen son de 2021-2023).
- **`estilos.css` y `sitio.js` llevan versión en su dirección (`?v=AAAAMMDD`) en todas las páginas** (19/11/2026). El navegador guarda el CSS y el JS un día (`_headers`), así que sin versión quien ya visitó el sitio sigue viendo el menú y los estilos viejos: pasó al sumar Empleo, que no aparecía en el menú. **Cada vez que cambie uno de los dos: `node scripts/version-recursos.mjs`** (pone la fecha de hoy en las páginas y en la plantilla de `generar-noticias.mjs`) y commitear todo junto. Los demás scripts (`capacitaciones.js`, `empleo.js`) se versionan a mano en la página que los usa.
- **Desde el 25/11/2026 la pestaña se llama "Financiación y beneficios" y el menú se pliega por debajo de 1232 px.** Con ese nombre el menú ya no entraba en los 1120 px del contenido, así que la fila de la cabecera es más ancha que el resto (`.cabecera__fila`, hasta 1200 px) y los ítems tienen un poco menos de relleno. Si se suma otro ítem o se alarga un nombre, medir de nuevo. Antes, el 19/11, con siete ítems se plegaba a 1160 px; la nota que sigue es la historia del corte anterior.
- **El menú se pliega en "Menú" por debajo de 1040 px** (05/11/2026): con seis
  secciones y dos botones necesita unos 1030 px; antes el corte era 640 px y
  entre medio el logo se aplastaba. Si se suma otra sección, medir de nuevo
  y subir el corte.
- **El nombre registral no es el de uso.** IPJ: "Cámara de Industria, Producción
  y Comercio de Villa La Angostura". Uso y costumbre: "Cámara de Comercio,
  Turismo, Industria y Producción". El sitio usa el de uso y pone el registral
  en el pie. No "corregir" uno por el otro.
- **Nada del Observatorio se publica con dato inventado.** `valor: null` muestra
  "en preparación". Los `<span class="pendiente">` son datos que Pity no dio
  todavía (horario, teléfono, cuota social): se completan, no se adivinan.
- La noticia de ejemplo se borró el 24/09/2026 antes del primer push.
- **El estatuto queda fuera del sitio** por decisión de Pity (24/09/2026).
- **Los documentos internos del OE-VLA NO se publican** (Pity, 08/10/2026):
  el guion y la exposición de la reunión con CIETES (`docs/oe-vla/02-*`,
  `03-*` y sus PDF) quedaron en la rama local **`docs-cietes-privado`**, fuera
  de `main`. Como el Worker sirve el repo entero como archivos públicos, **todo
  lo que entra a `main` queda accesible por URL aunque no esté enlazado**. Lo
  interno va a `brujula` o a Drive, nunca a este repo. En `main` solo queda
  `01-metodologia-general-v0.1`, que sí es pública.
- **Volvió a pasar el 08/10 (nota al Decano FaTu, exposición, Word): cuatro
  commits más apartados a la rama local `docs-fatu-privado`.** Desde el
  09/10/2026 el `.gitignore` bloquea `docs/oe-vla/*` salvo la metodología
  pública: lo interno ya no puede entrar por accidente. ⬜ Mover el contenido
  de `docs-cietes-privado` y `docs-fatu-privado` a Drive y borrar las ramas.
- **Mapa de socios** (`mapa.html`, 09/10/2026): lee
  `https://socios.camaravla.org.ar/mapa/establecimientos.json` (CORS abierto,
  solo lo comercial de socios activos que no se ocultaron) y lo dibuja con
  Leaflet + OpenStreetMap alojados en `assets/vendor/leaflet` (copiados del
  sistema). `assets/js/mapa.js` es el mismo script que usa la cocina.
- **El Observatorio no se muestra en el sitio** (Pity, 29/10/2026: "que no sea
  visible nada del observatorio"). Se quitó del menú, la portada, el pie,
  Contacto, Noticias y el Aviso legal; `observatorio/` y `data/observatorio.js`
  siguen en el repo pero `.assetsignore` los deja fuera del deploy, así
  `/observatorio` da 404. Para volver a mostrarlo: sacar esas dos líneas del
  `.assetsignore`, reponer la entrada del menú en `sitio.js` y los bloques de
  portada (están en el historial, commit de este cambio).
- **Noticias de prensa** (29/10/2026): `data/noticias.js` se carga a mano con
  las notas de La Angostura Digital y Diario Andino sobre la Cámara, resumidas
  con palabras propias y enlazadas al medio (nunca el texto ni las fotos del
  portal). Una nota admite `fuente` o `fuentes` (varias). Para sumar una: una
  entrada más en el archivo y push. La pantalla de carga desde el panel de
  gestión sigue pendiente.
- **Vistas previas para WhatsApp y redes (Open Graph, 29/10/2026).** Cada
  página fija lleva `og:title`, `og:description`, `og:url` e `og:image`
  absolutos, y **cada noticia tiene su propia página `noticias/<id>.html`**,
  generada por `node scripts/generar-noticias.mjs` desde `data/noticias.js`
  (WhatsApp lee las etiquetas sin ejecutar JavaScript, por eso no alcanza con
  `noticias.html#id`). **Correr el generador cada vez que cambie
  `noticias.js`** y commitear las páginas generadas. Las imágenes de vista
  previa viven en `assets/img/og/` (1200×630 PNG): `camara.png` por defecto,
  `capacitacion-liderar-mejor.png`, y `noticia-<id>.png` por noticia. La capacitación usa en cambio una foto genérica de Pexels
  (`assets/img/capacitaciones/liderar-mejor.jpg`, autor fauxels, foto 3183186,
  licencia Pexels: uso comercial y modificación permitidos, sin atribución
  obligatoria; Pity autorizó la foto genérica el 29/10/2026). Se
  dibujan con `scripts/og/tarjeta.html` (canvas en el navegador, marca de la
  Cámara + título) y las recibe `node scripts/og/recibir.mjs` en el puerto
  3999: abrir `http://localhost:8090/scripts/og/tarjeta.html?auto=1&archivo=...&t=...&s=...`
  con el servidor local andando. Una noticia con `imagen` propia (foto de la
  Cámara, nunca de un medio) la usa en vez de la tarjeta. WhatsApp cachea la
  vista previa: si se cambia la imagen, cambiar también el nombre del archivo.
  **Desde el 29/10 (tarde) las noticias llevan foto genérica de Pexels** en
  `assets/img/noticias/<id>.jpg` (1200×630), elegida por tema; la tarjeta de
  texto queda solo como respaldo (`camara.png`). Fotos usadas (número de foto
  en Pexels): ingresos brutos 6256066 (pizarrón con fórmulas; Pity, 29/10: "fórmulas matemáticas genéricas", archivo `-v2` para renovar la caché de WhatsApp) · Congreso 31192612 ·
  ruido 18331431 · estacionalidad 4427225 · Carta Orgánica 261621 · reforma
  laboral 31353701 · agua 31724660 · asamblea 8761524 · capacitación 3183186 ·
  nota del FAL 12357530 (mano que pone una moneda en una alcancía; autor ____,
  la página de Pexels no se dejó leer; Pity pidió "algo alegórico" el 17/11/2026).
  Para una noticia nueva: bajar de Pexels con
  `?auto=compress&cs=tinysrgb&w=1200&h=630&fit=crop`, guardar con el id de la
  noticia, poner `imagen` en `noticias.js`, correr el generador.
  **29/10 (noche): Pity retiró las ocho notas de prensa** ("sacá todas las
  noticias, subí solo esa"): el sitio publica solo novedades propias de la
  Cámara, hoy una, con la foto de su Instagram (``, publicación
  DfCiYSnpIKJ, bajada a mano porque Instagram pide sesión para ver más de
  quince publicaciones). Las retiradas quedaron en
  `docs/noticias-prensa-2026-retiradas.js` por si vuelven.
- **Contacto público = los Gmail de secretaría y asistente** (Pity, 30/10/2026,
  "avancemos con los gmails"): `secretariaccvla@gmail.com` y
  `asistenteccvla@gmail.com` en Contacto, pie, aviso legal, capacitaciones y
  noticias; `info@camaravla.org.ar` no se muestra en el sitio. **Deuda
  anotada:** son cuentas fuera del dominio de la Cámara; si cambia la
  secretaría hay que actualizar el sitio y el parámetro `correo_responder_a`
  del sistema. El remitente de los mails automáticos sigue siendo `info@`
  (único dominio verificado en Resend) con "responder a" hacia esos Gmail.
- **Franja del dólar** (29/10/2026): `sitio.js` la inyecta debajo de la cabecera
  y la llena con `https://gestion.camaravla.org.ar/datos/cotizaciones.json`
  (en local, `localhost:3000`); si no hay datos, queda oculta. Se desplaza con
  CSS (pausa al pasar el mouse; sin animación si el usuario pidió menos
  movimiento). El sitio no habla con DolarApi: eso lo hace el sistema de la
  Cámara cada hora y la fuente viaja en el JSON.
- **Capacitaciones** (`capacitaciones.html` + `assets/js/capacitaciones.js`,
  29/10/2026): el programa es texto fijo de la página; los datos prácticos
  (fechas, lugar, costo, cupo, si la inscripción sigue abierta) se leen de
  `https://gestion.camaravla.org.ar/capacitaciones/publicas.json`, y el
  formulario se envía por `fetch` al sistema (`/capacitaciones/<clave>/inscribirse`).
  En local apunta a `http://localhost:3000`. **El sitio no guarda inscripciones**:
  se ven en Gestión CCVLA → Socios → Capacitaciones. La clave de la
  capacitación está en `data-capacitacion` del formulario. Para la próxima
  capacitación: alta en el panel y una página o bloque nuevo acá con su clave.
- **Capacitación de residuos (GIRSU, 11/12/2026):** `capacitaciones/separacion-en-origen.html`,
  clave `separacion-en-origen-2026-12`, viernes 18/12/2026 14 hs en la sede; la
  organiza la Dirección de Residuos de la Municipalidad, la Cámara pone la sede y
  el formulario. **El flyer de la Municipalidad dice "púbico en general"**: por eso
  el sitio usa solo el recorte de la ilustración
  (`assets/img/capacitaciones/separacion-en-origen.jpg`) y no el flyer entero.
  Cupo y costo: `____` (la página no los muestra). Cuando pase, moverla a
  "realizadas" como las anteriores.
- **Las noticias admiten `enlace: { texto, url }`** (11/12/2026): botón al final
  de la nota y enlace en el listado; la url es relativa a la raíz o completa.
- **El mapa de socios no se muestra todavía** (Pity, 29/10/2026): `mapa.html`
  sigue servida pero sin enlace en el menú ni en la portada. Para mostrarlo,
  reponer `["mapa", "Mapa", "mapa.html"]` en `enlaces` de `sitio.js`.
- **Botón "Soy socio"** (08/10/2026) en el menú, la portada y Asociarse →
  `https://socios.camaravla.org.ar/` (portal del socio, servido por Gestión
  CCVLA). Es un enlace externo: el sitio no sabe nada de socios.
- **Inter está alojada en `assets/fonts/`** (variable, un archivo por subconjunto,
  licencia OFL, 30/10/2026): cero pedidos a Google, la CSP no permite
  tipografías externas. Si se cambia la tipografía, va acá, nunca por enlace.
- **URLs limpias** (30/10/2026): todos los enlaces internos van sin `.html`
  (`/institucional`, `/noticias/<id>`); `servidor-dev.ps1` también las sirve.
  `/x.html` sigue redirigiendo (307) a `/x` por `auto-trailing-slash`.
- **Seguridad y caché en `_headers`** (30/10/2026, Workers Static Assets lo
  lee): HSTS, CSP estricta (scripts solo propios, estilos propios + Google
  Fonts, imágenes propias + OpenStreetMap, datos solo del sistema de la Cámara,
  sin iframes), nosniff, Referrer-Policy, Permissions-Policy; caché de un año
  para `assets/vendor`, una semana imágenes, un día CSS/JS con renovación en
  segundo plano, cinco minutos `data/`. **Por la CSP no puede haber `<script>`
  ni `onclick=`/`onerror=` en línea**: todo JavaScript va en archivos. Si se
  suma un servicio externo (otro dominio de datos o de imágenes), hay que
  agregarlo a la CSP o el navegador lo bloquea en silencio. `robots.txt` propio
  y `sitemap.xml` generado por `generar-noticias.mjs` (mapa y legal fuera).
  ⬜ En el panel de Cloudflare (cuenta de Pity): "Always Use HTTPS" (hoy
  `http://` responde sin redirigir), TLS mínimo 1.2, y DNS + dominio del
  Worker para `www`.
- URL técnica del Worker: `camaravla-web.jose-suarez-870.workers.dev`.
- **El dominio anterior `camaradecomerciovla.org.ar`** existió (2020) y está
  caído. Si sigue registrado a nombre de la Cámara, redirigirlo acá.

## Estado actual / pendientes
- **03/12/2026: noticia del segundo encuentro de comerciantes, PUBLICADA**
  (Pity: "la reunión fue el 2 de diciembre. lo demás está todo bien,
  publicá"). Mandó tres fotos y dos frases: "se fijaron
  los objetivos para 2027 y se trabajó el plan de acción en cada una de las
  líneas de gestión de la Cámara". Id `2026-12-segundo-encuentro-comerciantes`,
  fecha de la nota 03/12 (la de publicación); el texto dice que el encuentro
  fue el miércoles 2 de diciembre.
  Las fotos se recortaron para dejar afuera un cuaderno con apuntes legibles;
  en la segunda se lee la diapositiva "El camino en el Concejo Deliberante"
  (Pity la vio y la aprobó). **Mismo día: las tres fotos pasaron a ser un
  solo collage** (Pity: "armá un collage con todas, así quedan mejor"),
  `…-collage.jpg` de 1200×630, una grande y dos apiladas; es la imagen
  principal y la de la vista previa, y las tres fotos sueltas se borraron.
  Para esto las noticias admiten
  `fotos: [...]`, que `generar-noticias.mjs` muestra debajo del texto en la
  página propia de la nota. La tarjeta de la portada dice "TISH: QUE LA TASA
  SEA UNA TASA" desde el 02/12 (commit 396d73b).
- **02/12/2026 (tarde): tarjeta resaltada de la tasa en la portada,
  PUBLICADA.** Pity preguntó dónde estaba la página en el menú (no estaba) y
  pidió: "ponela accesible en la página principal, como una tarjeta resaltada
  arriba de 'dónde buscar crédito'". En `index.html`, la columna derecha de la
  portada vuelve a ser dos tarjetas apiladas: arriba la de la tasa
  (`.tarjeta-marca--destacada`, bordó con botón blanco "Sumá tu adhesión →"
  hacia `tasa`) y abajo la de Financiación y beneficios. **No está en el
  menú.** Cuando termine la campaña: quitar esa tarjeta y dejar sola la de
  Financiación. Versión de estilos `20261202b`.
- **02/12/2026 (tarde): `/tasa` SIN MONTOS, PUBLICADO.** Pity: "sacá lo que
  se refiera a montos porque nos van a pegar con eso". Salieron la sección
  "Cuánto pagaría tu local por mes" entera (la tabla, "el punto a $28" y el
  pie con la clasificación de riesgo y el 10% del Fondo de Turismo) y el
  ejemplo del restaurante de "Qué pasa hoy". En la página no queda ninguna
  cifra en pesos. Quedaron los tres puntos de "Qué proponemos" tal cual
  (hablan de monto fijo y de escala provisoria, sin números). **No volver a
  poner montos sin que Pity lo pida.** Los estilos `.escala` siguen en
  `estilos.css` sin uso. Lo que dice la entrada de abajo sobre la escala y la
  tabla quedó superado por esta.
- **02/12/2026: página de adhesión `/tasa` ("Que la tasa sea una tasa"),
  PUBLICADA a las 12:40** (Pity: "desplegá y publicá"), después de desplegar
  el sistema. Comprobada en la web real: carga los rubros del sistema, con el
  contador y la nota ocultos. Pedido de Pity: juntar adhesiones de comerciantes a la
  propuesta de reforma de la Tasa por Inspección de Seguridad e Higiene que la
  Cámara presenta al Concejo Deliberante. `tasa.html` con los textos y la
  escala que dio Pity, tal cual (las cifras son suyas: no están cotejadas con
  la ordenanza); no figura en el menú, se llega por WhatsApp o QR. El
  formulario se manda por `fetch` al sistema (`assets/js/adhesion.js` →
  `/adhesiones/tasa/adherir`), que guarda una adhesión por persona y de donde
  se baja la planilla; del sistema vienen también los rubros (más "Otro" con
  texto libre) y el texto del tilde. **El contador está en la página pero
  oculto**: aparece solo cuando el sistema lo manda (parámetro
  `adhesion_tasa_contador_visible`, hoy 0; Pity: "dejalo oculto hasta que te
  diga"). **El enlace a la nota presentada está previsto y oculto**
  (`#nota-presentada`): subir el PDF a
  `assets/archivos/nota-tasa-concejo-deliberante.pdf` y quitarle `hidden`. En
  celular la tabla `.escala` pasa a una ficha por nivel de riesgo. Tarjeta
  para WhatsApp `assets/img/og/tasa.png`; el QR está en
  `gestion-ccvla\docs\adhesiones\`. **Publicar en este orden:** primero
  desplegar el sistema (migración 026) y después pushear el sitio; al revés,
  el formulario no tiene dónde caer. Las dos cosas, con OK de Pity.
- **30/11/2026: el taller de Giovanon (26/11) pasa a "realizadas", PUBLICADO**
  (Pity: "ya la hicimos y sigue figurando en la página; ya la marqué como
  realizada en el sistema"). Criterio del 17/11: salió el globo del inicio
  (queda solo Financiación y beneficios); Capacitaciones vuelve al aviso de
  que no hay próximas con fecha y el taller encabeza "Lo que ya hicimos", con
  enlace a su programa; la página propia quedó en pasado, sin formulario, sin
  el bono contribución ni su link de MercadoPago y sin `capacitaciones.js`
  (el archivo sigue en el repo para la próxima). Con esto se cierra el
  pendiente "cuando pase, moverla" de la entrada del 19/11.
  `publicas.json` del sistema ya devolvía la lista vacía.
- **26/11/2026 (tarde): el bloque de Emplea Neuquén muestra el flyer de la
  Oficina tal cual, PUBLICADO** (Pity: "¿podemos usar el flyer que mandaron
  ellos en lugar de la info que pusimos nosotros? o sea que aparezca
  directamente"). El archivo es un Word y en la PC no hay Word para pasarlo a
  imagen, así que se armó en HTML (`<article class="flyer">`, estilos
  `.flyer*` al final de `estilos.css`) con **su texto literal, sus dos logos
  (`assets/img/emplea/`) y sus colores**, no los de la Cámara. Se quitó lo
  que la Cámara había agregado desde la ley (tope de 12 meses, uso contra
  Ingresos Brutos, exclusión del Régimen Simplificado, licitaciones, crédito
  por capacitación). Si la Oficina manda una versión nueva, se cambia el
  texto del `<article>`; no se redacta por cuenta propia. Lo que dice la
  entrada de abajo sobre "sus datos pasaron al bloque" quedó superado.
- **26/11/2026: resumen del crédito fiscal de Emplea Neuquén, PUBLICADO** (Pity:
  "subí ese flyer"). La Oficina de Empleo mandó un resumen de difusión
  (`DIFUSION Resumen_Credito_Fiscal_Emplea_Neuquen.docx`). Sus datos pasaron
  al bloque `#emplea-neuquen` de Financiación y beneficios: un Salario Mínimo,
  Vital y Móvil por mes por persona contratada en jornada completa, 50 % por
  media jornada, los cuatro adicionales y los requisitos. El archivo original
  se descarga desde `assets/archivos/credito-fiscal-emplea-neuquen-resumen.docx`.
  **Los archivos para descargar van en `assets/archivos/`, nunca en una
  carpeta llamada `docs`**: `.assetsignore` excluye cualquier carpeta con
  ese nombre y el archivo da 404 (pasó al publicarlo).
  Con esto los montos tienen fuente: el resumen de la Oficina, no la
  reglamentación, que sigue sin leerse en fuente oficial. **A pedido de la
  Oficina, en todo el sitio dice "Oficina de Empleo" y ya no "Unidad".**
  También a su pedido, Empleo dice que para pedir el turno el DNI tiene que
  tener domicilio en la Villa y que si no, primero hay que hacer el cambio
  (antes decía que en la Oficina explicaban cómo regularizarlo).
- **25/11/2026 (tarde): página Empleo reescrita para el Servicio de
  Intermediación Laboral, PUBLICADA** (Pity: "ok para publicar todo"), después
  de desplegar el sistema con la migración 023. Ya no lista
  ofertas ni usa `assets/js/empleo.js` (borrado): explica el servicio de la
  Unidad de Empleo y lleva a `socios.camaravla.org.ar/empleo/inscripcion`
  (quien busca trabajo, sin usuario) y a `/empleo/registro` y `/empleo/entrar`
  (empleadores, socios o no). Lleva la dirección de la Unidad de Empleo de
  la Municipalidad: Topa Topa y Las Retamas, 1.er piso, Barrio El Cruce.
- **25/11/2026 (tarde): "Financiación y beneficios" con Emplea Neuquén
  destacado, PUBLICADO.** Pity: "modificaría la
  solapa Financiación y pondría Financiación y beneficios y ahí agregaría
  Emplea Neuquén resaltado". La dirección sigue siendo `/financiacion`. Bloque
  oscuro `#emplea-neuquen` arriba de las fuentes de crédito: qué es, cómo es
  el beneficio, qué se pide, quién queda afuera, el portal oficial
  (`mintrabajoydh.neuquen.gob.ar/empleaneuquen`) y el mail de la Unidad de
  Empleo. **Todo lo que afirma sale del texto de la Ley provincial 3499** (PDF
  aportado por Pity: sancionada el 24/04/2025, promulgada por Decreto
  544/2025). **No se publican montos**: los fija la reglamentación, que sería
  el Decreto 1117/2026 según una fuente web no validada y no se pudo leer en
  fuente oficial; la presentación que aportó Pity los da (un Salario Mínimo
  por trabajador de jornada completa), pero no dice quién la hizo. Tampoco se
  menciona el adicional para localidades de hasta 5.000 habitantes: falta
  confirmar con el censo si la Villa entra.
- **19/11/2026 (tarde): página Empleo, PUBLICADA** (Pity: "perfecto
  publicalo"), después de desplegar el sistema con la migración 022.
  `empleo.html` (Bolsa de trabajo) con dos entradas, "Busco trabajo" y "Busco
  personal", y las ofertas vigentes que `assets/js/empleo.js` lee de
  `https://socios.camaravla.org.ar/empleo/ofertas.json`. El CV, la
  postulación y la publicación de ofertas viven en el sistema de gestión
  (ver su CLAUDE.md y `docs/diseno/empleo.md`). Ítem "Empleo" en el menú y
  en el mapa del sitio. Si el sistema no responde, la página dice que no
  pudo cargar las ofertas y enlaza a la bolsa.
- **19/11/2026: taller de Cintia Lucía Giovanon, jueves 26/11/2026, 14 a 16 hs.**
  "El problema no es el empleado: es cómo lo elegimos" (propuesta en docx del
  19/11; Pity: sede de la Cámara, $10.000 socios y $15.000 no socios, cupo 40,
  inscripción por el formulario del sistema). Página propia
  `capacitaciones/equipos-que-funcionan` con programa, ficha, facilitadora y
  formulario (clave `equipos-que-funcionan-2026-11`, dada de alta en producción
  el mismo día); tarjeta con foto en "Próximas capacitaciones"; globo negro en
  el inicio arriba del de Financiación. **Imagen (Pity, 19/11, "usemos esta
  imagen, está mucho más linda"):** una mano que elige una figura azul entre
  figuras de madera, mandada por Pity en el chat y recortada a 1200 × 630
  (`equipos-que-funcionan-eleccion.jpg`; origen y licencia de la imagen:
  ____). Reemplazó a la foto de Pexels 9409745, que se borró del repo. Se
  le puso nombre nuevo porque las imágenes quedan una semana en la caché del
  navegador. ⬜ Cuando pase,
  moverla a "Capacitaciones realizadas" con el criterio del 17/11. ⬜ Cobro
  con MercadoPago automático: Pity lo quiere; cinco decisiones pendientes (ver
  CLAUDE.md de gestion-ccvla). **Mismo día, links de pago (Pity: "y si armamos
  un link de pago y publicas eso?"):** Pity creó dos links en MercadoPago,
  comprobados en el navegador: "Taller Socio" $10.000 y "Taller no socio"
  $15.000, cobrador "Cámara de Comercio VLA". Están en la tarjeta `#pago` de
  la página del taller (dos botones) y como `data-pago-socio` /
  `data-pago-no-socio` del formulario: `capacitaciones.js` muestra el que
  corresponde, según la casilla "Soy socio", en el mensaje de inscripción
  recibida. Se publica la forma estable
  `mercadopago.com.ar/checkout/v1/redirect?pref_id=…` y no la dirección que
  pegó Pity, que era la de una sesión de pago ya abierta. El costo de esta
  página dejó de leerse del sistema (sin `data-campo="costo"`) porque allá
  el texto lleva la dirección de la página para el mail. **El pago no se une
  solo con la inscripción:** secretaría cruza los cobros de MercadoPago con
  los inscriptos y confirma en el panel. **Al cambiar `capacitaciones.js`,
  subirle la versión en el `<script src="…?v=N">`**: el JS queda un día en
  la caché del navegador. **Más tarde, bono contribución (Pity: "pongamos
  una contribución de 10.000 general, con el link de 10.000", con el texto
  "para seguir realizando esta clase de capacitaciones nos podés apoyar con
  un bono contribución"):** se quitaron los dos precios y el link de $15.000;
  la tarjeta `#pago` se titula "Bono contribución" y tiene un solo botón; el
  formulario lleva `data-bono` (reemplaza a `data-pago-socio` y
  `data-pago-no-socio`) y el mensaje de inscripción invita a aportar. Pity no
  dijo si el bono es obligatorio para asistir: el sitio no afirma ni una cosa
  ni la otra. **Link definitivo (Pity, mismo día): `https://mpago.la/25MqonR`**,
  comprobado en el navegador: "Contribución Taller" $10.000, cobrador "Cámara
  de Comercio VLA". Reemplaza al de "Taller Socio" en el botón y en
  `data-bono`; los dos links viejos ("Taller Socio" y "Taller no socio") ya
  no se publican.
- **17/11/2026 (tarde): la capacitación de García Fraga pasa a "realizada".**
  Pity: "sacá la capacitación de García Fraga porque ya sucedió, citala como ya
  ocurrida". `capacitaciones.html` quedó con "Próximas capacitaciones" (hoy
  solo el webinar) y una sección "Capacitaciones realizadas" con una tarjeta
  por capacitación pasada (fechas, horario, lugar, costo, docente; sin
  programa ni formulario). Se quitó la tarjeta negra del inicio y el
  `<script>` de `capacitaciones.js` (el archivo sigue en el repo para la
  próxima con inscripción en línea). **Mismo día, el webinar de UPatagonia
  (16/11) también pasó a realizadas** ("mismo criterio"): Capacitaciones abre
  con un aviso de que no hay próximas con fecha y lista las dos realizadas;
  la página propia del webinar quedó en pasado, sin botón de inscripción ni
  enlace de Zoom; el globo negro del inicio ahora lleva a Financiación
  (elección mía para no dejar el hueco; Pity puede pedir otra cosa).
  **Criterio para lo que sigue: una capacitación pasada no se borra, se
  mueve a "Capacitaciones realizadas" con sus datos y sin inscripción.**
  ~~El webinar de UPatagonia era el
  16/11: sigue como "próximo"~~ ⬜ En el
  panel de gestión, marcar la capacitación como finalizada: el sitio ya no
  tiene formulario pero el sistema sigue aceptando inscripciones mientras
  figure con inscripción abierta.
- **17/11/2026: nota del FAL en Noticias.** Pity escribió la nota "Fondo de
  Asistencia Laboral (FAL): qué deben hacer los empleadores antes del 1 de
  diciembre" en un doc de Claude y pidió subirla. Publicada tal cual en
  `/noticias/2026-11-fondo-asistencia-laboral`, con tarjeta de texto para la
  vista previa. Para eso las noticias ahora admiten **notas largas**: campo
  `bloques` en `data/noticias.js` (subtítulos, párrafos, viñetas, pasos
  numerados, tablas, recuadro; solo `**negrita**` dentro del texto), que el
  generador convierte a HTML; el listado muestra el resumen y "Leer la nota
  completa". Una nota sin `imagen` no muestra foto en su página (la tarjeta
  repetiría el título) pero sí la usa en el listado y en WhatsApp. Las
  normas y fechas de la nota son de Pity; no se verificaron acá. El mismo día
  Pity pidió cambiar la tarjeta de texto por una foto alegórica (Pexels
  12357530) y el título de la página Noticias pasó de "Lo que la Cámara
  comunica" a "Te acercamos noticias relevantes".
- **05/11/2026: solapa Financiación.** Pity pidió una solapa que concentre las
  fuentes de financiamiento, aclarando que la Cámara no otorga crédito, con la
  difusión de ANIDE e IADEP (Impulso Tecnológico y Fomento a la Economía del
  Conocimiento). Página nueva con 13 fuentes en tres grupos (Neuquén,
  nacionales y federales, garantías y trámites previos), entrada en el menú y
  en el sitemap. Pity dio el OK el mismo día y pidió sacar todo lo de CAME;
  publicado.
  (CAME no se lista en Financiación: decisión de Pity, no reponerla.)
- **04/11/2026: webinar de UPatagonia, índice de capacitaciones, bordó.**
  Publicado el webinar "PyMEs Familiares Neuquinas" (16/11/2026, 19:00, Zoom,
  Lic. Laura Walther; inscripción en el sitio de UPatagonia) con página
  propia `capacitaciones/webinar-pymes-familiares` y tarjeta OG; la página
  Capacitaciones abre con un índice de tarjetas (una por propuesta, con
  reseña) y el detalle de García Fraga debajo; el inicio muestra una tarjeta
  negra por capacitación; paleta bordó y logo más grande. Agente de
  Telegram para que la secretaría cargue contenido: propuesto, Pity lo dejó
  en stand by.
- **24/09/2026:** scaffolding + cinco páginas (inicio, institucional,
  observatorio, noticias, contacto) revisables en local. Sin publicar.
- Pendientes de Pity: requisitos y cuota de
  socio · texto de presentación (dijo "más adelante") · casilla destino de
  `info@` · confirmar tildes de nombres · registro de `camaravla.org.ar` en
  NIC.ar (en proceso) · canal de carga de noticias (Telegram, en standby).
- Pendientes técnicos: cuenta Cloudflare de la Cámara · noticias y "asociarse"
  alimentados desde el panel de gestión (hoy noticias a mano y contacto por
  `mailto:`) · URLs sin `.html` · `www` · dominio viejo.
- **29/10/2026 (después):** vistas previas Open Graph en todas las páginas,
  una página por noticia con su tarjeta, tarjeta de la capacitación.
  Sin publicar hasta el OK de Pity. ⬜ Fotos propias de la Cámara para
  reemplazar las tarjetas donde haya (Pity las manda o autoriza una foto de
  banco con licencia libre).
- **29/10/2026:** Observatorio oculto del sitio y noticias de prensa
  2025-2026 cargadas (ver Gotchas); después, a pedido de Pity: fuera la nota
  de la agenda navideña, mapa sin enlace por ahora, horario de atención
  08:00 a 14:00, solapa Capacitaciones con formulario de inscripción al
  sistema. **Sin publicar hasta el OK de Pity** (necesita el deploy del
  sistema primero, si no el formulario no tiene dónde caer).
