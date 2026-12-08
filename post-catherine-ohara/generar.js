// Homenaje a Catherine O'Hara a un año de su muerte (30 de enero de 2026), con la misma gráfica del post de John Lennon:
// papel crema, un objeto dibujado a mano con los colores de SpectrumPro (aquí, una máscara de la comedia), serif y logo.
// Sin su imagen, sin personajes ni fotogramas de sus películas o series.
// Salidas: post-catherine-ohara.png (1080x1350) e historia-personaje.png (1080x1920, espacio libre para el sticker de pregunta).
// Uso: node post-catherine-ohara/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const COL = ['#30b4e7', '#e55dbe', '#f6364b', '#f8dd40', '#11b351'];
const TINTA = '#1d1a16', PAPEL = '#f4efe4';
const mascara = (w) => `<svg width="${w}" viewBox="0 0 700 440" xmlns="http://www.w3.org/2000/svg">
<defs>
 <filter id="mano"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
 <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${COL.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>
</defs>
<g filter="url(#mano)">
 <g fill="none" stroke="${TINTA}" stroke-width="11" stroke-linecap="round">
  <path d="M122 110 Q60 150 90 210 Q115 260 50 300"/><path d="M578 110 Q640 150 610 210 Q585 260 650 300"/>
 </g>
 <path d="M120 100 Q350 10 580 100 Q600 270 470 370 Q350 450 230 370 Q100 270 120 100Z" fill="url(#g)" opacity=".88"/>
 <path d="M170 105 Q240 70 320 62" stroke="#fff" stroke-width="15" stroke-linecap="round" fill="none" opacity=".7"/>
 <g fill="${TINTA}">
  <path d="M195 205 Q255 140 315 205 Q255 178 195 205Z"/><path d="M385 205 Q445 140 505 205 Q445 178 385 205Z"/>
  <path d="M235 285 Q350 400 465 285 Q350 318 235 285Z"/>
 </g>
 <g fill="none" stroke="${TINTA}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
  <path d="M120 100 Q350 10 580 100 Q600 270 470 370 Q350 450 230 370 Q100 270 120 100Z"/>
  <path d="M200 150 Q250 120 300 140"/><path d="M400 140 Q450 120 500 150"/>
 </g>
</g></svg>`;
const franja = `<div style="display:flex;height:14px">${COL.map(c => `<div style="flex:1;background:${c}"></div>`).join('')}</div>`;
const cab = `<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Montserrat:wght@500;600;700&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{background:${PAPEL};color:${TINTA};font-family:Montserrat;overflow:hidden;position:relative}
.et{font-size:22px;font-weight:700;letter-spacing:.22em;text-transform:uppercase}.c{position:absolute;left:0;right:0;text-align:center}</style>`;
const post = `<!DOCTYPE html><html><head><meta charset="utf-8">${cab}</head><body style="width:1080px;height:1350px">
<div class="c et" style="top:96px">30 de enero · A un año · 1954 – 2026</div>
<div class="c" style="top:170px">${mascara(560)}</div>
<div class="c" style="top:560px;font-family:'DM Serif Display';font-size:112px;line-height:1">Catherine O’Hara</div>
<div class="c" style="top:700px;font-family:'DM Serif Display';font-style:italic;font-size:58px;color:#e5405a">Hacer reír también es un arte.</div>
<div class="c" style="top:810px;padding:0 140px;font-size:31px;font-weight:500;line-height:1.5">Comediante, actriz y voz de personajes animados. Improvisó, cantó y se transformó en mil personajes. Hoy la recordamos como nos gusta: riendo y creando.</div>
<div class="c" style="top:1040px;font-family:'DM Serif Display';font-size:64px">Gracias.</div>
<img src="${logo}" style="position:absolute;left:50%;transform:translateX(-50%);bottom:80px;width:120px">
<div style="position:absolute;left:0;right:0;bottom:0">${franja}</div>
</body></html>`;
const historia = `<!DOCTYPE html><html><head><meta charset="utf-8">${cab}</head><body style="width:1080px;height:1920px">
<div style="position:absolute;left:0;right:0;top:0">${franja}</div>
<div class="c et" style="top:290px">Catherine O’Hara · 1954 – 2026</div>
<div class="c" style="top:360px">${mascara(540)}</div>
<div class="c" style="top:740px;font-family:'DM Serif Display';font-size:96px;line-height:1.05">Si pudieras ser<br><span style="font-style:italic;color:#e5405a">cualquier personaje…</span></div>
<div class="c" style="top:1400px;font-size:34px;font-weight:600">Cuéntanos y compartimos sus respuestas 🎭</div>
<img src="${logo}" style="position:absolute;left:50%;transform:translateX(-50%);top:1490px;width:120px">
</body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [html, w, h, f] of [[post, 1080, 1350, 'post-catherine-ohara.png'], [historia, 1080, 1920, 'historia-personaje.png']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(DIR, f) }); await p.close();
  }
  await b.close(); console.log('ok');
})();
