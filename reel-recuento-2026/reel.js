// Reel «Recuento 2026: no eran paseos» — estilo live action en tendencia: fotos a pantalla completa con cortes al
// pulso (80 BPM), zoom de golpe en cada corte, destello de obturador y SOLO barras estilo gráficas Spectrum
// (roja + cuadro magenta, amarilla desplazada). Logo Spectrum siempre visible y grande en el cierre.
// Fotos y video reales de las salidas (Violeta Parra, Planetario, Palacio Cousiño, Museo del Sonido, ciudad);
// el resto son fotos del evento CCLM/Cineteca usadas de reemplazo hasta tener las reales.
// Uso: VID=<cuadros png de video/inicio.mp4> VID2=<cuadros png de video/giro.mp4 desde 2,5 s> node reel.js <carpeta-cuadros> [cuadros,sueltos]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const FPS = 30, B = .75, FIN = 28.5, DUR = 34.5;
// [inicio, duración, foto, centro x desde → hasta (fracción del ancho), barra roja, barra amarilla, tipo]
const S = [
  [0, 3, 'v', .58, .62, 'Mucha gente cree', 'que solo salíamos de paseo', 'gancho'],
  [3, 1.5, 92, .84, .84, 'Spoiler:', 'NO ERAN PASEOS', 'spoiler'],
  [4.5, 1.5, 85, .26, .32, 'Taller de Referentes', 'crear como los grandes'],
  [6, 1.5, 115, .5, .58, 'CCLM', 'cine chileno en pantalla grande'],
  [7.5, 1.5, 105, .38, .62, 'Museo Violeta Parra', 'arte con raíces'],
  [9, 1.5, 114, .44, .52, 'Planetario', 'mirar más lejos'],
  [10.5, 1.5, 91, .28, .36, 'Museo San Francisco', 'historia viva'],
  [12, 1.5, 110, .5, .5, 'Palacio Cousiño', 'entrar al pasado'],
  [13.5, 1.5, 112, .5, .5, 'Víctor Castillo', 'La jaula invisible'],
  [15, 1.5, 113, .45, .5, 'Bellas Artes', 'mirar sin apuro'],
  [16.5, 1.5, 111, .45, .55, 'Museo del Sonido', 'escuchar distinto'],
  [18, 1.5, 'w', .5, .5, 'Pero en realidad', 'aprendimos a…', 'giro'],
  [19.5, 1.5, 116, .45, .55, 'Movernos', 'por la ciudad'],
  [21, 1.5, 100, .3, .36, 'Pagar', 'con tarjeta y efectivo'],
  [22.5, 1.5, 104, .34, .4, 'Comprar', 'elegir, pedir, pagar'],
  [24, 1.5, 102, .4, .5, 'Conversar', 'con gente nueva'],
  [25.5, .75, 101, .5, .5, '¡Y pasarlo', 'increíble!', 'fiesta'],
  [26.25, .75, 93, .55, .55, '¡Y pasarlo', 'increíble!', 'fiesta'],
  [27, .75, 109, .5, .5, '¡Y pasarlo', 'increíble!', 'fiesta'],
  [27.75, .75, 92, .84, .84, '¡Y pasarlo', 'increíble!', 'fiesta'],
  [28.5, 2, 106, .3, .36, '', '', 'cierre'],
  [30.5, 2, 107, .36, .46, '', '', 'cierre'],
  [32.5, 2, 108, .5, .5, '', '', 'cierre'],
];
const ids = [...new Set(S.map(s => s[2]))].filter(n => n !== 'v' && n !== 'w');
// video de inicio: cuadros extraídos con ffmpeg (sin su audio)
const VID = process.env.VID;
const vframes = fs.readdirSync(VID).sort().map(f => b64(path.join(VID, f), 'image/png'));
// video del giro (cúpula entre los árboles, se usa desde 2,5 s); VID2 = sus cuadros jpg
const VID2 = process.env.VID2, T_W = 18;
const wframes = fs.readdirSync(VID2).sort().map(f => b64(path.join(VID2, f), 'image/png'));
const imgs = `<img class="foto" id="pv" src="${vframes[0]}"><img class="foto" id="pw" src="${wframes[0]}">` + ids.map(n => `<img class="foto" id="p${n}" src="${b64(path.join(__dirname, 'fotos', n + '.jpg'), 'image/jpeg')}">`).join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;background:#000}
#cam{position:absolute;inset:0;overflow:hidden}
.foto{position:absolute;left:0;top:0;height:1920px;display:none;transform-origin:0 0}
#vel{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%);z-index:2}
#osc{position:absolute;inset:0;background:#000;opacity:0;z-index:2}
#flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:8}
.grupo{position:absolute;top:1310px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content;z-index:5}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-weight:800;font-size:64px;height:132px;display:flex;align-items:center;padding:0 34px;letter-spacing:-.5px;white-space:nowrap}
.mag{background:#e050b6;width:132px;height:132px}.fila,.amar{box-shadow:0 10px 24px rgba(0,0,0,.35)}
.amar{background:#f5d637;height:116px;color:#1d1a16;font-weight:800;font-size:50px;display:flex;align-items:center;justify-content:center;padding:0 40px;margin-left:auto;margin-right:-64px;white-space:nowrap}
.amar.big{font-family:"Bowlby One SC";font-weight:400;font-size:70px;padding-top:10px}
#cont{position:absolute;top:262px;right:60px;z-index:5;font-family:"Bowlby One SC";font-size:44px;color:#fff;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#lg{position:absolute;top:250px;left:60px;width:120px;filter:brightness(0) invert(1) drop-shadow(0 4px 10px rgba(0,0,0,.6));z-index:5}
#cierre{position:absolute;inset:0;z-index:6;display:none;flex-direction:column;align-items:center;text-align:center;padding-top:330px}
#lgG{width:440px;filter:brightness(0) invert(1) drop-shadow(0 8px 20px rgba(0,0,0,.6))}
.c1{font-family:"Bowlby One SC";font-size:92px;line-height:1;color:#fff;margin-top:70px;text-shadow:0 6px 20px rgba(0,0,0,.6)}
.cg{margin-top:40px;position:relative;left:-32px;display:flex;flex-direction:column;width:max-content}
.c3{font-weight:900;font-size:50px;color:#fff;margin-top:190px;text-shadow:0 4px 14px rgba(0,0,0,.7)}.c3 b{color:#f8dd40}
.c4{display:inline-block;background:#e55dbe;color:#fff;font-weight:900;font-size:46px;padding:20px 46px;border-radius:70px;margin-top:34px;box-shadow:0 10px 0 #a23a87}
#franja{position:absolute;left:0;right:0;bottom:0;height:22px;z-index:7;background:linear-gradient(90deg,#f6364b 0 16.6%,#f8dd40 0 33.3%,#11b351 0 50%,#30b4e7 0 66.6%,#8d5dc5 0 83.3%,#e55dbe 0);transform-origin:0 0}
</style></head><body><div id="cam">${imgs}</div><div id="vel"></div><div id="osc"></div>
<div class="grupo" id="g"><div class="fila" id="b1"><div class="roja" id="t1"></div><div class="mag"></div></div><div class="amar" id="b2"></div></div>
<div id="cont"></div><img id="lg" src="${logo}">
<div id="cierre"><img id="lgG" src="${logo}"><div class="c1" id="c1">No eran paseos.</div>
<div class="cg" id="cg"><div class="fila" id="cb1"><div class="roja">Era aprender</div><div class="mag"></div></div><div class="amar" id="cb2">a vivir la ciudad</div></div>
<div class="c3" id="c3">Gracias 2026 · <b>vamos por más en 2027</b></div><div><div class="c4" id="c4">spectrumpro.cl</div></div></div>
<div id="franja"></div><div id="flash"></div>
<script>
const S = ${JSON.stringify(S)};
const E = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const BK = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const cl = x => Math.max(0, Math.min(1, x));
const $ = id => document.getElementById(id);
function pop(el, t0, t, s0 = .6) { const k = BK((t - t0) / .45); el.style.opacity = cl((t - t0) / .15); el.style.transform = 'scale(' + (s0 + (1 - s0) * k) + ')'; }
function slide(el, t0, t, dir, extra = '') { const k = E((t - t0) / .28); el.style.transform = extra + 'translateX(' + (dir * 1300 * (1 - k)) + 'px)'; }
function render(t) {
  let i = S.length - 1; while (i > 0 && t < S[i][0]) i--;
  const [a, d, n, x0, x1, r, y, tipo] = S[i], u = cl((t - a) / d);
  document.querySelectorAll('.foto').forEach(e => e.style.display = 'none');
  const e = $('p' + n); e.style.display = 'block';
  const W = 1920 * e.naturalWidth / e.naturalHeight;
  // zoom de golpe al entrar (1.14 → 1.04) y deriva lenta; centro horizontal se desliza x0 → x1
  const z = tipo === 'cierre' ? 1.02 + .05 * u : 1.04 + .1 * (1 - E((t - a) / .35)) + .03 * u;
  const cx = x0 + (x1 - x0) * u, h = 1920 * z, w = W * z;
  let left = 540 - cx * w; left = Math.min(0, Math.max(1080 - w, left));
  let sx = 0, sy = 0;
  if (tipo === 'spoiler' && t - a < .5) { const k = 1 - (t - a) / .5; sx = 22 * k * Math.sin(t * 90); sy = 14 * k * Math.cos(t * 77); }
  e.style.transform = 'translate(' + (left + sx) + 'px,' + ((1920 - h) / 2 + sy) + 'px) scale(' + z + ')';
  // destello de obturador en cada corte
  $('flash').style.opacity = i > 0 ? (tipo === 'cierre' && a > ${FIN} ? .3 : .85) * cl(1 - (t - a) / .12) : 0;
  $('osc').style.opacity = tipo === 'giro' ? .45 : tipo === 'cierre' ? .5 * E((t - ${FIN}) / .6) : 0;
  // barras: entran en cada corte (las de la fiesta quedan fijas)
  const g = $('g'); g.style.display = tipo === 'cierre' ? 'none' : 'flex';
  $('t1').textContent = r; $('b2').textContent = y; $('b2').classList.toggle('big', tipo === 'spoiler');
  const a0 = tipo === 'fiesta' ? 25.5 : a;
  slide($('b1'), a0 + .02, t, -1); slide($('b2'), a0 + .12, t, 1);
  // contador de lugares 1/9 … 9/9 y de aprendizajes
  const c = $('cont'); c.textContent = '';
  if (i >= 2 && i <= 10) c.textContent = (i - 1) + '/9';
  if (i >= 12 && i <= 15) c.textContent = '✓ ' + (i - 11) + '/4';
  // logo chico siempre, se oculta en el cierre (aparece grande)
  const l = E(t / .5); $('lg').style.opacity = tipo === 'cierre' ? 1 - E((t - ${FIN}) / .3) : l;
  const ci = $('cierre'); ci.style.display = t < ${FIN} ? 'none' : 'flex';
  if (t >= ${FIN}) {
    pop($('lgG'), ${FIN} + .2, t, .5); pop($('c1'), ${FIN} + .9, t, .7);
    $('cg').style.opacity = t > ${FIN} + 1.5 ? 1 : 0; slide($('cb1'), ${FIN} + 1.5, t, -1); slide($('cb2'), ${FIN} + 1.65, t, 1);
    pop($('c3'), ${FIN} + 2.4, t, .8); pop($('c4'), ${FIN} + 3, t, .4);
    if (t > ${FIN} + 3.5) $('c4').style.transform = 'scale(' + (1 + .04 * Math.sin((t - ${FIN}) * Math.PI * 2 / ${B * 2})) + ')';
  }
  $('franja').style.transform = 'scaleX(' + E((t - ${FIN} - .3) / .8) + ')';
}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  for (let k = 0; k < DUR * FPS; k++) {
    if (solo && !solo.includes(k)) continue;
    if (k < vframes.length) await p.evaluate(async src => { const e = document.getElementById('pv'); e.src = src; await e.decode(); }, vframes[k]);
    const kw = k - T_W * FPS; if (kw >= 0 && kw < wframes.length) await p.evaluate(async src => { const e = document.getElementById('pw'); e.src = src; await e.decode(); }, wframes[kw]);
    await p.evaluate(t => render(t), k / FPS);
    await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png') });
  }
  await b.close(); console.log(DUR, 's');
})();
