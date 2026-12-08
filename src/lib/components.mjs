import { h, esc, jsonLd, loadTemplate } from './html.mjs';
import { CERTIFICATES, LINKS, PHOTOS, SECTIONS, languages, routes, site } from '../content/shared.mjs';

const locales = { pt: 'pt_BR', en: 'en_US' };
const latinFonts = ['anton-latin-400-normal', 'archivo-latin-wght-normal', 'jetbrains-mono-latin-wght-normal'];
const layoutTemplate = loadTemplate('layout');

function head(ctx, { title, description, structuredData }) {
  const { lang, routeKey, t, asset, absolute } = ctx;
  const indexable = routeKey !== 'notFound';
  const canonical = absolute(routes[routeKey][lang]);
  const other = lang === 'pt' ? 'en' : 'pt';
  const image = site.socialImage;
  const social = {
    'og:type': 'website',
    'og:url': canonical,
    'og:title': title,
    'og:description': description,
    'og:site_name': site.name,
    'og:locale': locales[lang],
    'og:locale:alternate': locales[other],
    'og:image': absolute(`assets/img/${image.src}`),
    'og:image:width': image.width,
    'og:image:height': image.height,
    'og:image:alt': t('meta.socialImageAlt')
  };
  const card = {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': social['og:image'],
    'twitter:image:alt': social['og:image:alt']
  };
  const alternate = (code, hreflang) => h('link', {
    rel: 'alternate', hreflang, href: absolute(routes[routeKey][code])
  });
  const nodes = [
    h('meta', { charset: 'utf-8' }),
    h('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }),
    h('title', { text: title }),
    h('meta', { name: 'description', content: description }),
    h('meta', { name: 'theme-color', content: '#0a0a0c' }),
    h('meta', { name: 'color-scheme', content: 'dark' }),
    ...(indexable ? [
      h('link', { rel: 'canonical', href: canonical }),
      ...Object.entries(languages).map(([code, locale]) => alternate(code, locale)),
      alternate('pt', 'x-default'),
      ...Object.entries(social).map(([property, content]) => h('meta', { property, content })),
      ...Object.entries(card).map(([name, content]) => h('meta', { name, content }))
    ] : [h('meta', { name: 'robots', content: 'noindex, follow' })]),
    h('link', { rel: 'icon', href: asset('brand/favicon.svg'), type: 'image/svg+xml', sizes: 'any' }),
    h('link', { rel: 'icon', href: asset('brand/icon-192.png'), type: 'image/png', sizes: '192x192' }),
    h('link', { rel: 'apple-touch-icon', href: asset('brand/apple-touch-icon.png'), sizes: '180x180' }),
    h('link', { rel: 'manifest', href: asset('brand/site.webmanifest') }),
    ...latinFonts.map((name) => h('link', {
      rel: 'preload', as: 'font', href: asset(`fonts/${name}.woff2`), type: 'font/woff2', crossorigin: true
    })),
    h('link', { rel: 'stylesheet', href: asset('css/fonts.css') }),
    h('link', { rel: 'stylesheet', href: asset('css/main.css') }),
    h('script', { defer: true, src: asset('js/main.js') })
  ];
  if (structuredData) nodes.push(jsonLd(structuredData));
  return nodes;
}

function navigation({ lang, routeKey, routeHref, t }) {
  const isHome = routeKey === 'home';
  return {
    brandHref: isHome ? '#top' : routeHref('home'),
    navLinks: SECTIONS.map((id) => {
      const isArchive = id === 'archive';
      const href = isArchive ? routeHref('archive') : isHome ? `#${id}` : routeHref('home', lang, id);
      return h('a', {
        href, class: 'mono', 'data-section': isHome && !isArchive ? id : null,
        'aria-current': isArchive && routeKey === 'archive' ? 'page' : null,
        text: t(`nav.${id}`)
      });
    }),
    languageLinks: Object.entries(languages).map(([code, locale]) => h('a', {
      class: 'lang__btn mono', href: routeHref(routeKey, code), lang: locale, hreflang: locale,
      'data-language': code, 'aria-current': lang === code ? 'page' : null,
      'aria-label': code === 'pt' ? 'Português' : 'English', text: code.toUpperCase()
    }))
  };
}

export function layout(ctx, meta, content) {
  const { lang, routeKey, t } = ctx;
  return `${layoutTemplate({
    ...navigation(ctx), brandLogo: ctx.asset('brand/logo.svg'), locale: languages[lang], lang, routeKey, site,
    ui: t('ui'), head: head(ctx, meta), content, dialogs: dialogs(ctx)
  })}\n`;
}

export function sectionHead(t, namespace, id) {
  const section = t(namespace);
  return h('header', { class: 'shead' },
    h('p', { class: 'mono kicker', text: section.kicker }),
    h('h2', { id: `${id}-title`, class: 'display shead__title', text: section.title }),
    section.intro && h('p', { class: 'shead__intro', text: section.intro }));
}

export function person(ctx) {
  return {
    '@type': 'Person',
    name: site.name,
    url: ctx.absolute(routes.home[ctx.lang]),
    image: ctx.absolute(`assets/img/${site.portrait.src}`),
    jobTitle: ctx.t('meta.jobTitle'),
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: site.region, addressCountry: site.country },
    sameAs: [LINKS.github, LINKS.linkedin],
    knowsAbout: ctx.t('meta.knowsAbout')
  };
}

export function photo({ t, asset }, id, extra = '') {
  const { group, size, src, width, height, variants } = PHOTOS[id];
  const caption = t(`photos.${id}`);
  const info = t(`photoInfo.${id}`);
  const groupLabel = t(`ui.filters.${group}`);
  const sizes = extra.includes('case__ph--0') ? '(max-width: 960px) 92vw, 45vw'
    : extra.includes('case__ph') ? '(max-width: 350px) 92vw, (max-width: 960px) 45vw, 25vw'
    : extra.includes('tl__ph') ? '(max-width: 480px) 86vw, 340px'
    : '(max-width: 350px) 92vw, (max-width: 960px) 44vw, 32vw';
  const srcset = variants.map((variant) => `${asset(`img/${variant.src}`)} ${variant.width}w`).join(', ');
  return h('figure', { class: `ph ph--${size} ${extra}`.trim(), 'data-group': group },
    h('span', { class: 'ph__wrap' },
      h('a', {
        class: 'ph__btn', href: asset(`img/${src}`), 'aria-label': `${t('ui.zoom')}: ${caption}`,
        'data-photo': id, 'data-caption': caption, 'data-info': info, 'data-group-label': groupLabel
      },
      h('span', { class: 'ph__frame' },
        h('img', {
          src: asset(`img/${src}`), srcset, sizes: `auto, ${sizes}`, width, height,
          alt: caption, loading: 'lazy', decoding: 'async'
        })),
      h('span', { class: 'ph__tag mono', 'aria-hidden': 'true', text: groupLabel }),
      h('span', { class: 'ph__info', 'aria-hidden': 'true' },
        h('span', { class: 'ph__info-text mono', text: info }),
        h('span', { class: 'ph__hint mono', text: `${t('ui.clickHint')} ↗` })))),
    h('figcaption', { class: 'mono', text: caption }));
}

export function certificateDetails({ t, fmtDate }, certificate) {
  const { id, from, to, hours } = certificate;
  const { title, issuer } = t(`archive.items.${id}`);
  const period = to ? `${fmtDate(from)} → ${fmtDate(to)}` : fmtDate(from);
  return { title, details: `${issuer} · ${period}${hours ? ` · ${hours} h` : ''}` };
}

export function certificateLink(ctx, id, label, className) {
  const certificate = CERTIFICATES.find((item) => item.id === id);
  const { title, details } = certificateDetails(ctx, certificate);
  return h('a', {
    href: ctx.asset(`img/certs/${certificate.preview}-1400w.webp`),
    class: className, 'aria-label': `${label}: ${title}`, 'data-certificate': title, 'data-details': details, text: label
  });
}

function dialogs({ t, routeKey }) {
  if (routeKey === 'notFound') return null;
  const button = (className, label, symbol, control) => h('button', {
    type: 'button', class: className, 'aria-label': label, [control]: true, autofocus: control === 'data-close', text: symbol
  });
  const caption = (className) => h('p', { class: className });
  const close = t('ui.close');
  return [
    h('dialog', { class: 'lb', 'aria-label': t('ui.photoViewer'), 'data-of': t('ui.of'), 'data-missing': t('ui.photoMissing') },
      h('div', { class: 'lb__inner' },
        button('lb__close btn', close, '✕', 'data-close'),
        h('div', { class: 'lb__stage' },
          button('lb__nav lb__nav--prev', t('ui.prevPhoto'), '←', 'data-prev'),
          h('div', { class: 'lb__media' }),
          button('lb__nav lb__nav--next', t('ui.nextPhoto'), '→', 'data-next')),
        h('div', { class: 'lb__cap', 'aria-live': 'polite' },
          caption('mono lb__count'), caption('lb__title'), caption('mono lb__info')))),
    (routeKey === 'home' || routeKey === 'archive') && h('dialog', {
      class: 'dlg', 'aria-labelledby': 'dlg-title', 'data-missing': t('ui.docMissing')
    }, h('div', { class: 'dlg__inner' },
      button('btn btn--ink dlg__close', close, close, 'data-close'),
      h('h2', { id: 'dlg-title', class: 'display' }),
      caption('mono dlg__details'),
      h('div', { class: 'dlg__media' })))
  ];
}

export function portugueseRedirect(ctx) {
  const canonical = esc(ctx.absolute(routes.home.pt));
  const title = esc(ctx.t('meta.title'));
  const label = esc(ctx.t('ui.backHome'));
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url=../">
  <link rel="canonical" href="${canonical}">
  <title>${title}</title>
  <script>location.replace('../' + location.search + location.hash);</script>
</head>
<body><p><a href="../">${label}</a></p></body>
</html>
`;
}
