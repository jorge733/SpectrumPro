// Textos y cierre del reel «Corto de Títeres de Navidad · ¡Parte mañana!» (gráfica de los talleres de verano: Bowlby One,
// etiquetas de colores, fondo negro en el cierre). Genera en <carpeta>: t1..t4.png (textos sobre el video, 1080x1920
// transparentes) y cierre/0000.png… (cierre animado de 7 s a 30 fps).  Uso: node capas.js <carpeta>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(path.join(OUT, 'cierre'), { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RJ = '#f6364b', RO = '#e55dbe', AM = '#f8dd40', VE = '#11b351', GR = '#21221c';
const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&display=block" rel="stylesheet">`;
const css = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;color:#fff}
.bw{font-family:'Bowlby One SC';font-weight:400;line-height:.95}
.tag{display:inline-block;padding:14px 34px 4px;box-shadow:0 12px 28px rgba(0,0,0,.45)}
.c{position:absolute;left:0;right:0;text-align:center}`;
const TEXTOS = {
  logo: `<img src="${logo}" style="position:absolute;left:50%;top:1470px;width:170px;transform:translateX(-50%);filter:brightness(0) drop-shadow(0 0 10px rgba(255,255,255,.55))">`,
  t1: `<div class="c" style="top:300px"><span class="tag bw" style="background:#fff;color:${GR};font-size:92px;transform:rotate(-2deg)">¿Quieres crear</span><br>
       <span class="tag bw" style="background:${AM};color:${GR};font-size:92px;margin-top:14px;transform:rotate(1.5deg)">tu propio corto?</span></div>`,
  t2: `<div class="c" style="top:320px"><span class="tag bw" style="background:${RO};font-size:100px;transform:rotate(-2deg)">Inventa personajes</span></div>`,
  t3: `<div class="c" style="top:320px"><span class="tag bw" style="background:${VE};font-size:100px;transform:rotate(2deg)">Construye mundos</span></div>`,
  t4: `<div class="c" style="top:320px"><span class="tag bw" style="background:${AZ};font-size:100px;transform:rotate(-1.5deg)">¡Graba tu historia!</span></div>`,
  t5: `<div class="c" style="top:300px"><span class="tag bw" style="background:#fff;color:${GR};font-size:64px">Taller de</span><br>
       <span class="tag bw" style="background:${RJ};font-size:104px;margin-top:12px;transform:rotate(-2deg)">Corto de Títeres</span><br>
       <span class="tag bw" style="background:${AM};color:${GR};font-size:104px;margin-top:12px;transform:rotate(1.5deg)">de Navidad</span></div>`,
};
const cierre = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${css}
body{background:${GR}}
@keyframes e{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
@keyframes eR{from{opacity:0;transform:translateY(60px) rotate(-2deg)}to{opacity:1;transform:rotate(-2deg)}}
@keyframes late{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.a{animation:e .45s cubic-bezier(.2,.9,.3,1.2) both}
</style></head><body>
<div class="a" style="position:absolute;left:425px;top:215px;width:230px;height:230px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;animation-delay:.1s"><img src="${logo}" style="width:172px;filter:brightness(0)"></div>
<div class="c bw a" style="top:470px;font-size:150px;animation-delay:.3s">¡Parte</div>
<div class="c" style="top:610px"><span class="tag bw" style="background:${AM};color:${GR};font-size:150px;padding:12px 40px 0;box-shadow:none;animation:eR .45s cubic-bezier(.2,.9,.3,1.2) .6s both">mañana!</span></div>
<div class="c a" style="top:830px;animation-delay:1.1s"><span style="display:inline-block;background:#fff;color:${GR};font-weight:800;font-size:44px;padding:12px 40px;border-radius:999px">Lunes 14 de diciembre</span></div>
<div class="a" style="position:absolute;left:72px;right:72px;top:950px;height:300px;background:${RJ};border-radius:36px;padding:0 50px;display:flex;flex-direction:column;justify-content:center;animation-delay:1.6s">
  <b class="bw" style="font-size:64px">Corto de Títeres<br>de Navidad</b>
  <span style="font-weight:800;font-size:40px;margin-top:16px">14, 16 y 18 de diciembre</span>
  <span style="font-weight:700;font-size:36px;opacity:.92;margin-top:4px">15:30 a 18:30 · Providencia</span></div>
<div class="c a" style="top:1290px;font-weight:800;font-size:44px;animation-delay:2.2s">Para jóvenes neurodivergentes 🎥</div>
<div class="a" style="position:absolute;left:72px;right:72px;top:1400px;height:170px;animation-delay:2.8s">
 <div style="height:100%;background:${AM};color:${GR};border-radius:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:late 1s ease-in-out 3.4s infinite">
  <b class="bw" style="font-size:80px">¡Inscríbete!</b><span style="font-weight:800;font-size:36px;margin-top:4px">link en la bio · últimos cupos</span></div></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of Object.entries(TEXTOS)) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${css}body{background:transparent}</style></head><body>${h}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  await p.setContent(cierre, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
  for (let k = 0; k < 210; k++) {
    await p.evaluate(ms => document.getAnimations().forEach(a => { a.currentTime = ms; }), k * 1000 / 30);
    await p.screenshot({ path: path.join(OUT, 'cierre', `${String(k).padStart(4, '0')}.png`) });
  }
  await b.close(); console.log('ok');
})();
