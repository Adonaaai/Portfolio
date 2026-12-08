import { h, loadTemplate } from '../lib/html.mjs';
import { certificateDetails, certificateLink, layout, photo } from '../lib/components.mjs';
import { CERTIFICATES, FILTERS, GALLERY_ORDER, site } from '../content/shared.mjs';

const archiveTemplate = loadTemplate('archive');

export function archivePage(ctx) {
  const { t, asset } = ctx;
  const archive = t('archive');
  const ui = t('ui');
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
      certificateLink(ctx, certificate.id, ui.open, 'btn btn--small'));
  });
  const filters = FILTERS.map((filter) => h('button', {
    class: 'chip mono', type: 'button', 'data-filter': filter,
    'aria-pressed': String(filter === 'all'), text: t(`ui.filters.${filter}`)
  }));
  return layout(ctx, { title: `${archive.title} — ${site.name}`, description: t('archiveTeaser.intro') },
    archiveTemplate({ archive, ui, certificates, filters, gallery: GALLERY_ORDER.map((id) => photo(ctx, id)) }));
}
