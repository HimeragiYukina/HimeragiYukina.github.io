/** About — professional profile of the site's author, and the WebMCP tools. */
import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';
import { describeTools, type ToolDocScope } from '../webmcp';
import { aboutMeHtml } from '../content/aboutMe';
// intrinsic sizes of the wall photos (regenerated with the WebP encodes) —
// lets each <img> declare width/height so the wall never layout-shifts
import PHOTO_DIMS from '../content/photo-dims.json';

/** Photography — the wall composes every photo in src/assets/photography/display
 *  (any extension, any case); the filename becomes the caption. Drop a
 *  file into the folder and it joins the wall on the next build (the
 *  full-resolution originals live in src/assets/photography/originals, outside
 *  the bundle). */
const PHOTO_TITLES: Record<string, string> = {
  "Autumn of Montreal": '蒙特利尔之秋',
  "Chicago": '芝加哥',
  "Harvest": '丰收',
  "McGill Bear": '麦吉尔的熊',
  "On the Road": '在路上',
  "Rest in Botanical Garden": '植物园小憩',
  "Spring of Windsor": '温莎之春',
  "Summer of Istanbul": '伊斯坦布尔之夏',
  "Winter Joy": '冬日之乐',
  "Winter of Badwater": '恶水盆地之冬',
};

const PHOTOS: { src: string; caption: string; w?: number; h?: number }[] = Object.entries(
  import.meta.glob<string>('../assets/photography/display/*', { eager: true, import: 'default', query: '?url' }),
).map(([path, src]) => {
  const caption = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  const dims = (PHOTO_DIMS as Record<string, { w: number; h: number }>)[caption];
  return { src, get caption() { return tr(caption, PHOTO_TITLES[caption] ?? caption); }, w: dims?.w, h: dims?.h };
});

const toolGroups = (): { scope: ToolDocScope; title: string; note: string }[] => [
  { scope: 'global', title: tr('GLOBAL', '全站'), note: tr('Registered throughout the site', '在全站注册') },
  { scope: 'home', title: tr('HOME WORLD', '主页'), note: tr('Registered only in Crepusculum Dream', '仅在暮色梦境中注册') },
  { scope: 'content', title: tr('EVERY CONTENT PAGE', '所有内容页'), note: tr('Redefined to match the mounted page', '随当前页面重新定义') },
  { scope: 'research', title: tr('RESEARCH', '研究'), note: tr('Talks, publications, and citations', '学术报告、论文与引用数据') },
  { scope: 'mods', title: tr('MODS', '模组'), note: tr('Mod selection, Mizuki Workshop link and Big Watch preview', '模组切换、水月创意工坊链接与 Big Watch 预览') },
  { scope: 'projects', title: tr('PROJECTS', '项目'), note: tr('Fluid-simulation data', '流体模拟数据') },
  { scope: 'zine', title: tr('THE ZINE', '诗集'), note: tr('Poetry and editorial content', '诗作与编者文字') },
  { scope: 'about', title: tr('ABOUT', '关于'), note: tr('Photography data', '摄影作品信息') },
];

export function makeAboutLevel(router: Router) {
  return makeArticleLevel(router, 'about', 'ABOUT', (inner) => {
    const tools = describeTools();
    inner.innerHTML = `
      <h1>${headingText('About')}</h1>
      <p class="abstract">${tr(`A little bit about me and this page. Have fun playing on my website!`, `这里介绍了我和这个网站。祝你玩得开心！`)}</p>
      <div class="rule"></div>

      <section id="about-me">
        <h2>${headingText('ABOUT ME')}</h2>
        ${aboutMeHtml().map((p) => `<p>${p}</p>`).join('')}
      </section>

      <section>
        <h2>${headingText('INTERESTS')}</h2>
        <p>${tr(`Video games (as a player and an indie developer), poetry, board games, and photography.

          Here's <a href="#/zine">a zine I made for my modern poetry class</a>.
          Also, enjoy some of my photography below:`, `我喜欢电子游戏，既是玩家，也是独立开发者。我还喜欢诗歌、桌游和摄影。这是我为现代诗课制作的<a href="#/zine">一本诗集</a>。下面是我的一些摄影作品，欢迎欣赏。`)}</p>
        <div class="photo-grid">
          ${PHOTOS.map((ph) => `
          <figure class="photo-card${ph.w && ph.h && ph.w > ph.h ? ' landscape' : ''}">
            <img src="${ph.src}" alt="${ph.caption}" loading="lazy"${ph.w && ph.h ? ` width="${ph.w}" height="${ph.h}"` : ''}>
            <figcaption>${ph.caption}<span class="credit">© Yunhao Luo</span></figcaption>
          </figure>`).join('')}
        </div>
      </section>

      <section>
        <h2>${headingText('WEBMCP INTERFACE')}</h2>
        <p>${tr(`This portfolio is directly playable using keyboard, mouse, or touch controls. Through
          <b>WebMCP</b> (<a href="https://github.com/webmachinelearning/webmcp" target="_blank" rel="noopener">the Web Machine Learning proposal</a>),
          an agent can collaborate through that same live interface via <code>document.modelContext</code>.
          Tools move the on-screen character, use the real router, focus visible sections, create a clickable
          portfolio tour, and return structured data; they do not call a detached copy of the site.
          In accordance with the
          <a href="https://developer.chrome.com/docs/ai/webmcp/best-practices" target="_blank" rel="noopener">WebMCP best practices</a>,
          each tool is small and single-purpose:`, `你可以用键盘、鼠标或触屏探索这份作品集。借助 <b>WebMCP</b>（Web Model Context Protocol，<a href="https://github.com/webmachinelearning/webmcp" target="_blank" rel="noopener">W3C Web 机器学习社区组孵化的提案</a>），网站可以通过 <code>document.modelContext</code> 将页面功能注册为工具，供 AI 智能体调用。智能体可以控制屏幕上的角色、切换页面、定位章节、创建可点击的导览路线，也可以获取结构化数据。所有操作都直接作用于你正在浏览的网站。按照 <a href="https://developer.chrome.com/docs/ai/webmcp/best-practices" target="_blank" rel="noopener">WebMCP 最佳实践</a>，每个工具都只负责一项具体任务。`)}</p>
        <div class="webmcp-tour-feature">
          <div class="webmcp-feature-kicker">${tr(`HUMAN–AGENT COLLABORATION`, `人与智能体协作`)}</div>
          <h3><code>create-portfolio-tour</code></h3>
          <p>${tr(`The agent turns a visitor's goal — recruiting, research collaboration, technical review,
            creative exploration, or the complete portfolio — into a visible route inside the page.
            The route is not merely returned as text: both participants see the same liquid-glass panel.`, `智能体会根据访客的目的，在页面中生成一条导览路线。无论是招聘、科研合作、技术评审、欣赏创作，还是浏览全部作品，访客和智能体都能在同一个液态玻璃面板中查看路线。`)}</p>
          <ol class="webmcp-tour-flow">
            <li><b>${tr(`Choose a goal`, `选择目标`)}</b><span>${tr(`The agent selects a tour tailored to the visitor's intent.`, `智能体根据访客的意图选择导览路线。`)}</span></li>
            <li><b>${tr(`Share a route`, `共享路线`)}</b><span>${tr(`The resulting stops appear in the visitor's live page UI.`, `各站点会直接显示在访客当前浏览的页面上。`)}</span></li>
            <li><b>${tr(`Browse together`, `共同浏览`)}</b><span>${tr(`A selected stop navigates the real site and focuses its relevant introduction or section.`, `选择站点后，页面会跳转到相应的简介或章节。`)}</span></li>
          </ol>
        </div>

        <p>${tr(`The tool surface is <b>page-aware</b>. Five global tools remain available throughout the site;
          Home adds character and landmark controls; and each content page registers only the tools that
          can succeed there, removing them on departure.
          The shared names <code>get-page-overview</code> and <code>focus-page-section</code> are deliberately
          redefined on each content page with that page's own description, section enum, data, and visible effect.`, `可用工具<b>随页面变化</b>。全站始终提供五个通用工具。主页另有控制角色和与地标交互的工具。各内容页只注册当前可用的工具，离开时即注销。每个内容页都会重新定义 <code>get-page-overview</code> 和 <code>focus-page-section</code>，使工具说明、可选章节、返回数据和页面操作与当前内容相符。`)}</p>

        <h3 class="webmcp-catalog-title">${tr(`TOOL SURFACE BY SCOPE`, `按作用范围划分的工具`)}</h3>
        <div class="webmcp-tool-groups" aria-label="${tr('WebMCP tools by registration scope', '按注册范围划分的 WebMCP 工具')}">
          ${toolGroups().map((group) => {
            const scopedTools = tools.filter((tool) => tool.scope === group.scope);
            return `
              <div class="webmcp-tool-group webmcp-tool-group--${group.scope}">
                <h3>${group.title}</h3>
                <p class="webmcp-scope-note">${group.note}</p>
                <ul>
                  ${scopedTools.map((tool) => `<li><code>${tool.name}</code><span>${tool.summary}${tool.readOnly ? tr(' <em>(read-only)</em>', '<em>（只读）</em>') : ''}</span></li>`).join('')}
                </ul>
              </div>`;
          }).join('')}
        </div>

        <p>${tr(`When either the visitor or agent navigates, the visible page, URL fragment, browser metadata,
          and registered tool surface change together. Both participants therefore share one page state
          instead of interacting through separate views.`, `无论是访客还是智能体切换页面，页面内容、URL 片段标识符、页面元数据和已注册的工具都会同步更新，双方看到的页面状态始终一致。`)}</p>
        <p>${tr(`<em>The indicator in the bottom-right corner reports whether a model-context host was detected on this page.</em>`, `<em>右下角的指示器会显示当前页面是否检测到支持 WebMCP 的宿主环境。</em>`)}</p>
      </section>
    `;
    // landscape shots hang as wide frames (see .photo-card.landscape in CSS).
    // Photos in the dims map are classified at render time above; this runtime
    // fallback covers a freshly dropped-in photo that has no dims entry yet
    inner.querySelectorAll<HTMLImageElement>('.photo-card:not(.landscape) img:not([width])').forEach((img) => {
      const mark = () => {
        if (img.naturalWidth > img.naturalHeight) img.closest('.photo-card')?.classList.add('landscape');
      };
      if (img.complete && img.naturalWidth > 0) mark();
      else img.addEventListener('load', mark, { once: true });
    });
  });
}
