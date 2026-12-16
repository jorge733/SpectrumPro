// Calendario de los talleres de verano de enero 2027 (uso interno / para compartir): grilla del mes con cada sesión
// en el color de su taller y leyenda con días y horarios. Salida: calendario-enero-2027.png (2000 px de ancho) y .pdf.
// Uso: node generar.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const RJ = '#f6364b', MO = '#8d5dc5', VE = '#11b351', AZ = '#30b4e7', AM = '#f8dd40', RO = '#e55dbe', GR = '#21221c', NA = '#ff8a1f';
// [nombre, color, color de texto, sesiones: [día, horario]]
const T = [
  ['Cortometraje 1', RO, '#fff', [4, 5, 6, 7].map(d => [d, '10:00–13:00']).concat([[8, '10:00–18:00 ⭐']]), 'Lun a vie 4–8 · 10:00–13:00 · vie hasta 18:00'],
  ['Cortometraje 2', NA, '#fff', [11, 12, 13, 14].map(d => [d, '10:00–13:00']).concat([[15, '10:00–18:00 ⭐']]), 'Lun a vie 11–15 · 10:00–13:00 · vie hasta 18:00'],
  ['Stop Motion', RJ, '#fff', [4, 5, 11, 12].map(d => [d, '10:00–12:00']), 'Lun y mar · 4, 5, 11 y 12 · 10:00–12:00'],
  ['Videojuegos', AM, GR, [4, 6, 8, 11].map(d => [d, '11:00–12:45']), 'Lun, mié y vie · 4, 6, 8 y 11 · 11:00–12:45'],
  ['Animación Digital', AZ, '#fff', [[7, '17:00–19:00'], [9, '16:00–18:00'], [14, '17:00–19:00'], [16, '16:00–18:00']], 'Jue 17:00–19:00 · sáb 16:00–18:00 · 7, 9, 14 y 16'],
  ['Juegos de Rol', MO, '#fff', [8, 9, 15, 16].map(d => [d, '18:00–20:00']), 'Vie y sáb · 8, 9, 15 y 16 · 18:00–20:00'],
  ['Juegos de Mesa', VE, '#fff', [19, 21, 26, 28].map(d => [d, '10:00–12:00']), 'Mar y jue · 19, 21, 26 y 28 · 10:00–12:00'],
];
const porDia = {}; T.forEach(([n, c, tc, ses]) => ses.forEach(([d, h]) => (porDia[d] = porDia[d] || []).push({ n, c, tc, h })));
Object.values(porDia).forEach(l => l.sort((a, b) => a.h.localeCompare(b.h)));
const INI = 4;  // 1 de enero de 2027 es viernes (lunes = 0)
const celdas = []; for (let i = 0; i < 35; i++) { const d = i - INI + 1; celdas.push(d >= 1 && d <= 31 ? d : null); }
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@600;700;800;900&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:2000px;padding-bottom:50px;background:#fff;color:${GR};font-family:Montserrat;position:relative;overflow:hidden}
.top{display:flex;align-items:center;justify-content:space-between;padding:44px 60px 26px}
h1{font-family:'Bowlby One SC';font-weight:400;font-size:76px;line-height:1}h1 span{display:inline-block;background:${RJ};color:#fff;padding:10px 26px 0;transform:rotate(-1.5deg);margin-left:14px}
.sub{font-weight:800;font-size:28px;margin-top:10px;color:#555}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;padding:0 60px}
.dn{background:${GR};color:#fff;font-weight:900;font-size:24px;text-align:center;padding:10px 0;border-radius:12px}
.c{min-height:178px;border:3px solid #e6e6e6;border-radius:14px;padding:8px 9px;display:flex;flex-direction:column;gap:5px;overflow:hidden}
.c.v{background:#f4f4f4;border-color:#f4f4f4}.r1{min-height:96px}.c.fin{background:#fafafa}
.n{font-family:'Bowlby One SC';font-size:30px;line-height:1;margin-bottom:2px}
.p{border-radius:9px;padding:6px 10px;font-size:18px;line-height:1.2;font-weight:800}.p b{display:block;font-weight:900;font-size:19px}
.ley{display:flex;flex-wrap:wrap;gap:12px 18px;padding:26px 60px 0}
.l{display:flex;align-items:center;gap:12px;width:900px;font-size:22px;font-weight:700}.l i{width:30px;height:30px;border-radius:8px;flex:none}.l b{font-weight:900}
.franja{position:absolute;left:0;right:0;bottom:0;height:18px;display:flex}.franja i{flex:1}
</style></head><body>
<div class="top"><div><h1>Talleres de Verano<span>Enero 2027</span></h1><div class="sub">SpectrumPro · calendario de sesiones</div></div><img src="${logo}" style="width:130px"></div>
<div class="grid">${DIAS.map(d => `<div class="dn">${d}</div>`).join('')}
${celdas.map((d, i) => d ? `<div class="c${i % 7 > 4 ? ' fin' : ''}${i < 7 ? ' r1' : ''}"><div class="n">${d}</div>${(porDia[d] || []).map(s => `<div class="p" style="background:${s.c};color:${s.tc}"><b>${s.n}</b>${s.h}</div>`).join('')}</div>` : '<div class="c v r1"></div>').join('')}</div>
<div class="ley">${T.map(([n, c, , , det]) => `<div class="l"><i style="background:${c}"></i><span><b>${n}</b> · ${det}</span></div>`).join('')}</div>
<div class="franja">${[RJ, MO, VE, AZ, AM, RO].map(c => `<i style="background:${c}"></i>`).join('')}</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2000, height: 1500 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const H = await p.evaluate(() => document.body.scrollHeight); await p.setViewportSize({ width: 2000, height: H });
  await p.screenshot({ path: path.join(__dirname, 'calendario-enero-2027.png') });
  await p.pdf({ path: path.join(__dirname, 'calendario-enero-2027.pdf'), width: '2000px', height: H + 'px', printBackground: true, pageRanges: '1' });
  await b.close();
})();
