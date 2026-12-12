// Genera las capas transparentes (1080x1920) de la placa «Muestra Audiovisual / SpectrumPro» (barra roja) para el video de la Muestra (misma gráfica que el reel de Títeres).
// Uso: node video-muestra-audiovisual/capas.js <carpeta-salida>
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = process.argv[2] || __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const TOP = 1180;
const base = `<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;position:relative;font-family:Montserrat}
.grupo{position:absolute;top:${TOP}px;left:50%;transform:translateX(calc(-50% - 32px));width:max-content}
.fila{display:flex}.azul{background:#f6364b;color:#fff;font-weight:700;font-size:66px;height:138px;display:flex;align-items:center;padding:0 34px;letter-spacing:-.5px}
.mag{background:#e050b6;width:152px;height:138px}.amar{background:#f5d637;height:136px;width:max-content;min-width:480px;color:#1d1a16;font-weight:700;font-size:60px;display:flex;align-items:center;justify-content:center;padding:0 46px;margin-left:auto;margin-right:-64px;margin-top:2px}
.grupo{display:flex;flex-direction:column}
.logo{position:absolute;left:50%;transform:translateX(-50%);top:1440px;width:170px;filter:brightness(0) invert(1) drop-shadow(0 4px 10px rgba(0,0,0,.45))}
.oculto{visibility:hidden}</style>`;
const capa = (azul, amar, lg) => `<!DOCTYPE html><html><head><meta charset="utf-8">${base}</head><body>
<div class="grupo"><div class="fila ${azul ? '' : 'oculto'}"><div class="azul">Muestra Audiovisual</div><div class="mag"></div></div><div class="amar ${amar ? '' : 'oculto'}">SpectrumPro</div></div>
<img class="logo ${lg ? '' : 'oculto'}" src="${logo}"></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, a, y, l] of [['capa-azul', 1, 0, 0], ['capa-amarilla', 0, 1, 0], ['capa-logo', 0, 0, 1], ['placa-completa', 1, 1, 1]]) {
    await p.setContent(capa(a, y, l), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  await b.close();
})();
