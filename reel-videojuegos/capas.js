// Capas de texto (PNG transparentes de 1080x1920) del reel «Creación de videojuegos».
// Letras: Bowlby One SC (parecida a la del logo), Press Start 2P (pixel, estética gamer) y Montserrat.
// Cada capa queda centrada en x y con su centro vertical en la «y» indicada; reel.py la anima.
// Uso: node reel-videojuegos/capas.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AM = '#f8dd40', OSC = '#14141f';
const bw = (t, px, c = '#fff', extra = '') => `<div style="font-family:'Bowlby One SC';font-size:${px}px;line-height:.95;color:${c};text-shadow:0 10px 0 rgba(0,0,0,.35);${extra}">${t}</div>`;
const px = (t, s, c = '#fff', extra = '') => `<div style="font-family:'Press Start 2P';font-size:${s}px;line-height:1.5;color:${c};text-shadow:${Math.round(s / 8)}px ${Math.round(s / 8)}px 0 rgba(0,0,0,.45);${extra}">${t}</div>`;
const mo = (t, s, c = '#fff') => `<div style="font-family:Montserrat;font-weight:800;font-size:${s}px;line-height:1.2;color:${c}">${t}</div>`;
const pill = (t, s, bg, c) => `<span style="display:inline-block;font-family:'Bowlby One SC';font-size:${s}px;background:${bg};color:${c};padding:${s * .3}px ${s * .7}px ${s * .22}px;border-radius:999px;box-shadow:0 10px 0 rgba(0,0,0,.35)">${t}</span>`;

const CAPAS = {
  // escena 1: gancho
  h1: [bw('¿Te gustan', 128), 700], h2: [bw('los', 128), 840], h3: [bw('videojuegos?', 128, AM), 985],
  // escena 2: la pregunta que da vuelta todo
  y1: [bw('¿Y si creas', 140), 760], y2: [bw('el tuyo?', 190, AM), 960],
  // escena 3: barra de carga (la barra la dibuja reel.py)
  carga: [px('CARGANDO NIVEL...', 40), 820],
  pct: [px('100%', 64, '#f8dd40'), 1080],
  tt: [bw('Taller de<br>creación de<br>videojuegos', 118), 860], tm: [mo('Diciembre y enero · Providencia', 46, '#f8dd40'), 1130],
  // escena 4: lo que se hace en el taller (una por beat doble)
  l1: [px('NIVEL 1', 40, AM), 560], f1: [bw('Diseña<br>tu nivel', 150), 1080],
  l2: [px('NIVEL 2', 40, AM), 560], f2: [bw('Crea<br>pixel art', 150), 1080],
  l3: [px('NIVEL 3', 40, AM), 560], f3: [bw('Programa<br>tu juego', 140), 1080],
  l4: [px('NIVEL 4', 40, AM), 560], f4: [bw('Juega<br>en equipo', 140), 1080],
  // escena 5: para quién
  n1: [bw('Para jóvenes', 112), 700], n2: [bw('neurodivergentes', 96, AM), 830], n3: [mo('A tu ritmo. A tu manera.', 54), 980],
  // escena 6: fechas
  d0: [px('TALLER DE VIDEOJUEGOS', 30, AM), 500],
  d1: [`${bw('Diciembre', 104)}${mo('14 · 16 · 18 · 21', 58)}`, 700],
  d2: [`${bw('Enero', 104)}${mo('4 · 6 · 8 · 11', 58)}`, 960],
  d3: [mo('Lun · Mié · Vie · Providencia', 40, '#ffffffd9'), 1150],
  // escena 7: llamado a la acción
  lu: [px('LEVEL UP!', 92, AM), 820],
  logo: [`<img src="${logo}" style="width:330px">`, 520],
  cta: [bw('¡Inscríbete!', 150), 850],
  bio: [pill('Link en la bio', 72, AM, OSC), 1040],
  start: [px('PRESS START ▶', 34), 1205],
  cupos: [mo('Cupos limitados', 44, '#ffffffd9'), 1300],
};

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, [html, y]] of Object.entries(CAPAS)) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Press+Start+2P&family=Montserrat:wght@800&display=block" rel="stylesheet">
<style>*{margin:0}html,body{background:transparent;width:1080px;height:1920px;overflow:hidden}
.c{position:absolute;left:0;right:0;top:${y}px;transform:translateY(-50%);text-align:center}</style></head>
<body><div class="c">${html}</div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const ancho = await p.evaluate(() => document.querySelector('.c').scrollWidth);
    if (ancho > 1080) console.log('OJO, muy ancho:', n, ancho);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  console.log(Object.keys(CAPAS).length, 'capas'); await b.close();
})();
