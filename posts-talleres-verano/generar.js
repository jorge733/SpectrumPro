// Genera un post vertical (1080x1920) por cada taller de verano de sitio-web/sitio/contenido.js,
// siguiendo la plantilla de reel: imagen a todo el fondo, barra azul con el título,
// caja blanca con el texto y logo SpectrumPro abajo a la derecha.
// Uso: node posts-talleres-verano/generar.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const WEB = path.join(RAIZ, 'sitio-web');
const SALIDA = __dirname;

// Lee los talleres de verano desde el contenido de la web.
const src = fs.readFileSync(path.join(WEB, 'sitio/contenido.js'), 'utf8');
const datos = new Function(src.replace(/^[\s\S]*?=\s*/, 'return ').replace(/;\s*$/, ''))();
const lista = Object.values(datos).find(v => Array.isArray(v) && v.some(x => x.tipo === 'verano'));
const talleres = lista.filter(x => x.tipo === 'verano').sort((a, b) => a.orden - b.orden);

// Colores de la web (se evita el azul del título como fondo).
const FONDOS = ['#f8384b', '#635cc7', '#00bc70', '#e65ebe', '#fadd41'];
// El taller sin imagen en la web usa una foto del sitio.
const RESPALDO = '/sitio/img/fo-teatro.webp';

const uri = f => 'data:image/' + (f.endsWith('.svg') ? 'svg+xml' : 'webp') + ';base64,' +
  fs.readFileSync(path.join(WEB, f)).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const logo = uri('assets/logo.svg');

function html(t, i) {
  const img = t.imagen || RESPALDO;
  const foto = !t.imagen; // foto real: va enmarcada; ilustración: va suelta sobre el color
  const fondo = FONDOS[i % FONDOS.length];
  const detalles = String(t.lista || '').split('\n').map(s => s.trim()).filter(Boolean);
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Montserrat,sans-serif;background:${fondo};position:relative}
.patron{position:absolute;inset:0;background:radial-gradient(circle at 20% 15%,rgba(255,255,255,.22),transparent 45%),radial-gradient(circle at 85% 60%,rgba(0,0,0,.12),transparent 50%)}
.temporada{position:absolute;top:90px;left:96px;background:#111;color:#fff;font-weight:800;font-size:34px;letter-spacing:.08em;text-transform:uppercase;padding:14px 26px;border-radius:8px}
.arte{position:absolute;top:190px;left:0;right:0;height:${foto ? 720 : 800}px;display:flex;align-items:center;justify-content:center}
.arte img{max-width:${foto ? 900 : 820}px;max-height:100%;${foto ? 'border-radius:28px;border:10px solid #fff;box-shadow:0 20px 50px rgba(0,0,0,.3);width:900px;height:720px;object-fit:cover' : 'filter:drop-shadow(0 18px 30px rgba(0,0,0,.25))'}}
.caja{position:absolute;left:125px;right:125px;bottom:200px}
.titulo{background:#31b4e7;color:#fff;font-weight:800;font-size:44px;line-height:1.15;padding:24px 34px}
.texto{background:#fff;color:#111;padding:28px 34px 32px;font-weight:700;font-size:29px;line-height:1.38}
.fecha{display:flex;flex-direction:column;gap:6px;margin-bottom:18px}
.fecha b{font-weight:800;font-size:34px}
.fecha span{color:#31b4e7;font-weight:800}
ul{list-style:none;padding:0;margin-top:16px;display:flex;flex-wrap:wrap;gap:10px}
li{background:${fondo};color:${fondo === '#fadd41' ? '#111' : '#fff'};font-weight:800;font-size:25px;padding:8px 16px;border-radius:999px}
.cta{margin-top:20px;padding-top:18px;border-top:3px solid #eee;font-weight:800;font-size:26px}
.logo{position:absolute;right:70px;bottom:52px;width:120px;filter:brightness(0) invert(1);opacity:.9}
</style></head><body>
<div class="patron"></div>
<div class="temporada">Talleres de verano</div>
<div class="arte"><img src="${uri(img.replace(/^\//, ''))}" alt=""></div>
<div class="caja">
  <div class="titulo">${esc(t.titulo)}</div>
  <div class="texto">
    <div class="fecha"><b>${esc(t.subtitulo)}</b>${t.nota ? `<span>${esc(t.nota)}</span>` : ''}</div>
    <p>${esc(t.texto)}</p>
    ${detalles.length ? `<ul>${detalles.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
    <div class="cta">Cupos limitados · Inscríbete en el link de la bio</div>
  </div>
</div>
<img class="logo" src="${logo}" alt="">
</body></html>`;
}

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, t] of talleres.entries()) {
    await pagina.setContent(html(t, i), { waitUntil: 'networkidle' });
    await pagina.evaluate(() => document.fonts.ready);
    const nombre = `${String(i + 1).padStart(2, '0')}-${slug(t.titulo)}${/enero/.test(t.subtitulo) ? '-enero' : ''}.png`;
    await pagina.screenshot({ path: path.join(SALIDA, nombre) });
    console.log(nombre);
  }
  await navegador.close();
})();
