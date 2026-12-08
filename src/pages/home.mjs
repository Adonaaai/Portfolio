import { h, link } from '../lib/html.mjs';
import { sectionHead, photo, certificateLink, layout, person } from '../lib/components.mjs';
import { EXPERIENCES, LINKS, PROJECTS, RESEARCH, STATS, TIMELINE, site } from '../content/shared.mjs';

function hero(ctx) {
  const { t, asset } = ctx;
  const first = t('hero.firstName');
  const last = t('hero.lastName');
  const { src, width, height } = site.portrait;

  return h('section', { class: 'hero halftone', 'aria-labelledby': 'hero-title' },
    h('div', { class: 'hero__inner' },
      h('div', { class: 'hero__message' },
        h('p', { class: 'mono hero__coords', text: t('hero.coords') }),
        h('h1', { id: 'hero-title', class: 'display hero__title', 'aria-label': `${first} ${last}` },
          h('span', { class: 'misreg', 'data-text': first, text: first }),
          h('span', { class: 'misreg misreg--b', 'data-text': last, text: last })),
        h('div', { class: 'hero__copy' },
          h('p', { class: 'hero__role mono', text: t('hero.role') }),
          h('p', { class: 'hero__lead', text: t('hero.lead') }),
          h('div', { class: 'hero__cta' },
            h('a', { class: 'btn btn--coral', href: '#work' }, t('hero.ctaWork'),
              h('span', { class: 'hero__arrow', 'aria-hidden': 'true', text: '↓' })),
            h('a', { class: 'btn', href: '#contact' }, t('hero.ctaContact'),
              h('span', { class: 'hero__arrow', 'aria-hidden': 'true', text: '→' }))))),
      h('figure', { class: 'portrait' },
        h('img', { src: asset(`img/${src}`), alt: t('hero.portraitAlt'), width, height, decoding: 'async', fetchpriority: 'high' })),
      h('p', { class: 'hero__motto display', text: t('hero.motto') })));
}

function work(ctx) {
  const { t, routeHref } = ctx;
  return h('section', { id: 'work', class: 'sec', 'aria-labelledby': 'work-title' },
    sectionHead(t, 'work', 'work'),
    PROJECTS.map(({ id, index, photos }) => {
      const { name, tag, summary } = t(`work.${id}`);
      return h('article', { id: `case-${id}`, class: 'case', 'aria-labelledby': `card-${id}-title` },
        h('div', { class: 'case__num display', 'aria-hidden': 'true', text: index }),
        h('div', { class: 'case__text' },
          h('p', { class: 'mono tag', text: tag }),
          h('h3', { class: 'display case__name', id: `card-${id}-title`, text: name }),
          h('p', { class: 'case__summary', text: summary }),
          h('a', { class: 'btn btn--cyan', href: routeHref(id), 'aria-label': `${t('ui.readProject')}: ${name}`, text: t('ui.readProject') })),
        h('div', { class: 'case__photos' }, photo(ctx, photos[0], 'case__ph case__ph--0')));
    }));
}

function research(ctx) {
  const { t, fmtDate } = ctx;
  const k = 'research.expotec';
  const row = (label, text) => h('div', { class: 'rrow' }, h('dt', { class: 'mono', text: t(label) }), h('dd', { text: t(text) }));
  return h('section', { id: 'research', class: 'sec sec--paper', 'aria-labelledby': 'research-title' },
    sectionHead(t, 'research', 'research'),
    h('article', { class: 'feature' },
      h('p', { class: 'mono tag', text: `${t(`${k}.label`)} · ${t(`${k}.name`)} · ${fmtDate(RESEARCH.date)}` }),
      h('h3', { class: 'display feature__title', text: t(`${k}.researchTitle`) }),
      h('div', { class: 'feature__grid' },
        h('div', {},
          h('dl', { class: 'feature__dl' },
            row(`${k}.topicLabel`, `${k}.topic`),
            row(`${k}.contextLabel`, `${k}.context`),
            row(`${k}.roleLabel`, `${k}.role`),
            row(`${k}.experienceLabel`, `${k}.experience`)),
          certificateLink(ctx, RESEARCH.certificate, t(`${k}.certLabel`), 'btn btn--ink')),
        h('div', { class: 'feature__photos' }, RESEARCH.photos.map((id) => photo(ctx, id))))));
}

function journey(ctx) {
  const { t } = ctx;
  const paras = t('journey.paragraphs');
  return h('section', { id: 'journey', class: 'sec', 'aria-labelledby': 'journey-title' },
    sectionHead(t, 'journey', 'journey'),
    h('div', { class: 'story' },
      h('div', { class: 'story__text' }, paras.map((p) => h('p', { text: p }))),
      h('blockquote', { class: 'display pull', text: t('journey.pullquote') })),
    h('h3', { class: 'mono sub', text: t('journey.timelineTitle') }),
    h('ol', { class: 'tl' },
      TIMELINE.map((m) => h('li', { class: 'tl__item' },
        h('p', { class: 'mono tl__date', text: t(`journey.timeline.${m.id}.date`) }),
        h('h4', { class: 'tl__title', text: t(`journey.timeline.${m.id}.title`) }),
        h('p', { text: t(`journey.timeline.${m.id}.text`) }),
        m.photos.map((id) => photo(ctx, id, 'tl__ph'))))));
}

function experience(ctx) {
  const { t } = ctx;
  return h('section', { id: 'experience', class: 'sec sec--paper', 'aria-labelledby': 'experience-title' },
    sectionHead(t, 'experience', 'experience'),
    h('ul', { class: 'xp' },
      EXPERIENCES.map((e) => h('li', { class: 'xp__row' },
        h('p', { class: 'mono xp__meta', text: t(`experience.items.${e.id}.meta`) }),
        h('div', { class: 'xp__body' },
          h('h3', { class: 'display xp__name', text: t(`experience.items.${e.id}.name`) }),
          h('p', { text: t(`experience.items.${e.id}.text`) })),
        e.photos.length ? h('div', { class: 'xp__ph' }, e.photos.map((id) => photo(ctx, id))) : null))),
    h('h3', { class: 'mono sub', text: t('experience.skillsTitle') }),
    h('ul', { class: 'skills' }, t('experience.skills').map((s) => h('li', { text: s }))));
}

function archiveTeaser({ t, routeHref }) {
  return h('section', { id: 'archive', class: 'sec', 'aria-labelledby': 'archive-title' },
    sectionHead(t, 'archiveTeaser', 'archive'),
    h('div', { class: 'page-actions' },
      h('a', { class: 'btn', href: routeHref('archive', undefined, 'certificates'), text: t('archive.certsTitle') }),
      h('a', { class: 'btn', href: routeHref('archive', undefined, 'gallery'), text: t('archive.photosTitle') })));
}

function tech(ctx) {
  const { t } = ctx;
  return h('section', { id: 'tech', class: 'sec sec--paper', 'aria-labelledby': 'tech-title' },
    sectionHead(t, 'tech', 'tech'),
    h('div', { class: 'tech' },
      t('tech.groups').map((g) => h('div', { class: 'tech__col' },
        h('h3', { class: 'mono sub', text: g.name }),
        h('ul', {}, g.items.map((i) => h('li', { class: 'tech__item', tabindex: '0' },
          h('span', { class: 'tech__name', text: i.name }),
          h('span', { class: 'tech__note mono', text: i.note }))))))));
}

function contact(ctx) {
  const { t } = ctx;
  const item = (label, href, text) =>
    h('li', {}, h('span', { class: 'mono', text: label }), link(href, [text, ' ↗'], { class: 'big-link display' }));
  return h('section', { id: 'contact', class: 'sec halftone', 'aria-labelledby': 'contact-title' },
    sectionHead(t, 'contact', 'contact'),
    h('p', { class: 'contact__lead', text: t('contact.lead') }),
    h('ul', { class: 'contact__list' },
      item(t('contact.email'), `mailto:${LINKS.email}`, LINKS.email),
      item(t('contact.github'), LINKS.github, 'github.com/Adonaaai'),
      item(t('contact.linkedin'), LINKS.linkedin, 'linkedin.com/in/adonai-artur'),
      item(t('contact.nimbus'), LINKS.nimbus, 'recifenimbus.com.br')),
    h('p', { class: 'contact__legacy', text: t('contact.legacy') }));
}

function stats(ctx) {
  const { t } = ctx;
  return h('section', { class: 'stats', 'aria-label': t('ui.summary') },
    STATS.map((s) => {
      const k = `stats.${s.id}`;
      const final = s.n == null ? t(`${k}.value`) : `${s.prefix}${s.n}${s.suffix}`;
      return h('div', { class: 'stat', tabindex: '0' },
        h('p', { class: 'display stat__n', ...(s.n != null ? { 'data-n': s.n, 'data-prefix': s.prefix, 'data-suffix': s.suffix } : {}), text: final }),
        h('p', { class: 'mono stat__l', text: t(`${k}.label`) }),
        h('p', { class: 'stat__i', text: t(`${k}.info`) }));
    }));
}

export function homePage(ctx) {
  const meta = {
    ...ctx.t('meta'),
    structuredData: { '@context': 'https://schema.org', ...person(ctx) }
  };
  return layout(ctx, meta,
    hero(ctx), stats(ctx), work(ctx), research(ctx), journey(ctx), experience(ctx),
    archiveTeaser(ctx), tech(ctx), contact(ctx));
}
