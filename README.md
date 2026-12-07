# SpectrumPro · Plataforma del equipo

Plataforma interna de [SpectrumPro](https://spectrumpro.cl/) para registrar la **asistencia** a los talleres, ver los **cumpleaños** y mantener la **ficha** de cada joven.

Sigue la estructura de la Plataforma II° Medio del Colegio Michelangelo: pantalla de carga, inicio de sesión, menú lateral plegable, barra inferior en el celular, roles, sección de Administración, auditoría e instalación como app (PWA). Usa **Supabase** en lugar de Firebase.

## Qué hace

| Sección | Contenido |
| --- | --- |
| **Panel** | Sesiones del día, próximos cumpleaños, asistencia semanal y jóvenes con menos de 75% de asistencia |
| **Asistencia** | Pasar lista por sesión de taller (Presente, Retraso, Ausente, Justificada) y resumen mensual por taller |
| **Cumpleaños** | Aviso por correo cada mañana con los cumpleaños de hoy y de dentro de 3 días (ver «Recordatorio de cumpleaños»). Separados en **Jóvenes** y **Profesores**: cumpleaños de hoy, de los próximos 30 días y calendario de 12 meses. Cada profesor añade su propia fecha (en la pestaña Profesores o pulsando su nombre en el menú); dirección también puede ponerla al editar una cuenta |
| **Fichas** | Datos personales, programa, talleres, beca, familia, apoyos, datos privados de salud e historial de asistencia |
| **Talleres semestrales** | Talleres del semestre agrupados por área (FormaPro arriba, luego Centro de Formación, Mentorías, SpectrumOnline, Terapia Ocupacional y al final Arte y Apoyo). Cada taller tiene horario, quién está a cargo y su correo, inscritos, y una ficha con pestañas **Información**, **Programa** (texto y PDF opcional) y **Afiches** (material promocional). Botón **Horario para imprimir**: grilla semanal que se arma sola y se imprime o guarda en PDF (o se descarga para Excel). Dirección crea y edita talleres, sube programa y afiches, y cambia el orden con flechas ↑ ↓ dentro de cada área |
| **Talleres de verano** | Lo mismo para los talleres de la temporada de verano; su horario imprimible va por fechas |
| **Talleres online** | Talleres por videollamada de cualquier temporada, con su enlace y un botón «Unirse». Se pasa lista igual que en los presenciales, que quedan en las dos secciones anteriores |
| **Inventario** | Todo el equipo. Los aparatos de la productora (cámaras, lentes, audio, luces, trípodes…) con su estado: **Disponible**, **En uso** (quién lo tiene, para qué y hasta cuándo), **Sin devolver** o **En reparación**. «Lo ocupo ahora», reservas a futuro de uno o varios aparatos a la vez, «Lo devolví» (con nota y aviso de falla), calendario semanal e historial con CSV. Dirección y el rol Equipo agregan, editan y quitan aparatos. El Panel muestra «Inventario hoy». Ver «Inventario» más abajo |
| **Sitio web** | Dirección y rol Equipo. Edita todo https://spectrumpro.cl: cada título, párrafo, botón e imagen de las 8 páginas y del pie, títulos para Google, secciones visibles, aviso superior, contacto y las listas (equipo, talleres, producciones, clientes…), con vista previa en vivo. Ver «Editar el sitio desde la plataforma» más abajo |
| **Posts** | Solo dirección. Estudio para crear posts de Instagram con la gráfica de la marca (reemplaza a Canva). Ver «Estudio de posts» más abajo |
| **Revisteros** | Dirección y rol Equipo. Edita la revista https://spectrumpro.cl/revisteros tomo por tomo: portada, editorial, secciones, autores, artículos (bloque por bloque) y juegos; crea tomos nuevos y los muestra u oculta, con vista previa en vivo. Ver «Revisteros» más abajo |
| **Comunidad** | Dirección y rol Equipo. Boletines por correo para quienes se suscriben en https://spectrumpro.cl/comunidad: escribirlos con vista previa, enviarse una prueba y mandarlos a todas las personas suscritas; lista de suscriptores con baja y CSV. Ver «Comunidad» más abajo |
| **Administración** | Invitar cuentas y asignar roles, auditoría de cambios y exportación a CSV |

El menú tiene dos submenús: **Gestión** (**Asistencia**, **Cumpleaños**, **Fichas**, **Talleres semestrales**, **Talleres de verano**, **Talleres online** e **Inventario**) y **Edición** (**Posts**, **Tienda**, **Sitio web**, **Revisteros** y **Comunidad**); **Panel** (arriba) y **Administración** (abajo) quedan aparte. Los submenús se despliegan en el menú lateral; con el menú plegado o en el celular se abren como una ventanita. Cada persona ve solo las secciones que su rol permite, y si no puede abrir ninguna de un submenú, ese submenú no aparece.

Al pie del menú lateral, el botón **Página principal** abre https://spectrumpro.cl en una pestaña nueva (en el celular es el ícono del globo junto al avatar, y en la pantalla de inicio de sesión está el botón «Ir a spectrumpro.cl»). La interfaz usa la misma gráfica del sitio público: fondo papel, títulos en Archivo Black, texto en Inter y botones en forma de píldora, con modo oscuro.

### Roles

| Rol | Qué ve y qué puede hacer |
| --- | --- |
| **Dirección** (`admin`) | Todo. Gestiona cuentas, talleres y fichas, y ve la auditoría |
| **Terapeuta** (`terapeuta`) | Todo el alumnado, incluidos los datos privados (medicación y observaciones). Crea y edita fichas. Pasa lista en cualquier taller |
| **Tallerista** (`tallerista`) | Solo a quienes están inscritos en sus talleres: datos de contacto, apoyos y alergias. Pasa lista solo en sus talleres. Ve los cumpleaños de todo el alumnado y del equipo (nombre y fecha) |
| **Equipo** (`equipo`) | Personas que no pasan lista ni ven fichas (gestión, asistentes, productora). Ven los talleres (horario y quién está a cargo) y los cumpleaños de jóvenes y equipo, ponen el suyo y editan la tienda y el sitio web |

Los permisos se aplican **en la base de datos** con políticas RLS. Aunque alguien modifique la página en su navegador, Supabase no le entrega datos que su rol no puede ver.

## Probarla sin configurar nada

No hay que compilar nada: son archivos estáticos (HTML, CSS y JavaScript sin dependencias; `supabase-js` se carga desde jsDelivr). Sírvelos con cualquier servidor local, por ejemplo:

```bash
python3 -m http.server 8000
```

y abre <http://localhost:8000>. (Abrir `index.html` directamente también funciona, pero el service worker solo se activa con `http://localhost` o `https://`.)

Si `config.js` no tiene datos de Supabase, la plataforma entra en **modo demostración**: eliges un rol y recorres la plataforma con jóvenes ficticios guardados solo en ese navegador. Para probar así con este repositorio, deja vacíos `supabaseUrl` y `supabaseAnonKey` en una copia local (sin subir el cambio).

## Conectar Supabase

### 1. Crear el proyecto

1. Crea un proyecto en [supabase.com](https://supabase.com). Elige la región São Paulo (`sa-east-1`), que es la más cercana a Chile.
2. En **SQL Editor**, ejecuta **en orden** los archivos de `supabase/migrations/`. En un proyecto ya creado basta con ejecutar los que falten; todos se pueden volver a ejecutar sin romper nada.

   | Archivo | Qué hace |
   | --- | --- |
   | `20261120000000_spectrumpro.sql` | Tablas, permisos por rol (RLS) y auditoría |
   | `20261120010000_talleres_unicos.sql` | Quita talleres duplicados e impide que se repitan |
   | `20261124000000_cumpleanos_equipo.sql` | Fecha de nacimiento en las cuentas del equipo |
   | `20261124010000_mi_fecha_nac.sql` | Cada persona del equipo pone su propio cumpleaños |
   | `20261124020000_emergencia2.sql` | Segundo contacto de emergencia en la ficha |
   | `20261124030000_talleres_sitio_web.sql` | Talleres, módulos y mentorías publicados en spectrumpro.cl |
   | `20261124040000_rol_equipo.sql` | Rol **Equipo** |
   | `20261124050000_encuesta_muestra.sql` | Tabla de la encuesta de la Muestra Audiovisual |
   | `20261124060000_tienda.sql` | Tienda: productos, contacto y bucket de fotos |
   | `20261124070000_tienda_equipo.sql` | El rol Equipo también edita la tienda |
   | `20261125000000_ficha_cualitativa.sql` | Ficha cualitativa del participante (formulario web) |
   | `20261126010000_talleres_temporada.sql` | Separa los talleres en semestrales y de verano |
   | `20261126020000_talleres_verano_2026.sql` | Fechas, objetivo, edad y nota de los talleres; carga los talleres de verano de diciembre 2026 y enero 2027 |
   | `20261126030000_talleres_online.sql` | Modalidad (presencial u online) y enlace de la videollamada; los talleres de SpectrumOnline pasan a online |
   | `20261127000000_talleres_afiches_programa_correo.sql` | Correo de quien está a cargo, programa escrito, afiches (bucket privado `afiches`) y orden inicial por área |
   | `20261127010000_recordatorio_cumpleanos.sql` | Aviso de cumpleaños por correo: quién lo recibe y el reloj diario (pg_cron) |
   | `20261127020000_sitio_web.sql` | Contenido del sitio público editable desde la plataforma (tablas `sitio_textos` y `sitio_elementos`, bucket público `sitio`) con el contenido actual ya cargado |
   | `20261128000000_sitio_web_completo.sql` | Listas «Cinta de la portada» y «Clientes» con su contenido actual |
   | `20261129000000_comunidad.sql` | Comunidad: listas «Recursos» y «Podcasts» del sitio, suscriptores, boletines y bucket público `documentos` (ver «Comunidad») |
   | `20261130000000_comunidad_comentarios.sql` | Reacciones y comentarios (con moderación) en los boletines de la página Comunidad |
   | `20261201130000_psicologia_agenda.sql` | Agenda de la Consulta individual de Psicología (horarios, días bloqueados y citas). Ver «Consulta individual: Psicología» |
   | `20261202000000_inventario.sql` | Inventario: aparatos, reservas sin choques y bucket público `inventario` para las fotos. Parte vacío. Ver «Inventario» |
   | `20261202010000_mentorias_agenda.sql` | Agenda de las Mentorías individuales (horarios, días bloqueados y citas). Ver «Mentorías: agenda» |
   | `20261203000000_citas_panel.sql` | Reservas de varias horas y sección «Citas» de la plataforma (Dirección y Terapeutas cambian el estado). Ver «Citas» |
   | `20261203010000_sitio_aviso_monty.sql` | Aviso superior del sitio para votar por Monty, finalista de la mascota de Santiago 2027 (reemplaza el aviso que hubiera; se cambia en **Sitio web → Aviso**) |
   | `20261203020000_patreon_enlace.sql` | El enlace de Patreon pasa a `patreon.com/c/spectrumpro` (solo si no se había editado) |
   | `20261204000000_revisteros.sql` | Revisteros editable desde la plataforma: tabla `revista_tomos` (un tomo por fila) y función pública `revista_publica`. Ver «Revisteros» |

3. En el mismo editor, ejecuta `supabase/seed.sql` para cargar los talleres iniciales. Los horarios son de ejemplo; después se ajustan desde la plataforma.
4. Ejecuta también, en orden, las demás migraciones de `supabase/migrations/`. La de `…_programa_taller.sql` crea el espacio de archivos privado `programas` (Storage) donde se guarda el PDF con el programa de cada taller: todo el equipo activo lo puede abrir y solo dirección lo sube o lo quita. Acepta solo PDF de hasta 10 MB.

### 2. Configurar el acceso

En **Authentication**:

1. **Sign In / Providers → Email**: desactiva **Allow new users to sign up**. Así solo entran personas invitadas por dirección. Aunque alguien lograra registrarse, su cuenta nace sin rol y no ve nada.
2. **URL Configuration**: en **Site URL** pon `https://gestionspectrumpro.cl` y agrega `https://gestionspectrumpro.cl/**` en **Redirect URLs** (así funcionan los enlaces de invitación y de recuperación de contraseña).
3. **Emails** (opcional): traduce al español los correos de invitación y de recuperación de contraseña.
4. **Emails → SMTP Settings**: activa **Enable custom SMTP** para que los correos salgan por Resend desde el dominio propio (el servicio de correo incluido en Supabase solo envía unos pocos por hora):
   - **Sender email**: `no-responder@gestionspectrumpro.cl` · **Sender name**: `SpectrumPro`
   - **Host**: `smtp.resend.com` · **Port**: `465` · **Username**: `resend`
   - **Password**: una API key de Resend con permiso *Sending access* limitado al dominio `gestionspectrumpro.cl` (verificado en Resend, región São Paulo).
   Después, en **Rate Limits**, sube el límite de correos por hora (por ejemplo a 100).
5. **Emails → Templates**: pega las plantillas con la gráfica de la marca que están en `supabase/templates/` (en cada una, el *Subject* y el contenido HTML completo del archivo):

   | Plantilla en Supabase | Archivo | Subject |
   |---|---|---|
   | Invite user | `invitacion.html` | `Te invitaron a la plataforma de SpectrumPro` |
   | Reset password | `recuperar.html` | `Restablece tu contraseña de SpectrumPro` |
   | Change email address | `cambio-correo.html` | `Confirma tu nuevo correo en SpectrumPro` |
   | Magic link | `enlace-acceso.html` | `Tu enlace para entrar a SpectrumPro` |

   El logo de los correos es `assets/correo/logo.png` (PNG, porque Gmail y Outlook no muestran SVG) y se carga desde `https://gestionspectrumpro.cl`.

### 3. Crear la primera cuenta de dirección

1. **Authentication → Users → Add user → Create new user**: escribe tu correo y una contraseña y marca **Auto Confirm User**.
2. En **SQL Editor**, ejecuta:

   ```sql
   update public.perfiles
   set rol = 'admin', activo = true, nombre = 'Tu nombre'
   where email = 'tu-correo@spectrumpro.cl';
   ```

Las demás cuentas se invitan desde **Administración → Cuentas del equipo**.

### 4. Publicar la función para invitar cuentas

La invitación necesita la clave secreta de Supabase, así que se ejecuta en el servidor (una *Edge Function*) y nunca en el navegador.

Con la [CLI de Supabase](https://supabase.com/docs/guides/cli):

```bash
supabase login
```

```bash
supabase link --project-ref TU_PROJECT_REF
```

```bash
supabase functions deploy gestionar-usuario
```

O desde el panel: **Edge Functions → Deploy a new function → Via Editor**, con el nombre `gestionar-usuario` y el contenido de `supabase/functions/gestionar-usuario/index.ts`.

### 4b. Recordatorio de cumpleaños por correo

1. Ejecuta `supabase/migrations/20261127010000_recordatorio_cumpleanos.sql` (activa `pg_cron` y `pg_net`, genera sola la clave del reloj en Vault y programa el envío diario a las 11:00 UTC, es decir 08:00 de Chile en verano y 07:00 en invierno).
2. Guarda la API key de Resend como secreto de las funciones (es la misma que se usa como contraseña en **SMTP Settings**; o crea una nueva en resend.com → API Keys):

   ```bash
   supabase secrets set RESEND_API_KEY=re_xxxxxxxx
   ```

   (Desde el panel: **Edge Functions → Secrets**.)
3. Publica la función **sin** verificación de JWT, porque el reloj no inicia sesión (la función comprueba ella misma la clave del reloj o que quien la llama sea de dirección):

   ```bash
   supabase functions deploy recordatorio-cumpleanos --no-verify-jwt
   ```

   Desde el panel: crea la función `recordatorio-cumpleanos` con el contenido de `supabase/functions/recordatorio-cumpleanos/index.ts` y desactiva **Enforce JWT verification** en sus ajustes.
4. En la plataforma, **Cumpleaños → Enviarme una prueba** envía un correo de prueba a tu cuenta.

Lo reciben las cuentas activas que tengan marcado **Recibir por correo el aviso de cumpleaños** (al ejecutar la migración se marca a toda dirección). Se cambia en **Administración → Cuentas del equipo → editar cuenta**. Si un día no hay cumpleaños hoy ni en 3 días, no llega nada.

### 5. Conectar la página

En `config.js` pega la **Project URL** y la **Publishable key** (Project Settings → API Keys):

```js
window.SPECTRUMPRO_CONFIG = {
  supabaseUrl: 'https://xxxx.supabase.co',
  supabaseAnonKey: 'sb_publishable_...',
};
```

La publishable key es pública por diseño: la seguridad la dan las políticas RLS. **Nunca** pongas una *secret key* ni la `service_role` key en este archivo.

### 6. Publicar la plataforma

Son archivos estáticos y se publican en **Cloudflare** como un Worker de solo archivos estáticos (`wrangler.jsonc`), sin comando de build. El dominio oficial es **https://gestionspectrumpro.cl** y su DNS está en Cloudflare. Lo que no se publica (README, `herramientas/`, migraciones, el código de las Edge Functions, `.github/`…) está en `.assetsignore`. Cada cambio que llega a `main` se publica solo (Workers Builds).

**Cómo está armado en Cloudflare**:

| Dónde | Qué |
| --- | --- |
| Workers & Pages → `spectrumpro-plataforma` | Conectado a este repositorio, rama `main`, ruta `/`, sin build, despliegue `npx wrangler deploy`. El nombre debe coincidir con el de `wrangler.jsonc` |
| Ese Worker → **Domains** | Dominios propios `gestionspectrumpro.cl` y `www.gestionspectrumpro.cl` (Cloudflare crea sus registros DNS y el certificado) |
| Dominio → **Rules** | Regla de redirección «Redirect from WWW to root» (301, con *Preserve query string*) |
| Dominio → **DNS → Records** | Solo los de Resend, todos en **DNS only** (nube gris): `TXT resend._domainkey` (DKIM), `CNAME rsend → rsend-sae1.forge.rmta.net`, `CNAME send → send.forge.rmta.net` y `TXT _dmarc` (`v=DMARC1; p=none;`) |

Los correos de cumpleaños, comunidad y boletín salen de `no-responder@gestionspectrumpro.cl` por Resend: si se borran esos registros o quedan *Proxied* (nube naranja), dejan de enviarse. Resend → **Domains → gestionspectrumpro.cl** muestra los que pide y si están verificados.

**Cómo se movió desde Vercel** (diciembre de 2026; sirve de guía para mover `spectrumpro.cl`). El orden evita cortes:

1. **Publicar el Worker primero**: Workers & Pages → **Create → Import a repository** con la configuración de la tabla. Revisar que la dirección de prueba `…workers.dev` cargue (el inicio de sesión solo funciona en el dominio verdadero, porque Supabase solo acepta ese).
2. **Agregar el dominio** a Cloudflare (**Domains → Onboard a domain**, plan Free) y comparar los registros que encontró con los de Resend y los del DNS anterior. **El escaneo no encontró los dos `CNAME` de Resend** (`rsend` y `send`): hubo que agregarlos a mano. Los registros de Vercel (`A` → `216.150.1.1` y `CNAME www`) se dejaron en **DNS only** para que la plataforma siguiera en Vercel durante el cambio. El aviso *«Proxying is required…»* se ignora.
3. En **NIC Chile**, cambiar los servidores de nombre por los dos de Cloudflare (desactivar antes DNSSEC si estuviera activo) y esperar a que el dominio diga **Active** (en **Domains**, o con *Check nameservers now* en su Overview).
4. **Pasar al Worker** (corte de uno o dos minutos): borrar el `A` y el `CNAME www` de Vercel y, enseguida, en el Worker → **Domains → Add Domain**, agregar el dominio con *Subdomain* vacío y otra vez con `www`, ambos en *Production*. Si un registro anterior sigue en el DNS, el dominio no se agrega (a veces sin mostrar error).
5. **Regla de `www`**: al publicarla, Cloudflare avisa *«This rule may not apply to your traffic»* porque no ve un registro proxied de `www`. Es un falso aviso (`www` es dominio del Worker): elegir **Ignore and deploy rule anyway** y **no** crear el registro que ofrece.
6. **Probar**: iniciar sesión, «¿Olvidaste tu contraseña?» (llega el correo, lo que confirma Resend, y su enlace vuelve a `https://gestionspectrumpro.cl/`), `…/encuesta.html` y `www` → sin `www`. En Supabase no se cambia nada: la dirección es la misma. Quien tenga la plataforma instalada como app puede ver la versión guardada la primera vez; basta con recargar.
7. Quitar `gestionspectrumpro.cl` y `www` del proyecto de la plataforma en Vercel.

**Volver atrás** (si hiciera falta): en el Worker, quitar los dos dominios y crear de nuevo en Cloudflare el `A` → `216.150.1.1` y el `CNAME www` → `gestionspectrumpro.cl` en DNS only, y volver a agregar el dominio en Vercel.

**Direcciones**: Cloudflare sirve las páginas sin `.html` (`/encuesta`, `/ficha-participante`) y redirige las direcciones con `.html` a ellas, así que los enlaces y códigos QR antiguos (`…/encuesta.html`) siguen funcionando; `/index.html` lleva a `/`. Las etiquetas Open Graph de `index.html` y `encuesta.html` ya apuntan a este dominio. La tienda está en el sitio público (https://spectrumpro.cl/tienda); `tienda/index.html` de la plataforma solo redirige allá los enlaces antiguos.

**Probar en local**: `npx wrangler dev` en la raíz del repositorio (abre http://localhost:8787). `npx wrangler deploy --dry-run` revisa la configuración sin publicar.

## Inventario

Sección **Gestión → Inventario**, para saber qué aparato está libre, quién lo tiene y para cuándo está reservado.

1. Ejecuta `supabase/migrations/20261202000000_inventario.sql` en el **SQL Editor**. Activa `btree_gist` (viene con Supabase), crea las tablas `inventario_equipos` e `inventario_reservas` y el bucket público `inventario` para las fotos (JPG, PNG o WebP de hasta 3 MB). El inventario parte vacío: Dirección o el rol Equipo agregan cada aparato con **+ Nuevo aparato**.
   - **Tipo automático**: al escribir el nombre (o la marca) se elige solo el tipo: Cámaras, Lentes, Audio, Iluminación, Trípodes y estabilizadores, Monitoreo y proyección, Computación o Accesorios. Por ejemplo, «Micrófono Rode» va a Audio, «Canon 50 mm» a Lentes y «Batería de cámara» a Accesorios. Si no lo reconoce o se equivoca, se elige a mano; en los aparatos ya guardados se respeta el tipo que tienen.
   - La primera versión de esta migración cargaba 31 aparatos de ejemplo. Para quitarlos (con sus reservas), ejecuta `supabase/quitar-aparatos-de-ejemplo.sql` en el SQL Editor; no toca los aparatos agregados con otro nombre.
2. Cómo se usa:
   - **Lo ocupo ahora**: el aparato queda a tu nombre hasta la hora que indiques. **Reservar**: lo apartas desde y hasta una fecha y hora; puedes elegir varios aparatos a la vez (por ejemplo, cámara, trípode y micrófono para un rodaje).
   - **Lo devolví**: lo deja disponible al tiro, aunque fuera antes de la hora reservada. Se puede dejar una nota («la batería quedó al 20%») y marcar **Tiene una falla o le falta algo**: el aviso aparece en la tarjeta del aparato hasta su próximo uso.
   - Si alguien no lo devuelve a tiempo, aparece como **Sin devolver** en el inventario y en el Panel, y sigue contando como ocupado.
   - **Calendario**: semana a semana, las reservas de cada aparato; el «+» de un día libre abre una reserva para ese día. **Historial**: el último año de usos, con descarga en CSV.
3. Permisos (los aplica la base de datos):
   - Todas las cuentas activas ven el inventario y reservan **a su propio nombre**, y solo cambian, devuelven o cancelan sus reservas.
   - **Dirección** y el rol **Equipo** además agregan, editan y quitan aparatos, los marcan **En reparación** (así nadie los puede reservar) y pueden devolver o cancelar las reservas de otras personas.
   - La base de datos rechaza dos reservas del mismo aparato que se crucen, y la hora de devolución la pone el servidor. Cada cambio queda en la auditoría.

## Sitio web público (spectrumpro.cl)

`sitio-web/` es el sitio público que reemplaza al WordPress de https://spectrumpro.cl: Inicio, Nosotros, Formación, Arte y Apoyo, Productora, Comunidad, Tienda, Colabora y Contacto. Son archivos estáticos, separados de la plataforma: se publican como un **segundo proyecto de Vercel** desde este mismo repositorio, así gestionspectrumpro.cl no cambia.

1. En Vercel: **Add New → Project**, importa este repositorio y en **Root Directory** elige `sitio-web`. Framework: *Other*, sin comando de build.
2. En ese proyecto nuevo: **Settings → Domains → Add**, escribe `spectrumpro.cl` y también `www.spectrumpro.cl` (Vercel redirige uno al otro).
3. En el panel DNS del dominio (donde está registrado spectrumpro.cl) cambia **solo** los registros web que indica Vercel: el `A` de `spectrumpro.cl` (hoy apunta al hosting de WordPress) y el `CNAME` de `www`. **No toques los registros `MX`, `TXT` (SPF, DKIM, DMARC) ni los de correo**, o dejará de funcionar administracion@spectrumpro.cl.
4. Espera a que Vercel marque el dominio como válido (minutos a unas horas) y revisa el sitio. El WordPress sigue existiendo en su hosting; si algo falla, basta con devolver el registro `A` a su valor anterior (anótalo antes de cambiarlo).

`sitio-web/vercel.json` activa direcciones limpias (`/nosotros` en vez de `/nosotros.html`) y redirige las direcciones antiguas de WordPress (`/quienes-somos`, `/nuestros-talleres`, `/arte-terapia`, `/formapro`…) a su página nueva, para no perder enlaces ni posicionamiento en Google.

### Publicar en Cloudflare (en lugar de Vercel)

Los dos sitios también se pueden publicar en Cloudflare, cada uno como un **Worker de solo archivos estáticos** conectado a este repositorio (Workers Builds), sin comando de build:

| Proyecto en Cloudflare | Dominio | Root directory | Configuración |
| --- | --- | --- | --- |
| `spectrumpro-plataforma` | gestionspectrumpro.cl | `/` | `wrangler.jsonc` y `.assetsignore` (lo que no se publica: README, herramientas, migraciones…) |
| `spectrumpro-sitio` | spectrumpro.cl | `sitio-web` | `sitio-web/wrangler.jsonc` y `sitio-web/_redirects` |

- **Direcciones**: igual que en Vercel. `/nosotros` sirve `nosotros.html`, `/nosotros.html` lleva a `/nosotros` y no hay barra final (`html_handling: drop-trailing-slash`). Las direcciones que no existen muestran `404.html` con código 404.
- **Redirecciones**: `sitio-web/_redirects` se genera desde `sitio-web/vercel.json` con `node herramientas/redirecciones.mjs` (`revisteros.mjs` lo llama solo y la acción de GitHub lo sube). No lo edites a mano: cambia `vercel.json` y vuelve a generarlo.
- **www → sin www**: no cabe en `_redirects`. En Cloudflare, en cada dominio: **Rules → Redirect Rules → plantilla «Redirect from WWW to root»** (301, conservando la ruta y la consulta).
- **Tomos y artículos nuevos de Revisteros** (sin página estática todavía): `404.html` carga `revisteros/plantilla.html`, que los pinta con los datos de Supabase. En Vercel lo hacen los `rewrites` de `vercel.json`.
- **Probar en local**: `npx wrangler dev` dentro de `sitio-web/` o en la raíz.
- **Correo**: al pasar un dominio a Cloudflare, los registros `MX` y `TXT` (SPF, DKIM, DMARC, Resend, Google) deben quedar idénticos y en **DNS only** (nube gris), o dejan de funcionar los correos de @spectrumpro.cl y los envíos de Resend. El escaneo de Cloudflare no siempre los encuentra todos: compáralos con el DNS anterior y con Resend → Domains antes de cambiar los servidores de nombre (ver «6. Publicar la plataforma», donde faltaron los `CNAME` de Resend).

### Google (SEO)

- `sitio-web/404.html` es la página de «no encontrada»: Vercel la muestra sola (con código 404) ante cualquier dirección que no exista. Lleva la cabecera y el pie del sitio, accesos a las secciones y no se indexa en Google.
- `sitio-web/sitemap.xml` y `sitio-web/robots.txt` le indican a Google qué páginas indexar. Si se agrega una página, súmala al sitemap.
- Cada página tiene un título con palabras de búsqueda, descripción, Open Graph y datos estructurados (`application/ld+json`): la organización con dirección, teléfono, correo, horario y redes en Inicio y Contacto, y migas de pan en el resto.
- **Contenido escrito en el HTML**: las listas que se editan en la plataforma (talleres, equipo, producciones, servicios, clientes, recursos, episodios, Cine Club…) y los bloques de párrafos (misión, visión, propósito, textos de Formación, Productora, Arte y Apoyo, Colabora) quedan escritos en cada `.html`, así Google y los buscadores que no ejecutan JavaScript los leen sin esperar a que se pinten. Los escribe `node herramientas/sitio-estatico.mjs` (con `--supabase`, con lo publicado en la plataforma; sin él, con el respaldo `sitio-web/sitio/contenido.js`) usando las mismas plantillas de `sitio-web/sitio/sitio.js`, oculta las secciones cuya lista quedó vacía y actualiza la fecha de esas páginas en `sitemap.xml`. La acción `.github/workflows/revisteros.yml` lo corre cada 3 horas, así que lo editado en «Sitio web» también llega al HTML solo. En el navegador, `sitio.js` sigue reemplazando ese contenido con lo más reciente.
- La plataforma (gestionspectrumpro.cl) lleva `noindex` para que no compita con el sitio en las búsquedas de «SpectrumPro».
- Tras publicar en spectrumpro.cl: en [Google Search Console](https://search.google.com/search-console) agrega la propiedad de dominio `spectrumpro.cl` (se verifica con un registro `TXT` en el DNS), envía `https://spectrumpro.cl/sitemap.xml` y pide indexar la portada.
- En [Google Business Profile](https://business.google.com) crea o reclama la ficha de SpectrumPro con la misma dirección, teléfono y sitio web: es lo que hace aparecer el negocio en Maps y en el recuadro de la derecha.

### Revisteros (spectrumpro.cl/revisteros)

Revisteros es la revista audiovisual juvenil de SpectrumPro, ordenada por tomo y armada como una revista de verdad. Usa la cabecera, el pie, los colores y la tipografía del resto del sitio.

- **`/revisteros`, el revistero**: muestra el último número con su portada y sus secciones, y abajo el estante con todos los tomos, del más nuevo al más antiguo.
- **`/revisteros/tomo-<n>`, el tomo**: abre con la portada de la revista (cabecera, foto, titulares con su página y código de barras), sigue con el sumario numerado por página, el editorial, el equipo, cada sección con su página de apertura (número grande y collage) y sus artículos, A Fondo y los juegos. Cada bloque lleva arriba el folio de revista: tomo, sección y número de página.
- **`/revisteros/tomo-<n>/<artículo>`, el artículo**: migas (Revisteros / Tomo / Sección), sus páginas dentro del tomo, letra capitular, autor, y los botones de página anterior y siguiente siguen el orden del sumario.
- **Números de página**: los calcula el generador (portada 1, sumario 2–3, editorial 4–5, equipo 6, una apertura por sección y cada artículo según su largo y sus imágenes), así que se reordenan solos al agregar o quitar artículos.
- **Editar desde la plataforma**: en **Edición → Revisteros** (Dirección y rol Equipo) se elige el tomo y se edita en pestañas: **Portada** (color, foto, logo y hasta 3 titulares que llevan a sus artículos; la frase grande de la portada es el título del editorial), **Editorial**, **Secciones** (título, texto y collage, en el orden del sumario), **Autores** (nombre y foto), **Artículos** (título, sección, autor, dirección y el texto como bloques: párrafo, subtítulo, imagen con pie, video de YouTube, dato, lista y enlace; un texto pegado con líneas en blanco se separa solo en párrafos) y **Juegos**. Los cambios quedan como borrador en ese navegador hasta **Guardar y publicar**; **Vista previa en vivo** muestra la página tal como quedará. **+ Nuevo tomo** crea uno (oculto hasta marcar **Mostrar en el sitio**), y puede copiar las secciones, los autores y los juegos del último. Las imágenes se suben al bucket público `sitio`.
- **Cómo llega al sitio**: lo guardado va a la tabla `revista_tomos` de Supabase (requiere `supabase/migrations/20261204000000_revisteros.sql`). Cada página de la revista lee la función `revista_publica` y, si lo publicado es distinto de lo que trae la página, la vuelve a pintar en el navegador con `sitio-web/revisteros/revista.js` (el mismo archivo con que el comando arma las páginas). Un tomo oculto muestra «No encontramos esta página». Un tomo que nunca se guardó en la plataforma se ve tal como viene en sus páginas estáticas. Los tomos y artículos nuevos, sin página estática, los sirve `sitio-web/revisteros/plantilla.html` (ver `rewrites` en `sitio-web/vercel.json`).
- **Contenido en el repositorio**: un archivo por tomo, `sitio-web/revisteros/datos/tomo-<n>.json`, con la misma forma que guarda la plataforma: portada, editorial, secciones (su orden es el del sumario), autores, artículos con sus bloques y juegos. `datos/indice.json` lista los tomos que tienen páginas estáticas.
- **Imágenes**: las propias de la revista están en `sitio-web/revisteros/img/`, en formato WebP. Las de autor son fotos de cada persona (420 × 525).
- **Estilos y visor**: `sitio-web/revisteros/revisteros.css` tiene los estilos propios de la revista y `revisteros.js` es el visor que amplía las imágenes y el que trae lo editado en la plataforma.
- **Páginas al día, solas**: lo publicado en la plataforma se ve en el sitio apenas se guarda, y además la acción de GitHub `.github/workflows/revisteros.yml` revisa Supabase cada 3 horas. Si algo cambió, regenera las páginas estáticas (las que lee Google, con su mapa del sitio), las sube a `main` y Vercel publica el sitio de nuevo. Nadie tiene que ejecutar nada. Para forzarla: GitHub → **Actions** → **Revisteros** → **Run workflow**. Si `main` está protegida contra pushes directos, hay que permitirle a GitHub Actions empujar a `main`.
- **El comando** (lo usa la acción; a mano solo hace falta tras cambiar el diseño): `node herramientas/revisteros.mjs` regenera el revistero, cada tomo, todos los artículos, la plantilla y sus entradas en `sitemap.xml` (la fecha de cada página cambia solo si la página cambió), y copia la cabecera y el pie de `sitio-web/psicologia.html`, así que conviene ejecutarlo de nuevo después de cambiar el menú o el pie del sitio. Con `--supabase` antes trae lo publicado en la plataforma y actualiza los JSON (borra los tomos ocultos).
- **Enlaces antiguos**: el Tomo 4 se publicó primero con sus artículos en `/revisteros/<artículo>`; el comando mantiene en `sitio-web/vercel.json` las redirecciones de esas direcciones a `/revisteros/tomo-4/<artículo>`.
- **Juegos**: siguen alojados en sus propios sitios (app-sorteos.com y puzzel.org); la plataforma solo guarda su título, texto y enlace.

### Editar el sitio desde la plataforma

Todo el sitio se edita en https://gestionspectrumpro.cl, sección **Sitio web** (dirección y rol Equipo):

| Pestaña | Qué se edita |
| --- | --- |
| **Páginas** | Una por página (Inicio, Nosotros, Formación, Arte y Apoyo, Productora, Tienda, Colabora, Contacto) más el **Pie de página**, ordenada por secciones: cada antetítulo, título, párrafo, botón, enlace del índice e imagen (con su descripción para lectores de pantalla), el **título y la descripción para Google** (con una muestra de cómo se ve el resultado) y el interruptor **Mostrar esta sección**. Un buscador encuentra cualquier texto en todo el sitio |
| **Contacto y enlaces** | Dirección, WhatsApp, correo, Instagram, YouTube, LinkedIn, Patreon y el formulario de inscripción (todos los botones «Inscríbete» llevan ahí). Un enlace vacío oculta su ícono o botón |
| **Aviso** | Franja de color arriba de todas las páginas (texto, enlace y color) para anunciar inscripciones, una muestra o un cambio de horario. Las visitas pueden cerrarla |
| **Listas** | Equipo, Valores, Talleres, Módulos FormaPro, Mentorías, Actividades, Arte y Apoyo, Servicios, Producciones, **Clientes** (logos) y **Cinta de la portada**. Cada elemento se crea, edita, duplica, oculta (ojo), elimina y ordena con flechas ↑ ↓ |
| **Copia de seguridad** | Descarga todo el contenido en JSON y lista los últimos textos editados |

- **Borrador y publicación**: los cambios de texto se juntan en un borrador (no se pierden al cambiar de pestaña o de página) y una barra abajo los **publica todos juntos** o los descarta. Cada campo muestra «Sin guardar» o «Editado» (con la fecha) y tiene **Restaurar original**, que lo devuelve al texto que trae el HTML. La plataforma avisa si se intenta cerrar con cambios sin guardar.
- **Vista previa en vivo**: abre spectrumpro.cl en un panel al lado (en tamaño computador o celular) y muestra cada cambio mientras se escribe, sin publicarlo; al entrar a un campo, la vista previa salta a ese texto y lo marca. Funciona con el sitio publicado con esta versión de `sitio-web/sitio/sitio.js`.
- **Imágenes**: se suben desde el computador o el celular (se reducen en el navegador y las PNG o WebP mantienen la transparencia) o se eligen de la **galería**, que reúne las imágenes del sitio y las ya subidas al bucket `sitio`.
- Se valida lo importante antes de publicar: WhatsApp con código de país, correo, enlaces con `https://` (o una página del sitio, como `/formacion`), videos de YouTube y asteriscos cerrados en las frases con resaltado (`*a tu medida*`).

Para activarlo, ejecuta en **SQL Editor**, en orden, `supabase/migrations/20261127020000_sitio_web.sql` (tablas, permisos, bucket y el contenido actual) y `supabase/migrations/20261128000000_sitio_web_completo.sql` (listas de clientes y cinta) y `supabase/migrations/20261201000000_sitio_web_ajustes.sql` (correo contacto@, Roberto fuera del equipo, nuevos módulos de FormaPro, Cocina en FormaPro y Cuentos con Vellón). Para los **talleres de verano** de spectrumpro.cl/formacion#verano, ejecuta además `supabase/migrations/20261201010000_sitio_talleres_verano.sql` (lista «Talleres de verano»: fechas, días y horario, objetivo y detalles; se edita en **Sitio web → Talleres de verano** y la sección se oculta sola si la lista queda vacía). Para dividir el **equipo** por grupos (Equipo, Arte y apoyo, En formación), ejecuta `supabase/migrations/20261201020000_sitio_equipo_grupos.sql` (asigna un grupo a cada persona, suma a Francisco Balbi, Josue Lacomas, Simón Hernández y Fernando Garay en «En formación», todos con el mismo color de fondo, y quita a Pedro González del equipo y de Teatro) y luego `supabase/migrations/20261201050000_sitio_equipo_arte_apoyo.sql` (junta dirección y profesores en «Equipo» y deja a Laura Quintana, Vicente Bernal y Paula Jiménez en «Arte y apoyo») y `supabase/migrations/20261201060000_sitio_equipo_josue.sql` (le da a Josue Lacomas el mismo cargo y la misma presentación que a Sebastián Ramírez) y `supabase/migrations/20261201070000_sitio_equipo_francisco_foto.sql` (retrato de Francisco Balbi) y `supabase/migrations/20261201080000_sitio_equipo_josue_foto.sql` (retrato de Josue Lacomas) y `supabase/migrations/20261201090000_sitio_equipo_simon_foto.sql` (retrato de Simón Hernández) y `supabase/migrations/20261201100000_sitio_equipo_fernando_foto.sql` (retrato de Fernando Garay) y `supabase/migrations/20261201110000_sitio_equipo_francisco_fernando_cargo.sql` (cargo y presentación de Francisco Balbi, Cocinero, y Fernando Garay, Animador Digital) y `supabase/migrations/20261201120000_sitio_arte_laboratorios.sql` (Arte Terapia: Laboratorio Creativo Plástico y Vocal y Jumanji, con días y horario, que se editan en **Sitio web → Arte y Apoyo → Días y horario**); el grupo se cambia en **Sitio web → Equipo → Grupo**. Para la **cartelera del Cine Club** de spectrumpro.cl/formacion#cineclub, ejecuta `supabase/migrations/20261201040000_sitio_cine_club.sql` (lista «Cine Club»: película, fecha, hora y lugar, sinopsis, detalles, tráiler o inscripción y afiche; se edita en **Sitio web → Cine Club**, las funciones se ordenan solas por fecha, dejan de verse pasado el día y la sección se oculta si no hay próximas). Se pueden volver a ejecutar: no duplican nada ni pisan lo editado.

**Cómo funciona.** Cada texto, botón e imagen de los `.html` lleva una clave (`data-texto`, `data-imagen`, `data-seccion`); lo que trae el HTML es el texto «original». En Supabase solo se guarda lo que se edita (tabla `sitio_textos`), así que una página nueva o un texto sin editar se ve tal como está en el HTML. El sitio lee Supabase con `sitio-web/config.js` (la clave pública): al abrir una página muestra al instante la última copia guardada en ese navegador (o el respaldo `sitio-web/sitio/contenido.js`) y la reemplaza con lo de Supabase apenas responde. El público solo puede **leer** los textos y los elementos visibles; cada cambio queda en la auditoría. Los títulos para Google se aplican al cargar la página (Google los lee, pero puede tardar días en actualizarlos).

**Si cambias el HTML del sitio** (un texto nuevo, una sección nueva), ejecuta:

```bash
node herramientas/campos-sitio.mjs
```

Marca lo nuevo con su clave sin tocar lo ya marcado y regenera `sitio-web/sitio/campos.js`, el catálogo que usa la plataforma (etiquetas, secciones, texto original y galería de imágenes). Sube ambos cambios. El diseño y la estructura de las páginas siguen en cada `.html`.

## Consulta individual: Psicología

- **Página** https://spectrumpro.cl/psicologia (`sitio-web/psicologia.html` y `sitio-web/sitio/psicologia.js`): presentación de Vicente Bernal y agenda para que las familias reserven una hora de 60 minutos. Se llega desde **Arte y Apoyo** (botón «Consulta individual: Psicología» del índice y la sección «Psicología» bajo Arte Terapia). Los textos se editan en **Sitio web → Psicología**.
- **Reserva**: la familia elige una o más horas libres (hasta 6 por reserva, el mismo día o en días distintos; hasta 6 semanas adelante y con 24 horas de anticipación) y completa sus datos. La función `agendar-psicologia` guarda las citas (todas o ninguna; no deja reservar dos veces la misma hora) y manda un aviso a **vbernals@uft.edu** y **rosario@spectrumpro.cl** (responder ese correo le escribe a la familia) y la confirmación a la familia; ambos traen la cita en `.ics` para el calendario.
- **Horarios** (tabla `psicologia_horarios`, 1 = lunes … 7 = domingo): lunes 9:30 y de martes a jueves 10:00, 11:00 y 12:00. Para cambiarlos, en **Table Editor** agrega, edita o desactiva (`activo`) filas. Para un día sin atención (vacaciones, feriado) agrega la fecha en `psicologia_bloqueos`. Las reservas quedan en `psicologia_citas`; para liberar una hora cancelada cambia su `estado` a `cancelada`.

### Activarla

1. En **SQL Editor** ejecuta `supabase/migrations/20261201130000_psicologia_agenda.sql` (usa también la tabla `comunidad_intentos` de la Comunidad para frenar abusos).
2. Publica la función, sin verificación de JWT porque la usa el público:
   ```bash
   supabase functions deploy agendar-psicologia --no-verify-jwt
   ```
   Desde el panel: **Edge Functions → Deploy a new function → Via Editor**, nombre `agendar-psicologia`, pega `supabase/functions/agendar-psicologia/index.ts` y desactiva la verificación de JWT.
3. Usa el secreto `RESEND_API_KEY` (o `COMUNIDAD_RESEND_API_KEY`) de la Comunidad. Opcionales: `PSICOLOGIA_AVISOS` (a quién avisar, separados por comas; por defecto `vbernals@uft.edu,rosario@spectrumpro.cl`) y `PSICOLOGIA_REMITENTE` (por defecto `SpectrumPro <agenda@spectrumpro.cl>`).

## Mentorías: agenda

- **Página** https://spectrumpro.cl/mentorias (`sitio-web/mentorias.html`; usa el mismo `sitio-web/sitio/psicologia.js` con `data-funcion="agendar-mentorias"`). Se llega desde **Formación → Mentorías** (botón «Agendar una mentoría»). Se puede abrir con una mentoría ya elegida: `/mentorias?mentoria=dibujo`, `videojuegos` o `edicion`. Los textos se editan en **Sitio web → Mentorías**.
- **Reserva**: la familia elige la mentoría (Dibujo Digital o Análogo · Naru; Videojuegos y Animación 3D · Bruno Díaz; Edición de Videos e IA · Gonzalo Pavez), una o más horas (hasta 6 por reserva) y la modalidad (presencial u online), y completa sus datos. La función `agendar-mentorias` guarda la cita y manda el aviso **solo a rosario@spectrumpro.cl** (responder ese correo le escribe a la familia) y la confirmación a la familia, ambos con la cita en `.ics`. Mentorías distintas pueden reservarse a la misma hora; la misma mentoría no.
- **Horarios** (tabla `mentorias_horarios`, 1 = lunes … 7 = domingo). Con `mentoria` vacía la hora vale para todas las mentorías; con `dibujo`, `videojuegos` o `edicion`, solo para esa. Horario inicial: **Naru (dibujo)** lunes a miércoles de 11:00 a 13:00 y de 15:00 a 19:00; **Bruno (videojuegos)** martes y jueves de 11:00 a 13:00 y de 15:00 a 19:00; **Gonzalo (edición)** miércoles de 9:00 a 13:00 y de 15:00 a 17:00. Días sin atención en `mentorias_bloqueos`; reservas en `mentorias_citas` (para liberar una hora, `estado` = `cancelada`).

### Activarla

1. En **SQL Editor** ejecuta `supabase/migrations/20261202010000_mentorias_agenda.sql`.
2. Publica la función, sin verificación de JWT:
   ```bash
   supabase functions deploy agendar-mentorias --no-verify-jwt
   ```
   Desde el panel: **Edge Functions → Deploy a new function → Via Editor**, nombre `agendar-mentorias`, pega `supabase/functions/agendar-mentorias/index.ts` y desactiva la verificación de JWT.
3. Usa el mismo secreto `RESEND_API_KEY`. Opcionales: `MENTORIAS_AVISOS` (por defecto `rosario@spectrumpro.cl`) y `MENTORIAS_REMITENTE`.

## Citas (plataforma)

Sección **Gestión → Citas** de la plataforma (`js/citas.js`), para **Dirección y Terapeutas** (nadie más ve estas citas). Junta las reservas de Psicología y de las Mentorías:

- **Próximas**, **Por marcar** (horas que ya pasaron y siguen como «Reservada») e **Historial** (últimos 6 meses). Se filtran por servicio (Psicología, Dibujo · Naru, Videojuegos · Bruno, Edición · Gonzalo) y se buscan por familia, joven, correo o teléfono.
- Cada hora tiene un selector de estado: **Reservada**, **Realizada**, **No asistió** o **Cancelada**. Cancelar pide confirmación y deja la hora libre otra vez en la agenda del sitio; no le avisa a la familia. Una hora cancelada solo vuelve a «Reservada» si nadie más la tomó.
- Al tocar una cita se ven los datos de la familia (correo, teléfono con enlace a WhatsApp, motivo) y todas las horas de esa reserva, con botones para marcarlas juntas.
- El **Panel** muestra la tarjeta «Citas» con las de hoy y las que faltan por marcar, y también se les cambia el estado ahí.
- Queda guardado quién cambió el estado y cuándo (y va al registro de auditoría).

### Activarla (en este orden)

1. En **SQL Editor** ejecuta `supabase/migrations/20261203000000_citas_panel.sql`.
2. Vuelve a publicar las funciones `agendar-psicologia` y `agendar-mentorias` con su código nuevo (desde el panel: abre cada función, reemplaza el código y vuelve a desplegar; la verificación de JWT sigue desactivada).
3. Recién entonces publica el sitio: la agenda nueva manda la lista de horas y una función antigua la rechazaría.

## Comunidad

Reemplaza al Substack de Spectrum Medios sin depender de él. Tiene tres partes:

- **Página** https://spectrumpro.cl/comunidad (`sitio-web/comunidad.html`): bienvenida, invitación, «Enfoque del mes» con documentos para descargar, podcasts recomendados, boletines anteriores y el formulario para suscribirse. Se edita como el resto del sitio en **Sitio web** (página «Comunidad» y listas **Recursos** y **Podcasts**; en Recursos hay un botón **Subir PDF**, hasta 25 MB). Los PDF que venían en el post de Substack quedaron en `sitio-web/sitio/docs/`.
- **Suscripción con doble confirmación**: el formulario llama a la función `comunidad`, que guarda a la persona como «sin confirmar» y le manda un correo con un enlace. Solo al abrirlo queda suscrita (y recibe una bienvenida). Cada correo trae su enlace para darse de baja, y Gmail y Outlook muestran el botón «Anular suscripción». La función frena abusos (campo trampa, 5 intentos cada 10 minutos por conexión, no reenvía la confirmación antes de 10 minutos) y no revela si un correo ya estaba suscrito. Las suscripciones sin confirmar se borran solas a los 30 días.
- **Plataforma → Edición → Comunidad**: escribir boletines (título, resumen, texto, imagen y botón) viendo cómo llegarán, **Enviarme una prueba** y **Enviar a N personas**. El envío va en tandas de 100 con la función `enviar-boletin`, un correo por persona; si se corta, el boletín queda «Enviando…» y **Continuar envío** lo termina sin repetir correos. Con **Publicarlo en la página Comunidad** marcado, el boletín enviado aparece en «Boletines anteriores». En **Suscriptores**: confirmados, sin confirmar y de baja, **Dar de baja**, **Eliminar** y **Descargar CSV**. Desde la plataforma nadie puede reactivar a una persona que se dio de baja: tiene que suscribirse otra vez.

- **Reacciones y comentarios** en cada boletín de «Boletines anteriores»: ❤️ Me gustó, 👏 Aplausos, 💡 Aprendí algo y 🤝 Me identifica (una de cada una por navegador, sin pedir datos) y comentarios. Solo comentan personas **suscritas y confirmadas**, con su correo (que nunca se publica); la respuesta es siempre la misma, para no revelar si un correo está suscrito. Todo comentario llega **por revisar** y se avisa por correo a `COMUNIDAD_AVISOS` (por defecto contacto@spectrumpro.cl). En **Comunidad → Comentarios** se aprueba, se deja sin publicar, se responde (la respuesta sale como «SpectrumPro») o se elimina. Los boletines publicados traen en el correo el enlace «Comenta y reacciona en la página». Requiere `supabase/migrations/20261130000000_comunidad_comentarios.sql`.

La plantilla del correo está en `supabase/functions/_compartido/correo-boletin.js` y la usan tanto las funciones como la vista previa de la plataforma, así lo que se ve antes de enviar es lo que llega.

### Activarla

1. En **SQL Editor** ejecuta `supabase/migrations/20261129000000_comunidad.sql` y luego `supabase/migrations/20261130000000_comunidad_comentarios.sql`.
2. Publica las dos funciones con la CLI de Supabase (comparten `supabase/functions/_compartido/`, por eso conviene la CLI y no el editor del panel):

   ```bash
   supabase functions deploy comunidad --no-verify-jwt
   supabase functions deploy enviar-boletin
   ```

   `comunidad` va **sin** verificación de JWT porque la usa el público (el formulario no inicia sesión). `enviar-boletin` sí la verifica y además comprueba que quien llama sea dirección o Equipo.

   **Sin la CLI, desde el panel**: en **Edge Functions → Deploy a new function → Via Editor**, crea una función llamada exactamente `comunidad` y pega `supabase/funciones-panel/comunidad.ts`; luego otra llamada `enviar-boletin` con `supabase/funciones-panel/enviar-boletin.ts`. Esos archivos traen la plantilla del correo incluida (los genera `node herramientas/funciones-panel.mjs`; vuelve a ejecutarlo si cambias una función o la plantilla). En los ajustes de `comunidad` desactiva **Verify JWT with legacy secret** / **Enforce JWT verification**; en `enviar-boletin` déjalo activado.
3. Los correos salen desde **comunidad@spectrumpro.cl** (dominio `spectrumpro.cl` ya verificado en Resend). Usan el secreto `RESEND_API_KEY` del recordatorio de cumpleaños. Si esa API key está limitada al dominio `gestionspectrumpro.cl`, crea en Resend una con permiso para `spectrumpro.cl` y guárdala aparte:

   ```bash
   supabase secrets set COMUNIDAD_RESEND_API_KEY=re_xxxxxxxx
   ```

   Opcionales: `COMUNIDAD_REMITENTE` (por defecto `SpectrumPro <comunidad@spectrumpro.cl>`) y `COMUNIDAD_RESPONDER_A` (a dónde llegan las respuestas, por defecto `contacto@spectrumpro.cl`).
4. Publica el sitio y la plataforma. Prueba: suscríbete en https://spectrumpro.cl/comunidad con tu correo, confirma, y en la plataforma crea un boletín y pulsa **Enviarme una prueba**.

### Quitarla

Si el equipo decide no seguir, se quita en dos pasos:

1. **Código**: revertir el commit «Comunidad: página, suscripción y boletines por correo» (`git revert <commit>`). Desaparecen la página, el enlace del menú y del pie del sitio y la sección de la plataforma.
2. **Base de datos** (opcional, borra suscriptores y boletines; descarga antes el CSV): ejecutar `supabase/quitar-comunidad.sql` en el SQL Editor y borrar las funciones con `supabase functions delete comunidad` y `supabase functions delete enviar-boletin`.

## Encuesta de la Muestra Audiovisual

`encuesta.html` es una página pública, con la gráfica del afiche, para quienes asistirán a la Muestra Audiovisual (viernes 11 de diciembre, 11:00, Centro Cultural La Moneda). No pide iniciar sesión. Pregunta nombre, correo, teléfono (opcional), cuántas personas acompañan, la relación con SpectrumPro, cómo se enteraron, qué necesitan para estar cómodos (silla de ruedas, espacio de calma, protectores auditivos, subtítulos, Lengua de Señas Chilena…) y qué esperan de la muestra.

Para activarla:

1. Asegúrate de haber ejecutado `supabase/migrations/20261124050000_encuesta_muestra.sql` (crea la tabla `encuesta_evento`).
2. Publica el sitio y comparte el enlace `…/encuesta.html` (o un código QR que apunte a él).

El público solo puede **enviar** respuestas: no puede leer las de otras personas. Las ven dirección y terapeutas en **Table Editor → encuesta_evento**, desde donde se exportan a CSV. Si `config.js` no tiene datos de Supabase, la encuesta funciona en modo de prueba y no guarda nada.

## Tienda

`sitio-web/tienda/index.html` es la tienda pública de productos (https://spectrumpro.cl/tienda), con la misma cabecera, pie y estilo que el resto del sitio: portada, catálogo con filtros (Ropa, Accesorios, Papelería), pasos para pedir y botón de WhatsApp con el mensaje ya escrito para cada producto.

Los productos y el contacto se editan en la plataforma, sección **Tienda** (dirección y rol Equipo): nombre, foto, tipo, precio, tallas o colores, descripción, orden, «Agotado» y «Mostrar en la tienda»; además el WhatsApp, Instagram, forma de pago y entrega. Los cambios se ven al instante en la tienda.

Para activarla:

1. En **SQL Editor** de Supabase, ejecuta `supabase/migrations/20261124060000_tienda.sql`. Crea las tablas `tienda_productos` y `tienda_ajustes`, el bucket público de fotos `tienda` y carga los 8 productos actuales.
2. Listo: la tienda lee de Supabase. Mientras no se ejecute la migración, muestra la lista de respaldo que trae la página (sin precios).

Lee Supabase con `sitio-web/tienda/supabase.js` (la clave pública), aparte de `sitio-web/config.js`, para que el resto del sitio siga usando los textos de `contenido.js`. Las fotos de muestra (`/tienda/img/…`) están en `sitio-web/tienda/img/`; la plataforma las muestra desde spectrumpro.cl. La dirección antigua https://gestionspectrumpro.cl/tienda/ redirige a la nueva.

El público solo puede **leer** los productos visibles y el contacto. Crear, editar, borrar y subir fotos lo pueden hacer solo dirección y el rol Equipo (después de ejecutar `20261124070000_tienda_equipo.sql`), y cada cambio queda en la auditoría. Las fotos se reducen en el navegador (máx. 1000 px) antes de subirlas.

## Ficha cualitativa del participante

`ficha-participante.html` es la versión web de la *Ficha cualitativa del participante* (sin el logo de la UAI). No pide iniciar sesión: la completan familias, participantes o profesionales desde el celular o el computador.

- Una sección por pantalla (Identificación, Antecedentes, Fortalezas, Intereses, Comunicación, Perfil sensorial, Regulación emocional, Participación y Objetivos), con barra de avance y saltos directos a cada sección.
- Solo el nombre del participante y de quien completa son obligatorios. La edad se calcula sola con la fecha de nacimiento.
- Lo escrito se guarda como borrador en el dispositivo hasta enviar; al enviar se borra.
- Antes de enviar muestra un resumen por sección; se puede imprimir o guardar como PDF.

Para activarla, ejecuta en **SQL Editor** `supabase/migrations/20261125000000_ficha_cualitativa.sql`, que crea la tabla `ficha_cualitativa`. El público solo puede **enviar** fichas; las ven dirección y terapeutas en **Table Editor → ficha_cualitativa** (las respuestas detalladas están en la columna `datos`). Sin datos de Supabase en `config.js`, funciona en modo de prueba y no guarda nada.

## Estructura

| Archivo | Contenido |
| --- | --- |
| `index.html` | Pantalla de carga, acceso, estructura y diálogos |
| `encuesta.html` | Encuesta pública para la Muestra Audiovisual |
| `tienda/` | Redirige a la tienda, que ahora está en `sitio-web/tienda/` (spectrumpro.cl/tienda) |
| `assets/og/` | Imágenes de 1200×630 para la vista previa al compartir cada página (Open Graph) |
| `ficha-participante.html` | Ficha cualitativa del participante, para completar en la web |
| `styles.css` | Estilos con la paleta del logo, tema claro y oscuro y adaptación a celular |
| `config.js` | URL y clave pública de Supabase |
| `js/datos.js` | Capa de datos: Supabase o demostración, con la misma interfaz |
| `js/app.js` | Vistas, roles, formularios y lógica de asistencia y cumpleaños |
| `js/sitio.js` | Sección Sitio web: editor de todo spectrumpro.cl (páginas, listas, aviso, vista previa) |
| `js/comunidad.js` | Sección Comunidad: boletines (editor, vista previa, prueba y envío) y suscriptores |
| `supabase/functions/comunidad`, `enviar-boletin`, `_compartido` | Suscripción con doble confirmación, envío de boletines y plantilla común de los correos |
| `herramientas/campos-sitio.mjs` | Marca los textos e imágenes de `sitio-web/*.html` y genera el catálogo `sitio-web/sitio/campos.js` |
| `herramientas/sitio-estatico.mjs` | Escribe en `sitio-web/*.html` las listas y párrafos de la plataforma (lo que lee Google) y actualiza `sitemap.xml`; `--supabase` usa lo publicado |
| `herramientas/redirecciones.mjs` | Escribe `sitio-web/_redirects` (Cloudflare) a partir de las redirecciones de `sitio-web/vercel.json` |
| `wrangler.jsonc`, `.assetsignore`, `sitio-web/wrangler.jsonc` | Publicación en Cloudflare de la plataforma y del sitio (ver «Publicar en Cloudflare») |
| `sw.js`, `manifest.webmanifest` | Instalación como app y uso básico sin conexión. Al publicar cambios, sube `VERSION` en `sw.js` |
| `assets/` | Logo, íconos de la app e imágenes de la Muestra (las de vista previa están en `assets/og/`) |
| `supabase/migrations/…sql` | Tablas, RLS, auditoría, cumpleaños, rol Equipo y encuesta (ver la tabla de arriba) |
| `supabase/seed.sql` | Talleres iniciales |
| `supabase/functions/gestionar-usuario` | Invitar y eliminar cuentas (solo dirección) |
| `supabase/functions/recordatorio-cumpleanos` | Correo diario con los cumpleaños de hoy y de dentro de 3 días |

### Modelo de datos

```
perfiles        (id = auth.users.id, email, nombre, rol, activo, fecha_nac, aviso_cumple)
talleres        (id, nombre, area, dias[], hora_inicio, hora_fin, encargado, encargado_email, color, activo, orden, modalidad, enlace,
                 programa_texto, programa_pdf, afiches[{ruta, nombre, tipo}])
taller_equipo   (taller_id, perfil_id)          → quién pasa lista en cada taller
alumnos         (id, datos personales, programa, estado, beca, familia, apoyos, alergias…)
alumnos_privado (alumno_id, medicacion, observaciones)   → solo dirección y terapeutas
inscripciones   (alumno_id, taller_id, desde)
asistencia      (taller_id, alumno_id, fecha, estado P|R|A|J, nota, registrado_por)
auditoria       (creado, actor, actor_nombre, accion, tabla, registro, detalle)  → la escriben triggers
encuesta_evento (evento, nombre, email, acompanantes, relacion, accesibilidad[]…) → el público solo inserta
```

El porcentaje de asistencia cuenta Presente y Retraso como asistencia. Las ausencias justificadas se muestran aparte.

## Mejoras respecto de la plataforma Michelangelo

- **Permisos en la base de datos.** Los roles los aplican las políticas RLS, no solo la interfaz. Una persona no puede cambiar su propio rol.
- **Auditoría que no se puede omitir.** La escriben triggers de Postgres, registra a todas las personas y no copia datos sensibles: solo qué campos cambiaron.
- **Ningún secreto en el navegador.** Crear y borrar cuentas pasa por una Edge Function con la clave de servicio.
- **Tablas reales en lugar de listas dentro de un documento**, así dos personas pueden editar a la vez sin pisarse.
- **Siempre queda una cuenta de dirección.** La base de datos impide desactivar o borrar al último admin.
- **Sin manejadores `onclick` en el HTML**, y el texto que viene de los datos siempre se escapa.

## Pendiente

- Notificaciones push (ausencias seguidas). Los cumpleaños ya avisan por correo.
- Calendario de feriados y sesiones canceladas.
- Adjuntar documentos a la ficha (Supabase Storage).
- Vista para familias.

## Estudio de posts

Sección **Posts** del menú, visible solo para dirección. Arma posts de Instagram con la gráfica tomada de la plantilla de Canva «Plantillas posteos (Post de Instagram 4:5)»: tipografía **Montserrat Bold**, el logo SPEC TRUM PRO (a color, blanco o negro) y la paleta de la marca:

| Color | Hex |
| --- | --- |
| Amarillo | `#f8dd40` |
| Rosado | `#e55dbe` |
| Celeste | `#30b4e7` |
| Verde | `#11b351` |
| Rojo | `#f6364b` |
| Morado | `#8d5dc5` |
| Grafito (etiquetas oscuras) | `#21221c` |

**Plantillas:** Título grande · Foto con etiquetas (1 a 3 fotos) · Foto con ficha (talleres, horarios) · Foto arriba y bloque de color · Presentación del equipo · Frases y testimonios · Texto arriba y foto abajo · Foto con titulares · **Video (reel)**.

- Cada post tiene de 1 a 20 **láminas** (carrusel) y cada lámina usa la plantilla que se elija.
- **Formatos:** vertical 4:5 (1080×1350), cuadrado (1080×1080) y reel o historia (1080×1920).
- **Reels:** la plantilla **Video (reel)** recibe un video (MP4, MOV o WebM de hasta 50 MB) y le pone encima un título, las etiquetas de color y el logo. Se ajusta con zoom y posición, se elige el tramo con **Inicio** y **Fin** (máximo 3 minutos) y si lleva o no el sonido original. **Reproducir** muestra la vista previa en movimiento y **Descargar video** lo graba a 1080×1920 en MP4 (WebM en navegadores que no graban MP4); la grabación tarda lo mismo que el tramo, así que hay que dejar la pestaña abierta y a la vista. **Descargar portada (PNG)** baja el cuadro de inicio para usarlo de portada. Al elegir esta plantilla en un post de una sola lámina, el formato cambia solo a 9:16.
- Las fotos se suben desde el computador o el celular y se ajustan con zoom y posición.
- **Descargar** baja la lámina en PNG a tamaño real; con varias láminas también se baja todo en ZIP. En el celular aparece **Compartir…** para mandarlas directo a Instagram.
- **Guardar** deja el post en la pestaña **Guardados** para editarlo o reutilizarlo después.

### Activarlo en Supabase

En **SQL Editor**, ejecuta `supabase/migrations/20261126000000_estudio_posts.sql`. Crea la tabla `posts` y el bucket privado `posts` de Storage para las fotos, ambos accesibles solo para dirección (políticas RLS con `es_admin()`). Para guardar **videos** de reels, ejecuta también `supabase/migrations/20261201030000_posts_videos.sql`: deja que el bucket acepte MP4, MOV y WebM de hasta 50 MB.
