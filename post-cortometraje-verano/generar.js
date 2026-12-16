// Post (1080x1350) e historia (1080x1920) del Taller de Cortometraje de Verano, en la línea del reel: fondo blanco,
// Bowlby One SC + Montserrat, cuadro del video de la nave en un marco con sombra azul, Corto 1 y Corto 2.
// Uso: node generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const nave = b64(path.join(__dirname, 'nave.jpg'), 'image/jpeg');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', MO = '#8d5dc5', GR = '#21221c';
const ROLES = [['Guión', AZ], ['Cámara', RJ], ['Actuación', VE], ['Sonido', MO], ['¡Estreno!', AM]];
const css = `*{margin:0;box-sizing:border-box}body{width:1080px;overflow:hidden;position:relative;background:#fff;color:${GR};font-family:Montserrat,sans-serif;font-weight:800}
.bw{font-family:'Bowlby One SC';font-weight:400;line-height:.95}.c{text-align:center}
.tag{display:inline-block;padding:14px 34px 4px;white-space:nowrap}
.chip{display:inline-block;color:#fff;font-weight:900;font-size:30px;padding:9px 22px;border-radius:999px;margin:6px 4px}
.marco{position:relative;margin:0 auto}.marco i{position:absolute;inset:0;transform:translate(18px,18px);border-radius:36px;background:${AZ}}
.marco img{position:absolute;inset:0;width:100%;height:100%;border-radius:36px;object-fit:cover;border:7px solid ${GR}}
.cards{display:flex;gap:28px;justify-content:center}.card{border-radius:30px;color:#fff;padding:26px 34px;width:430px;text-align:left}
.card b{display:block;font-family:'Bowlby One SC';font-weight:400;font-size:56px;line-height:1}.card span{font-size:38px;font-weight:900}
.cta{display:inline-block;background:${GR};color:#fff;border-radius:999px;padding:18px 60px;box-shadow:0 9px 0 ${RO}}
.franja{position:absolute;left:0;right:0;bottom:0;height:20px;display:flex}.franja i{flex:1}`;
const franja = `<div class="franja">${[RJ, MO, VE, AZ, AM, RO].map(c => `<i style="background:${c}"></i>`).join('')}</div>`;
const titulo = (s) => `<div class="c"><span class="bw" style="font-size:${60 * s}px">Taller de</span><br>
 <span class="bw tag" style="background:${RJ};color:#fff;font-size:${92 * s}px;margin:8px 0;transform:rotate(-2deg)">Cortometraje</span><br>
 <span class="bw" style="font-size:${60 * s}px">de verano</span></div>`;
const cards = `<div class="cards"><div class="card" style="background:${AZ}"><b>Corto 1</b><span>4 al 8 de enero</span></div>
 <div class="card" style="background:${VE}"><b>Corto 2</b><span>11 al 15 de enero</span></div></div>`;
const horario = `<div class="c" style="font-size:34px;line-height:1.35">Lunes a viernes · 10:00 a 13:00 hrs.<br><span style="color:${MO}">Viernes: jornada extendida hasta las 18:00</span></div>`;
const cta = `<div class="c"><div class="cta"><b class="bw" style="font-size:58px;line-height:1">¡Inscríbete!</b><div style="font-size:28px;margin-top:2px">link en la bio · cupos limitados</div></div></div>`;
const roles = `<div class="c">${ROLES.map(([r, c]) => `<span class="chip" style="background:${c};${c === AM ? 'color:' + GR : ''}">${r}</span>`).join('')}</div>`;
const pag = (h, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>${css}body{height:${h}px}</style></head><body>${body}${franja}</body></html>`;
const POST = pag(1350, `<img src="${logo}" style="position:absolute;right:56px;top:50px;width:110px">
<div style="position:absolute;left:56px;top:56px;width:560px"><div style="font-size:40px;font-weight:900;line-height:1.15">¿Te gustaría estar en las</div>
 <span class="bw tag" style="background:${AM};font-size:58px;margin-top:10px;transform:rotate(-2deg)">grandes ligas?</span></div>
<div class="marco" style="position:absolute;left:720px;top:185px;width:310px;height:310px;transform:rotate(3deg)"><i></i><img src="${nave}"></div>
<div style="position:absolute;left:0;right:0;top:300px;width:600px">${titulo(.78).replace('class="c"', 'class="c" style="text-align:left;padding-left:56px"')}</div>
<div style="position:absolute;left:0;right:0;top:620px">${roles}</div>
<div style="position:absolute;left:0;right:0;top:700px;font-size:42px;font-weight:900" class="c">Para jóvenes <span style="color:${RO}">neurodivergentes</span> 🎬</div>
<div style="position:absolute;left:0;right:0;top:790px">${cards}</div>
<div style="position:absolute;left:0;right:0;top:1000px">${horario}</div>
<div style="position:absolute;left:0;right:0;top:1130px">${cta}</div>`);
const HIST = pag(1920, `<img src="${logo}" style="position:absolute;left:475px;top:215px;width:130px">
<div style="position:absolute;left:0;right:0;top:400px">${titulo(1)}</div>
<div style="position:absolute;left:0;right:0;top:725px;font-size:44px;font-weight:900" class="c">Para jóvenes <span style="color:${RO}">neurodivergentes</span> 🎬</div>
<div class="marco" style="position:absolute;left:315px;top:815px;width:450px;height:450px;transform:rotate(-2deg)"><i></i><img src="${nave}"></div>
<div style="position:absolute;left:0;right:0;top:1320px">${cards}</div>
<div style="position:absolute;left:0;right:0;top:1505px">${horario}</div>
<div style="position:absolute;left:0;right:0;top:1615px">${cta}</div>`);
(async () => {
  const b = await chromium.launch();
  for (const [n, h, html] of [['post-cortometraje.png', 1350, POST], ['historia-cortometraje.png', 1920, HIST]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: h } }); await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(__dirname, n) }); await p.close();
  }
  await b.close();
})();
