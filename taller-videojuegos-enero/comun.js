// Piezas compartidas del Taller de Videojuegos (enero 2027): paleta negro + celeste, sprite pixel art original y datos.
const fs = require('fs'), path = require('path');
const CE = '#30b4e7', NE = '#000';
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(__dirname, '../sitio-web/assets/logo.svg')).toString('base64');
// sprite 12x14: C celeste, W blanco, K negro; dos cuadros de caminata
const CUERPO = ['....CCCC....', '...CCCCCC...', '..CCCCCCCCC.', '...WWWWWW...', '...WKWWKW...', '...WWWWWW...', '....WWWW....',
  '..CCCCCCCC..', '.WCCCCCCCCW.', '.W.CCCCCC.W.', '...CCCCCC...'];
const PIES = [['...CC..CC...', '...WW..WW...', '..WWW..WWW..'], ['..CC....CC..', '.WW......WW.', 'WWW......WWW']];
function sprite(px, f = 0, flip = false) {
  const rows = CUERPO.concat(PIES[f]); let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; const xx = flip ? 11 - x : x;
    r += `<rect x="${xx * px}" y="${y * px}" width="${px + .5}" height="${px + .5}" fill="${ch === 'C' ? CE : ch === 'W' ? '#fff' : NE}"/>`; }));
  return `<svg width="${12 * px}" height="${14 * px}" viewBox="0 0 ${12 * px} ${14 * px}" shape-rendering="crispEdges">${r}</svg>`;
}
const MONEDA = ['.CCCC.', 'CCWWCC', 'CWCCWC', 'CWCCWC', 'CCWWCC', '.CCCC.'];
function moneda(px) { let r = ''; MONEDA.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') r += `<rect x="${x * px}" y="${y * px}" width="${px + .5}" height="${px + .5}" fill="${ch === 'C' ? CE : '#fff'}"/>`; }));
  return `<svg width="${6 * px}" height="${6 * px}" shape-rendering="crispEdges">${r}</svg>`; }
// El grupo de la mañana (4, 6, 8 y 11 de enero) ya se llenó: solo se promociona el de la tarde.
const G2 = { n: 'Nuevo grupo · Tarde', f: '11, 13, 15 y 18 de enero', h: '15:00 a 17:00 hrs.' };
const FUENTES = '<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Press+Start+2P&family=Montserrat:wght@600;700;800;900&display=block" rel="stylesheet">';
module.exports = { CE, NE, logo, sprite, moneda, G2, FUENTES };
