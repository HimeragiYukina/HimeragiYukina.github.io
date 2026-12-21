import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';
import { previewUrl, renderMizuki } from './mizuki';
import { watchSlides, renderWatch } from './big-watch';
import { attachGallery } from './mod-gallery';
import './mods.css';

export function makeModLevel(router: Router) {
  let stopGallery: (() => void) | undefined;
  const level = makeArticleLevel(router, 'mods', 'MODS', inner => {
    stopGallery?.();
    const watch = location.hash.endsWith('/big-watch');
    const items = [
      { id: 'mizuki', title: headingText('Mizuki Mod'), game: tr('Slay the Spire', '杀戮尖塔'), image: previewUrl,
        platform: 'Steam Workshop', summary: tr('Playable character with 78 cards', '拥有 78 张卡牌的可选角色') },
      { id: 'big-watch', title: 'Big Watch', game: 'Big Walk', image: watchSlides()[0].src,
        platform: 'Nexus Mods · Thunderstore', summary: tr('Customisable wristwatch and step counter', '可自定义的运动手表与计步器') },
    ];
    inner.innerHTML = `
      <h1>${headingText('Mods')}</h1>
      <p class="abstract">${tr(
        'Here are a few mods I’ve made for games I love, along with a look at how I designed them.',
        '这里收录了我为喜欢的游戏制作的模组，也分享了一些设计时的想法。',
      )}</p>
      <div class="rule" aria-hidden="true"></div>
      <nav class="mod-picker" aria-label="${tr('Choose a mod', '选择模组')}">
        ${items.map(item => `<a data-mod-id="${item.id}" data-platform="${item.platform}" data-summary="${item.summary}" title="${item.summary} · ${item.platform}" href="#/mods/${item.id}"
          ${(item.id === 'big-watch') === watch ? 'aria-current="page"' : ''}>
          <img src="${item.image}" alt="">
          <span><strong><i aria-hidden="true"></i>${item.title}</strong><small>${item.game}</small></span>
        </a>`).join('')}
      </nav>
      <div class="mod-detail ${watch ? 'big-watch' : 'mizuki'}"></div>`;
    const detail = inner.querySelector<HTMLElement>('.mod-detail')!;
    if (watch) renderWatch(detail);
    else renderMizuki(detail);
    stopGallery = attachGallery(detail);
    for (const link of inner.querySelectorAll<HTMLAnchorElement>('[data-mod-id]')) {
      link.onclick = e => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        void router.go('mods/' + link.dataset.modId);
      };
    }
  });
  return { ...level, unmount() { stopGallery?.(); level.unmount.call(this); } };
}
