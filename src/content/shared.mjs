export const site = {
  url: 'https://adonaaai.github.io/Portfolio/',
  name: 'Adonai Castro',
  year: 2026,
  city: 'Recife',
  region: 'Pernambuco',
  country: 'BR',
  socialImage: { src: 'og/portfolio.webp', width: 1200, height: 630 },
  portrait: { src: 'portrait/adonai-hero.webp', width: 941, height: 1672 }
};

export const languages = { pt: 'pt-BR', en: 'en' };

export const routes = {
  home: { pt: '', en: 'en/' },
  nimbus: { pt: 'projetos/recife-nimbus/', en: 'en/projects/recife-nimbus/' },
  ecope: { pt: 'projetos/ecope/', en: 'en/projects/ecope/' },
  archive: { pt: 'arquivo/', en: 'en/archive/' },
  notFound: { pt: '404.html', en: 'en/404.html' }
};

export const SECTIONS = ['work', 'research', 'journey', 'experience', 'archive', 'tech', 'contact'];

export const LINKS = {
  email: 'adonaiartur852@gmail.com',
  github: 'https://github.com/Adonaaai',
  linkedin: 'https://www.linkedin.com/in/adonai-artur-b43231372/',
  nimbus: 'https://recifenimbus.com.br'
};


// Dimensions and variants for the curated images in assets/img.
function photo(stem, group, size, width, height, widths) {
  return {
    group, size, width, height,
    src: `${stem}.webp`,
    variants: widths.map((value) => ({
      src: value === width ? `${stem}.webp` : `${stem}-${value}w.webp`,
      width: value,
      height: Math.round(height * value / width)
    }))
  };
}

export const PHOTOS = {
  nimbusPlataforma: photo('nimbus/plataforma', 'nimbus', 'w', 1600, 1000, [800, 1200, 1600]),
  nimbusApresentacao: photo('nimbus/apresentacaoRecifeNimbusMostracaf', 'nimbus', 'w', 1600, 1200, [480, 900, 1600]),
  nimbusEquipe: photo('nimbus/equipeRecifeNimbusMostracaf', 'nimbus', 's', 1600, 1200, [480, 900, 1600]),
  adonaiMostracaf: photo('nimbus/adonaiMostracaf', 'nimbus', 't', 1200, 1600, [480, 900, 1200]),
  ribeirinhos01: photo('ribeirinhos/adonaiFestivalribeirinhos01', 'nimbus', 't', 1350, 1800, [480, 900, 1350]),
  ribeirinhosLuan: photo('ribeirinhos/adonaiLuanFestivalRibeirinhos', 'nimbus', 's', 832, 1800, [480, 832]),
  ribeirinhosAmbiente: photo('ribeirinhos/ambienteFestivalRibeirinhos', 'nimbus', 'w', 1350, 1800, [480, 900, 1350]),
  cienciaJovemEquipe: photo('cienciajovem/equipeRecifeNimbusCienciaJovem', 'nimbus', 't', 1200, 1600, [480, 900, 1200]),
  cienciaJovemBandeiras: photo('cienciajovem/bandeirasCienciaJovem', 'nimbus', 't', 960, 1280, [480, 960]),
  cienciaJovemPortoDigital: photo('cienciajovem/equipeCienciaJovemPortoDigital', 'nimbus', 't', 1200, 1600, [480, 900, 1200]),
  globo: photo('midia/adonaiEntrevistaComGlobo', 'nimbus', 't', 1350, 1800, [480, 900, 1350]),
  ecopePlataforma: photo('ecope/plataforma', 'ecope', 'w', 1600, 1000, [800, 1200, 1600]),
  devimpactoApresentando: photo('ecope/adonaiApresentandoMaratonaDevImpacto', 'ecope', 'w', 1800, 1200, [480, 900, 1800]),
  devimpactoEquipe: photo('ecope/equipeEcoPETerceiroLugarMaratonaDevImpacto', 'ecope', 's', 1800, 1200, [480, 900, 1800]),
  devimpactoPodio: photo('ecope/podioMaratonaDevImpacto', 'ecope', 't', 1800, 1200, [480, 900, 1800]),
  recnplayEquipe: photo('ecope/recnplayEquipeEcoPE', 'ecope', 'w', 1800, 1800, [480, 900, 1800]),
  recnplayAmbiente: photo('ecope/recnplayAmbiente', 'ecope', 's', 1800, 1800, [480, 900, 1800]),
  adonaiRecnplay: photo('ecope/adonaiRecnplay', 'ecope', 't', 899, 1599, [480, 899]),
  expotecEquipe: photo('expotec/equipeAdonaiNaExpotec', 'research', 'w', 1080, 719, [480, 900, 1080]),
  expotecPodio: photo('expotec/podioEnsinoMedioExpotec', 'research', 't', 720, 480, [480, 720]),
  monitoria01: photo('monitoria/adonaiMonitoria01', 'school', 's', 960, 1280, [480, 960]),
  monitoria02: photo('monitoria/adonaiMonitoria02', 'school', 's', 960, 1280, [480, 960]),
  monitoria03: photo('monitoria/adonaiMonitoria03', 'school', 's', 960, 1280, [480, 960]),
};


export const PROJECTS = [
  {
    id: 'nimbus',
    index: '01',
    url: LINKS.nimbus,
    screenshot: 'nimbusPlataforma',
    photos: ['nimbusApresentacao', 'adonaiMostracaf', 'ribeirinhos01', 'cienciaJovemEquipe']
  },
  {
    id: 'ecope',
    index: '02',
    url: null,
    screenshot: 'ecopePlataforma',
    photos: ['devimpactoApresentando', 'devimpactoEquipe', 'recnplayEquipe']
  }
];

export const RESEARCH = {
  date: '2025-12-10',
  photos: ['expotecEquipe', 'expotecPodio'],
  certificate: 'expotec'
};

export const TIMELINE = [
  { id: 'florescendo', photos: [] },
  { id: 'expotec', photos: ['expotecEquipe'] },
  { id: 'mostracaf', photos: ['nimbusEquipe'] },
  { id: 'devimpacto', photos: ['devimpactoEquipe'] },
  { id: 'recnplay', photos: ['adonaiRecnplay'] },
  { id: 'ribeirinhos', photos: ['ribeirinhos01'] },
  { id: 'cienciajovem', photos: ['cienciaJovemBandeiras'] }
];

export const EXPERIENCES = [
  { id: 'florescendo', photos: [] },
  { id: 'mostracaf', photos: ['nimbusEquipe'] },
  { id: 'devimpacto', photos: ['devimpactoEquipe'] },
  { id: 'recnplay', photos: ['adonaiRecnplay'] },
  { id: 'ribeirinhos', photos: ['ribeirinhosAmbiente'] },
  { id: 'cienciajovem', photos: ['cienciaJovemEquipe', 'cienciaJovemBandeiras', 'cienciaJovemPortoDigital'] },
  { id: 'monitoria', photos: ['monitoria01', 'monitoria02', 'monitoria03'] },
  { id: 'midia', photos: ['globo'] },
];

// Certificate titles and issuers live in each language's archive.items.
// Each preview has 700px and 1400px WebP versions in assets/img/certs/.
export const CERTIFICATES = [
  { id: 'logica', hours: 70, from: '2025-03-24', to: '2025-06-04', preview: 'florescendo-logica' },
  { id: 'js01', hours: 35, from: '2025-06-10', to: '2025-07-10', preview: 'florescendo-js01' },
  { id: 'html01', hours: 70, from: '2026-04-09', to: '2026-05-19', preview: 'florescendo-html01' },
  { id: 'htmlAvancado', hours: 70, from: '2026-05-21', to: '2026-07-07', preview: 'florescendo-html-avancado' },
  { id: 'cssEssencial', hours: 70, from: '2026-07-28', to: '2026-10-01', preview: 'florescendo-css-essencial' },
  { id: 'cssAvancado', hours: 70, from: '2026-10-06', to: '2026-12-01', preview: 'florescendo-css-avancado' },
  { id: 'devimpacto', hours: null, from: '2026-10-30', to: null, preview: 'maratona-devimpacto' },
  { id: 'expotec', hours: null, from: '2025-12-10', to: null, preview: 'expotec-2025' }
];

export const GALLERY_ORDER = [
  'recnplayEquipe', 'cienciaJovemEquipe', 'nimbusApresentacao', 'expotecEquipe', 'ribeirinhos01', 'devimpactoPodio', 'globo',
  'ribeirinhosAmbiente', 'cienciaJovemBandeiras', 'adonaiRecnplay', 'nimbusEquipe', 'expotecPodio', 'devimpactoApresentando', 'adonaiMostracaf',
  'recnplayAmbiente', 'cienciaJovemPortoDigital', 'monitoria03', 'devimpactoEquipe', 'ribeirinhosLuan', 'monitoria01', 'monitoria02'
];

export const STATS = [
  { id: 'hours', n: 560, prefix: '', suffix: ' h' },
  { id: 'place', n: null },
  { id: 'students', n: 34, prefix: '~', suffix: '' },
  { id: 'events', n: 6, prefix: '', suffix: '' }
];

export const FILTERS = ['all', 'nimbus', 'ecope', 'research', 'school'];

// Tech Stack from the GitHub profile README (Adonaaai/adonaaai).
export const TECH_STACK = {
  frontend: [
    { name: 'JavaScript', icon: 'javascript' },
    { name: 'TypeScript', icon: 'typescript' },
    { name: 'HTML', icon: 'html5' },
    { name: 'CSS', icon: 'css3' },
    { name: 'Tailwind CSS', icon: 'tailwindcss' },
    { name: 'React', icon: 'react' }
  ],
  backend: [
    { name: 'Node.js', icon: 'nodedotjs' },
    { name: 'Prisma', icon: 'prisma' },
    { name: 'PostgreSQL', icon: 'postgresql' },
    { name: 'JWT', icon: 'jsonwebtokens' }
  ],
  tools: [
    { name: 'Docker', icon: 'docker' },
    { name: 'Linux', icon: 'linux' },
    { name: 'Git', icon: 'git' },
    { name: 'GitHub', icon: 'github' },
    { name: 'VS Code', icon: 'visualstudiocode' }
  ]
};
