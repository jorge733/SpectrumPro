// Datos y colores compartidos por generar.js (posts) y carrusel.js (carrusel 1080x1920).
const RJ = '#f6364b', MO = '#8d5dc5', VE = '#11b351', AZ = '#30b4e7', AM = '#f8dd40', RO = '#e55dbe';
const FRANJA = [RJ, MO, VE, AZ, AM, RO];

// Íconos simples (originales) para cada taller
const ICONOS = {
  stop: c => `<svg viewBox="0 0 200 200"><rect x="22" y="58" width="120" height="84" rx="14" fill="${c}"/><circle cx="58" cy="44" r="22" fill="none" stroke="${c}" stroke-width="12"/><circle cx="108" cy="44" r="22" fill="none" stroke="${c}" stroke-width="12"/><path d="M142 84l40-22v76l-40-22z" fill="${c}"/><circle cx="64" cy="100" r="16" fill="#000"/><circle cx="64" cy="100" r="6" fill="${c}"/><rect x="92" y="88" width="34" height="10" rx="5" fill="#000"/></svg>`,
  digital: c => `<svg viewBox="0 0 200 200"><rect x="20" y="34" width="150" height="112" rx="16" fill="none" stroke="${c}" stroke-width="12"/><path d="M48 118c18-44 40-44 54-14s34 24 46-22" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M150 150l34-34 12 12-34 34-18 6z" fill="${c}"/><rect x="70" y="160" width="60" height="12" rx="6" fill="${c}"/></svg>`,
  rol: c => `<svg viewBox="0 0 200 200"><path d="M100 14l76 44v84l-76 44-76-44V58z" fill="${c}"/><path d="M100 14L60 84h80zM60 84l40 70 40-70M24 58l36 26M176 58l-36 26M24 142l36-58M176 142l-36-58M100 154v32" fill="none" stroke="#000" stroke-width="6" stroke-linejoin="round"/><text x="100" y="128" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="34" fill="#000">20</text></svg>`,
  mesa: c => `<svg viewBox="0 0 200 200"><rect x="18" y="70" width="90" height="90" rx="18" fill="${c}" transform="rotate(-10 63 115)"/><g fill="#000"><circle cx="42" cy="98" r="9"/><circle cx="84" cy="90" r="9"/><circle cx="63" cy="115" r="9"/><circle cx="44" cy="140" r="9"/><circle cx="86" cy="132" r="9"/></g><circle cx="150" cy="58" r="22" fill="${c}"/><path d="M134 84h32l10 66h-52z" fill="${c}"/><rect x="116" y="150" width="68" height="16" rx="8" fill="${c}"/></svg>`,
};
const T = [
  { id: 'stop-motion', nom: ['Animación', 'Stop Motion'], c: RJ, ic: 'stop', dias: 'Lunes y martes', hora: '10:00 a 12:00 hrs.', fechas: '4, 5, 11 y 12 de enero' },
  { id: 'animacion-digital', nom: ['Animación', 'Digital'], c: AZ, ic: 'digital', dias: 'Jueves 17:00 a 19:00 hrs.<br>Sábados 16:00 a 18:00 hrs.', hora: null, fechas: '7, 9, 14 y 16 de enero' },
  { id: 'juegos-de-rol', nom: ['Juegos', 'de Rol'], c: MO, ic: 'rol', dias: 'Viernes y sábados', hora: '18:00 a 20:00 hrs.', fechas: '8, 9, 15 y 16 de enero' },
  { id: 'juegos-de-mesa', nom: ['Juegos', 'de Mesa'], c: VE, ic: 'mesa', dias: 'Martes y jueves', hora: '10:00 a 12:00 hrs.', fechas: '19, 21, 26 y 28 de enero' },
];
module.exports = { RJ, MO, VE, AZ, AM, RO, FRANJA, ICONOS, T };
