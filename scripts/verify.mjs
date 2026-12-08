import fs from 'node:fs/promises';
import path from 'node:path';

const excluded = [/\bTID\b/i, /DeepSeek/i, /Tradutor Inteligente/i];
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const unescape = (value) => value.replace(/&(amp|lt|gt|quot|#39);/g, (_, key) => entities[key]);

async function outputFiles(root, folder = '') {
  const files = new Map();
  for (const entry of await fs.readdir(path.join(root, folder), { withFileTypes: true })) {
    const name = folder + entry.name;
    if (entry.isDirectory()) {
      for (const [child, bytes] of await outputFiles(root, `${name}/`)) files.set(child, bytes);
    } else {
      files.set(name, (await fs.stat(path.join(root, name))).size);
    }
  }
  return files;
}

// Audits markup emitted by this generator, whose attribute values are double-quoted.
function htmlReferences(html) {
  const refs = [];
  for (const tag of html.matchAll(/<(?:a|img|link|script|meta)\s[^>]+>/g)) {
    for (const match of tag[0].matchAll(/\s(?:href|src)="([^"]+)"/g)) refs.push(unescape(match[1]));
    for (const match of tag[0].matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const variant of match[1].split(',')) refs.push(unescape(variant.trim().split(/\s+/)[0]));
    }
    if (/\s(?:name|property)="(?:og:url|og:image|twitter:image)"/.test(tag[0])) {
      const content = tag[0].match(/\scontent="([^"]+)"/);
      if (content) refs.push(unescape(content[1]));
    }
  }
  return refs;
}

function registryReferences(registry) {
  return [
    registry.portrait.src, registry.social.src,
    ...Object.values(registry.photos).flatMap(({ src, variants }) => [src, ...variants.map((item) => item.src)]),
    ...Object.values(registry.certificates).flatMap(({ variants }) => variants.map((item) => item.src))
  ];
}

export async function verifyOutput(root, siteUrl) {
  const files = await outputFiles(root);
  const html = new Map();
  const errors = new Set();
  const read = (name) => fs.readFile(path.join(root, name), 'utf8');
  for (const name of files.keys()) {
    if (!name.endsWith('.html')) continue;
    const text = await read(name);
    const ids = new Set();
    for (const [, id] of text.matchAll(/<[a-z][^>]*\sid="([^"]+)"/g)) {
      const value = unescape(id);
      if (ids.has(value)) errors.add(`${name}: duplicate ID ${value}`);
      ids.add(value);
    }
    for (const term of excluded) {
      if (term.test(text)) errors.add(`${name}: excluded term (${term})`);
    }
    html.set(name, { text, ids });
  }

  function check(name, references) {
    const from = new URL(name.replace(/(^|\/)index\.html$/, '$1'), siteUrl);
    for (const ref of new Set(references)) {
      const url = new URL(ref, from);
      if (['mailto:', 'tel:', 'data:'].includes(url.protocol)) continue;
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.add(`${name}: unsupported URL scheme in ${ref}`);
        continue;
      }
      if (url.origin !== siteUrl.origin) continue;
      if (!url.pathname.startsWith(siteUrl.pathname)) {
        errors.add(`${name}: ${ref} resolves outside the deployment path`);
        continue;
      }
      const local = decodeURIComponent(url.pathname.slice(siteUrl.pathname.length));
      const target = files.has(local) ? local : `${local.replace(/\/?$/, local ? '/' : '')}index.html`;
      if (!files.has(target)) {
        errors.add(`${name}: missing target for ${ref}`);
        continue;
      }
      if (url.hash && html.has(target) && !html.get(target).ids.has(decodeURIComponent(url.hash.slice(1)))) {
        errors.add(`${name}: missing fragment for ${ref}`);
      }
    }
  }

  for (const [name, { text }] of html) check(name, htmlReferences(text));
  for (const name of files.keys()) {
    if (!name.endsWith('.css')) continue;
    const text = await read(name);
    check(name, Array.from(text.matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/g), ([, ref]) => ref));
  }
  const manifestName = 'assets/brand/site.webmanifest';
  const manifest = JSON.parse(await read(manifestName));
  check(manifestName, [manifest.scope, manifest.start_url, ...manifest.icons.map(({ src }) => src)]);
  const registryName = 'assets/img/manifest.json';
  check(registryName, registryReferences(JSON.parse(await read(registryName))));
  const sitemap = await read('sitemap.xml');
  check('sitemap.xml', Array.from(sitemap.matchAll(/(?:<loc>|href=")([^"<]+)/g), ([, ref]) => unescape(ref)));

  if (errors.size) throw new Error(`Build verification failed:\n${[...errors].map((error) => `  ${error}`).join('\n')}`);
  return { pages: html.size, bytes: [...files.values()].reduce((total, size) => total + size, 0) };
}
