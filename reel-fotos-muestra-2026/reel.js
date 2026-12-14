// Reel de fotos de la Muestra SpectrumPro 2026 en el Centro Cultural La Moneda: las fotos caen una sobre otra como
// una pila de fotos impresas, con la placa de colores (barra roja «Muestra SpectrumPro 2026» + cuadro fucsia, barra
// amarilla «CCLM») y abajo el logo de SpectrumPro en negro y, si existe el archivo logo-cclm.png/.svg, el del CCLM.
// Uso: node reel.js <carpeta-cuadros>   (19 s a 30 fps = 570 cuadros)
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const cclmF = ['logo-cclm.svg', 'logo-cclm.png'].map(f => path.join(__dirname, f)).find(fs.existsSync);
const cclm = cclmF ? b64(cclmF, cclmF.endsWith('svg') ? 'image/svg+xml' : 'image/png') : null;
const ORDEN = [4, 2, 6, 9, 3, 5, 10, 7, 8, 11, 1];
const ROT = [-3, 2.5, -2, 3, -3.5, 2, -2.5, 3.5, -2, 2.5, 0];
const T0 = .25, DT = 1.55, FPS = 30, DUR = 19;
const fotos = ORDEN.map((n, i) => {
  const f = path.join(__dirname, 'fotos', String(n).padStart(2, '0') + '.jpg');
  return `<div class="foto" data-a="${T0 + i * DT}" data-r="${ROT[i]}"><img src="${b64(f, 'image/jpeg')}"></div>`;
}).join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;background:#f4f1ea}
.foto{position:absolute;left:540px;top:690px;background:#fff;padding:18px;box-shadow:0 18px 40px rgba(0,0,0,.28);opacity:0}
.foto img{display:block;max-width:920px;max-height:830px}
.grupo{position:absolute;top:1200px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-weight:700;font-size:58px;height:126px;display:flex;align-items:center;padding:0 32px;letter-spacing:-.5px}
.mag{background:#e050b6;width:126px;height:126px}
.amar{background:#f5d637;height:124px;min-width:360px;color:#1d1a16;font-weight:700;font-size:58px;display:flex;align-items:center;justify-content:center;padding:0 46px;margin-left:auto;margin-right:-64px}
.logos{position:absolute;top:1500px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:56px}
.logos img{filter:brightness(0)}.sep{width:4px;height:120px;background:#1d1a16;border-radius:2px}
</style></head><body>${fotos}
<div class="grupo"><div class="fila" id="b1"><div class="roja">Muestra SpectrumPro 2026</div><div class="mag"></div></div><div class="amar" id="b2">CCLM</div></div>
<div class="logos" id="lg"><img src="${logo}" style="width:150px">${cclm ? `<div class="sep"></div><img src="${cclm}" style="height:150px">` : ''}</div>
<script>
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
function render(t) {
  document.querySelectorAll('.foto').forEach(e => {
    const a = +e.dataset.a, r = +e.dataset.r, k = ease((t - a) / .45);
    e.style.opacity = t < a ? 0 : Math.min(1, (t - a) / .2);
    const s = 1.25 - .25 * k + .03 * Math.max(0, Math.min(1, (t - a) / 6));
    e.style.transform = 'translate(-50%,-50%) translateY(' + (-60 * (1 - k)) + 'px) rotate(' + (r * k + 8 * Math.sign(r || 1) * (1 - k)) + 'deg) scale(' + s + ')';
  });
  const b1 = ease((t - .3) / .4), b2 = ease((t - .6) / .4);
  document.getElementById('b1').style.transform = 'translateX(' + (-1200 * (1 - b1)) + 'px)';
  document.getElementById('b2').style.transform = 'translateX(' + (1200 * (1 - b2)) + 'px)';
  const l = ease((t - .9) / .5); const lg = document.getElementById('lg');
  lg.style.opacity = l; lg.style.transform = 'translateY(' + (40 * (1 - l)) + 'px)';
}
render(0);
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  for (let k = 0; k < DUR * FPS; k++) {
    await p.evaluate(t => render(t), k / FPS);
    await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png') });
  }
  await b.close(); console.log(DUR * FPS, 'cuadros', cclm ? 'con logo CCLM' : 'sin logo CCLM');
})();
