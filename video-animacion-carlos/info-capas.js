// Recuadros de información del Taller de Animación Digital (colores de SpectrumPro) para el video con la animación
// sin Carlos ni audio. PNG transparentes de 1080x1920, centrados en y=1525. Uso: node info-capas.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const INFO = [
  ['Animación hecha a mano<br>en nuestro taller', '#e55dbe', '#fff'],
  ['11, 12, 18 y 19<br>de diciembre', '#11b351', '#fff'],
  ['Viernes y sábado<br>16:00 a 18:00 hrs', '#f6364b', '#fff'],
  ['Desde 14 años<br>8 horas en total', '#e55dbe', '#fff'],
  ['Con el profe<br>Carlos González', '#11b351', '#fff'],
  ['Providencia', '#f6364b', '#fff'],
  ['¡Inscríbete!<br>Link en la bio', '#1d1a16', '#f8dd40'],
];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, [t, bg, c]] of INFO.entries()) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@800&display=block" rel="stylesheet">
<style>*{margin:0}html,body{background:transparent;width:1080px;height:1920px;overflow:hidden}
.c{position:absolute;left:0;right:0;top:1525px;transform:translateY(-50%);text-align:center}
.c div{display:inline-block;background:${bg};color:${c};font-family:Montserrat;font-weight:800;font-size:56px;line-height:1.15;padding:26px 54px 30px}</style></head>
<body><div class="c"><div>${t}</div></div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, `info${i}.png`), omitBackground: true });
  }
  await b.close(); console.log(INFO.length, 'recuadros');
})();
