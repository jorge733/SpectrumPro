// Reel «Derriba los prejuicios» del Taller de Creación de Videojuegos (parte el lunes 14 de diciembre).
// 1080x1920, 30 fps, 19 s, gráfica de fondo negro de los talleres de verano + íconos pixel:
// 0 s prejuicio 1 (tachado: FALSO) · 4 s prejuicio 2 (FALSO) · 7,5 s «La verdad:» · 8,5 s lo que aprendes (4 tarjetas)
// · 12,5 s cierre: taller, ¡Parte mañana!, fechas, para jóvenes neurodivergentes, ¡Inscríbete!, logo.
// Cada elemento tiene data-a (entra) y data-b (sale); render(t) los anima cuadro a cuadro.
// Uso: node reel.js <carpeta-cuadros>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', GR = '#21221c';
const DUR = 19, FPS = 30;
const prejuicio = (n, txt, a, b, tachar) => `
 <div class="c el" data-a="${a}" data-b="${b}" style="top:520px"><span class="chip" style="background:${RJ}">Prejuicio #${n}</span></div>
 <div class="c el" data-a="${a + .3}" data-b="${b}" style="top:660px;padding:0 70px"><div class="cita bw"><span class="tacha el" data-a="${tachar}" data-b="${b}" data-k="tacha">${txt}</span></div></div>
 <div class="c el" data-a="${tachar + .35}" data-b="${b}" data-k="sello" style="top:1260px"><span class="sello bw">¡Falso!</span></div>`;
const tarjeta = (txt, c, a, ico) => `<div class="tj el" data-a="${a}" data-b="12.4" style="background:${c};${c === AM ? 'color:' + GR : ''}"><span class="ico">${ico}</span><b class="bw">${txt}</b></div>`;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&family=Press+Start+2P&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:${GR};font-family:Montserrat;color:#fff}
body:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.035) 2px,transparent 2px);background-size:60px 60px}
.bw{font-family:'Bowlby One SC';font-weight:400;line-height:.98}.px{font-family:'Press Start 2P'}
.c{position:absolute;left:0;right:0;text-align:center}.el{opacity:0}
.chip{display:inline-block;font-weight:800;font-size:40px;padding:12px 34px;border-radius:999px;letter-spacing:1px}
.cita{position:relative;display:inline-block;font-size:96px;line-height:1.08}
.tacha{opacity:1;background:linear-gradient(${RJ},${RJ}) no-repeat 0 46% / 0% 22px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.sello{display:inline-block;font-size:130px;color:${RJ};border:12px solid ${RJ};padding:16px 44px 0;border-radius:24px;transform:rotate(-8deg)}
.tag{display:inline-block;background:${AM};color:${GR};padding:12px 36px 0;transform:rotate(-2deg)}
.lista{position:absolute;left:72px;right:72px;top:820px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.tj{height:300px;border-radius:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center}
.tj b{font-size:50px}.ico{font-family:'Press Start 2P';font-size:64px}
.card{position:absolute;left:72px;right:72px;top:1010px;height:250px;background:${AZ};border-radius:36px;padding:0 50px;display:flex;flex-direction:column;justify-content:center}
.cta{position:absolute;left:72px;right:72px;top:1430px;height:170px;background:${AM};color:${GR};border-radius:40px;display:flex;flex-direction:column;align-items:center;justify-content:center}
</style></head><body>
${prejuicio(1, '«Los videojuegos son una pérdida de tiempo»', .2, 4.0, 2.1)}
${prejuicio(2, '«Solo sirven para jugar»', 4.1, 7.5, 5.6)}
<div class="c el bw" data-a="7.6" data-b="12.4" style="top:430px;font-size:120px">La verdad:</div>
<div class="c el" data-a="8.0" data-b="12.4" style="top:600px;font-weight:800;font-size:52px;padding:0 80px;line-height:1.25">con los videojuegos puedes<br>aprender y crear</div>
<div class="lista">
 ${tarjeta('Programar', AZ, 8.6, '&lt;/&gt;')}${tarjeta('Diseñar<br>niveles', RO, 9.2, '▦')}
 ${tarjeta('Crear<br>pixel art', VE, 9.8, '✎')}${tarjeta('Trabajar<br>en equipo', AM, 10.4, '☺')}
</div>
<img class="el" data-a="12.6" data-b="99" src="${logo}" style="position:absolute;left:452px;top:236px;width:176px">
<div class="c el bw" data-a="12.8" data-b="99" style="top:460px;font-size:66px">Taller de Creación de</div>
<div class="c el" data-a="13.1" data-b="99" data-k="pop" style="top:540px"><span class="tag bw" style="font-size:118px">Videojuegos</span></div>
<div class="c el" data-a="13.6" data-b="99" style="top:760px"><span class="chip bw" style="background:${RJ};font-size:72px;font-weight:400;padding:20px 50px 8px">¡Parte mañana!</span></div>
<div class="card el" data-a="14.2" data-b="99">
 <b class="bw" style="font-size:60px">14 al 21 de diciembre</b>
 <span style="font-weight:800;font-size:40px;margin-top:16px">Lunes, miércoles y viernes</span>
 <span style="font-weight:700;font-size:36px;opacity:.92;margin-top:4px">11:00 a 13:00 · Providencia</span></div>
<div class="c el" data-a="14.8" data-b="99" style="top:1310px;font-weight:800;font-size:46px">Para jóvenes neurodivergentes 🎮</div>
<div class="cta el" data-a="15.4" data-b="99" data-k="late"><b class="bw" style="font-size:80px">¡Inscríbete!</b><span style="font-weight:800;font-size:36px;margin-top:4px">link en la bio · últimos cupos</span></div>
<script>
const ease = p => { p = Math.min(1, Math.max(0, p)); return 1 - Math.pow(1 - p, 3); };
const back = p => { p = Math.min(1, Math.max(0, p)); const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
function render(t) {
  for (const e of document.querySelectorAll('.el')) {
    const a = +e.dataset.a, b = +e.dataset.b, k = e.dataset.k || '';
    const pin = (t - a) / .35, pout = (t - b) / .25;
    if (k === 'tacha') { e.style.backgroundSize = (100 * ease((t - a) / .4)) + "% 22px"; e.style.opacity = 1; continue; }
    const op = Math.min(ease(pin), 1 - ease(pout)); e.style.opacity = op;
    let tr = 'translateY(' + (50 * (1 - ease(pin)) - 40 * ease(pout)) + 'px)';
    if (k === 'sello' || k === 'pop') tr = 'scale(' + (t < a ? 1.6 : 1.6 - .6 * back(pin)) + ')';
    if (k === 'late' && t > a + .5) tr = 'scale(' + (1 + .04 * Math.sin((t - a - .5) * Math.PI * 2)) + ')';
    e.style.transform = tr;
  }
}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  for (let k = 0; k < DUR * FPS; k++) {
    await p.evaluate(t => render(t), k / FPS);
    await p.screenshot({ path: path.join(OUT, `${String(k).padStart(4, '0')}.png`) });
  }
  await b.close(); console.log(DUR * FPS, 'cuadros');
})();
