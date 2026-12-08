// Progressive enhancement for the static portfolio.

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const isPlainClick = (event) => !event.defaultPrevented && event.button === 0
  && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

function currentSection(sections) {
  const line = document.querySelector('.site-header').getBoundingClientRect().bottom + 40;
  return sections.find((section) => section.getBoundingClientRect().top <= line)?.id;
}

function setupLanguage(sections) {
  const links = [...document.querySelectorAll('a[data-language]')];
  const { route, language } = document.body.dataset;
  const key = 'adonai.lang';
  const setPreference = (value) => {
    try { localStorage.setItem(key, value); } catch { /* storage is optional */ }
  };
  const current = new URL(location.href);
  const requested = current.searchParams.get('lang')?.toLowerCase();
  const explicit = requested === 'pt-br' ? 'pt' : requested;
  const override = links.find((link) => link.dataset.language === explicit);

  if (route === 'home') {
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* storage is optional */ }
    if (override) setPreference(explicit);
    const preferred = override || (!requested && language === 'pt' && links.find((link) => link.dataset.language === saved));
    if (preferred && preferred.dataset.language !== language) {
      const target = new URL(preferred.href);
      current.searchParams.delete('lang');
      target.search = current.search;
      target.hash = current.hash;
      location.replace(target);
      return;
    }
  }

  for (const link of links) {
    link.addEventListener('click', (event) => {
      if (!isPlainClick(event)) return;
      const next = link.dataset.language;
      setPreference(next);
      if (next === language) {
        event.preventDefault();
        return;
      }
      const target = new URL(link.href);
      const anchor = document.getElementById(location.hash.slice(1));
      const active = anchor?.getBoundingClientRect();
      const sameSection = anchor && active.top < innerHeight && active.bottom > 0;
      const fragment = route === 'home' && !sameSection ? currentSection(sections) : anchor?.id;
      target.hash = route === 'notFound' ? '' : fragment || '';
      link.href = target.href;
    });
  }
}

function setupMenu() {
  const bar = document.querySelector('.bar');
  const nav = bar.querySelector('.nav');
  const button = bar.querySelector('.menu-btn');
  const label = button.lastElementChild;
  const desktop = matchMedia('(min-width: 1101px)');

  function setOpen(open, focus = null) {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    label.textContent = open ? button.dataset.closeLabel : button.dataset.openLabel;
    focus?.focus({ preventScroll: true });
  }

  button.addEventListener('click', (event) => {
    const open = !nav.classList.contains('is-open');
    setOpen(open, open && event.detail === 0 ? nav.querySelector('a') : null);
  });
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setOpen(true, nav.querySelector('a'));
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a') && isPlainClick(event)) setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!bar.contains(event.target) && nav.classList.contains('is-open')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && nav.classList.contains('is-open')) {
      setOpen(false, button);
    }
  });
  desktop.addEventListener('change', () => setOpen(false));
  button.hidden = false;
  bar.classList.add('has-menu');
}

function setupGalleryFilters() {
  const filters = document.querySelector('.filters');
  if (!filters) return;
  const figures = [...document.querySelectorAll('.gallery .ph')];
  const status = document.querySelector('[data-photos-shown]');
  const buttons = [...filters.querySelectorAll('[data-filter]')];
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    const group = button.dataset.filter;
    let count = 0;
    for (const figure of figures) {
      const visible = group === 'all' || figure.dataset.group === group;
      figure.hidden = !visible;
      if (visible) count += 1;
    }
    for (const chip of buttons) chip.setAttribute('aria-pressed', String(chip === button));
    status.textContent = `${count} ${status.dataset.photosShown}`;
  });
  filters.hidden = false;
}

function showImage(media, href, alt, imageClass, missingClass, missingText) {
  const image = document.createElement('img');
  image.alt = alt;
  image.className = imageClass;
  image.addEventListener('error', () => {
    const message = document.createElement('p');
    message.className = `mono ${missingClass}`;
    message.textContent = missingText;
    image.replaceWith(message);
  }, { once: true });
  image.src = href;
  media.replaceChildren(image);
}

function setupDialogs() {
  for (const dialog of document.querySelectorAll('dialog')) {
    if (typeof dialog.showModal !== 'function') continue;
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
    if (dialog.matches('.lb')) setupLightbox(dialog);
    else setupCertificate(dialog);
  }
}

function setupCertificate(dialog) {
  const title = dialog.querySelector('#dlg-title');
  const details = dialog.querySelector('.dlg__details');
  const media = dialog.querySelector('.dlg__media');
  for (const opener of document.querySelectorAll('[data-certificate]')) {
    opener.addEventListener('click', (event) => {
      if (!isPlainClick(event)) return;
      title.textContent = opener.dataset.certificate;
      details.textContent = opener.dataset.details;
      showImage(media, opener.href, title.textContent, 'dlg__img', 'dlg__missing', dialog.dataset.missing);
      dialog.showModal();
      event.preventDefault();
    });
  }
}

function setupLightbox(dialog) {
  const openers = [...document.querySelectorAll('[data-photo]')];
  const inner = dialog.querySelector('.lb__inner');
  const media = dialog.querySelector('.lb__media');
  const count = dialog.querySelector('.lb__count');
  const title = dialog.querySelector('.lb__title');
  const info = dialog.querySelector('.lb__info');
  const previous = dialog.querySelector('[data-prev]');
  const next = dialog.querySelector('[data-next]');
  let sequence = [];
  let index = 0;
  let swipe = null;

  function render() {
    const image = sequence[index];
    const { caption, info: details, groupLabel } = image.dataset;
    inner.dataset.group = image.closest('figure').dataset.group;
    count.textContent = `${index + 1} ${dialog.dataset.of} ${sequence.length} · ${groupLabel}`;
    title.textContent = caption;
    info.textContent = details;
    showImage(media, image.href, caption, 'lb__img', 'lb__missing', dialog.dataset.missing);
  }

  function move(offset) {
    if (sequence.length < 2) return;
    index = (index + offset + sequence.length) % sequence.length;
    render();
  }

  for (const opener of openers) {
    opener.addEventListener('click', (event) => {
      if (!isPlainClick(event)) return;
      const gallery = opener.closest('.gallery');
      const candidates = openers.filter((link) => link.closest('.gallery') === gallery && !link.closest('[hidden]'));
      sequence = [...new Map(candidates.map((link) => [link.dataset.photo, link])).values()];
      index = sequence.findIndex((link) => link.dataset.photo === opener.dataset.photo);
      previous.disabled = next.disabled = sequence.length < 2;
      render();
      dialog.showModal();
      event.preventDefault();
    });
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  media.addEventListener('touchstart', (event) => {
    swipe = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  media.addEventListener('touchmove', (event) => {
    if (event.touches.length !== 1) swipe = null;
  }, { passive: true });
  media.addEventListener('touchcancel', () => { swipe = null; }, { passive: true });
  media.addEventListener('touchend', (event) => {
    if (!swipe) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - swipe.clientX;
    const dy = end.clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function setupScroll(sections) {
  const bar = document.getElementById('progress');
  const links = [...document.querySelectorAll('.nav [data-section]')];
  let selected;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0})`;
    const active = currentSection(sections);
    if (active !== selected) {
      selected = active;
      for (const link of links) {
        if (link.dataset.section === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    ticking = false;
  };
  const scheduleUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  update();
}

function countUp(el) {
  const value = Number(el.dataset.n);
  if (!Number.isFinite(value) || reduce()) return;
  const { prefix, suffix } = el.dataset;
  const start = performance.now();
  const step = (now) => {
    const progress = reduce() ? 1 : Math.min(1, (now - start) / 1100);
    el.textContent = `${prefix}${Math.round(value * (1 - (1 - progress) ** 3))}${suffix}`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function revealTechBadges() {
  const lists = document.querySelectorAll('.tech__badges');
  if (!lists.length || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('tech__badges--seen');
      observer.unobserve(target);
    }
  }, { threshold: 0.15 });
  lists.forEach((list) => observer.observe(list));
}

function setupMotion() {
  if (reduce()) return;
  revealTechBadges();
  if (!canHover()) return;
  if (innerWidth > 960 && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('in');
        reveal.unobserve(target);
        setTimeout(() => target.classList.remove('will-reveal', 'in'), 1100);
      }
    });
    document.querySelectorAll('.case, .feature, .story, .xp__row, .tl__item, .cert, .skills li, .contact__list li, .gallery .ph, .stat')
      .forEach((element, index) => {
        if (element.getBoundingClientRect().top < innerHeight * 0.9) return;
        element.style.setProperty('--d', `${(index % 4) * 70}ms`);
        element.classList.add('will-reveal');
        reveal.observe(element);
      });
    const counters = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        countUp(target);
        counters.unobserve(target);
      }
    }, { threshold: 0.6 });
    document.querySelectorAll('.stat__n[data-n]').forEach((element) => counters.observe(element));
  }

  document.querySelectorAll('.case__photos .ph, .feature__photos .ph').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      if (reduce()) return;
      const r = el.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${x * 6}deg`);
      el.style.setProperty('--rx', `${-y * 6}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--ry');
      el.style.removeProperty('--rx');
    });
  });
}

const sections = [...document.querySelectorAll('main > section[id]')].reverse();
setupLanguage(sections);
setupMenu();
setupGalleryFilters();
setupDialogs();
setupScroll(sections);
setupMotion();
