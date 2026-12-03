// Genera un post vertical (1080x1920) por cada taller de verano de sitio-web/sitio/contenido.js,
// siguiendo la plantilla de reel: foto real a todo el fondo, barra azul con el título,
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
// Fotos reales por taller (licencia libre, Wikimedia Commons): fotos/fotos.json → [{archivo, credito}] en el orden de los talleres.
const FOTOS = JSON.parse(fs.readFileSync(path.join(SALIDA, 'fotos/fotos.json'), 'utf8'));

const tipo = f => f.endsWith('.svg') ? 'svg+xml' : f.endsWith('.webp') ? 'webp' : 'jpeg';
const uri = (f, base = WEB) => 'data:image/' + tipo(f) + ';base64,' + fs.readFileSync(path.join(base, f)).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const logo = uri('assets/logo.svg');

function html(t, i) {
  const foto = FOTOS[i];
  const acento = FONDOS[i % FONDOS.length];
  const detalles = String(t.lista || '').split('\n').map(s => s.trim()).filter(Boolean);
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Montserrat,sans-serif;background:#111;position:relative}
.foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${foto.posicion || 'center'}}
.sombra{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.35) 0,transparent 18%,transparent 45%,rgba(0,0,0,.45) 100%)}
.temporada{position:absolute;top:90px;left:96px;background:${acento};color:${acento === '#fadd41' ? '#111' : '#fff'};font-weight:800;font-size:34px;letter-spacing:.08em;text-transform:uppercase;padding:14px 26px;border-radius:8px}
.caja{position:absolute;left:125px;right:125px;bottom:200px}
.titulo{background:#31b4e7;color:#fff;font-weight:800;font-size:44px;line-height:1.15;padding:24px 34px}
.texto{background:#fff;color:#111;padding:28px 34px 32px;font-weight:700;font-size:29px;line-height:1.38}
.fecha{display:flex;flex-direction:column;gap:6px;margin-bottom:18px}
.fecha b{font-weight:800;font-size:34px}
.fecha span{color:#31b4e7;font-weight:800}
ul{list-style:none;padding:0;margin-top:16px;display:flex;flex-wrap:wrap;gap:10px}
li{background:${acento};color:${acento === '#fadd41' ? '#111' : '#fff'};font-weight:800;font-size:25px;padding:8px 16px;border-radius:999px}
.cta{margin-top:20px;padding-top:18px;border-top:3px solid #eee;font-weight:800;font-size:26px}
.logo{position:absolute;right:70px;bottom:52px;width:120px;filter:brightness(0) invert(1);opacity:.9}
.credito{position:absolute;left:40px;bottom:30px;max-width:780px;color:rgba(255,255,255,.75);font-size:17px;font-weight:600;text-shadow:0 1px 3px #000}
</style></head><body>
<img class="foto" src="${uri(foto.archivo, path.join(SALIDA, 'fotos'))}" alt="">
<div class="sombra"></div>
<div class="temporada">Talleres de verano</div>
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
<div class="credito">Foto: ${esc(foto.credito)}</div>
</body></html>`;
}

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, t] of talleres.entries()) {
    if (!fs.existsSync(path.join(SALIDA, 'fotos', FOTOS[i].archivo))) { console.log('falta foto', i + 1); continue; }
    await pagina.setContent(html(t, i), { waitUntil: 'networkidle' });
    await pagina.evaluate(() => document.fonts.ready);
    const nombre = `${String(i + 1).padStart(2, '0')}-${slug(t.titulo)}${/enero/.test(t.subtitulo) ? '-enero' : ''}.png`;
    await pagina.screenshot({ path: path.join(SALIDA, nombre) });
    console.log(nombre);
  }
  await navegador.close();
})();
