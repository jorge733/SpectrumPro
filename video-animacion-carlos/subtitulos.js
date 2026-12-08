// Subtítulos del video de Carlos re-dibujados (mismo estilo: Montserrat negrita blanca sobre recuadro negro), para la
// versión con la animación grande y Carlos chico. También el logo en negro para la barra amarilla y el cierre.
// Uso: node video-animacion-carlos/subtitulos.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const SUBS = ['Hola, ¿cómo están?', 'Mi nombre es Carlos González,', 'soy profesor de<br>animación digital', 'acá en SpectrumPro',
  'los quiero invitar a los<br>talleres de', 'animación digital que<br>vamos a hacer acá', 'del 11 al 19 de diciembre',
  'y nosotros acá les vamos a<br>dar la herramienta', 'para que ustedes puedan<br>desarrollar sus animaciones.', 'Así que nada,',
  'los esperamos, no duden<br>en contactarnos.', '¡Chao, que estén bien!', '¡Inscríbete! Link en la bio'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const head = `<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0}html,body{background:transparent;width:1080px;height:1920px;overflow:hidden}
.c{position:absolute;left:40px;right:40px;top:1640px;transform:translateY(-50%);text-align:center;font-family:Montserrat;font-weight:700;font-size:52px;line-height:1.22}
.c span{background:#111;color:#fff;padding:2px 14px;-webkit-box-decoration-break:clone;box-decoration-break:clone}</style>`;
  for (const [i, s] of SUBS.entries()) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">${head}</head><body><div class="c"><span>${s}</span></div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, `sub${i}.png`), omitBackground: true });
  }
  await p.setContent(`<!DOCTYPE html><html><head>${head}</head><body><img src="${logo}" style="position:absolute;left:0;top:0;width:110px;filter:brightness(0)"></body></html>`, { waitUntil: 'networkidle' });
  await p.screenshot({ path: path.join(OUT, 'logo-negro.png'), omitBackground: true, clip: { x: 0, y: 0, width: 110, height: 110 } });
  await b.close(); console.log(SUBS.length, 'subtítulos');
})();
