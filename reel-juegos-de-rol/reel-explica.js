// Reel explicativo 9:16 (25 s) para promocionar pagado: qué es un juego de rol, por qué en SpectrumPro (beneficios para
// jóvenes neurodivergentes), 4 sesiones, datos e inscripción. Negro + morado + rosado. Pensado para verse sin sonido.
// Todo dibujado en SVG/CSS (original). Sin destellos. Uso: node reel.js carpeta [cuadros]
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, DUR = 25;
const MO = '#8d5dc5', RO = '#e55dbe';
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const S = [[2.5, 6.0], [6.0, 9.5], [9.5, 13.0], [13.0, 18.0], [18.0, 21.6], [21.6, 99]];
const d20 = `<svg viewBox="0 0 200 220"><polygon points="100,6 186,56 186,164 100,214 14,164 14,56" fill="${MO}" stroke="${RO}" stroke-width="7" stroke-linejoin="round"/>
<polygon points="100,52 160,150 40,150" fill="#a77ad8" stroke="${RO}" stroke-width="5" stroke-linejoin="round"/>
<path d="M100 6L100 52M186 56L160 150M14 56L40 150M100 52L186 56M100 52L14 56M160 150L186 164M40 150L14 164M160 150L100 214M40 150L100 214" stroke="${RO}" stroke-width="5" stroke-linejoin="round"/>
<text id="num" x="100" y="128" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="46" fill="#fff">20</text></svg>`;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@600;700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-weight:900}
#luz{position:absolute;inset:0;background:radial-gradient(ellipse 80% 45% at 50% 62%,rgba(141,93,197,.30),transparent 70%),radial-gradient(ellipse 50% 30% at 80% 15%,rgba(229,93,190,.16),transparent 70%)}
.est{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff}
#logo{position:absolute;left:60px;top:230px;width:120px;filter:brightness(0) invert(1)}
#dado{position:absolute;width:420px;height:462px;left:330px;top:700px;filter:drop-shadow(0 20px 30px rgba(229,93,190,.35))}
#crit{position:absolute;left:0;right:0;top:1230px;text-align:center;font-family:"Bowlby One SC";font-size:90px;color:${RO};opacity:0;font-weight:400}
#hook{position:absolute;left:70px;right:70px;top:430px;font-size:92px;line-height:1.05;opacity:0}#hook b{color:${RO}}
.s{position:absolute;left:70px;right:70px;top:450px;opacity:0}
.big{font-size:98px;line-height:1.06;letter-spacing:-1px}.big b{color:${RO}}.big i{font-style:normal;color:#b48ae6}
.hoja{margin-top:50px;width:760px;border:6px solid ${RO};border-radius:26px;padding:34px 40px;background:rgba(141,93,197,.18);box-shadow:14px 14px 0 ${MO}}
.hoja h4{font-size:30px;letter-spacing:.14em;color:${RO}}.hoja p{font-size:46px;margin-top:22px;font-weight:800;white-space:nowrap;overflow:hidden}.hoja p span{color:#b48ae6;font-size:30px;letter-spacing:.1em;margin-right:16px}
#mesa{position:relative;margin:60px auto 0;width:620px;height:620px}
#mesa .tab{position:absolute;inset:110px;border-radius:50%;background:${MO};border:8px solid ${RO}}
.fic{position:absolute;width:150px;height:150px;border-radius:50%;border:8px solid #000;display:flex;align-items:center;justify-content:center;font-size:78px}
.vj{font-family:"Bowlby One SC";font-size:150px;line-height:.95;color:${RO};font-weight:400;margin-top:10px}
.pill{display:inline-block;background:${MO};color:#fff;font-size:50px;padding:14px 28px;margin-top:40px;border-radius:14px;white-space:nowrap}
.dat{border-left:12px solid ${RO};padding-left:34px}.dat p{font-size:66px;line-height:1.1}.dat small{display:block;font-size:48px;font-weight:700;margin-top:24px;color:#e6d6ff}
.prof{margin-top:60px;font-size:44px;font-weight:700;line-height:1.35}.prof b{color:${RO}}
#cierre{text-align:center;left:0;right:0;top:380px}#cierre img{width:280px;filter:brightness(0) invert(1)}
#cierre .cta{display:inline-block;margin-top:50px;background:${RO};color:#fff;font-size:84px;padding:24px 60px;border-radius:999px;box-shadow:0 12px 0 #a23a87}
#cierre p{margin-top:44px;font-size:48px;font-weight:800}#cierre p small{display:block;font-size:42px;color:${RO};margin-top:14px}
#ok{margin-top:50px}.it{display:flex;align-items:center;gap:30px;margin-top:40px;font-size:56px;font-weight:800;line-height:1.15}
.it i{flex:none;width:76px;height:76px;border-radius:18px;background:${RO};display:flex;align-items:center;justify-content:center;font-style:normal;font-size:50px;color:#fff}
#saca{position:absolute;left:70px;right:70px;top:1450px;text-align:center;opacity:0}#saca h5{font-family:"Bowlby One SC";font-weight:400;font-size:84px;color:${RO}}
#saca p{font-size:40px;font-weight:700;margin-top:12px;color:#e6d6ff}#saca b{color:#fff}
.n4{display:inline-block;background:${RO};color:#fff;font-size:58px;padding:10px 26px;border-radius:14px;margin-bottom:40px}
#franja{position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(90deg,${MO} 0 50%,${RO} 0)}
</style></head><body><div id="luz"></div>
${Array.from({ length: 40 }, (_, i) => `<div class="est" id="e${i}" style="left:${(i * 263) % 1060 + 10}px;top:${(i * 431) % 1880 + 20}px"></div>`).join('')}
<img id="logo" src="${logo}">
<div id="hook">¿Qué es un<br><b>juego de rol?</b></div>
<div id="dado">${d20}</div><div id="crit"></div>
<div class="s" id="s0"><div class="big">Es <b>contar una<br>historia</b> entre<br>todos.</div><div id="mesa"><div class="tab"></div>
${['🧙', '🧝', '🐉', '🛡️'].map((e, i) => { const a = i * Math.PI / 2 - Math.PI / 4; return `<div class="fic" id="f${i}" style="left:${235 + Math.cos(a) * 250}px;top:${235 + Math.sin(a) * 250}px;background:${i % 2 ? RO : MO}">${e}</div>`; }).join('')}</div></div>
<div class="s" id="s1"><div class="big">Cada uno crea<br>su <b>personaje</b>.</div><div class="hoja"><h4>HOJA DE PERSONAJE</h4>
<p id="l0"><span>NOMBRE</span>Lira</p><p id="l1"><span>CLASE</span>Exploradora</p><p id="l2"><span>PODER</span>Habla con dragones</p></div></div>
<div class="s" id="s2"><div class="big">Un narrador<br>guía la aventura<br>y <b>los dados</b><br>deciden qué pasa.</div></div>
<div id="saca"><h5>¡Sacaste 20!</h5><p>En rol eso es un <b>«crítico»</b>:<br>tu acción sale perfecta.</p></div>
<div class="s" id="s3"><div class="big" style="font-size:84px">¿Por qué en<br><b>SpectrumPro?</b></div><div id="ok">
${['Hacer amigos y jugar en equipo', 'Respetar turnos y llegar a acuerdos', 'Imaginar y comunicarse mejor', 'Pensado para jóvenes neurodivergentes'].map((x, i) => `<div class="it" id="i${i}"><i>✓</i>${x}</div>`).join('')}</div></div>
<div class="s" id="s4"><div class="n4">4 sesiones</div><div class="big" style="font-size:60px">Taller de</div><div class="vj" style="font-size:130px">Juegos<br>de Rol</div>
<div class="dat" style="margin-top:44px"><p style="font-size:54px">8, 9, 15 y 16 de enero</p><small style="font-size:42px;margin-top:14px">Viernes y sábados · 18:00 a 20:00</small></div>
<div class="prof" style="margin-top:40px;font-size:40px">Con <b>Carlos González</b> y <b>Naru Torres</b></div></div>
<div class="s" id="cierre"><img src="${logo}"><br><div class="cta">¡Inscríbete!</div><p>Link en la bio<small>WhatsApp +56 9 9638 9673</small></p><p style="font-size:38px;color:#e6d6ff;margin-top:30px">Providencia · Cupos limitados</p></div>
<div id="franja"></div>
<script>
const S=${JSON.stringify(S)}, $=id=>document.getElementById(id);
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function rnd(k){const x=Math.sin(k*91.7+1.3)*43758.5453;return x-Math.floor(x)}
window.render=function(t){
  for(let i=0;i<40;i++) $('e'+i).style.opacity=.15+.25*(.5+.5*Math.sin(t*1.5+i*1.7));
  $('hook').style.opacity=sm(0,.25,t)*(1-sm(2.25,2.5,t));
  // dado: rueda al inicio (0–1,6 s) y otra vez en «los dados deciden» (10,2–11,4 s)
  const dd=$('dado'), r1=t<1.6, r2=t>=10.2&&t<11.4, rol=r1||r2, k=Math.floor(t*10), tr=r1?t/1.6:(t-10.2)/1.2;
  $('num').textContent=rol?String(1+Math.floor(rnd(k)*19)):'20';
  const ang=rol?(t*520)%360:0, bote=rol?-Math.abs(Math.sin(t*7))*110*(1-tr):0;
  const tl=t<5?1.6:11.4, pop=t>=tl?1+.12*Math.max(0,1-(t-tl)/.3):1;
  // posición: grande al centro (inicio), chico abajo (personaje), grande abajo (dados deciden)
  const m=sm(2.25,2.8,t), g=sm(9.5,10.0,t)*(1-sm(12.75,13.0,t));
  let size=420-140*m+140*g, left=330+70*m-70*g, top=700+560*m-330*g+(m>0&&g<1?Math.sin(t*1.8)*14:0);
  dd.style.width=size+'px'; dd.style.height=size*1.1+'px'; dd.style.left=left+'px'; dd.style.top=top+'px';
  dd.style.opacity=(1-sm(2.25,2.5,t)+sm(6.0,6.3,t))*(1-sm(12.75,13.0,t)+sm(18.0,18.3,t));
  dd.style.transform='translateY('+bote+'px) rotate('+ang+'deg) scale('+pop+')';
  $('saca').style.opacity=t>=11.4?1-sm(12.75,13.0,t):0; $('saca').style.transform='scale('+(t>=11.4?pop:1)+')';
  S.forEach(([a,b],i)=>{const e=i<5?$('s'+i):$('cierre'); e.style.opacity=sm(a,a+.3,t)*(1-sm(b-.25,b,t)); e.style.transform='translateY('+(30*(1-sm(a,a+.3,t)))+'px)';});
  for(let i=0;i<4;i++){const f=sm(2.9+i*.3,3.2+i*.3,t); $('f'+i).style.transform='scale('+f+')';}
  $('mesa').style.transform='rotate('+(Math.max(0,t-2.5)*6)+'deg)';
  [['Lira',6.6],['Exploradora',7.2],['Habla con dragones',7.9]].forEach(([w,a],i)=>{const n=Math.floor(Math.max(0,(t-a)/.035)); $('l'+i).lastChild.textContent=w.slice(0,n);});
  for(let i=0;i<4;i++){const f=sm(14.0+i*.7,14.35+i*.7,t); const e=$('i'+i); e.style.opacity=f; e.style.transform='translateX('+(-60*(1-f))+'px)';}
  $('logo').style.opacity=1-sm(21.6,21.9,t);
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
