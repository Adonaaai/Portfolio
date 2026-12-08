import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { open, readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const watchMode = process.argv.includes('--watch');
const host = '127.0.0.1';
const port = Number(process.env.PORT || 4321);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535.');
const localUrl = `http://${host}:${port}/`;

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

function rebuild() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(root, 'scripts', 'build.mjs')], {
      stdio: 'inherit',
      env: { ...process.env, SITE_URL: localUrl }
    });
    child.once('exit', (code) => resolve(code === 0));
    child.once('error', (error) => {
      console.error(error.message);
      resolve(false);
    });
  });
}

async function mountPath() {
  if (watchMode) {
    if (!await rebuild()) throw new Error('Initial build failed.');
    return '/';
  }
  const html = await readFile(path.join(dist, 'index.html'), 'utf8')
    .catch((error) => {
      if (error.code === 'ENOENT') throw new Error('Run npm run build before npm run preview.');
      throw error;
    });
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) throw new Error('dist/index.html has no canonical URL. Run npm run build.');
  return new URL(canonical).pathname;
}

const basePath = await mountPath();
const decodedBase = decodeURIComponent(basePath);
const reloadPath = `${basePath}__live-reload`;
const clients = new Set();
const reloadSnippet = `<script>new EventSource(${JSON.stringify(reloadPath)}).addEventListener('reload', () => location.reload());</script>`;

function redirect(response, target) {
  response.writeHead(308, { Location: target, 'Cache-Control': 'no-store' }).end();
}

function plain(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }).end(message);
}

async function kind(file) {
  try {
    return await stat(file);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

async function serve(request, response) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD');
    plain(response, 405, 'Method not allowed');
    return;
  }
  let url, pathname;
  try {
    url = new URL(request.url, localUrl);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    plain(response, 400, 'Invalid URL');
    return;
  }
  if (watchMode && url.pathname === reloadPath && request.method === 'GET') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    response.write('retry: 1000\n\n');
    clients.add(response);
    response.on('close', () => clients.delete(response));
    return;
  }
  if (basePath !== '/' && (pathname === '/' || pathname === decodedBase.slice(0, -1))) {
    redirect(response, basePath + url.search);
    return;
  }
  if (!pathname.startsWith(decodedBase) || pathname.includes('\0')) {
    plain(response, 404, 'Not found');
    return;
  }

  const relative = pathname.slice(decodedBase.length);
  let file = path.resolve(dist, relative);
  if (file !== dist && !file.startsWith(dist + path.sep)) {
    plain(response, 404, 'Not found');
    return;
  }
  let info = await kind(file);
  if (info?.isDirectory()) {
    file = path.join(file, 'index.html');
    info = await kind(file);
    if (info?.isFile() && !url.pathname.endsWith('/')) {
      redirect(response, `${url.pathname}/${url.search}`);
      return;
    }
  }
  let status = 200;
  if (!info?.isFile()) {
    file = path.join(dist, relative === 'en' || relative.startsWith('en/') ? 'en/404.html' : '404.html');
    status = 404;
  }
  const extension = path.extname(file);
  const headers = { 'Content-Type': mime[extension] || 'application/octet-stream', 'Cache-Control': 'no-store' };
  if (request.method === 'HEAD') {
    response.writeHead(status, headers).end();
  } else if (watchMode && extension === '.html') {
    const html = await readFile(file, 'utf8');
    response.writeHead(status, headers).end(html.replace('</body>', `${reloadSnippet}</body>`));
  } else {
    const handle = await open(file);
    const stream = handle.createReadStream();
    stream.once('error', () => response.destroy());
    response.once('close', () => stream.destroy());
    response.writeHead(status, headers);
    stream.pipe(response);
  }
}

const server = createServer((request, response) => {
  serve(request, response).catch((error) => {
    console.error(error.message);
    if (response.headersSent) response.destroy();
    else plain(response, 500, 'Unable to serve the build');
  });
});

if (watchMode) {
  let timer;
  let building = false;
  let queued = false;
  const run = async () => {
    if (building) {
      queued = true;
      return;
    }
    building = true;
    if (await rebuild()) {
      for (const client of clients) client.write('event: reload\ndata: rebuilt\n\n');
    }
    building = false;
    if (queued) {
      queued = false;
      await run();
    }
  };
  for (const folder of ['src', 'assets', 'scripts']) {
    watch(path.join(root, folder), { recursive: true }, (_event, filename) => {
      if (folder === 'assets' && (filename === 'source' || filename?.startsWith(`source${path.sep}`))) return;
      clearTimeout(timer);
      timer = setTimeout(run, 120);
    });
  }
}

server.listen(port, host, () => {
  console.log(`${watchMode ? 'Dev' : 'Preview'}: ${new URL(basePath, localUrl).href}`);
});
