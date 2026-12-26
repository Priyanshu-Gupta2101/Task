// Product gallery: scroll-snap track (native swipe), thumbnails, hover zoom, full-screen lightbox.
import { galleryFor } from './art.js';
import { reducedMotion } from './utils.js';

export function initGallery() {
  const track = document.getElementById('gallery-track');
  const thumbs = document.getElementById('thumbs');
  const dots = document.getElementById('gallery-dots');
  const stage = track.parentElement;
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbStage = document.getElementById('lb-stage');
  const lbCount = document.getElementById('lb-count');
  const lbZoom = document.getElementById('lb-zoom');

  let views = [];
  let index = 0;
  const behavior = () => (reducedMotion() ? 'auto' : 'smooth');

  function setColor(color) {
    views = galleryFor(color);
    track.innerHTML = views.map((v, i) => `
      <figure class="slide" data-i="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${views.length}: ${v.alt}">
        <div class="zoom">${v.render()}</div>
      </figure>`).join('');
    thumbs.innerHTML = views.map((v, i) => `
      <button type="button" class="thumb" data-i="${i}" aria-label="Show image ${i + 1}: ${v.alt}" aria-current="${i === index}">${v.render()}</button>`).join('');
    dots.innerHTML = views.map((_, i) => `<span class="${i === index ? 'is-active' : ''}"></span>`).join('');
    // Keep the same view index when switching colourway.
    requestAnimationFrame(() => { track.scrollLeft = index * track.clientWidth; });
    if (lb.open) renderLightbox();
  }

  function goTo(i, { smooth = true } = {}) {
    index = (i + views.length) % views.length;
    track.scrollTo({ left: index * track.clientWidth, behavior: smooth ? behavior() : 'auto' });
    syncIndicators();
  }

  function syncIndicators() {
    thumbs.querySelectorAll('.thumb').forEach((t, i) => t.setAttribute('aria-current', String(i === index)));
    dots.querySelectorAll('span').forEach((d, i) => d.classList.toggle('is-active', i === index));
    thumbs.querySelector(`.thumb[data-i="${index}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
  }

  let scrollRaf;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = requestAnimationFrame(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index && i >= 0 && i < views.length) { index = i; syncIndicators(); }
    });
  }, { passive: true });
  window.addEventListener('resize', () => { track.scrollLeft = index * track.clientWidth; });

  thumbs.addEventListener('click', (e) => {
    const t = e.target.closest('.thumb');
    if (t) goTo(Number(t.dataset.i));
  });
  stage.querySelector('.gallery-prev').addEventListener('click', () => goTo(index - 1));
  stage.querySelector('.gallery-next').addEventListener('click', () => goTo(index + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); }
  });

  // Hover zoom (fine pointers only)
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  track.addEventListener('pointermove', (e) => {
    if (!fine.matches || e.pointerType !== 'mouse') return;
    const zoom = e.target.closest('.zoom');
    if (!zoom) return;
    const r = zoom.getBoundingClientRect();
    zoom.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    zoom.classList.add('is-zoomed');
  });
  track.addEventListener('pointerout', (e) => {
    const zoom = e.target.closest('.zoom');
    if (zoom && !zoom.contains(e.relatedTarget)) zoom.classList.remove('is-zoomed');
  });
  track.addEventListener('click', (e) => { if (e.target.closest('.slide')) openLightbox(); });
  document.getElementById('gallery-expand').addEventListener('click', openLightbox);

  /* ---------- Lightbox ---------- */
  let zoomed = false;
  let origin = { x: 50, y: 50 };

  function renderLightbox() {
    lbImg.innerHTML = views[index].render();
    lbCount.textContent = `${index + 1} / ${views.length} — ${views[index].alt}`;
    setZoom(false);
  }
  function setZoom(on, x, y) {
    zoomed = on;
    if (x != null) origin = { x, y };
    lbImg.style.transformOrigin = `${origin.x}% ${origin.y}%`;
    lbImg.classList.toggle('is-zoomed', on);
    lbZoom.setAttribute('aria-pressed', String(on));
    lbZoom.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
  }
  function openLightbox() {
    renderLightbox();
    lb.showModal();
    document.documentElement.classList.add('no-scroll');
  }
  function step(d) {
    index = (index + d + views.length) % views.length;
    renderLightbox();
    goTo(index, { smooth: false });
  }
  lb.addEventListener('close', () => {
    document.documentElement.classList.remove('no-scroll');
    track.focus({ preventScroll: true });
  });
  lb.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) lb.close(); });
  document.getElementById('lb-prev').addEventListener('click', () => step(-1));
  document.getElementById('lb-next').addEventListener('click', () => step(1));
  lbZoom.addEventListener('click', () => setZoom(!zoomed, 50, 50));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === '+' || e.key === '=') setZoom(true);
    else if (e.key === '-') setZoom(false);
  });

  // Pointer gestures on the stage: tap = toggle zoom, swipe = navigate, drag while zoomed = pan.
  let g = null;
  lbStage.addEventListener('pointerdown', (e) => {
    g = { x: e.clientX, y: e.clientY, ox: origin.x, oy: origin.y, moved: false, id: e.pointerId };
    lbStage.setPointerCapture(e.pointerId);
  });
  lbStage.addEventListener('pointermove', (e) => {
    if (zoomed && e.pointerType === 'mouse' && !g) {
      const r = lbStage.getBoundingClientRect();
      setZoom(true, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      return;
    }
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x; const dy = e.clientY - g.y;
    if (Math.hypot(dx, dy) > 6) g.moved = true;
    if (zoomed && e.pointerType !== 'mouse') {
      const r = lbStage.getBoundingClientRect();
      setZoom(true, clamp(g.ox - (dx / r.width) * 100), clamp(g.oy - (dy / r.height) * 100));
    } else if (!zoomed) {
      lbImg.style.translate = `${dx}px 0`;
    }
  });
  const endGesture = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x;
    lbImg.style.translate = '';
    if (!g.moved && e.type === 'pointerup') {
      const r = lbStage.getBoundingClientRect();
      if (zoomed) setZoom(false);
      else setZoom(true, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    } else if (!zoomed && Math.abs(dx) > 60) {
      step(dx < 0 ? 1 : -1);
    }
    g = null;
  };
  lbStage.addEventListener('pointerup', endGesture);
  lbStage.addEventListener('pointercancel', endGesture);

  return { setColor, get index() { return index; } };
}

const clamp = (v) => Math.max(0, Math.min(100, v));
