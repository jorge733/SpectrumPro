// Escribe sitio-web/_redirects (el formato de Cloudflare) a partir de las redirecciones de sitio-web/vercel.json,
// para que los dos hostings publiquen las mismas direcciones mientras dura la migración.
// Lo llama revisteros.mjs cada vez que actualiza vercel.json; también se puede correr solo:
//   node herramientas/redirecciones.mjs
// Notas:
// - La redirección de www.spectrumpro.cl a spectrumpro.cl depende del dominio y no cabe en _redirects:
//   en Cloudflare se hace con una regla de redirección (ver README, «Publicar en Cloudflare»).
// - Los «rewrites» de la plantilla de Revisteros no se copian: en Cloudflare una regla 200 taparía
//   también las páginas estáticas de los tomos. Lo resuelve 404.html, que carga la plantilla cuando
//   la dirección es un tomo o artículo que aún no tiene página estática.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITIO = join(dirname(fileURLToPath(import.meta.url)), '..', 'sitio-web');

export function escribirRedirects() {
  const vercel = JSON.parse(readFileSync(join(SITIO, 'vercel.json'), 'utf8'));
  const lineas = (vercel.redirects || [])
    .filter(r => !r.has && !/^https?:/.test(r.source))
    .map(r => `${r.source} ${r.destination} ${r.permanent === false ? 302 : 301}`);
  const texto = '# Generado por herramientas/redirecciones.mjs a partir de vercel.json. No editar a mano.\n' + lineas.join('\n') + '\n';
  writeFileSync(join(SITIO, '_redirects'), texto);
  return lineas.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`_redirects: ${escribirRedirects()} redirecciones.`);
