// Aviso de búsqueda: terapeuta ocupacional certificado/a en Terapia Basada en LEGO® para trabajar con
// niños y niñas de 8 a 12 años. Genera post 4:5 (1080x1350) e historia (1080x1920).
// Certificaciones aceptadas: Brick-by-Brick® (Play Included, avalada por la LEGO Foundation) u otra acreditación oficial
// en Terapia Basada en LEGO® (p. ej. la de ADIPA en Chile). Los ladrillos son genéricos (sin logo ni marca LEGO).
// Uso: node aviso-terapeuta-lego/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', MO = '#8d5dc5';
const FRANJA = [RJ, MO, VE, AZ, AM, RO];

// ladrillo genérico de construcción visto de frente: n pivotes, ancho 64 por pivote
const ladrillo = (x, y, n, c, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g} ${n * 32} 40)">
  ${Array.from({ length: n }, (_, i) => `<rect x="${i * 64 + 14}" y="-14" width="36" height="20" rx="5" fill="${c}"/><rect x="${i * 64 + 14}" y="-14" width="36" height="7" rx="3" fill="#fff" opacity=".25"/>`).join('')}
  <rect x="0" y="0" width="${n * 64}" height="76" rx="8" fill="${c}"/>
  <rect x="0" y="56" width="${n * 64}" height="20" rx="8" fill="#000" opacity=".18"/>
  <rect x="6" y="6" width="${n * 64 - 12}" height="10" rx="5" fill="#fff" opacity=".22"/></g>`;
// torre de ladrillos de colores (alto ~ 560)
const torre = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${ladrillo(40, 480, 4, AZ)}${ladrillo(-20, 404, 3, RJ)}${ladrillo(172, 404, 2, AM)}
  ${ladrillo(60, 328, 4, VE)}${ladrillo(20, 252, 2, MO)}${ladrillo(148, 252, 3, RO)}
  ${ladrillo(84, 176, 3, AM)}${ladrillo(116, 100, 2, AZ)}${ladrillo(250, 40, 1, RJ, 18)}</g>`;

const css = `<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;overflow:hidden;position:relative;background:#0f0f10;color:#fff;font-family:Montserrat,sans-serif}
.logo{position:absolute}
.chip{position:absolute;background:${AM};color:#111;font-weight:800;border-radius:999px}
h1{position:absolute;font-weight:900;line-height:.98;letter-spacing:-1px}
.sub{position:absolute;font-weight:800;color:${AZ};line-height:1.15}
.datos{position:absolute;display:flex;flex-direction:column;gap:16px}
.datos div{display:flex;align-items:center;gap:18px;font-weight:800}
.datos i{flex:0 0 auto;border-radius:50%}
.req{position:absolute;background:#1d1d20;border-radius:30px;border:3px solid #2c2c31}
.req b{display:block;font-weight:900;color:${AM};text-transform:uppercase;letter-spacing:.08em}
.req li{list-style:none;position:relative;font-weight:700;line-height:1.3}
.req li:before{content:'';position:absolute;left:0;border-radius:4px}
.cta{position:absolute;background:${RO};border-radius:999px;font-weight:900;text-align:center;box-shadow:0 10px 0 #a23a87}
.nota{position:absolute;left:0;right:0;text-align:center;color:#8a8a92;font-weight:600}
.franja{position:absolute;left:0;right:0;bottom:0;height:18px;display:flex}.franja i{flex:1}
</style>`;
const franja = `<div class="franja">${FRANJA.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;
const datos = [[RJ, 'Niños y niñas de 8 a 12 años'], [AZ, 'Providencia, Santiago']];
const requisitos = ['Título de Terapeuta Ocupacional', 'Certificación en Terapia Basada en LEGO® (Brick‑by‑Brick® u otra acreditación oficial)', 'Experiencia con niñez neurodivergente (deseable)'];
const lista = (fs, pl) => requisitos.map((r, i) => `<li style="font-size:${fs}px;padding-left:${pl}px;margin-top:14px">${r}<span style="position:absolute;left:0;top:${fs * .38}px;width:${fs * .55}px;height:${fs * .55}px;border-radius:4px;background:${[RJ, VE, AZ][i]}"></span></li>`).join('');
const NOTA = 'LEGO® es una marca registrada del Grupo LEGO, que no patrocina ni respalda este aviso.';

const post = `<!DOCTYPE html><html><head><meta charset="utf-8">${css}<style>body{height:1350px}</style></head><body>
<img class="logo" src="${logo}" style="right:64px;top:56px;width:128px">
<h1 style="left:64px;top:150px;font-size:120px;color:${AM}">¡Estamos<br>buscando!</h1>
<p style="position:absolute;left:64px;top:405px;font-size:74px;font-weight:900;letter-spacing:-1px">Terapeuta ocupacional</p>
<p class="sub" style="left:64px;top:500px;font-size:40px">certificado/a en Terapia Basada en LEGO®</p>
<div class="datos" style="left:64px;top:620px">${datos.map(([c, t]) => `<div style="font-size:33px"><i style="width:22px;height:22px;background:${c}"></i>${t}</div>`).join('')}</div>
<svg style="position:absolute;left:730px;top:548px" width="250" height="300" viewBox="-40 -20 420 560">${torre(0, 0, 1)}</svg>
<ul class="req" style="left:64px;right:64px;top:852px;padding:26px 36px 30px"><b style="font-size:26px">Requisitos</b>${lista(29, 40)}</ul>
<div class="cta" style="left:64px;right:64px;top:1162px;font-size:46px;padding:22px 0">Postula: envía tu CV por DM 📩</div>
<p class="nota" style="top:1288px;font-size:17px">${NOTA}</p>
${franja}</body></html>`;

// historia: zonas seguras (250 px arriba, 300 abajo)
const historia = `<!DOCTYPE html><html><head><meta charset="utf-8">${css}<style>body{height:1920px}</style></head><body>
<img class="logo" src="${logo}" style="right:72px;top:252px;width:140px">
<h1 style="left:72px;top:330px;font-size:132px;color:${AM}">¡Estamos<br>buscando!</h1>
<p style="position:absolute;left:72px;top:610px;font-size:82px;font-weight:900;letter-spacing:-1px;line-height:1">Terapeuta<br>ocupacional</p>
<p class="sub" style="left:72px;top:800px;font-size:46px">certificado/a en Terapia<br>Basada en LEGO®</p>
<div class="datos" style="left:72px;top:960px;gap:20px">${datos.map(([c, t]) => `<div style="font-size:36px"><i style="width:24px;height:24px;background:${c}"></i>${t}</div>`).join('')}</div>
<svg style="position:absolute;left:740px;top:600px" width="260" height="320" viewBox="-40 -20 420 560">${torre(0, 0, 1)}</svg>
<ul class="req" style="left:72px;right:72px;top:1112px;padding:30px 40px 34px"><b style="font-size:28px">Requisitos</b>${lista(33, 44)}</ul>
<div class="cta" style="left:72px;right:72px;top:1500px;font-size:50px;padding:24px 0">Postula: envía tu CV por DM 📩</div>
<p class="nota" style="top:1622px;font-size:19px">${NOTA}</p>
${franja}</body></html>`;

(async () => {
  const b = await chromium.launch();
  for (const [n, h, alto] of [['post-aviso-terapeuta-lego', post, 1350], ['historia-aviso-terapeuta-lego', historia, 1920]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: alto } });
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n); await p.close();
  }
  await b.close();
})();
