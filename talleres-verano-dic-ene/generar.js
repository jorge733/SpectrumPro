// «Talleres de verano · Diciembre y Enero»: post 4:5 y capas del reel 9:16, en fondo negro y fondo blanco.
// Misma línea que historia-talleres-verano: Bowlby One SC (parecida a la letra del logo), Montserrat y el logo a color.
// Uso: node generar.js [carpeta-capas]   (sin carpeta solo genera los posts y las portadas)
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const CAPAS = process.argv[2];
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', AM = '#f8dd40', GR = '#21221c';
const TEMAS = { negro: { fondo: GR, texto: '#fff', suave: 'rgba(255,255,255,.8)' }, blanco: { fondo: '#ffffff', texto: GR, suave: 'rgba(33,34,28,.7)' } };
const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Montserrat:wght@700;800&display=block" rel="stylesheet">`;
const css = (t, alto) => `*{margin:0;box-sizing:border-box}
body{width:1080px;height:${alto}px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:${t.texto}}
.fondo{position:absolute;inset:0;background:${t.fondo}}
.bw{font-family:'Bowlby One SC';font-weight:400}
.c{position:absolute;left:0;right:0;text-align:center}
.a{line-height:.9}.b{display:inline-block;background:${AM};color:${GR};line-height:.9;transform:rotate(-2deg)}
.meses{display:flex;justify-content:center;gap:30px}.oc{visibility:hidden}.meses span{color:#fff;border-radius:999px;line-height:1}
.cta{position:absolute;background:${AM};color:${GR};display:flex;align-items:center}
.cta i{border-left:26px solid transparent;border-right:26px solid transparent;border-top:30px solid ${GR}}
.pie{font-weight:800;color:${t.suave}}`;
// Piezas, cada una con su posición. Para el reel se renderiza cada pieza sola (capa transparente).
const piezas = {
  reel: t => ({
    logo: `<img src="${logo}" style="position:absolute;left:50%;top:250px;width:380px;transform:translateX(-50%)">`,
    talleres: `<div class="c bw a" style="top:690px;font-size:200px">Talleres</div>`,
    verano: `<div class="c bw" style="top:890px"><span class="b" style="font-size:138px;padding:10px 36px 0">de verano</span></div>`,
    mes1: `<div class="c meses bw" style="top:1112px"><span class="" style="background:${AZ};font-size:64px;padding:22px 40px 16px">Diciembre</span><span class="oc" style="background:${RO};font-size:64px;padding:22px 40px 16px">Enero</span></div>`,
    mes2: `<div class="c meses bw" style="top:1112px"><span class="oc" style="background:${AZ};font-size:64px;padding:22px 40px 16px">Diciembre</span><span class="" style="background:${RO};font-size:64px;padding:22px 40px 16px">Enero</span></div>`,
    cta: `<div class="cta" style="left:72px;right:72px;top:1300px;height:330px;border-radius:44px;flex-direction:column;padding-top:34px"><b class="bw" style="font-size:90px;line-height:1">¡Inscríbete ya!</b><i style="margin-top:14px"></i></div>`,
    pie: `<div class="c pie" style="top:1688px;font-size:32px">Providencia · Cupos limitados</div>`,
  }),
  // pauta: igual al reel, pero el recuadro va completo y la flecha apunta al botón del anuncio
  // (abajo quedan libres ~300 px, donde Instagram pone «Más información» o «Enviar mensaje»)
  pauta: t => Object.assign(piezas.reel(t), {
    cta: `<div class="cta" style="left:72px;right:72px;top:1300px;height:250px;border-radius:44px;flex-direction:column;justify-content:center;gap:16px"><b class="bw" style="font-size:90px;line-height:1">¡Inscríbete ya!</b><span style="font-weight:800;font-size:38px">Toca abajo para inscribirte</span><i></i></div>`,
    pie: `<div class="c pie" style="top:1584px;font-size:32px">Providencia · Cupos limitados</div>`,
  }),
  // reel publicado: no admite links, así que el recuadro remite al link de la bio
  bio: t => Object.assign(piezas.reel(t), {
    cta: `<div class="cta" style="left:72px;right:72px;top:1300px;height:250px;border-radius:44px;flex-direction:column;justify-content:center;gap:18px"><b class="bw" style="font-size:90px;line-height:1">¡Inscríbete ya!</b><span style="font-weight:800;font-size:44px">Link en la bio</span></div>`,
    pie: `<div class="c pie" style="top:1584px;font-size:32px">Providencia · Cupos limitados</div>`,
  }),
  post: t => ({
    logo: `<img src="${logo}" style="position:absolute;left:50%;top:76px;width:250px;transform:translateX(-50%)">`,
    talleres: `<div class="c bw a" style="top:372px;font-size:168px">Talleres</div>`,
    verano: `<div class="c bw" style="top:540px"><span class="b" style="font-size:118px;padding:8px 32px 0">de verano</span></div>`,
    mes1: `<div class="c meses bw" style="top:732px"><span class="" style="background:${AZ};font-size:56px;padding:20px 36px 14px">Diciembre</span><span class="oc" style="background:${RO};font-size:56px;padding:20px 36px 14px">Enero</span></div>`,
    mes2: `<div class="c meses bw" style="top:732px"><span class="oc" style="background:${AZ};font-size:56px;padding:20px 36px 14px">Diciembre</span><span class="" style="background:${RO};font-size:56px;padding:20px 36px 14px">Enero</span></div>`,
    cta: `<div class="cta" style="left:110px;right:110px;top:900px;height:150px;border-radius:999px;justify-content:center;gap:26px"><b class="bw" style="font-size:66px;line-height:1">¡Inscríbete ya!</b><span style="font-weight:800;font-size:32px">link en la bio</span></div>`,
    pie: `<div class="c pie" style="top:1150px;font-size:30px">Providencia · Cupos limitados</div>`,
  }),
};
const pagina = (t, alto, cuerpo, conFondo) => `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${css(t, alto)}</style></head><body>${conFondo ? '<div class="fondo"></div>' : ''}${cuerpo}</body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [nt, t] of Object.entries(TEMAS)) {
    for (const [formato, alto] of [['post', 1350], ['reel', 1920], ['pauta', 1920], ['bio', 1920]]) {
      const p = await b.newPage({ viewport: { width: 1080, height: alto } }); const pz = piezas[formato](t);
      await p.setContent(pagina(t, alto, Object.values(pz).join(''), true), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
      const nombre = { post: `post-talleres-verano-${nt}.png`, reel: `portada-historia-link-${nt}.png`, pauta: `historia-pauta-${nt}.png`, bio: `portada-reel-${nt}.png` }[formato];
      await p.screenshot({ path: path.join(__dirname, nombre) }); console.log(nombre);
      if (formato !== 'post' && CAPAS) {   // capas sueltas para animar
        const dir = path.join(CAPAS, formato === 'reel' ? nt : nt + '-' + formato); fs.mkdirSync(dir, { recursive: true });
        for (const [n, h] of Object.entries(pz)) {
          await p.setContent(pagina(t, alto, h, false), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
          await p.screenshot({ path: path.join(dir, n + '.png'), omitBackground: true });
        }
      }
      await p.close();
    }
  }
  await b.close();
})();
