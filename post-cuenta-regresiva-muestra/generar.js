// Posts 4:5 (1080x1350) de cuenta regresiva a la Muestra audiovisual (viernes 11/DIC, 11:00, Centro Cultural La Moneda),
// con el afiche oficial y un mensaje que celebra a la primera productora audiovisual neurodivergente de Chile.
// Genera una pieza por día: faltan 4, 3, 2, 1 y ¡hoy!.  Uso: node post-cuenta-regresiva-muestra/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const afiche = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'afiche-muestra.jpg')).toString('base64');
const ROJO = '#f5364b', COL = ['#30b4e7', '#f8dd40', '#11b351', '#ffffff', '#8d5dc5', '#ffb3c0'];
let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
const libre = (x, y) => !(y > 920 && y < 1260) && !(x > 600 && y > 170 && y < 770) && !(x > 30 && x < 620 && y > 110 && y < 920);
const confeti = Array.from({ length: 260 }, () => [rnd() * 1080, rnd() * 1350, 10 + rnd() * 14, rnd(), rnd()]).filter(([x, y]) => libre(x, y)).map(([x, y, w, c, g]) => {
  return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(w * .45).toFixed(0)}" rx="3" fill="${COL[Math.floor(c * COL.length)]}" opacity=".9" transform="rotate(${(g * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join('');
const DIAS = [['4', 'Faltan', 'días'], ['3', 'Faltan', 'días'], ['2', 'Faltan', 'días'], ['1', 'Falta', 'día'], ['hoy', '¡Es', 'hoy!']];
const html = ([n, a, b]) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;background:${ROJO};color:#fff;overflow:hidden;position:relative;font-family:Fredoka}</style></head><body>
<svg width="1080" height="1350" style="position:absolute;inset:0">${confeti}</svg>
<div style="position:absolute;left:60px;top:150px;width:520px;height:736px;transform:rotate(-4deg);box-shadow:0 26px 50px rgba(80,0,10,.45);border:10px solid #fff;background:url('${afiche}') center/cover"></div>
<div style="position:absolute;left:600px;right:30px;top:${n === 'hoy' ? 280 : 200}px;text-align:center">
 <div style="display:inline-block;background:#fff;color:${ROJO};font-weight:700;font-size:30px;letter-spacing:.12em;padding:8px 26px;border-radius:999px;margin-bottom:${n === 'hoy' ? 40 : 10}px">CUENTA REGRESIVA</div>
 ${n === 'hoy'
   ? `<div style="font-weight:700;font-size:150px;line-height:.95;text-shadow:0 10px 0 rgba(120,0,20,.3)">¡ES<br>HOY!</div>`
   : `<div style="font-weight:600;font-size:66px;line-height:1">${a}</div>
      <div style="font-weight:700;font-size:400px;line-height:.85;text-shadow:0 12px 0 rgba(120,0,20,.3)">${n}</div>
      <div style="font-weight:600;font-size:80px;line-height:1">${b}</div>`}
</div>
<div style="position:absolute;left:60px;right:60px;top:975px;text-align:center;font-weight:700;font-size:52px;line-height:1.12;text-shadow:0 5px 0 rgba(120,0,20,.25)">
 ¡Celebramos a la primera productora audiovisual neurodivergente de Chile!</div>
<div style="position:absolute;left:0;right:0;top:1170px;text-align:center"><span style="display:inline-block;background:#fff;color:${ROJO};font-weight:700;font-size:36px;padding:16px 38px;border-radius:999px;box-shadow:0 10px 20px rgba(80,0,10,.3)">Viernes 11/DIC · 11:00 hrs · Centro Cultural La Moneda</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const d of DIAS) {
    await p.setContent(html(d), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    console.log(d[0], await p.evaluate(() => [...document.querySelectorAll('body>div')].map(e => Math.round(e.getBoundingClientRect().right) + '/' + Math.round(e.getBoundingClientRect().bottom)).join(' ')));
    await p.screenshot({ path: path.join(DIR, `cuenta-regresiva-${d[0] === 'hoy' ? 'hoy' : 'faltan-' + d[0]}.png`) });
  }
  await b.close();
})();
