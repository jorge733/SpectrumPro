// Historia IG (1080x1920) «¡Mira dónde aparecimos!»: captura del perfil del Centro Cultural La Moneda con nuestro post
// de la Muestra audiovisual marcado con un círculo a mano, una flecha y el post ampliado. Sin logo del CCLM (solo mención).
// Los nombres de seguidores de la captura van difuminados.  Uso: node historia-cclm/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const cap = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'captura-perfil-cclm.jpg')).toString('base64');
// captura 590x1280: recorte y 160–1132 (perfil + primera fila); nuestro post en x 197–393, y 868–1128
const ESC = 560 / 590, Y0 = 160, CX = 50, CY = 565;
const post = { x: CX + 197 * ESC, y: CY + (868 - Y0) * ESC, w: 196 * ESC, h: 260 * ESC };
const AM = '#f8dd40';
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Permanent+Marker&family=Montserrat:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:#14141f;color:#fff;overflow:hidden;position:relative;font-family:Montserrat}</style></head><body>
<img src="${logo}" style="position:absolute;left:70px;top:150px;width:110px;filter:brightness(0) invert(1)">
<div style="position:absolute;left:70px;right:60px;top:270px;font-family:'Archivo Black';font-size:100px;line-height:.98">¡Mira dónde<br><span style="color:${AM}">aparecimos!</span> 👀</div>
<div style="position:absolute;left:72px;top:482px;font-size:40px;font-weight:700;color:#ffffffd9">Estamos en el feed del <b style="color:#fff">@ccplm</b></div>
<div style="position:absolute;left:${CX}px;top:${CY}px;width:560px;height:${Math.round((1132 - Y0) * ESC)}px;overflow:hidden;border-radius:28px;box-shadow:0 24px 50px rgba(0,0,0,.55);transform:rotate(-2deg);transform-origin:${post.x - CX}px ${post.y - CY}px">
  <img src="${cap}" style="position:absolute;left:0;top:${-Y0 * ESC}px;width:560px">
  <div style="position:absolute;left:0;right:0;top:${(640 - Y0) * ESC}px;height:${70 * ESC}px;backdrop-filter:blur(9px);background:rgba(255,255,255,.35)"></div></div>
<svg width="1080" height="1920" style="position:absolute;inset:0;overflow:visible">
  <path d="M ${post.x - 22} ${post.y + 40} C ${post.x - 40} ${post.y - 40}, ${post.x + post.w + 40} ${post.y - 50}, ${post.x + post.w + 26} ${post.y + post.h / 2}
           S ${post.x - 10} ${post.y + post.h + 60}, ${post.x - 28} ${post.y + post.h / 2 - 10} S ${post.x + 30} ${post.y - 34}, ${post.x + 90} ${post.y - 26}"
        fill="none" stroke="${AM}" stroke-width="11" stroke-linecap="round"/>
  <path d="M ${post.x + post.w + 36} ${post.y + 60} Q 640 ${post.y - 20} 690 1075" fill="none" stroke="${AM}" stroke-width="10" stroke-linecap="round"/>
  <path d="M 656 1092 L 692 1070 L 704 1112" fill="none" stroke="${AM}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
<div style="position:absolute;left:700px;top:600px;width:330px;height:438px;background:#fff;padding:10px;transform:rotate(4deg);box-shadow:0 20px 40px rgba(0,0,0,.6)">
  <div style="width:100%;height:100%;background:url('${cap}') no-repeat;background-size:${590 * 310 / 196}px auto;background-position:${-197 * 310 / 196}px ${-868 * 310 / 196}px"></div></div>
<div style="position:absolute;left:722px;top:1085px;font-family:'Permanent Marker';font-size:38px;color:${AM};transform:rotate(-4deg)">¡Somos nosotros!</div>
<div style="position:absolute;left:60px;right:60px;top:1505px;background:${AM};color:#14141f;border-radius:30px;padding:18px 30px 20px;text-align:center">
  <div style="font-family:'Archivo Black';font-size:48px;line-height:1.05">Muestra audiovisual</div>
  <div style="font-weight:800;font-size:34px;margin-top:6px">Viernes 11 de diciembre · 11:00 hrs</div>
  <div style="font-weight:700;font-size:30px;margin-top:2px">Centro Cultural La Moneda</div></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  console.log(JSON.stringify(post), await p.evaluate(() => [...document.querySelectorAll('body>div')].map(d => Math.round(d.getBoundingClientRect().bottom)).join(' ')));
  await p.screenshot({ path: path.join(DIR, 'historia-mira-donde-aparecimos.png') }); await b.close();
})();
