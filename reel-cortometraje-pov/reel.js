// Reel «POV: en 5 días haces tu primera película», para el Taller de Cortometraje (11 al 15 de enero).
// Formato de tendencia: gancho «POV», estética de visor de cámara (REC, código de tiempo, batería), un día por corte
// al ritmo de la música, créditos «Dirigida por: TÚ» y cierre tipo afiche. Ilustraciones originales en SVG.
// Uso: node reel.js <carpeta-salida>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', MO = '#8d5dc5', GR = '#21221c';
const FPS = 30, B = .55, BAR = 4 * B, DUR = 25;
const T_DIAS = BAR, T_CRED = 6 * BAR, T_AFI = 8 * BAR;          // 2,2 s · 13,2 s · 17,6 s
const S = 'stroke="#21221c" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"';
const IL = {
  cuaderno: `<svg viewBox="0 0 600 600"><g transform="rotate(-6 300 300)">
    <rect x="110" y="70" width="380" height="470" rx="26" fill="#fff" ${S}/>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="110" cy="${120 + i * 62}" r="16" fill="${AM}" ${S}/>`).join('')}
    ${[0, 1, 2, 3, 4, 5].map(i => `<path class="raya" data-i="${i}" d="M170 ${150 + i * 62} H${i === 5 ? 330 : 440}" stroke="${i === 0 ? RJ : AZ}" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}
    <text x="170" y="128" font-family="Bowlby One SC" font-size="34" fill="${GR}">ESCENA 1</text></g>
    <g id="lapiz"><g transform="rotate(35)"><rect x="-26" y="-250" width="52" height="230" rx="6" fill="${AM}" ${S}/>
    <rect x="-26" y="-290" width="52" height="46" rx="8" fill="${RO}" ${S}/><path d="M-26 -20 L0 40 L26 -20 Z" fill="#f3d2a2" ${S}/></g></g></svg>`,
  camara: `<svg viewBox="0 0 600 600">
    <path d="M300 400 L170 580 M300 400 L430 580 M300 400 L300 585" fill="none" ${S}/>
    <rect x="255" y="370" width="90" height="40" rx="8" fill="${GR}"/>
    <g id="bob1"><circle cx="215" cy="150" r="82" fill="${GR}" ${S}/><circle cx="215" cy="150" r="22" fill="${AM}"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${215 + 48 * Math.cos(i * 1.2566)}" cy="${150 + 48 * Math.sin(i * 1.2566)}" r="14" fill="#fff"/>`).join('')}</g>
    <g id="bob2"><circle cx="385" cy="160" r="66" fill="${GR}" ${S}/><circle cx="385" cy="160" r="18" fill="${AM}"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${385 + 38 * Math.cos(i * 1.2566)}" cy="${160 + 38 * Math.sin(i * 1.2566)}" r="11" fill="#fff"/>`).join('')}</g>
    <rect x="120" y="230" width="330" height="150" rx="24" fill="${GR}" ${S}/>
    <path d="M450 260 L540 220 L540 390 L450 350 Z" fill="${GR}" ${S}/>
    <circle cx="200" cy="305" r="16" fill="${RJ}" id="luz"/><rect x="250" y="285" width="150" height="40" rx="8" fill="#fff" opacity=".2"/></svg>`,
  claqueta: `<svg viewBox="0 0 600 600"><g transform="rotate(-6 300 320)">
    <rect x="90" y="250" width="420" height="270" rx="22" fill="${GR}" ${S}/>
    <text x="120" y="330" font-family="Bowlby One SC" font-size="40" fill="#fff">SPECTRUMPRO</text>
    <line x1="120" y1="355" x2="480" y2="355" stroke="#fff" stroke-width="5"/>
    <text x="120" y="415" font-family="Montserrat" font-weight="900" font-size="34" fill="#fff">ESCENA 1</text>
    <text x="330" y="415" font-family="Montserrat" font-weight="900" font-size="34" fill="#fff">TOMA 1</text>
    <text x="120" y="480" font-family="Montserrat" font-weight="900" font-size="30" fill="${AM}">DIR: TÚ</text>
    <rect x="90" y="190" width="420" height="60" rx="8" fill="#fff" ${S}/>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${110 + i * 84} 196 L${150 + i * 84} 196 L${130 + i * 84} 244 L${90 + i * 84} 244 Z" fill="${GR}"/>`).join('')}
    <g id="palo"><rect x="90" y="120" width="420" height="60" rx="8" fill="#fff" ${S}/>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${130 + i * 84} 126 L${170 + i * 84} 126 L${150 + i * 84} 174 L${110 + i * 84} 174 Z" fill="${GR}"/>`).join('')}</g></g></svg>`,
  edicion: `<svg viewBox="0 0 600 600">
    <rect x="50" y="90" width="500" height="320" rx="24" fill="${GR}" ${S}/>
    <rect x="80" y="120" width="440" height="160" rx="10" fill="${AZ}"/>
    <path d="M270 160 L340 200 L270 240 Z" fill="#fff"/>
    ${[[80, 150, RJ, 300], [235, 120, AM, 300], [360, 160, VE, 300], [80, 100, MO, 345], [185, 200, RO, 345], [390, 130, AZ, 345]].map(([x, w, c, y]) => `<rect x="${x}" y="${y}" width="${w - 8}" height="34" rx="6" fill="${c}"/>`).join('')}
    <g id="cabezal"><rect x="-4" y="288" width="8" height="104" fill="#fff"/><path d="M-14 282 L14 282 L0 298 Z" fill="#fff"/></g>
    <path d="M250 410 L230 480 M350 410 L370 480 M190 490 H410" fill="none" ${S}/>
    <g transform="translate(470 440)"><path d="M-60 30 Q-60 -50 0 -50 Q60 -50 60 30" fill="none" ${S}/><rect x="-78" y="10" width="40" height="70" rx="14" fill="${RO}" ${S}/><rect x="38" y="10" width="40" height="70" rx="14" fill="${RO}" ${S}/></g></svg>`,
  estreno: `<svg viewBox="0 0 600 600">
    <path id="haz" d="M300 -20 L40 330 L560 330 Z" fill="${AM}" opacity=".22"/>
    <rect x="60" y="70" width="480" height="270" rx="10" fill="#fff" ${S}/>
    <text x="300" y="195" text-anchor="middle" font-family="Bowlby One SC" font-size="52" fill="${GR}">TU PELÍCULA</text>
    <text x="300" y="255" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="30" fill="${RJ}">ESTRENO MUNDIAL</text>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${40 + i * 90} 560 V450 Q${40 + i * 90} 410 ${80 + i * 90} 410 H${90 + i * 90} Q${130 + i * 90} 410 ${130 + i * 90} 450 V560" fill="${RJ}" ${S}/>`).join('')}
    <g transform="translate(460 430)"><path d="M-50 0 L50 0 L36 120 L-36 120 Z" fill="#fff" ${S}/>
    <path d="M-25 2 L-18 118 M8 2 L6 118" stroke="${RJ}" stroke-width="16"/>${[-38, -12, 14, 40, -25, 2, 28].map((x, i) => `<circle cx="${x}" cy="${i < 4 ? -8 : -34}" r="20" fill="#fff6d8" ${S.replace('14', '8')}/>`).join('')}</g></svg>`
};
const DIAS = [
  ['Lunes', 'escribes la historia', AZ, 'cuaderno'],
  ['Martes', 'aprendes a usar la cámara', MO, 'camara'],
  ['Miércoles', '¡luces, cámara, acción!', VE, 'claqueta'],
  ['Jueves', 'editas como un pro', RO, 'edicion'],
  ['Viernes', '¡estreno con tu familia!', GR, 'estreno']];
const CRED = [['Una película de', 'SpectrumPro', 46], ['Guión', 'TÚ', 60], ['Cámara', 'TU EQUIPO', 60], ['Actuación', 'TUS AMIGOS', 60], ['Primera fila', 'TU FAMILIA', 60]];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:${GR};color:#fff;font-family:Montserrat,sans-serif;font-weight:800}
.bw{font-family:'Bowlby One SC';font-weight:400;line-height:.95}
.el{position:absolute;will-change:transform,opacity}.c{left:0;right:0;text-align:center}
.esc{position:absolute;inset:0;opacity:0}
.barra{position:absolute;display:flex;align-items:center;white-space:nowrap}
.r{background:${RJ};color:#fff;font-family:'Bowlby One SC';font-size:96px;padding:26px 46px 12px 40px}
.r i{display:inline-block;width:34px;height:34px;background:#e050b6;margin-right:26px;transform:translateY(-8px)}
.a{background:#f5d637;color:${GR};font-weight:900;font-size:52px;padding:18px 40px}
.ilu{position:absolute;left:150px;top:700px;width:780px;height:780px}
.grano{position:absolute;inset:0;opacity:.07;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")}
.vf i{position:absolute;width:90px;height:90px;border:0 solid rgba(255,255,255,.9)}
.franja{position:absolute;left:0;right:0;bottom:0;height:22px;display:flex}.franja i{flex:1}
</style></head><body>
${DIAS.map(([d, f, c, il], k) => `<div class="esc" id="d${k}" style="background:${c}">
 <div class="grano"></div>
 <div class="ilu el" id="i${k}">${IL[il]}</div>
 <div class="barra el" id="b${k}" style="left:0;top:400px"><div class="r"><i></i>${d}</div></div>
 <div class="barra el" id="y${k}" style="right:0;top:560px"><div class="a">${f}</div></div>
</div>`).join('')}
<!-- Gancho -->
<div class="esc" id="hook" style="opacity:1"><div class="el c" style="top:640px"><span class="bw" id="pov" style="display:inline-block;background:${AM};color:${GR};font-size:150px;padding:34px 50px 10px;transform:rotate(-3deg)">POV:</span></div>
 <div class="el c" style="top:900px;padding:0 90px;font-size:84px;font-weight:900;line-height:1.1" id="frase">${'en 5 días haces tu primera película 🎬'.split(' ').map((w, i) => `<span data-w="${i}" style="opacity:0;display:inline-block">${w}&nbsp;</span>`).join('')}</div></div>
<!-- Créditos -->
<div class="esc" id="cred" style="background:#000"><div class="el c" id="rollo" style="top:0">
 ${CRED.map(([a, b, s]) => `<div style="margin-bottom:110px"><div style="font-size:38px;letter-spacing:6px;color:#bbb;text-transform:uppercase">${a}</div><div class="bw" style="font-size:${s * 1.6}px;margin-top:14px">${b}</div></div>`).join('')}</div>
 <div class="el c" id="dir" style="top:700px;opacity:0"><div style="font-size:44px;letter-spacing:8px;color:#bbb">DIRIGIDA POR</div>
  <div class="bw" style="font-size:300px;color:${AM};margin-top:90px">TÚ</div></div></div>
<!-- Afiche -->
<div class="esc" id="afi" style="background:#0d0d0b">
 <img class="el" id="logo" src="${logo}" style="right:80px;top:250px;width:170px">
 <div class="el" id="a1" style="left:80px;top:290px"><span style="display:inline-block;background:${AM};color:${GR};font-weight:900;font-size:50px;padding:12px 30px;border-radius:12px">Taller de</span></div>
 <div class="el bw" id="a2" style="left:76px;top:400px;font-size:132px;color:#fff;line-height:.92">CORTO-<br>METRAJE</div>
 <div class="el" id="a3" style="left:80px;top:690px;font-size:52px;font-weight:900;color:${RO}">Para jóvenes neurodivergentes</div>
 <div class="el" id="a4" style="left:80px;right:80px;top:800px;background:${RJ};border-radius:34px;padding:34px 44px">
  <div class="bw" style="font-size:92px">11 al 15</div><div style="font-size:54px;font-weight:900">de enero</div></div>
 <div class="el" id="a5" style="left:80px;right:80px;top:1080px;font-size:44px;line-height:1.4;font-weight:800">Lunes a viernes · 10:00 a 13:00 hrs.<br><span style="color:${AM}">Viernes: estreno, hasta las 18:00</span></div>
 <div class="el" id="cta" style="left:80px;right:80px;top:1290px"><div id="ctai" style="background:${RO};border-radius:999px;box-shadow:0 10px 0 #a23a87;text-align:center;padding:26px 0 18px">
  <div class="bw" style="font-size:80px">¡Inscríbete!</div><div style="font-size:34px;font-weight:900;margin-top:6px">Cupos limitados</div></div></div>
 <div class="el c" id="a6" style="top:1510px;font-size:40px;font-weight:900">📱 +56 9 9638 9673<br><span style="color:${AZ}">🌐 spectrumpro.cl</span></div>
 <div class="franja">${[RJ, MO, VE, AZ, AM, RO].map(c => `<i style="background:${c}"></i>`).join('')}</div></div>
<!-- Visor de cámara -->
<div id="vf" class="vf" style="position:absolute;inset:0;pointer-events:none">
 <i style="left:60px;top:230px;border-left-width:8px;border-top-width:8px"></i><i style="right:60px;top:230px;border-right-width:8px;border-top-width:8px"></i>
 <i style="left:60px;bottom:200px;border-left-width:8px;border-bottom-width:8px"></i><i style="right:60px;bottom:200px;border-right-width:8px;border-bottom-width:8px"></i>
 <div style="position:absolute;left:90px;top:262px;font-size:40px;font-weight:900;display:flex;align-items:center;text-shadow:0 2px 6px rgba(0,0,0,.4)"><span id="rec" style="width:30px;height:30px;border-radius:50%;background:${RJ};margin-right:14px"></span>REC</div>
 <div id="tc" style="position:absolute;right:90px;top:262px;font-size:40px;font-weight:900;font-variant-numeric:tabular-nums;text-shadow:0 2px 6px rgba(0,0,0,.4)">00:00:00</div>
 <div style="position:absolute;left:90px;bottom:230px;font-size:34px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.4)">▮▮▮▯ 4K · 30FPS</div>
 <div style="position:absolute;right:90px;bottom:230px;font-size:34px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.4)">ISO 400</div></div>
<div id="flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>
<script>
const E = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const Bk = x => { x = Math.max(0, Math.min(1, x)); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const $ = id => document.getElementById(id);
const BAR = ${BAR}, TD = ${T_DIAS}, TC = ${T_CRED}, TA = ${T_AFI}, B = ${B};
function render(t) {
  // Gancho: POV y la frase palabra por palabra
  $('hook').style.opacity = t < TD ? 1 : 0;
  $('pov').style.transform = 'rotate(-3deg) scale(' + Bk(t / .35) + ')';
  document.querySelectorAll('[data-w]').forEach(e => { const a = .45 + +e.dataset.w * .2;
    e.style.opacity = t > a ? 1 : 0; e.style.transform = 'translateY(' + (30 * (1 - E((t - a) / .15))) + 'px) scale(' + (.8 + .2 * Bk((t - a) / .2)) + ')'; });
  // Días
  for (let k = 0; k < 5; k++) {
    const t0 = TD + k * BAR, u = t - t0, on = u >= 0 && u < BAR;
    $('d' + k).style.opacity = on ? 1 : 0; if (!on) continue;
    $('b' + k).style.transform = 'translateX(' + (-1100 * (1 - E(u / .3))) + 'px)';
    $('y' + k).style.transform = 'translateX(' + (1100 * (1 - E((u - .25) / .3))) + 'px)';
    const z = Bk(u / .45), sh = u < .15 ? Math.sin(u * 120) * 18 * (1 - u / .15) : 0;
    $('i' + k).style.transform = 'translate(' + sh + 'px,0) scale(' + ((.6 + .4 * z) * (1 + .05 * u)) + ') rotate(' + (-4 + 4 * z + (k % 2 ? 1 : -1) * u) + 'deg)';
  }
  // Lunes: rayas que se escriben y lápiz que avanza
  document.querySelectorAll('.raya').forEach(e => { const a = TD + .35 + +e.dataset.i * .27; e.style.strokeDashoffset = 1 - E((t - a) / .25); });
  { const u = Math.max(0, Math.min(5, (t - TD - .35) / .27)), i = Math.floor(Math.min(u, 5)), f = u - i;
    $('lapiz').setAttribute('transform', 'translate(' + (180 + (i === 5 ? 160 : 270) * Math.min(1, f) + 20) + ' ' + (130 + i * 62) + ')'); }
  // Martes: bobinas que giran, luz roja que parpadea
  const g = (t - TD) * 220; $('bob1').setAttribute('transform', 'rotate(' + g + ' 215 150)'); $('bob2').setAttribute('transform', 'rotate(' + g * 1.2 + ' 385 160)');
  $('luz').style.opacity = Math.floor(t * 3) % 2 ? .2 : 1;
  // Miércoles: claqueta que se cierra en el 2º tiempo
  { const u = t - TD - 2 * BAR - 2 * B; const ang = u < 0 ? -26 * E((t - TD - 2 * BAR) / (2 * B)) : -26 * (1 - E(u / .06));
    $('palo').setAttribute('transform', 'rotate(' + ang + ' 92 180)'); }
  // Jueves: cabezal de edición
  $('cabezal').setAttribute('transform', 'translate(' + (80 + 440 * Math.max(0, Math.min(1, (t - TD - 3 * BAR) / BAR))) + ' 0)');
  // Viernes: haz del proyector que titila
  $('haz').setAttribute('opacity', .18 + .08 * Math.sin(t * 23) * Math.sin(t * 7));
  // Flashes de corte
  let fl = 0; for (let k = 1; k <= 7; k++) { const tk = k * BAR; if (k !== 7 && t >= tk) fl = Math.max(fl, 1 - (t - tk) / .14); }
  { const tv = TD + 4 * BAR + 2 * B; for (let k = 0; k < 4; k++) { const a = tv + k * B / 2; if (t >= a && t < TC) fl = Math.max(fl, .8 * (1 - (t - a) / .1)); } }
  if (t >= TA) fl = Math.max(fl, 1 - (t - TA) / .2);
  $('flash').style.opacity = Math.max(0, Math.min(1, fl));
  // Créditos: rollo que sube y «Dirigida por TÚ»
  const cr = t >= TC && t < TA; $('cred').style.opacity = cr ? 1 : 0;
  const ur = t - TC; $('rollo').style.top = (1750 - ur * 620) + 'px';
  $('rollo').style.opacity = 1 - E((ur - 2.2) / .3);
  $('dir').style.opacity = E((ur - 2.5) / .25); $('dir').style.transform = 'scale(' + (.7 + .3 * Bk((ur - 2.5) / .45)) + ')';
  // Afiche
  const ua = t - TA; $('afi').style.opacity = t >= TA ? 1 : 0;
  const k = (a, d = .4) => E((ua - a) / d);
  $('logo').style.transform = 'scale(' + Bk((ua - .1) / .45) + ')';
  $('a1').style.transform = 'translateX(' + (-900 * (1 - k(.2))) + 'px)';
  $('a2').style.opacity = k(.35); $('a2').style.transform = 'translateY(' + 60 * (1 - k(.35)) + 'px)';
  $('a3').style.opacity = k(.8);
  $('a4').style.transform = 'translateX(' + (1100 * (1 - k(1.1, .5))) + 'px) rotate(-1.5deg)';
  $('a5').style.opacity = k(1.7);
  $('cta').style.opacity = k(2.2); $('cta').style.transform = 'translateY(' + 60 * (1 - k(2.2)) + 'px)';
  $('ctai').style.transform = ua > 2.9 ? 'scale(' + (1 + .04 * Math.sin((ua - 2.9) * Math.PI * 2 / (2 * B))) + ')' : '';
  $('a6').style.opacity = k(2.7);
  // Visor: visible hasta el afiche; REC parpadea; código de tiempo
  $('vf').style.opacity = t < TA ? 1 : 0; $('rec').style.opacity = Math.floor(t * 2) % 2 ? .25 : 1;
  const fr = Math.floor(t * 30) % 30, s = Math.floor(t);
  $('tc').textContent = '00:' + String(s).padStart(2, '0') + ':' + String(fr).padStart(2, '0');
}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  const cuadros = solo ? solo.map(s => Math.round(s * FPS)) : [...Array(DUR * FPS).keys()];
  for (const i of cuadros) {
    await p.evaluate(t => render(t), i / FPS);
    await p.screenshot({ path: path.join(OUT, String(i).padStart(4, '0') + '.png') });
  }
  await b.close(); console.log(cuadros.length, 'cuadros');
})();
