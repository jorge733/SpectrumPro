// Historia veraniega (1080x1920): el logo en letras blancas bajo un quitasol con los colores del logo,
// en una playa (cielo, sol, mar y arena). Zonas seguras: nada importante en los 250 px de arriba ni en los 300 de abajo.
// Uso: node logo-verano/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const COLORES = ['#8d5dc5', '#30b4e7', '#11b351', '#f8dd40', '#f6364b', '#e55dbe'];   // morado, azul, verde, amarillo, rojo, rosado

// quitasol: cúpula de 6 gajos con borde festoneado, centro de la base en (0,0), ápice arriba
const R = 430, ALTO = 250, N = COLORES.length;
const borde = i => { const x = -R + 2 * R * i / N; return [x, 0]; };
let cupula = `M ${-R} 0 C ${-R} ${-ALTO * .75} ${-R * .55} ${-ALTO} 0 ${-ALTO} C ${R * .55} ${-ALTO} ${R} ${-ALTO * .75} ${R} 0`;
for (let i = N; i > 0; i--) { const [x1] = borde(i), [x0] = borde(i - 1); cupula += ` Q ${(x0 + x1) / 2} 46 ${x0} 0`; }
const gajos = COLORES.map((c, i) => {
  let [x0] = borde(i), [x1] = borde(i + 1); if (i === 0) x0 *= 4; if (i === N - 1) x1 *= 4;   // los gajos de las puntas cubren toda la cúpula
  const k = (ALTO + 100) / (ALTO + 40); return `<path d="M 0 ${-ALTO - 40} L ${x0 * k} 60 L ${x1 * k} 60 Z" fill="${c}"/>`;
}).join('');
const costuras = Array.from({ length: N - 1 }, (_, i) => { const [x] = borde(i + 1); return `<path d="M 0 ${-ALTO - 40} L ${x} 0" stroke="rgba(0,0,0,.16)" stroke-width="4" fill="none"/>`; }).join('');
const quitasol = `
<defs>
  <clipPath id="cup"><path d="${cupula}"/></clipPath>
  <radialGradient id="brillo" cx="35%" cy="20%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
</defs>
<g clip-path="url(#cup)">${gajos}<rect x="${-R}" y="${-ALTO}" width="${2 * R}" height="${ALTO + 60}" fill="url(#brillo)"/>${costuras}</g>
<path d="${cupula}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>
<circle cx="0" cy="${-ALTO - 14}" r="20" fill="#fff"/>`;

// olas del mar
const ola = (y, amp, lam, fase, op) => {
  let d = `M -20 ${y}`; for (let x = -20; x <= 1100; x += 10) d += ` L ${x} ${(y + amp * Math.sin((x / lam + fase) * 2 * Math.PI)).toFixed(1)}`;
  return `<path d="${d}" stroke="#fff" stroke-opacity="${op}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
};
// arena con granitos
let s = 7, rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const granos = Array.from({ length: 260 }, () => `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(1500 + rnd() * 420).toFixed(0)}" r="${(1.5 + rnd() * 3).toFixed(1)}" fill="#c99b4a" opacity="${(.25 + rnd() * .4).toFixed(2)}"/>`).join('');
const rayos = Array.from({ length: 12 }, (_, i) => `<rect x="-8" y="-200" width="16" height="56" rx="8" fill="#f8dd40" transform="rotate(${i * 30})"/>`).join('');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=block" rel="stylesheet">
<style>*{margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative}
svg{position:absolute;inset:0}
.logo{position:absolute;left:100px;top:740px;width:540px;filter:brightness(0) invert(1) drop-shadow(0 14px 18px rgba(0,40,80,.35))}
.txt{position:absolute;left:100px;top:1318px;font-family:'Bowlby One SC';font-size:76px;color:#fff;text-shadow:0 8px 16px rgba(0,40,80,.35)}
</style></head><body>
<svg width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a4f8f"/><stop offset="1" stop-color="#1679bd"/></linearGradient>
    <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b6aa8"/><stop offset="1" stop-color="#1590cc"/></linearGradient>
    <linearGradient id="arena" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3a6"/><stop offset="1" stop-color="#f3cf83"/></linearGradient>
  </defs>
  <rect width="1080" height="1270" fill="url(#cielo)"/>
  <g transform="translate(175 430)"><circle r="120" fill="#f8dd40"/><circle r="150" fill="#fff6c2" opacity=".18"/>${rayos}</g>
  <rect y="1270" width="1080" height="230" fill="url(#mar)"/>
  ${ola(1300, 5, 140, 0, .3)}${ola(1440, 7, 200, .6, .5)}
  <path d="M -20 1490 Q 270 1450 540 1486 T 1100 1480 L 1100 1940 L -20 1940 Z" fill="url(#arena)"/>
  <path d="M -20 1490 Q 270 1450 540 1486 T 1100 1480" stroke="#fff" stroke-width="12" stroke-opacity=".85" fill="none"/>
  ${granos}
  <ellipse cx="760" cy="1640" rx="320" ry="40" fill="#b5843a" opacity=".35"/>
  <!-- palo del quitasol: de la arena a la cúpula, por detrás del logo -->
  <g transform="translate(650 610) rotate(-14)">
    <rect x="-11" y="-20" width="22" height="1070" rx="11" fill="#fff"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="-11" y="${60 + i * 110}" width="22" height="50" fill="#f6364b"/>`).join('')}
    ${quitasol}
  </g>
</svg>
<img class="logo" src="${logo}">
<div class="txt">¡Hola, verano!</div>
</body></html>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'historia-logo-verano.png') }); console.log('historia-logo-verano.png');
  await b.close();
})();
