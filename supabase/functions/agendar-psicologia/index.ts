// Edge Function: agendar-psicologia (pública, se publica con --no-verify-jwt)
// La llama la agenda de https://spectrumpro.cl/psicologia (Consulta individual: Psicología con Vicente Bernal).
// Acciones (POST JSON):
//   { accion: "disponibles" } → las horas de las próximas semanas, cada una con libre: true/false.
//   { accion: "agendar", horas: [{ fecha, hora }, …] (hasta 6; o fecha y hora sueltas), apoderado, email, telefono, participante, edad, modalidad, motivo, web? }
//      → reserva las horas si siguen libres (todas o ninguna), avisa por correo a Vicente y a Rosario y le manda la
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
const MAX_HORAS = 6;         // horas que se pueden tomar en una misma reserva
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
function ics(c: Cita, horas: Hora[]) {
  const lugar = c.modalidad === "online" ? "Online (el enlace llega antes de la sesión)" : LUGAR;
  const texto = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SpectrumPro//Agenda Psicologia//ES", "METHOD:PUBLISH",
    ...horas.flatMap((h) => {
      const ini = utcDe(h.fecha, h.hora), fin = new Date(ini.getTime() + h.duracion * 60e3);
      return [
        "BEGIN:VEVENT", `UID:${h.id}@spectrumpro.cl`, `DTSTAMP:${utcIcs(new Date())}`, `DTSTART:${utcIcs(ini)}`, `DTEND:${utcIcs(fin)}`,
        `SUMMARY:${icsTexto(`Consulta de psicología · ${PROFESIONAL} · ${c.participante || c.apoderado}`)}`,
        `LOCATION:${icsTexto(lugar)}`,
        `DESCRIPTION:${icsTexto(`Familia: ${c.apoderado} (${c.email}${c.telefono ? ", " + c.telefono : ""})`)}`,
        "END:VEVENT",
      ];
    }),
    "END:VCALENDAR", "",
  ].join("\r\n");
  return { filename: "consulta-psicologia.ics", content: btoa(unescape(encodeURIComponent(texto))) };
}

type Hora = { id: string; fecha: string; hora: string; fin: string; duracion: number };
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
      // Una o varias horas (todas se reservan juntas, o ninguna).
      const crudas: unknown[] = Array.isArray(cuerpo.horas) ? cuerpo.horas.slice(0, 50) : [{ fecha: cuerpo.fecha, hora: cuerpo.hora }];
      const pedidas = [...new Map(crudas.map((x) => {
        const o = (x ?? {}) as Record<string, unknown>;
        const v = { fecha: String(o.fecha ?? ""), hora: String(o.hora ?? "") };
        return [`${v.fecha} ${v.hora}`, v] as const;
      })).values()].sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
      if (!pedidas.length || pedidas.some((x) => !/^\d{4}-\d{2}-\d{2}$/.test(x.fecha) || !/^\d{2}:\d{2}$/.test(x.hora))) return json({ error: "Elige un día y una hora de la agenda." }, 400);
      if (pedidas.length > MAX_HORAS) return json({ error: `Puedes reservar hasta ${MAX_HORAS} horas de una vez.` }, 400);
      const { fecha, hora } = pedidas[0];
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
      if (c.apoderado.length < 2) return json({ error: "Escribe tu nombre." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email) || c.email.length > 160) return json({ error: "Revisa tu correo: parece que le falta algo." }, 400);
      if (c.telefono.replace(/\D/g, "").length < 8) return json({ error: "Escribe un teléfono de contacto." }, 400);
      if (String(cuerpo.web ?? "").trim()) return json({ ok: true });   // campo trampa
      if (await excede(sb, req)) return json({ error: "Demasiados intentos. Espera unos minutos y vuelve a intentarlo." }, 429);

      const agendaActual = await agenda(sb);
      const horas: Hora[] = [];
      for (const x of pedidas) {
        const d = agendaActual.find((h) => h.fecha === x.fecha && h.hora === x.hora);
        const cual = `${fechaTexto(x.fecha)} a las ${x.hora}`;
        if (!d) return json({ error: `La hora del ${cual} ya no está disponible. Quítala y elige otra, por favor.`, ocupada: true }, 409);
        if (!d.libre) return json({ error: `Alguien acaba de reservar la hora del ${cual}. Quítala y elige otra, por favor.`, ocupada: true }, 409);
        const [hh, mm] = x.hora.split(":").map(Number), [fh, fm] = d.fin.split(":").map(Number);
        horas.push({ id: "", fecha: x.fecha, hora: x.hora, fin: d.fin, duracion: (fh * 60 + fm) - (hh * 60 + mm) || 60 });
      }
      c.duracion = horas[0].duracion;

      // Un solo insert: si alguna hora se ocupó entretanto, no se guarda ninguna.
      const grupo = crypto.randomUUID();
      const { data, error } = await sb.from("psicologia_citas")
        .insert(horas.map((h) => ({ ...c, fecha: h.fecha, hora: h.hora, duracion: h.duracion, grupo })))
        .select("id, fecha, hora");
      if (error) {
        if (/duplicate key/i.test(error.message)) return json({ error: horas.length > 1 ? "Alguien acaba de reservar una de esas horas. Elige otra, por favor." : "Alguien acaba de reservar esa hora. Elige otra, por favor.", ocupada: true }, 409);
        throw error;
      }
      for (const h of horas) h.id = (data ?? []).find((x: { id: string; fecha: string; hora: string }) => x.fecha === h.fecha && hhmm(x.hora) === h.hora)?.id ?? `${grupo}-${h.fecha}-${h.hora}`;
      const n = horas.length;
      const lista = horas.map((h) => `${fechaTexto(h.fecha)}, ${h.hora} a ${h.fin} hrs`);
      const cuando = lista.join("\n");
      const modalidad = c.modalidad === "online" ? "Online (videollamada)" : "Presencial";
      const adjunto = ics(c, horas);
      const detalle: [string, string][] = [
        [n > 1 ? `Horas (${n})` : "Fecha", cuando], ["Modalidad", modalidad], ["Apoderado/a", c.apoderado], ["Correo", c.email], ["Teléfono", c.telefono],
        ["Participante", c.participante], ["Edad", c.edad], ["Motivo de consulta", c.motivo],
      ];

      // Aviso al equipo: si falla, la reserva no se pierde, pero se informa para que la familia escriba.
      let avisado = true;
      await enviar({
        to: AVISOS, reply_to: c.email,
        subject: `Nueva hora de psicología: ${fechaTexto(fecha)} ${hora}${n > 1 ? ` y ${n - 1} más` : ""} · ${c.participante || c.apoderado}`,
        html: marco("Nueva consulta individual de psicología", `<p style="font-size:16px;line-height:1.6">Una familia reservó ${n > 1 ? `${n} horas` : "una hora"} con ${PROFESIONAL} desde spectrumpro.cl/psicologia.</p>${tabla(detalle)}<p style="font-size:14px;color:#5d5a68;line-height:1.6">Responde este correo para escribirle directamente a la familia. ${n > 1 ? "Las citas van adjuntas" : "La cita va adjunta"} para agregarla${n > 1 ? "s" : ""} al calendario.</p>`),
        text: `Nueva consulta individual de psicología con ${PROFESIONAL}\n\n${detalle.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}`,
        attachments: [adjunto],
      }).catch((e) => { avisado = false; console.error("aviso equipo:", e.message); });

      await enviar({
        to: [c.email], reply_to: AVISOS,
        subject: `Tu hora de psicología con ${PROFESIONAL}: ${fechaTexto(fecha)}, ${hora} hrs${n > 1 ? ` y ${n - 1} más` : ""}`,
        html: marco(`¡Listo${c.apoderado ? ", " + esc(c.apoderado.split(" ")[0]) : ""}! ${n > 1 ? "Tus horas quedaron reservadas" : "Tu hora quedó reservada"}`, `<p style="font-size:16px;line-height:1.6">Reservaste una consulta individual de psicología con <b>${PROFESIONAL}</b>, psicólogo y arteterapeuta de SpectrumPro.</p>${tabla([[n > 1 ? `Horas (${n})` : "Fecha", cuando], ["Modalidad", modalidad], ["Lugar", c.modalidad === "online" ? "Te enviaremos el enlace de la videollamada antes de la sesión." : LUGAR], ["Participante", c.participante]])}<p style="font-size:16px;line-height:1.6">Si necesitas cambiar o cancelar ${n > 1 ? "alguna hora" : "la hora"}, responde este correo con al menos 24 horas de anticipación. ${n > 1 ? "Las citas van adjuntas para que las agregues" : "La cita va adjunta para que la agregues"} a tu calendario.</p>`),
        text: `${n > 1 ? "Tus horas quedaron reservadas" : "Tu hora quedó reservada"}.\n\nConsulta individual de psicología con ${PROFESIONAL}\n${n > 1 ? "Horas" : "Fecha"}:\n${cuando}\nModalidad: ${modalidad}\n\nPara cambiarla o cancelarla, responde este correo con al menos 24 horas de anticipación.`,
        attachments: [adjunto],
      }).catch((e) => console.error("confirmación familia:", e.message));

      return json({ ok: true, cuando: lista, horas: n, avisado });
    }

    return json({ error: "Acción desconocida." }, 400);
  } catch (e) {
    console.error(accion, e);
    return json({ error: "No pudimos procesar tu solicitud. Inténtalo de nuevo en unos minutos." }, 500);
  }
});
