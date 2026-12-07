// Plantillas para fotos de la Muestra audiovisual: la foto arriba, la franja del banner oficial abajo y el logo en blanco
// destacado. Genera capas PNG transparentes (marco-post-1080x1350.png y marco-historia-1080x1920.png) para poner encima
// de cualquier foto (en Instagram, Canva o con poner-fotos.py).  Uso: node plantilla-fotos-muestra/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const banner = 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, 'banner-muestra.png')).toString('base64');
const ROJO = '#f5364c';
// del banner (1200x627) se usa la franja con contenido: y 178–458 → a 1080 de ancho mide 252 px
const FRANJA = 252, ESC = 1080 / 1200;
const marco = (H, yFranja) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0}html,body{background:transparent;width:1080px;height:${H}px;overflow:hidden;position:relative}</style></head><body>
<div style="position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,0))"></div>
<img src="${logo}" style="position:absolute;left:64px;top:${H > 1500 ? 170 : 64}px;width:230px;filter:brightness(0) invert(1) drop-shadow(0 6px 16px rgba(0,0,0,.5))">
<div style="position:absolute;left:0;right:0;top:${yFranja - 26}px;height:26px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.25))"></div>
<div style="position:absolute;left:0;right:0;top:${yFranja}px;bottom:0;background:${ROJO}">
  <div style="width:1080px;height:${FRANJA}px;background:url('${banner}') no-repeat;background-size:1080px auto;background-position:0 ${-178 * ESC}px"></div></div>
</body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [n, H, y] of [['marco-post-1080x1350', 1350, 1350 - FRANJA], ['marco-historia-1080x1920', 1920, 1370]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    await p.setContent(marco(H, y), { waitUntil: 'networkidle' });
    await p.screenshot({ path: path.join(DIR, n + '.png'), omitBackground: true }); await p.close();
    fs.writeFileSync(path.join(DIR, n + '.json'), JSON.stringify({ ancho: 1080, alto: H, fotoHasta: y }));
  }
  await b.close(); console.log('ok');
})();
