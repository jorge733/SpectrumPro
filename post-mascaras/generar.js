// Post 4:5 (1080x1350) del «Taller de Creación de Máscaras», en la línea de verano (fondo azul, Bowlby One SC,
// tarjeta blanca). Texto tomado de sitio-web/sitio/contenido.js.  Uso: node post-mascaras/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const AM = '#ffd91a', RJ = '#ff3049', TINTA = '#0b2d5c', FONDO = '#0063d1';
const mascara = `<svg viewBox="0 0 100 100" width="150" height="150" fill="none" stroke="${RJ}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
<path d="M18 22c20-8 44-8 64 0v26c0 20-14 34-32 34S18 68 18 48z"/><path d="M32 42c4-4 10-4 14 0M54 42c4-4 10-4 14 0M38 62c8 6 16 6 24 0"/></svg>`;
const DATOS = [['Fechas', '14 y 21 de diciembre'], ['Horario', 'Lunes · 11:00 a 12:45'], ['Guía', 'Vicente Bernal, psicólogo y arteterapeuta'], ['Lugar', 'Providencia']];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:#fff;background:linear-gradient(${FONDO},#14b4f5)}
.bw{font-family:'Bowlby One SC'}.pill{display:inline-block;background:${AM};color:${TINTA};font-weight:800;border-radius:999px}
</style></head><body>
<img src="${logo}" style="position:absolute;left:64px;top:60px;width:112px;filter:brightness(0) invert(1)">
<div class="bw" style="position:absolute;right:64px;top:74px;font-size:30px;line-height:1;text-align:right">Talleres<br>de verano</div>
<div style="position:absolute;right:64px;top:200px;width:200px;height:200px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 28px rgba(0,40,100,.3)">${mascara}</div>
<div style="position:absolute;left:64px;top:205px;font-size:34px;font-weight:800;letter-spacing:.08em;color:${AM}">TALLER DE</div>
<div class="bw" style="position:absolute;left:64px;top:252px;font-size:98px;line-height:.95;text-shadow:0 8px 14px rgba(0,50,110,.4)">Creación de<br>máscaras</div>
<div class="pill" style="position:absolute;left:64px;top:470px;font-size:36px;padding:10px 30px">Arte Terapia</div>
<p style="position:absolute;left:64px;right:64px;top:565px;font-size:37px;font-weight:700;line-height:1.32">Fomentar la expresión personal, la comunicación y la regulación emocional a través del arteterapia, construyendo y pintando una máscara tridimensional en cartón y papel en un entorno libre de juicios.</p>
<div id="t" style="position:absolute;left:64px;right:64px;top:838px;background:#fff;border-radius:34px;padding:8px 40px;color:${TINTA};box-shadow:0 18px 36px rgba(0,40,100,.28)">
${DATOS.map(([e, v], j) => `<div style="display:flex;align-items:baseline;gap:20px;padding:13px 0;${j ? 'border-top:3px solid #e6eef8' : ''}">
<span style="flex:0 0 160px;font-size:25px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#e0233b">${e}</span>
<span style="font-size:33px;font-weight:800;line-height:1.15">${v}</span></div>`).join('')}</div>
<div style="position:absolute;left:0;right:0;bottom:50px;text-align:center"><span class="pill bw" style="font-size:40px;padding:14px 44px">Inscríbete · link en la bio</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  console.log('fin tarjeta', await p.evaluate(() => document.getElementById('t').getBoundingClientRect().bottom),
    'fin texto', await p.evaluate(() => document.querySelector('p').getBoundingClientRect().bottom));
  await p.screenshot({ path: path.join(DIR, 'post-taller-mascaras.png') }); await b.close();
})();
