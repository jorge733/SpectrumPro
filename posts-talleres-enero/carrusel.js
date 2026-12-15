// Carrusel de Instagram en tamaño vertical (1080x1920) de los talleres de enero 2027, mismo estilo que los posts
// (afiche de Monty): 1 portada · 4 talleres · 1 calendario con inscripción. Contenido dentro de la zona segura.
// Uso: node posts-talleres-enero/carrusel.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const { AM, RO, FRANJA, ICONOS, T } = require('./datos');
const DIR = __dirname, OUT = path.join(DIR, 'carrusel'); fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const head = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-weight:800}
.logo{position:absolute;right:80px;top:170px;width:150px}
.chip{position:absolute;left:80px;top:196px;background:${AM};color:#111;font-size:38px;padding:16px 34px;border-radius:999px}
.cta{position:absolute;left:80px;right:80px;top:1530px;height:150px;background:${RO};border-radius:999px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:76px;font-weight:900;box-shadow:0 10px 0 #a23a87;line-height:1}
.cta small{font-size:34px;font-weight:800;margin-top:8px}
.desliza{position:absolute;right:80px;top:1580px;font-size:40px;display:flex;align-items:center;gap:14px}
.pag{position:absolute;left:80px;top:1588px;font-size:30px;opacity:.6;letter-spacing:.1em}
.franja{position:absolute;left:0;right:0;bottom:0;height:24px;display:flex}.franja i{flex:1}
</style></head><body>`;
const pie = `<div class="franja">${FRANJA.map(c => `<i style="background:${c}"></i>`).join('')}</div></body></html>`;
const flecha = `<div class="desliza">Desliza <svg width="64" height="40" viewBox="0 0 64 40"><path d="M4 20h50M38 4l18 16-18 16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
const N = T.length + 2;

const portada = `${head}
<div class="chip">Talleres de verano</div><img class="logo" src="${logo}">
<h1 style="position:absolute;left:80px;top:400px;font-size:178px;font-weight:900;line-height:.95;letter-spacing:-4px">Talleres<br>de <span style="color:${AM}">enero</span></h1>
<p style="position:absolute;left:80px;top:790px;font-size:48px;line-height:1.25">4 talleres para jóvenes<br>neurodivergentes 🎬</p>
<div style="position:absolute;left:80px;right:80px;top:1010px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px">
${T.map((t, i) => `<div style="background:${t.c};border-radius:30px;height:300px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;transform:rotate(${[-3, 2, -2, 3][i]}deg)">
<div style="width:120px">${ICONOS[t.ic]('#000')}</div><b style="font-size:31px;font-weight:900;line-height:1.05;color:#fff">${t.nom.join('<br>')}</b></div>`).join('')}</div>
<div class="pag">1/${N}</div>${flecha}${pie}`;

const fila = (et, val, c) => `<div style="margin-top:38px"><div style="color:${c};font-size:36px;text-transform:uppercase;letter-spacing:.08em">${et}</div><div style="font-size:58px;line-height:1.2;margin-top:6px">${val}</div></div>`;
const taller = (t, i) => `${head}
<div class="chip">Talleres de enero</div><img class="logo" src="${logo}">
<h1 style="position:absolute;left:80px;top:400px;font-weight:900;line-height:.98;letter-spacing:-3px"><span style="font-size:76px;display:block;margin-bottom:10px">Taller de</span><span style="font-size:138px;display:block;color:${t.c}">${t.nom[0]}</span><span style="font-size:138px;display:block;color:${t.c}">${t.nom[1]}</span></h1>
<div style="position:absolute;left:80px;right:80px;top:860px;border-top:8px solid ${t.c};padding-top:6px">
${fila(t.hora ? 'Días' : 'Horario', t.dias, t.c)}${t.hora ? fila('Horario', t.hora, t.c) : ''}${fila('Fechas', t.fechas, t.c)}</div>
<div style="position:absolute;right:90px;top:1300px;width:220px;transform:rotate(6deg)">${ICONOS[t.ic](t.c)}</div>
<div class="pag">${i + 2}/${N}</div>${flecha}${pie}`;

// Calendario de enero 2027 (el 1 es viernes), semanas de lunes a domingo
const color = {}; T.forEach(t => t.fechas.match(/\d+/g).forEach(d => (color[d] = color[d] || []).push(t.c)));
const celdas = [...Array(4).fill(''), ...Array.from({ length: 31 }, (_, k) => String(k + 1))];
const cal = `${head}
<div class="chip">Talleres de enero</div><img class="logo" src="${logo}">
<h1 style="position:absolute;left:80px;top:390px;font-size:120px;font-weight:900;letter-spacing:-3px">Enero <span style="color:${AM}">2027</span></h1>
<div style="position:absolute;left:80px;right:80px;top:560px;display:grid;grid-template-columns:repeat(7,1fr);gap:12px;text-align:center">
${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<div style="font-size:32px;opacity:.7">${d}</div>`).join('')}
${celdas.map(d => { const c = color[d] || []; const bg = c.length > 1 ? `linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)` : (c[0] || '#1c1c1c');
  return d ? `<div style="height:104px;border-radius:20px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:900;${c.length ? '' : 'color:#777'}">${d}</div>` : '<div></div>'; }).join('')}</div>
<div style="position:absolute;left:80px;right:80px;top:1250px;display:grid;grid-template-columns:1fr 1fr;gap:18px 30px">
${T.map(t => `<div style="display:flex;align-items:center;gap:18px;font-size:36px"><i style="width:44px;height:44px;border-radius:12px;background:${t.c};flex:none"></i>${t.nom.join(' ')}</div>`).join('')}</div>
<div class="cta">¡Inscríbete!<small>link en la bio · cupos limitados</small></div>
<div style="position:absolute;left:0;right:0;top:1720px;text-align:center;font-size:30px;opacity:.6">${N}/${N}</div>${pie}`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const slides = [portada, ...T.map(taller), cal];
  for (const [k, h] of slides.entries()) {
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const n = `${String(k + 1).padStart(2, '0')}.png`; await p.screenshot({ path: path.join(OUT, n) }); console.log(n);
  }
  await b.close();
})();
