// Reel 9:16 (16,25 s) del Taller de Videojuegos, negro + celeste: un personaje pixel art recorre un nivel y junta monedas
// (suben los puntos) mientras pasan los textos. Termina con los dos grupos, el profe y la inscripción.
// Sin destellos. Uso: node reel.js carpeta [cuadros]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const { CE, logo, sprite, moneda, G2, FUENTES } = require('./comun');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, V = 1.2, DUR = 19.5 / V;   // V: velocidad (1,2 = un 20 % más rápido)
const S = [[0, 2.8], [2.8, 5.2], [5.2, 7.6], [7.6, 10.4], [10.4, 14.2], [14.2, 16.4], [16.4, 99]];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">${FUENTES}<style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-weight:900}
#grid{position:absolute;inset:-60px;background-image:linear-gradient(rgba(48,180,231,.10) 2px,transparent 2px),linear-gradient(90deg,rgba(48,180,231,.10) 2px,transparent 2px);background-size:60px 60px}
#logo{position:absolute;left:60px;top:230px;width:120px;filter:brightness(0) invert(1)}
#score{position:absolute;right:60px;top:250px;font-family:"Press Start 2P";font-size:26px;color:${CE};text-align:right;line-height:1.6}
#score b{color:#fff;font-weight:400}
.s{position:absolute;left:70px;right:70px;top:460px;opacity:0}
.big{font-size:96px;line-height:1.05;letter-spacing:-1px}.big b{color:${CE}}
.tag{display:inline-block;margin-top:40px;border:4px solid ${CE};color:${CE};font-family:"Press Start 2P";font-size:30px;padding:20px 26px;font-weight:400;box-shadow:8px 8px 0 ${CE}}
.vj{font-family:"Bowlby One SC";font-size:132px;color:${CE};line-height:1;margin-top:8px;font-weight:400}
.pill{display:inline-block;background:${CE};color:#000;font-size:47px;white-space:nowrap;padding:12px 26px;margin-top:34px}
.g{border:5px solid ${CE};padding:28px 34px;box-shadow:12px 12px 0 ${CE};margin-bottom:44px}
.g h3{font-family:"Press Start 2P";font-size:26px;color:${CE};font-weight:400}.g p{font-size:62px;margin-top:18px;line-height:1.05}.g small{display:block;font-size:46px;font-weight:700;margin-top:12px}
.mid{font-size:42px;font-weight:700;color:rgba(255,255,255,.9)}
#dibujo{position:absolute;right:90px;top:660px}
#nivel{position:absolute;left:0;right:0;top:1400px;height:70px}
.bl{position:absolute;top:0;width:90px;height:70px;background:${CE};border:5px solid #000}
#pj{position:absolute;top:1204px}.mon{position:absolute;top:1080px}
#pop{position:absolute;font-family:"Press Start 2P";font-size:28px;color:#fff;opacity:0}
#cierre{text-align:center;left:0;right:0;top:380px}#cierre img{width:280px;filter:brightness(0) invert(1)}
#cierre .cta{display:inline-block;margin-top:50px;background:${CE};color:#000;font-size:84px;padding:24px 60px;box-shadow:0 12px 0 #1b7ea6}
#cierre p{margin-top:44px;font-size:48px;font-weight:800}#cierre p small{display:block;font-size:42px;color:${CE};margin-top:14px}
#press{font-family:"Press Start 2P";font-size:30px;color:#fff;margin-top:46px;font-weight:400}
</style></head><body><div id="grid"></div>
<img id="logo" src="${logo}"><div id="score">SCORE<br><b>000000</b></div>
<div class="s" id="s0"><div class="big">¿Y si creas<br><b>tu propio</b><br>videojuego?</div></div>
<div class="s" id="s1"><div class="big">Lo <b>programas</b><br>tú.</div><div class="tag">CONSTRUCT 3</div></div>
<div class="s" id="s2"><div class="big">Lo <b>dibujas</b><br>tú.</div><div class="tag">ASEPRITE</div></div>
<div class="s" id="s3"><div class="big" style="font-size:64px">Taller de</div><div class="vj">Videojuegos</div><div class="pill">Para jóvenes neurodivergentes</div></div>
<div class="s" id="s4" style="top:430px"><div id="g0" style="display:inline-block;background:${CE};color:#000;font-size:54px;padding:16px 28px;margin-bottom:50px">¡El primer grupo se llenó!</div><div class="g" id="g1"><h3>NUEVO GRUPO · TARDE</h3><p>${G2.f}</p><small>${G2.h}</small></div><div class="mid">Lunes, miércoles y viernes · Providencia</div></div>
<div class="s" id="s5"><div class="big"><b>4 sesiones</b><br>intensivas.</div><div class="mid" style="margin-top:34px;font-size:48px;line-height:1.3">Cada joven crea <b style="color:${CE}">su propio juego</b>.<br>Profe: Bruno Díaz,<br>diseñador de videojuegos.</div></div>
<div class="s" id="cierre"><img src="${logo}"><br><div class="cta">¡Inscríbete!</div><p>Link en la bio<small>WhatsApp +56 9 9638 9673</small></p><div id="press">PRESS START ▶</div></div>
<div id="dibujo"></div>
<div id="nivel">${Array.from({ length: 13 }, (_, i) => `<div class="bl" style="left:${i * 90 - 30}px"></div>`).join('')}</div>
<div class="mon" id="m0">${moneda(12)}</div><div class="mon" id="m1">${moneda(12)}</div><div class="mon" id="m2">${moneda(12)}</div>
<div id="pj"></div><div id="pop">+100</div>
<script>
const SPR=[${JSON.stringify(sprite(14, 0))},${JSON.stringify(sprite(14, 1))}];
const BIG=${JSON.stringify(sprite(26, 0))};
const S=${JSON.stringify(S)}, P=6.5, CU=[.35,.55,.75];
const $=id=>document.getElementById(id);
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const X=u=>-180+1260*u;
CU.forEach((u,i)=>{$('m'+i).style.left=(X(u)+84-36)+'px'});
$('dibujo').innerHTML=BIG;
window.render=function(t){
  // escenas
  S.forEach(([a,b],i)=>{const e=i<6?$('s'+i):$('cierre'); const f=sm(a,a+.3,t)*(1-sm(b-.25,b,t)); e.style.opacity=f; e.style.transform='translateY('+(30*(1-sm(a,a+.3,t)))+'px)';});
  $('g0').style.transform='translateX('+(-1200*(1-sm(10.4,10.9,t)))+'px)'; $('g1').style.transform='translateX('+(1200*(1-sm(10.7,11.2,t)))+'px)';
  $('press').style.opacity=.55+.45*Math.cos(t*Math.PI*2);
  // sprite grande dibujándose pixel a pixel (fila por fila) en «Lo dibujas tú»
  const d=$('dibujo'), rects=d.querySelectorAll('rect'), n=Math.floor(rects.length*sm(5.5,7.0,t));
  rects.forEach((r,i)=>r.style.opacity=i<n?1:0); d.style.opacity=t>=5.2&&t<7.6?(1-sm(7.35,7.6,t)):0;
  // personaje en el nivel
  const L=Math.floor(t/P), u=(t%P)/P, x=X(u); let y=0;
  CU.forEach((c,i)=>{const tc=c*P, dt=(t%P)-tc; if(Math.abs(dt)<.28){y=-(1-(dt/.28)**2)*150;} $('m'+i).style.opacity=(t%P)<tc?1:0;});
  const pj=$('pj'); pj.innerHTML=SPR[y<0?1:Math.floor(t*8)%2]; pj.style.left=x+'px'; pj.style.transform='translateY('+y+'px)';
  // puntaje y «+100»
  let pts=0, last=-1; for(let l=0;l<=L;l++) CU.forEach(c=>{const tc=l*P+c*P; if(t>=tc){pts+=100; last=tc;}});
  $('score').querySelector('b').textContent=String(pts).padStart(6,'0');
  const pop=$('pop'), dp=t-last; pop.style.opacity=last>=0&&dp<.6&&t<16.2?1-dp/.6:0; pop.style.left=(X(((last%P)/P))+60)+'px'; pop.style.top=(1040-dp*120)+'px';
  [0,1,2].forEach(i=>$('m'+i).style.transform='translateY('+(Math.sin(t*4+i)*8)+'px)');
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  for (let k = 0; k < DUR * FPS; k++) { if (solo && !solo.includes(k)) continue;
    await p.evaluate(t => render(t), k / FPS * V); await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png') }); }
  await b.close(); console.log(DUR, 's');
})();
