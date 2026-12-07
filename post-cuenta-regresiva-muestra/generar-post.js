// Post 4:5 (1080x1350) sobrio para la Muestra audiovisual en el Centro Cultural La Moneda: fondo oscuro, afiche oficial,
// titular en serif que celebra a la primera productora audiovisual neurodivergente de Chile y ficha con fecha, hora y lugar.
// La cuenta regresiva se agrega en Instagram.  Uso: node post-cuenta-regresiva-muestra/generar-post.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const afiche = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'afiche-muestra.jpg')).toString('base64');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const ROJO = '#f5364b';
const DATOS = [['Fecha', 'Viernes 11 de diciembre'], ['Hora', '11:00 hrs'], ['Lugar', 'Centro Cultural La Moneda'], ['Dirección', 'Pl. de la Ciudadanía 26, Santiago · Metro La Moneda']];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Montserrat:wght@500;600;700&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;background:#141417;color:#f4f1ea;overflow:hidden;position:relative;font-family:Montserrat}
.et{font-size:20px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${ROJO}}</style></head><body>
<div style="position:absolute;left:80px;top:90px;display:flex;align-items:center;gap:18px"><span style="width:56px;height:4px;background:${ROJO}"></span>
 <span class="et" style="color:#f4f1ea">Muestra audiovisual 2026</span></div>
<div style="position:absolute;left:80px;right:80px;top:140px;font-family:'DM Serif Display';font-size:70px;line-height:1.08">
 Celebramos a la primera productora audiovisual <span style="color:${ROJO};font-style:italic">neurodivergente</span> de Chile</div>
<div style="position:absolute;left:80px;top:430px;width:480px;height:679px;background:url('${afiche}') center/cover;box-shadow:0 30px 60px rgba(0,0,0,.55)"></div>
<div style="position:absolute;left:610px;right:80px;top:430px">
 ${DATOS.map(([e, v], i) => `<div style="padding:${i ? 26 : 0}px 0 26px;border-bottom:1px solid rgba(244,241,234,.25)">
   <div class="et">${e}</div><div style="font-size:${i === 3 ? 26 : 32}px;font-weight:600;line-height:1.25;margin-top:8px">${v}</div></div>`).join('')}
 <div style="font-family:'DM Serif Display';font-style:italic;font-size:38px;line-height:1.2;margin-top:34px">Ven a conocer<br>nuestros trabajos.</div>
</div>
<img src="${logo}" style="position:absolute;right:80px;bottom:70px;width:110px;filter:brightness(0) invert(.95)">
<div style="position:absolute;left:80px;bottom:84px;font-size:22px;font-weight:500;color:rgba(244,241,234,.7);letter-spacing:.04em">SpectrumPro · Centro Cultural La Moneda</div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => [...document.querySelectorAll('body>*')].map(e => Math.round(e.getBoundingClientRect().top) + '-' + Math.round(e.getBoundingClientRect().bottom)).join(' ')));
  await p.screenshot({ path: path.join(DIR, 'post-muestra-audiovisual.png') }); await b.close();
})();
