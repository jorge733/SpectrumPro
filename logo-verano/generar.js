// Gráficas de verano con el logo en letras blancas, colores brillantes:
//  - historia-logo-verano.png (1080x1920): playa con un quitasol clásico de 8 gajos (azul, verde, amarillo y rojo del logo).
//    Zonas seguras: nada importante en los 250 px de arriba ni en los 300 de abajo.
//  - post-logo-sandia.png (1080x1350): el logo con una tajada grande de sandía mordida.
// Uso: node logo-verano/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
// colores del logo, un poco más vivos
const AZ = '#1fb4ff', VE = '#13c95b', AM = '#ffd91a', RJ = '#ff3049';
let semilla = 7; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=block" rel="stylesheet">`;
const sol = (x, y, r) => `<g transform="translate(${x} ${y})">${Array.from({ length: 12 }, (_, i) =>
  `<rect x="-9" y="${-r * 1.7}" width="18" height="${r * .45}" rx="9" fill="${AM}" transform="rotate(${i * 30})"/>`).join('')}<circle r="${r}" fill="${AM}"/></g>`;

// ---------- quitasol clásico: cúpula de 8 gajos con costuras curvas y borde festoneado ----------
function quitasol(R = 390, HD = 250) {
  const cols = [RJ, AM, VE, AZ, RJ, AM, VE, AZ], N = cols.length;
  const xs = Array.from({ length: N + 1 }, (_, i) => -R + 2 * R * i / N);
  const ctrl = x => [x * 1.02, -HD * (.5 + .45 * (x / R) ** 2)];          // las costuras se curvan hacia afuera: volumen de cúpula
  const costura = (x, ida) => { const [cx, cy] = ctrl(x); return ida ? `Q ${cx} ${cy} ${x} 0` : `Q ${cx} ${cy} 0 ${-HD}`; };
  const gajos = cols.map((c, i) => {
    const x0 = xs[i], x1 = xs[i + 1];
    const d = `M 0 ${-HD} ${costura(x0, true)} Q ${(x0 + x1) / 2} 52 ${x1} 0 ${costura(x1, false)} Z`;
    const luz = .22 - .5 * Math.abs((i + .5) / N - .38);                    // luz desde arriba a la izquierda
    return `<path d="${d}" fill="${c}"/><path d="${d}" fill="${luz > 0 ? '#fff' : '#000'}" opacity="${Math.abs(luz).toFixed(2)}"/>`
      + `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;
  }).join('');
  return `<rect x="-12" y="${-HD}" width="24" height="1100" rx="12" fill="#fff"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="-12" y="${70 + i * 116}" width="24" height="54" fill="${RJ}"/>`).join('')}
  ${gajos}<circle cx="0" cy="${-HD - 6}" r="20" fill="#fff"/>`;
}
const ola = (y, amp, lam, fase, op) => {
  let d = `M -20 ${y}`; for (let x = -20; x <= 1100; x += 10) d += ` L ${x} ${(y + amp * Math.sin((x / lam + fase) * 2 * Math.PI)).toFixed(1)}`;
  return `<path d="${d}" stroke="#fff" stroke-opacity="${op}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
};
const granos = (y0, y1, n) => Array.from({ length: n }, () => `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(y0 + rnd() * (y1 - y0)).toFixed(0)}" r="${(1.5 + rnd() * 3).toFixed(1)}" fill="#d9a23d" opacity="${(.25 + rnd() * .4).toFixed(2)}"/>`).join('');

const historia = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}
<style>*{margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative}svg{position:absolute;inset:0}
.logo{position:absolute;left:100px;top:760px;width:530px;filter:brightness(0) invert(1) drop-shadow(0 12px 16px rgba(0,50,110,.45))}
.txt{position:absolute;left:100px;top:1318px;font-family:'Bowlby One SC';font-size:76px;color:#fff;text-shadow:0 8px 14px rgba(0,50,110,.45)}
</style></head><body>
<svg width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0063d1"/><stop offset="1" stop-color="#0aa2f0"/></linearGradient>
    <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0067c7"/><stop offset="1" stop-color="#00a9e8"/></linearGradient>
    <linearGradient id="arena" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffd877"/></linearGradient>
  </defs>
  <rect width="1080" height="1270" fill="url(#cielo)"/>
  ${sol(175, 430, 118)}
  <rect y="1270" width="1080" height="230" fill="url(#mar)"/>
  ${ola(1300, 5, 140, 0, .35)}${ola(1440, 7, 200, .6, .55)}
  <path d="M -20 1490 Q 270 1450 540 1486 T 1100 1480 L 1100 1940 L -20 1940 Z" fill="url(#arena)"/>
  <path d="M -20 1490 Q 270 1450 540 1486 T 1100 1480" stroke="#fff" stroke-width="12" fill="none"/>
  ${granos(1500, 1920, 260)}
  <ellipse cx="720" cy="1652" rx="320" ry="40" fill="#c7902f" opacity=".35"/>
  <g transform="translate(640 630) rotate(-10)">${quitasol()}</g>
</svg>
<img class="logo" src="${logo}">
<div class="txt">¡Hola, verano!</div>
</body></html>`;

// ---------- post 4:5 con una tajada de sandía (media luna que asoma desde abajo, con un mordisco) ----------
const CX = 540, CY = 1395, RS = 600;
const pepas = Array.from({ length: 16 }, (_, i) => {
  const fila = i < 7 ? 0 : i < 12 ? 1 : 2, nFila = [7, 5, 4][fila], j = i - [0, 7, 12][fila];
  const r = [440, 320, 200][fila], ang = (-160 + 140 * (j + .5) / nFila) * Math.PI / 180;
  const x = CX + r * Math.cos(ang), y = CY + r * Math.sin(ang), g = ang * 180 / Math.PI + 90;
  return `<path d="M 0 -20 C 11 -6 11 10 0 18 C -11 10 -11 -6 0 -20 Z" fill="#1a1a1a" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${g.toFixed(0)})"/>`;
}).join('');
const bocado = `<g fill="#000">${[[860, 905, 78], [935, 975, 70], [985, 1060, 66]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const post = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}
<style>*{margin:0}body{width:1080px;height:1350px;overflow:hidden;position:relative}svg{position:absolute;inset:0}
.logo{position:absolute;left:50%;top:110px;width:440px;transform:translateX(-50%);filter:brightness(0) invert(1) drop-shadow(0 12px 16px rgba(0,50,110,.45))}
.txt{position:absolute;left:0;right:0;top:575px;text-align:center;font-family:'Bowlby One SC';font-size:84px;color:#fff;text-shadow:0 8px 14px rgba(0,50,110,.45)}
</style></head><body>
<svg width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0063d1"/><stop offset="1" stop-color="#14b4f5"/></linearGradient>
    <radialGradient id="pulpa" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#ff5a6b"/><stop offset="1" stop-color="${RJ}"/></radialGradient>
    <mask id="mordisco" maskUnits="userSpaceOnUse" x="-600" y="-600" width="2400" height="2600"><rect x="-600" y="-600" width="2400" height="2600" fill="#fff"/>${bocado}</mask>
  </defs>
  <rect width="1080" height="1350" fill="url(#fondo)"/>
  ${sol(930, 150, 78)}
  <g mask="url(#mordisco)" transform="rotate(-6 ${CX} ${CY})">
    <circle cx="${CX}" cy="${CY}" r="${RS}" fill="#0c8a3c"/>
    <circle cx="${CX}" cy="${CY}" r="${RS - 22}" fill="${VE}"/>
    <circle cx="${CX}" cy="${CY}" r="${RS - 46}" fill="#f4ffe6"/>
    <circle cx="${CX}" cy="${CY}" r="${RS - 70}" fill="url(#pulpa)"/>
    ${pepas}
  </g>
</svg>
<img class="logo" src="${logo}">
<div class="txt">¡Hola, verano!</div>
</body></html>`;

(async () => {
  const b = await chromium.launch();
  for (const [n, h, alto] of [['historia-logo-verano', historia, 1920], ['post-logo-sandia', post, 1350]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: alto } });
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n); await p.close();
  }
  await b.close();
})();
