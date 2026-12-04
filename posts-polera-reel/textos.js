// Capas de texto transparentes (1080x1920) para el reel de poleras, con la gráfica del reel del Taller de Títeres
// (barra azul con el texto + cuadro fucsia, barra amarilla desplazada debajo, Montserrat Bold).
// Cada placa sale en dos capas (azul y amarilla) para animarlas por separado.
// Uso: node textos.js <salida>
const path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2];
const css = `<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:Montserrat;position:relative}
.grupo{position:absolute;left:50%;transform:translateX(calc(-50% - 32px));width:max-content;display:flex;flex-direction:column}
.fila{display:flex}.azul{background:#29a9e3;color:#fff;font-weight:700;font-size:66px;height:138px;display:flex;align-items:center;padding:0 34px;letter-spacing:-.5px}
.mag{background:#e050b6;width:152px;height:138px}
.amar{background:#f5d637;height:136px;min-width:480px;margin-left:auto;margin-right:-64px;margin-top:2px;display:flex;align-items:center;justify-content:center;padding:0 34px;color:#1d1d22;font-weight:800;font-size:50px;letter-spacing:-.5px}
.oculto{visibility:hidden}</style>`;
const placa = (top, texto, amarillo, ver) => `<div class="grupo" style="top:${top}px">
  <div class="fila ${ver === 'amar' ? 'oculto' : ''}"><div class="azul">${texto}</div><div class="mag"></div></div>
  <div class="amar ${ver === 'azul' ? 'oculto' : ''}">${amarillo}</div></div>`;
const capas = {
  'intro-azul': placa(1430, 'Nuevas poleras', '', 'azul'),
  'intro-amar': placa(1430, 'Nuevas poleras', '', 'amar'),
  'colores-azul': placa(1430, 'Elige tu color', '', 'azul'),
  'colores-amar': placa(1430, 'Elige tu color', '', 'amar'),
  'final-azul': placa(1430, 'Poleras SpectrumPro', 'spectrumpro.cl/tienda', 'azul'),
  'final-amar': placa(1430, 'Poleras SpectrumPro', 'spectrumpro.cl/tienda', 'amar'),
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of Object.entries(capas)) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">${css}</head><body>${h}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  await b.close();
})();
