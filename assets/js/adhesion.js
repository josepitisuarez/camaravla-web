/* Adhesiones a propuestas de la Cámara (página /tasa). El formulario se envía
   al sistema de gestión de la Cámara, que guarda una adhesión por persona; acá
   no se guarda nada. Del sistema se leen los rubros, el texto del tilde y, solo
   si presidencia lo habilitó, cuántas adhesiones hay. Nunca datos de firmantes. */
(function () {
  const esLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const API = esLocal ? "http://localhost:3000" : "https://gestion.camaravla.org.ar";

  const form = document.getElementById("form-adhesion");
  if (!form) return;
  const campania = form.getAttribute("data-campania");
  const base = API + "/adhesiones/" + encodeURIComponent(campania);
  const mensaje = document.getElementById("mensaje-adhesion");
  const boton = form.querySelector("button[type=submit]");
  const rubro = form.elements.rubro;
  const campoOtro = document.getElementById("campo-rubro-otro");
  const contador = document.getElementById("contador-adhesiones");

  function mostrarError(textos) {
    mensaje.hidden = false;
    mensaje.className = "mensaje mensaje--error";
    mensaje.textContent = textos.join(" ");
  }
  function mostrarContador(n) {
    if (!contador || typeof n !== "number" || n < 1) return;
    contador.querySelector("[data-contador]").textContent = n.toLocaleString("es-AR");
    contador.hidden = false;
  }

  /* "Otro" abre un campo para escribir el rubro. */
  rubro.addEventListener("change", () => {
    const esOtro = rubro.value === "otro";
    campoOtro.hidden = !esOtro;
    if (esOtro) form.elements.rubro_otro.focus();
  });

  /* Rubros, texto del tilde y contador desde el sistema. Si no responde, queda "Otro" con texto libre. */
  fetch(base + "/publico.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((datos) => {
      if (!datos) return;
      const otro = rubro.querySelector('option[value="otro"]');
      (datos.rubros || []).forEach((r) => {
        const opcion = document.createElement("option");
        opcion.value = String(r.id);
        opcion.textContent = r.nombre;
        rubro.insertBefore(opcion, otro);
      });
      if (datos.consentimiento) document.getElementById("texto-consentimiento").textContent = datos.consentimiento;
      mostrarContador(datos.contador);
    })
    .catch(() => {});

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    mensaje.hidden = true;
    const datos = new FormData(form);
    const valor = (k) => String(datos.get(k) || "").trim();
    const faltan = [];
    if (!valor("nombre")) faltan.push("nombre y apellido");
    if (!valor("documento")) faltan.push("DNI o CUIT");
    if (!valor("comercio")) faltan.push("nombre del comercio");
    if (!valor("rubro") || (valor("rubro") === "otro" && !valor("rubro_otro"))) faltan.push("rubro");
    if (!valor("domicilio")) faltan.push("domicilio del local");
    if (!valor("condicion_fiscal")) faltan.push("condición fiscal");
    if (!valor("contacto")) faltan.push("teléfono o correo");
    if (faltan.length) { mostrarError(["Falta completar: " + faltan.join(", ") + "."]); return; }
    if (!datos.get("acepto")) { mostrarError(["Para adherir hace falta marcar la casilla de aceptación."]); return; }

    boton.disabled = true;
    try {
      const r = await fetch(base + "/adherir", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(datos).toString(),
      });
      const cuerpo = await r.json().catch(() => ({}));
      if (r.ok && cuerpo.ok) {
        form.reset();
        document.getElementById("adhesion-formulario").hidden = true;
        const gracias = document.getElementById("adhesion-gracias");
        gracias.hidden = false;
        gracias.focus();
        gracias.scrollIntoView({ block: "center" });
        mostrarContador(cuerpo.contador);
      } else {
        mostrarError(Array.isArray(cuerpo.errores) && cuerpo.errores.length ? cuerpo.errores : ["No pudimos registrar la adhesión. Probá de nuevo en unos minutos."]);
      }
    } catch (e) {
      mostrarError(["No hay conexión con el sistema de la Cámara. Probá de nuevo en unos minutos."]);
    } finally {
      boton.disabled = false;
    }
  });
})();
