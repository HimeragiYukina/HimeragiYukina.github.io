import { tr } from '../i18n';

export interface Slide { src: string; caption: string; captionZh: string; cls?: string }

export function gallery(slides: Slide[]) {
  return `<figure class="mod-hero mod-slides">
    <div class="slide-frame">
      ${slides.map((s, i) => `<img class="${s.cls ?? ''}${i === 0 ? ' active' : ''}" src="${s.src}" alt="${tr(s.caption, s.captionZh)}" ${i > 0 ? 'loading="lazy"' : ''}>`).join('')}
      <button class="slide-nav slide-prev" type="button" aria-label="${tr(`previous slide`, `上一张`)}">‹</button>
      <button class="slide-nav slide-next" type="button" aria-label="${tr(`next slide`, `下一张`)}">›</button>
      <div class="slide-dots">
        ${slides.map((_, i) => `<button class="slide-dot${i === 0 ? ' active' : ''}" type="button" data-slide="${i}" aria-label="${tr(`slide ${i + 1}`, `第 ${i + 1} 张`)}"></button>`).join('')}
      </div>
    </div>
    <figcaption class="credit" data-slide-caption>${tr(slides[0].caption, slides[0].captionZh)}</figcaption>
  </figure>`;
}

export function attachGallery(inner: HTMLElement) {
  // hero slideshow: arrows / dots to navigate, auto-advance every 6s
  // (any manual step restarts the clock); the timer self-clears once the
  // page unmounts
  const hero = inner.querySelector<HTMLElement>('.mod-slides')!;
  const slides = [...hero.querySelectorAll<HTMLImageElement>('.slide-frame img')];
  const dots = [...hero.querySelectorAll<HTMLButtonElement>('.slide-dot')];
  const caption = hero.querySelector<HTMLElement>('[data-slide-caption]')!;
  let idx = 0;
  const show = (i: number) => {
    idx = (i + slides.length) % slides.length;
    slides.forEach((el, n) => el.classList.toggle('active', n === idx));
    dots.forEach((el, n) => el.classList.toggle('active', n === idx));
    caption.textContent = slides[idx].alt;
  };
  let timer = 0;
  const restart = () => {
    clearInterval(timer);
    timer = window.setInterval(() => {
      if (!hero.isConnected) return clearInterval(timer);
      show(idx + 1);
    }, 6000);
  };
  hero.querySelector('.slide-prev')!.addEventListener('click', () => { show(idx - 1); restart(); });
  hero.querySelector('.slide-next')!.addEventListener('click', () => { show(idx + 1); restart(); });
  dots.forEach((d) => d.addEventListener('click', () => { show(Number(d.dataset.slide)); restart(); }));
  restart();
  return () => clearInterval(timer);
}
