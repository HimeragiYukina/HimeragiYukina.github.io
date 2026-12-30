/** Shared scaffolding for article-style sub-levels (papers / mod / about). */
import { Level, Router } from '../router';
import { Backdrop } from '../engine/backdrop';
import { buildTopBar } from './topbar';
import { t, tr, onLangChange } from '../i18n';

export function makeArticleLevel(
  router: Router,
  id: string,
  banner: string,
  render: (inner: HTMLElement) => void,
): Level {
  let unsubscribe: (() => void) | undefined;
  let escHandler: ((e: KeyboardEvent) => void) | null = null;
  let backdrop: Backdrop | null = null;
  let videoObserver: IntersectionObserver | undefined;
  return {
    id,
    banner,
    mount(stage: HTMLElement) {
      // the main page's living horizon (sky, sun, sea — no peninsula) runs
      // behind the article; the scrolling content sits above it on a scrim
      backdrop = new Backdrop(stage);
      const root = document.createElement('div');
      // the level id doubles as a modifier class so pages can scope overrides
      root.className = `article ${id}`;
      const back = document.createElement('button');
      back.className = 'back-btn';
      back.dataset.i18n = 'back';
      back.textContent = t('back');
      back.addEventListener('click', () => void router.go('home'));
      const inner = document.createElement('div');
      inner.className = 'article-body';
      const renderBody = () => {
        render(inner);
        // site-wide credit footer — copyright, the split license, and the
        // avatar artist permission and the underlying character attribution
        const footer = document.createElement('footer');
        footer.className = 'site-footer';
        footer.innerHTML = `
          <span>© 2026 Yunhao Luo</span>
          <span>${tr('Code', '代码')} <a href="https://opensource.org/license/mit" target="_blank" rel="noopener">MIT</a> ·
            ${tr('Content', '内容')} <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a></span>
          <span>${tr('Mizuki © Hypergryph · avatar art by ', '水月 © 鹰角网络 · 头像绘制：')}<a href="https://www.pixiv.net/en/users/6657532" target="_blank" rel="noopener">QuAn_</a>${tr(", freely usable with the artist's permission", '，画师已授权自由使用')}</span>
        `;
        inner.appendChild(footer);
      };
      if (id === 'mods') this.refresh = () => {
        const focused = inner.querySelector<HTMLElement>('[data-mod-id]:focus');
        renderBody();
        root.scrollTop = 0;
        if (focused) inner.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true });
      };
      renderBody();
      unsubscribe = onLangChange(() => {
        const videos = [...inner.querySelectorAll('video')];
        const slide = inner.querySelector<HTMLElement>('.slide-dot.active')?.dataset.slide;
        // Keep the reader near the same section as paragraph lengths change.
        const selector = 'h1, h2, .zine-part, figure, .site-footer';
        const anchors = [...inner.querySelectorAll(selector)];
        const index = anchors.reduce((last, el, i) => el.getBoundingClientRect().top <= root.clientHeight / 3 ? i : last, -1);
        const offset = anchors[index]?.getBoundingClientRect().top;
        renderBody();
        inner.querySelectorAll('video').forEach((video, i) => {
          video.replaceWith(videos[i]);
        });
        if (slide) inner.querySelector<HTMLElement>(`[data-slide="${slide}"]`)?.click();
        if (offset !== undefined) root.scrollTop += inner.querySelectorAll(selector)[index].getBoundingClientRect().top - offset;
      });
      root.appendChild(inner);
      stage.appendChild(root);
      // Language changes reinsert the same video elements, preserving playback.
      const pending = inner.querySelectorAll<HTMLVideoElement>('video[data-src]');
      if (pending.length) {
        videoObserver = new IntersectionObserver((entries, observer) => {
          for (const entry of entries) {
            if (!entry.isIntersecting || !entry.target.isConnected) continue;
            const video = entry.target as HTMLVideoElement;
            observer.unobserve(video);
            video.src = video.dataset.src!;
          }
        }, { root, rootMargin: '160px 0px' });
        pending.forEach(video => videoObserver!.observe(video));
      }
      stage.appendChild(back);
      // shared top bar: identity, site map (current page inert) and links
      stage.appendChild(buildTopBar(router, id));

      escHandler = (e: KeyboardEvent) => {
        if (e.key === 'Escape') void router.go('home');
      };
      window.addEventListener('keydown', escHandler);
    },
    unmount() {
      videoObserver?.disconnect();
      videoObserver = undefined;
      if (escHandler) window.removeEventListener('keydown', escHandler);
      escHandler = null;
      backdrop?.dispose();
      backdrop = null;
      this.refresh = undefined;
      unsubscribe?.();
    },
  };
}
