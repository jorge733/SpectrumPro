// Gráficas del tráiler: capa transparente (barras Spectrum arriba, chip «Tráiler», logo abajo) y placa de cierre.
// Uso: node trailer-graficas.js <cuadro-fondo-cierre.png> <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml'), fondo = b64(process.argv[2], 'image/png');
const base = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;background:transparent}
.grupo{position:absolute;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-family:"Bowlby One SC";font-size:92px;height:150px;display:flex;align-items:center;padding:12px 40px 0;white-space:nowrap}
.mag{background:#e050b6;width:150px;height:150px}.fila,.amar{box-shadow:0 10px 24px rgba(0,0,0,.35)}
.amar{background:#f5d637;height:110px;color:#1d1a16;font-weight:800;font-size:50px;display:flex;align-items:center;padding:0 40px;margin-left:auto;margin-right:-64px;white-space:nowrap}
.chip{position:absolute;left:50%;transform:translateX(-50%) rotate(-2deg);background:#fff;color:#21221c;font-weight:900;text-transform:uppercase;letter-spacing:2px;font-size:38px;padding:12px 28px;box-shadow:0 10px 24px rgba(0,0,0,.35)}
.lg{position:absolute;left:50%;transform:translateX(-50%);filter:brightness(0) invert(1) drop-shadow(0 4px 12px rgba(0,0,0,.6))}
#franja{position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(90deg,#f6364b 0 16.6%,#f8dd40 0 33.3%,#11b351 0 50%,#30b4e7 0 66.6%,#8d5dc5 0 83.3%,#e55dbe 0)}
</style>`;
const capa = `<!DOCTYPE html><html><head><meta charset="utf-8">${base}</head><body>
<div class="chip" style="top:250px">Tráiler</div>
<div class="grupo" style="top:360px"><div class="fila"><div class="roja">Santa@21</div><div class="mag"></div></div><div class="amar">un corto de títeres</div></div>
<img class="lg" src="${logo}" style="top:1420px;width:130px"></body></html>`;
const cierre = `<!DOCTYPE html><html><head><meta charset="utf-8">${base}<style>body{background:#000}
#f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:33% 50%;filter:brightness(.38) blur(2px)}
.t{position:absolute;left:0;right:0;text-align:center;color:#fff}
.f1{font-family:"Bowlby One SC";font-size:104px;line-height:1;top:980px;text-shadow:0 6px 20px rgba(0,0,0,.6)}
.f2{font-weight:900;font-size:46px;top:1110px}.f2 b{color:#f8dd40}
.pill{position:absolute;top:1250px;left:50%;transform:translateX(-50%);background:#e55dbe;color:#fff;font-weight:900;font-size:44px;padding:20px 46px;border-radius:70px;box-shadow:0 10px 0 #a23a87;white-space:nowrap}
</style></head><body><img id="f" src="${fondo}">
<img class="lg" src="${logo}" style="top:250px;width:300px">
<div class="grupo" style="top:640px"><div class="fila"><div class="roja">Santa@21</div><div class="mag"></div></div><div class="amar">un corto de títeres</div></div>
<div class="t f1">Feliz Navidad</div><div class="t f2">les desea <b>Spectrum Pro</b></div>
<div class="pill">El corto completo, en nuestro perfil</div><div id="franja"></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const out = process.argv[3];
  for (const [n, h, transp] of [['trailer-capa.png', capa, true], ['trailer-cierre.png', cierre, false]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, n), omitBackground: transp }); await p.close();
  }
  await b.close();
})();
