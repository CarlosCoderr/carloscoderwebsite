/**
 * Recibe los eventos de /api/lead y los guarda en dos pestañas:
 *   - "Eventos": una fila por cada evento (resultado, lead, escalo). Historial completo.
 *   - "Embudo" : una fila por persona (session_id). Se actualiza sola: etapa y WhatsApp.
 *     La columna "recurso" dice de qué lead magnet viene (calificador, mensajes-whatsapp, test-fugas).
 *
 * Instalación (5 min):
 *  1. Crea una hoja de Google nueva → Extensiones → Apps Script → pega este archivo.
 *  2. Configuración del proyecto (engranaje) → Propiedades de la secuencia de comandos →
 *     agrega SECRET con una clave larga que inventes. Esa misma clave va en Vercel como SHEETS_SECRET.
 *  3. Implementar → Nueva implementación → Tipo: Aplicación web →
 *     Ejecutar como: Yo · Quién tiene acceso: Cualquier persona → Implementar.
 *  4. Copia la URL que termina en /exec y ponla en Vercel como SHEETS_URL.
 */
const COLS = ["fecha","evento","session_id","whatsapp","verdes","amarillos","rojos","calificados","propios","usa_ejemplos","detalle","utm_source","utm_medium","utm_campaign","referrer","dispositivo","pagina","recurso","copiados","puntaje"];
const ETAPA = { resultado: 1, uso: 1, lead: 2, escalo: 3 };
const NOMBRE = { 1: "1 · Usó la plantilla", 2: "2 · Dejó su WhatsApp", 3: "3 · Escribió a Carlos" };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (secret && d.secret !== secret) return salida({ ok: false });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const ev = hoja(ss, "Eventos", COLS);
    ev.appendRow(COLS.map(c => d[c] === undefined ? "" : d[c]));

    const eb = hoja(ss, "Embudo", ["session_id","primera_vez","ultima_vez","etapa","whatsapp","verdes","amarillos","rojos","calificados","propios","usa_ejemplos","utm_source","utm_campaign","dispositivo","recurso","copiados","puntaje"]);
    const ids = eb.getRange(2, 1, Math.max(eb.getLastRow() - 1, 1), 1).getValues().map(r => r[0]);
    const idx = ids.indexOf(d.session_id);
    const n = ETAPA[d.evento] || 1;
    if (idx === -1) {
      eb.appendRow([d.session_id, d.fecha, d.fecha, NOMBRE[n], d.whatsapp || "", d.verdes, d.amarillos, d.rojos, d.calificados, d.propios, d.usa_ejemplos, d.utm_source, d.utm_campaign, d.dispositivo, d.recurso, d.copiados || 0, d.puntaje || ""]);
    } else {
      const fila = idx + 2;
      const actual = parseInt(String(eb.getRange(fila, 4).getValue()).charAt(0), 10) || 0;
      eb.getRange(fila, 3).setValue(d.fecha);
      if (n >= actual) eb.getRange(fila, 4).setValue(NOMBRE[n]);
      if (d.whatsapp) eb.getRange(fila, 5).setValue(d.whatsapp);
      if (d.copiados) eb.getRange(fila, 16).setValue(d.copiados);
      if (d.recurso === "test-fugas") eb.getRange(fila, 17).setValue(d.puntaje);
      if (d.recurso === "calificador") eb.getRange(fila, 6, 1, 6).setValues([[d.verdes, d.amarillos, d.rojos, d.calificados, d.propios, d.usa_ejemplos]]);
    }
    return salida({ ok: true });
  } catch (err) {
    return salida({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function hoja(ss, nombre, cabecera) {
  let h = ss.getSheetByName(nombre);
  if (!h) {
    h = ss.insertSheet(nombre);
    h.appendRow(cabecera);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, cabecera.length).setFontWeight("bold");
  }
  return h;
}
function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
