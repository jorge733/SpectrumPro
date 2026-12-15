// Reel «Taller de Preparación Física y Habilidades Sociales» (marzo): gráfica animada con las barras tipo video de Paco
// (barra roja «Preparación Física» + cuadro fucsia, barra amarilla «y Habilidades Sociales»), escenas de color con
// íconos originales (pantalla, encuentro, caminata, juegos cooperativos, picnic, autocuidado) y cierre con la info.
// Uso: node reel.js <carpeta-cuadros>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const FPS = 30, DUR = 20, FIN = 12;
const S = 'fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"';
const persona = (x, c = '#fff') => `<g transform="translate(${x},0)"><circle cx="0" cy="-95" r="42" fill="${c}"/><path d="M-70 60 Q-70 -30 0 -30 Q70 -30 70 60 Z" fill="${c}"/></g>`;
const huella = (x, y, r, k) => `<g class="h" data-k="${k}" transform="translate(${x},${y}) rotate(${r})"><ellipse cx="0" cy="0" rx="34" ry="58" fill="#fff"/>` +
  [[-24, -78, 11], [-4, -86, 10], [15, -82, 9], [30, -72, 8]].map(([a, b, rr]) => `<circle cx="${a}" cy="${b}" r="${rr}" fill="#fff"/>`).join('') + '</g>';
const ESC = [
  { id: 'e1', a: 0, bg: '#30b4e7', tit: '¡Menos pantallas,', svg: `<svg viewBox="-260 -260 520 520" width="520"><g id="cel"><rect x="-110" y="-190" width="220" height="380" rx="36" ${S}/><line x1="-30" y1="-150" x2="30" y2="-150" ${S} stroke-width="16"/></g>
     <g id="cruz"><path id="c1" d="M-170 -170 L170 170" fill="none" stroke="#f8dd40" stroke-width="36" stroke-linecap="round" pathLength="1"/><path id="c2" d="M170 -170 L-170 170" fill="none" stroke="#f8dd40" stroke-width="36" stroke-linecap="round" pathLength="1"/></g></svg>` },
  { id: 'e2', a: 2, bg: '#30b4e7', tit: '', tag: 'más encuentro!', svg: `<svg viewBox="-300 -230 600 380" width="640"><g id="p1">${persona(0)}</g><g id="p2">${persona(0, '#f8dd40')}</g>
     <path id="cor" d="M0 -150 C-10 -175 -55 -180 -55 -140 C-55 -110 -20 -95 0 -70 C20 -95 55 -110 55 -140 C55 -180 10 -175 0 -150Z" fill="#e55dbe"/></svg>` },
  { id: 'e3', a: 4, bg: '#11b351', tit: 'Caminata activa', svg: `<svg viewBox="-260 -300 520 600" width="480">${huella(-70, 220, -12, 0)}${huella(70, 90, 12, 1)}${huella(-60, -40, -8, 2)}${huella(80, -170, 14, 3)}</svg>` },
  { id: 'e4', a: 6, bg: '#e55dbe', tit: 'Juegos<br>cooperativos', svg: `<svg viewBox="-280 -280 560 560" width="540"><g id="ronda"><circle cx="0" cy="0" r="170" fill="none" stroke="#fff" stroke-width="18" stroke-dasharray="40 30"/>` +
     [0, 1, 2, 3, 4].map(k => { const a = k * 72 * Math.PI / 180; return `<circle cx="${170 * Math.sin(a)}" cy="${-170 * Math.cos(a)}" r="54" fill="${['#fff', '#f8dd40', '#fff', '#30b4e7', '#fff'][k]}"/>`; }).join('') +
     `</g><circle id="pelota" cx="0" cy="0" r="58" fill="#f8dd40"/></svg>` },
  { id: 'e5', a: 8, bg: '#f8dd40', tit: 'Picnic saludable', osc: 1, svg: `<svg viewBox="-280 -260 560 520" width="540"><g transform="translate(0,80) scale(1,.55) rotate(45)"><rect x="-190" y="-190" width="380" height="380" fill="#fff"/>` +
     Array.from({ length: 16 }, (_, k) => ((k % 4) + (k >> 2)) % 2 ? '' : `<rect x="${-190 + 95 * (k % 4)}" y="${-190 + 95 * (k >> 2)}" width="95" height="95" fill="#f6364b"/>`).join('') +
     `</g><g id="manz"><circle cx="-28" cy="-80" r="70" fill="#11b351"/><circle cx="28" cy="-80" r="70" fill="#11b351"/><path d="M0 -150 Q8 -190 30 -205" stroke="#21221c" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="-185" rx="30" ry="14" fill="#21221c" transform="rotate(-25 42 -185)"/></g></svg>` },
  { id: 'e6', a: 10, bg: '#8d5dc5', tit: 'Cuerpo y mente', sub: 'Autocuidado físico y mental', svg: `<svg viewBox="-260 -240 520 480" width="500"><path id="lat" d="M0 -90 C-30 -170 -200 -170 -200 -30 C-200 70 -60 140 0 200 C60 140 200 70 200 -30 C200 -170 30 -170 0 -90Z" fill="#fff"/>
     <path d="M-150 20 L-60 20 L-30 -40 L10 90 L45 0 L150 0" fill="none" stroke="#8d5dc5" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Montserrat;background:#fff}
.esc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:300px}
.tit{font-family:"Bowlby One SC";font-size:92px;color:#fff;line-height:1;text-align:center;white-space:nowrap}
.osc .tit{color:#21221c}.sub{font-weight:800;font-size:44px;color:#fff;margin-top:18px}
.tg{display:inline-block;font-family:"Bowlby One SC";font-size:96px;line-height:1;padding:18px 36px 8px;background:#f8dd40;color:#21221c;transform:rotate(-2deg);box-shadow:0 12px 0 rgba(0,0,0,.18)}
.ic{margin-top:60px}
.grupo{position:absolute;top:1190px;left:50%;transform:translateX(calc(-50% - 32px));display:flex;flex-direction:column;width:max-content;z-index:5}
.fila{display:flex}.roja{background:#f6364b;color:#fff;font-weight:700;font-size:58px;height:126px;display:flex;align-items:center;padding:0 32px;letter-spacing:-.5px}
.mag{background:#e050b6;width:126px;height:126px}.fila,.amar{box-shadow:0 10px 24px rgba(0,0,0,.22)}
.amar{background:#f5d637;height:118px;color:#1d1a16;font-weight:700;font-size:52px;display:flex;align-items:center;justify-content:center;padding:0 40px;margin-left:auto;margin-right:-64px}
#lg{position:absolute;top:1490px;left:465px;width:150px;filter:brightness(0) drop-shadow(0 0 10px rgba(255,255,255,.55));z-index:5}
#fin{position:absolute;inset:0;background:#fff;display:flex;flex-direction:column;align-items:center;padding-top:270px;text-align:center}
.f1{white-space:nowrap;font-family:"Bowlby One SC";font-size:96px;line-height:1;color:#21221c}
.f2{font-weight:900;font-size:76px;color:#30b4e7;margin-top:14px}
.f3{font-weight:800;font-size:46px;color:#21221c;margin-top:26px}
.f4{display:inline-block;font-family:"Bowlby One SC";font-size:84px;line-height:1;padding:18px 40px 8px;background:#e55dbe;color:#fff;margin-top:44px;box-shadow:0 10px 0 #a23a87}
.cta{display:inline-block;background:#21221c;color:#fff;font-weight:900;font-size:44px;padding:22px 44px;border-radius:70px;margin-top:56px}
.cta b{color:#f8dd40}
</style></head><body>
${ESC.map(e => `<div class="esc${e.osc ? ' osc' : ''}" id="${e.id}" style="background:${e.bg}">${e.tit ? `<div class="tit">${e.tit}</div>` : `<div class="tit" style="opacity:0">¡Menos pantallas,</div>`}${e.tag ? `<div class="tg" style="margin-top:-80px" id="tg2">${e.tag}</div>` : ''}${e.sub ? `<div class="sub">${e.sub}</div>` : ''}<div class="ic">${e.svg}</div></div>`).join('')}
<div id="fin"><div class="f1" id="f1">Todos los martes</div><div class="f2" id="f2">9:00 a 10:45 hrs.</div><div class="f3" id="f3">Para jóvenes neurodivergentes</div>
<div><div class="f4" id="f4">¡Partimos en marzo!</div></div><div><div class="cta" id="cta">Inscríbete · <b>link en la bio</b></div></div></div>
<div class="grupo"><div class="fila" id="b1"><div class="roja">Preparación Física</div><div class="mag"></div></div><div class="amar" id="b2">y Habilidades Sociales</div></div>
<img id="lg" src="${logo}">
<script>
const E = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const BK = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);   // con rebote
const $ = id => document.getElementById(id);
const ESC = ${JSON.stringify(ESC.map(e => ({ id: e.id, a: e.a })))};
function pop(el, t0, t, s0 = .6) { const k = BK((t - t0) / .45); el.style.opacity = Math.min(1, (t - t0) / .15); el.style.transform = 'scale(' + (s0 + (1 - s0) * k) + ')'; }
function render(t) {
  ESC.forEach((e, i) => {
    const el = $(e.id), sig = i + 1 < ESC.length ? ESC[i + 1].a : ${FIN};
    if (t < e.a || t >= sig + .4) { el.style.display = 'none'; return; }
    el.style.display = 'flex'; el.style.zIndex = i;
    const w = e.a === 0 || e.id === 'e2' ? 1 : E((t - e.a) / .4);             // entra barriendo desde la derecha
    el.style.clipPath = 'inset(0 0 0 ' + (100 * (1 - w)) + '%)';
    const ti = el.querySelector('.tit'); if (e.id !== 'e2') pop(ti, e.a + .1, t, .8);
    const ic = el.querySelector('.ic'); pop(ic, e.a + .2, t, .5);
    const sb = el.querySelector('.sub'); if (sb) pop(sb, e.a + .35, t, .8);
  });
  // escena 1: el celular tiembla y se tacha
  const ce = $('cel'); ce.setAttribute('transform', 'rotate(' + (t < 1 ? 6 * Math.sin(t * 40) * (1 - t) : 0) + ')');
  $('c1').style.strokeDasharray = 1; $('c1').style.strokeDashoffset = 1 - E((t - .9) / .3);
  $('c2').style.strokeDasharray = 1; $('c2').style.strokeDashoffset = 1 - E((t - 1.2) / .3);
  // escena 2: «más encuentro!» y dos personas que se juntan
  pop($('tg2'), 2.05, t, .4);
  const j = E((t - 2.2) / .8); $('p1').setAttribute('transform', 'translate(' + (-260 + 165 * j) + ',60)'); $('p2').setAttribute('transform', 'translate(' + (260 - 165 * j) + ',60)');
  const c = BK((t - 2.9) / .4), lat = 1 + .08 * Math.max(0, Math.sin((t - 3) * Math.PI * 4));
  $('cor').setAttribute('transform', 'translate(0,' + (-20 * c) + ') scale(' + (c * lat) + ')'); $('cor').style.transformOrigin = '0 -120px'; $('cor').style.transformBox = 'view-box';
  // escena 3: huellas una tras otra (a tiempo con la música)
  document.querySelectorAll('.h').forEach(h => { const k = +h.dataset.k, u = (t - 4.3 - k * .35) / .2; h.style.opacity = Math.max(0, Math.min(1, u)); });
  // escena 4: ronda que gira y pelota que rebota
  $('ronda').setAttribute('transform', 'rotate(' + (t - 6) * 40 + ')');
  const pb = Math.abs(Math.sin((t - 6) * Math.PI * 2)); $('pelota').setAttribute('transform', 'translate(0,' + (-90 * pb + 40) + ') scale(' + (1 + .15 * (1 - pb)) + ',' + (1 - .12 * (1 - pb)) + ')');
  // escena 5: la manzana cae sobre el mantel
  const m = BK((t - 8.3) / .5); $('manz').setAttribute('transform', 'translate(0,' + (-260 * (1 - m)) + ')');
  // escena 6: corazón que late a tempo
  const b = (t - 10) % .5, s = 1 + .07 * Math.exp(-b * 12); $('lat').setAttribute('transform', 'scale(' + s + ')');
  // barras tipo Paco + logo
  const b1 = E((t - .3) / .4), b2 = E((t - .6) / .4);
  $('b1').style.transform = 'translateX(' + (-1200 * (1 - b1)) + 'px)'; $('b2').style.transform = 'translateX(' + (1200 * (1 - b2)) + 'px)';
  const l = E((t - .9) / .5); $('lg').style.opacity = l; $('lg').style.transform = 'translateY(' + (40 * (1 - l)) + 'px)';
  // cierre
  const fn = $('fin'), wf = E((t - ${FIN}) / .4); fn.style.display = t < ${FIN} ? 'none' : 'flex'; fn.style.zIndex = 3;
  fn.style.clipPath = 'circle(' + (150 * wf) + '% at 50% 70%)';
  pop($('f1'), ${FIN} + .2, t, .7); pop($('f2'), ${FIN} + .5, t, .7); pop($('f3'), ${FIN} + .8, t, .8); pop($('f4'), ${FIN} + 1.5, t, .3);
  const cta = $('cta'); pop(cta, ${FIN} + 2.2, t, .6);
  if (t > ${FIN} + 2.7) cta.style.transform = 'scale(' + (1 + .04 * Math.sin((t - ${FIN}) * Math.PI * 2)) + ')';
  $('f4').style.rotate = '-2deg';
}
render(0);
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
