import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPageMd, renderRootMd } from '../src/lib/render-text.mjs';

function readJson(path) {
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const PREFIX = '/mauricio-diaz/';

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, acc);
    else acc.push(path);
  }
  return acc;
}

function localPath(urlPath) {
  if (!urlPath.startsWith(PREFIX)) return null;
  const rel = decodeURIComponent(urlPath.slice(PREFIX.length).split('?')[0]);
  return join(dist, rel);
}

function linkedStyles(html) {
  const files = [];
  for (const tag of html.match(/<link\b[^>]*>/g) ?? []) {
    if (!/rel="stylesheet"/.test(tag)) continue;
    const href = tag.match(/href="([^"]+)"/);
    if (!href) continue;
    const file = localPath(href[1]);
    if (file) files.push(file);
  }
  return files;
}

function cssUrls(cssText) {
  const files = [];
  for (const match of cssText.matchAll(/url\(([^)]+)\)/g)) {
    const raw = match[1].trim().replace(/^['"]|['"]$/g, '');
    const file = localPath(raw);
    if (file) files.push(file);
  }
  return files;
}

function scriptFiles(html) {
  return [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)]
    .map((match) => localPath(match[1]))
    .filter(Boolean);
}

function gzipLen(buffer) {
  return gzipSync(buffer).length;
}

function images(html) {
  return [...html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)]
    .map((match) => localPath(match[1]))
    .filter(Boolean);
}

function measure(html) {
  const styles = linkedStyles(html);
  const fonts = styles.flatMap((file) => cssUrls(readFileSync(file, 'utf8')));
  const favicon = localPath('/mauricio-diaz/favicon.svg');
  const files = [...new Set([...styles, ...fonts, favicon, ...images(html)])];
  let raw = Buffer.byteLength(html);
  let gzip = gzipLen(Buffer.from(html));
  for (const file of files) {
    const bytes = readFileSync(file);
    raw += bytes.length;
    gzip += gzipLen(bytes);
  }
  const scripts = scriptFiles(html);
  let jsGzip = 0;
  for (const file of scripts) jsGzip += gzipLen(readFileSync(file));
  return { raw, gzip, jsGzip, files: files.length, scripts: scripts.length };
}

function apply(html, weightLabel, jsLabel) {
  return html.replaceAll('__PAGE_WEIGHT__', weightLabel).replaceAll('__JS_WEIGHT__', jsLabel);
}

const esPath = join(dist, 'es', 'index.html');
const template = readFileSync(esPath, 'utf8');
let weightLabel = '__PAGE_WEIGHT__';
let jsLabel = '__JS_WEIGHT__';
let measured = measure(template);
for (let attempt = 0; attempt < 6; attempt += 1) {
  const nextWeight = `${Math.round(measured.gzip / 1024)} KB`;
  const nextJs = `${Math.round(measured.jsGzip / 1024)} KB`;
  if (nextWeight === weightLabel && nextJs === jsLabel) break;
  weightLabel = nextWeight;
  jsLabel = nextJs;
  measured = measure(apply(template, weightLabel, jsLabel));
}

const textExt = new Set(['.html', '.txt', '.xml', '.svg', '.json', '.js', '.css']);
for (const file of walk(dist)) {
  if (!textExt.has(extname(file))) continue;
  const text = readFileSync(file, 'utf8');
  if (!text.includes('__PAGE_WEIGHT__') && !text.includes('__JS_WEIGHT__')) continue;
  writeFileSync(file, apply(text, weightLabel, jsLabel));
}

const facts = readJson('src/generated/facts.json');
const es = readJson('src/content/site/es.json');
const en = readJson('src/content/site/en.json');
const gate = readJson('src/content/gate.json');
writeFileSync(join(dist, 'index.md'), apply(renderRootMd(gate, facts), weightLabel, jsLabel));
writeFileSync(join(dist, 'es', 'index.md'), apply(renderPageMd(es, facts), weightLabel, jsLabel));
writeFileSync(join(dist, 'en', 'index.md'), apply(renderPageMd(en, facts), weightLabel, jsLabel));

console.log(
  `postbuild ${JSON.stringify({
    esFirstLoadGzipBytes: measured.gzip,
    esFirstLoadRawBytes: measured.raw,
    esFirstLoadLabel: weightLabel,
    jsGzipBytes: measured.jsGzip,
    jsLabel,
    assetFiles: measured.files,
    scriptFiles: measured.scripts,
  })}`,
);
