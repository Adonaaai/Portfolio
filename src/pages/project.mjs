import { h, link } from '../lib/html.mjs';
import { layout, person, photo } from '../lib/components.mjs';
import { PROJECTS, languages, routes, site } from '../content/shared.mjs';

function caseStudy(ctx, p) {
  const { t } = ctx;
  const k = `work.${p.id}`;
  const facts = t(`${k}.facts`);
  return h('article', { id: `case-${p.id}`, class: 'case', 'aria-labelledby': `case-title-${p.id}` },
    h('div', { class: 'case__num display', 'aria-hidden': 'true', text: p.index }),
    h('div', { class: 'case__text' },
      h('p', { class: 'mono tag', text: t(`${k}.tag`) }),
      h('h1', { id: `case-title-${p.id}`, class: 'display case__name', text: t(`${k}.name`) }),
      h('p', { class: 'case__summary', text: t(`${k}.summary`) }),
      h('dl', { class: 'case__dl' },
        h('dt', { class: 'mono', text: t(`${k}.problemTitle`) }), h('dd', { text: t(`${k}.problem`) }),
        h('dt', { class: 'mono', text: t(`${k}.builtTitle`) }), h('dd', { text: t(`${k}.built`) }),
        h('dt', { class: 'mono', text: t('ui.role') }), h('dd', { text: t(`${k}.roleText`) }),
        h('dt', { class: 'mono', text: t('ui.status') }), h('dd', { class: 'status', text: t(`${k}.status`) })),
      h('h2', { class: 'mono sub', text: t(`${k}.factsTitle`) }),
      h('ul', { class: 'facts' }, facts.map((f) => h('li', { text: f }))),
      p.url ? link(p.url, [t('ui.visit'), ' ↗'], { class: 'btn btn--cyan', label: `${t('ui.visit')}: ${t(`${k}.name`)} (${t('ui.externalNote')})` }) : null),
    h('div', { class: 'case__photos' }, p.photos.map((id, i) => photo(ctx, id, `case__ph case__ph--${i}`))));
}

export function projectPage(ctx) {
  const { t, lang, routeKey, routeHref, absolute } = ctx;
  const project = PROJECTS.find(({ id }) => id === routeKey);
  const { name, summary } = t(`work.${routeKey}`);
  return layout(ctx, {
    title: `${name} — ${site.name}`,
    description: summary,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name,
      description: summary,
      url: absolute(routes[routeKey][lang]),
      inLanguage: languages[lang],
      author: person(ctx)
    }
  }, h('div', { class: 'sec sec--inner' },
    h('p', {}, h('a', { class: 'mono', href: routeHref('home', lang, `case-${routeKey}`), text: `← ${t('ui.backWork')}` })),
    caseStudy(ctx, project)));
}
