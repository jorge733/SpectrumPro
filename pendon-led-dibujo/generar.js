// Piezas para pendón LED de 192 x 64 cm, pitch 2,5 mm → 768 x 256 píxeles (vertical, 1:3).
// Se diseña a 4x (1024 x 3072) y se entrega también la resolución nativa de la pantalla (256 x 768).
// El fondo continúa los colores del dibujo (arriba el de su borde superior, abajo el del inferior); logo arriba (blanco o negro según el fondo), el dibujo grande, una etiqueta chica
// «DIBUJO DIGITAL» y el nombre del autor, Julio Guzmán.  Uso: node pendon-led-dibujo/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const COLOR = JSON.parse(fs.readFileSync(path.join(DIR, 'fuentes/colores.json')));
const AUTOR = ['Julio', 'Guzmán'];
const claro = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16)); return .299 * r + .587 * g + .114 * b > 150; };
const html = n => { const [bg, bg2] = COLOR[n], tinta = claro(bg) ? '#111' : '#fff', tinta2 = claro(bg2) ? '#111' : '#fff';
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Montserrat:wght@800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1024px;height:3072px;background:linear-gradient(${bg} 0 1300px,${bg2} 1300px);color:${tinta2};overflow:hidden;position:relative;text-align:center}</style></head><body>
<img src="${logo}" style="position:absolute;top:340px;left:50%;transform:translateX(-50%);width:330px;filter:brightness(0) ${tinta === '#fff' ? 'invert(1)' : ''}">
<img src="data:image/png;base64,${fs.readFileSync(path.join(DIR, 'fuentes', n + '.png')).toString('base64')}" style="position:absolute;top:860px;left:0;width:1024px;height:1024px;display:block">
<div style="position:absolute;top:2050px;left:0;right:0"><span style="display:inline-block;background:#f8dd40;color:#111;font-family:Montserrat;font-weight:800;font-size:58px;letter-spacing:.14em;padding:14px 40px 16px 48px;border-radius:999px">DIBUJO DIGITAL</span></div>
<div style="position:absolute;top:2240px;left:0;right:0;font-family:'Archivo Black';font-size:200px;line-height:.98">${AUTOR.join('<br>')}</div>
</body></html>`; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 3072 } });
  for (const n of Object.keys(COLOR)) {
    await p.setContent(html(n), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    console.log(n, await p.evaluate(() => [...document.querySelectorAll('body>*')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(r.right) + '/' + Math.round(r.bottom); }).join(' ')));
    await p.screenshot({ path: path.join(DIR, `pendon-dibujo-digital-${n}-1024x3072.png`) });
  }
  await b.close();
})();
