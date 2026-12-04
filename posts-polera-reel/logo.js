// Renderiza el logo SpectrumPro (una tinta, como en las poleras de la tienda) en PNG transparente de alta resolución.
// Uso: node logo.js <salida.png>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const svg = fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 1200 } });
  await p.setContent(`<html><body style="margin:0;background:transparent"><div style="width:1200px">${svg.replace('<svg ', '<svg style="width:1200px;height:auto;display:block" ')}</div></body></html>`);
  const el = await p.$('svg'); await el.screenshot({ path: process.argv[2], omitBackground: true }); await b.close();
})();
