// Gráficas para promocionar los talleres de verano (también sirven para pauta pagada):
//  - historia-talleres-verano.png (1080x1920): historia, con espacio en el recuadro amarillo para el sticker de link.
//  - post-talleres-verano.png (1080x1350): post para el feed (4:5).
// Colores de la marca, letra parecida a la del logo (Bowlby One SC) y el logo a color (sitio-web/assets/logo.svg).
// Fechas tomadas de sitio-web/sitio/contenido.js.
// Uso: node generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', MO = '#8d5dc5', GR = '#21221c';
const T = [   // en orden de fecha; colores alternados para que dos vecinos nunca se repitan
  ['Animación Digital', '11 al 19 de diciembre', AZ],
  ['Stop Motion', '11 al 19 de diciembre', RO],
  ['Corto de Navidad', '14 al 18 de diciembre', RJ],
  ['Máscaras', '14 y 21 de diciembre', AM],
  ['Universo Tolkien', '15 al 18 de diciembre', VE],
  ['Preparación Física', '15 de diciembre', MO],
  ['Videojuegos', 'diciembre y enero', AZ],
  ['Cortometraje', '4 al 15 de enero', RO],
];
const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&display=block" rel="stylesheet">`;
const base = `*{margin:0;box-sizing:border-box}
body{width:1080px;overflow:hidden;position:relative;background:${GR};font-family:Montserrat,sans-serif;color:#fff}
.bw{font-family:'Bowlby One SC';font-weight:400}
.grid{position:absolute;left:72px;right:72px;display:grid;grid-template-columns:1fr 1fr}
.t{border-radius:26px;display:flex;flex-direction:column;justify-content:center;padding:0 28px;color:#fff}
.t.osc{color:${GR}}
.t b{font-family:'Bowlby One SC';font-weight:400;line-height:1;white-space:nowrap}
.t span{font-weight:800;opacity:.92;white-space:nowrap}`;
const tiles = () => T.map(([n, f, c]) => `<div class="t ${c === AM ? 'osc' : ''}" style="background:${c}"><b>${n}</b><span>${f}</span></div>`).join('');

// Historia 1080x1920: composición centrada. Arriba quedan libres los 230 px donde Instagram pone el perfil.
const historia = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${base}
body{height:1920px}
.logo{position:absolute;left:50%;top:236px;width:270px;transform:translateX(-50%)}
.titulo{position:absolute;left:0;right:0;top:556px;text-align:center;line-height:.9}
.titulo .a{display:block;font-size:156px;letter-spacing:1px}
.titulo .b{display:inline-block;font-size:112px;background:${AM};color:${GR};padding:8px 30px 0;margin-top:14px;transform:rotate(-2deg)}
.sub{position:absolute;left:0;right:0;top:878px;text-align:center;font-weight:800;font-size:36px;letter-spacing:.5px;color:rgba(255,255,255,.85)}
.grid{top:956px;gap:16px}
.t{height:112px}.t b{font-size:34px}.t span{font-size:25px;margin-top:8px}
.cta{position:absolute;left:72px;right:72px;top:1500px;height:262px;background:${AM};border-radius:40px;color:${GR};display:flex;flex-direction:column;align-items:center;padding-top:30px}
.cta b{font-size:84px;line-height:1}
.cta i{margin-top:12px;border-left:26px solid transparent;border-right:26px solid transparent;border-top:30px solid ${GR}}
.pie{position:absolute;left:0;right:0;top:1796px;text-align:center;font-weight:800;font-size:30px;color:rgba(255,255,255,.85)}
</style></head><body>
<img class="logo" src="${logo}">
<div class="titulo bw"><span class="a">Talleres</span><span class="b">de verano</span></div>
<div class="sub">Diciembre 2026 · Enero 2027</div>
<div class="grid">${tiles()}</div>
<div class="cta"><b class="bw">¡Inscríbete ya!</b><i></i></div><!-- bajo la flecha: espacio para el sticker de link -->
<div class="pie">Cupos limitados · Providencia</div>
</body></html>`;

// Post 4:5 (1080x1350) para el feed: el llamado a la acción apunta al link de la bio.
const post = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${base}
body{height:1350px}
.logo{position:absolute;left:72px;top:72px;width:190px}
.etq{position:absolute;right:72px;top:96px;text-align:right;font-weight:800;font-size:30px;line-height:1.35;color:rgba(255,255,255,.85)}
.etq em{font-style:normal;display:inline-block;background:${RJ};color:#fff;padding:6px 18px;border-radius:999px;margin-bottom:10px}
.titulo{position:absolute;left:72px;top:300px;line-height:.9}
.titulo .a{display:block;font-size:132px}
.titulo .b{display:inline-block;font-size:96px;background:${AM};color:${GR};padding:8px 26px 0;margin-top:12px;transform:rotate(-2deg)}
.grid{top:578px;gap:14px}
.t{height:100px;border-radius:22px;padding:0 24px}.t b{font-size:30px}.t span{font-size:22px;margin-top:7px}
.cta{position:absolute;left:72px;right:72px;top:1072px;height:112px;background:${AM};border-radius:999px;color:${GR};display:flex;align-items:center;justify-content:center;gap:24px}
.cta b{font-size:52px;line-height:1}.cta span{font-weight:800;font-size:30px}
.pie{position:absolute;left:0;right:0;top:1222px;text-align:center;font-weight:800;font-size:28px;color:rgba(255,255,255,.85)}
</style></head><body>
<img class="logo" src="${logo}">
<div class="etq"><em>Cupos limitados</em><br>Diciembre 2026<br>Enero 2027</div>
<div class="titulo bw"><span class="a">Talleres</span><span class="b">de verano</span></div>
<div class="grid">${tiles()}</div>
<div class="cta"><b class="bw">¡Inscríbete ya!</b><span>link en la bio</span></div>
<div class="pie">Providencia · spectrumpro.cl</div>
</body></html>`;

(async () => {
  const b = await chromium.launch();
  for (const [n, h, alto] of [['historia-talleres-verano', historia, 1920], ['post-talleres-verano', post, 1350]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: alto } });
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    // revisa que ningún texto se salga de su recuadro
    const desborde = await p.evaluate(() => [...document.querySelectorAll('.t b, .t span')].filter(e => e.scrollWidth > e.parentElement.clientWidth - 40).map(e => e.textContent));
    if (desborde.length) console.log('OJO, no cabe:', desborde);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n); await p.close();
  }
  await b.close();
})();
