// Genera dos posts verticales (1080x1920) de Monty, mascota finalista de Santiago 2027:
//  1. «Vota aquí»: Monty haciendo varios deportes + llamado a votar (spectrumpro.cl/monty).
//  2. «Mira el video»: invita a ver el video de Monty en YouTube.
// Uso: node posts-monty-video/generar.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname;
const WEB = path.resolve(DIR, '../sitio-web');
const img = f => 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, 'img', f)).toString('base64');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(WEB, 'assets/logo.svg')).toString('base64');

const ARCOIRIS = ['#f8384b', '#635cc7', '#00bc70', '#31b4e7', '#ffffff', '#e65ebe'];
const franja = `<div class="franja">${ARCOIRIS.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;

const base = `<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Inter,sans-serif}
.chip{position:absolute;top:84px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#111;color:#fff;font-weight:800;font-size:30px;letter-spacing:.12em;text-transform:uppercase;padding:14px 28px;border-radius:999px}
h1{font-family:'Archivo Black',sans-serif;font-weight:400;letter-spacing:-.03em;line-height:.95;text-align:center}
.franja{position:absolute;left:0;right:0;bottom:0;height:26px;display:flex}.franja i{flex:1}
.logo{position:absolute;left:50%;transform:translateX(-50%);bottom:64px;width:104px}
.st{position:absolute;filter:drop-shadow(0 12px 18px rgba(0,0,0,.22))}
</style>`;

// Post 1: Vota aquí, con Monty haciendo deportes.
const deportes = [
  // archivo, left, top, ancho, giro
  ['s62-0.png', 30, 545, 460, -5],      // básquetbol
  ['s62-1.png', 570, 560, 440, 6],      // pádel
  ['s62-2.png', 20, 975, 520, 4],       // pesas
  ['monty-cinta.png', 610, 900, 390, -5], // gimnasia rítmica
  ['s64-2.png', 50, 1330, 400, -4],     // ciclismo
  ['s62-3.png', 470, 1360, 560, 3],     // fútbol
];
const vota = `<!DOCTYPE html><html><head><meta charset="utf-8">${base}<style>
body{background:#fadd41}
.logo{filter:brightness(0);left:auto;right:44px;transform:none;width:84px;bottom:48px}
h1{position:absolute;top:190px;left:0;right:0;font-size:150px;color:#111}
.nombre{position:absolute;top:350px;left:50%;transform:translateX(-50%) rotate(-2deg);width:800px}
.cta{position:absolute;top:1768px;left:44px;right:160px;text-align:left}
.boton{display:inline-block;background:#111;color:#fff;font-family:'Archivo Black';font-size:96px;letter-spacing:-.02em;padding:26px 64px 30px;border-radius:999px;box-shadow:0 10px 0 #f8384b}
.url{font-weight:800;font-size:40px;color:#111;white-space:nowrap}
.url span{background:#fff;padding:6px 18px;border-radius:12px}
</style></head><body>
<div class="chip">Santiago 2027 · Olimpiadas Especiales</div>
<h1>¡Vota por</h1>
<img class="nombre" src="${img('monty-nombre.png')}">
${deportes.map(([f, x, y, w, r]) => `<img class="st" src="${img(f)}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg)">`).join('')}
<div class="cta"><p class="url"><span>spectrumpro.cl/monty</span> · link en la bio</p></div>
<img class="logo" src="${logo}">
${franja}
</body></html>`;

// Post 2: invita a ver el video en YouTube.
const video = `<!DOCTYPE html><html><head><meta charset="utf-8">${base}<style>
body{background:#635cc7}
h1{position:absolute;top:190px;left:0;right:0;font-size:132px;color:#fff}
h1 b{color:#fadd41;font-weight:400}
.sub{position:absolute;top:470px;left:0;right:0;text-align:center;color:#fff;font-weight:700;font-size:44px;line-height:1.25}
.pantalla{position:absolute;top:620px;left:60px;width:960px;height:540px;border-radius:36px;background:#fadd41;border:12px solid #fff;overflow:hidden;box-shadow:0 26px 50px rgba(0,0,0,.35)}
.pantalla .salto{position:absolute;left:36px;top:30px;height:470px}
.pantalla .nombre{position:absolute;right:40px;top:60px;width:470px}
.pantalla .rayas{position:absolute;left:0;right:0;bottom:0;height:22px;display:flex}.pantalla .rayas i{flex:1}
.play{position:absolute;left:50%;top:50%;transform:translate(-30%,-10%);width:190px;height:134px;background:#ff0033;border-radius:38px;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 26px rgba(0,0,0,.35)}
.play:after{content:'';border-left:62px solid #fff;border-top:38px solid transparent;border-bottom:38px solid transparent;margin-left:12px}
.barra{position:absolute;left:30px;right:30px;bottom:44px;height:10px;background:rgba(0,0,0,.18);border-radius:9px}.barra:before{content:'';position:absolute;left:0;top:0;bottom:0;width:38%;background:#ff0033;border-radius:9px}
.cta{position:absolute;top:1545px;left:0;right:0;text-align:center}
.boton{display:inline-block;background:#ff0033;color:#fff;font-family:'Archivo Black';font-size:80px;letter-spacing:-.02em;padding:26px 60px 30px;border-radius:999px;box-shadow:0 10px 0 #111}
.url{margin-top:34px;font-weight:800;font-size:42px;color:#fff}
.logo{filter:brightness(0) invert(1);left:auto;right:56px;transform:none;width:96px;bottom:52px}
</style></head><body>
<div class="chip" style="background:#fadd41;color:#111">Nuevo video · YouTube</div>
<h1>¡Monty <b>en acción!</b></h1>
<p class="sub">Mira a nuestro candidato a mascota<br>de Santiago 2027 en video</p>
<div class="pantalla">
  <img class="salto" src="${img('monty-salto.png')}">
  <img class="nombre" src="${img('monty-nombre.png')}">
  <div class="play"></div><div class="barra"></div>
  <div class="rayas">${ARCOIRIS.map(c => `<i style="background:${c}"></i>`).join('')}</div>
</div>
<img class="st" src="${img('s62-0.png')}" style="left:40px;top:1200px;width:260px;transform:rotate(-6deg)">
<img class="st" src="${img('s64-3.png')}" style="left:410px;top:1205px;width:255px;transform:rotate(3deg)">
<img class="st" src="${img('s64-2.png')}" style="left:760px;top:1205px;width:270px;transform:rotate(6deg)">
<div class="cta"><div class="boton">▶ VER EN YOUTUBE</div><p class="url">Canal SpectrumPro · link en la bio</p></div>
<img class="logo" src="${logo}">
${franja}
</body></html>`;


// Historia: espacio libre al centro para el sticker de link de Instagram.
// Zonas seguras: nada importante en los 250 px de arriba ni en los 300 px de abajo.
const historia = `<!DOCTYPE html><html><head><meta charset="utf-8">${base}<style>
body{background:#fadd41}
.chip{top:270px}
h1{position:absolute;top:350px;left:0;right:0;font-size:132px;color:#111}
.nombre{position:absolute;top:490px;left:50%;transform:translateX(-50%) rotate(-2deg);width:700px}
.toca{position:absolute;top:1170px;left:0;right:0;text-align:center;font-family:'Archivo Black';font-size:64px;color:#111;letter-spacing:-.02em}
.flecha{position:absolute;top:1255px;font-size:70px}
.logo{filter:brightness(0);left:50%;transform:translateX(-50%);width:92px;bottom:330px}
</style></head><body>
<div class="chip">Santiago 2027 · Olimpiadas Especiales</div>
<h1>¡Vota por</h1>
<img class="nombre" src="${img('monty-nombre.png')}">
<img class="st" src="${img('s62-0.png')}" style="left:30px;top:720px;width:340px;transform:rotate(-6deg)">
<img class="st" src="${img('s62-2.png')}" style="left:350px;top:790px;width:380px;transform:rotate(3deg)">
<img class="st" src="${img('s62-1.png')}" style="left:730px;top:730px;width:320px;transform:rotate(7deg)">
<p class="toca">¡Toca el link y vota!</p>
<span class="flecha" style="left:250px;transform:rotate(-15deg)">👇</span><span class="flecha" style="right:250px;transform:rotate(15deg)">👇</span>
<img class="st" src="${img('s64-2.png')}" style="left:12px;top:1420px;width:260px;transform:rotate(-5deg)">
<img class="st" src="${img('s62-3.png')}" style="left:730px;top:1440px;width:340px;transform:rotate(4deg)">
<img class="logo" src="${logo}">
${franja}
</body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [nombre, html] of [['post-monty-vota-aqui', vota], ['post-monty-video-youtube', video], ['historia-monty-vota', historia]]) {
    await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(DIR, nombre + '.png') });
    console.log(nombre + '.png');
  }
  await b.close();
})();
