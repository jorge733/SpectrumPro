// Reel 9:16 (24 s) «El mapa del rol»: explica qué es un juego de rol como un recorrido por un mapa de aventura.
// La cámara baja por el mapa y un camino de huellas une estaciones con íconos (brújula, libro, máscara, corona, globos,
// cofre, bandera). Fondo crema de papel, verde y amarillo de Spectrum y logo a color. Íconos dibujados en SVG (originales).
// Uso: node reel-mapa.js carpeta [cuadros]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, DUR = 24, D = 2.9, TC = 20.3;
const VE = '#11b351', AM = '#f8dd40', GR = '#21221c', CR = '#f7efdc';
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const k = `stroke="${GR}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"`;
const IC = {
  brujula: `<circle cx="100" cy="100" r="70" fill="#fff" ${k}/><path d="M100 46l18 54-18 54-18-54z" fill="${VE}" ${k}/><path d="M100 46l18 54H82z" fill="#f6364b" ${k}/><circle cx="100" cy="100" r="8" fill="${GR}"/>`,
  libro: `<path d="M100 60c-20-14-48-16-70-10v100c22-6 50-4 70 10 20-14 48-16 70-10V50c-22-6-50-4-70 10z" fill="#fff" ${k}/><path d="M100 60v100" ${k}/><path d="M46 78h34M46 98h34M46 118h28M120 78h34M120 98h34M120 118h28" stroke="${GR}" stroke-width="6" stroke-linecap="round"/>`,
  mascara: `<path d="M40 50c40 14 80 14 120 0 6 60-14 104-60 110C54 154 34 110 40 50z" fill="#fff" ${k}/><path d="M66 86q12-10 24 0M110 86q12-10 24 0" ${k} fill="none"/><path d="M70 118q30 26 60 0" ${k} fill="${VE}"/>`,
  corona: `<path d="M36 146l-6-80 40 34 30-54 30 54 40-34-6 80z" fill="${AM}" ${k}/><path d="M36 146h128v18H36z" fill="${AM}" ${k}/><circle cx="100" cy="112" r="10" fill="${VE}" ${k}/>`,
  globos: `<path d="M24 50h96a14 14 0 0 1 14 14v40a14 14 0 0 1-14 14H64l-24 20v-20H24a14 14 0 0 1-14-14V64a14 14 0 0 1 14-14z" fill="#fff" ${k}/><path d="M92 92h86a12 12 0 0 1 12 12v36a12 12 0 0 1-12 12h-10v20l-22-20H92a12 12 0 0 1-12-12v-36a12 12 0 0 1 12-12z" fill="${AM}" ${k}/><circle cx="50" cy="84" r="6" fill="${GR}"/><circle cx="72" cy="84" r="6" fill="${GR}"/><circle cx="94" cy="84" r="6" fill="${GR}"/>`,
  cofre: `<path d="M34 96h132v64H34z" fill="${AM}" ${k}/><path d="M34 96c0-40 132-40 132 0z" fill="${VE}" ${k}/><path d="M34 96h132" ${k}/><rect x="88" y="90" width="24" height="30" rx="4" fill="#fff" ${k}/><path d="M60 52l-8-14M100 40V24M140 52l8-14" stroke="${AM}" stroke-width="8" stroke-linecap="round"/>`,
  bandera: `<path d="M62 176V28" ${k}/><path d="M62 34c30-14 54 14 92 0v66c-38 14-62-14-92 0z" fill="${VE}" ${k}/><path d="M40 176h60" ${k}/>`,
};
const EST = [
  { ic: 'brujula', c: AM, x: 540, html: `<p class="ante">Te lo explicamos en un mapa</p><h1>¿Qué es un<br><b>juego de rol?</b></h1>` },
  { ic: 'libro', c: '#fff', x: 300, html: `<h2>Es una <b>historia</b><br>que se cuenta<br><b>entre todos</b>.</h2>` },
  { ic: 'mascara', c: AM, x: 780, html: `<h2>Cada jugador crea<br>y <b>actúa un personaje</b>.</h2>` },
  { ic: 'corona', c: '#fff', x: 300, html: `<h2>Un <b>narrador</b> describe<br>el mundo y guía<br>la aventura.</h2>` },
  { ic: 'globos', c: '#fff', x: 780, html: `<h2>El grupo <b>conversa,<br>decide</b> y resuelve<br>los desafíos juntos.</h2>` },
  { ic: 'cofre', c: '#fff', x: 300, html: `<h2>El <b>tesoro</b>:</h2><ul><li>Amigos nuevos</li><li>Respetar turnos y acuerdos</li><li>Comunicarse e imaginar</li></ul>` },
  { ic: 'bandera', c: AM, x: 780, html: `<div class="chip">4 sesiones</div><h2 class="tt">Taller de<br><b>Juegos de Rol</b></h2><p class="nd">Para jóvenes neurodivergentes</p><p class="dt">8, 9, 15 y 16 de enero<br>Viernes y sábados · 18:00 a 20:00<br>Con Carlos González y Naru Torres</p>` },
];
const SP = 1150, Y0 = 540, H = Y0 + SP * EST.length + 800;
const cx = i => EST[i].x, cy = i => Y0 + i * SP + 110;
const segs = EST.slice(1).map((_, i) => { const a = i, b = i + 1, my = (cy(a) + cy(b)) / 2;
  return `M${cx(a)} ${cy(a) + 120}C${cx(a)} ${my + 140},${cx(b)} ${my - 140},${cx(b)} ${cy(b) - 120}`; });
const deco = Array.from({ length: 26 }, (_, i) => { const x = (i * 397) % 980 + 40, y = (i * 733) % (H - 400) + 200, t = i % 3;
  return t === 0 ? `<path d="M${x} ${y}l40-60 40 60z" fill="#e6d7b6"/><path d="M${x + 26} ${y - 38}l14-22 14 22z" fill="#fff" opacity=".7"/>`
       : t === 1 ? `<circle cx="${x}" cy="${y}" r="26" fill="#cfe5c2"/><rect x="${x - 5}" y="${y + 20}" width="10" height="24" fill="#c8b58e"/>`
       : `<path d="M${x} ${y}q20-14 40 0t40 0" stroke="#d9c9a5" stroke-width="6" fill="none" stroke-linecap="round"/>`; }).join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@600;700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:${CR};color:${GR};font-family:Montserrat,sans-serif}
#mapa{position:absolute;left:0;top:0;width:1080px;height:${H}px;background:radial-gradient(circle at 20% 10%,rgba(255,255,255,.5),transparent 40%),radial-gradient(circle at 80% 60%,rgba(214,196,152,.25),transparent 45%) ${CR}}
#mapa svg.fondo{position:absolute;inset:0}
.est{position:absolute;left:0;width:1080px}
.bad{position:absolute;width:220px;height:220px;border-radius:50%;border:8px solid ${GR};display:flex;align-items:center;justify-content:center;box-shadow:0 12px 0 rgba(33,34,28,.18)}
.bad svg{width:170px;height:170px}
.num{position:absolute;width:64px;height:64px;border-radius:50%;background:${VE};color:#fff;border:6px solid ${GR};font-weight:900;font-size:32px;display:flex;align-items:center;justify-content:center}
.tx{position:absolute;left:50px;right:50px;top:290px;background:rgba(247,239,220,.94);padding:14px 20px 20px;border-radius:24px}
.tx h1{font-weight:900;font-size:112px;line-height:1.02;letter-spacing:-2px}.tx h1 b{color:${VE}}
.tx .ante{font-weight:800;font-size:40px;background:${AM};display:inline-block;padding:8px 20px;margin-bottom:26px}
.tx h2{font-weight:900;font-size:88px;line-height:1.08;letter-spacing:-1px}.tx h2 b{color:${VE}}
.tx ul{list-style:none;margin-top:24px}.tx li{font-weight:800;font-size:60px;margin-top:20px;padding-left:76px;position:relative}
.tx li:before{content:"";position:absolute;left:0;top:6px;width:52px;height:52px;border-radius:12px;background:${AM};border:5px solid ${GR}}
.tx li:after{content:"";position:absolute;left:17px;top:14px;width:14px;height:26px;border:solid ${GR};border-width:0 7px 7px 0;transform:rotate(45deg)}
.chip{display:inline-block;background:${GR};color:${AM};font-weight:900;font-size:48px;padding:10px 26px;border-radius:12px}
.tt{margin-top:22px}.tt b{font-family:"Bowlby One SC";font-weight:400;font-size:104px;display:block;line-height:1;margin-top:6px}
.nd{display:inline-block;margin-top:24px;background:${VE};color:#fff;font-weight:900;font-size:46px;padding:12px 24px}
.dt{margin-top:28px;font-weight:700;font-size:42px;line-height:1.4}
#hdr{position:absolute;left:0;right:0;top:0;height:430px;background:linear-gradient(${CR} 72%,rgba(247,239,220,0))}
#logo{position:absolute;left:60px;top:220px;width:130px}
#cierre{position:absolute;inset:0;background:${CR};text-align:center;opacity:0;padding-top:400px}
#cierre img{width:300px}#cierre .cta{display:inline-block;margin-top:56px;background:${VE};color:#fff;font-weight:900;font-size:84px;padding:24px 60px;border-radius:999px;border:8px solid ${GR};box-shadow:0 12px 0 ${GR}}
#cierre p{margin-top:50px;font-weight:800;font-size:50px}#cierre p small{display:block;font-size:42px;margin-top:14px;color:${GR}}
#cierre .mini{margin-top:26px;display:inline-block;background:${AM};padding:8px 20px;font-size:38px;font-weight:800}
#cierre .x{position:absolute;left:0;right:0;top:1290px;display:flex;justify-content:center;gap:34px}#cierre .x div{width:150px;height:150px;border-radius:50%;border:7px solid ${GR};display:flex;align-items:center;justify-content:center}#cierre .x svg{width:112px;height:112px}
</style></head><body>
<div id="mapa"><svg class="fondo" width="1080" height="${H}">${deco}
${segs.map((d, i) => `<path id="p${i}" d="${d}" fill="none" stroke="none"/>`).join('')}<g id="huellas"></g></svg>
${EST.map((e, i) => `<div class="est" style="top:${Y0 + i * SP}px"><div class="bad" id="b${i}" style="left:${e.x - 110}px;background:${e.c}"><svg viewBox="0 0 200 200">${IC[e.ic]}</svg></div>
<div class="num" id="n${i}" style="left:${e.x + 64}px;top:-6px">${i + 1}</div><div class="tx" id="t${i}">${e.html}</div></div>`).join('')}
</div>
<div id="hdr"></div><img id="logo" src="${logo}">
<div id="cierre"><img src="${logo}"><br><div class="cta">¡Inscríbete!</div><p>Link en la bio<small>WhatsApp +56 9 9638 9673</small></p><div class="mini">Providencia · Cupos limitados</div>
<div class="x">${[["brujula",AM],["mascara","#fff"],["cofre","#fff"],["bandera",AM]].map(([n,c])=>`<div style="background:${c}"><svg viewBox="0 0 200 200">${IC[n]}</svg></div>`).join("")}</div></div>
<script>
const D=${D}, TC=${TC}, SP=${SP}, Y0=${Y0}, NE=${EST.length};
const $=id=>document.getElementById(id);
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// huellas cada 46 px a lo largo de cada tramo
const H=[]; for(let i=0;i<NE-1;i++){const p=$('p'+i), L=p.getTotalLength(), n=Math.floor(L/46);
  for(let j=0;j<n;j++){const a=p.getPointAtLength(j*46), b=p.getPointAtLength(Math.min(L,j*46+2)), ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90, s=j%2?1:-1;
    const g=document.createElementNS('http://www.w3.org/2000/svg','ellipse'); g.setAttribute('cx',0); g.setAttribute('cy',0); g.setAttribute('rx',9); g.setAttribute('ry',14); g.setAttribute('fill','${GR}');
    g.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+ang+') translate('+(s*11)+' 0)'); g.style.opacity=0; $('huellas').appendChild(g); H.push([i,j/n,g]);}}
window.render=function(t){
  // la cámara viaja de una estación a la siguiente en los últimos 0,8 s de cada tramo
  let pos=0; for(let i=1;i<NE;i++) pos+=sm(i*D-.8,i*D,t);
  $('mapa').style.transform='translateY('+(-(pos*SP))+'px)';
  H.forEach(([i,u,g])=>{const a=(i+1)*D-.8; g.style.opacity=t>=a+u*.8?.55:0;});
  for(let i=0;i<NE;i++){const a=i===0?0:i*D-.15, f=sm(a,a+.35,t); $('b'+i).style.transform='scale('+(.6+.4*f)+') rotate('+(-8*(1-f))+'deg)'; $('b'+i).style.opacity=i===0?1:Math.max(f,t>(i-1)*D?.22:0);
    $('n'+i).style.opacity=f; const tx=$('t'+i), g=sm(a+.15,a+.5,t); tx.style.opacity=g; tx.style.transform='translateY('+(30*(1-g))+'px)';}
  // ítems del cofre, uno por uno
  document.querySelectorAll('#t5 li').forEach((li,j)=>{const f=sm(5*D+.4+j*.45,5*D+.7+j*.45,t); li.style.opacity=f; li.style.transform='translateX('+(-50*(1-f))+'px)';});
  const c=sm(TC,TC+.4,t); $('cierre').style.opacity=c; $('logo').style.opacity=1-c;
  };
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  for (let k = 0; k < DUR * FPS; k++) { if (solo && !solo.includes(k)) continue;
    await p.evaluate(t => render(t), k / FPS); await p.screenshot({ path: path.join(OUT, String(k).padStart(4, '0') + '.png') }); }
  await b.close(); console.log(DUR, 's');
})();
