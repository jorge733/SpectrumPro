// Capas transparentes (1080x1920, 30 fps) para el reel de invitación al Taller de Stop Motion: subtítulos palabra a
// palabra, barras estilo Spectrum (roja + cuadro magenta, amarilla desplazada), logo arriba y franja inferior con la
// inscripción (tapa también la marca de agua de CapCut). Al final, las barras suben al centro durante el cuadro congelado final.
// Uso: node capas.js <carpeta-salida> <duración-segundos>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2], DUR = +process.argv[3], FPS = 30; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
// [inicio, texto]; *palabra* = destacada en amarillo
const SUB = [[0.75, '¡Hola, hola!'], [1.83, '¿Cómo están?'], [2.53, 'Espero estén bien'], [3.45, 'en este fin de año.'],
  [5.11, 'Estoy aquí haciendo'], [6.37, 'un videito'], [7.25, 'para invitarles'], [8.53, 'a participar del taller'],
  [9.59, 'de *Stop Motion*'], [10.25, 'que voy a estar realizando'], [11.45, 'en *SpectrumPro*.'], [12.79, 'El taller está pensado'],
  [14.13, 'para chicos y chicas'], [15.17, 'de *todas las edades*.'], [16.83, 'Vamos a estar'], [18.05, 'básicamente trabajando'],
  [20.11, 'con *pequeñas figuras*'], [21.47, 'que vamos a estar moviendo'], [22.59, 'con nuestras *cámaras*'], [23.77, 'y la máquina que tenemos'],
  [24.91, 'acá en SpectrumPro.'], [27.57, 'Así que nada,'], [28.31, '¡invitados a participar!'], [29.93, 'Cliquen los links'],
  [31.09, 'de los talleres,'], [31.91, 'contáctense'], [33.39, 'e *inscríbanse*.'], [34.57, 'Así que eso,'], [35.57, 'sin más…'],
  [37.11, '¡Que estén muy bien'], [38.17, 'y nos vemos pronto!']];
const FIN_SUB = 39.6, T_FICHA = 40.3;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}html,body{background:transparent}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat}
#lg{position:absolute;top:240px;left:56px;width:120px;filter:brightness(0) invert(1) drop-shadow(0 4px 10px rgba(0,0,0,.55))}
#sub{position:absolute;left:60px;right:60px;top:1130px;text-align:center;font-weight:900;font-size:68px;line-height:1.1;color:#fff;
 -webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:0 6px 18px rgba(0,0,0,.55)}#sub em{font-style:normal;color:#f8dd40}
.grupo{position:absolute;top:1330px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-weight:800;font-size:58px;height:128px;display:flex;align-items:center;padding:0 34px;white-space:nowrap}
.mag{background:#e050b6;width:128px;height:128px}.fila,.amar,.rosa{box-shadow:0 10px 24px rgba(0,0,0,.35)}
.amar{background:#f5d637;height:108px;color:#1d1a16;font-weight:800;font-size:48px;display:flex;align-items:center;padding:0 38px;margin-left:auto;margin-right:-64px;white-space:nowrap}
.rosa{background:#fff;height:96px;color:#21221c;font-weight:800;font-size:42px;display:flex;align-items:center;padding:0 34px;margin-left:auto;margin-right:-20px;white-space:nowrap}
#pie{position:absolute;left:0;right:0;bottom:0;height:200px;background:#21221c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding-bottom:22px}
#pie b{color:#fff;font-weight:900;font-size:44px}#pie span{color:#f8dd40;font-weight:800;font-size:34px}
#franja{position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(90deg,#f6364b 0 16.6%,#f8dd40 0 33.3%,#11b351 0 50%,#30b4e7 0 66.6%,#8d5dc5 0 83.3%,#e55dbe 0)}
</style></head><body>
<img id="lg" src="${logo}"><div id="sub"></div>
<div class="grupo" id="g"><div class="fila" id="b1"><div class="roja">Taller de Stop Motion</div><div class="mag"></div></div>
<div class="amar" id="b2">4, 5, 11 y 12 de enero</div><div class="rosa" id="b3">Lunes y martes · 10:00 a 12:00</div></div>
<div id="pie"><b>¡Inscríbete! · Link en la bio</b><span>WhatsApp +56 9 9638 9673</span></div><div id="franja"></div>
<script>
const SUB = ${JSON.stringify(SUB)}, FIN_SUB = ${FIN_SUB}, T_FICHA = ${T_FICHA};
const E = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const BK = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const $ = id => document.getElementById(id);
const sl = (el, t0, t, dir) => { const k = E((t - t0) / .3); el.style.transform = 'translateX(' + (dir * 1300 * (1 - k)) + 'px)'; };
function render(t) {
  let i = -1; for (let k = 0; k < SUB.length; k++) if (t >= SUB[k][0]) i = k;
  const s = $('sub');
  if (i < 0 || t >= FIN_SUB) { s.style.opacity = 0; } else {
    s.innerHTML = SUB[i][1].replace(/\\*(.+?)\\*/g, '<em>$1</em>');
    const k = BK((t - SUB[i][0]) / .25); s.style.opacity = 1; s.style.transform = 'scale(' + (.82 + .18 * k) + ')';
  }
  sl($('b1'), .4, t, -1); sl($('b2'), .6, t, 1);
  // tercera barra (días y horario) desde que dice «Stop Motion»; ficha completa al final: el grupo sube y crece
  const b3 = $('b3'); b3.style.opacity = t < 9.6 ? 0 : 1; sl(b3, 9.6, t, 1);
  const f = E((t - T_FICHA) / .5), g = $('g');
  g.style.top = (1330 - 330 * f) + 'px';
  $('lg').style.opacity = E((t - .2) / .4);
}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
  for (let k = 0; k < Math.round(DUR * FPS); k++) {
    if (solo && !solo.includes(k)) continue;
    await p.evaluate(t => render(t), k / FPS);
    await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png'), omitBackground: true });
  }
  await b.close();
})();
