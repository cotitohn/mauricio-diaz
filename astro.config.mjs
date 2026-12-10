import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { defineConfig } from 'astro/config';

const prebuild = spawnSync(process.execPath, ['scripts/prebuild.mjs'], {
  stdio: 'inherit',
});
if (prebuild.status !== 0) {
  throw new Error('prebuild failed');
}

readFileSync(new URL('./src/generated/facts.json', import.meta.url), 'utf8');

export default defineConfig({
  site: 'https://cotitohn.github.io',
  base: '/mauricio-diaz',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});