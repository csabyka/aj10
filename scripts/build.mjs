// Három nyelvi oldalt (/hu/, /en/, /de/) és sitemap.xml-t generál: src/template.html + src/i18n.json -> public/
// Futtatás: node scripts/build.mjs  (a wrangler a deploy/dev előtt automatikusan lefuttatja, lásd wrangler.jsonc)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const T = JSON.parse(readFileSync(root + 'src/i18n.json', 'utf8'));
const tpl = readFileSync(root + 'src/template.html', 'utf8');
const BASE = 'https://aj10.hu', LANGS = Object.keys(T);
const txt = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attr = s => txt(s).replace(/"/g, '&quot;');
const jsonStr = s => JSON.stringify(s).slice(1, -1);
const faqHtml = t => t.faq.map(([q, a]) => `<details><summary>${txt(q)}</summary><p>${txt(a)}</p></details>`).join('');

for (const l of LANGS) {
  const t = T[l], url = `${BASE}/${l}/`;
  const head = [
    `<title>${txt(t.title)}</title>`,
    `<meta name="description" content="${attr(t.desc)}">`,
    `<link rel="canonical" href="${url}">`,
    ...LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${BASE}/${x}/">`),
    `<link rel="alternate" hreflang="x-default" href="${BASE}/">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Lime &amp; Orange">`,
    `<meta property="og:title" content="${attr(t.title)}">`,
    `<meta property="og:description" content="${attr(t.desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${BASE}/img/lime_egesz.webp">`,
    `<meta property="og:locale" content="${t.og}">`,
    ...LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${T[x].og}">`),
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n');
  const faqLd = JSON.stringify(t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })), null, 2).replace(/\n/g, '\n      ');

  const html = tpl
    .replace('{{HEAD}}', () => head)
    .replace(/\{\{LANG\}\}/g, l)
    .replace(/\{\{URL\}\}/g, url)
    .replace('{{I18N}}', () => JSON.stringify(T))
    .replace('"{{FAQ_LD}}"', () => faqLd)
    .replace('{{FAQ_HTML}}', () => faqHtml(t))
    .replace(/\{\{ld\.(\w+)\}\}/g, (_, k) => jsonStr(t.ld[k]))
    .replace(/(<([a-z0-9]+)[^>]*\sdata-i="(\w+)"[^>]*>)(<\/\2>)/g, (_, open, tag, k, close) => open + txt(t[k]) + close)
    .split('<ul class="feat"></ul>').join(`<ul class="feat">${t.feat.map(f => `<li>${txt(f)}</li>`).join('')}</ul>`)
    .replace(/data-l="(\w+)"/g, (m, x) => (x === l ? m + ' aria-current="true"' : m));

  if (/\{\{[A-Za-z_.]+\}\}/.test(html)) throw new Error('Kitöltetlen sablon-token: ' + l);
  mkdirSync(`${root}public/${l}`, { recursive: true });
  writeFileSync(`${root}public/${l}/index.html`, html);
}

const day = new Date().toISOString().slice(0, 10);
const alt = LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${BASE}/${x}/"/>\n`).join('') + `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE}/"/>\n`;
writeFileSync(root + 'public/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  LANGS.map(l => `  <url>\n    <loc>${BASE}/${l}/</loc>\n    <lastmod>${day}</lastmod>\n${alt}    <priority>${l === 'hu' ? '1.0' : '0.8'}</priority>\n  </url>\n`).join('') + `</urlset>\n`);
console.log('build ok:', LANGS.map(l => `public/${l}/index.html`).join(', '), '+ sitemap.xml');
