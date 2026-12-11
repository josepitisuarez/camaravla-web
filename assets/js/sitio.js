/* camaravla.org.ar — un solo archivo de comportamiento.
   Cabecera y pie se inyectan desde acá para no repetirlos en cada página.
   Los datos vienen de /data/*.js (variables globales), regenerados por el servidor. */

(function () {
  const raiz = document.documentElement.getAttribute("data-raiz") || "./";
  const pagina = document.documentElement.getAttribute("data-pagina") || "";

  const enlaces = [
    ["inicio", "Inicio", ""],
    ["institucional", "Institucional", "institucional"],
    ["capacitaciones", "Capacitaciones", "capacitaciones"],
    ["empleo", "Empleo", "empleo"],
    ["financiacion", "Financiación y beneficios", "financiacion"],
    ["noticias", "Noticias", "noticias"],
    ["contacto", "Contacto", "contacto"],
  ];

  function cabecera() {
    const nav = enlaces
      .map(([id, txt, href]) => `<a href="${raiz}${href}"${id === pagina ? ' aria-current="page"' : ""}>${txt}</a>`)
      .join("");
    return `
<header class="cabecera">
  <div class="contenedor cabecera__fila">
    <a class="cabecera__logo" href="${raiz}" aria-label="Cámara de Comercio, Turismo, Industria y Producción de Villa La Angostura — inicio">
      <img src="${raiz}assets/img/logo.png" alt="Cámara de Comercio, Turismo, Industria y Producción — Villa La Angostura">
    </a>
    <button class="nav__toggle" aria-expanded="false" aria-controls="nav-principal">Menú</button>
    <nav class="nav" id="nav-principal" aria-label="Principal">
      ${nav}
      <a class="boton boton--fantasma" href="https://socios.camaravla.org.ar/" title="Portal del socio: cuotas, pagos y beneficios">Soy socio</a>
      <a class="boton" href="${raiz}contacto#asociarse">Asociarse</a>
    </nav>
  </div>
</header>`;
  }

  function pie() {
    const anio = new Date().getFullYear();
    return `
<footer class="pie">
  <div class="contenedor">
    <div class="pie__grilla">
      <div>
        <div class="pie__logo"><img src="${raiz}assets/img/logo.png" alt=""></div>
        <p>La casa del sector privado de Villa La Angostura, Neuquén. Fundada en 1979.</p>
        <p><a href="mailto:secretariaccvla@gmail.com">secretariaccvla@gmail.com</a></p>
      </div>
      <div>
        <h4>Secciones</h4>
        <ul>
          ${enlaces.map(([, txt, href]) => `<li><a href="${raiz}${href}">${txt}</a></li>`).join("")}
          <li><a href="${raiz}contacto#asociarse">Asociarse</a></li>
        </ul>
      </div>
      <div>
        <h4>Redes</h4>
        <ul>
          <li><a href="https://www.instagram.com/camaravla/" rel="noopener" target="_blank">Instagram @camaravla</a></li>
          <li><a href="https://www.facebook.com/comerciovla/" rel="noopener" target="_blank">Facebook</a></li>
          <li><a href="https://ar.linkedin.com/company/cctipvla" rel="noopener" target="_blank">LinkedIn</a></li>
        </ul>
      </div>
    </div>
    <div class="pie__legal">
      Cámara de Comercio, Turismo, Industria y Producción de Villa La Angostura · Asociación civil inscripta como
      “Cámara de Industria, Producción y Comercio de Villa La Angostura”, Personería Jurídica Decreto N° 1652/1980,
      Legajo IPJ Neuquén N° 349 · CUIT 30-67296347-4 · Cerro Inacayal 586, Villa La Angostura · © ${anio}
      <br>
      <a href="${raiz}legal">Aviso legal</a> ·
      <a href="https://gestion.camaravla.org.ar/legales/privacidad" rel="noopener">Política de privacidad</a> ·
      <a href="https://socios.camaravla.org.ar/socios/legales/terminos_portal" rel="noopener">Términos del portal del socio</a>
    </div>
  </div>
</footer>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const c = document.querySelector("[data-cabecera]");
    const p = document.querySelector("[data-pie]");
    if (c) c.outerHTML = cabecera() + '<div class="franja" id="franja-dolar" hidden aria-label="Cotizaciones del dólar"></div>';
    if (p) p.outerHTML = pie();

    const toggle = document.querySelector(".nav__toggle");
    const nav = document.getElementById("nav-principal");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const abierto = nav.classList.toggle("abierto");
        toggle.setAttribute("aria-expanded", String(abierto));
      });
    }

    rotativa();
    listadoNoticias();
    franjaDolar();
    respaldoImagenes();
  });

  /* ---------- utilidades ---------- */
  const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  function fechaLarga(iso) {
    const [a, m, d] = iso.split("-").map(Number);
    return `${d} de ${MESES[m - 1]} de ${a}`;
  }
  function escapar(s) {
    return String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  }
  function noticiasOrdenadas() {
    const lista = Array.isArray(window.NOTICIAS) ? window.NOTICIAS.slice() : [];
    return lista.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  }
  function fuentesHTML(n) {
    const lista = Array.isArray(n.fuentes) ? n.fuentes : n.fuente ? [n.fuente] : [];
    if (!lista.length) return "";
    const enlaces = lista.map((f) => `<a href="${escapar(f.url)}" rel="noopener" target="_blank">${escapar(f.nombre)}</a>`).join(" · ");
    return `<p class="chico suave">${lista.length > 1 ? "Fuentes" : "Fuente"}: ${enlaces}</p>`;
  }
  // Imagen de la noticia: la propia, o la tarjeta generada para ella (scripts/og), o la de la Cámara.
  function imagenHTML(n, claseImg, alt) {
    const src = n.imagen || `assets/img/og/noticia-${n.id}.png`;
    return `<img src="${raiz}${escapar(src)}" alt="${escapar(alt || "")}" loading="lazy" decoding="async" data-respaldo="${raiz}assets/img/og/camara.png">`;
  }

  /* ---------- rotativa del inicio: últimas 5, avanza sola cada 6 s ---------- */
  function rotativa() {
    const cont = document.querySelector("[data-rotativa]");
    if (!cont) return;
    const lista = noticiasOrdenadas().slice(0, 5);
    if (!lista.length) { cont.remove(); return; }

    cont.innerHTML = `
      <div class="rotativa__pista">
        ${lista.map((n) => `
          <article class="rotativa__item">
            <div class="rotativa__imagen">${imagenHTML(n, "", n.titulo)}</div>
            <div class="rotativa__texto">
              <div class="rotativa__meta"><span class="etiqueta">${escapar(n.etiqueta || "Noticia")}</span> · ${fechaLarga(n.fecha)}</div>
              <h3>${escapar(n.titulo)}</h3>
              <p>${escapar(n.resumen)}</p>
              <p><a href="${raiz}noticias/${escapar(n.id)}">Leer más</a></p>
            </div>
          </article>`).join("")}
      </div>
      <div class="rotativa__puntos" aria-hidden="true">${lista.map((_, i) => `<span${i === 0 ? ' class="activo"' : ""}></span>`).join("")}</div>
      <div class="rotativa__controles">
        <button type="button" data-ant aria-label="Noticia anterior">‹</button>
        <button type="button" data-sig aria-label="Noticia siguiente">›</button>
      </div>`;

    const pista = cont.querySelector(".rotativa__pista");
    const puntos = cont.querySelectorAll(".rotativa__puntos span");
    let i = 0, timer;
    function ir(n) {
      i = (n + lista.length) % lista.length;
      pista.style.transform = `translateX(-${i * 100}%)`;
      puntos.forEach((p, k) => p.classList.toggle("activo", k === i));
    }
    function arrancar() { parar(); timer = setInterval(() => ir(i + 1), 6000); }
    function parar() { if (timer) clearInterval(timer); }
    cont.querySelector("[data-ant]").addEventListener("click", () => { ir(i - 1); arrancar(); });
    cont.querySelector("[data-sig]").addEventListener("click", () => { ir(i + 1); arrancar(); });
    cont.addEventListener("mouseenter", parar);
    cont.addEventListener("mouseleave", arrancar);
    if (lista.length > 1) arrancar();
  }

  /* ---------- listado completo en noticias.html ---------- */
  function listadoNoticias() {
    const cont = document.querySelector("[data-noticias]");
    if (!cont) return;
    const lista = noticiasOrdenadas();
    if (!lista.length) { cont.innerHTML = `<p class="suave">Todavía no hay noticias publicadas.</p>`; return; }
    cont.innerHTML = lista.map((n) => `
      <article class="noticia" id="${escapar(n.id)}">
        <div class="noticia__img">${imagenHTML(n, "", n.titulo)}</div>
        <div class="noticia__cuerpo">
          <div class="noticia__meta">${escapar(n.etiqueta || "Noticia")} · ${fechaLarga(n.fecha)}</div>
          <h3><a href="${raiz}noticias/${escapar(n.id)}" style="color:inherit;text-decoration:none">${escapar(n.titulo)}</a></h3>
          <p>${escapar(n.resumen)}</p>
          ${n.cuerpo ? `<p>${escapar(n.cuerpo)}</p>` : ""}
          ${n.enlace && n.enlace.url ? `<p><a href="${escapar(/^https?:\/\//.test(n.enlace.url) ? n.enlace.url : raiz + n.enlace.url)}"><strong>${escapar(n.enlace.texto || "Ver más")} →</strong></a></p>` : ""}
          ${n.bloques ? `<p><a href="${raiz}noticias/${escapar(n.id)}"><strong>Leer la nota completa →</strong></a></p>` : fuentesHTML(n)}
        </div>
      </article>`).join("");
  }
  /* ---------- si una imagen de noticia falta, se muestra la tarjeta de la Cámara ---------- */
  function respaldoImagenes() {
    document.querySelectorAll("img[data-respaldo]").forEach((img) => {
      img.addEventListener("error", () => { if (img.src !== img.dataset.respaldo) img.src = img.dataset.respaldo; }, { once: true });
    });
  }

  /* ---------- franja del dólar: la lee del sistema de la Cámara, que la baja cada hora de DolarApi ---------- */
  function franjaDolar() {
    const franja = document.getElementById("franja-dolar");
    if (!franja) return;
    const esLocal = /^(localhost|127.0.0.1)$/.test(location.hostname);
    const api = esLocal ? "http://localhost:3000" : "https://gestion.camaravla.org.ar";
    const pesos = (v) => "$ " + Number(v).toLocaleString("es-AR", { maximumFractionDigits: 0 });
    fetch(api + "/datos/cotizaciones.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !Array.isArray(d.cotizaciones) || !d.cotizaciones.length) return;
        const hora = d.actualizado ? new Date(d.actualizado).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
        const items = d.cotizaciones.map((c) => {
          const v = c.variacion_pct;
          const flecha = v > 0 ? '<span class="sube">▲ +' + String(v).replace(".", ",") + '%</span>' : v < 0 ? '<span class="baja">▼ ' + String(v).replace(".", ",") + '%</span>' : "";
          return '<span class="franja__item"><strong>Dólar ' + escapar(c.nombre) + "</strong> " + pesos(c.venta) + (c.compra ? ' <span class="franja__compra">compra ' + pesos(c.compra) + "</span>" : "") + " " + flecha + "</span>";
        });
        items.push('<span class="franja__item franja__meta">Actualizado ' + escapar(hora) + " · Fuente: " + escapar(d.fuente || "") + "</span>");
        const pista = '<span class="franja__pista">' + items.join('<span class="franja__sep">·</span>') + "</span>";
        franja.innerHTML = '<div class="contenedor franja__fila">' + pista + pista + "</div>";
        franja.hidden = false;
      })
      .catch(() => {});
  }
})();
