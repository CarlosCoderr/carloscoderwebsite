/* /api/lead · recibe los eventos del calificador y los reenvía a:
   1) la hoja de cálculo (Google Apps Script)  → variable SHEETS_URL  (+ SHEETS_SECRET)
   2) el webhook de la Coder App / CRM         → variable WEBHOOK_URL (+ WEBHOOK_SECRET)
   Las URLs quedan en variables de entorno de Vercel: nunca viajan al navegador.
   Si una variable no está definida, ese destino se omite. */

const EVENTOS = new Set(["resultado", "uso", "lead", "escalo"]);
const TEXTO = ["recurso", "session_id", "pagina", "dispositivo", "utm_source", "utm_medium", "utm_campaign", "referrer", "detalle", "whatsapp"];
const NUM = ["verdes", "amarillos", "rojos", "calificados", "propios", "copiados", "puntaje"];

function limpiar(b) {
  const o = { evento: String(b.evento || "") };
  for (const k of TEXTO) o[k] = String(b[k] ?? "").slice(0, 300);
  for (const k of NUM) o[k] = Math.max(0, Math.min(999, parseInt(b[k], 10) || 0));
  o.recurso = o.recurso || "calificador";
  o.usa_ejemplos = b.usa_ejemplos === true;
  o.fecha = new Date().toISOString();
  return o;
}

async function enviar(url, payload, headers) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(payload),
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  /* solo desde el mismo sitio */
  const origen = req.headers.origin || "";
  try {
    if (origen && new URL(origen).host !== req.headers.host) return res.status(403).json({ ok: false });
  } catch (e) {
    return res.status(403).json({ ok: false });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (!EVENTOS.has(body.evento) || !body.session_id) return res.status(400).json({ ok: false });
  const p = limpiar(body);
  if (p.evento === "lead" && p.whatsapp.replace(/\D/g, "").length < 8) return res.status(400).json({ ok: false });

  const { SHEETS_URL, SHEETS_SECRET, WEBHOOK_URL, WEBHOOK_SECRET } = process.env;
  const tareas = [];
  if (SHEETS_URL) tareas.push(enviar(SHEETS_URL, { ...p, secret: SHEETS_SECRET || "" }, {}));
  if (WEBHOOK_URL) tareas.push(enviar(WEBHOOK_URL, p, WEBHOOK_SECRET ? { "x-cc-secret": WEBHOOK_SECRET } : {}));

  const r = await Promise.allSettled(tareas);
  r.filter((x) => x.status === "rejected").forEach((x) => console.error("lead:", p.evento, x.reason && x.reason.message));
  if (!tareas.length) console.warn("lead: SHEETS_URL y WEBHOOK_URL no están configuradas");

  /* aunque un destino falle respondemos bien: el usuario nunca debe ver un error por esto */
  return res.status(200).json({ ok: true });
};
