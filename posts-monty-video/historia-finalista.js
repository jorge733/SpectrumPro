// Historia (1080x1920) «¡Monty es finalista!»: versión del post de finalistas con Monty en bicicleta
// y el llamado «¡Vota aquí!»; bajo el botón queda espacio libre para el sticker de link.
// Zonas seguras de historia: nada importante en los 250 px de arriba ni en los 300 px de abajo.
// Uso: node posts-monty-video/historia-finalista.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const img = f => 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, 'img', f)).toString('base64');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const AM = '#f8dd40', AZ = '#30b4e7', RO = '#e55dbe';
const FRANJA = ['#f6364b', '#8d5dc5', '#11b351', '#30b4e7', '#f8dd40', '#e55dbe'];

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-weight:800}
.logo{position:absolute;right:80px;top:256px;width:140px}
.chip{position:absolute;left:80px;top:280px;background:${AM};color:#111;font-size:40px;padding:16px 36px;border-radius:999px}
h1{position:absolute;left:80px;top:440px;font-size:116px;line-height:1.02;font-weight:900;letter-spacing:-1px}
h1 b{color:${AM};font-weight:900}
.nombre{position:absolute;left:70px;top:860px;width:400px;transform:rotate(-3deg)}
.txt{position:absolute;left:80px;top:1000px;width:470px;font-size:39px;line-height:1.3}
.txt b{color:${AZ}}
.monty{position:absolute;right:40px;top:860px;width:490px;transform:rotate(3deg);filter:drop-shadow(0 16px 26px rgba(0,0,0,.6))}
.cta{position:absolute;left:80px;right:80px;top:1400px;height:140px;background:${RO};border-radius:999px;display:flex;align-items:center;justify-content:center;gap:24px;font-size:78px;font-weight:900;box-shadow:0 10px 0 #a23a87}
.flecha{position:absolute;left:50%;top:1562px;transform:translateX(-50%);border-left:30px solid transparent;border-right:30px solid transparent;border-top:34px solid ${RO}}
.franja{position:absolute;left:0;right:0;bottom:0;height:20px;display:flex}.franja i{flex:1}
</style></head><body>
<div class="chip">¡Monty es finalista!</div>
<img class="logo" src="${logo}">
<h1>Seleccionados<br>entre los <b>5</b><br><b>primeros</b></h1>
<img class="nombre" src="${img('monty-nombre.png')}">
<p class="txt">Nuestra mascota para los <b>Juegos Mundiales de Olimpiadas Especiales Santiago 2027</b> sigue en carrera.</p>
<img class="monty" src="${img('s64-2.png')}">
<div class="cta">¡Vota aquí! <span>🗳️</span></div>
<i class="flecha"></i><!-- bajo la flecha: espacio para el sticker de link -->
<div class="franja">${FRANJA.map(c => `<i style="background:${c}"></i>`).join('')}</div>
</body></html>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(DIR, 'historia-monty-finalista-vota.png') }); console.log('historia-monty-finalista-vota.png');
  await b.close();
})();
