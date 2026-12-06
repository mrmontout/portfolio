const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const viewer = document.querySelector('.photo-viewer');

if (typeof viewer.showModal === 'function') {
  const fullPhoto = viewer.querySelector('img');
  for (const photo of document.querySelectorAll('.encounters img')) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'photo-trigger';
    trigger.setAttribute('aria-label', 'Agrandir : ' + photo.alt);
    photo.before(trigger);
    trigger.append(photo);
    trigger.addEventListener('click', () => {
      fullPhoto.src = photo.src;
      fullPhoto.alt = photo.alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}

for (const gallery of document.querySelectorAll('.encounters')) {
  const slides = Array.from(gallery.children);
  const title = gallery.closest('section').querySelector('h2').textContent;
  gallery.tabIndex = 0;
  gallery.setAttribute('role', 'group');
  gallery.setAttribute('aria-label', 'Photos — ' + title);
  const controls = document.createElement('div');
  controls.className = 'gallery-controls';
  controls.innerHTML = '<button type="button" aria-label="Photo précédente">‹</button><button type="button" aria-label="Photo suivante">›</button><span class="gallery-position"></span>';
  gallery.after(controls);
  const [previous, next, position] = controls.children;
  let index = 0;

  function slideOffset(slide) {
    return Math.min(slide.offsetLeft - slides[0].offsetLeft, gallery.scrollWidth - gallery.clientWidth);
  }

  function updatePosition() {
    if (gallery.scrollWidth <= gallery.clientWidth) return;
    index = slides.reduce((nearest, slide, candidate) =>
      Math.abs(slideOffset(slide) - gallery.scrollLeft) < Math.abs(slideOffset(slides[nearest]) - gallery.scrollLeft) ? candidate : nearest, 0);
    position.textContent = 'Photo ' + (index + 1) + ' sur ' + slides.length;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  }

  function move(direction) {
    const slide = slides[index + direction];
    if (slide) gallery.scrollTo({ left: slideOffset(slide), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  gallery.addEventListener('scroll', updatePosition, { passive: true });
  new ResizeObserver(updatePosition).observe(gallery);
  updatePosition();
}

const navigation = Array.from(document.querySelectorAll('.dock a'));
function markLocation() {
  for (const link of navigation) {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', markLocation);
markLocation();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      reveal.unobserve(entry.target);
    }
  });
  for (const section of document.querySelectorAll('main .section, .closing .wrap')) {
    section.classList.add('reveal');
    reveal.observe(section);
  }
}
