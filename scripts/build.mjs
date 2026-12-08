import fs from 'node:fs/promises';
import { existsSync, renameSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { en } from '../src/content/en.mjs';
import { pt } from '../src/content/pt.mjs';
import { CERTIFICATES, PHOTOS, PROJECTS, languages, routes, site } from '../src/content/shared.mjs';
import { portugueseRedirect } from '../src/lib/components.mjs';
import { esc, makeContext } from '../src/lib/html.mjs';
import { archivePage } from '../src/pages/archive.mjs';
import { homePage } from '../src/pages/home.mjs';
import { notFoundPage } from '../src/pages/notFound.mjs';
import { projectPage } from '../src/pages/project.mjs';
import { verifyOutput } from './verify.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const dictionaries = { pt, en };
const templates = { home: homePage, archive: archivePage, notFound: notFoundPage };
const projectRoutes = new Set(PROJECTS.map(({ id }) => id));
const publishedExtensions = {
  brand: ['.svg', '.png', '.webmanifest'],
  css: ['.css'],
  fonts: ['.woff2', '.txt'],
  img: ['.webp'],
  js: ['.js']
};

function deploymentUrl(input) {
  const url = new URL(input);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must be an absolute HTTP(S) site URL without credentials, a query or a fragment.');
  }
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

async function copyAssets(output) {
  async function copyFolder(source, target, extensions) {
    await fs.mkdir(target, { recursive: true });
    for (const entry of await fs.readdir(source, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const input = path.join(source, entry.name);
      const destination = path.join(target, entry.name);
      if (entry.isDirectory()) await copyFolder(input, destination, extensions);
      else if (entry.isFile() && extensions.includes(path.extname(entry.name))) await fs.copyFile(input, destination);
      else throw new Error(`Unexpected file in publishable assets: ${path.relative(root, input)}`);
    }
  }
  for (const [group, extensions] of Object.entries(publishedExtensions)) {
    const source = path.join(root, 'assets', group);
    if (!(await fs.lstat(source)).isDirectory()) throw new Error(`Expected an asset directory: ${source}`);
    await copyFolder(source, path.join(output, 'assets', group), extensions);
  }
}

function writeSitemap(siteUrl) {
  const url = (route) => esc(new URL(route, siteUrl).href);
  const entries = Object.entries(routes).filter(([key]) => key !== 'notFound').flatMap(([, pair]) => {
    const alternates = Object.entries({ ...languages, default: 'x-default' })
      .map(([lang, locale]) => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${url(pair[lang] ?? pair.pt)}"/>`)
      .join('\n');
    return Object.keys(languages).map((lang) => `  <url>\n    <loc>${url(pair[lang])}</loc>\n${alternates}\n  </url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
}

function imageRegistry() {
  return {
    portrait: site.portrait,
    social: site.socialImage,
    photos: PHOTOS,
    certificates: Object.fromEntries(CERTIFICATES.map(({ id, preview }) => [id, {
      variants: [700, 1400].map((width) => ({ src: `certs/${preview}-${width}w.webp`, width }))
    }]))
  };
}

function publish(output, previous) {
  try {
    renameSync(dist, previous);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  try {
    renameSync(output, dist);
  } catch (error) {
    if (!existsSync(dist) && existsSync(previous)) renameSync(previous, dist);
    throw error;
  }
}

async function build() {
  const siteUrl = deploymentUrl(process.env.SITE_URL || site.url);
  const staging = await fs.mkdtemp(path.join(root, '.dist-build-'));
  const output = path.join(staging, 'site');
  const previous = path.join(staging, 'previous');
  const context = (lang, routeKey) => makeContext({ lang, routeKey, dictionary: dictionaries[lang], siteUrl });
  const write = async (target, content) => {
    const file = path.join(output, target);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, content);
  };

  try {
    await copyAssets(output);
    for (const [key, pair] of Object.entries(routes)) {
      const render = templates[key] || (projectRoutes.has(key) && projectPage);
      if (!render) throw new Error(`No template for route ${key}`);
      for (const lang of Object.keys(languages)) {
        const route = pair[lang];
        const target = !route || route.endsWith('/') ? `${route}index.html` : route;
        await write(target, render(context(lang, key)));
      }
    }
    await write('pt/index.html', portugueseRedirect(context('pt', 'home')));
    await write('sitemap.xml', writeSitemap(siteUrl));
    await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', siteUrl).href}\n`);
    await write('.nojekyll', '');
    await write('assets/img/manifest.json', JSON.stringify(imageRegistry(), null, 2) + '\n');

    const { pages, bytes } = await verifyOutput(output, siteUrl);
    publish(output, previous);
    console.log(`Built and verified dist/ — ${pages} HTML files, ${(bytes / 1024 ** 2).toFixed(2)} MiB (${siteUrl.href}).`);
  } finally {
    // Keep the last working output available if publication and rollback both fail.
    if (existsSync(previous) && !existsSync(dist)) {
      console.error(`Previous build is available at ${path.relative(root, previous)}/.`);
    } else {
      await fs.rm(staging, { recursive: true, force: true });
    }
  }
}

build().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
