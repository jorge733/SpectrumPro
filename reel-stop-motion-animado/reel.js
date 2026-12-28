// Reel «Esto no se grabó» (20 s, 1080x1920): animación original en estilo stop motion (se mueve a 12 cuadros por
// segundo, con un leve temblor por cuadro, como las fotos reales) de Pipiripiolo, el dibujo de la web de Spectrum, como recorte de papel sobre una mesa, con un contador de fotos.
// Remata con las barras Spectrum del Taller de Stop Motion de enero y un cierre con logo e inscripción.
// Sin destellos ni parpadeos fuertes. Uso: node reel.js carpeta [cuadros,separados,por,coma]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, DUR = 20;
const pipi = 'data:image/webp;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/sitio/img/ta-pipiripiolo.webp')).toString('base64');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#111;font-family:Montserrat,sans-serif;color:#fff}
#set{position:absolute;inset:0}
#muro{position:absolute;inset:0;background:radial-gradient(ellipse 70% 55% at 50% 58%,#3a3b33 0%,#24251f 55%,#141510 100%)}
#mesa{position:absolute;left:-60px;right:-60px;top:1430px;bottom:0;background:linear-gradient(#e0a86e,#c98d52 30%,#a8703c)}
#mesa:after{content:"";position:absolute;left:0;right:0;top:0;height:14px;background:rgba(255,255,255,.18)}
#sombra{position:absolute;width:420px;height:54px;border-radius:50%;background:rgba(0,0,0,.35);top:1446px}
#mono{position:absolute;width:560px;height:577px;top:893px;transform-origin:50% 95%}
#mono img{width:100%;height:100%;filter:drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(10px 14px 6px rgba(0,0,0,.45))}
#cam{position:absolute;left:-30px;top:1190px;width:260px;transform:rotate(-4deg)}
#logo{position:absolute;left:60px;top:230px;width:120px}
#cont{position:absolute;right:60px;top:250px;background:rgba(0,0,0,.55);border:3px solid #f8dd40;border-radius:999px;padding:12px 28px;font-weight:900;font-size:38px;letter-spacing:.06em;color:#f8dd40;font-variant-numeric:tabular-nums}
#cont i{font-style:normal;color:#fff;font-size:26px;margin-right:10px;letter-spacing:.1em}
.txt{position:absolute;left:70px;right:70px;top:470px;font-weight:900;font-size:84px;line-height:1.08;letter-spacing:-1px;text-shadow:0 6px 0 rgba(0,0,0,.45);opacity:0}
.txt b{color:#f8dd40}.txt em{font-style:normal;color:#e55dbe}
#barras{position:absolute;left:70px;top:470px;display:flex;flex-direction:column;width:max-content}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-family:"Bowlby One SC";font-size:64px;line-height:1;height:112px;display:flex;align-items:center;padding:12px 34px 0}
.mag{background:#e050b6;width:112px}.amar{background:#f5d637;color:#1d1a16;font-weight:800;font-size:46px;height:90px;display:flex;align-items:center;padding:0 30px;margin-left:auto;margin-right:-30px}
.blan{background:#fff;color:#1d1a16;font-weight:800;font-size:44px;height:92px;display:flex;align-items:center;padding:0 30px;margin-top:22px;width:max-content}
#cierre{position:absolute;left:0;right:0;top:220px;text-align:center;opacity:0}
#cierre img{width:250px}#cierre .pill{display:inline-block;margin-top:40px;background:#e55dbe;color:#fff;font-weight:900;font-size:80px;padding:26px 64px;border-radius:999px;box-shadow:0 10px 0 #a23a87}
#cierre p{margin-top:30px;font-weight:800;font-size:46px}#cierre p small{display:block;color:#f8dd40;font-size:40px;margin-top:14px}
#franja{position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(90deg,#f6364b 0 16.6%,#f8dd40 0 33.3%,#11b351 0 50%,#30b4e7 0 66.6%,#8d5dc5 0 83.3%,#e55dbe 0)}
</style></head><body>
<div id="set"><div id="muro"></div><div id="mesa"></div><div id="cam"></div><div id="sombra"></div><div id="mono"><img src="${pipi}"></div></div>
<img id="logo" src="${logo}"><div id="cont"><i>FOTO</i><span>001</span></div>
<div class="txt" id="t0">Esto <b>no</b><br>se grabó.</div>
<div class="txt" id="t1">Son <b>fotos.</b><br>Muchas fotos.</div>
<div class="txt" id="t2">Mueves la figura<br><b>un poquito</b>…<br>y foto.</div>
<div class="txt" id="t3"><b>12 fotos</b> =<br>1 segundo de<br>animación.</div>
<div id="barras"><div class="fila" id="b1"><div class="roja">Taller de Stop Motion</div><div class="mag"></div></div>
<div class="amar" id="b2">4, 5, 11 y 12 de enero</div><div class="blan" id="b3">Lunes y martes · 10:00 a 12:00</div></div>
<div id="cierre"><img src="${logo}"><br><div class="pill">¡Inscríbete!</div><p>Link en la bio<small>WhatsApp +56 9 9638 9673</small></p></div>
<div id="franja"></div>
<script>
const NA='#ff8a1f';
const cam=\`<svg viewBox="0 0 220 240"><path d="M110 128L52 236M110 128l58 108M110 128v108" stroke="#9a9a9a" stroke-width="10" stroke-linecap="round"/>
<rect x="30" y="40" width="160" height="96" rx="16" fill="#8d5dc5"/><rect x="60" y="22" width="56" height="26" rx="8" fill="#8d5dc5"/>
<circle cx="110" cy="88" r="34" fill="#111"/><circle cx="110" cy="88" r="20" fill="#30b4e7"/><circle cx="102" cy="80" r="6" fill="#fff" opacity=".8"/><circle id="rec" cx="168" cy="60" r="8" fill="#f6364b"/></svg>\`;
document.getElementById('cam').innerHTML=cam;
function brazo(x,y,ang,len){const r=ang*Math.PI/180, ex=x+Math.sin(r)*len, ey=y+Math.cos(r)*len, mx=x+Math.sin(r)*len*.5+ (ang>0?6:-6), my=y+Math.cos(r)*len*.5;
  return '<path d="M'+x+' '+y+'Q'+mx+' '+my+' '+ex+' '+ey+'" stroke="'+NA+'" stroke-width="16" fill="none" stroke-linecap="round"/>';}
function mono(o){ // o: {ad, ai, pie, sq, ojo, mira}
  const sq=o.sq||1, p=o.pie||0, ry=o.ojo?2:12, mx=o.mira||0;
  return '<svg viewBox="0 0 200 200" style="overflow:visible"><g transform="translate(0 '+(200*(1-sq))+') scale(1 '+sq+')">'+
  '<rect x="74" y="'+(172-(p>0?10:0))+'" width="20" height="24" rx="9" fill="#d8701a"/><rect x="106" y="'+(172-(p<0?10:0))+'" width="20" height="24" rx="9" fill="#d8701a"/>'+
  '<path d="M58 182c-6-34 2-78 42-82 40 4 48 48 42 82z" fill="'+NA+'"/>'+
  '<path d="M70 178c-2-20 4-40 30-42" stroke="#fff" stroke-width="5" fill="none" opacity=".25" stroke-linecap="round"/>'+
  brazo(62,128,-(o.ai??20),40)+brazo(138,128,(o.ad??20),40)+
  '<circle cx="100" cy="76" r="40" fill="'+NA+'"/><circle cx="88" cy="62" r="7" fill="#fff" opacity=".25"/>'+
  '<ellipse cx="86" cy="72" rx="12" ry="'+ry+'" fill="#fff"/><ellipse cx="116" cy="72" rx="12" ry="'+ry+'" fill="#fff"/>'+
  (o.ojo?'':'<circle cx="'+(88+mx)+'" cy="74" r="6" fill="#111"/><circle cx="'+(118+mx)+'" cy="74" r="6" fill="#111"/>')+
  '<path d="M88 94q12 10 24 0" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/></g></svg>';}
const $=id=>document.getElementById(id);
function rnd(k){const x=Math.sin(k*127.1+3.7)*43758.5453;return x-Math.floor(x)}
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const TXT=[[0.2,2.6],[2.6,5.6],[5.6,8.6],[8.6,11.5]];
window.render=function(T){
  const k=Math.floor(T*12), t=k/12;            // todo se mueve a 12 cuadros por segundo
  const jx=(rnd(k)-.5)*6, jy=(rnd(k+99)-.5)*5, jr=(rnd(k+7)-.5)*.8;
  $('set').style.filter='brightness('+(1+(rnd(k+31)-.5)*.04)+')';
  // posición y acción de Pipiripiolo (recorte de papel movido cuadro a cuadro)
  let x=380,y=0,rot=0,sq=1,flip=1;
  if(t<2.6){ rot=(k%6<3)?-3:3; }
  else if(t<5.6){ const u=(t-2.6)/3; x=380+360*u; rot=(k%4<2)?-6:5; y=-((k%4<2)?18:0); }
  else if(t<8.6){ const u=Math.min(1,(t-5.6)/1.2); x=740-260*u; flip=-1; if(u<1){rot=(k%4<2)?6:-5; y=-((k%4<2)?18:0);} else {flip=1; rot=[0,-4,-8,-4][k%4];} }
  else if(t<11.5){ x=480; const c=((t-8.6)%1.45)/1.45; y=c<.7?-Math.sin(c/.7*Math.PI)*220:0; sq=c>=.7&&c<.82?.88:(c<.1?.92:1); rot=c<.7?(c<.35?-6:6):0; }
  else { x=t>16.5?540:620; rot=(k%8<4)?-3:3; }
  const mo=$('mono');
  mo.style.left=(x-280+jx)+'px'; mo.style.transform='translateY('+(y+jy)+'px) rotate('+(rot+jr)+'deg) scale('+flip+','+sq+')';
  const sh=$('sombra'); sh.style.left=(x-210+jx)+'px'; const s=1+y*1.2/400; sh.style.transform='scale('+s+')'; sh.style.opacity=.4+.6*s;
  $('cam').style.transform='rotate(-4deg) translate('+(-jx*.5)+'px,'+(-jy*.5)+'px)';
  $('rec').style.opacity=(t<11.5&&k%6<3)?1:.25;
  // contador de fotos
  $('cont').style.opacity=t<11.5?1:Math.max(0,1-(t-11.5)*4); $('cont').querySelector('span').textContent=String(Math.min(k,138)+1).padStart(3,'0');
  // textos: aparecen en dos cuadros, como recortes
  TXT.forEach(([a,b],i)=>{const e=$('t'+i),on=t>=a&&t<b,f=t-a;e.style.opacity=on?1:0;e.style.transform='rotate('+(on&&f<2/12?-2:0)+'deg) scale('+(on&&f<2/12?.94:1)+') translate('+jx*.4+'px,'+jy*.4+'px)';});
  // barras (11,5 a 16,5) entrando desde lados opuestos
  const vis=t>=11.5&&t<16.5; $('barras').style.opacity=vis?1:0;
  $('b1').style.transform='translateX('+(-1300*(1-sm(11.5,12.1,t)))+'px)';
  $('b2').style.transform='translateX('+(1300*(1-sm(11.8,12.4,t)))+'px)';
  $('b3').style.transform='translateX('+(-1300*(1-sm(12.3,12.9,t)))+'px)';
  // cierre
  const c=sm(16.5,16.9,t); $('cierre').style.opacity=c; $('cierre').style.transform='translateY('+(40*(1-c))+'px)';
  $('logo').style.opacity=t<16.5?1:1-c;
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  for (let k = 0; k < DUR * FPS; k++) {
    if (solo && !solo.includes(k)) continue;
    await p.evaluate(t => render(t), k / FPS);
    await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png') });
  }
  await b.close(); console.log(DUR, 's');
})();
