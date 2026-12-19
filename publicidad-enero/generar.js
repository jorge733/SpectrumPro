// Publicidad de los talleres de enero 2027 (sin Juegos de Mesa; un solo Cortometraje, el del 11 de enero): un post
// resumen y uno por taller, en 1080x1350, en dos versiones: fondo negro y fondo blanco. Estilo afiche de Monty:
// Montserrat 900, chip, logo a color, color de acento por taller y franja con los colores del logo.
// Uso: node generar.js   → negro/*.png y blanco/*.png
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const { RJ, MO, VE, AZ, AM, RO, FRANJA, ICONOS } = require('../posts-talleres-enero/datos');
const NA = '#ff8a1f';
const IC = { ...ICONOS,
  corto: c => `<svg viewBox="0 0 200 200"><g transform="rotate(-8 100 100)"><rect x="24" y="78" width="152" height="96" rx="10" fill="${c}"/><g transform="rotate(-16 24 74)"><rect x="24" y="40" width="152" height="32" rx="6" fill="${c}"/></g>
    <path d="M40 82h24l-14 22H26zM88 82h24l-14 22H74zM136 82h24l-14 22h-24z" fill="#000" opacity=".85"/></g></svg>`,
  video: c => `<svg viewBox="0 0 200 200"><path d="M52 62h96c26 0 40 20 44 50l6 30c3 18-18 26-30 12l-20-22H52l-20 22c-12 14-33 6-30-12l6-30c4-30 18-50 44-50z" fill="${c}"/>
    <rect x="46" y="88" width="40" height="12" rx="4" fill="#000"/><rect x="60" y="74" width="12" height="40" rx="4" fill="#000"/><circle cx="134" cy="84" r="9" fill="#000"/><circle cx="154" cy="102" r="9" fill="#000"/></svg>`,
};
const T = [
  { id: 'cortometraje', nom: ['Cortometraje', ''], c: RJ, ic: 'corto', filas: [['Fechas', '11 al 15 de enero'], ['Horario', 'Lunes a viernes<br>10:00 a 13:00 hrs.'], ['Extra', 'Viernes: jornada<br>extendida hasta 18:00']], corto: '11 al 15 de enero<br>Lun a vie 10:00–13:00<br>Vie hasta 18:00' },
  { id: 'stop-motion', nom: ['Animación', 'Stop Motion'], c: RO, ic: 'stop', filas: [['Días', 'Lunes y martes'], ['Horario', '10:00 a 12:00 hrs.'], ['Fechas', '4, 5, 11 y 12 de enero']], corto: 'Lun y mar 10:00–12:00<br>4, 5, 11 y 12 de enero' },
  { id: 'videojuegos', nom: ['Creación de', 'Videojuegos'], c: AM, ic: 'video', filas: [['Días', 'Lunes, miércoles y viernes'], ['Horario', '11:00 a 12:45 hrs.'], ['Fechas', '4, 6, 8 y 11 de enero']], corto: 'Lun, mié y vie 11:00–12:45<br>4, 6, 8 y 11 de enero' },
  { id: 'animacion-digital', nom: ['Animación', 'Digital'], c: AZ, ic: 'digital', filas: [['Horario', 'Jueves 17:00 a 19:00<br>Sábados 16:00 a 18:00'], ['Fechas', '7, 9, 14 y 16 de enero']], corto: 'Jue 17:00–19:00<br>Sáb 16:00–18:00<br>7, 9, 14 y 16 de enero' },
  { id: 'juegos-de-rol', nom: ['Juegos', 'de Rol'], c: MO, ic: 'rol', filas: [['Días', 'Viernes y sábados'], ['Horario', '18:00 a 20:00 hrs.'], ['Fechas', '8, 9, 15 y 16 de enero']], corto: 'Vie y sáb 18:00–20:00<br>8, 9, 15 y 16 de enero' },
];
const TEMAS = { negro: { bg: '#000', fg: '#fff', sub: 'rgba(255,255,255,.85)', icInk: '#000' }, blanco: { bg: '#fff', fg: '#111', sub: 'rgba(0,0,0,.75)', icInk: '#000' } };
const css = th => `*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:${th.bg};color:${th.fg};font-family:Montserrat,sans-serif;font-weight:800}
.logo{position:absolute;right:70px;top:64px;width:130px}
.chip{position:absolute;left:70px;top:84px;background:${AM};color:#111;font-size:34px;padding:14px 32px;border-radius:999px}
.cta{position:absolute;left:70px;right:70px;bottom:92px;height:120px;background:${RO};color:#fff;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:58px;font-weight:900;box-shadow:0 10px 0 #a23a87}
.cta small{font-size:32px;font-weight:800;margin-left:22px;opacity:.95}
.franja{position:absolute;left:0;right:0;bottom:0;height:20px;display:flex}.franja i{flex:1}`;
const franja = `<div class="franja">${FRANJA.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;
const acento = (c, th) => (c === AM && th.bg === '#fff') ? '#d9b400' : c;   // amarillo legible sobre blanco
const fila = (et, val, c) => `<div style="display:flex;align-items:baseline;gap:26px;margin-top:24px"><span style="flex:none;width:190px;color:${c};font-size:34px;text-transform:uppercase;letter-spacing:.06em">${et}</span><span style="font-size:44px;line-height:1.25">${val}</span></div>`;
const head = th => `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>${css(th)}`;
const post = (t, th) => { const c = acento(t.c, th); return `${head(th)}
h1{position:absolute;left:70px;top:230px;font-weight:900;line-height:.98;letter-spacing:-2px}
h1 .a{font-size:70px;display:block;margin-bottom:8px}h1 .b{font-size:${t.nom[0].length > 10 ? 112 : 120}px;display:block;color:${c}}
.ic{position:absolute;right:70px;top:${t.nom[1] ? 930 : 975}px;width:${t.nom[1] ? 190 : 160}px;transform:rotate(6deg)}
.info{position:absolute;left:70px;right:70px;top:${t.nom[1] ? 640 : 520}px;border-top:6px solid ${c};padding-top:12px}
</style></head><body>
<div class="chip">Talleres de verano · Enero 2027</div><img class="logo" src="${logo}">
<h1><span class="a">Taller de</span><span class="b">${t.nom[0]}</span>${t.nom[1] ? `<span class="b">${t.nom[1]}</span>` : ''}</h1>
<div class="ic">${IC[t.ic](t.c)}</div>
<div class="info">${t.filas.map(([e, v]) => fila(e, v, c)).join('')}
<p style="margin-top:32px;font-size:36px;color:${th.sub}">Para jóvenes neurodivergentes 🎬</p></div>
<div class="cta">¡Inscríbete!<small>link en la bio</small></div>${franja}</body></html>`; };
const resumen = th => `${head(th)}
h1{position:absolute;left:70px;top:180px;font-size:96px;font-weight:900;line-height:1;letter-spacing:-2px}h1 b{color:${acento(AM, th)}}
.g{position:absolute;left:70px;right:70px;top:400px;display:grid;grid-template-columns:1fr 1fr;gap:22px}
.t{border-radius:28px;padding:22px 26px;height:252px;position:relative;color:#fff;overflow:hidden}
.t h2{font-size:40px;font-weight:900;line-height:1.02}.t p{font-size:24px;line-height:1.3;margin-top:10px;font-weight:800}
.t svg{position:absolute;right:12px;bottom:10px;width:84px;opacity:.95}
.k{background:${RO};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 10px 0 #a23a87}
.k b{font-size:58px;font-weight:900;line-height:1}.k span{font-size:28px;margin-top:10px}
</style></head><body>
<div class="chip">Talleres de verano · SpectrumPro</div><img class="logo" src="${logo}">
<h1>Talleres<br>de <b>enero</b></h1>
<div class="g">${T.map(t => `<div class="t" style="background:${t.c}${t.c === AM ? ';color:#111' : ''}"><h2>${t.nom.filter(Boolean).join('<br>')}</h2><p>${t.corto}</p>${IC[t.ic]('#000')}</div>`).join('')}
<div class="t k"><b>¡Inscríbete!</b><span>link en la bio<br>cupos limitados</span></div></div>
<div style="position:absolute;left:0;right:0;bottom:96px;text-align:center;font-size:30px;color:${th.sub}">Para jóvenes neurodivergentes 🎬</div>
<div style="position:absolute;left:0;right:0;bottom:38px;text-align:center;font-size:36px;font-weight:900">🌐 spectrumpro.cl &nbsp;·&nbsp; 📱 +56 9 9638 9673</div>${franja}</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [tn, th] of Object.entries(TEMAS)) {
    fs.mkdirSync(path.join(DIR, tn), { recursive: true });
    const lista = [['00-resumen-enero', resumen(th)], ...T.map((t, i) => [String(i + 1).padStart(2, '0') + '-' + t.id, post(t, th)])];
    for (const [n, h] of lista) {
      await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(DIR, tn, n + '.png') });
    }
  }
  await b.close(); console.log('ok');
})();
