// Textos del reel «Taller de Creación de Máscaras» (versión moderna: muchas máscaras de cartón al ritmo de la música).
// Cada texto se genera en dos tintas: <nombre>_n (casi negra) y <nombre>_b (blanca), en PNG transparente de 1080x1920,
// centrado en x y con su centro vertical en «y». Letra: Archivo Black (la de títulos del sitio) y Montserrat.
// Uso: node reel-mascaras/capas.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const ab = (t, s) => `<div style="font-family:'Archivo Black';font-size:${s}px;line-height:.98;letter-spacing:-.02em">${t}</div>`;
const mo = (t, s) => `<div style="font-family:Montserrat;font-weight:800;font-size:${s}px;line-height:1.2">${t}</div>`;
const CAPAS = {
  hk: [ab('¿Quién eres<br>hoy?', 128), 330],
  w1: [ab('Corta.', 190), 320], w2: [ab('Pliega.', 190), 320], w3: [ab('Pega.', 190), 320], w4: [ab('Pinta.', 190), 320],
  t1: [mo('TALLER DE', 54), 1080], t2: [ab('Creación de<br>máscaras', 132), 1230],
  a1: [ab('Arteterapia', 120), 1110], a2: [ab('Cartón y papel', 104), 1235], a3: [ab('Sin juicios', 120), 1360],
  v1: [mo('GUÍA', 48), 1090], v2: [ab('Vicente Bernal', 116), 1190], v3: [mo('Psicólogo y arteterapeuta', 54), 1300],
  d1: [ab('14 y 21 de diciembre', 88), 1250], d2: [mo('Lunes · 11:00 a 12:45 · Providencia', 44), 1345],
  c1: [ab('¡Inscríbete!', 150), 1130],
  c2: [`<span style="display:inline-block;font-family:'Archivo Black';font-size:66px;padding:20px 52px 24px;border-radius:999px;border:7px solid currentColor">Link en la bio</span>`, 1300],
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Montserrat:wght@800&display=block" rel="stylesheet">`;
  const pagina = (html, y, color) => `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}
<style>*{margin:0}html,body{background:transparent;width:1080px;height:1920px;overflow:hidden}
.c{position:absolute;left:0;right:0;top:${y}px;transform:translateY(-50%);text-align:center;color:${color}}</style></head>
<body><div class="c">${html}</div></body></html>`;
  for (const [n, [html, y]] of Object.entries(CAPAS)) for (const [suf, color] of [['n', '#1d1a16'], ['b', '#ffffff']]) {
    await p.setContent(pagina(html, y, color), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `${n}_${suf}.png`), omitBackground: true });
  }
  await p.setContent(pagina(`<img src="${logo}" style="width:210px">`, 330, '#000'), { waitUntil: 'networkidle' });
  await p.screenshot({ path: path.join(OUT, 'logo.png'), omitBackground: true });
  console.log(Object.keys(CAPAS).length * 2 + 1, 'capas'); await b.close();
})();
