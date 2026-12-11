// Genera index.html (el video como página animada controlada por el tiempo) con QR reales.
import QRCode from 'qrcode';
import fs from 'node:fs';

const SITE = 'https://spectrumpro.cl';
const VOTE = 'https://www.santiago2027.org/es/mascotas';
const INK = '#17151f';
const PAL = { violeta: '#635cc7', azul: '#31b4e7', verde: '#00bc70', amarillo: '#fadd41', rojo: '#f8384b', rosa: '#e65ebe' };
const POSTER_RED = '#f7364b';

const qrSvg = (url) => {
  const svg = QRCode.toString ? null : null; // (placeholder to keep lint quiet)
  const q = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const n = q.modules.size, d = q.modules.data;
  let path = '';
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (d[y * n + x]) { let w = 1; while (x + w < n && d[y * n + x + w]) w++; path += `M${x} ${y}h${w}v1h-${w}z`; x += w; } else x++;
    }
  }
  return `<svg class="qrsvg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><path d="${path}" fill="${INK}"/></svg>`;
};

// ---------- línea de tiempo ----------
const FADE = 0.5;
const scenes = []; // {id,start,dur,html,ribbon}
let cursor = 0;
const add = (id, dur, html, opts = {}) => { scenes.push({ id, start: cursor, dur, html, ...opts }); cursor += dur; };

// ---------- piezas reutilizables ----------
const img = (f, cls = '', style = '') => `<img class="${cls}" style="${style}" src="assets/${f}">`;
const qrCard = (path, { x = 960, y = 570, w = 864, h = 370, label = 'Escanea con tu celular', url } = {}) => {
  const full = url || SITE + path;
  const shown = full.replace(/^https?:\/\//, '').replace(/^www\./, '');
  const [host, ...rest] = shown.split('/');
  const p = rest.length ? '/' + rest.join('/') : '';
  return `<div class="qrcard in" style="--d:.9;left:${x}px;top:${y}px;width:${w}px;height:${h}px">
    <div class="qrbox"><div class="qrwrap">${qrSvg(full)}<i class="scan"></i></div></div>
    <div class="qrtxt"><small>${label}</small><b class="host">${host}</b>${p ? `<b class="path">${p}</b>` : ''}<span class="cta">Entra al sitio <em>→</em></span></div>
  </div>`;
};

const section = (s) => {
  const light = s.fg === '#fff';
  const chips = (s.chips || []).map((c, i) => `<span class="chip in" style="--d:${1.2 + i * 0.1}">${c}</span>`).join('');
  return `<div class="sec ${light ? 'onDark' : ''}" style="--bg:${s.bg};--fg:${s.fg};--ac:${s.ac}">
    <i class="blob b1"></i><i class="blob b2"></i>
    <div class="txt">
      <span class="eyebrow in" style="--d:.2">${s.eyebrow}</span>
      <h2 class="in" style="--d:.35">${s.title}</h2>
      <h3 class="in" style="--d:.5">${s.sub}</h3>
      <p class="in" style="--d:.65">${s.text}</p>
      ${chips ? `<div class="chips">${chips}</div>` : ''}
    </div>
    <div class="media in" style="--d:.3;--rot:${s.rot ?? -1.2}deg">${s.media}</div>
    ${qrCard(s.url, { label: 'Escanea con tu celular' })}
  </div>`;
};

const single = (f, pos = 'center') => `<img class="fill kb" src="assets/${f}" style="object-position:${pos}">`;
const grid = (files, cols, rows, pos = 'center', cover = true) =>
  `<div class="grid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${files
    .map((f, i) => `<div class="tile in" style="--d:${0.45 + i * 0.12}"><img src="assets/${f}" style="object-fit:${cover ? 'cover' : 'contain'};object-position:${pos}"></div>`)
    .join('')}</div>`;

const stat = (n, l) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`;

// ---------- escenas ----------
// 1. Póster
add('poster', 8.5, `
  <div class="poster-bg"></div>
  <img class="poster" src="assets/poster.jpg">
`, { cls: 'poster-scene', first: true });

// 2. Intro sitio web
add('intro', 8, `
  <div class="bands">${Object.values(PAL).map((c, i) => `<i style="--c:${c};--i:${i}"></i>`).join('')}</div>
  <div class="intro-grid">
    <div class="intro-txt">
      <div class="brand in" style="--d:1"><img src="assets/logo.svg"><span>SpectrumPro</span></div>
      <p class="kicker in" style="--d:1.2">Conoce nuestro sitio web</p>
      <h1 class="url in" style="--d:1.4">spectrumpro<span>.cl</span></h1>
      <p class="tag in" style="--d:1.7">Transformando la <span class="hl">perspectiva</span> del mundo</p>
      <p class="lede in" style="--d:1.9">Productora audiovisual y centro de formación que apuesta por el talento neurodivergente.</p>
    </div>
    <div class="qrbig in" style="--d:1.6">
      <div class="qrwrap">${qrSvg(SITE + '/')}<i class="scan"></i></div>
      <b>Escanea y entra</b>
      <span>spectrumpro.cl</span>
    </div>
  </div>
`, { cls: 'intro-scene', ribbon: true });

// 3. Monty (principal)
const monty = (o) => `
  <div class="mt ${o.theme}">
    ${Array.from({ length: 22 }, (_, i) => {
      const r = (k) => { const v = Math.sin((i + 1) * k) * 10000; return v - Math.floor(v); };
      const cols = Object.values(PAL);
      return `<i class="conf" style="left:${(r(12.9) * 1900).toFixed(0)}px;--c:${cols[i % 6]};--sp:${(7 + r(4.1) * 6).toFixed(1)}s;--dl:${(-r(7.7) * 12).toFixed(1)}s;--sz:${(14 + r(3.3) * 18).toFixed(0)}px"></i>`;
    }).join('')}
    <div class="mt-left">
      <span class="eyebrow in" style="--d:.2">${o.eyebrow}</span>
      <div class="mt-vota in" style="--d:.4">${o.head}</div>
      <img class="mt-name in" style="--d:.6" src="assets/monty-nombre.webp">
      <p class="mt-text in" style="--d:.8">${o.text}</p>
      <div class="steps">
        <div class="step in" style="--d:1"><b>1</b><span>Escanea el código</span></div>
        <div class="step in" style="--d:1.15"><b>2</b><span>Elige a Monty y completa el formulario</span></div>
        <div class="step in" style="--d:1.3"><b>3</b><span>Confirma tu voto en tu correo</span></div>
      </div>
      <p class="mt-note in" style="--d:1.5">Pueden votar personas mayores de 14 años · un voto por correo electrónico</p>
    </div>
    <img class="mt-mascota" src="assets/monty-mascota.webp">
    ${qrCard('', { url: VOTE, x: 1010, y: 610, w: 814, h: 372, label: o.qrlabel }).replace('Entra al sitio', 'Votar por Monty')}
  </div>`;

add('monty1', 12, monty({ theme: 'amarillo', eyebrow: 'Santiago 2027 · Olimpiadas Especiales', head: '¡Vota por', text: 'Monty, la mascota que creamos en SpectrumPro, quedó entre las <b>5 finalistas</b> para ser la mascota oficial de los Juegos Mundiales Santiago 2027. <b>¡Ahora depende de tu voto!</b>', qrlabel: 'Escanea y vota ahora' }), { cls: 'monty-scene' });

// 4. Secciones
const secs = [
  { id: 'nosotros', bg: PAL.violeta, fg: '#fff', ac: PAL.amarillo, eyebrow: 'Quiénes somos', title: 'Nosotros', sub: 'Transformar la perspectiva del mundo', text: 'Una productora y centro de formación donde el talento neurodivergente es el centro de todo lo que hacemos.', chips: ['Empatía', 'Libertad', 'Creatividad', 'Colaboración', 'Diversión'], url: '/nosotros', media: single('fo-teatro.webp', '50% 40%') },
  { id: 'formacion', bg: PAL.azul, fg: INK, ac: '#fff', eyebrow: 'Centro de Formación', title: 'Formación', sub: 'Aprender creando', text: 'Talleres, mentorías y programas para desarrollar intereses creativos y aprender técnicas audiovisuales.', chips: ['Talleres de verano', 'Mentorías', 'FormaPro', 'SpectrumOnline', 'Cine Club'], url: '/formacion', media: grid(['ta-dibujo.webp', 'ta-stopmotion.webp', 'ta-videojuegos.webp', 'ta-titeres.webp', 'ta-escena.webp', 'ta-3d.webp'], 3, 2, 'center', false), rot: 1 },
  { id: 'arte', bg: PAL.verde, fg: INK, ac: '#fff', eyebrow: 'Espacios terapéuticos', title: 'Arte y Apoyo', sub: 'Crecer desde la creatividad', text: 'Arte terapia, consulta de psicología y terapia ocupacional, a cargo de profesionales de la salud y el arte.', chips: ['Arte Terapia', 'Psicología', 'Terapia Ocupacional', 'Laboratorio Creativo'], url: '/arte-y-apoyo', media: single('fo-portada.webp', '50% 50%') },
  { id: 'productora', bg: PAL.amarillo, fg: INK, ac: '#fff', eyebrow: 'Servicios audiovisuales', title: 'Productora', sub: 'Un equipo de producción completamente inclusivo', text: 'Todo lo que generamos financia becas, infraestructura técnica y la formación de nuestros artistas.', chips: ['Videos corporativos', 'Registro de eventos', 'Transmisiones en vivo', 'Animación', 'Podcast', 'Locución'], url: '/productora', media: grid(['pr-gruffalo.webp', 'pr-maldicion.webp', 'pr-metamopatosis.webp', 'pr-jeremias.webp'], 2, 2), rot: 1 },
  { id: 'revisteros', bg: PAL.rosa, fg: INK, ac: '#fff', eyebrow: 'Revista audiovisual juvenil', title: 'Revisteros', sub: 'Cine, series, documentales y videojuegos', text: 'Análisis y crítica escritos por jóvenes que aprenden el oficio de redactar. Léela gratis.', chips: ['Tomo 4 · 2026', 'Gratis'], url: '/revisteros', media: `<div class="rev"><img class="kb" src="assets/revisteros-tomo-4.webp"><div class="stats">${stat('2', 'tomos publicados')}${stat('33', 'artículos')}${stat('6', 'autores jóvenes')}</div></div>` },
  { id: 'comunidad', bg: PAL.violeta, fg: '#fff', ac: PAL.amarillo, eyebrow: 'Un espacio para conversar', title: 'Comunidad', sub: 'La neurodivergencia se reconoce y se escucha', text: 'Entrevistas, podcasts, columnas y recursos, hechos en gran parte por jóvenes de SpectrumPro.', chips: ['Podcasts', 'Entrevistas', 'Columnas', 'Suscríbete gratis'], url: '/comunidad', media: single('fo-quienes.webp', '50% 35%'), rot: 1 },
  { id: 'tienda', bg: PAL.azul, fg: INK, ac: '#fff', eyebrow: 'Tienda SpectrumPro', title: 'Tienda', sub: 'Lleva puesto el talento', text: 'Poleras, polerones, cuadernos, chapitas y más con el logo y los personajes de SpectrumPro. Cada compra apoya los talleres.', chips: ['Poleras', 'Polerones', 'Cuadernos', 'Tazones'], url: '/tienda', media: grid(['ti-poleras.webp', 'ti-poleron.webp', 'ti-tazon.webp', 'ti-cuadernos.webp'], 4, 1, '50% 38%') },
  { id: 'colabora', bg: PAL.rojo, fg: '#fff', ac: PAL.amarillo, eyebrow: 'Dona · Suscríbete · Patreon', title: 'Colabora', sub: 'Cada aporte es una beca', text: 'Tu aporte cubre la diferencia del arancel de jóvenes neurodivergentes que no pueden pagarlo completo.', chips: ['Donación', 'Suscripción mensual', 'Membresía Patreon'], url: '/colabora', rot: 1, media: `<div class="flow"><div class="fl in" style="--d:.5"><b>1</b><div><strong>Tú aportas</strong><span>Una vez o cada mes, por la suma que tú definas.</span></div></div><div class="fl in" style="--d:.7"><b>2</b><div><strong>Se crea una beca</strong><span>Cubre el arancel de un joven que no puede pagarlo.</span></div></div><div class="fl in" style="--d:.9"><b>3</b><div><strong>Un joven crea</strong><span>Talleres, mentorías y proyectos reales con un equipo de producción.</span></div></div></div>` },
  { id: 'contacto', bg: INK, fg: '#fff', ac: PAL.amarillo, eyebrow: 'Contacto', title: 'Contacto', sub: 'Visítanos o escríbenos', text: 'Estamos en Providencia, Santiago. ¡Te esperamos con los brazos abiertos!', chips: [], url: '/contacto', media: `<div class="flow ct"><div class="fl in" style="--d:.5"><b style="background:${PAL.verde}">WA</b><div><strong>WhatsApp</strong><span>+56 9 9638 9673</span></div></div><div class="fl in" style="--d:.7"><b style="background:${PAL.rosa}">@</b><div><strong>Correo</strong><span>contacto@spectrumpro.cl</span></div></div><div class="fl in" style="--d:.9"><b style="background:${PAL.azul}">●</b><div><strong>Dirección</strong><span>Doctor Roberto del Río 1137, Providencia</span></div></div></div>` },
];
secs.forEach((s) => add(s.id, 7, section(s), { cls: 'sec-scene', ribbon: true }));

// 5. Monty final
add('monty2', 11, monty({ theme: 'violeta', eyebrow: 'Última llamada · Santiago 2027', head: '¡Tu voto cuenta!<br>Vota por', text: 'Ayúdanos a llevar a Monty a los Juegos Mundiales de Olimpiadas Especiales. <b>Escanea, vota y confirma</b> tu voto en el correo.', qrlabel: 'Escanea y vota por Monty' }), { cls: 'monty-scene', last: true });

// ---------- tiempos / keyframes ----------
const total = cursor;
let kf = '';
scenes.forEach((s, i) => {
  const next = scenes[i + 1];
  s.vis0 = s.start;
  s.vis1 = next ? next.start + FADE : total;
  const local = s.vis1 - s.start;
  if (s.first) kf += `@keyframes io-${i}{0%{opacity:0}${(FADE / local * 100).toFixed(3)}%{opacity:1}100%{opacity:1}}`;
  else if (s.last) kf += `@keyframes io-${i}{0%{opacity:0}${(FADE / local * 100).toFixed(3)}%{opacity:1}${((local - 1) / local * 100).toFixed(3)}%{opacity:1}100%{opacity:0}}`;
  else kf += `@keyframes io-${i}{0%{opacity:0}${(FADE / local * 100).toFixed(3)}%{opacity:1}100%{opacity:1}}`;
  s.local = local;
});
if (!scenes[0].first) throw new Error('x');
// la primera escena entra desde rojo; la última sale a rojo => bucle limpio.

// ventanas de la franja «Vota por Monty»
const ribbonWins = [];
{
  let a = null;
  scenes.forEach((s, i) => {
    if (s.ribbon && a === null) a = s.start + 1.2;
    if (!s.ribbon && a !== null) { ribbonWins.push([a, s.start + FADE]); a = null; }
  });
}

const css = fs.readFileSync(new URL('./style.css', import.meta.url), 'utf8');
const html = `<!doctype html><html lang="es-CL"><head><meta charset="utf-8"><title>SpectrumPro · video TV</title>
<style>${css}\n${kf}\n${scenes.map((s, i) => `#sc-${i}{animation:io-${i} ${s.local}s linear both}`).join('\n')}</style></head>
<body>
${scenes.map((s, i) => `<section class="scene ${s.cls || ''}" id="sc-${i}" data-start="${s.start}" data-end="${s.vis1}">${s.html}</section>`).join('\n')}
<div class="ribbon" id="ribbon">
  <i class="strip"></i>
  <img class="r-monty" src="assets/monty-mascota.webp">
  <div class="r-txt"><span class="r-vota">¡Vota por</span><img class="r-name" src="assets/monty-nombre.webp"><span class="r-sub">la mascota de <b>Santiago 2027</b></span></div>
  <div class="r-pill">Escanea el QR de Monty ›</div>
</div>
<script>
const total=${total};
const ribbonWins=${JSON.stringify(ribbonWins)};
const scs=[...document.querySelectorAll('.scene')].map(el=>({el,s:+el.dataset.start,e:+el.dataset.end}));
const rb=document.getElementById('ribbon');
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
window.seek=(t)=>{
  scs.forEach(({el,s,e})=>{
    const on=t>=s&&t<=e;
    el.style.display=on?'block':'none';
    if(on) el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=(t-s)*1000;});
  });
  let v=0;
  ribbonWins.forEach(([a,b])=>{ if(t>=a&&t<=b){ v=Math.max(v, ease((t-a)/0.6)*(1-ease((t-(b-0.5))/0.5))); } });
  rb.style.transform='translateY('+((1-v)*320).toFixed(2)+'px)';
  rb.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t*1000;});
};
window.TOTAL=total;
window.seek(0);
</script></body></html>`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('total', total, 'ribbon', JSON.stringify(ribbonWins));
