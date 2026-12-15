// Reel «Cuentos con Vellón» (promoción, marzo): fotos del taller a pantalla completa con encuadre en los personajes,
// acercamiento lento y fundidos; etiquetas por tramo, barras tipo video de Paco (roja «Cuentos con Vellón» + cuadro
// fucsia, amarilla «SpectrumPro») y logo negro; cierre en blanco con la postulación por correo.
// Uso: node reel.js <carpeta-cuadros> [cuadros,sueltos]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = b64(path.resolve(__dirname, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const FPS = 30, DT = 3, FUN = .5;
// Foco de cada foto (fracción x, y) que queda en el centro útil de la pantalla (entre etiquetas y barras) y deriva horizontal.
const F = [[.62, .6, 1, .6], [.52, .62, -1, .8], [.6, .58, 1], [.5, .48, -1], [.42, .6, 1], [.5, .6, -1], [.5, .62, 1], [.5, .45, -1], [.5, .55, 1], [.45, .55, -1]];
const TAGS = [
  [0, [['Un espacio para', '#fff', '#21221c'], ['crear historias', '#f5d637', '#21221c']]],
  [6, [['Personajes y escenarios', '#30b4e7', '#fff', 64], ['hechos a mano', '#fff', '#21221c']]],
  [12, [['Guiados por una terapeuta', '#11b351', '#fff', 60], ['ocupacional de trayectoria', '#fff', '#21221c', 60]]],
  [18, [['Un producto audiovisual', '#8d5dc5', '#fff', 64], ['a la altura de SpectrumPro', '#f5d637', '#21221c', 60]]],
  [24, [['¿Te gustaría comenzar', '#e050b6', '#fff', 64], ['en marzo con nosotros?', '#fff', '#21221c', 64]]],
];
const N = F.length, FIN = N * DT, DUR = FIN + 8, TD = 6;
// k < 1: la foto se muestra más abierta (k × el tamaño que cubre la pantalla) sobre una copia desenfocada de sí misma.
const fotos = F.map(([fx, fy, dir, k = 1], i) => { const src = b64(path.join(__dirname, 'fotos', String(i + 1).padStart(2, '0') + '.jpg'), 'image/jpeg');
  return (k < 1 ? `<img class="foto fondo" data-a="${i * DT}" data-fx=".5" data-fy=".5" data-dir="0" data-k="1" src="${src}">` : '') +
    `<img class="foto" data-a="${i * DT}" data-fx="${fx}" data-fy="${fy}" data-dir="${dir}" data-k="${k}" src="${src}">`; }).join('') +
  TAGS.map(([a, tags]) => `<div class="tags" data-a="${a}">${tags.map(([x, bg, c, fs], k) => `<span class="tg" style="${fs ? 'font-size:' + fs + 'px;' : ''}background:${bg};color:${c};transform:rotate(${k % 2 ? 1.5 : -2}deg)">${x}</span>`).join('<br>')}</div>`).join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;background:#000}
.foto{position:absolute;left:0;top:0;display:none;transform-origin:0 0}.fondo{filter:blur(36px) brightness(.85) saturate(1.2)}
.tags{position:absolute;left:0;right:0;top:280px;text-align:center;display:none;z-index:2}
.tg{display:inline-block;font-family:"Bowlby One SC";font-size:80px;line-height:1;padding:16px 32px 6px;margin-top:12px;box-shadow:0 12px 28px rgba(0,0,0,.4)}
.grupo{position:absolute;top:1330px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content;z-index:5}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-weight:700;font-size:58px;height:126px;display:flex;align-items:center;padding:0 32px;letter-spacing:-.5px}
.mag{background:#e050b6;width:126px;height:126px}.fila,.amar{box-shadow:0 10px 24px rgba(0,0,0,.3)}
.amar{background:#f5d637;height:118px;min-width:360px;color:#1d1a16;font-weight:700;font-size:56px;display:flex;align-items:center;justify-content:center;padding:0 40px;margin-left:auto;margin-right:-64px}
#lg{position:absolute;top:1600px;left:480px;width:120px;filter:brightness(0) drop-shadow(0 0 10px rgba(255,255,255,.7)) drop-shadow(0 0 3px rgba(255,255,255,.9));z-index:5}
#fin{position:absolute;inset:0;background:#fff;display:none;flex-direction:column;align-items:center;padding-top:300px;text-align:center;z-index:3}
.f1{white-space:nowrap;font-family:"Bowlby One SC";font-size:96px;line-height:1;color:#21221c}
.f2{font-weight:900;font-size:76px;color:#30b4e7;margin-top:14px}
.f3{font-weight:800;font-size:46px;color:#21221c;margin-top:26px}
.f4{display:inline-block;font-family:"Bowlby One SC";font-size:84px;line-height:1;padding:18px 40px 8px;background:#e55dbe;color:#fff;margin-top:44px;box-shadow:0 10px 0 #a23a87;rotate:-2deg}
.cta{display:inline-block;background:#21221c;color:#fff;font-weight:900;font-size:44px;padding:22px 44px;border-radius:70px;margin-top:56px}.cta b{color:#f8dd40}
</style></head><body>${fotos}
<div id="fin"><div><div class="f4" id="f4" style="margin-top:0">¡Partimos en marzo!</div></div><div class="f1" id="f1" style="margin-top:60px">Postula y reserva</div><div class="f1" id="f1b">tu cupo</div>
<div class="f3" id="f3" style="margin-top:40px">Escríbenos a</div><div class="f2" id="f2" style="font-size:66px;margin-top:6px">contacto@spectrumpro.cl</div>
<div><div class="cta" id="cta" style="font-size:38px;margin-top:44px">Te enviamos <b>valores y horarios</b></div></div><div class="f3" id="f5" style="font-size:38px;margin-top:22px">Cupos limitados</div></div>
<div class="grupo"><div class="fila" id="b1"><div class="roja">Cuentos con Vellón</div><div class="mag"></div></div><div class="amar" id="b2">SpectrumPro</div></div>
<img id="lg" src="${logo}">
<script>
const TD = ${TD};
const E = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const BK = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const $ = id => document.getElementById(id);
function pop(el, t0, t, s0 = .6) { const k = BK((t - t0) / .45); el.style.opacity = Math.max(0, Math.min(1, (t - t0) / .15)); el.style.transform = 'scale(' + (s0 + (1 - s0) * k) + ')'; }
function render(t) {
  document.querySelectorAll('.foto').forEach((e, i) => {
    const a = +e.dataset.a, d = ${DT}, f = a > 0 ? ${FUN} : 0, a0 = a - f, fin = Math.round(a / d) === ${N - 1} ? d + .6 : d, k = +e.dataset.k;
    if (t < a0 || t >= a + fin) { e.style.display = 'none'; return; }
    e.style.display = 'block'; e.style.opacity = f ? Math.min(1, (t - a0) / f) : 1;
    const u = (t - a0) / (fin + f), W = e.naturalWidth, H = e.naturalHeight;
    const s = Math.max(1080 / W, 1920 / H) * k * (1.04 + .06 * u);                 // cubre la pantalla con margen para moverse
    const cx = 540 + +e.dataset.dir * 70 * (u - .5), cy = 860;
    let x = cx - W * s * +e.dataset.fx, y = cy - H * s * +e.dataset.fy;
    x = Math.min(0, Math.max(1080 - W * s, x)); if (k >= 1) y = Math.min(0, Math.max(1920 - H * s, y));
    e.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
  });
  document.querySelectorAll('.tags').forEach(g => {
    const a = +g.dataset.a; if (t < a || t >= a + TD) { g.style.display = 'none'; return; }
    g.style.display = 'block'; g.querySelectorAll('.tg').forEach((s, k) => { const r = s.style.transform.split(' ')[0].startsWith('rotate') ? s.style.transform.split(' ')[0] : ''; const q = BK((t - a - .25 - k * .25) / .45); s.style.opacity = Math.max(0, Math.min(1, (t - a - .25 - k * .25) / .15)); s.style.transform = (s.dataset.r || (s.dataset.r = s.style.transform)) + ' scale(' + (.6 + .4 * q) + ')'; });
    const out = E((t - a - TD + .35) / .3); g.style.opacity = 1 - out;
  });
  const b1 = E((t - .3) / .4), b2 = E((t - .6) / .4);
  $('b1').style.transform = 'translateX(' + (-1200 * (1 - b1)) + 'px)'; $('b2').style.transform = 'translateX(' + (1200 * (1 - b2)) + 'px)';
  const l = E((t - .9) / .5); $('lg').style.opacity = l; $('lg').style.transform = 'translateY(' + (40 * (1 - l)) + 'px)';
  const fn = $('fin'), wf = E((t - ${FIN}) / .5); fn.style.display = t < ${FIN} ? 'none' : 'flex';
  fn.style.clipPath = 'circle(' + (150 * wf) + '% at 50% 70%)';
  pop($('f4'), ${FIN} + .3, t, .3); pop($('f1'), ${FIN} + .8, t, .7); pop($('f1b'), ${FIN} + 1, t, .7);
  pop($('f3'), ${FIN} + 1.5, t, .8); pop($('f2'), ${FIN} + 1.7, t, .7); pop($('f5'), ${FIN} + 2.6, t, .8);
  const cta = $('cta'); pop(cta, ${FIN} + 2.3, t, .6);
  if (t > ${FIN} + 2.8) $('f2').style.transform = 'scale(' + (1 + .03 * Math.sin((t - ${FIN}) * Math.PI * 2 / 1.5)) + ')';
}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  for (let k = 0; k < DUR * FPS; k++) {
    if (solo && !solo.includes(k)) continue;
    await p.evaluate(t => render(t), k / FPS);
    await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png') });
  }
  await b.close(); console.log(DUR, 's');
})();
