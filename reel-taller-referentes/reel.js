// Reel «Taller de Referentes» (visita a exposición): fotos verticales a pantalla completa con acercamiento lento y
// fundidos, placa de colores (barra azul «Taller de Referentes» + cuadro fucsia, barra amarilla «SpectrumPro»), logo
// SpectrumPro en negro abajo y cierre sobre la foto grupal: «Uno de los mejores espacios para jóvenes neurodivergentes».
// Uso: node reel.js <carpeta-cuadros>   (fotos en fotos/01.jpg…, en orden)
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const cclmF = ['logo-cclm.svg', 'logo-cclm.png'].map(f => path.join(__dirname, f)).find(fs.existsSync);
const cclm = cclmF ? b64(cclmF, cclmF.endsWith('svg') ? 'image/svg+xml' : 'image/png') : null;
const LAST = 1; const N = fs.readdirSync(path.join(__dirname, 'fotos')).filter(f => f.endsWith('.jpg')).length;
const DT = 2.4, FIN = 4.8, FUN = .6, FPS = 30, DUR = Math.round(((N - 1) * DT + FIN) * 10) / 10;   // un cambio por compás (4 tiempos a 100 BPM), con fundido
// Paneo horizontal de cada foto (fracción del sobrante): [desde, hasta]; la última recorre casi toda la foto grupal.
const PAN = i => i === N - 1 ? [.1, .9] : (i % 2 ? [.64, .36] : [.36, .64]);
const fotos = Array.from({ length: N }, (_, i) => {
  const f = path.join(__dirname, 'fotos', String(i + 1).padStart(2, '0') + '.jpg');
  const [p0, p1] = PAN(i);
  return `<img class="foto" data-a="${i * DT}" data-d="${i === N - 1 ? FIN : DT}" data-p0="${p0}" data-p1="${p1}" src="${b64(f, 'image/jpeg')}">`;
}).join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;background:#f4f1ea}
.foto{position:absolute;left:0;top:0;height:1920px;width:auto;display:none;transform-origin:0 0}
.grupo{position:absolute;top:1200px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:#30b4e7;color:#fff;font-weight:700;font-size:58px;height:126px;display:flex;align-items:center;padding:0 32px;letter-spacing:-.5px}
.mag{background:#e050b6;width:126px;height:126px}
.amar{background:#f5d637;height:124px;min-width:360px;color:#1d1a16;font-weight:700;font-size:58px;display:flex;align-items:center;justify-content:center;padding:0 46px;margin-left:auto;margin-right:-64px}
.logos{position:absolute;top:1500px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:56px}
.logos img{filter:brightness(0) drop-shadow(0 0 10px rgba(255,255,255,.6)) drop-shadow(0 0 3px rgba(255,255,255,.8))}.tg{display:inline-block;font-family:"Bowlby One SC";font-size:78px;line-height:1;padding:16px 32px 6px;margin-top:14px;box-shadow:0 12px 28px rgba(0,0,0,.45)}
.sep{width:4px;height:120px;background:#1d1a16;border-radius:2px}
</style></head><body style="background:#000">${fotos}
<div class="grupo"><div class="fila" id="b1"><div class="roja">Taller de Referentes</div><div class="mag"></div></div><div class="amar" id="b2">SpectrumPro</div></div>
<div id="cierre" style="position:absolute;left:0;right:0;top:300px;text-align:center;opacity:0">
 <span class="tg" style="background:#fff;color:#21221c;transform:rotate(-2deg)">Uno de los mejores</span><br>
 <span class="tg" style="background:#f5d637;color:#21221c;transform:rotate(1.5deg)">espacios para jóvenes</span><br>
 <span class="tg" style="background:#e050b6;color:#fff;transform:rotate(-1.5deg)">neurodivergentes</span></div>
<div class="logos" id="lg"><img src="${logo}" style="width:150px">${cclm ? `<div class="sep"></div><img src="${cclm}" style="height:150px">` : ''}</div>
<script>
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
function render(t) {
  document.querySelectorAll('.foto').forEach(e => {
    const a = +e.dataset.a, d = +e.dataset.d;
    const f = a > 0 ? ${FUN} : 0, a0 = a - f;                       // entra con fundido sobre la anterior
    if (t < a0 || t >= a + d) { e.style.display = 'none'; return; }
    e.style.display = 'block'; e.style.opacity = f ? Math.min(1, (t - a0) / f) : 1;
    const u = (t - a0) / (d + f), z = 1.02 + .05 * u;                          // acercamiento lento
    const w = e.naturalWidth * 1920 / e.naturalHeight * z, h = 1920 * z;
    const p = +e.dataset.p0 + (+e.dataset.p1 - +e.dataset.p0) * (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    e.style.transform = 'translate(' + (-(w - 1080) * p) + 'px,' + (-(h - 1920) / 2) + 'px) scale(' + z + ')';
  });
  const b1 = ease((t - .3) / .4), b2 = ease((t - .6) / .4);
  document.getElementById('b1').style.transform = 'translateX(' + (-1200 * (1 - b1)) + 'px)';
  document.getElementById('b2').style.transform = 'translateX(' + (1200 * (1 - b2)) + 'px)';
  const tc = ${(14 - 1) * 2.4 + .6}, c = ease((t - tc) / .5), ci = document.getElementById('cierre');
  ci.style.opacity = c; ci.style.transform = 'translateY(' + (50 * (1 - c)) + 'px) scale(' + (.9 + .1 * c) + ')';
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
  await b.close(); console.log(DUR, 's', DUR * FPS, 'cuadros', cclm ? 'con logo CCLM' : 'sin logo CCLM');
})();
