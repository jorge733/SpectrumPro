// Historia de Instagram (1080x1920) para promocionar con pauta los talleres de verano.
// Colores de la marca, letra parecida a la del logo (Bowlby One SC) y el logo a color.
// Nada importante en los 250 px de arriba (perfil). El recuadro amarillo deja espacio libre para el sticker de link.
// Uso: node generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const T = [   // taller, fechas, color (datos de sitio-web/sitio/contenido.js)
  ['Animación Digital', '11 al 19 de diciembre', '#30b4e7'],
  ['Stop Motion', '11 al 19 de diciembre', '#e55dbe'],
  ['Videojuegos', 'diciembre y enero', '#11b351'],
  ['Corto de Navidad', '14 al 18 de diciembre', '#f6364b'],
  ['Máscaras', '14 y 21 de diciembre', '#f8dd40'],
  ['Universo Tolkien', '15 al 18 de diciembre', '#30b4e7'],
  ['Cortometraje', '4 al 15 de enero', '#e55dbe'],
  ['¡Y más!', 'mira todos', '#11b351'],
];
const html = (fondo) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;background:${fondo};font-family:Montserrat,sans-serif}
.franja{position:absolute;left:0;right:0;top:0;height:22px;display:flex}.franja i{flex:1}
.logo{position:absolute;left:64px;top:250px;width:240px}
.chip{position:absolute;right:70px;top:330px;background:#fff;color:#21221c;font-weight:800;font-size:34px;padding:14px 26px;border-radius:999px;transform:rotate(3deg)}
.titulo{position:absolute;left:60px;top:540px;font-family:'Bowlby One SC';color:#fff;line-height:.92}
.titulo .a{font-size:150px;display:block}.titulo .b{display:inline-block;font-size:118px;background:#f8dd40;color:#21221c;padding:6px 26px 2px;margin-top:10px;transform:rotate(-2deg)}
.grid{position:absolute;left:60px;right:60px;top:852px;display:grid;grid-template-columns:1fr 1fr;gap:18px}
.t{border-radius:28px;padding:22px 26px;height:128px;display:flex;flex-direction:column;justify-content:center;color:#fff}
.t b{font-family:'Bowlby One SC';font-weight:400;font-size:38px;line-height:1}.t span{font-weight:800;font-size:28px;margin-top:8px;opacity:.95}
.t.osc{color:#21221c}
.cta{position:absolute;left:60px;right:60px;top:1440px;height:325px;background:#f8dd40;border-radius:48px;display:flex;flex-direction:column;align-items:center;padding-top:34px}
.cta b{font-family:'Bowlby One SC';font-weight:400;font-size:96px;color:#21221c;line-height:1}
.cta .flecha{margin-top:14px;width:0;height:0;border-left:30px solid transparent;border-right:30px solid transparent;border-top:34px solid #21221c}
.nota{position:absolute;left:0;right:0;top:1786px;text-align:center;color:#fff;font-weight:800;font-size:32px}
</style></head><body>
<img class="logo" src="${logo}">
<div class="chip">Diciembre y enero</div>
<div class="titulo"><span class="a">Talleres</span><span class="b">de verano</span></div>
<div class="grid">${T.map(([n, f, c]) => `<div class="t ${c === '#f8dd40' ? 'osc' : ''}" style="background:${c}"><b>${n}</b><span>${f}</span></div>`).join('')}</div>
<div class="cta"><b>¡Inscríbete ya!</b><div class="flecha"></div></div><!-- abajo de la flecha queda espacio libre para el sticker de link -->
<div class="nota">Cupos limitados · Providencia</div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, fondo] of [['historia-talleres-verano', '#21221c']]) {
    await p.setContent(html(fondo), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n);
  }
  await b.close();
})();
