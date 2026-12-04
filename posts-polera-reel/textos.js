// Capas de texto transparentes (1080x1920) para el reel de poleras. Uso: node textos.js <salida>
const path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2];
const css = `<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:Inter;position:relative}
.top{position:absolute;top:150px;left:0;right:0;text-align:center}
h1{font-family:'Archivo Black';font-weight:400;font-size:112px;line-height:.95;letter-spacing:-.03em;color:#111;text-shadow:0 4px 0 #fff}
.chip{display:inline-block;background:#111;color:#fff;font-weight:800;font-size:40px;letter-spacing:.1em;text-transform:uppercase;padding:16px 34px;border-radius:999px}
.card{position:absolute;left:70px;right:70px;bottom:250px;background:#111;color:#fff;border-radius:34px;padding:34px 40px;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.3)}
.card b{display:block;font-family:'Archivo Black';font-weight:400;font-size:64px;letter-spacing:-.02em}
.card span{display:block;margin-top:10px;font-weight:800;font-size:44px;color:#fadd41}
.rayas{display:flex;height:12px;margin:22px auto 0;width:60%;border-radius:8px;overflow:hidden}.rayas i{flex:1}
</style>`;
const rayas = `<div class="rayas">${['#f8384b','#635cc7','#00bc70','#31b4e7','#fadd41','#e65ebe'].map(c=>`<i style="background:${c}"></i>`).join('')}</div>`;
const capas = {
  't-intro': `<div class="top"><h1>NUEVAS<br>POLERAS</h1></div>`,
  't-colores': `<div class="top"><span class="chip">Elige tu color</span></div>`,
  't-final': `<div class="card"><b>Poleras SpectrumPro</b><span>spectrumpro.cl/tienda</span>${rayas}</div>`,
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
