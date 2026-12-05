// Historia de Instagram (1080x1920) para promocionar con pauta los talleres de verano.
// Colores de la marca, letra parecida a la del logo (Bowlby One SC) y el logo a color.
// Zonas seguras de anuncios en historias: nada importante en los 250 px de arriba ni en los 340 px de abajo
// (ahí Instagram pone el perfil y el botón del anuncio).
// Uso: node generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const T = [   // taller, fechas, color (datos de sitio-web/sitio/contenido.js)
  ['Animación Digital', '11 al 19 dic', '#30b4e7'],
  ['Stop Motion', '11 al 19 dic', '#e55dbe'],
  ['Videojuegos', 'dic y ene', '#11b351'],
  ['Títeres de Navidad', '14 al 18 dic', '#f6364b'],
  ['Máscaras', '14 y 21 dic', '#f8dd40'],
  ['Universo Tolkien', '15 al 18 dic', '#30b4e7'],
  ['Cortometraje', '4 al 15 ene', '#e55dbe'],
  ['¡Y más!', 'mira todos', '#11b351'],
];
const html = (fondo) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;background:${fondo};font-family:Montserrat,sans-serif}
.franja{position:absolute;left:0;right:0;top:0;height:22px;display:flex}.franja i{flex:1}
.logo{position:absolute;left:60px;top:262px;width:190px;background:#fff;border-radius:30px;padding:20px}
.chip{position:absolute;right:70px;top:300px;background:#fff;color:#21221c;font-weight:800;font-size:34px;padding:14px 26px;border-radius:999px;transform:rotate(3deg)}
.titulo{position:absolute;left:60px;top:470px;font-family:'Bowlby One SC';color:#fff;line-height:.92}
.titulo .a{font-size:150px;display:block}.titulo .b{display:inline-block;font-size:118px;background:#f8dd40;color:#21221c;padding:6px 26px 2px;margin-top:10px;transform:rotate(-2deg)}
.grid{position:absolute;left:60px;right:60px;top:830px;display:grid;grid-template-columns:1fr 1fr;gap:18px}
.t{border-radius:28px;padding:22px 26px;height:142px;display:flex;flex-direction:column;justify-content:center;color:#fff}
.t b{font-family:'Bowlby One SC';font-weight:400;font-size:38px;line-height:1}.t span{font-weight:800;font-size:28px;margin-top:8px;opacity:.95}
.t.osc{color:#21221c}
.cta{position:absolute;left:60px;right:60px;top:1500px;background:#fff;border-radius:999px;height:130px;display:flex;align-items:center;justify-content:center;gap:22px;font-family:'Bowlby One SC';font-size:60px;color:#21221c;box-shadow:0 12px 0 #21221c}
.cta i{font-style:normal;background:#f6364b;color:#fff;border-radius:50%;width:76px;height:76px;display:flex;align-items:center;justify-content:center;font-size:44px}
.nota{position:absolute;left:0;right:0;top:1662px;text-align:center;color:#fff;font-weight:800;font-size:32px}
</style></head><body>
<div class="franja">${[fondo === '#8d5dc5' ? '#21221c' : '#8d5dc5', '#30b4e7', '#11b351', '#f8dd40', '#f6364b', '#e55dbe'].map(c => `<i style="background:${c}"></i>`).join('')}</div>
<img class="logo" src="${logo}">
<div class="chip">Diciembre y enero</div>
<div class="titulo"><span class="a">Talleres</span><span class="b">de verano</span></div>
<div class="grid">${T.map(([n, f, c]) => `<div class="t ${c === '#f8dd40' ? 'osc' : ''}" style="background:${c}"><b>${n}</b><span>${f}</span></div>`).join('')}</div>
<div class="cta">¡Inscríbete ya! <i>➜</i></div>
<div class="nota">Cupos limitados · Providencia</div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, fondo] of [['historia-talleres-verano-morado', '#8d5dc5'], ['historia-talleres-verano-grafito', '#21221c']]) {
    await p.setContent(html(fondo), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n);
  }
  await b.close();
})();
