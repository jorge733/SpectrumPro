// Carrusel de posts 4:5 (1080x1350) de los talleres de verano, en la línea «sandía»:
// fondo azul brillante, letras blancas (Bowlby One SC, parecida a la del logo), sol y tajada de sandía.
// Datos de sitio-web/sitio/contenido.js. Dibujos de sitio-web/sitio/img/ta-*.webp pasados a blanco (img/).
// Uso: node posts-verano-sandia/generar.js   → 01-portada.png … 10-inscribete.png
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logo = uri(path.resolve(DIR, '../sitio-web/assets/logo.svg'), 'image/svg+xml');
const dib = n => uri(path.join(DIR, 'img', n + '.png'), 'image/png');
const AZ = '#1fb4ff', VE = '#13c95b', AM = '#ffd91a', RJ = '#ff3049';

const TALLERES = [
  { t: 'Animación<br>digital', f: '11, 12, 18 y 19 de diciembre', d: 'Programa práctico intensivo de 8 horas, repartidas en dos fines de semana.',
    i: [['🕓', 'Viernes y sábado · 16:00 a 18:00'], ['👥', '14 años o más']], img: '3d' },
  { t: 'Stop<br>motion', f: '11, 12, 18 y 19 de diciembre', d: 'Animación cuadro a cuadro: programa práctico intensivo de 8 horas en dos fines de semana.',
    i: [['🕓', 'Viernes y sábado · 11:00 a 13:00'], ['👥', '8 a 12 años']], img: 'stopmotion' },
  { t: 'Creación de<br>videojuegos', f: 'Diciembre y enero', d: 'Diseña y programa tu propio nivel para armar un videojuego colectivo que jugamos en grupo.',
    i: [['📅', 'Dic: 14, 16, 18 y 21 · 11:00 a 13:00'], ['📅', 'Ene: 4, 6, 8 y 11 · 11:00 a 12:45'], ['🕓', 'Lunes, miércoles y viernes']], img: 'videojuegos' },
  { t: 'Corto de<br>Navidad', f: '14, 16 y 18 de diciembre', d: 'Confecciona y manipula títeres y rueda un cortometraje navideño en equipo: cámara, luces y sonido.',
    i: [['🕓', 'Lun, mié y vie · 15:30 a 18:30']], img: 'titeres' },
  { t: 'Creación de<br>máscaras', f: '14 y 21 de diciembre', d: 'Arteterapia: construye y pinta tu propia máscara en un espacio libre de juicios.',
    i: [['🕓', 'Lunes · 11:00 a 12:45'], ['🎨', 'Arteterapia']], img: 'escena' },
  { t: 'Universo<br>Tolkien', f: '15 al 18 de diciembre', d: 'Semana intensiva: diseña un juego de aventuras de la Tierra Media con tablero, fichas, dados y cartas.',
    i: [['🕓', 'Martes a viernes · 9:00 a 13:00']], img: 'rol' },
  { t: 'Preparación<br>física', f: '15 de diciembre', d: 'Habilidades sociales en movimiento: caminata activa, juegos cooperativos y picnic saludable.',
    i: [['🕓', 'Martes · 9:00 a 13:00'], ['🍉', 'Incluye colación']], img: null },
  { t: 'Cortometraje<br>de verano', f: 'Enero · 2 semanas', d: 'Vive un rodaje real frente y detrás de cámara, ¡y estrena tu película en familia!',
    i: [['📅', 'Semana 1: 4 al 8 de enero'], ['📅', 'Semana 2: 11 al 15 de enero'], ['🕓', 'Lun a vie · 10:00 a 13:00']], img: 'pipiripiolo' },
];

// ---------- piezas SVG ----------
const sol = (x, y, r) => `<g transform="translate(${x} ${y})">${Array.from({ length: 12 }, (_, i) =>
  `<rect x="${-r * .08}" y="${-r * 1.7}" width="${r * .16}" height="${r * .45}" rx="${r * .08}" fill="${AM}" transform="rotate(${i * 30})"/>`).join('')}<circle r="${r}" fill="${AM}"/></g>`;
// tajada redonda de sandía (centro cx,cy, radio r) con mordisco opcional; id único para la máscara
let nMask = 0;
function sandia(cx, cy, r, { giro = -6, bocado = null, pepas = true } = {}) {
  const id = 'm' + (nMask++);
  const mord = bocado ? `<g fill="#000">${bocado.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`).join('')}</g>` : '';
  let semillas = '';
  if (pepas) for (const [fr, n] of [[.73, 9], [.53, 7], [.33, 5]]) for (let j = 0; j < n; j++) {
    const a = (-168 + 156 * (j + .5) / n) * Math.PI / 180, x = cx + r * fr * Math.cos(a), y = cy + r * fr * Math.sin(a);
    semillas += `<path d="M 0 -20 C 11 -6 11 10 0 18 C -11 10 -11 -6 0 -20 Z" fill="#1a1a1a" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)}) scale(${(r / 600).toFixed(2)})"/>`;
  }
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/>${mord}</mask>
  <g mask="url(#${id})"><g transform="rotate(${giro} ${cx} ${cy})">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0c8a3c"/><circle cx="${cx}" cy="${cy}" r="${r * .963}" fill="${VE}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * .923}" fill="#f4ffe6"/><circle cx="${cx}" cy="${cy}" r="${r * .883}" fill="url(#pulpa)"/>${semillas}</g></g>`;
}
// tajada triangular (para el picnic)
const triangulo = (x, y, s, g) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${s})">
  <path d="M -150 0 A 150 150 0 0 0 150 0 Z" fill="#0c8a3c" transform="scale(1 -1) translate(0 -14)"/>
  <path d="M 0 -300 L -160 0 Q 0 40 160 0 Z" fill="#0c8a3c"/><path d="M 0 -290 L -146 -6 Q 0 30 146 -6 Z" fill="#f4ffe6"/>
  <path d="M 0 -280 L -132 -16 Q 0 14 132 -16 Z" fill="${RJ}"/>
  ${[[-40, -120], [30, -150], [-10, -200], [60, -70], [-75, -60], [0, -80]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="7" ry="13" fill="#1a1a1a"/>`).join('')}</g>`;

const cabeza = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:#fff;background:linear-gradient(#0063d1,#14b4f5)}
svg.f{position:absolute;inset:0}
.bw{font-family:'Bowlby One SC';font-weight:400}
.sombra{text-shadow:0 8px 14px rgba(0,50,110,.4)}
.logoB{filter:brightness(0) invert(1) drop-shadow(0 10px 14px rgba(0,50,110,.4))}
.pill{display:inline-block;background:${AM};color:#13233a;font-weight:800;border-radius:999px}
</style>`;
const defs = `<defs><radialGradient id="pulpa" cx="50%" cy="85%" r="90%"><stop offset="0" stop-color="#ff5a6b"/><stop offset="1" stop-color="${RJ}"/></radialGradient></defs>`;
const pagina = (cuerpo, svg) => `<!DOCTYPE html><html><head><meta charset="utf-8">${cabeza}</head><body>
<svg class="f" width="1080" height="1350" viewBox="0 0 1080 1350">${defs}${svg}</svg>${cuerpo}</body></html>`;

// ---------- 1. portada ----------
const portada = pagina(`
<img class="logoB" src="${logo}" style="position:absolute;left:72px;top:72px;width:190px">
<div class="bw sombra" style="position:absolute;left:72px;top:330px;font-size:150px;line-height:.92">Talleres<br>de verano</div>
<div class="pill" style="position:absolute;left:72px;top:640px;font-size:40px;padding:12px 34px">Diciembre y enero</div>
<div class="bw" style="position:absolute;left:0;right:0;top:1195px;text-align:center;font-size:52px;color:#fff">Desliza →</div>`,
  `${sol(905, 205, 92)}${sandia(540, 1440, 640, { bocado: [[880, 900, 80], [955, 965, 70], [1010, 1045, 66]] })}`);

// ---------- 2–9. un post por taller ----------
const taller = (T, k) => pagina(`
<img class="logoB" src="${logo}" style="position:absolute;left:64px;top:60px;width:120px">
<div class="bw" style="position:absolute;right:64px;top:74px;font-size:30px;line-height:1;text-align:right;opacity:.95">Talleres<br>de verano</div>
<div class="bw sombra" style="position:absolute;left:64px;top:250px;font-size:${T.t.length > 24 ? 92 : 104}px;line-height:.95">${T.t}</div>
<div class="pill" style="position:absolute;left:64px;top:480px;font-size:34px;padding:10px 28px">${T.f}</div>
<p style="position:absolute;left:64px;top:575px;width:560px;font-size:34px;font-weight:700;line-height:1.32">${T.d}</p>
<div style="position:absolute;left:64px;top:${T.i.length > 2 ? 815 : 840}px;width:600px;display:flex;flex-direction:column;gap:14px">
  ${T.i.map(([e, x]) => `<div style="display:flex;align-items:center;gap:14px;font-size:30px;font-weight:800"><span style="width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:28px">${e}</span>${x}</div>`).join('')}
</div>
${T.img ? `<img src="${dib(T.img)}" style="position:absolute;right:40px;top:520px;width:400px;filter:drop-shadow(0 12px 18px rgba(0,40,100,.35))">` : ''}
<div class="bw sombra" style="position:absolute;left:0;right:0;top:1225px;text-align:center;font-size:46px">Inscríbete · link en la bio</div>
`,
  `${T.img ? '' : triangulo(830, 960, 1.25, 12) + triangulo(700, 1010, .8, -20)}${sandia(540, 2090, 1040, { giro: 0, pepas: false, bocado: [[1000, 1060, 48], [1055, 1095, 42]] })}`);

// ---------- 10. inscríbete ----------
const resumen = TALLERES.map((T, i) => [T.t.replace('<br>', ' '), T.f, [AZ, VE, AM, RJ][i % 4]]);
const inscribete = pagina(`
<img class="logoB" src="${logo}" style="position:absolute;left:64px;top:60px;width:120px">
<div class="bw sombra" style="position:absolute;left:64px;top:225px;font-size:112px;line-height:.92">¡Inscríbete!</div>
<div style="position:absolute;left:64px;right:64px;top:370px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
  ${resumen.map(([n, f, c]) => `<div style="background:rgba(255,255,255,.14);border-left:12px solid ${c};border-radius:18px;padding:14px 20px"><b class="bw" style="display:block;font-size:30px;line-height:1.05">${n}</b><span style="font-size:23px;font-weight:700;opacity:.92">${f}</span></div>`).join('')}
</div>
<div class="pill bw" style="position:absolute;left:50%;transform:translateX(-50%);top:880px;font-size:52px;padding:18px 54px;white-space:nowrap;box-shadow:0 8px 0 ${RJ}">Link en la bio</div>
<div style="position:absolute;left:0;right:0;top:1000px;text-align:center;font-size:32px;font-weight:800">Cupos limitados · Providencia</div>`,
  `${sol(960, 120, 60)}${sandia(540, 1960, 870, { giro: 0, bocado: [[150, 1115, 60], [90, 1160, 52]] })}`);

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const piezas = [['01-portada', portada], ...TALLERES.map((T, k) => [`${String(k + 2).padStart(2, '0')}-${T.t.replace('<br>', '-').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ /g, '-')}`, taller(T, k)]), ['10-inscribete', inscribete]];
  for (const [n, h] of piezas) {
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(DIR, n + '.png') }); console.log(n);
  }
  await b.close();
})();
