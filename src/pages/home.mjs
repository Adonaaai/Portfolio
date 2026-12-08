import { h, link, loadTemplate } from '../lib/html.mjs';
import { sectionHead, photo, certificateLink, layout, person } from '../lib/components.mjs';
import { EXPERIENCES, LINKS, PROJECTS, RESEARCH, STATS, TECH_STACK, TIMELINE, site } from '../content/shared.mjs';

const homeTemplate = loadTemplate('home');
const techGroupTemplate = loadTemplate('tech-group');

function projectCards(ctx) {
  const { t, routeHref } = ctx;
  return PROJECTS.map(({ id, index, photos, screenshot }) => {
    const { name, tag, summary } = t(`work.${id}`);
    const cover = screenshot
      ? photo(ctx, screenshot, 'case__ph case__ph--0 case__ph--screenshot')
      : photo(ctx, photos[0], 'case__ph case__ph--0');
    return h('article', { id: `case-${id}`, class: 'case', 'aria-labelledby': `card-${id}-title` },
      h('div', { class: 'case__num display', 'aria-hidden': 'true', text: index }),
      h('div', { class: 'case__text' },
        h('p', { class: 'mono tag', text: tag }),
        h('h3', { class: 'display case__name', id: `card-${id}-title`, text: name }),
        h('p', { class: 'case__summary', text: summary }),
        h('a', { class: 'btn btn--cyan', href: routeHref(id), 'aria-label': `${t('ui.readProject')}: ${name}`, text: t('ui.readProject') })),
      h('div', { class: 'case__photos' }, cover));
  });
}

function milestones(ctx) {
  return TIMELINE.map(({ id, photos }) => {
    const { date, title, text } = ctx.t(`journey.timeline.${id}`);
    return h('li', { class: 'tl__item' },
      h('p', { class: 'mono tl__date', text: date }),
      h('h4', { class: 'tl__title', text: title }),
      h('p', { text }),
      photos.map((key) => photo(ctx, key, 'tl__ph')));
  });
}

function experiences(ctx) {
  return EXPERIENCES.map(({ id, photos }) => {
    const { meta, name, text } = ctx.t(`experience.items.${id}`);
    return h('li', { class: 'xp__row' },
      h('p', { class: 'mono xp__meta', text: meta }),
      h('div', { class: 'xp__body' },
        h('h3', { class: 'display xp__name', text: name }),
        h('p', { text })),
      photos.length ? h('div', { class: 'xp__ph' }, photos.map((key) => photo(ctx, key))) : null);
  });
}

function techGroups({ t, asset }) {
  return Object.entries(TECH_STACK).map(([group, tools], index) => techGroupTemplate({
    group,
    number: String(index + 1).padStart(2, '0'),
    label: t(`tech.groups.${group}`),
    badges: tools.map(({ name, icon }, order) => h('li', { class: 'tech__badge', style: `--badge-order: ${order}` },
      h('img', { src: asset(`brand/tech/${icon}.svg`), alt: '', width: 24, height: 24, loading: 'lazy', decoding: 'async' }),
      h('span', { text: name })))
  }));
}

function contactLinks(t) {
  const item = (label, href, text) =>
    h('li', {}, h('span', { class: 'mono', text: label }), link(href, [text, ' ↗'], { class: 'big-link display' }));
  return [
    item(t('contact.email'), `mailto:${LINKS.email}`, LINKS.email),
    item(t('contact.github'), LINKS.github, 'github.com/Adonaaai'),
    item(t('contact.linkedin'), LINKS.linkedin, 'linkedin.com/in/adonai-artur'),
    item(t('contact.nimbus'), LINKS.nimbus, 'recifenimbus.com.br')
  ];
}

function stats(t) {
  return STATS.map(({ id, n, prefix, suffix }) => {
    const { value, label, info } = t(`stats.${id}`);
    const counter = n == null ? {} : { 'data-n': n, 'data-prefix': prefix, 'data-suffix': suffix };
    return h('div', { class: 'stat', tabindex: '0' },
      h('p', { class: 'display stat__n', ...counter, text: n == null ? value : `${prefix}${n}${suffix}` }),
      h('p', { class: 'mono stat__l', text: label }),
      h('p', { class: 'stat__i', text: info }));
  });
}

export function homePage(ctx) {
  const { t, asset, fmtDate, lang, routeHref } = ctx;
  const expotec = t('research.expotec');
  const journey = t('journey');
  const meta = {
    ...t('meta'),
    structuredData: { '@context': 'https://schema.org', ...person(ctx) }
  };
  return layout(ctx, meta, homeTemplate({
    hero: t('hero'),
    portrait: { ...site.portrait, src: asset(`img/${site.portrait.src}`) },
    summaryLabel: t('ui.summary'),
    stats: stats(t),
    workHeading: sectionHead(t, 'work', 'work'),
    projectCards: projectCards(ctx),
    researchHeading: sectionHead(t, 'research', 'research'),
    expotec,
    expotecDate: fmtDate(RESEARCH.date),
    researchCertificate: certificateLink(ctx, RESEARCH.certificate, expotec.certLabel, 'btn btn--ink'),
    researchPhotos: RESEARCH.photos.map((id) => photo(ctx, id)),
    journeyHeading: sectionHead(t, 'journey', 'journey'),
    journey,
    journeyParagraphs: journey.paragraphs.map((text) => h('p', { text })),
    milestones: milestones(ctx),
    experienceHeading: sectionHead(t, 'experience', 'experience'),
    experiences: experiences(ctx),
    skillsTitle: t('experience.skillsTitle'),
    skills: t('experience.skills').map((text) => h('li', { text })),
    archiveHeading: sectionHead(t, 'archiveTeaser', 'archive'),
    archive: t('archive'),
    certificateUrl: routeHref('archive', lang, 'certificates'),
    galleryUrl: routeHref('archive', lang, 'gallery'),
    techHeading: sectionHead(t, 'tech', 'tech'),
    techGroups: techGroups(ctx),
    contactHeading: sectionHead(t, 'contact', 'contact'),
    contact: t('contact'),
    contactLinks: contactLinks(t)
  }));
}
