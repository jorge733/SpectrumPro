// Capas del reel emotivo con la animación del Taller de Animación Digital: frases escritas a mano (Caveat, tinta azul lápiz),
// corazón para el cierre (reel.py lo rellena con la textura de lápiz rojo de la propia animación) y logo. PNG transparentes de 1080x1920.
// Uso: node reel-animacion-corazon/capas.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const TINTA = '#27407a';
const f = (t, s, y, extra = '') => [`<div style="font-family:Caveat;font-weight:700;font-size:${s}px;line-height:1.05;color:${TINTA};${extra}">${t}</div>`, y];
const CAPAS = {
  t1: f('A veces cuesta aparecer…', 92, 270),
  t2: f('…bajamos la cabeza,', 92, 270),
  t3: f('pero algo adentro<br>sigue latiendo.', 92, 300),
  t4: f('Esperamos…', 92, 270),
  t5: f('…tendemos la mano…', 92, 270),
  t6: f('…y por fin, lo decimos.', 92, 270),
  e1: f('Cada dibujo<br>tiene un corazón.', 110, 330),
  e2: [`<div style="font-family:Montserrat;font-weight:700;font-size:34px;letter-spacing:.14em;text-transform:uppercase;color:#1d1a16">Animación hecha a mano</div>
        <div style="font-family:Montserrat;font-weight:500;font-size:34px;margin-top:10px;color:#1d1a16">Taller de Animación Digital</div>`, 1290],
  logo: [`<img src="${logo}" style="width:220px">`, 1520],
  corazon: [`<svg width="520" viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg"><defs>
   <filter id="l"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="1" seed="9" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="5"/></filter></defs>
   <g filter="url(#l)"><path d="M100 168 C 40 120 8 90 10 55 C 12 22 40 8 62 10 C 82 12 95 28 100 42 C 105 28 118 12 138 10 C 160 8 188 22 190 55 C 192 90 160 120 100 168Z" fill="#ff0000"/>
   <path d="M100 168 C 40 120 8 90 10 55 C 12 22 40 8 62 10 C 82 12 95 28 100 42 C 105 28 118 12 138 10 C 160 8 188 22 190 55 C 192 90 160 120 100 168Z" fill="none" stroke="#3a78c9" stroke-width="3.5"/></g></svg>`, 860],
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const head = `<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Montserrat:wght@500;700&display=block" rel="stylesheet">`;
  for (const [n, [html, y]] of Object.entries(CAPAS)) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">${head}<style>*{margin:0}html,body{background:transparent;width:1080px;height:1920px;overflow:hidden}
.c{position:absolute;left:60px;right:60px;top:${y}px;transform:translateY(-50%);text-align:center}</style></head><body><div class="c">${html}</div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  await b.close(); console.log(Object.keys(CAPAS).length, 'capas');
})();
