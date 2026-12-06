// Carrusel de posts 4:5 (1080x1350) de los talleres de verano, en la línea «sandía»:
// fondo azul brillante y letras blancas (Bowlby One SC, parecida a la del logo).
// La sandía va solo en la portada; cada taller lleva un ícono de línea simple y su información en una tarjeta blanca.
// Datos de sitio-web/sitio/contenido.js.
// Uso: node posts-verano-sandia/generar.js   → 01-portada.png … 09-cortometraje-de-verano.png
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#1fb4ff', VE = '#13c95b', AM = '#ffd91a', RJ = '#ff3049', TINTA = '#0b2d5c', FONDO = '#0063d1';

// íconos de línea (viewBox 0 0 100 100, trazo redondeado)
const ICONOS = {
  animacion: `<rect x="12" y="18" width="76" height="50" rx="6"/><path d="M40 84h20M50 68v16"/><path d="M24 58 Q 36 26 48 46 T 74 34"/><circle cx="74" cy="34" r="5" fill="currentColor"/>`,
  stop: `<rect x="18" y="26" width="52" height="34" rx="6"/><circle cx="44" cy="43" r="10"/><path d="M70 36l14-8v30l-14-8M44 60v10M44 70l-16 18M44 70l16 18M44 70v18"/>`,
  juegos: `<path d="M30 34h40c12 0 18 10 18 24s-4 18-10 18c-8 0-12-10-18-10H40c-6 0-10 10-18 10-6 0-10-4-10-18s6-24 18-24z"/><path d="M30 46v14M23 53h14"/><circle cx="66" cy="49" r="2.5" fill="currentColor"/><circle cx="74" cy="57" r="2.5" fill="currentColor"/>`,
  claqueta: `<rect x="16" y="40" width="68" height="42" rx="4"/><path d="M16 40l-2-14 66-10 4 14M30 22l8 13M48 19l8 13M66 17l8 13"/><path d="M50 50l3.5 7 7.5 1-5.5 5 1.5 7.5-7-3.5-7 3.5 1.5-7.5-5.5-5 7.5-1z" fill="currentColor" stroke-width="2"/>`,
  mascara: `<path d="M18 22c20-8 44-8 64 0v26c0 20-14 34-32 34S18 68 18 48z"/><path d="M32 42c4-4 10-4 14 0M54 42c4-4 10-4 14 0M38 62c8 6 16 6 24 0"/>`,
  dados: `<rect x="12" y="34" width="38" height="38" rx="7" transform="rotate(-10 31 53)"/><rect x="52" y="22" width="36" height="36" rx="7" transform="rotate(12 70 40)"/><g fill="currentColor" stroke="none"><circle cx="24" cy="48" r="3.5"/><circle cx="31" cy="54" r="3.5"/><circle cx="38" cy="60" r="3.5"/><circle cx="64" cy="32" r="3.5"/><circle cx="76" cy="48" r="3.5"/></g>`,
  fisica: `<circle cx="50" cy="56" r="28"/><path d="M50 56V40M42 18h16M50 18v10M74 30l5-5"/>`,
  camara: `<circle cx="34" cy="26" r="12"/><circle cx="62" cy="26" r="12"/><rect x="16" y="42" width="56" height="34" rx="5"/><path d="M72 52l14-8v30l-14-8"/>`,
};
const icono = (n, color) => `<svg viewBox="0 0 100 100" width="118" height="118" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" style="color:${color}">${ICONOS[n]}</svg>`;

const TALLERES = [
  { t: 'Animación<br>digital', ic: 'animacion', f: '11, 12, 18 y 19 de diciembre', d: 'Programa práctico intensivo de 8 horas, repartidas en dos fines de semana.',
    i: [['Horario', 'Viernes y sábado · 16:00 a 18:00'], ['Edad', '14 años o más'], ['Duración', '8 horas en total']] },
  { t: 'Stop<br>motion', ic: 'stop', f: '12, 18 y 19 de diciembre', d: 'Animación cuadro a cuadro: programa práctico intensivo de 8 horas en dos fines de semana.',
    i: [['Horario', 'Viernes y sábado · 11:00 a 13:00'], ['Edad', '8 a 12 años'], ['Duración', '8 horas en total']] },
  { t: 'Creación de<br>videojuegos', ic: 'juegos', f: 'Diciembre y enero', d: 'Diseña y programa tu propio nivel para armar un videojuego colectivo que jugamos en grupo.',
    i: [['Diciembre', '14, 16, 18 y 21 · 11:00 a 13:00'], ['Enero', '4, 6, 8 y 11 · 11:00 a 12:45'], ['Días', 'Lunes, miércoles y viernes']] },
  { t: 'Corto de<br>Navidad', ic: 'claqueta', f: '14, 16 y 18 de diciembre', d: 'Confecciona y manipula títeres y rueda un cortometraje navideño en equipo: cámara, luces y sonido.',
    i: [['Días', 'Lunes, miércoles y viernes'], ['Horario', '15:30 a 18:30']] },
  { t: 'Creación de<br>máscaras', ic: 'mascara', f: '14 y 21 de diciembre', d: 'Arteterapia: construye y pinta tu propia máscara en un espacio libre de juicios.',
    i: [['Horario', 'Lunes · 11:00 a 12:45'], ['Enfoque', 'Arteterapia']] },
  { t: 'Universo<br>Tolkien', ic: 'dados', f: '15 al 18 de diciembre', d: 'Semana intensiva: diseña un juego de aventuras de la Tierra Media con tablero, fichas, dados y cartas.',
    i: [['Horario', 'Martes a viernes · 9:00 a 13:00']] },
  { t: 'Habilidades<br>sociales y<br>preparación física', ic: 'fisica', f: '15 de diciembre', d: 'Caminata activa, juegos cooperativos y picnic saludable para moverse, compartir y conectar.',
    i: [['Horario', 'Martes · 9:00 a 13:00'], ['Incluye', 'Colación']] },
  { t: 'Cortometraje<br>de verano', ic: 'camara', f: 'Enero · 2 semanas', d: 'Vive un rodaje real frente y detrás de cámara, ¡y estrena tu película en familia!',
    i: [['Semana 1', '4 al 8 de enero'], ['Semana 2', '11 al 15 de enero'], ['Horario', 'Lun a vie · 10:00 a 13:00']] },
];
const ACENTO = [AZ, VE, RJ, AZ, VE, RJ, AZ, VE];

const sol = (x, y, r) => `<g transform="translate(${x} ${y})">${Array.from({ length: 12 }, (_, i) =>
  `<rect x="${-r * .08}" y="${-r * 1.7}" width="${r * .16}" height="${r * .45}" rx="${r * .08}" fill="${AM}" transform="rotate(${i * 30})"/>`).join('')}<circle r="${r}" fill="${AM}"/></g>`;
function sandia(cx, cy, r, bocado) {
  const mord = `<g fill="#000">${bocado.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`).join('')}</g>`;
  let semillas = '';
  for (const [fr, n] of [[.73, 9], [.53, 7], [.33, 5]]) for (let j = 0; j < n; j++) {
    const a = (-168 + 156 * (j + .5) / n) * Math.PI / 180, x = cx + r * fr * Math.cos(a), y = cy + r * fr * Math.sin(a);
    semillas += `<path d="M 0 -20 C 11 -6 11 10 0 18 C -11 10 -11 -6 0 -20 Z" fill="#1a1a1a" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(a * 180 / Math.PI + 90).toFixed(0)}) scale(${(r / 600).toFixed(2)})"/>`;
  }
  return `<defs><radialGradient id="pulpa" cx="50%" cy="85%" r="90%"><stop offset="0" stop-color="#ff5a6b"/><stop offset="1" stop-color="${RJ}"/></radialGradient></defs>
  <mask id="mord" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/>${mord}</mask>
  <g mask="url(#mord)"><g transform="rotate(-6 ${cx} ${cy})">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0c8a3c"/><circle cx="${cx}" cy="${cy}" r="${r * .963}" fill="${VE}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * .923}" fill="#f4ffe6"/><circle cx="${cx}" cy="${cy}" r="${r * .883}" fill="url(#pulpa)"/>${semillas}</g></g>`;
}

const cabeza = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:#fff;background:linear-gradient(${FONDO},#14b4f5)}
svg.f{position:absolute;inset:0}
.bw{font-family:'Bowlby One SC';font-weight:400}
.sombra{text-shadow:0 8px 14px rgba(0,50,110,.4)}
.logoB{position:absolute;filter:brightness(0) invert(1) drop-shadow(0 10px 14px rgba(0,50,110,.4))}
.pill{display:inline-block;background:${AM};color:${TINTA};font-weight:800;border-radius:999px}
</style>`;
const pagina = (cuerpo, svg = '') => `<!DOCTYPE html><html><head><meta charset="utf-8">${cabeza}</head><body>
<svg class="f" width="1080" height="1350" viewBox="0 0 1080 1350">${svg}</svg>${cuerpo}</body></html>`;

// ---------- 1. portada (con la sandía) ----------
const portada = pagina(`
<img class="logoB" src="${logo}" style="left:72px;top:72px;width:190px">
<div class="bw sombra" style="position:absolute;left:72px;top:330px;font-size:150px;line-height:.92">Talleres<br>de verano</div>
<div class="pill" style="position:absolute;left:72px;top:640px;font-size:40px;padding:12px 34px">Diciembre y enero</div>
<div class="bw" style="position:absolute;left:0;right:0;top:1195px;text-align:center;font-size:52px">Desliza →</div>`,
  `${sol(905, 205, 92)}${sandia(540, 1440, 640, [[880, 900, 80], [955, 965, 70], [1010, 1045, 66]])}`);

// ---------- 2–9. un post por taller: el contenido manda ----------
const taller = (T, k) => pagina(`
<img class="logoB" src="${logo}" style="left:64px;top:60px;width:112px">
<div class="bw" style="position:absolute;right:64px;top:74px;font-size:30px;line-height:1;text-align:right">Talleres<br>de verano</div>
<div style="position:absolute;right:64px;top:210px;width:176px;height:176px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 28px rgba(0,40,100,.3)">${icono(T.ic, ACENTO[k])}</div>
<div class="bw sombra titulo" style="position:absolute;left:64px;top:215px;font-size:100px;line-height:.95">${T.t}</div>
<div class="pill" style="position:absolute;left:64px;top:440px;font-size:40px;padding:12px 32px">${T.f}</div>
<p class="desc" style="position:absolute;left:64px;right:64px;top:545px;font-size:42px;font-weight:700;line-height:1.3">${T.d}</p>
<div class="tarjeta" style="position:absolute;left:64px;right:64px;top:780px;background:#fff;border-radius:34px;padding:16px 40px;color:${TINTA};box-shadow:0 18px 36px rgba(0,40,100,.28)">
  ${T.i.map(([e, v], j) => `<div style="display:flex;align-items:baseline;gap:24px;padding:20px 0;${j ? 'border-top:3px solid #e6eef8' : ''}">
    <span style="flex:0 0 200px;font-size:26px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:${ACENTO[k] === AZ ? '#0a8ad0' : ACENTO[k] === VE ? '#0c9a45' : '#e0233b'}">${e}</span>
    <span style="font-size:38px;font-weight:800;line-height:1.15">${v}</span></div>`).join('')}
</div>
<div style="position:absolute;left:0;right:0;bottom:56px;text-align:center"><span class="pill bw" style="font-size:40px;padding:14px 44px">Inscríbete · link en la bio</span></div>`);

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const nombre = s => s.replace(/<br>/g, '-').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ /g, '-');
  const piezas = [['01-portada', portada], ...TALLERES.map((T, k) => [`${String(k + 2).padStart(2, '0')}-${nombre(T.t)}`, taller(T, k)])];
  for (const [n, h] of piezas) {
    await p.setContent(h, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => {   // ajustes finos: el título no choca con el ícono y la tarjeta queda centrada en el espacio libre
      const t = document.querySelector('.titulo'), d = document.querySelector('.desc'), c = document.querySelector('.tarjeta');
      if (!t) return;
      const ancho = () => { const r = document.createRange(); r.selectNodeContents(t); return r.getBoundingClientRect().right; };
      t.innerHTML = t.innerHTML.split('<br>').map(x => `<span style="display:block;white-space:nowrap;width:max-content">${x}</span>`).join('');
      const choca = () => [...t.children].some(l => { const r = l.getBoundingClientRect(); return r.right > ((r.top + r.bottom) / 2 < 390 ? 810 : 1016); });
      let fs = 100; while (choca() && fs > 60) { fs -= 2; t.style.fontSize = fs + 'px'; }
      const pill = t.nextElementSibling, y = t.getBoundingClientRect().bottom + 24;
      const dy = Math.max(0, y - pill.offsetTop); pill.style.top = pill.offsetTop + dy + 'px'; d.style.top = d.offsetTop + dy + 'px';
      const libre0 = d.getBoundingClientRect().bottom, libre1 = 1200;
      c.style.top = Math.round(libre0 + (libre1 - libre0 - c.offsetHeight) / 2) + 'px';
    });
    const alto = await p.evaluate(() => { const c = [...document.querySelectorAll('div')].find(d => d.style.background === 'rgb(255, 255, 255)' && d.style.borderRadius === '34px'); return c ? c.getBoundingClientRect().bottom : 0; });
    if (alto > 1200) console.log('OJO, la tarjeta llega muy abajo en', n, Math.round(alto));
    await p.screenshot({ path: path.join(DIR, n + '.png') }); console.log(n);
  }
  await b.close();
})();
