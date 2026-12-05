// Genera las capas (1080x1920) del reel de recuento de fin de año, a partir de guion.json:
//  - foto-NN.png: casillero de ejemplo para cada foto (se usa si no hay fotos/NN.jpg)
//  - placa-NN.png / placa-amar.png: placas de texto como en el reel del Taller de Títeres
//  - intro, cifra-N, cierre-titulo, cierre-placa, logo: textos de apertura, cifras y cierre
// Tipografía: Bowlby One SC, la más parecida a la letra del logo (gruesa, de aberturas chicas). El logo va a color desde logo.svg.
// Uso: node capas.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'guion.json'), 'utf8'));
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const C = ['#30b4e7', '#e55dbe', '#11b351', '#f6364b', '#8d5dc5', '#f8dd40'];   // paleta de la marca
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const css = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;position:relative;font-family:'Bowlby One SC';overflow:hidden}
.grupo{position:absolute;top:1430px;left:50%;transform:translateX(calc(-50% - 32px));width:max-content;display:flex;flex-direction:column}
.fila{display:flex}.azul{background:#30b4e7;color:#fff;font-size:56px;height:138px;display:flex;align-items:center;padding:0 36px;letter-spacing:-1px}
.mag{background:#e55dbe;width:152px;height:138px}.amar{background:#f8dd40;height:136px;width:480px;margin-left:auto;margin-right:-64px;margin-top:2px}
.oculto{visibility:hidden}</style>`;
const placa = (texto, ver) => `<div class="grupo"><div class="fila ${ver === 'amar' ? 'oculto' : ''}"><div class="azul">${esc(texto)}</div><div class="mag"></div></div><div class="amar ${ver === 'azul' ? 'oculto' : ''}"></div></div>`;
const casillero = (f, i) => {
  const c = C[i % C.length], osc = c === '#f8dd40';
  return `<style>body{background:${c}}
  .rayas{position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.10) 0 40px,transparent 40px 80px)}
  .marco{position:absolute;left:90px;right:90px;top:170px;height:1180px;border:8px dashed ${osc ? '#21221c' : '#fff'};border-radius:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;color:${osc ? '#21221c' : '#fff'};text-align:center;padding:60px}
  .ico{width:220px;height:170px;border:14px solid currentColor;border-radius:28px;position:relative}
  .ico:before{content:'';position:absolute;left:50%;top:50%;width:70px;height:70px;border:14px solid currentColor;border-radius:50%;transform:translate(-50%,-50%)}
  .ico:after{content:'';position:absolute;left:30px;top:-38px;width:70px;height:30px;background:currentColor;border-radius:10px 10px 0 0}
  .num{font-size:132px;line-height:.9}.sug{font-family:Arial,sans-serif;font-weight:700;font-size:50px;line-height:1.2;max-width:760px}
  .dur{font-family:Arial,sans-serif;font-weight:700;font-size:32px;opacity:.85}
  .intro .marco{justify-content:flex-end;padding-bottom:110px}.intro .ico{display:none}
  .cierre .marco{justify-content:flex-start;padding-top:470px;gap:14px}.cierre .ico{display:none}.cierre .num{font-size:90px}.cierre .sug{font-size:38px}.cierre .dur{display:none}</style>
  <div class="rayas"></div><div class="${f.seccion}"><div class="marco"><div class="ico"></div><div class="num">FOTO ${String(f.n).padStart(2, '0')}</div>
  <div class="sug">${esc(f.sugerencia)}</div><div class="dur">${f.beats ? (f.beats * 60 / G.bpm).toFixed(1).replace('.', ',') + ' s en pantalla' : 'cierre del reel'} · vertical</div></div></div>`;
};
const capas = { 'placa-amar': placa('·', 'amar') };
G.fotos.forEach((f, i) => { capas[`foto-${String(f.n).padStart(2, '0')}`] = casillero(f, i); if (f.etiqueta) capas[`placa-${String(f.n).padStart(2, '0')}`] = placa(f.etiqueta, 'azul'); });
capas['intro'] = `<style>.chip{position:absolute;top:360px;left:50%;transform:translateX(-50%);background:#f8dd40;color:#21221c;font-size:48px;letter-spacing:6px;text-transform:uppercase;padding:18px 40px}
.anio{position:absolute;top:450px;left:0;right:0;text-align:center;color:#fff;font-size:300px;letter-spacing:-6px;line-height:1;text-shadow:0 12px 40px rgba(0,0,0,.45)}</style>
<div class="chip">${esc(G.intro.chip)}</div><div class="anio">${esc(G.intro.titulo)}</div>`;
capas['intro-placa'] = placa(G.intro.placa, 'azul');
G.cifras.forEach((c, i) => {
  const fondo = C[[3, 4, 0, 2][i % 4]], osc = fondo === '#f8dd40';
  capas[`cifra-${i + 1}`] = `<style>body{background:${fondo}}.rayas{position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.10) 0 40px,transparent 40px 80px)}
  .n{position:absolute;top:560px;left:0;right:0;text-align:center;color:${osc ? '#21221c' : '#fff'};font-size:${c.numero.length > 3 ? 270 : 340}px;letter-spacing:-4px;line-height:1}
  .t{position:absolute;top:1000px;left:0;right:0;text-align:center;color:${osc ? '#21221c' : '#fff'};font-size:${c.texto.length > 12 ? 74 : 100}px;letter-spacing:-1px;line-height:1.05;padding:0 60px}</style>
  <div class="rayas"></div><div class="n">${esc(c.numero)}</div><div class="t">${esc(c.texto)}</div>`;
});
capas['cierre-titulo'] = `<style>.t{position:absolute;top:330px;left:60px;right:60px;text-align:center;color:#fff;font-size:118px;letter-spacing:-2px;line-height:1.02;text-shadow:0 10px 36px rgba(0,0,0,.5)}</style><div class="t">${esc(G.cierre.titulo)}</div>`;
capas['cierre-placa'] = placa(G.cierre.placa, 'azul');
capas['logo'] = `<div style="position:absolute;left:50%;top:880px;transform:translateX(-50%);background:#fff;border-radius:44px;padding:44px;box-shadow:0 18px 50px rgba(0,0,0,.35)"><img src="${logo}" style="display:block;width:330px"></div>`;
capas['intro-logo'] = `<img src="${logo}" style="position:absolute;left:50%;top:150px;transform:translateX(-50%);width:150px;filter:drop-shadow(0 4px 14px rgba(0,0,0,.4))">`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of Object.entries(capas)) {
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8">${css}</head><body>${h}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, n + '.png'), omitBackground: true });
  }
  await b.close(); console.log(Object.keys(capas).length, 'capas');
})();
