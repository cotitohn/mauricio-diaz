import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = process.argv[2] ?? 'http://127.0.0.1:4173';
const out = process.argv[3] ?? '/opt/cursor/artifacts/capturas';
await mkdir(out, { recursive: true });

const pages = [
  ['root', `${origin}/mauricio-diaz/`],
  ['es', `${origin}/mauricio-diaz/es/`],
  ['en', `${origin}/mauricio-diaz/en/`],
];
const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/local/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const problems = [];

async function shoot(page, file) {
  await page.screenshot({ path: `${out}/${file}.png`, fullPage: true });
  const box = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    text: document.body.innerText.length,
    h1: document.querySelectorAll('h1').length,
  }));
  if (box.scrollWidth > box.clientWidth + 1) {
    problems.push(`${file} desborda: ${box.scrollWidth} > ${box.clientWidth}`);
  }
  if (box.h1 !== 1) problems.push(`${file} h1=${box.h1}`);
  if (box.text < 200) problems.push(`${file} texto corto ${box.text}`);
}

for (const [name, url] of pages) {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(url, { waitUntil: 'networkidle' });
    await shoot(page, `${name}-${viewport.name}-normal`);
    if (errors.length) problems.push(`${name} ${viewport.name} errores: ${errors.join('; ')}`);
    await context.close();

    const reduced = await browser.newContext({ viewport });
    const reducedPage = await reduced.newPage();
    await reducedPage.emulateMedia({ reducedMotion: 'reduce' });
    await reducedPage.goto(url, { waitUntil: 'networkidle' });
    await shoot(reducedPage, `${name}-${viewport.name}-reduced-motion`);
    await reduced.close();

    const plain = await browser.newContext({ viewport, javaScriptEnabled: false });
    const plainPage = await plain.newPage();
    await plainPage.goto(url, { waitUntil: 'networkidle' });
    await shoot(plainPage, `${name}-${viewport.name}-sin-js`);
    await plain.close();
  }
}

await browser.close();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`capturas en ${out}`);
