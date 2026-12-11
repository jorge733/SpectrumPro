// Reel «Taller de Creación de Máscaras» en estilo craft (1080x1920, 16 s, 120 BPM): fondo de cartón kraft, tiras de papel
// recortado, cinta de enmascarar y las fotos reales de máscaras del taller (reel-mascaras-fotos/fotos/), que caen «pegadas»
// a 12 dibujos por segundo con el temblor del stop motion. Cada aparición coincide con un golpe de la música (musica.py).
// 0 s ¿Quién eres hoy? · 2 s 1. Dale forma / 2. Píntala / 3. ¡Es tuya! · 8 s título y collage · 10 s Arte Terapia ·
// 12 s fechas, horario, guía y lugar · 14 s ¡Inscríbete! link en la bio.
// Uso: node reel-mascaras-fotos/reel.js <carpeta-cuadros>   → 0000.png … 0383.png (24 fps, cada dibujo se repite 2 veces)
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const R = path.resolve(__dirname, '..');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(R, 'sitio-web/assets/logo.svg')).toString('base64');
const foto = n => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(R, 'reel-mascaras-fotos/fotos', n + '.jpg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', TN = '#2b2118';
const ruido = (f, o) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${o} 0'/></filter><rect width='400' height='400' filter='url(#n)'/></svg>`)}")`;
const papel = `background-image:${ruido(.9, .18).replace(/"/g, '&quot;')}`;
let sem = 7; const rnd = () => (sem = (sem * 9301 + 49297) % 233280) / 233280;
const rasgado = (n = 26, a = 1.2) => { const p = []; for (let i = 0; i <= n; i++) p.push(`${(100 * i / n).toFixed(1)}% ${(rnd() * a).toFixed(1)}%`);
  for (let i = n; i >= 0; i--) p.push(`${(100 * i / n).toFixed(1)}% ${(100 - rnd() * a).toFixed(1)}%`); return `clip-path:polygon(${p.join(',')})`; };
const tira = (txt, bg, color, fs) => `<div style="display:inline-block;background:${bg};${papel};color:${color};font-family:'Archivo Black';font-size:${fs}px;line-height:1;padding:${fs * .16}px ${fs * .3}px ${fs * .2}px;box-shadow:0 10px 18px rgba(40,20,0,.38)">${txt}</div>`;
const cinta = (w, l, t, r) => `<div style="position:absolute;left:${l};top:${t};width:${w}px;height:54px;background:rgba(238,228,196,.85);${papel};transform:translateX(-50%) rotate(${r}deg);box-shadow:0 2px 4px rgba(0,0,0,.15);clip-path:polygon(0 8%,3% 50%,0 92%,100% 100%,97% 50%,100% 0)"></div>`;
const impresa = n => `<div style="width:100%;height:100%;background:#fbf8f0;padding:4%;box-shadow:0 18px 30px rgba(40,20,0,.45);position:relative"><img src="${foto(n)}" style="width:100%;height:100%;object-fit:cover;display:block">${cinta(170, '50%', '-26px', -4)}</div>`;
const dato = (et, v, bg, c) => `<div style="background:${bg};${papel};color:${c};padding:16px 34px 20px;box-shadow:0 10px 16px rgba(40,20,0,.35);width:840px"><div style="font-family:'Permanent Marker';font-size:32px;opacity:.9">${et}</div><div style="font-family:'Archivo Black';font-size:58px;line-height:1.05">${v}</div></div>`;
// elementos: [html, cuadros clave [t, x centro, y centro, ancho (o 0 = auto), alto, giro] — null = oculto]
const F = (t, x, y, w, h, r) => [t, x, y, w, h, r], X = t => [t, null];
const E = [
  [tira('¿Quién', AM, TN, 170), [F(0, 520, 640, 0, 0, -3), X(2)]],
  [tira('eres', '#fff', TN, 170), [F(.5, 580, 840, 0, 0, 2), X(2)]],
  [tira('hoy?', RO, '#fff', 200), [F(1, 530, 1060, 0, 0, -2), X(2)]],
  [impresa('mascara-cuernos'), [F(2, 540, 920, 860, 1020, -4), F(8, 215, 1160, 400, 475, -6), X(10)]],
  [tira('1 · Dale forma', TN, '#fff', 80), [F(2.5, 540, 1540, 0, 0, -2), X(4)]],
  [impresa('mascara-colores'), [F(4, 550, 910, 880, 1040, 3), F(8, 540, 1140, 480, 570, 1.5), X(10), F(14, 540, 790, 720, 850, -2)]],
  [tira('2 · Píntala', AZ, '#fff', 80), [F(4.5, 540, 1540, 0, 0, 2), X(6)]],
  [impresa('mascara-cebra'), [F(6, 530, 920, 860, 1020, -2), F(8, 865, 1160, 400, 475, 6), F(10, 760, 560, 440, 520, 6), X(12)]],
  [tira('3 · ¡Es tuya!', RJ, '#fff', 80), [F(6.5, 540, 1540, 0, 0, -1.5), X(8)]],
  [tira('TALLER DE', TN, '#fff', 52), [F(8, 290, 420, 0, 0, -3), X(10)]],
  [tira('Creación de', AM, TN, 118), [F(8.5, 470, 560, 0, 0, 1.5), X(10)]],
  [tira('máscaras', RO, '#fff', 118), [F(9, 620, 720, 0, 0, -1.5), X(10)]],
  [`<div style="width:900px;background:#fffdf6;${papel};padding:44px 54px 46px;box-shadow:0 12px 22px rgba(40,20,0,.38);${rasgado(30, 1)}">
     <div style="font-family:'Permanent Marker';font-size:58px;color:#e0233b;margin-bottom:14px">✂ Arte Terapia</div>
     <p style="font-family:Montserrat;font-weight:700;font-size:44px;line-height:1.3;color:${TN}">Fomentar la expresión personal, la comunicación y la regulación emocional, construyendo y pintando una máscara tridimensional en <b style="background:${AM};padding:0 8px">cartón y papel</b>, en un entorno libre de juicios.</p></div>`,
    [F(10.25, 520, 1080, 0, 0, -1.5), X(12)]],
  [dato('Fechas', '14 y 21 de diciembre', AZ, '#fff'), [F(12, 530, 470, 0, 0, -1.5), X(14)]],
  [dato('Horario', 'Lunes · 11:00 a 12:45', VE, '#fff'), [F(12.5, 550, 660, 0, 0, 1.2), X(14)]],
  [dato('Guía · psicólogo y arteterapeuta', 'Vicente Bernal', RJ, '#fff'), [F(13, 530, 850, 0, 0, -1), X(14)]],
  [dato('Lugar', 'Providencia', '#fff', TN), [F(13.5, 550, 1040, 0, 0, 1.4), X(14)]],
  [tira('¡Inscríbete!', AM, TN, 140), [F(14.5, 540, 1330, 0, 0, -2)]],
  [tira('link en la bio', TN, AM, 76), [F(15, 560, 1495, 0, 0, 1.5)]],
];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Permanent+Marker&family=Montserrat:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;
 background:${ruido(.75, .22)},repeating-linear-gradient(90deg,rgba(90,50,10,.06) 0 9px,rgba(255,240,210,.05) 9px 18px),radial-gradient(circle at 30% 20%,#d3a56d,#b8864e 75%)}
.el{position:absolute;left:0;top:0;transform-origin:center}</style></head><body>
<img src="${logo}" style="position:absolute;left:50%;top:150px;width:130px;transform:translateX(-50%);filter:brightness(0) invert(1) drop-shadow(0 4px 0 rgba(60,30,0,.35))">
${E.map(([h], i) => `<div class="el" id="e${i}">${h}</div>`).join('')}
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(K => { window.K = K; }, E.map(e => e[1]));
  for (let paso = 0; paso < 192; paso++) {
    const t = paso / 12;
    await p.evaluate(([t, paso]) => {
      const az = (i, s) => { let h = (i * 7919 + s * 104729) % 2147483647; h = (h * 16807) % 2147483647; return h / 2147483647 - .5; };
      K.forEach((kf, i) => {
        const el = document.getElementById('e' + i); let k = null;
        for (const c of kf) if (t >= c[0] - 1e-6) k = c;
        if (!k || k[1] === null) { el.style.display = 'none'; return; }
        el.style.display = 'block';
        const [t0, x, y, w, h, r] = k, e = Math.round((t - t0) * 12), z = [1.18, 1.05, 1][Math.min(e, 2)];
        if (w) { el.style.width = w + 'px'; el.style.height = h + 'px'; }
        const ew = el.offsetWidth, eh = el.offsetHeight;
        const jx = az(i, paso) * 5, jy = az(i + 50, paso) * 5, jr = az(i + 99, paso) * 1.2;
        el.style.transform = `translate(${x - ew / 2 + jx}px,${y - eh / 2 + jy}px) rotate(${r + jr}deg) scale(${z})`;
        el.style.zIndex = Math.round(t0 * 10);
      });
    }, [t, paso]);
    const buf = await p.screenshot();
    fs.writeFileSync(path.join(OUT, `${String(2 * paso).padStart(4, '0')}.png`), buf); fs.writeFileSync(path.join(OUT, `${String(2 * paso + 1).padStart(4, '0')}.png`), buf);
  }
  console.log('384 cuadros'); await b.close();
})();
