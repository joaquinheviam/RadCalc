// Genera public/sitemap.xml a partir del registro de calculadoras, con una
// URL por idioma x calculadora + la portada de cada idioma. Se corre solo
// (antes de "vite build", como script "prebuild" de npm) para que quede
// siempre sincronizado cuando se agregue o quite una calculadora, sin tener
// que acordarse de actualizarlo a mano.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { calculators } from '../src/calculators/registry.js';
import { LAST_UPDATED } from '../src/criteria/lastUpdated.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_URL = 'https://radiocalc.app';
const LANGS = ['es', 'en'];

// Fecha de esta build, en formato YYYY-MM-DD, usada como <lastmod> de todas
// las URLs. No refleja cuándo cambió cada calculadora puntual (el checkout
// de git en el entorno de build pisa los mtimes reales de los archivos, así
// que no son confiables como fuente de esa fecha por página), pero sí le da
// a Google una señal de frescura real: cada vez que se publica una build
// nueva, el sitemap completo queda con la fecha de esa publicación en vez de
// quedar sin ninguna fecha (como estaba antes), que es lo que le impedía a
// Google priorizar qué tan reciente es el contenido.
const BUILD_DATE = new Date().toISOString().slice(0, 10);
// Cada calculadora usa su propia fecha de última actualización
// (src/criteria/lastUpdated.js, que scripts/calc-dates.mjs genera desde el
// historial de git justo antes de este script). Si no hay fecha, se usa la
// de la build. La portada usa la fecha de la build.
const calcDate = (id) => (LAST_UPDATED && LAST_UPDATED[id]) || BUILD_DATE;

const urls = [];
for (const lang of LANGS) {
  urls.push({ loc: `${BASE_URL}/${lang}/`, lastmod: BUILD_DATE });
  for (const cc of calculators) {
    // Barra final a propósito: mismo motivo que en App.jsx / seoHead.js —
    // asegura que el archivo estático .../calc/<id>/index.html se resuelva.
    urls.push({ loc: `${BASE_URL}/${lang}/calc/${cc.id}/`, lastmod: calcDate(cc.id) });
  }
}

// Licencia y términos en texto plano (scripts/postbuild.mjs la copia a dist/).
urls.push({ loc: `${BASE_URL}/LICENSE.txt`, lastmod: '2026-12-20' });

const body = urls
  .map(({ loc, lastmod }) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n  </url>`)
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

const outPath = join(__dirname, '..', 'public', 'sitemap.xml');
writeFileSync(outPath, xml);
console.log(`sitemap.xml generado con ${urls.length} URLs (${LANGS.length} idiomas x ${calculators.length} calculadoras + portada de cada idioma + licencia).`);
