// Posts de feed (1080x1350) de los talleres de enero 2027, en el estilo del afiche de Monty: fondo negro, Montserrat 900,
// chip amarillo, logo a color, botón fucsia y franja con los colores del logo. Un post por taller + uno resumen.
// Uso: node posts-talleres-enero/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const RJ = '#f6364b', MO = '#8d5dc5', VE = '#11b351', AZ = '#30b4e7', AM = '#f8dd40', RO = '#e55dbe';
const FRANJA = [RJ, MO, VE, AZ, AM, RO];

// Íconos simples (originales) para cada taller
const ICONOS = {
  stop: c => `<svg viewBox="0 0 200 200"><rect x="22" y="58" width="120" height="84" rx="14" fill="${c}"/><circle cx="58" cy="44" r="22" fill="none" stroke="${c}" stroke-width="12"/><circle cx="108" cy="44" r="22" fill="none" stroke="${c}" stroke-width="12"/><path d="M142 84l40-22v76l-40-22z" fill="${c}"/><circle cx="64" cy="100" r="16" fill="#000"/><circle cx="64" cy="100" r="6" fill="${c}"/><rect x="92" y="88" width="34" height="10" rx="5" fill="#000"/></svg>`,
  digital: c => `<svg viewBox="0 0 200 200"><rect x="20" y="34" width="150" height="112" rx="16" fill="none" stroke="${c}" stroke-width="12"/><path d="M48 118c18-44 40-44 54-14s34 24 46-22" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M150 150l34-34 12 12-34 34-18 6z" fill="${c}"/><rect x="70" y="160" width="60" height="12" rx="6" fill="${c}"/></svg>`,
  rol: c => `<svg viewBox="0 0 200 200"><path d="M100 14l76 44v84l-76 44-76-44V58z" fill="${c}"/><path d="M100 14L60 84h80zM60 84l40 70 40-70M24 58l36 26M176 58l-36 26M24 142l36-58M176 142l-36-58M100 154v32" fill="none" stroke="#000" stroke-width="6" stroke-linejoin="round"/><text x="100" y="128" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="34" fill="#000">20</text></svg>`,
  mesa: c => `<svg viewBox="0 0 200 200"><rect x="18" y="70" width="90" height="90" rx="18" fill="${c}" transform="rotate(-10 63 115)"/><g fill="#000"><circle cx="42" cy="98" r="9"/><circle cx="84" cy="90" r="9"/><circle cx="63" cy="115" r="9"/><circle cx="44" cy="140" r="9"/><circle cx="86" cy="132" r="9"/></g><circle cx="150" cy="58" r="22" fill="${c}"/><path d="M134 84h32l10 66h-52z" fill="${c}"/><rect x="116" y="150" width="68" height="16" rx="8" fill="${c}"/></svg>`,
};
const T = [
  { id: 'stop-motion', nom: ['Animación', 'Stop Motion'], c: RJ, ic: 'stop', dias: 'Lunes y martes', hora: '10:00 a 12:00 hrs.', fechas: '4, 5, 11 y 12 de enero' },
  { id: 'animacion-digital', nom: ['Animación', 'Digital'], c: AZ, ic: 'digital', dias: 'Jueves 17:00 a 19:00 hrs.<br>Sábados 16:00 a 18:00 hrs.', hora: null, fechas: '7, 9, 14 y 16 de enero' },
  { id: 'juegos-de-rol', nom: ['Juegos', 'de Rol'], c: MO, ic: 'rol', dias: 'Viernes y sábados', hora: '18:00 a 20:00 hrs.', fechas: '8, 9, 15 y 16 de enero' },
  { id: 'juegos-de-mesa', nom: ['Juegos', 'de Mesa'], c: VE, ic: 'mesa', dias: 'Martes y jueves', hora: '10:00 a 12:00 hrs.', fechas: '19, 21, 26 y 28 de enero' },
];
const css = `*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-weight:800}
.logo{position:absolute;right:70px;top:64px;width:130px}
.chip{position:absolute;left:70px;top:84px;background:${AM};color:#111;font-size:34px;padding:14px 32px;border-radius:999px}
.cta{position:absolute;left:70px;right:70px;bottom:92px;height:120px;background:${RO};border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:58px;font-weight:900;box-shadow:0 10px 0 #a23a87}
.cta small{font-size:32px;font-weight:800;margin-left:22px;opacity:.95}
.franja{position:absolute;left:0;right:0;bottom:0;height:20px;display:flex}.franja i{flex:1}`;
const franja = `<div class="franja">${FRANJA.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;
const fila = (et, val, c) => `<div style="display:flex;align-items:baseline;gap:26px;margin-top:26px"><span style="flex:none;width:190px;color:${c};font-size:34px;text-transform:uppercase;letter-spacing:.06em">${et}</span><span style="font-size:44px;line-height:1.25">${val}</span></div>`;
const post = t => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>${css}
h1{position:absolute;left:70px;top:230px;font-weight:900;line-height:.98;letter-spacing:-2px}
h1 .a{font-size:70px;display:block;margin-bottom:8px}h1 .b{font-size:120px;display:block;color:${t.c}}
.ic{position:absolute;right:70px;top:930px;width:190px;transform:rotate(6deg)}
.info{position:absolute;left:70px;right:70px;top:${t.hora ? 640 : 640}px;border-top:6px solid ${t.c};padding-top:14px}
</style></head><body>
<div class="chip">Talleres de verano · Enero 2027</div><img class="logo" src="${logo}">
<h1><span class="a">Taller de</span><span class="b">${t.nom[0]}</span><span class="b">${t.nom[1]}</span></h1>
<div class="ic">${ICONOS[t.ic](t.c)}</div>
<div class="info">${fila(t.hora ? 'Días' : 'Horario', t.dias, t.c)}${t.hora ? fila('Horario', t.hora, t.c) : ''}${fila('Fechas', t.fechas, t.c)}
<p style="margin-top:34px;font-size:36px;color:#fff;opacity:.9">Para jóvenes neurodivergentes 🎬</p></div>
<div class="cta">¡Inscríbete!<small>link en la bio</small></div>${franja}</body></html>`;
const resumen = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>${css}
h1{position:absolute;left:70px;top:190px;font-size:104px;font-weight:900;line-height:1;letter-spacing:-2px}h1 b{color:${AM}}
.g{position:absolute;left:70px;right:70px;top:440px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.t{border-radius:30px;padding:26px 28px;height:330px;position:relative;color:#fff}
.t h2{font-size:44px;font-weight:900;line-height:1.02}.t p{font-size:27px;line-height:1.3;margin-top:12px;font-weight:800}
.t svg{position:absolute;right:16px;bottom:14px;width:92px;opacity:.95}
</style></head><body>
<div class="chip">Talleres de verano · SpectrumPro</div><img class="logo" src="${logo}">
<h1>Talleres<br>de <b>enero</b></h1>
<div class="g">${T.map(t => `<div class="t" style="background:${t.c}${t.c === AM ? ';color:#111' : ''}"><h2>${t.nom.join('<br>')}</h2><p>${t.hora ? t.dias + '<br>' + t.hora : t.dias}<br>${t.fechas}</p>${ICONOS[t.ic]('#000')}</div>`).join('')}</div>
<div class="cta">¡Inscríbete!<small>link en la bio</small></div>${franja}</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, h] of [...T.map(t => ['post-' + t.id, post(t)]), ['post-resumen-enero', resumen]]) {
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(DIR, n + '.png') }); console.log(n);
  }
  await b.close();
})();
