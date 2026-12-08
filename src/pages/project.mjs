import { h, link, loadTemplate } from '../lib/html.mjs';
import { layout, person, photo } from '../lib/components.mjs';
import { PROJECTS, languages, routes, site } from '../content/shared.mjs';

const projectTemplate = loadTemplate('project');

export function projectPage(ctx) {
  const { t, lang, routeKey, routeHref, absolute } = ctx;
  const { id, index, url, photos } = PROJECTS.find(({ id }) => id === routeKey);
  const project = t(`work.${id}`);
  const { name, summary, facts } = project;
  const ui = t('ui');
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
  }, projectTemplate({
    id, index, project, ui,
    backHref: routeHref('home', lang, `case-${id}`),
    facts: facts.map((text) => h('li', { text })),
    visitLink: url ? link(url, [ui.visit, ' ↗'], {
      class: 'btn btn--cyan', label: `${ui.visit}: ${name} (${ui.externalNote})`
    }) : null,
    photos: photos.map((key, i) => photo(ctx, key, `case__ph case__ph--${i}`))
  }));
}
