# Giorgi MG — landing 0km

Landing en HTML/CSS/JS plano (sin framework) para venta de 0km MG con financiación exclusiva.
Misma base técnica que la landing de Plan Ovalo. Datos de modelos y precios tomados de https://www.giorgimg.com/.

## Estructura

```
index.html              Toda la landing (hero + form, 4 modelos, por qué Giorgi, CTA final, footer)
css/style.css           Estilos (negro + rojo MG, Montserrat / Open Sans)
js/main.js              UTMs, envío del formulario, selector Nafta/Hybrid+, mini-galerías
assets/images/          Logos y fotos (ver tabla)
sheets-apps-script.js   Código para Google Apps Script (leads → Google Sheet de Giorgi MG)
```

Para verla: abrí `index.html` en el navegador.

## Imágenes

Poné los archivos con estos nombres exactos en `assets/images/`. Mientras falte una, se ve un rayado con
el texto de qué va ahí; apenas el archivo existe, el placeholder desaparece solo.

| Archivo | Dónde se usa | Tamaño sugerido |
|---|---|---|
| `logo-giorgi-mg.png` ✅ | Header (versión blanca, recortada del original A4) | 1000x297 |
| `logo-giorgi-mg-negro.png` ✅ | Versión negra (sin uso por ahora, para fondos claros) | 1000x298 |
| `favicon-logo.png` ✅ | Ícono de pestaña: emblema MG blanco sobre negro | 512x512 |
| `hero-desktop.jpg` ✅ | Hero en compu (ZS + MG3 + ZS en fila, convertida de PNG 2,8 MB a JPG 211 KB) | 1600x900 |
| `hero-mobile.jpg` ✅ | Hero en celular/tablet (recortada la calle de abajo para que los autos queden sobre el form, 145 KB) | 1100x800 |
| `model-mg3-1.jpg` a `-5.jpg` ✅ | Galería MG3 (frente, atrás, lateral, interior, baúl) | 1200x900 (4:3) |
| `model-zs-1.jpg` a `-5.jpg` ✅ | Galería ZS (frente, atrás, lateral, interior, baúl) | 1200x900 (4:3) |
| `model-hs-1.jpg` a `-5.jpg` ✅ | Galería HS (frente, atrás, tablero, asientos, baúl) | 1200x900 (4:3) |
| `model-cyberster-1.jpg` a `-5.jpg` ✅ | Galería Cyberster (frente, atrás, carga, tablero, asientos) | 1200x900 (4:3) |

Se pueden poner hasta 10 fotos por modelo copiando un bloque `.mini-slide` en `index.html`.

## Selector Nafta / Hybrid+

MG3 y ZS tienen un selector en la card. Cada motorización es un bloque `.variant` con su precio y specs;
el botón "Cotizá este modelo" preselecciona en el formulario la motorización que está elegida.
Los `data-variant` / `data-modelo` tienen que coincidir con los `<option>` del select "Modelo de interés".

## Formulario → Google Sheets

Campos: Nombre, Celular, Email, Ciudad, Modelo de interés, ¿Entregás un usado?, Forma de pago + UTMs (oculto)
y honeypot anti-spam. Los leads van a una Google Sheet **nueva**, distinta de la de Plan Ovalo:
seguí el paso a paso de [sheets-apps-script.js](sheets-apps-script.js) y pegá la URL `/exec` en
`SHEETS_WEBHOOK_URL` de [js/main.js](js/main.js). Hasta entonces el form queda en "modo maqueta".

## Deploy (Cloudflare)

Cada vez que cambies `css/style.css` o `js/main.js`, sumá 1 al `?v=` de ambos en `index.html`
para que Cloudflare no sirva la versión vieja.

## Pendiente

- Nombres de archivo de fotos siempre en minúscula (Cloudflare distingue mayúsculas). Logos A4 y foto de hero originales en `originales-no-usar-en-el-sitio/` (no se publica).
- Datos de financiación exclusiva (tasa, plazos, anticipo, vigencia) si se quieren mostrar en las cards.
- Precios confirmados en U$S (incluido ZS Naftero Luxury).
- ID del Meta Pixel: pegarlo en `META_PIXEL_ID` en el `<head>` de index.html. GTM (`GTM-MR9CTXND`, el mismo de giorgimg.com) ya está instalado.
- Eventos que manda la landing: `generate_lead` (dataLayer) + `Lead` (Pixel) al enviar el form; `whatsapp_click` (dataLayer) + `Contact` (Pixel) al tocar WhatsApp. En GTM hay que crear los activadores/etiquetas que los usen.
- Video institucional (se puede reusar la sección de YouTube de Plan Ovalo).

## Encuadre del hero

El encuadre del hero se ajusta por tamaño de pantalla en `css/style.css`
(buscar "Foto del hero"): en compu la foto va de fondo con negro encima (más oscuro a la izquierda, donde va el
texto); en celular/tablet la foto es una franja arriba (`--band`), alineada abajo, con los autos a la vista y el form debajo.
Si se cambia la foto del hero, hay que revisar ese encuadre.
