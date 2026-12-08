import { loadTemplate } from '../lib/html.mjs';
import { layout } from '../lib/components.mjs';
import { site } from '../content/shared.mjs';

const notFoundTemplate = loadTemplate('not-found');

export function notFoundPage(ctx) {
  const { t, routeHref } = ctx;
  const page = t('notFound');
  return layout(ctx, { title: `${page.title} — ${site.name}`, description: page.intro }, notFoundTemplate({
    page, homeHref: routeHref('home'), homeLabel: t('ui.backHome')
  }));
}
