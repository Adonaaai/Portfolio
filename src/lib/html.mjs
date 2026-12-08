import { posix } from 'node:path';
import { languages, routes } from '../content/shared.mjs';

export function esc(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

const voidTags = new Set(['img', 'meta', 'link']);

// Template children can be other elements or plain text. Only this helper
// creates trusted markup; copy and attribute values are always escaped.
class Element {
  constructor(html) {
    this.html = html;
  }

  toString() {
    return this.html;
  }
}

export function h(tag, { text, ...attributes } = {}, ...children) {
  const attrs = Object.entries(attributes)
    .filter(([, value]) => value != null && value !== false)
    .map(([name, value]) => value === true ? ` ${name}` : ` ${name}="${esc(value)}"`)
    .join('');
  if (voidTags.has(tag)) return new Element(`<${tag}${attrs}>`);

  const body = [text, ...children].flat(Infinity)
    .filter((value) => value != null && value !== false)
    .map((value) => value instanceof Element ? String(value) : esc(value))
    .join('');
  return new Element(`<${tag}${attrs}>${body}</${tag}>`);
}

export function link(href, children, { class: className, label } = {}) {
  const protocol = new URL(href).protocol;
  if (protocol !== 'https:' && protocol !== 'mailto:') throw new Error(`Unexpected external link: ${href}`);
  return h('a', {
    href, class: className, 'aria-label': label,
    ...(protocol === 'https:' ? { target: '_blank', rel: 'noopener noreferrer' } : {})
  }, children);
}

export function makeContext({ lang, routeKey, dictionary, siteUrl }) {
  const route = routes[routeKey][lang];
  const folder = route.endsWith('/') ? route : posix.dirname(route);
  const absolute = (target) => new URL(target, siteUrl).href;
  const local = (target) => {
    // GitHub Pages can serve 404.html at any missing URL, at any depth.
    if (routeKey === 'notFound') return new URL(target, siteUrl).pathname;
    const relative = posix.relative(folder || '.', target || '.');
    if (!relative) return './';
    return target.endsWith('/') || !target ? `${relative}/` : relative;
  };
  const formatDate = new Intl.DateTimeFormat(lang === 'pt' ? languages.pt : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  return {
    lang, routeKey, absolute,
    t: (key) => {
      const value = key.split('.').reduce((node, part) => node?.[part], dictionary);
      if (value === undefined) throw new Error(`Missing translation: ${lang}.${key}`);
      return value;
    },
    asset: (target) => local(`assets/${target}`),
    routeHref: (key, language = lang, fragment) => `${local(routes[key][language])}${fragment ? `#${fragment}` : ''}`,
    fmtDate: (iso) => formatDate.format(new Date(`${iso}T00:00:00Z`))
  };
}
