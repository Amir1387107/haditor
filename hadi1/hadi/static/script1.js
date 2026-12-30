'use strict';

/* ======================================================================
   Page images and carousel settings remain here. Django supplies videos,
   reviews, and featured comments through the JSON data in index.html.
   ====================================================================== */
const DATABASE_CONTENT = JSON.parse(document.getElementById('site-content').textContent);
const SITE_CONTENT = {
  videos: DATABASE_CONTENT.videos,
  carousel: {
    autoRotate: true,
    interval: 8000,
    // Enable for a muted, autoplaying center video (subject to browser policy).
    // Playback pauses slide rotation so the video is never cut off by a timer.
    autoplayVideos: false
  },
  // Small round footer photo. Replace footer-avatar.png with your full-resolution portrait when ready.
  footerPhoto: { src: 'footer-avatar.png' },
  aboutImage: { src: '', alt: 'Your About image', position: 'center' },
  workImages: [
    { src: '', alt: 'Northwind Analytics project', position: 'center' },
    { src: '', alt: 'Ember Finance project', position: 'center' },
    { src: '', alt: 'Fieldnote project', position: 'center' },
    { src: '', alt: 'Orbit Studio project', position: 'center' }
  ],
  heroComments: DATABASE_CONTENT.heroComments,
  reviews: DATABASE_CONTENT.reviews
};

/* Helpers: user-supplied text is never inserted as HTML. */
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function safeImageSource(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const source = value.trim();
  if (/^data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml)[;,]/i.test(source)) return source;
  try {
    const url = new URL(source, document.baseURI);
    if (['https:', 'http:'].includes(url.protocol)) return source;
    if (location.protocol === 'file:' && url.protocol === 'file:') return source;
  } catch { /* A malformed image path keeps the local placeholder. */ }
  return '';
}

function getYouTubeId(value) {
  if (typeof value !== 'string') return '';
  const input = value.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    const host = url.hostname.toLowerCase();
    const parts = url.pathname.split('/').filter(Boolean);
    let id = '';
    if (['youtu.be', 'www.youtu.be'].includes(host)) {
      id = parts[0] || '';
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
      else if (['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1] || '';
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
  } catch { return ''; }
}

function setAvatar(container, source, fallback) {
  container.textContent = fallback;
  const safeSource = safeImageSource(source);
  if (!safeSource) return;
  const image = makeElement('img');
  image.alt = '';
  image.loading = 'lazy';
  image.addEventListener('error', () => { container.textContent = fallback; }, { once: true });
  image.src = safeSource;
  container.replaceChildren(image);
}

function initContent() {
  const applyImage = (key, config) => {
    const field = document.querySelector(`[data-image-field="${key}"]`);
    const source = safeImageSource(config?.src);
    if (!field || !source) return;
    const image = field.querySelector('img');
    const label = field.querySelector('[data-image-label]');
    const fallback = image.getAttribute('src');
    const fallbackAlt = image.alt;
    image.addEventListener('load', () => {
      const hasRealImage = image.getAttribute('src') !== fallback;
      if (label) label.hidden = hasRealImage;
    });
    image.addEventListener('error', () => {
      image.src = fallback;
      image.alt = fallbackAlt;
      if (label) label.hidden = false;
    }, { once: true });
    image.alt = config.alt || 'Portfolio image';
    image.style.objectPosition = config.position || 'center';
    image.src = source;
  };
  const footerImage = document.querySelector('[data-footer-photo-image]');
  const footerFallback = document.querySelector('[data-footer-photo-fallback]');
  if (footerImage && footerFallback) {
    const source = safeImageSource(SITE_CONTENT.footerPhoto?.src);
    const showFallback = () => {
      footerImage.hidden = true;
      footerFallback.hidden = false;
    };
    if (source) {
      footerImage.addEventListener('load', () => {
        footerImage.hidden = false;
        footerFallback.hidden = true;
      }, { once: true });
      footerImage.addEventListener('error', showFallback, { once: true });
      footerImage.src = source;
    } else {
      showFallback();
    }
  }

  applyImage('about', SITE_CONTENT.aboutImage);
  SITE_CONTENT.workImages.forEach((config, index) => applyImage(`work-${index}`, config));

  document.querySelectorAll('[data-hero-comment]').forEach((card, index) => {
    const config = SITE_CONTENT.heroComments[index];
    if (!config) { card.hidden = true; return; }
    card.querySelector('[data-name]').textContent = config.name;
    card.querySelector('[data-quote]').textContent = config.text;
    const sample = card.querySelector('[data-sample]');
    sample.textContent = config.placeholder;
    sample.hidden = !config.placeholder;
    setAvatar(card.querySelector('[data-avatar]'), config.avatar, String(index + 1).padStart(2, '0'));
  });
  const heroComments = document.querySelector('.hero-comments');
  heroComments?.setAttribute('aria-label', SITE_CONTENT.heroComments.some(item => item.placeholder) ? 'Client comment placeholders' : 'Featured client comments');

  const reviews = document.querySelector('[data-reviews]');
  if (!reviews) return;
  reviews.replaceChildren();
  SITE_CONTENT.reviews.forEach((review, index) => {
    const card = makeElement('article', 'review-card reveal');
    const avatar = makeElement('span', 'review-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    setAvatar(avatar, review.avatar, String(index + 1).padStart(2, '0'));
    const content = makeElement('div');
    const meta = makeElement('div', 'review-meta');
    meta.append(makeElement('strong', '', review.name));
    if (review.placeholder) meta.append(makeElement('span', 'sample-tag', 'Placeholder'));
    content.append(meta);
    if (review.role) content.append(makeElement('span', 'review-role', review.role));
    content.append(makeElement('p', '', review.text));
    card.append(avatar, content);
    reviews.append(card);
  });
}

function initMotion() {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.querySelector('[data-motion-toggle]');
  const state = { paused: preference.matches };
  function update() {
    document.documentElement.classList.toggle('motion-paused', state.paused);
    if (button) {
      button.hidden = false;
      button.textContent = state.paused ? 'Resume motion' : 'Pause motion';
      button.setAttribute('aria-pressed', String(state.paused));
    }
    document.dispatchEvent(new CustomEvent('portfolio:motion', { detail: { paused: state.paused } }));
  }
  button?.addEventListener('click', () => { state.paused = !state.paused; update(); });
  preference.addEventListener('change', () => { state.paused = preference.matches; update(); });
  update();
  return state;
}

function initCursor(motion) {
  const cursor = document.querySelector('.cursor');
  if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0;
  function render() {
    frame = 0;
    if (motion.paused || document.hidden) return;
    x += (targetX - x) * .18;
    y += (targetY - y) * .18;
    cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > .2) frame = requestAnimationFrame(render);
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || motion.paused) return;
    if (!cursor.classList.contains('is-ready')) { x = event.clientX; y = event.clientY; }
    targetX = event.clientX; targetY = event.clientY;
    cursor.classList.add('is-ready');
    cursor.classList.toggle('is-active', Boolean(event.target.closest('a,button,summary')));
    if (!frame) frame = requestAnimationFrame(render);
  }, { passive: true });
  document.addEventListener('portfolio:motion', () => {
    if (motion.paused) { cancelAnimationFrame(frame); frame = 0; cursor.classList.remove('is-ready'); }
  });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-ready'));
}

function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: .08, rootMargin: '0px 0px -24px 0px' });
  document.documentElement.classList.add('js-reveal');
  elements.forEach(element => observer.observe(element));
}

function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  let ticking = false;
  function update() { nav.classList.toggle('is-scrolled', window.scrollY > 24); ticking = false; }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
  // Native fragment navigation preserves URL history and keyboard focus.
  // CSS scroll-margin-top offsets the fixed header.
}

function initVideoCarousel(motion) {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;
  const stage = carousel.querySelector('[data-video-stage]');
  const dots = carousel.querySelector('[data-video-dots]');
  const previous = carousel.querySelector('[data-video-prev]');
  const next = carousel.querySelector('[data-video-next]');
  const rotation = carousel.querySelector('[data-rotation-toggle]');
  const status = carousel.querySelector('[data-video-status]');
  const help = carousel.querySelector('[data-video-help]');
  const settings = SITE_CONTENT.carousel;
  const videos = SITE_CONTENT.videos.map((item, index) => {
    const video = typeof item === 'string' ? { url: item } : (item || {});
    return { id: getYouTubeId(video.url), title: video.title || `Your reel ${String(index + 1).padStart(2, '0')}`, invalid: Boolean(video.url?.trim()) && !getYouTubeId(video.url) };
  });
  stage.replaceChildren();
  if (!videos.length) {
    stage.append(makeElement('p', 'video-empty', 'Add your YouTube links in the admin to show your reels.'));
    carousel.querySelector('.carousel-toolbar').hidden = true;
    help.hidden = true;
    return;
  }

  let current = 0;
  let timer = 0;
  let visible = !('IntersectionObserver' in window);
  let hovered = false;
  let focusInside = false;
  let userPaused = !settings.autoRotate;
  let playerIndex = -1;
  let pointerStart = null;
  let suppressedClick = false;
  let suppressTimer = 0;
  let autoplayDismissed = false;

  const palette = ['#4a3214', '#283446', '#3c2c24', '#31273f', '#47321a'];
  const slides = videos.map((video, index) => {
    const slide = makeElement('article', 'video-slide');
    slide.style.setProperty('--reel-tint', palette[index % palette.length]);
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${videos.length}: ${video.title}`);
    slide.dataset.index = String(index);

    if (video.id) {
      const cover = makeElement('img', 'video-cover');
      cover.alt = '';
      cover.loading = 'lazy';
      cover.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
      cover.addEventListener('error', () => cover.remove(), { once: true });
      slide.append(cover);
    }
    slide.append(makeElement('div', 'video-backdrop'));
    const overline = makeElement('span', 'video-overline', video.id ? 'YouTube / Short-form' : 'Your showcase');
    const number = makeElement('span', 'video-number', String(index + 1).padStart(2, '0'));
    number.setAttribute('aria-hidden', 'true');
    const play = makeElement('button', 'video-preview');
    play.type = 'button';
    play.disabled = !video.id;
    play.setAttribute('aria-label', video.id ? `Play ${video.title}` : 'Add a YouTube link to enable playback');
    const icon = makeElement('span', 'video-play-icon', '▶');
    icon.setAttribute('aria-hidden', 'true');
    play.append(icon, makeElement('span', 'video-preview-caption', video.id ? 'Play video' : 'Add your YouTube link'));

    const info = makeElement('div', 'video-info');
    info.append(makeElement('h3', '', video.title), makeElement('p', '', video.invalid ? 'Check the YouTube link in the admin' : video.id ? 'Watch in the frame' : '9:16 video · ready for your work'));
    const select = makeElement('button', 'video-select');
    select.type = 'button';
    select.tabIndex = -1;
    select.setAttribute('aria-label', `Show ${video.title}`);
    const player = makeElement('div', 'video-player');
    player.hidden = true;
    const stop = makeElement('button', 'video-stop', 'Close video ×');
    stop.type = 'button';
    stop.hidden = true;
    stop.setAttribute('aria-label', `Close ${video.title}`);
    slide.append(overline, number, play, info, select, player, stop);
    stage.append(slide);

    const dot = makeElement('button', 'carousel-dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to video ${index + 1}: ${video.title}`);
    dots.append(dot);
    play.addEventListener('click', () => { if (!suppressedClick) startPlayback(index, false); });
    select.addEventListener('click', () => { if (!suppressedClick) goTo(index, true); });
    dot.addEventListener('click', () => goTo(index, true));
    stop.addEventListener('click', () => {
      autoplayDismissed = true;
      stopPlayback();
      play.focus({ preventScroll: true });
      userPaused = true;
      updateRotation();
    });
    return { slide, play, select, player, stop, dot };
  });

  function updateHelp() {
    const video = videos[current];
    help.replaceChildren();
    if (!video.id) {
      help.textContent = video.invalid ? 'That link is not a valid YouTube video. Update it in the admin.' : 'No YouTube link has been added yet.';
    } else {
      help.append(document.createTextNode('Video unavailable here? '));
      const link = makeElement('a', '', 'Watch on YouTube ↗');
      link.href = `https://www.youtube.com/watch?v=${video.id}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      help.append(link);
    }
  }

  function stopPlayback() {
    if (playerIndex < 0) return;
    const entry = slides[playerIndex];
    entry.player.replaceChildren(); // Removing the sole iframe stops audio, too.
    entry.player.hidden = true;
    entry.stop.hidden = true;
    entry.play.hidden = false;
    playerIndex = -1;
  }

  function startPlayback(index, automatic) {
    if (index !== current || !videos[index].id || playerIndex === index) return;
    stopPlayback();
    const video = videos[index];
    const entry = slides[index];
    const iframe = makeElement('iframe');
    const params = new URLSearchParams({ autoplay: '1', controls: '1', playsinline: '1', rel: '0', mute: automatic ? '1' : '0' });
    iframe.src = `https://www.youtube.com/embed/${video.id}?${params}`;
    iframe.title = video.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.allowFullscreen = true;
    entry.player.append(iframe);
    entry.player.hidden = false;
    entry.stop.hidden = false;
    entry.play.hidden = true;
    playerIndex = index;
    if (!automatic) {
      userPaused = true;
      entry.stop.focus({ preventScroll: true });
    }
    updateRotation();
  }

  function render(announce) {
    slides.forEach((entry, index) => {
      let offset = index - current;
      if (offset > videos.length / 2) offset -= videos.length;
      if (offset < -videos.length / 2) offset += videos.length;
      const active = offset === 0;
      const near = Math.abs(offset) === 1;
      entry.slide.style.setProperty('--offset', String(offset));
      entry.slide.style.setProperty('--turn', `${offset < 0 ? 10 : -10}deg`);
      entry.slide.style.zIndex = String(10 - Math.abs(offset));
      entry.slide.classList.toggle('is-active', active);
      entry.slide.classList.toggle('is-near', near);
      entry.slide.setAttribute('aria-hidden', String(!active));
      entry.slide.inert = !active && !near;
      entry.play.tabIndex = active ? 0 : -1;
      entry.select.hidden = active;
      entry.dot.setAttribute('aria-current', String(active));
    });
    if (announce) status.textContent = `Video ${current + 1} of ${videos.length}: ${videos[current].title}`;
    updateHelp();
  }

  function goTo(index, userInitiated) {
    const destination = (index + videos.length) % videos.length;
    if (destination === current) return;
    const focusWasInSlide = slides.some(entry => entry.slide.contains(document.activeElement));
    stopPlayback();
    current = destination;
    autoplayDismissed = false;
    if (userInitiated) userPaused = true;
    render(Boolean(userInitiated));
    if (focusWasInSlide) carousel.focus({ preventScroll: true });
    if (settings.autoplayVideos && visible && !motion.paused) startPlayback(current, true);
    updateRotation();
  }

  function updateRotation() {
    window.clearTimeout(timer);
    const paused = userPaused || motion.paused || playerIndex >= 0;
    rotation.textContent = paused ? 'Resume slides' : 'Pause slides';
    rotation.setAttribute('aria-pressed', String(paused));
    const canRotate = !paused && visible && !hovered && !focusInside && !document.hidden && videos.length > 1;
    if (canRotate) timer = window.setTimeout(() => goTo(current + 1, false), Math.max(3000, Number(settings.interval) || 8000));
  }

  previous.disabled = videos.length < 2;
  next.disabled = videos.length < 2;
  rotation.disabled = videos.length < 2;
  previous.addEventListener('click', () => goTo(current - 1, true));
  next.addEventListener('click', () => goTo(current + 1, true));
  rotation.addEventListener('click', () => {
    const wasPaused = userPaused || motion.paused || playerIndex >= 0;
    if (playerIndex >= 0) { stopPlayback(); autoplayDismissed = true; }
    if (motion.paused) document.querySelector('[data-motion-toggle]')?.click();
    userPaused = !wasPaused;
    updateRotation();
  });

  carousel.addEventListener('keydown', event => {
    if (event.target.closest('input, textarea, select')) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(current - 1, true); }
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(current + 1, true); }
    if (event.key === 'Home') { event.preventDefault(); goTo(0, true); }
    if (event.key === 'End') { event.preventDefault(); goTo(videos.length - 1, true); }
  });

  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('iframe, .video-stop')) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  stage.addEventListener('pointerup', event => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    suppressedClick = true;
    window.clearTimeout(suppressTimer);
    suppressTimer = window.setTimeout(() => { suppressedClick = false; }, 250);
    goTo(current + (dx < 0 ? 1 : -1), true);
  });
  stage.addEventListener('pointercancel', () => { pointerStart = null; });
  stage.addEventListener('pointerleave', () => { pointerStart = null; });
  carousel.addEventListener('mouseenter', () => { hovered = true; updateRotation(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; updateRotation(); });
  carousel.addEventListener('focusin', () => { focusInside = true; updateRotation(); });
  carousel.addEventListener('focusout', event => {
    focusInside = carousel.contains(event.relatedTarget);
    updateRotation();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopPlayback(); autoplayDismissed = true; }
    updateRotation();
  });
  document.addEventListener('portfolio:motion', updateRotation);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (!visible) stopPlayback();
      else if (settings.autoplayVideos && !autoplayDismissed && !motion.paused) startPlayback(current, true);
      updateRotation();
    }, { threshold: .2 });
    observer.observe(carousel);
  }
  render(false);
  if (visible && settings.autoplayVideos && !motion.paused) startPlayback(current, true);
  updateRotation();
}

function initFaq() {
  const items = [...document.querySelectorAll('.faq-item')];
  // The name attribute handles this natively in modern browsers; this is
  // a fallback for browsers that do not yet group details elements.
  items.forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    items.forEach(other => { if (other !== item && other.open) other.open = false; });
  }));
}

initContent();
const motionState = initMotion();
initVideoCarousel(motionState);
initNav();
initCursor(motionState);
initFaq();
initReveal();
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
