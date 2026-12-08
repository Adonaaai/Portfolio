import { h } from '../lib/html.mjs';
import { layout, sectionHead } from '../lib/components.mjs';
import { site } from '../content/shared.mjs';

export function notFoundPage(ctx) {
  const { t, routeHref } = ctx;
  const { title, intro } = t('notFound');
  return layout(ctx, { title: `${title} — ${site.name}`, description: intro },
    h('section', { class: 'sec sec--inner halftone', 'aria-labelledby': 'not-found-title' },
      sectionHead(t, 'notFound', 'not-found', 'h1'),
      h('div', { class: 'page-actions' },
        h('a', { class: 'btn btn--coral', href: routeHref('home'), text: t('ui.backHome') }))));
}
