// Capa con el logo SpectrumPro en blanco, centrado abajo (sobre los subtítulos) para el video de 1080x1920.
// Uso: node video-animacion-carlos/logo.js <salida.png>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<html><body style="margin:0;background:transparent"><img src="${logo}" style="position:absolute;left:50%;top:1485px;width:150px;transform:translateX(-50%);filter:brightness(0) invert(1) drop-shadow(0 3px 8px rgba(0,0,0,.5))"></body></html>`);
  await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close();
})();
