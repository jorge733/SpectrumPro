// Reel «Talleres de Cortometraje de Verano 1 y 2» sobre fondo blanco, con tipografías de marca (Bowlby One SC + Montserrat).
// 0–12,6 s: el video de la nave que aterriza (recorte cuadrado) en un marco, con «¿Te gustaría estar en las grandes
// ligas…» y, al aterrizar, «…y vivir todo lo de un cortometraje?» + los roles del rodaje. 12,6–22 s: los dos talleres,
// para jóvenes neurodivergentes, y la invitación a inscribirse.
// Uso: node reel.js <carpeta-cuadros-video (0001.jpg… 920x920)> <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [VID, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', MO = '#8d5dc5', GR = '#21221c';
const FPS = 30, DUR = 22, NV = fs.readdirSync(VID).length, ATERRIZA = 6.2, B2 = 12.6;
const ROLES = [['Guión', AZ], ['Cámara', RJ], ['Actuación', VE], ['Sonido', MO], ['Rodaje', RO], ['¡Estreno!', AM]];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#fff;color:${GR};font-family:Montserrat,sans-serif;font-weight:800}
.bw{font-family:'Bowlby One SC';font-weight:400;line-height:.95}
.el{position:absolute;will-change:transform,opacity}
.tag{display:inline-block;padding:16px 36px 4px}
.c{left:0;right:0;text-align:center}
.chip{display:inline-block;color:#fff;font-weight:900;font-size:40px;padding:12px 28px;border-radius:999px;margin:8px 6px}
.franja{position:absolute;left:0;right:0;bottom:0;height:22px;display:flex}.franja i{flex:1}
.card{left:80px;right:80px;height:250px;border-radius:36px;color:#fff;padding:0 46px;display:flex;flex-direction:column;justify-content:center}
.card b{font-family:'Bowlby One SC';font-weight:400;font-size:66px;line-height:1}.card span{font-size:46px;font-weight:900;margin-top:10px}
</style></head><body>
<!-- Escena 1 -->
<div class="el c" id="q1" style="top:270px"><div style="font-size:60px;font-weight:900">¿Te gustaría estar en las</div>
 <span class="bw tag" style="background:${AM};font-size:86px;margin-top:14px;white-space:nowrap;transform:rotate(-2deg)">grandes ligas?</span></div>
<div class="el c" id="q2" style="top:270px;opacity:0"><div style="font-size:60px;font-weight:900">…y vivir todo lo de</div>
 <span class="bw tag" style="background:${RO};color:#fff;font-size:76px;margin-top:14px;white-space:nowrap;transform:rotate(2deg)">un cortometraje?</span></div>
<div class="el" id="marco" style="left:80px;top:620px;width:920px;height:920px">
 <div style="position:absolute;inset:0;transform:translate(22px,22px);border-radius:44px;background:${AZ}"></div>
 <img id="v" style="position:absolute;inset:0;width:920px;height:920px;border-radius:44px;object-fit:cover;border:8px solid ${GR}"></div>
<div class="el c" id="roles" style="top:1590px;padding:0 50px">${ROLES.map(([r, c], i) => `<span class="chip el" data-r="${i}" style="position:relative;background:${c};${c === AM ? 'color:' + GR : ''}">${r}</span>`).join('')}</div>
<!-- Escena 2 -->
<img class="el" id="logo" src="${logo}" style="left:50%;top:250px;width:150px;margin-left:-75px;opacity:0">
<div class="el c" id="t1" style="top:440px;opacity:0"><div class="bw" style="font-size:72px">Taller de</div>
 <span class="bw tag" style="background:${RJ};color:#fff;font-size:100px;margin-top:10px;white-space:nowrap;transform:rotate(-2deg)">Cortometraje</span>
 <div class="bw" style="font-size:72px;margin-top:16px">de verano</div></div>
<div class="el c" id="t2" style="top:860px;opacity:0;font-size:46px;font-weight:900">Para jóvenes <span style="color:${RO}">neurodivergentes</span> 🎬</div>
<div class="el card" id="k1" style="top:960px;background:${AZ};opacity:0"><b>Corto 1</b><span>4 al 8 de enero</span></div>
<div class="el card" id="k2" style="top:1235px;background:${VE};opacity:0"><b>Corto 2</b><span>11 al 15 de enero</span></div>
<div class="el c" id="t3" style="top:1515px;opacity:0;font-size:36px;line-height:1.35">Lunes a viernes · 10:00 a 13:00 hrs.<br><span style="color:${MO}">Viernes: jornada extendida hasta las 18:00</span></div>
<div class="el" id="cta" style="left:110px;right:110px;top:1650px;height:150px;opacity:0"><div id="ctai" style="height:100%;background:${GR};color:#fff;border-radius:999px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 10px 0 ${RO}">
 <b class="bw" style="font-size:72px;line-height:1">¡Inscríbete!</b><span style="font-size:32px;margin-top:4px">link en la bio · cupos limitados</span></div></div>
<div class="franja">${[RJ, MO, VE, AZ, AM, RO].map(c => `<i style="background:${c}"></i>`).join('')}</div>
<script>
const E = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const B = x => { x = Math.max(0, Math.min(1, x)); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const $ = id => document.getElementById(id);
function set(id, o, tr) { const e = typeof id === 'string' ? $(id) : id; e.style.opacity = o; e.style.transform = tr || ''; }
function render(t) {
  const sal = E((t - ${B2}) / .45);                                           // salida de la escena 1
  const sh = t > ${ATERRIZA} && t < ${ATERRIZA} + .35 ? Math.sin((t - ${ATERRIZA}) * 90) * 14 * (1 - (t - ${ATERRIZA}) / .35) : 0;
  const q1 = E(t / .4) * (1 - E((t - ${ATERRIZA} + .1) / .25));
  set('q1', q1, 'translateY(' + (40 * (1 - E(t / .4))) + 'px)');
  const q2 = E((t - ${ATERRIZA}) / .35) * (1 - sal);
  set('q2', q2, 'translateY(' + (-40 * (1 - E((t - ${ATERRIZA}) / .35)) - 300 * sal) + 'px) scale(' + B((t - ${ATERRIZA}) / .45) + ')');
  const m = B(t / .55);
  set('marco', Math.min(1, t / .2) * (1 - sal), 'translate(' + sh + 'px,' + (sh * .5 + 900 * sal) + 'px) rotate(' + (-2 + 2 * m + sal * 8) + 'deg) scale(' + (.7 + .3 * m) + ')');
  document.querySelectorAll('[data-r]').forEach(e => { const a = ${ATERRIZA} + .6 + +e.dataset.r * .45;
    e.style.opacity = (t > a ? 1 : 0) * (1 - sal); e.style.transform = 'scale(' + B((t - a) / .35) + ') translateY(' + 300 * sal + 'px)'; });
  const k = (a, d = .45) => E((t - ${B2} - a) / d);
  set('logo', k(.2), 'scale(' + (.6 + .4 * B((t - ${B2} - .2) / .45)) + ')');
  set('t1', k(.4), 'translateY(' + 60 * (1 - k(.4)) + 'px)');
  set('t2', k(1.1), 'translateY(' + 40 * (1 - k(1.1)) + 'px)');
  set('k1', k(1.6), 'translateX(' + (-1100 * (1 - k(1.6, .5))) + 'px) rotate(-1.5deg)');
  set('k2', k(2.1), 'translateX(' + (1100 * (1 - k(2.1, .5))) + 'px) rotate(1.5deg)');
  set('t3', k(2.8), '');
  set('cta', k(3.5), 'translateY(' + 60 * (1 - k(3.5)) + 'px)');
  $('ctai').style.transform = t > ${B2} + 4.2 ? 'scale(' + (1 + .04 * Math.sin((t - ${B2} - 4.2) * Math.PI * 2 / 1.0)) + ')' : '';
}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  for (let i = 0; i < DUR * FPS; i++) {
    const t = i / FPS, f = Math.min(NV, i + 1);
    if (t < B2 + .5) { const src = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(VID, String(f).padStart(4, '0') + '.jpg')).toString('base64');
      await p.evaluate(s => new Promise(r => { const v = document.getElementById('v'); v.onload = r; v.src = s; }), src); }
    await p.evaluate(t => render(t), t);
    await p.screenshot({ path: path.join(OUT, String(i).padStart(4, '0') + '.png') });
  }
  await b.close(); console.log(DUR * FPS, 'cuadros');
})();
