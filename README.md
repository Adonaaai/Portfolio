# Adonai Castro — Ciência Jovem portfolio

Bilingual portfolio covering Recife Nimbus, EcoPE, EXPOTEC Camaragibe, Ciência Jovem and other work in Pernambuco. It builds with Node.js 20+ and has no project dependencies or install step.

```sh
npm run dev       # rebuilds on edits and reloads the browser (port 4321)
npm run build     # generates and verifies dist/
npm run preview   # serves the last build at the deployment path
```

`PORT` overrides the local server port. `SITE_URL` overrides the production URL at build time, for example `SITE_URL=https://example.org/portfolio/ npm run build`.

## Structure

| Path | Purpose |
| --- | --- |
| `src/content/{pt,en}.mjs` | Portuguese and English copy, captions, and page metadata |
| `src/content/shared.mjs` | Route table, site settings, photo variants, projects, and certificate records |
| `src/pages/`, `src/lib/` | Page templates and shared HTML, metadata, and image helpers |
| `assets/{brand,css,fonts,img,js}/` | Curated assets; gallery images and protected certificate previews are WebP |
| `assets/source/` | Local originals and pre-migration files; ignored by Git and excluded from builds |
| `scripts/` | Generator, output verification, and preview server; `tools/build.mjs` delegates to the generator |
| `.github/workflows/deploy.yml` | Validated build and GitHub Pages deployment |

Portuguese lives at `/`, with case studies under `/projetos/` and an archive at `/arquivo/`. English lives at `/en/`, `/en/projects/` and `/en/archive/`. The gallery, certificates, navigation, and language links work without JavaScript; the script adds dialogs, filters, mobile menu controls, and language preferences.

Add a case study in `PROJECTS`, the `routes` table, and both `work` dictionaries. The generator picks up both language routes from that table. Only put reviewed, publishable previews in `assets/img/`; keep original photos and documents under `assets/source/`.

## GitHub Pages

In the repository, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. The workflow builds on pushes to `main` or when run manually, and deploys once Pages is enabled. It reads the Pages base URL automatically, with an optional `SITE_URL` repository variable override. The build generates paired canonical and alternate URLs, `sitemap.xml`, `robots.txt`, and `404.html`. The preview server also serves the English 404 for missing URLs below `/en/`.

The workflow uploads only `dist/`. Its build checks internal links, fragments, assets, and excluded project terms before publication. GitHub Free requires a public repository for GitHub Pages; Pages from a private repository requires a supported paid plan.
