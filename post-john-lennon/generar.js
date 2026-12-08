// Homenaje a John Lennon (8 de diciembre, 1940–1980) sin usar su imagen: lentes redondos dibujados a mano
// con los colores de SpectrumPro reflejados en los cristales, tipografía y logo. Sin letras de canciones ni fotos.
// Salidas: post-john-lennon.png (1080x1350) e historia-imagina.png (1080x1920, con espacio libre al medio para el sticker de pregunta).
// Uso: node post-john-lennon/generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const COL = ['#30b4e7', '#e55dbe', '#f6364b', '#f8dd40', '#11b351'];
const TINTA = '#1d1a16', PAPEL = '#f4efe4';
// lentes: dos círculos, puente, patillas; trazo con temblor de lápiz
const lentes = (w) => `<svg width="${w}" viewBox="0 0 900 360" xmlns="http://www.w3.org/2000/svg">
<defs>
 <filter id="mano"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
 <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">${COL.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>
 <linearGradient id="g2" x1="1" y1="0" x2="0" y2="1">${COL.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>
</defs>
<g filter="url(#mano)">
 <circle cx="255" cy="190" r="140" fill="url(#g1)" opacity=".85"/>
 <circle cx="645" cy="190" r="140" fill="url(#g2)" opacity=".85"/>
 <path d="M180 120 Q215 85 260 82" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity=".75"/>
 <path d="M570 120 Q605 85 650 82" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity=".75"/>
 <g fill="none" stroke="${TINTA}" stroke-width="13" stroke-linecap="round">
  <circle cx="255" cy="190" r="140"/><circle cx="645" cy="190" r="140"/>
  <path d="M393 165 Q450 120 507 165"/>
  <path d="M117 160 Q60 140 18 150"/><path d="M783 160 Q840 140 882 150"/>
 </g>
</g></svg>`;
const franja = `<div style="display:flex;height:14px">${COL.map(c => `<div style="flex:1;background:${c}"></div>`).join('')}</div>`;
const cab = `<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Montserrat:wght@500;600;700&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{background:${PAPEL};color:${TINTA};font-family:Montserrat;overflow:hidden;position:relative}
.et{font-size:22px;font-weight:700;letter-spacing:.22em;text-transform:uppercase}.c{position:absolute;left:0;right:0;text-align:center}</style>`;
const post = `<!DOCTYPE html><html><head><meta charset="utf-8">${cab}</head><body style="width:1080px;height:1350px">
<div class="c et" style="top:96px">8 de diciembre · 1940 – 1980</div>
<div class="c" style="top:190px">${lentes(820)}</div>
<div class="c" style="top:560px;font-family:'DM Serif Display';font-size:120px;line-height:1">John Lennon</div>
<div class="c" style="top:705px;font-family:'DM Serif Display';font-style:italic;font-size:58px;color:#e5405a">Antes de la música, dibujaba.</div>
<div class="c" style="top:815px;padding:0 150px;font-size:31px;font-weight:500;line-height:1.5">Estudió arte en Liverpool y nunca dejó de hacer dibujos y caricaturas. Hoy lo recordamos como nos gusta: imaginando y creando.</div>
<div class="c" style="top:1030px;font-family:'DM Serif Display';font-size:64px;letter-spacing:.02em">Imagina.</div>
<img src="${logo}" style="position:absolute;left:50%;transform:translateX(-50%);bottom:80px;width:120px">
<div style="position:absolute;left:0;right:0;bottom:0">${franja}</div>
</body></html>`;
const historia = `<!DOCTYPE html><html><head><meta charset="utf-8">${cab}</head><body style="width:1080px;height:1920px">
<div style="position:absolute;left:0;right:0;top:0">${franja}</div>
<div class="c et" style="top:290px">John Lennon · 1940 – 1980</div>
<div class="c" style="top:370px">${lentes(760)}</div>
<div class="c" style="top:720px;font-family:'DM Serif Display';font-size:118px;line-height:1.02">Imagina<br><span style="font-style:italic;color:#e5405a">un mundo donde…</span></div>
<div class="c" style="top:1400px;font-size:34px;font-weight:600">Cuéntanos y compartimos sus respuestas ✍️</div>
<img src="${logo}" style="position:absolute;left:50%;transform:translateX(-50%);top:1490px;width:120px">
</body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [html, w, h, f] of [[post, 1080, 1350, 'post-john-lennon.png'], [historia, 1080, 1920, 'historia-imagina.png']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(DIR, f) }); await p.close();
  }
  await b.close(); console.log('ok');
})();
