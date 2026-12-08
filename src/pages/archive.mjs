import { h } from '../lib/html.mjs';
import { certificateDetails, certificateLink, layout, photo, sectionHead } from '../lib/components.mjs';
import { CERTIFICATES, FILTERS, GALLERY_ORDER, site } from '../content/shared.mjs';

export function archivePage(ctx) {
  const { t, asset } = ctx;
  const { title } = t('archive');
  const certificates = CERTIFICATES.map((certificate) => {
    const { title: name, details } = certificateDetails(ctx, certificate);
    return h('li', { class: 'cert' },
      h('div', {},
        h('p', { class: 'cert__title', text: name }),
        h('p', { class: 'mono cert__meta', text: details })),
      h('img', {
        class: 'cert__thumb', src: asset(`img/certs/${certificate.preview}-700w.webp`),
        alt: '', loading: 'lazy', decoding: 'async'
      }),
      certificateLink(ctx, certificate.id, t('ui.open'), 'btn btn--small'));
  });
  const filters = h('div', { class: 'filters', role: 'group', 'aria-label': t('ui.filterLabel'), hidden: true },
    FILTERS.map((filter) => h('button', {
      class: 'chip mono', type: 'button', 'data-filter': filter,
      'aria-pressed': String(filter === 'all'), text: t(`ui.filters.${filter}`)
    })));
  return layout(ctx, { title: `${title} — ${site.name}`, description: t('archiveTeaser.intro') },
    h('section', { id: 'archive', class: 'sec sec--inner', 'aria-labelledby': 'archive-title' },
      sectionHead(t, 'archive', 'archive', 'h1'),
      h('h2', { id: 'certificates', class: 'mono sub', text: t('archive.certsTitle') }),
      h('ul', { class: 'certs' }, certificates),
      h('h2', { id: 'gallery', class: 'mono sub', text: t('archive.photosTitle') }),
      filters,
      h('p', { class: 'visually-hidden', 'aria-live': 'polite', 'data-photos-shown': t('ui.photosShown') }),
      h('div', { class: 'gallery' }, GALLERY_ORDER.map((id) => photo(ctx, id)))));
}
