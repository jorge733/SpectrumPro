// Edge Function: agendar-psicologia (pública, se publica con --no-verify-jwt)
// La llama la agenda de https://spectrumpro.cl/psicologia (Consulta individual: Psicología con Vicente Bernal).
// Acciones (POST JSON):
//   { accion: "disponibles" } → las horas de las próximas semanas, cada una con libre: true/false.
//   { accion: "agendar", fecha, hora, apoderado, email, telefono, participante, edad, modalidad, motivo, web? }
//      → reserva la hora si sigue libre, avisa por correo a Vicente y a Rosario y le manda la
//        confirmación a la familia (con la cita para el calendario, .ics).
//
// Tablas: psicologia_horarios, psicologia_bloqueos y psicologia_citas
//         (supabase/migrations/20261201130000_psicologia_agenda.sql). Usa también comunidad_intentos.
// Secretos: RESEND_API_KEY (el mismo de la Comunidad; o COMUNIDAD_RESEND_API_KEY).
// Opcionales: PSICOLOGIA_AVISOS    (a quién avisar; por defecto «vbernals@uft.edu,rosario@spectrumpro.cl»)
//             PSICOLOGIA_REMITENTE (por defecto «SpectrumPro <agenda@spectrumpro.cl>»)
import { createClient } from "jsr:@supabase/supabase-js@2";

const ZONA = "America/Santiago";
const PROFESIONAL = "Vicente Bernal";
const LUGAR = "SpectrumPro · Doctor Roberto del Río 1137, Providencia, Santiago";
const REMITENTE = Deno.env.get("PSICOLOGIA_REMITENTE") ?? "SpectrumPro <agenda@spectrumpro.cl>";
const AVISOS = (Deno.env.get("PSICOLOGIA_AVISOS") ?? "vbernals@uft.edu,rosario@spectrumpro.cl")
  .split(",").map((x) => x.trim()).filter(Boolean);
const SEMANAS = 6;           // cuántas semanas hacia adelante se pueden reservar
const ANTICIPACION_H = 24;   // horas mínimas de anticipación
const POR_IP = 4;            // reservas por conexión cada 10 minutos
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const limpiar = (s: unknown, max: number) => String(s ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max);

function servicio() {
  let clave = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  try {
    const nuevas = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    clave = nuevas.default ?? Object.values(nuevas)[0] ?? clave;
  } catch { /* se usa la anterior */ }
  return createClient(Deno.env.get("SUPABASE_URL")!, String(clave), { auth: { persistSession: false } });
}

async function enviar(correo: Record<string, unknown>) {
  const resend = Deno.env.get("COMUNIDAD_RESEND_API_KEY") ?? Deno.env.get("RESEND_API_KEY") ?? "";
  if (!resend) throw new Error("Falta el secreto RESEND_API_KEY en la función.");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: REMITENTE, ...correo }),
  });
  if (!r.ok) throw new Error(`Resend respondió ${r.status}: ${await r.text()}`);
}

/* ---------- Fechas en hora de Chile ---------- */
// «AAAA-MM-DDTHH:MM» de un instante, en hora de Santiago.
function localDe(instante: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(instante).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
// Instante UTC de una fecha y hora de Santiago (sirve también en los cambios de horario).
function utcDe(fecha: string, hora: string) {
  const ingenuo = Date.parse(`${fecha}T${hora}:00Z`);
  let t = ingenuo;
  for (let i = 0; i < 2; i++) {
    const visto = Date.parse(localDe(new Date(t)) + ":00Z");
    t += ingenuo - visto;
  }
  return new Date(t);
}
const sumarDias = (fecha: string, n: number) => new Date(Date.parse(fecha + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const diaSemana = (fecha: string) => { const d = new Date(fecha + "T12:00:00Z").getUTCDay(); return d === 0 ? 7 : d; };
function fechaTexto(fecha: string) {
  const d = new Date(fecha + "T12:00:00Z");
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
}
const hhmm = (h: string) => String(h).slice(0, 5);
function horaFin(hora: string, minutos: number) {
  const [h, m] = hora.split(":").map(Number);
  const t = h * 60 + m + minutos;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/* ---------- Horas disponibles ---------- */
// deno-lint-ignore no-explicit-any
async function agenda(sb: any) {
  const ahora = localDe(new Date());
  const minimo = localDe(new Date(Date.now() + ANTICIPACION_H * 3600e3));
  const desde = ahora.slice(0, 10);
  const hasta = sumarDias(desde, SEMANAS * 7);
  const [h, b, c] = await Promise.all([
    sb.from("psicologia_horarios").select("dia, hora, duracion").eq("activo", true).order("hora"),
    sb.from("psicologia_bloqueos").select("fecha").gte("fecha", desde).lte("fecha", hasta),
    sb.from("psicologia_citas").select("fecha, hora").eq("estado", "reservada").gte("fecha", desde).lte("fecha", hasta),
  ]);
  for (const r of [h, b, c]) if (r.error) throw r.error;
  const bloqueados = new Set((b.data ?? []).map((x: { fecha: string }) => x.fecha));
  const ocupadas = new Set((c.data ?? []).map((x: { fecha: string; hora: string }) => `${x.fecha} ${hhmm(x.hora)}`));
  const horas: { fecha: string; hora: string; fin: string; libre: boolean }[] = [];
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) {
    if (bloqueados.has(f)) continue;
    const dia = diaSemana(f);
    for (const x of h.data ?? []) {
      if (x.dia !== dia) continue;
      const hora = hhmm(x.hora);
      if (`${f}T${hora}` < minimo) continue;
      horas.push({ fecha: f, hora, fin: horaFin(hora, x.duracion), libre: !ocupadas.has(`${f} ${hora}`) });
    }
  }
  return horas;
}

/* ---------- Rate limit (misma tabla que la Comunidad) ---------- */
async function huella(ip: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("psicologia:" + ip));
  return Array.from(new Uint8Array(h)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}
// deno-lint-ignore no-explicit-any
async function excede(sb: any, req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  const h = await huella(ip);
  const hace10 = new Date(Date.now() - 10 * 60e3).toISOString();
  const { count } = await sb.from("comunidad_intentos").select("id", { count: "exact", head: true }).eq("ip", h).eq("accion", "psicologia").gte("creado", hace10);
  if ((count ?? 0) >= POR_IP) return true;
  await sb.from("comunidad_intentos").insert({ ip: h, accion: "psicologia" });
  return false;
}

/* ---------- Correos ---------- */
const utcIcs = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsTexto = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
function ics(c: Cita, id: string) {
  const ini = utcDe(c.fecha, c.hora), fin = new Date(ini.getTime() + c.duracion * 60e3);
  const lugar = c.modalidad === "online" ? "Online (el enlace llega antes de la sesión)" : LUGAR;
  const texto = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SpectrumPro//Agenda Psicologia//ES", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:${id}@spectrumpro.cl`, `DTSTAMP:${utcIcs(new Date())}`, `DTSTART:${utcIcs(ini)}`, `DTEND:${utcIcs(fin)}`,
    `SUMMARY:${icsTexto(`Consulta de psicología · ${PROFESIONAL} · ${c.participante || c.apoderado}`)}`,
    `LOCATION:${icsTexto(lugar)}`,
    `DESCRIPTION:${icsTexto(`Familia: ${c.apoderado} (${c.email}${c.telefono ? ", " + c.telefono : ""})`)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  return { filename: "consulta-psicologia.ics", content: btoa(unescape(encodeURIComponent(texto))) };
}

type Cita = { fecha: string; hora: string; duracion: number; apoderado: string; email: string; telefono: string; participante: string; edad: string; modalidad: string; motivo: string };

function marco(titulo: string, cuerpo: string) {
  return `<!doctype html><html lang="es"><body style="margin:0;background:#fbf7ef;font-family:Inter,Segoe UI,Arial,sans-serif;color:#17151f">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<div style="height:6px;border-radius:6px;background:linear-gradient(90deg,#635cc7,#31b4e7,#00bc70,#fadd41,#f8384b,#e65ebe)"></div>
<h1 style="font-size:22px;line-height:1.3;margin:22px 0 16px">${titulo}</h1>${cuerpo}
<p style="margin:28px 0 0;font-size:13px;color:#5d5a68">SpectrumPro · Doctor Roberto del Río 1137, Providencia · spectrumpro.cl</p>
</div></body></html>`;
}
function tabla(filas: [string, string][]) {
  return `<table role="presentation" style="border-collapse:collapse;width:100%;font-size:15px;background:#fff;border-radius:12px">${
    filas.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:9px 12px;color:#5d5a68;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:9px 12px;font-weight:600">${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")
  }</table>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);
  let cuerpo: Record<string, unknown>;
  try { cuerpo = await req.json(); } catch { return json({ error: "Solicitud inválida." }, 400); }
  const accion = String(cuerpo.accion ?? "");
  const sb = servicio();

  try {
    if (accion === "disponibles") return json({ ok: true, horas: await agenda(sb) });

    if (accion === "agendar") {
      const fecha = String(cuerpo.fecha ?? ""), hora = String(cuerpo.hora ?? "");
      const c: Cita = {
        fecha, hora, duracion: 60,
        apoderado: limpiar(cuerpo.apoderado, 80),
        email: String(cuerpo.email ?? "").trim().toLowerCase(),
        telefono: limpiar(cuerpo.telefono, 30),
        participante: limpiar(cuerpo.participante, 80),
        edad: limpiar(cuerpo.edad, 10),
        modalidad: cuerpo.modalidad === "online" ? "online" : "presencial",
        motivo: String(cuerpo.motivo ?? "").replace(/\r/g, "").trim().slice(0, 1500),
      };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) return json({ error: "Elige un día y una hora de la agenda." }, 400);
      if (c.apoderado.length < 2) return json({ error: "Escribe tu nombre." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email) || c.email.length > 160) return json({ error: "Revisa tu correo: parece que le falta algo." }, 400);
      if (c.telefono.replace(/\D/g, "").length < 8) return json({ error: "Escribe un teléfono de contacto." }, 400);
      if (String(cuerpo.web ?? "").trim()) return json({ ok: true });   // campo trampa
      if (await excede(sb, req)) return json({ error: "Demasiados intentos. Espera unos minutos y vuelve a intentarlo." }, 429);

      const disponible = (await agenda(sb)).find((x) => x.fecha === fecha && x.hora === hora);
      if (!disponible) return json({ error: "Esa hora ya no está disponible. Elige otra, por favor." }, 409);
      if (!disponible.libre) return json({ error: "Alguien acaba de reservar esa hora. Elige otra, por favor.", ocupada: true }, 409);
      const [hh, mm] = hora.split(":").map(Number), [fh, fm] = disponible.fin.split(":").map(Number);
      c.duracion = (fh * 60 + fm) - (hh * 60 + mm) || 60;

      const { data, error } = await sb.from("psicologia_citas").insert(c).select("id").single();
      if (error) {
        if (/duplicate key/i.test(error.message)) return json({ error: "Alguien acaba de reservar esa hora. Elige otra, por favor.", ocupada: true }, 409);
        throw error;
      }
      const cuando = `${fechaTexto(fecha)}, ${hora} a ${disponible.fin} hrs`;
      const modalidad = c.modalidad === "online" ? "Online (videollamada)" : "Presencial";
      const adjunto = ics(c, data.id);
      const detalle: [string, string][] = [
        ["Fecha", cuando], ["Modalidad", modalidad], ["Apoderado/a", c.apoderado], ["Correo", c.email], ["Teléfono", c.telefono],
        ["Participante", c.participante], ["Edad", c.edad], ["Motivo de consulta", c.motivo],
      ];

      // Aviso al equipo: si falla, la reserva no se pierde, pero se informa para que la familia escriba.
      let avisado = true;
      await enviar({
        to: AVISOS, reply_to: c.email,
        subject: `Nueva hora de psicología: ${fechaTexto(fecha)} ${hora} · ${c.participante || c.apoderado}`,
        html: marco("Nueva consulta individual de psicología", `<p style="font-size:16px;line-height:1.6">Una familia reservó una hora con ${PROFESIONAL} desde spectrumpro.cl/psicologia.</p>${tabla(detalle)}<p style="font-size:14px;color:#5d5a68;line-height:1.6">Responde este correo para escribirle directamente a la familia. La cita va adjunta para agregarla al calendario.</p>`),
        text: `Nueva consulta individual de psicología con ${PROFESIONAL}\n\n${detalle.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}`,
        attachments: [adjunto],
      }).catch((e) => { avisado = false; console.error("aviso equipo:", e.message); });

      await enviar({
        to: [c.email], reply_to: AVISOS,
        subject: `Tu hora de psicología con ${PROFESIONAL}: ${fechaTexto(fecha)}, ${hora} hrs`,
        html: marco(`¡Listo${c.apoderado ? ", " + esc(c.apoderado.split(" ")[0]) : ""}! Tu hora quedó reservada`, `<p style="font-size:16px;line-height:1.6">Reservaste una consulta individual de psicología con <b>${PROFESIONAL}</b>, psicólogo y arteterapeuta de SpectrumPro.</p>${tabla([["Fecha", cuando], ["Modalidad", modalidad], ["Lugar", c.modalidad === "online" ? "Te enviaremos el enlace de la videollamada antes de la sesión." : LUGAR], ["Participante", c.participante]])}<p style="font-size:16px;line-height:1.6">Si necesitas cambiar o cancelar la hora, responde este correo con al menos 24 horas de anticipación. La cita va adjunta para que la agregues a tu calendario.</p>`),
        text: `Tu hora quedó reservada.\n\nConsulta individual de psicología con ${PROFESIONAL}\nFecha: ${cuando}\nModalidad: ${modalidad}\n\nPara cambiarla o cancelarla, responde este correo con al menos 24 horas de anticipación.`,
        attachments: [adjunto],
      }).catch((e) => console.error("confirmación familia:", e.message));

      return json({ ok: true, cuando, avisado });
    }

    return json({ error: "Acción desconocida." }, 400);
  } catch (e) {
    console.error(accion, e);
    return json({ error: "No pudimos procesar tu solicitud. Inténtalo de nuevo en unos minutos." }, 500);
  }
});
