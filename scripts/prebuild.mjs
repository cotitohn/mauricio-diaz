import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { FIXED_SEED } from '../src/lib/site.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const generatedDir = join(root, 'src', 'generated');
const publicDir = join(root, 'public');
const fontDir = join(root, 'scripts', 'og-fonts');
const DISPLAY = 'Bricolage Grotesque 96pt ExtraBold';
const TEXT = 'Newsreader 16pt 16pt';
const MONO = 'IBM Plex Mono';

const INK = '#271d17';
const PAPER = '#f3f0e6';
const ACCENT = '#992c25';

const REPOS = ['demos-locales', 'cotitohn.github.io'];

function monogramParts(seed) {
  const tickCount = (Number(seed) % 4) + 2;
  const notch = (Number(seed) % 7) + 1;
  const corner = Number(seed) % 4;
  const corners = [
    [8, 8],
    [84, 8],
    [84, 84],
    [8, 84],
  ];
  const [cx, cy] = corners[corner];
  const ticks = Array.from({ length: tickCount }, (_, index) => {
    const x = 18 + index * 12;
    return `<path d="M${x} 8 V15" stroke="${ACCENT}" stroke-width="1.6"/>`;
  }).join('');
  const notchY = 24 + notch * 6;
  return `
    <rect width="96" height="96" fill="${PAPER}"/>
    <rect x="3.5" y="3.5" width="89" height="89" fill="none" stroke="${INK}" stroke-width="1"/>
    <path d="M8 3.5 V8.5 M3.5 8.5 H8.5 M87.5 3.5 V8.5 M87.5 8.5 H92.5 M8 92.5 V87.5 M3.5 87.5 H8.5 M87.5 92.5 V87.5 M87.5 87.5 H92.5" stroke="${INK}" stroke-width="1" fill="none"/>
    <path d="M15 72 V30 L31 50 L47 30 V72" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="miter" stroke-linecap="square"/>
    <path d="M55 30 H66 C82 30 82 72 66 72 H55 Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="miter" stroke-linecap="square"/>
    ${ticks}
    <path d="M89 ${notchY} H96" stroke="${ACCENT}" stroke-width="1.6"/>
    <rect x="${cx}" y="${cy}" width="4.5" height="4.5" fill="${ACCENT}"/>
  `;
}

function monogramDocument(seed) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true">
  <!-- seed:${seed} -->
  ${monogramParts(seed)}
</svg>
`;
}

async function gh(pathname) {
  const response = await fetch(`https://api.github.com${pathname}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'cotitohn-mauricio-diaz-build',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`${pathname} ${response.status}`);
  }
  return response.json();
}

function pagesUrlFor(repo) {
  if (repo.name === `${repo.owner.login}.github.io`) {
    return `https://${repo.owner.login}.github.io/`;
  }
  if (repo.has_pages) {
    return `https://${repo.owner.login}.github.io/${repo.name}/`;
  }
  return null;
}

async function urlResponds(url) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'cotitohn-mauricio-diaz-build' },
    });
    return response.status >= 200 && response.status < 400;
  } catch {
    return false;
  }
}

async function readLog() {
  const entries = [];
  for (const name of REPOS) {
    try {
      const repo = await gh(`/repos/cotitohn/${name}`);
      if (repo.private) continue;
      const candidate = pagesUrlFor(repo);
      const pagesUrl = candidate && (await urlResponds(candidate)) ? candidate : null;
      entries.push({
        fullName: repo.full_name,
        description: typeof repo.description === 'string' ? repo.description : null,
        repoUrl: repo.html_url,
        pagesUrl,
        pushedAt: String(repo.pushed_at).slice(0, 10),
      });
    } catch (error) {
      console.warn(`bitacora omitida para ${name}: ${error.message}`);
    }
  }
  return entries;
}

function xml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function wrap(text, width) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function ogSvg({ seed, kicker, line }) {
  const lines = wrap(line, 46);
  const text = lines
    .map(
      (row, index) =>
        `<text x="72" y="${400 + index * 42}" fill="${INK}" font-family="${TEXT}" font-size="30">${xml(row)}</text>`,
    )
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${PAPER}"/>
  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="${INK}" stroke-width="2"/>
  <text x="72" y="120" fill="${ACCENT}" font-family="${MONO}" font-size="22">${xml(kicker)}</text>
  <text x="72" y="230" fill="${INK}" font-family="${DISPLAY}" font-size="92">Mauricio</text>
  <text x="72" y="320" fill="${INK}" font-family="${DISPLAY}" font-size="92">Diaz</text>
  ${text}
  <text x="72" y="560" fill="${INK}" font-family="${MONO}" font-size="22">cotitohn.github.io/mauricio-diaz</text>
  <svg x="900" y="130" width="210" height="210" viewBox="0 0 96 96">${monogramParts(seed)}</svg>
</svg>`;
}

function renderPng(svg, width) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      fontFiles: [
        join(fontDir, 'bricolage-grotesque-700.ttf'),
        join(fontDir, 'newsreader-400.ttf'),
        join(fontDir, 'ibm-plex-mono-400.ttf'),
      ],
      loadSystemFonts: false,
      defaultFontFamily: 'Newsreader',
    },
  });
  return resvg.render().asPng();
}

async function main() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  let seed = FIXED_SEED;
  let seedSource = 'fixed';
  try {
    const user = await gh('/users/cotitohn');
    if (typeof user.id === 'number') {
      seed = user.id;
      seedSource = 'github';
    }
  } catch (error) {
    console.warn(`semilla fija: ${error.message}`);
  }

  const log = seedSource === 'github' ? await readLog() : [];
  const facts = {
    generatedAt: new Date().toISOString().slice(0, 10),
    version: pkg.version,
    seed,
    seedSource,
    log,
  };

  await mkdir(generatedDir, { recursive: true });
  await writeFile(join(generatedDir, 'facts.json'), `${JSON.stringify(facts, null, 2)}\n`);
  const svg = monogramDocument(seed);
  await writeFile(join(generatedDir, 'monogram.svg'), svg);
  await writeFile(join(publicDir, 'favicon.svg'), svg);

  const es = JSON.parse(readFileSync(join(root, 'src/content/site/es.json'), 'utf8'));
  const en = JSON.parse(readFileSync(join(root, 'src/content/site/en.json'), 'utf8'));
  const mark = monogramDocument(seed);
  await writeFile(join(publicDir, 'apple-touch-icon.png'), renderPng(mark, 180));
  await writeFile(join(publicDir, 'monogram.png'), renderPng(mark, 512));
  await writeFile(
    join(publicDir, 'og-es.png'),
    renderPng(ogSvg({ seed, kicker: 'ES · ingeniero de producto', line: es.positioning }), 1200),
  );
  await writeFile(
    join(publicDir, 'og-en.png'),
    renderPng(ogSvg({ seed, kicker: 'EN · product engineer', line: en.positioning }), 1200),
  );
  await writeFile(
    join(publicDir, 'og-root.png'),
    renderPng(
      ogSvg({
        seed,
        kicker: 'ES · EN',
        line: 'Ingeniero de producto. Product engineer.',
      }),
      1200,
    ),
  );

  console.log(
    `prebuild seed=${seed} source=${seedSource} log=${log.length} date=${facts.generatedAt}`,
  );
}

await main();
