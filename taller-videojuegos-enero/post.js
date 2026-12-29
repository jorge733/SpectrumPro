// Post 4:5 (1080x1350) del Taller de Videojuegos, negro + celeste. Uso: node post.js → post-videojuegos.png
const path = require('path'); const { chromium } = require('playwright');
const { CE, logo, sprite, moneda, G2, FUENTES } = require('./comun');
const bloques = Array.from({ length: 12 }, (_, i) => `<div class="bl" style="left:${i * 90}px"></div>`).join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">${FUENTES}<style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-weight:800}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(48,180,231,.09) 2px,transparent 2px),linear-gradient(90deg,rgba(48,180,231,.09) 2px,transparent 2px);background-size:45px 45px}
.logo{position:absolute;left:70px;top:64px;width:120px;filter:brightness(0) invert(1)}
.chip{position:absolute;right:70px;top:80px;border:3px solid ${CE};color:${CE};font-family:"Press Start 2P";font-size:20px;padding:16px 22px;letter-spacing:1px}
h1{position:absolute;left:70px;top:230px;line-height:1}h1 .a{display:block;font-size:56px;font-weight:900}
h1 .b{display:block;font-family:"Bowlby One SC";font-size:118px;color:${CE};margin-top:6px;letter-spacing:-1px}
.para{position:absolute;left:70px;top:420px;font-size:44px;font-weight:900}.para span{background:${CE};color:#000;padding:4px 16px}
.spr{position:absolute;right:90px;top:476px}.mon{position:absolute;right:300px;top:520px}
.desc{position:absolute;left:70px;top:510px;width:640px;font-size:30px;line-height:1.35;font-weight:700;color:rgba(255,255,255,.9)}.desc b{color:${CE}}
.gr{position:absolute;left:70px;right:70px;top:800px;}
.lleno{position:absolute;right:-14px;top:-34px;background:#fff;color:#000;font-size:28px;font-weight:900;padding:10px 20px;transform:rotate(3deg)}
.g{border:4px solid ${CE};padding:22px 26px;box-shadow:10px 10px 0 ${CE}}.g h3{font-family:"Press Start 2P";font-size:18px;color:${CE};line-height:1.6;font-weight:400}
.g p{font-size:31px;white-space:nowrap;font-weight:900;margin-top:12px;line-height:1.15}.g small{display:block;font-size:28px;font-weight:700;margin-top:10px;color:rgba(255,255,255,.88)}
.dias{position:absolute;left:70px;right:70px;top:1032px;font-size:30px;font-weight:700;color:rgba(255,255,255,.88)}.dias b{color:#fff}
.cta{position:absolute;left:70px;right:70px;top:1100px;height:108px;background:${CE};color:#000;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:900;box-shadow:0 10px 0 #1b7ea6}
.cta small{font-size:30px;font-weight:800;margin-left:20px}
.bl{position:absolute;bottom:0;width:90px;height:45px;background:${CE};border:4px solid #000}
</style></head><body><div class="grid"></div>
<img class="logo" src="${logo}"><div class="chip">NUEVO TALLER</div>
<h1><span class="a">Taller de</span><span class="b">Videojuegos</span></h1>
<div class="para"><span>Para jóvenes neurodivergentes</span></div>
<div class="desc">4 sesiones intensivas para crear <b>tu propio juego</b>: lo programas en <b>Construct 3</b> y lo dibujas en <b>Aseprite</b>, con un estilo visual único.<div style='margin-top:18px'>Profesor: <b>Bruno Díaz</b>, diseñador de videojuegos.</div></div>
<div class="mon">${moneda(9)}</div><div class="spr">${sprite(16)}</div>
<div class="gr"><div class="g" style="position:relative"><div class="lleno">¡El primer grupo se llenó!</div><h3>NUEVO GRUPO · TARDE</h3><p style="font-size:44px">${G2.f}</p><small>${G2.h} · lunes, miércoles y viernes</small></div></div>
<div class="dias"><b>Providencia</b> · Quedan pocos cupos</div>
<div class="cta">¡Inscríbete!<small>link en la bio</small></div>${bloques}
</body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'post-videojuegos.png') }); await b.close(); })();
