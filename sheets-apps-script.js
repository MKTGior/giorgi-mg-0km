/**
 * Google Apps Script — recibe los leads del formulario de la landing Giorgi MG
 * y los agrega como fila nueva en esta misma Google Sheet.
 *
 * CÓMO INSTALARLO (una sola vez):
 * 1. Creá una Google Sheet NUEVA para Giorgi MG (no la de Plan Ovalo).
 * 2. En la primera fila, poné estos encabezados (en este orden, uno por columna):
 *    Fecha | Nombre | Celular | Email | Ciudad | Modelo de interés | Entrega un usado | Forma de pago | UTMs
 * 3. Menú "Extensiones" → "Apps Script".
 * 4. Borrá el contenido de "Código.gs" y pegá TODO este archivo ahí.
 * 5. Arriba a la derecha, "Implementar" → "Nueva implementación".
 * 6. Tipo: "Aplicación web". Ejecutar como: "Yo". Quién tiene acceso: "Cualquier usuario".
 * 7. "Implementar" → autorizá los permisos (es tu propia cuenta, "Permitir").
 * 8. Copiá la URL que te da (termina en /exec) y pegala en js/main.js, en SHEETS_WEBHOOK_URL.
 *
 * SI VOLVÉS A TOCAR ESTE CÓDIGO: hay que repetir "Implementar" → "Nueva implementación"
 * (no alcanza con guardar) para que el cambio llegue a la URL ya publicada.
 */
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data['Nombre'] || '',
    data['Celular'] || '',
    data['Email'] || '',
    data['Ciudad'] || '',
    data['Modelo de interés'] || '',
    data['Entrega un usado'] || '',
    data['Forma de pago'] || '',
    data['UTMs'] || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ result: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
