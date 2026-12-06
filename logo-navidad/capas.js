// Renderiza el logo (a color y su silueta) en alta resolución y los textos, para los diseños navideños.
// Uso: node capas.js <carpeta>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
(async () => {
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1600, height: 1560 } });
  await p.setContent(`<body style="margin:0;background:transparent"><img src="${logo}" style="width:1600px;display:block"></body>`);
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'logo-color.png'), omitBackground: true });
  await p.close();
  p = await b.newPage({ viewport: { width: 1080, height: 300 } });
  for (const [n, color] of [['texto-claro', '#ffffff'], ['texto-oscuro', '#4a2511']]) {
    await p.setContent(`<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=block" rel="stylesheet">
    <body style="margin:0;background:transparent;width:1080px;height:300px;display:flex;align-items:center;justify-content:center;font-family:'Bowlby One SC';color:${color};font-size:112px;text-shadow:0 6px 18px rgba(0,0,0,.25)">¡Felices fiestas!</body>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  await b.close();
})();
