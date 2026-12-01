import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { PHONE_DISPLAY, PHONE_E164, wa } from '../src/lib/site.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ORIGIN = 'https://cotitohn.github.io/mauricio-diaz';
const errors = [];

function fail(message) {
  errors.push(message);
}

function read(path) {
  return readFileSync(join(dist, path), 'utf8');
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, acc);
    else acc.push(path);
  }
  return acc;
}

function textsOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function links(html) {
  return [...html.matchAll(/<link\b[^>]*>/g)].map((match) => match[0]);
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}="([^"]*)"`));
  return match ? match[1] : null;
}

function hreflangMap(html) {
  const map = {};
  for (const tag of links(html)) {
    const rel = attr(tag, 'rel');
    if (rel !== 'alternate') continue;
    const lang = attr(tag, 'hreflang');
    const href = attr(tag, 'href');
    if (lang && href) map[lang] = href;
  }
  return map;
}

function canonical(html) {
  for (const tag of links(html)) {
    if (attr(tag, 'rel') === 'canonical') return attr(tag, 'href');
  }
  return null;
}

function jsonLd(html) {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) return null;
  return JSON.parse(match[1]);
}

function countH1(html) {
  return [...html.matchAll(/<h1\b/g)].length;
}

const expectedAlternates = {
  es: `${ORIGIN}/es/`,
  en: `${ORIGIN}/en/`,
  'x-default': `${ORIGIN}/`,
};

const pages = {
  'index.html': `${ORIGIN}/`,
  'es/index.html': `${ORIGIN}/es/`,
  'en/index.html': `${ORIGIN}/en/`,
};

for (const [file, url] of Object.entries(pages)) {
  if (!existsSync(join(dist, file))) fail(`falta ${file}`);
  else {
    const html = read(file);
    if (countH1(html) !== 1) fail(`${file} tiene ${countH1(html)} h1`);
    if (!html.includes('<html lang="')) fail(`${file} sin lang`);
    if (canonical(html) !== url) fail(`${file} canonical ${canonical(html)} != ${url}`);
    const map = hreflangMap(html);
    for (const [lang, href] of Object.entries(expectedAlternates)) {
      if (map[lang] !== href) fail(`${file} hreflang ${lang} = ${map[lang]}`);
    }
    if (!html.includes('<title>')) fail(`${file} sin title`);
    if (!html.includes('name="description"')) fail(`${file} sin description`);
    if (!html.includes(`property="og:url" content="${url}"`)) fail(`${file} og:url`);
    if (!html.includes('property="og:type" content="profile"')) fail(`${file} og:type`);
    if (!html.includes('name="twitter:card" content="summary_large_image"')) fail(`${file} twitter`);
    if (/<meta[^>]+http-equiv="refresh"/i.test(html)) fail(`${file} redirige con meta refresh`);
    if (/google-site-verification|msvalidate\.01/i.test(html)) fail(`${file} tiene meta de verificación inventada`);
    if (/<script\b[^>]*\ssrc=/i.test(html)) fail(`${file} carga JavaScript`);
    const text = textsOf(html);
    if (text.length < 400) fail(`${file} texto visible corto (${text.length})`);
    if (!text.includes('Mauricio Diaz')) fail(`${file} no dice el nombre`);
    const data = jsonLd(html);
    if (!data) fail(`${file} sin JSON-LD`);
    else validateGraph(file, data, url);
  }
}

function validateGraph(file, data, url) {
  if (data['@context'] !== 'https://schema.org') fail(`${file} @context`);
  const graph = data['@graph'];
  if (!Array.isArray(graph)) {
    fail(`${file} sin @graph`);
    return;
  }
  const types = graph.map((node) => node['@type']);
  for (const type of ['WebSite', 'Person', 'Organization']) {
    if (!types.includes(type)) fail(`${file} JSON-LD sin ${type}`);
  }
  const person = graph.find((node) => node['@type'] === 'Person');
  if (person.name !== 'Mauricio Diaz') fail(`${file} Person.name`);
  if (person.alternateName) fail(`${file} tiene alternateName`);
  if (person.nationality?.name !== 'Honduras') fail(`${file} nationality`);
  const same = [...(person.sameAs ?? [])].sort();
  const want = [
    'https://github.com/cotitohn',
    'https://www.linkedin.com/in/mauriciodiazhn/',
  ].sort();
  if (same.join('|') !== want.join('|')) fail(`${file} sameAs ${same.join(', ')}`);
  if (!String(person.url).startsWith(ORIGIN)) fail(`${file} person url`);
  if (!String(person.image).startsWith(`${ORIGIN}/`)) fail(`${file} person image`);
  const org = graph.find((node) => node['@type'] === 'Organization');
  if (org.name !== 'CotitoHN Autonomous Digital Studio') fail(`${file} org name`);
  if (org.url !== 'https://cotitohn.github.io/') fail(`${file} org url`);
  if (org.founder?.['@id'] !== person['@id']) fail(`${file} org founder`);
  if (file.startsWith('es/') && person.jobTitle !== 'Ingeniero de producto') fail('jobTitle ES');
  if (file.startsWith('en/') && person.jobTitle !== 'Product Engineer') fail('jobTitle EN');
  if (file !== 'index.html') {
    if (!types.includes('ProfilePage')) fail(`${file} sin ProfilePage`);
    if (!types.includes('FAQPage')) fail(`${file} sin FAQPage`);
    const profile = graph.find((node) => node['@type'] === 'ProfilePage');
    if (profile.url !== url) fail(`${file} ProfilePage url`);
    if (profile.mainEntity?.['@id'] !== person['@id']) fail(`${file} mainEntity`);
  }
  const blob = JSON.stringify(data);
  if (!blob.includes(ORIGIN)) fail(`${file} JSON-LD sin URL del sitio`);
}

const esHtml = read('es/index.html');
const enHtml = read('en/index.html');
const esCopy = JSON.parse(readFileSync(join(root, 'src/content/site/es.json'), 'utf8'));
const enCopy = JSON.parse(readFileSync(join(root, 'src/content/site/en.json'), 'utf8'));

function assertCopy(copy, html, label) {
  const facts = JSON.parse(readFileSync(join(root, 'src/generated/facts.json'), 'utf8'));
  const strings = [];
  const walkValue = (value) => {
    if (typeof value === 'string') strings.push(value);
    else if (Array.isArray(value)) value.forEach(walkValue);
    else if (value && typeof value === 'object') Object.values(value).forEach(walkValue);
  };
  walkValue(copy);
  for (const value of strings) {
    if (facts.seedSource === 'github' && value === copy.cotas.seedFixed) continue;
    if (facts.seedSource !== 'github' && value === copy.cotas.seedLive) continue;
    const filled = value
      .replaceAll('{date}', facts.generatedAt)
      .replaceAll('{seed}', String(facts.seed));
    if (filled.includes('{') || filled.includes('__') || filled.length < 24) continue;
    const decoded = html
      .replaceAll('&#39;', "'")
      .replaceAll('&quot;', '"')
      .replaceAll('&amp;', '&');
    if (!decoded.includes(filled)) fail(`${label} no incluye: ${filled.slice(0, 90)}`);
  }
  const href = wa(copy.hero.waMessage);
  if (!html.includes(href)) fail(`${label} WhatsApp no usa encodeURIComponent`);
  if (!html.includes(PHONE_DISPLAY)) fail(`${label} sin teléfono visible`);
  const scripts = [...html.matchAll(/<script\b([^>]*)>/g)];
  for (const script of scripts) {
    if (!script[1].includes('application/ld+json')) fail(`${label} tiene un script que no es JSON-LD`);
  }
}

assertCopy(esCopy, esHtml, 'es');
assertCopy(enCopy, enHtml, 'en');

if (!esHtml.includes(`https://wa.me/${PHONE_E164}?text=`)) fail('falta wa.me');
if (textsOf(esHtml).length < 1500) fail('el HTML en español no trae el texto completo');
if (textsOf(enHtml).length < 1500) fail('el HTML en inglés no trae el texto completo');

const forbidden = [
  /Mauricio Antonio/i,
  /Diaz Martinez/i,
  /Martinez/i,
  /\bSAP\b/,
  /Business One/i,
  /\.NET/,
  /microservicio/i,
  /microservice/i,
  /\bERP\b/,
  /Riverpod/i,
  /gtag\(/,
  /googletagmanager/i,
  /goatcounter/i,
  /cloudflareinsights/i,
  /plausible/i,
  /indexnow/i,
  /Vera Universe/i,
];

for (const file of walk(dist)) {
  if (!['.html', '.txt', '.md', '.xml'].includes(extname(file))) continue;
  const text = readFileSync(file, 'utf8');
  if (text.includes('__PAGE_WEIGHT__') || text.includes('__JS_WEIGHT__')) {
    fail(`${file} conserva un token de build`);
  }
  for (const pattern of forbidden) {
    if (pattern.test(text)) fail(`${file} contiene ${pattern}`);
  }
}

const required = [
  'llms.txt',
  'llms-full.txt',
  'en/llms.txt',
  'en/llms-full.txt',
  'es/index.md',
  'en/index.md',
  'index.md',
  'robots.txt',
  'sitemap-index.xml',
  '404.html',
  'favicon.svg',
  'apple-touch-icon.png',
  'monogram.png',
  'og-es.png',
  'og-en.png',
  'og-root.png',
];
for (const file of required) {
  if (!existsSync(join(dist, file))) fail(`falta ${file}`);
}

const robots = read('robots.txt');
for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User']) {
  if (!robots.includes(`User-agent: ${agent}`)) fail(`robots sin ${agent}`);
}
for (const agent of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot']) {
  const block = robots.split(`User-agent: ${agent}`)[1] ?? '';
  if (!block.startsWith('\nDisallow: /')) fail(`robots no bloquea ${agent}`);
}
if (!robots.includes('Sitemap: https://cotitohn.github.io/mauricio-diaz/sitemap-index.xml')) {
  fail('sitemap de robots no es absoluto');
}

const rootRobots = readFileSync(join(root, 'docs/robots-raiz.txt'), 'utf8');
if (!rootRobots.includes('Disallow: /mauricio-diaz/')) fail('docs/robots-raiz.txt sin bloqueo acotado');
if (!rootRobots.includes('Sitemap: https://cotitohn.github.io/mauricio-diaz/sitemap-index.xml')) {
  fail('docs/robots-raiz.txt sin sitemap absoluto');
}

const sitemapIndex = read('sitemap-index.xml');
const childHref = sitemapIndex.match(/<loc>([^<]+)<\/loc>/)?.[1];
if (!childHref || !childHref.startsWith(`${ORIGIN}/`)) fail(`sitemap index ${childHref}`);
const childName = childHref ? childHref.slice(`${ORIGIN}/`.length) : '';
if (!childName || !existsSync(join(dist, childName))) fail('falta el sitemap hijo');
else {
  const child = read(childName);
  for (const url of Object.values(pages)) {
    if (!child.includes(`<loc>${url}</loc>`)) fail(`sitemap sin ${url}`);
  }
  for (const href of Object.values(expectedAlternates)) {
    if (!child.includes(href)) fail(`sitemap sin alternate ${href}`);
  }
  if (!child.includes('hreflang="x-default"')) fail('sitemap sin x-default');
}

for (const file of ['llms.txt', 'llms-full.txt', 'en/llms.txt', 'en/llms-full.txt', 'es/index.md', 'en/index.md']) {
  const text = read(file);
  if (!text.includes('Mauricio Diaz')) fail(`${file} sin el nombre`);
  if (!text.includes('https://wa.me/50433957261?text=')) fail(`${file} sin WhatsApp`);
}

const notFound = read('404.html');
if (!/noindex/.test(notFound)) fail('404 sin noindex');
if (countH1(notFound) !== 1) fail('404 h1');

function localPath(urlPath) {
  if (!urlPath.startsWith('/mauricio-diaz/')) return null;
  return join(dist, decodeURIComponent(urlPath.slice('/mauricio-diaz/'.length).split('?')[0]));
}

function measure(html) {
  const files = new Set();
  for (const tag of html.match(/<link\b[^>]*>/g) ?? []) {
    if (!/rel="stylesheet"/.test(tag)) continue;
    const href = attr(tag, 'href');
    const file = href && localPath(href);
    if (file) files.add(file);
  }
  for (const cssFile of [...files]) {
    const css = readFileSync(cssFile, 'utf8');
    for (const match of css.matchAll(/url\(([^)]+)\)/g)) {
      const raw = match[1].trim().replace(/^['"]|['"]$/g, '');
      const file = localPath(raw);
      if (file) files.add(file);
    }
  }
  const favicon = localPath('/mauricio-diaz/favicon.svg');
  if (favicon) files.add(favicon);
  for (const match of html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)) {
    const file = localPath(match[1]);
    if (file) files.add(file);
  }
  let gzip = gzipSync(Buffer.from(html)).length;
  for (const file of files) gzip += gzipSync(readFileSync(file)).length;
  const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)];
  let jsGzip = 0;
  for (const match of scripts) {
    const file = localPath(match[1]);
    if (file) jsGzip += gzipSync(readFileSync(file)).length;
  }
  return { gzip, jsGzip };
}

const budget = measure(esHtml);
if (budget.jsGzip > 80 * 1024) fail(`JS gzip ${budget.jsGzip} supera 80 KB`);
if (budget.gzip > 1.2 * 1024 * 1024) fail(`primer load gzip ${budget.gzip} supera 1.2 MB`);

for (const html of [esHtml, enHtml, read('index.html')]) {
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (url.startsWith('#') || url.startsWith('https://') || url.startsWith('http://')) continue;
    if (!url.startsWith('/mauricio-diaz/')) fail(`ruta sin base: ${url}`);
  }
}

function oklchToLin(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const clip = (x) => Math.min(1, Math.max(0, x));
  return [clip(r), clip(g), clip(bl)];
}
function lum([r, g, b]) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const L1 = lum(oklchToLin(...a));
  const L2 = lum(oklchToLin(...b));
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}
const paper = [0.955, 0.014, 95];
const ink = [0.24, 0.02, 50];
const muted = [0.4, 0.025, 60];
const accent = [0.46, 0.145, 28];
if (contrast(ink, paper) < 4.5) fail('contraste tinta');
if (contrast(muted, paper) < 4.5) fail('contraste cota');
if (contrast(accent, paper) < 4.5) fail('contraste acento');

const shown = Number(esHtml.match(/gzip: (\d+) KB/)?.[1]);
const actualKb = Math.round(budget.gzip / 1024);
if (shown !== actualKb) fail(`la cota dice ${shown} KB y el archivo pesa ${actualKb} KB gzip`);

if (errors.length) {
  console.error(errors.map((item) => `- ${item}`).join('\n'));
  process.exit(1);
}

console.log(
  `validate ok · primer load /es/ ${actualKb} KB gzip · JS ${Math.round(budget.jsGzip / 1024)} KB gzip · texto ES ${textsOf(esHtml).length} caracteres`,
);
