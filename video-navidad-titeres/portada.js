// Portadas (4:5 y 9:16) del corto de títeres de Navidad: cuadro del propio video, barras estilo Spectrum y logo.
// Uso: node portada.js <cuadro-primer-plano.png> <cuadro-plano-abierto.png> <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const foto = b64(process.argv[2], 'image/png'), foto2 = b64(process.argv[3], 'image/png'), logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const html = (W, H, barTop, cx, src) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Montserrat;background:#000}
#f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${cx}% 50%}
#v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45) 0,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 50%,rgba(0,0,0,.6) 100%)}
.chip{position:absolute;top:${H > 1500 ? 260 : 70}px;left:50%;transform:translateX(-50%) rotate(-2deg);background:#f8dd40;color:#21221c;font-weight:900;text-transform:uppercase;letter-spacing:1px;font-size:42px;padding:14px 30px;white-space:nowrap;box-shadow:0 10px 24px rgba(0,0,0,.35)}
.grupo{position:absolute;top:${barTop}px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-family:"Bowlby One SC";font-size:96px;height:160px;display:flex;align-items:center;padding:12px 40px 0;white-space:nowrap}
.mag{background:#e050b6;width:160px;height:160px}.fila,.amar{box-shadow:0 10px 24px rgba(0,0,0,.35)}
.amar{background:#f5d637;height:116px;color:#1d1a16;font-weight:800;font-size:52px;display:flex;align-items:center;padding:0 40px;margin-left:auto;margin-right:-64px;white-space:nowrap}
#lg{position:absolute;bottom:${H > 1500 ? 300 : 110}px;left:50%;transform:translateX(-50%);width:${H > 1500 ? 150 : 120}px;filter:brightness(0) invert(1) drop-shadow(0 4px 12px rgba(0,0,0,.6))}
.pie{position:absolute;bottom:${H > 1500 ? 230 : 56}px;left:0;right:0;text-align:center;color:#fff;font-weight:900;font-size:38px;text-shadow:0 3px 12px rgba(0,0,0,.7)}.pie b{color:#f8dd40}
#franja{position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(90deg,#f6364b 0 16.6%,#f8dd40 0 33.3%,#11b351 0 50%,#30b4e7 0 66.6%,#8d5dc5 0 83.3%,#e55dbe 0)}
</style></head><body><img id="f" src="${src}"><div id="v"></div><div class="chip">Cortometraje de títeres</div>
<div class="grupo"><div class="fila"><div class="roja">Santa@21</div><div class="mag"></div></div><div class="amar">el unboxing navideño</div></div>
<img id="lg" src="${logo}"><div class="pie">Feliz Navidad · <b>les desea Spectrum Pro</b></div><div id="franja"></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const out = process.argv[4];
  for (const [n, W, H, top, cx, src] of [['portada-4x5.png', 1080, 1350, 760, 48, foto], ['portada-9x16.png', 1080, 1920, 1200, 33, foto2]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.setContent(html(W, H, top, cx, src), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, n) }); await p.close();
  }
  await b.close();
})();
