// Textos del reel «Taller de Creación de Máscaras» (estilo recortes de papel sobre cartón).
// Cada texto se dibuja a mano alzada (Permanent Marker / Patrick Hand) en PNG transparente de 1080x1920, centrado en x
// y con su centro vertical en «y»; reel.py le pone el papel recortado de fondo y lo anima como stop motion.
// Uso: node reel-mascaras/capas.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TINTA = '#2a2118';
const pm = (t, s, c = TINTA) => `<div style="font-family:'Permanent Marker';font-size:${s}px;line-height:1.05;color:${c}">${t}</div>`;
const ph = (t, s, c = TINTA) => `<div style="font-family:'Patrick Hand';font-size:${s}px;line-height:1.15;color:${c}">${t}</div>`;
const CAPAS = {
  q1: [pm('¿Qué dirías', 112), 760], q2: [pm('si nadie<br>te juzgara?', 112), 1020],
  mat: [ph('Cartón, papel y pintura', 66), 330],
  exp: [pm('Expresa lo que sientes', 70), 1340],
  t1: [ph('Taller de', 66), 845], t2: [pm('Creación de<br>Máscaras', 116, '#fff'), 1035],
  t3: [ph('Arteterapia en un espacio<br>libre de juicios', 56), 1270],
  v1: [pm('Con Vicente Bernal', 76), 1110], v2: [ph('Psicólogo y arteterapeuta', 60), 1225],
  i1: [pm('14 y 21 de diciembre', 80), 700], i2: [ph('Lunes · 11:00 a 12:45 · Providencia', 54), 830],
  cta: [pm('¡Inscríbete!<br>Link en la bio', 82), 1060],
  logo: [`<img src="data:image/svg+xml;base64,${fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64')}" style="width:190px">`, 1300],
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, [html, y]] of Object.entries(CAPAS)) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Patrick+Hand&display=block" rel="stylesheet">
<style>*{margin:0}html,body{background:transparent;width:1080px;height:1920px;overflow:hidden}
.c{position:absolute;left:0;right:0;top:${y}px;transform:translateY(-50%);text-align:center}</style></head>
<body><div class="c">${html}</div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  console.log(Object.keys(CAPAS).length, 'capas'); await b.close();
})();
