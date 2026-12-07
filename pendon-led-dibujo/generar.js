// Piezas para pendón LED de 192 x 64 cm, pitch 2,5 mm → 768 x 256 píxeles (vertical, 1:3).
// Se diseña a 4x (1024 x 3072) y se entrega también la resolución nativa de la pantalla (256 x 768).
// Fondo negro (en LED el negro es pantalla apagada: máximo contraste), título grande «DIBUJO DIGITAL», «SpectrumPro»,
// el dibujo al centro y el logo en blanco.  Uso: node pendon-led-dibujo/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const PIEZAS = ['yeti', 'personaje', 'retrato'];
const html = img => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Montserrat:wght@800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1024px;height:3072px;background:#000;color:#fff;overflow:hidden;position:relative;text-align:center}
.t{font-family:'Archivo Black';line-height:.9;letter-spacing:-.01em}</style></head><body>
<div style="position:absolute;top:190px;left:0;right:0">
 <div class="t" style="font-size:228px">DIBUJO</div>
 <div class="t" style="font-size:196px;color:#f8dd40;margin-top:14px">DIGITAL</div>
 <div style="font-family:Montserrat;font-weight:800;font-size:92px;margin-top:40px;letter-spacing:.02em">SpectrumPro</div>
</div>
<img src="data:image/png;base64,${fs.readFileSync(path.join(DIR, 'fuentes', img + '.png')).toString('base64')}" style="position:absolute;top:960px;left:0;width:1024px;height:1024px;display:block">
<img src="${logo}" style="position:absolute;top:2240px;left:50%;transform:translateX(-50%);width:600px;filter:brightness(0) invert(1)">
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 3072 } });
  for (const n of PIEZAS) {
    await p.setContent(html(n), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    console.log(n, await p.evaluate(() => [...document.querySelectorAll('.t,img')].map(e => Math.round(e.getBoundingClientRect().right) + '/' + Math.round(e.getBoundingClientRect().bottom)).join(' ')));
    await p.screenshot({ path: path.join(DIR, `pendon-dibujo-digital-${n}-1024x3072.png`) });
  }
  await b.close();
})();
