// Afiche del Taller de Animación Stop Motion (enero 2027), en 4:5 (feed) y 9:16 (historia), fondo negro y fondo blanco.
// Ilustración original en SVG: tira de película con un personaje saludando cuadro a cuadro y una cámara.
// Barras estilo Spectrum, chip amarillo, logo, botón fucsia y franja con los colores del logo.
// Uso: node generar.js   → afiche-stop-motion-{feed,historia}-{negro,blanco}.png
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', AZ = '#30b4e7', MO = '#8d5dc5', RO = '#e55dbe', NA = '#ff8a1f';
// personaje de plasticina; brazo derecho en tres poses (abajo, medio, arriba)
const mono = (brazo, c = NA) => `<g>
  <ellipse cx="100" cy="186" rx="58" ry="10" fill="#000" opacity=".18"/>
  <path d="M58 182c-6-34 2-78 42-82 40 4 48 48 42 82z" fill="${c}"/>
  <path d="M70 182c-2-20 4-44 30-46" stroke="#fff" stroke-width="5" fill="none" opacity=".25" stroke-linecap="round"/>
  <circle cx="100" cy="76" r="40" fill="${c}"/>
  <circle cx="86" cy="72" r="12" fill="#fff"/><circle cx="116" cy="72" r="12" fill="#fff"/>
  <circle cx="88" cy="74" r="6" fill="#111"/><circle cx="118" cy="74" r="6" fill="#111"/>
  <path d="M88 94q12 10 24 0" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M62 128q-18 14-20 34" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="${['M138 128q18 14 20 34', 'M138 126q24 -2 34 -22', 'M138 124q12 -24 6 -50'][brazo]}" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>
  ${brazo === 2 ? '<path d="M160 60l10-8M164 74l12-2M150 50l4-12" stroke="' + AM + '" stroke-width="6" stroke-linecap="round"/>' : ''}
</g>`;
const tira = () => `<svg viewBox="0 0 900 360" xmlns="http://www.w3.org/2000/svg">
  <g transform="rotate(-4 450 180)">
  <rect x="10" y="20" width="880" height="320" rx="18" fill="#1b1b1b"/>
  ${Array.from({ length: 16 }, (_, i) => `<rect x="${34 + i * 54}" y="36" width="28" height="20" rx="5" fill="#fff" opacity=".9"/><rect x="${34 + i * 54}" y="304" width="28" height="20" rx="5" fill="#fff" opacity=".9"/>`).join('')}
  ${[0, 1, 2].map(k => `<g transform="translate(${40 + k * 280} 70)"><rect width="260" height="220" rx="10" fill="${[AZ, AM, VE][k]}"/>
     <rect y="170" width="260" height="50" fill="#000" opacity=".12"/><g transform="translate(30 10) scale(1)">${mono(k)}</g>
     <text x="236" y="30" font-family="Montserrat" font-weight="900" font-size="24" fill="#111" text-anchor="end" opacity=".55">${k + 1}</text></g>`).join('')}
  </g></svg>`;
const camara = () => `<svg viewBox="0 0 220 240" xmlns="http://www.w3.org/2000/svg">
  <path d="M110 128L52 236M110 128l58 108M110 128v108" stroke="#9a9a9a" stroke-width="10" stroke-linecap="round"/>
  <rect x="30" y="40" width="160" height="96" rx="16" fill="${MO}"/><rect x="60" y="22" width="56" height="26" rx="8" fill="${MO}"/>
  <circle cx="110" cy="88" r="34" fill="#111"/><circle cx="110" cy="88" r="20" fill="${AZ}"/><circle cx="102" cy="80" r="6" fill="#fff" opacity=".8"/>
  <circle cx="168" cy="60" r="8" fill="${RJ}"/></svg>`;
const TEMAS = { negro: { bg: '#000', fg: '#fff', sub: 'rgba(255,255,255,.82)' }, blanco: { bg: '#fff', fg: '#111', sub: 'rgba(0,0,0,.72)' } };
const FILAS = [['Fechas', '4, 5, 11 y 12 de enero'], ['Días', 'Lunes y martes'], ['Horario', '10:00 a 12:00 hrs.'], ['Duración', '4 sesiones · 8 horas']];
function html(th, H) {
  const hist = H > 1500, y = v => hist ? v[1] : v[0];
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:${H}px;overflow:hidden;position:relative;background:${th.bg};color:${th.fg};font-family:Montserrat,sans-serif;font-weight:800}
.chip{position:absolute;left:70px;top:${y([70, 250])}px;background:${AM};color:#111;font-size:32px;padding:14px 30px;border-radius:999px}
.logo{position:absolute;right:70px;top:${y([54, 236])}px;width:${y([120, 130])}px}
.grupo{position:absolute;left:70px;top:${y([190, 400])}px;display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:${RJ};color:#fff;font-family:"Bowlby One SC";font-size:${y([92, 100])}px;line-height:1;height:${y([150, 164])}px;display:flex;align-items:center;padding:14px 36px 0}
.mag{background:#e050b6;width:${y([150, 164])}px}.amar{background:#f5d637;color:#1d1a16;font-weight:800;font-size:${y([44, 48])}px;height:${y([92, 100])}px;display:flex;align-items:center;padding:0 34px;margin-left:auto;margin-right:-40px}
.tira{position:absolute;left:40px;width:${y([760, 800])}px;top:${y([430, 700])}px}
.cam{position:absolute;right:${y([40, 30])}px;top:${y([470, 750])}px;width:${y([230, 250])}px;transform:rotate(6deg)}
.lema{position:absolute;left:70px;right:70px;top:${y([760, 1060])}px;font-size:${y([38, 42])}px;line-height:1.25;color:${th.sub}}.lema b{color:${RO}}
.info{position:absolute;left:70px;right:70px;top:${y([880, 1200])}px;border-top:6px solid ${RO};padding-top:6px}
.f{display:flex;align-items:baseline;gap:24px;margin-top:${y([16, 22])}px}.f span{flex:none;width:200px;color:${RO};font-size:30px;text-transform:uppercase;letter-spacing:.06em}.f b{font-size:${y([42, 46])}px;font-weight:800}
.cta{position:absolute;left:70px;right:70px;bottom:${y([60, 260])}px;height:${y([112, 124])}px;background:${RO};color:#fff;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:${y([54, 58])}px;font-weight:900;box-shadow:0 10px 0 #a23a87}
.cta small{font-size:30px;font-weight:800;margin-left:20px}
.pie{position:absolute;left:0;right:0;bottom:${y([0, 190])}px;text-align:center;font-size:28px;color:${th.sub};display:${hist ? 'block' : 'none'}}
.franja{position:absolute;left:0;right:0;bottom:0;height:20px;background:linear-gradient(90deg,${RJ} 0 16.6%,${AM} 0 33.3%,${VE} 0 50%,${AZ} 0 66.6%,${MO} 0 83.3%,${RO} 0)}
</style></head><body>
<div class="chip">Talleres de verano · Enero 2027</div><img class="logo" src="${logo}">
<div class="grupo"><div class="fila"><div class="roja">Stop Motion</div><div class="mag"></div></div><div class="amar">Taller de animación</div></div>
<div class="tira">${tira()}</div><div class="cam">${camara()}</div>
<div class="lema">Damos vida a <b>pequeñas figuras</b>, cuadro a cuadro.</div>
<div class="info">${FILAS.map(([e, v]) => `<div class="f"><span>${e}</span><b>${v}</b></div>`).join('')}</div>
<div class="pie">Providencia · Cupos limitados · WhatsApp +56 9 9638 9673</div>
<div class="cta">¡Inscríbete!<small>link en la bio</small></div><div class="franja"></div></body></html>`;
}
(async () => {
  const b = await chromium.launch();
  for (const [fmt, H] of [['feed', 1350], ['historia', 1920]]) for (const [nt, th] of Object.entries(TEMAS)) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    await p.setContent(html(th, H), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, `afiche-stop-motion-${fmt}-${nt}.png`) }); await p.close();
  }
  await b.close();
})();
