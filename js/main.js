// ============================================================
// Giorgi MG — lógica de la landing
// ============================================================

// Pegá acá la URL de la app web de Google Apps Script de la Sheet de Giorgi MG
// (ver sheets-apps-script.js y el README). Tiene esta forma:
// "https://script.google.com/macros/s/AKfycb.../exec"
// Mientras esté vacía, el formulario valida pero no envía nada ("modo maqueta").
const SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbyB5YY2-ifasuaZFl-Jwg05oUxWJZ4kv7p_eLTJRsUMauBPr7Nd5ZBGrduhRFoTt3X8YA/exec";

document.addEventListener("DOMContentLoaded", () => {
  captureUTMs();
  initVariantSwitches();
  wireQuoteButtons();
  wireForm();
  initImagePlaceholders();
  initMiniGalleries();
});

// Muestra la foto real (y esconde el rayado de placeholder) recién cuando confirma que cargó.
// Si el archivo todavía no existe, queda el placeholder en vez de un ícono roto.
function initImagePlaceholders() {
  document.querySelectorAll("[data-placeholder] img").forEach((img) => {
    const wrapper = img.closest("[data-placeholder]");
    const markLoaded = () => wrapper.classList.add("is-loaded");
    const markMissing = () => wrapper.classList.remove("is-loaded");

    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    } else {
      img.addEventListener("load", markLoaded);
      img.addEventListener("error", markMissing);
    }
  });
}

// Guarda los parámetros UTM de la URL en el campo oculto "UTMs"
function captureUTMs() {
  const params = new URLSearchParams(window.location.search);
  const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const pairs = utmKeys.filter((k) => params.get(k)).map((k) => `${k}=${params.get(k)}`);
  const field = document.getElementById("utmsField");
  if (field) field.value = pairs.join("&");
}

// Selector de motorización (Hybrid+ / Nafta) en MG3 y ZS:
// muestra el bloque de precio/specs elegido y actualiza el modelo que cotiza el botón.
function initVariantSwitches() {
  document.querySelectorAll("[data-variant-card]").forEach((card) => {
    const buttons = card.querySelectorAll(".variant-switch [data-variant]");
    const panels = card.querySelectorAll(".variant[data-variant]");
    const quoteBtn = card.querySelector(".js-quote");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.variant;
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        panels.forEach((p) => p.classList.toggle("is-active", p.dataset.variant === v));
        if (quoteBtn) quoteBtn.dataset.modelo = v;
      });
    });
  });
}

// Botones "Cotizá este modelo": scrollean al form y preseleccionan el modelo.
function wireQuoteButtons() {
  const modeloSelect = document.querySelector('select[name="Modelo de interés"]');

  document.querySelectorAll(".js-quote").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modelo = btn.dataset.modelo;
      if (modeloSelect && modelo) modeloSelect.value = modelo;
      document.getElementById("form").scrollIntoView({ behavior: "smooth" });
    });
  });
}

// Envío del formulario
function wireForm() {
  const form = document.getElementById("leadForm");
  const status = document.getElementById("formStatus");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Honeypot: si este campo oculto viene completo, es un bot -> se ignora
    const honeypot = form.querySelector('input[name="website"]');
    if (honeypot && honeypot.value) return;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    delete data.website;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    setStatus(status, "Enviando...", "");

    try {
      if (!SHEETS_WEBHOOK_URL) {
        console.warn("Falta configurar SHEETS_WEBHOOK_URL en js/main.js");
        throw new Error("Formulario en modo maqueta: falta configurar la Google Sheet.");
      }

      await fetch(SHEETS_WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors", // Apps Script no devuelve headers CORS; no leemos la respuesta
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      trackLead(data);
      form.reset();
      setStatus(status, "¡Listo! Un asesor te va a contactar en breve con tu cotización.", "success");
    } catch (err) {
      setStatus(status, err.message || "Hubo un error al enviar. Intentá de nuevo.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// Conversión: evento "generate_lead" al dataLayer (para GTM / GA4 / Google Ads)
// y "Lead" al Meta Pixel (si está configurado). No se manda ningún dato personal.
function trackLead(data) {
  const modelo = data["Modelo de interés"] || "";
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "generate_lead", form_id: "leadForm", modelo_interes: modelo });
  if (typeof window.fbq === "function") {
    window.fbq("track", "Lead", { content_name: modelo });
  }
}

// Clicks a WhatsApp (botón flotante y CTA final) como evento de contacto
document.addEventListener("click", (e) => {
  if (!e.target.closest(".js-whatsapp")) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "whatsapp_click" });
  if (typeof window.fbq === "function") window.fbq("track", "Contact");
});

function setStatus(el, msg, cls) {
  if (!el) return;
  el.textContent = msg;
  el.className = "form-status" + (cls ? " " + cls : "");
}

// ============================================================
// Mini galería estilo Instagram dentro de cada card (hasta 10 fotos).
// Para sumar fotos: agregá más <div class="mini-slide"> en el HTML de esa card.
// ============================================================
function initMiniGalleries() {
  document.querySelectorAll(".mini-gallery").forEach((gallery) => {
    const track = gallery.querySelector(".mini-gallery-track");
    const slides = gallery.querySelectorAll(".mini-slide");
    const dotsWrap = gallery.querySelector(".mini-gallery-dots");
    const n = slides.length;

    if (n <= 1) {
      gallery.classList.add("mini-gallery--single");
      return;
    }

    let index = 0;
    dotsWrap.innerHTML = "";
    slides.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.className = "dot" + (i === 0 ? " is-active" : "");
      dotsWrap.appendChild(dot);
    });

    function goTo(i) {
      index = ((i % n) + n) % n;
      track.style.transform = `translateX(-${index * 100}%)`;
      Array.from(dotsWrap.children).forEach((dot, j) => dot.classList.toggle("is-active", j === index));
    }

    gallery.querySelector(".mini-nav-prev").addEventListener("click", () => goTo(index - 1));
    gallery.querySelector(".mini-nav-next").addEventListener("click", () => goTo(index + 1));

    let touchStartX = null;
    gallery.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    gallery.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 30) goTo(dx < 0 ? index + 1 : index - 1);
      touchStartX = null;
    }, { passive: true });
  });
}
