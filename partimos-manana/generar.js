// «¡Partimos mañana!»: los tres talleres que empiezan el lunes 14 de diciembre (Videojuegos, Títeres de Navidad y Máscaras),
// con la gráfica de fondo negro de los talleres de verano (historia-talleres-verano/). Genera:
//  - historia-partimos-manana.png (1080x1920, con espacio bajo «¡Inscríbete!» para el sticker de link)
//  - post-partimos-manana.png (1080x1350)
//  - cuadros del reel (1080x1920, 30 fps, 12 s) en la carpeta que se pase como argumento: los elementos entran en orden.
// Uso: node partimos-manana/generar.js [carpeta-cuadros-reel]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RJ = '#f6364b', RO = '#e55dbe', AM = '#f8dd40', GR = '#21221c';
const TALLERES = [
  ['Videojuegos', AZ, '14 al 21 de diciembre', 'Lun, mié y vie · 11:00 a 13:00'],
  ['Títeres de Navidad', RJ, '14, 16 y 18 de diciembre', '15:30 a 18:30'],
  ['Máscaras', RO, '14 y 21 de diciembre', 'Lunes · 11:00 a 12:45'],
];
const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&display=block" rel="stylesheet">`;
const base = `*{margin:0;box-sizing:border-box}
body{width:1080px;overflow:hidden;position:relative;background:${GR};font-family:Montserrat,sans-serif;color:#fff}
.bw{font-family:'Bowlby One SC';font-weight:400}
.titulo{position:absolute;left:0;right:0;text-align:center;line-height:.9}
.titulo .a{display:block}.titulo .b{display:inline-block;background:${AM};color:${GR};transform:rotate(-2deg)}
.fecha{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;background:#fff;color:${GR};font-weight:800;border-radius:999px}
.t{position:absolute;left:72px;right:72px;border-radius:34px;color:#fff;display:flex;flex-direction:column;justify-content:center}
.t b{font-family:'Bowlby One SC';font-weight:400;line-height:.98;white-space:nowrap}
.t .d{font-weight:800;margin-top:10px}.t .h{font-weight:700;opacity:.92;margin-top:4px}
.cta{position:absolute;left:72px;right:72px;background:${AM};color:${GR};display:flex;align-items:center}
.pie{position:absolute;left:0;right:0;text-align:center;font-weight:800;color:rgba(255,255,255,.85)}
@keyframes entra{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
@keyframes entraX{from{opacity:0;transform:translateX(-50%) scale(.6)}to{opacity:1;transform:translateX(-50%)}}
@keyframes entraR{from{opacity:0;transform:translateY(60px) rotate(-2deg)}to{opacity:1;transform:rotate(-2deg)}}
@keyframes late{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}`;
const tarjeta = ([n, c, d, h], top, alto, s) => `<div class="t" style="top:${top}px;height:${alto}px;background:${c};padding:0 ${46 * s}px">
  <b style="font-size:${62 * s}px">${n}</b><span class="d" style="font-size:${38 * s}px">${d}</span><span class="h" style="font-size:${34 * s}px">${h}</span></div>`;
const vertical = (cta, sticker) => `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${base}
body{height:1920px}
.logo{position:absolute;left:50%;top:232px;width:170px;transform:translateX(-50%)}
.titulo{top:430px}.titulo .a{font-size:140px}.titulo .b{font-size:140px;padding:10px 34px 0;margin-top:10px}
.fecha{top:770px;font-size:42px;padding:12px 40px}
.cta{top:1534px;height:${sticker ? 250 : 150}px;border-radius:40px;flex-direction:column;justify-content:${sticker ? 'flex-start' : 'center'};padding-top:${sticker ? 30 : 0}px}
.cta b{font-size:76px;line-height:1}.cta span{font-weight:800;font-size:34px;margin-top:8px}
.cta i{margin-top:12px;border-left:26px solid transparent;border-right:26px solid transparent;border-top:30px solid ${GR}}
.pie{top:${sticker ? 1806 : 1712}px;font-size:30px}
</style></head><body>
<img class="logo a1" src="${logo}">
<div class="titulo bw"><span class="a a2">¡Partimos</span><span class="b a3">mañana!</span></div>
<div class="fecha a4">Lunes 14 de diciembre</div>
<div class="a5">${tarjeta(TALLERES[0], 880, 196, 1)}</div>
<div class="a6">${tarjeta(TALLERES[1], 1094, 196, 1)}</div>
<div class="a9">${tarjeta(TALLERES[2], 1308, 196, 1)}</div>
<div class="cta a7"><b class="bw">${cta}</b>${sticker ? '<i></i>' : '<span>link en la bio</span>'}</div>
<div class="pie a8">Últimos cupos · Providencia</div>
</body></html>`;
const post = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${base}
body{height:1350px}
.logo{position:absolute;left:72px;top:64px;width:150px}
.titulo{top:90px;left:250px;text-align:left}.titulo .a{font-size:104px}.titulo .b{font-size:104px;padding:8px 26px 0;margin-top:8px}
.fecha{top:400px;font-size:38px;padding:12px 36px}
.cta{top:1112px;height:110px;border-radius:999px;justify-content:center;gap:24px}
.cta b{font-size:54px;line-height:1}.cta span{font-weight:800;font-size:30px}
.pie{top:1240px;font-size:28px}
</style></head><body>
<img class="logo" src="${logo}">
<div class="titulo bw"><span class="a">¡Partimos</span><span class="b">mañana!</span></div>
<div class="fecha">Lunes 14 de diciembre</div>
${tarjeta(TALLERES[0], 486, 186, 1)}
${tarjeta(TALLERES[1], 688, 186, 1)}
${tarjeta(TALLERES[2], 890, 186, 1)}
<div class="cta"><b class="bw">¡Últimos cupos!</b><span>link en la bio</span></div>
<div class="pie">Providencia · spectrumpro.cl</div>
</body></html>`;
// reel: cada elemento .aN entra en su segundo; el llamado a la acción late al final
const ENTRADAS = [[1, .2, 'entraX'], [2, .5], [3, .9, 'entraR'], [4, 1.6, 'entraX'], [5, 2.4], [6, 3.2], [9, 4.0], [7, 4.8], [8, 5.3]];
const animado = vertical('¡Inscríbete ya!', false).replace('</style>', ENTRADAS.map(([n, t, k]) =>
  `.a${n}{animation:${k || 'entra'} .5s cubic-bezier(.2,.9,.3,1.2) ${t}s both}`).join('') + `.cta.a7{animation:entra .5s cubic-bezier(.2,.9,.3,1.2) 4.8s both,late 1s ease-in-out 5.7s infinite}</style>`);
(async () => {
  const b = await chromium.launch();
  for (const [n, h, alto] of [['historia-partimos-manana', vertical('¡Inscríbete!', true), 1920], ['post-partimos-manana', post, 1350]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: alto } });
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n); await p.close();
  }
  const OUT = process.argv[2];
  if (OUT) {
    fs.mkdirSync(OUT, { recursive: true });
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.setContent(animado, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
    for (let k = 0; k < 360; k++) {
      await p.evaluate(ms => document.getAnimations().forEach(a => { a.currentTime = ms; }), k * 1000 / 30);
      await p.screenshot({ path: path.join(OUT, `${String(k).padStart(4, '0')}.png`) });
    }
    console.log('360 cuadros');
  }
  await b.close();
})();
