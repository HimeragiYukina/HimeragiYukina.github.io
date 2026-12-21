/**
 * WebMCP integration — https://github.com/webmachinelearning/webmcp
 *
 * Registers well-scoped tools on `document.modelContext` (with the deprecated
 * `navigator.modelContext` as fallback) so agents can operate the key elements
 * of this site: travel between areas, walk the hero, rest at the bonfire, and
 * read the publications.
 *
 * Following the WebMCP tool-authoring core contract:
 *  - each tool does exactly one thing, named with precise verbs
 *  - enums and ranges are declared in the schema; code still validates strictly
 *  - read-only tools carry `annotations.readOnlyHint`
 *  - tools register only in page states where they can succeed, and
 *    unregister (AbortController) when the state changes:
 *      · global: list-site-pages, get-about-me, goto-site-page, set-language,
 *        create-portfolio-tour
 *      · home only: walk-hero-to-landmark, get-hero-status
 *      · every article page: get-page-overview, focus-page-section (the same
 *        names are re-registered with page-specific descriptions and schemas)
 *      · projects only: get-fluid-simulation
 *      · research only: get-talks, get-publications, get-citation, copy-citation
 *      · mods: list-mods, select-mod, get-mod-details and one selection-specific action
 *      · zine only: read-zine-piece
 *      · about only: get-photography-captions
 */
import type { Router } from './router';
import type { HomeLevel } from './levels/home';
import { BIBTEX } from './levels/papers';
import { STEAM_URL } from './levels/mizuki';
import { activeMod, listMods, selectMod, setWatchPreview, watchState } from './mod-tools';
import { POIS } from './engine/world';
import { aboutMeText } from './content/aboutMe';
import { LANGS, tr, tPoi, headingText, onLangChange, getLang, setLang, type Lang } from './i18n';

interface ToolExecuteOptions {
  signal?: AbortSignal;
}
interface ToolAnnotations {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
}
interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (params: any, options?: ToolExecuteOptions) => Promise<string | null> | string | Record<string, unknown> | null;
  annotations?: ToolAnnotations;
}
interface ModelContext {
  registerTool(tool: ToolDefinition, options?: { signal?: AbortSignal; exposedTo?: string[] }): void | Promise<void>;
}

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
  interface Navigator {
    modelContext?: ModelContext;
  }
}

function getModelContext(): ModelContext | null {
  // prefer the modern surface; return before ever touching the deprecated one
  if (document.modelContext) return document.modelContext;
  // navigator.modelContext is a deprecated alias whose GETTER logs a console
  // deprecation on any read (Lighthouse flags it) — so probe with `in` first
  // and only read it when it is genuinely the sole surface available
  if ('modelContext' in navigator) {
    return navigator.modelContext ?? null;
  }
  return null;
}

// area and landmark vocabularies derive from the home POIs — the same data the
// page renders (labels, subtitles, travel menu) — so the tool surface can
// never drift from what the user sees
const AREAS = ['home', ...POIS.filter((p) => p.action !== 'menu').map((p) => p.action)];
const LANDMARKS = POIS.map((p) => p.id);

type ArticleArea = 'projects' | 'research' | 'mods' | 'zine' | 'about';
interface PageSection {
  id: string;
  heading: string;
  description: string;
  descriptionZh: string;
  parent?: string;
}
interface PageContext {
  label: string;
  sections: readonly PageSection[];
}

type TourGoal = 'recruiter' | 'research-collaborator' | 'technical-reviewer' | 'creative-explorer' | 'interaction-design' | 'game-design' | 'complete-tour';
interface TourStep {
  mod?: 'big-watch' | 'mizuki';
  page: 'home' | ArticleArea;
  section?: string;
  label: string;
  reason: string;
}
interface TourPlan {
  title: string;
  introduction: string;
  steps: readonly TourStep[];
}

const PAGE_CONTEXTS: Record<ArticleArea, PageContext> = {
  projects: {
    label: 'Projects / Fluid Simulation',
    sections: [
      { id: 'overview', heading: 'Fluid Simulation', description: 'project summary', descriptionZh: '项目概况' },
      { id: 'test-scenes', heading: 'TEST SCENES', description: 'six recorded simulation scenarios', descriptionZh: '六个模拟测试场景录像' },
      { id: 'system-capabilities', heading: 'SYSTEM CAPABILITIES', description: 'solver, rendering, boundaries, and platform support', descriptionZh: '求解器、渲染、边界处理与平台支持' },
      { id: 'experiment-setup', heading: 'EXPERIMENT SETUP', description: 'hardware used for the captured tests', descriptionZh: '测试所用硬件' },
      { id: 'references', heading: 'REFERENCES', description: 'technical references', descriptionZh: '技术参考资料' },
    ],
  },
  research: {
    label: 'Research',
    sections: [
      { id: 'overview', heading: 'Research', description: 'research overview', descriptionZh: '研究概况' },
      { id: 'talks', heading: 'TALKS & PRESENTATIONS', description: 'W3C TPAC 2026 WebMCP breakout', descriptionZh: 'W3C TPAC 2026 WebMCP 分组讨论' },
      { id: 'publications', heading: 'PUBLICATIONS', description: 'MIG 2021 paper', descriptionZh: 'MIG 2021 论文' },
      { id: 'cite', heading: 'CITE', parent: 'publications', description: 'MIG paper BibTeX', descriptionZh: '论文的 BibTeX 引用格式' },
    ],
  },
  mods: {
    label: 'Mods / Mizuki Mod',
    sections: [
      { id: 'overview', heading: 'Mizuki Mod', description: 'mod overview, gallery, and links', descriptionZh: '模组简介、图集与链接' },
      { id: 'workshop', heading: 'NOW ON STEAM WORKSHOP', description: 'installation, settings, and source links', descriptionZh: '安装、设置与源码链接' },
      { id: 'mechanic', heading: 'THE MECHANIC — NERVOUS IMPAIRMENT', description: 'the core risk-reward mechanic', descriptionZh: '神经损伤与风险权衡' },
      { id: 'featured-cards', heading: 'FEATURED CARDS', description: 'six representative cards', descriptionZh: '六张代表性卡牌' },
      { id: 'card-pool', heading: 'THE CARD POOL', description: 'card-pool composition', descriptionZh: '卡池构成' },
      { id: 'relics', heading: 'NOTABLE RELICS', description: 'three representative relics', descriptionZh: '三件代表性遗物' },
      { id: 'copyright', heading: 'COPYRIGHT', description: 'fan-work rights and attribution', descriptionZh: '同人作品版权与署名' },
    ],
  },
  zine: {
    label: 'The Zine / experimental Poetry',
    sections: [
      { id: 'overview', heading: 'experimental Poetry', description: 'zine cover and introduction', descriptionZh: '诗集封面与简介' },
      { id: 'intro', heading: 'Intro', description: 'welcome to the zine', descriptionZh: '诗集导言' },
      { id: 'sweet-dreamer', heading: 'Sweet Dreamer', description: 'poem', descriptionZh: '诗歌' },
      { id: 'compress-the-world', heading: 'Compress the World!', description: 'poem', descriptionZh: '诗歌' },
      { id: 'stars', heading: 'Stars', description: 'poem', descriptionZh: '诗歌' },
      { id: 'behavior-tree', heading: 'Behavior Tree During the COVID-19 Pandemic', description: 'interactive-structure poem', descriptionZh: '互动诗歌' },
      { id: 'postscript', heading: 'Postscript', description: 'author reflection', descriptionZh: '作者后记' },
      { id: 'works-cited', heading: 'Works Cited', description: 'sources and attributions', descriptionZh: '参考资料与署名' },
    ],
  },
  about: {
    label: 'About',
    sections: [
      { id: 'overview', heading: 'About', description: 'page introduction', descriptionZh: '页面简介' },
      { id: 'about-me', heading: 'ABOUT ME', description: 'professional biography', descriptionZh: '个人履历' },
      { id: 'interests', heading: 'INTERESTS', description: 'interests and photography', descriptionZh: '兴趣爱好与摄影作品' },
      { id: 'webmcp-interface', heading: 'WEBMCP INTERFACE', description: 'the site’s agent-facing tools', descriptionZh: '供智能体使用的网站工具' },
    ],
  },
};

const watchContext: PageContext = {
  label: 'Mods / Big Watch',
  sections: [
    { id: 'overview', heading: 'Big Watch', description: 'gallery and links', descriptionZh: '图集与链接' },
    { id: 'wrist', heading: 'WRIST INTERACTION', description: 'interactive watch demo', descriptionZh: '交互式手表预览' },
    { id: 'tracking', heading: 'ACTIVITY TRACKING', description: 'metrics and history', descriptionZh: '运动指标与历史' },
    { id: 'colours', heading: 'CUSTOMISATION', description: 'fit and colours', descriptionZh: '佩戴与配色' },
    { id: 'tech', heading: 'TECHNICAL DETAILS', description: 'implementation', descriptionZh: '技术与分工' },
    { id: 'installation', heading: 'INSTALLATION', description: 'requirements and download', descriptionZh: '运行环境与下载' },
    { id: 'copyright', heading: 'COPYRIGHT', description: 'credits', descriptionZh: '版权与署名' },
  ],
};

function pageContext(area: ArticleArea) {
  return area === 'mods' && activeMod() === 'big-watch' ? watchContext : PAGE_CONTEXTS[area];
}

function tourPlans(): Record<TourGoal, TourPlan> {
  return {
    recruiter: {
      title: tr('Recruiter tour', '招聘导览'),
      introduction: tr('A concise route through Yunhao’s background, engineering work, and research.', '快速了解 Yunhao 的经历、工程项目和研究成果。'),
      steps: [
        { page: 'about', section: 'about-me', label: tr('Meet Yunhao', '认识 Yunhao'), reason: tr('Current role, background, and research direction', '现任职务、个人经历与研究方向') },
        { page: 'projects', section: 'system-capabilities', label: tr('Review technical work', '查看技术项目'), reason: tr('GPU simulation and real-time systems experience', 'GPU 模拟与实时系统开发经验') },
        { page: 'research', section: 'publications', label: tr('See published research', '阅读已发表的研究'), reason: tr('First-author work and recognition', '第一作者论文与获奖情况') },
        { page: 'mods', section: 'overview', label: tr('See a shipped creative project', '体验已发布的作品'), reason: tr('Product scope, systems design, and community use', '项目规模、系统设计和社区使用情况') },
      ],
    },
    'research-collaborator': {
      title: tr('Research collaboration tour', '科研合作导览'),
      introduction: tr('Explore talks, publications, collaborators, and related technical work.', '了解学术报告、论文、合作团队和相关技术工作。'),
      steps: [
        { page: 'research', section: 'talks', label: tr('Explore WebMCP', '了解 WebMCP'), reason: tr('W3C TPAC 2026 breakout and slides', 'W3C TPAC 2026 分组讨论与演示文稿') },
        { page: 'research', section: 'publications', label: tr('Read the publication', '阅读论文'), reason: tr('Hand control, coauthors, and affiliations', '人手运动控制、共同作者与所属单位') },
        { page: 'research', section: 'cite', label: tr('Cite the paper', '引用论文'), reason: tr('View the BibTeX entry for MIG 2021', '查看 MIG 2021 论文的 BibTeX 条目') },
        { page: 'projects', section: 'overview', label: tr('Inspect applied research', '查看应用研究'), reason: tr('Real-time GPU fluid simulation work', '实时 GPU 流体模拟') },
        { page: 'about', section: 'about-me', label: tr('Review the biography', '阅读个人简介'), reason: tr('Research trajectory and current focus', '研究经历与当前方向') },
      ],
    },
    'technical-reviewer': {
      title: tr('Technical reviewer tour', '技术评审导览'),
      introduction: tr('A systems-focused route through implementation details, evidence, and design depth.', '从系统实现、实验结果和设计细节入手，深入了解各项工作。'),
      steps: [
        { page: 'projects', section: 'overview', label: tr('Start with the simulator', '了解模拟器'), reason: tr('Project scope and recorded test scenes', '项目概况与测试场景录像') },
        { page: 'projects', section: 'system-capabilities', label: tr('Inspect capabilities', '查看系统功能'), reason: tr('Solver, rendering, boundary, and platform details', '求解器、渲染、边界处理与平台支持') },
        { page: 'research', section: 'publications', label: tr('Review the research', '查阅研究成果'), reason: tr('Physics-based control and publication evidence', '基于物理的控制方法与论文') },
        { page: 'mods', section: 'mechanic', label: tr('Study a game system', '分析游戏机制'), reason: tr('A complete risk-reward mechanic in a shipped mod', '已发布模组中的风险与收益设计') },
      ],
    },
    'creative-explorer': {
      title: tr('Creative explorer tour', '创作导览'),
      introduction: tr('A route through the explorable world, writing, game design, and photography.', '探索暮色梦境，欣赏诗作、游戏设计和摄影作品。'),
      steps: [
        { page: 'home', label: tr('Explore the dusk world', '探索暮色梦境'), reason: tr('Walk the shared HD-2D portfolio map', '在共享的 HD-2D 地图上漫步') },
        { page: 'zine', section: 'sweet-dreamer', label: tr('Read the zine', '翻阅诗集'), reason: tr('Experimental poetry and interactive form', '实验诗与互动形式') },
        { page: 'mods', section: 'mechanic', label: tr('Discover Mizuki Mod', '了解水月模组'), reason: tr('Character, cards, relics, and original mechanics', '角色、卡牌、遗物和原创机制') },
        { page: 'about', section: 'interests', label: tr('Browse photography', '欣赏摄影作品'), reason: tr('Interests and images beyond the technical work', '技术工作之外的兴趣与影像') },
      ],
    },
    'interaction-design': {
      title: tr('Interaction design tour', '交互设计导览'),
      introduction: tr('Explore interfaces inside game worlds.', '体验游戏世界中的交互界面。'),
      steps: [
        { page: 'mods', mod: 'big-watch', section: 'wrist', label: tr('Try Big Watch', '试戴 Big Watch'), reason: tr('Explore the wrist interface', '体验腕上交互') },
        { page: 'home', label: tr('Explore the map', '探索地图'), reason: tr('Navigate by moving the hero', '控制角色探索网站') },
      ],
    },
    'game-design': {
      title: tr('Game design tour', '游戏设计导览'),
      introduction: tr('From mechanics to playable cards.', '从核心机制到具体卡牌。'),
      steps: [
        { page: 'mods', section: 'mechanic', label: tr('Mizuki Mod', '水月模组'), reason: tr('Risk and reward', '风险与收益') },
        { page: 'mods', section: 'featured-cards', label: tr('Featured cards', '精选卡牌'), reason: tr('How cards interact', '卡牌之间的配合') },
      ],
    },
    'complete-tour': {
      title: tr('Complete portfolio tour', '完整导览'),
      introduction: tr('A seven-stop route across every area of the portfolio.', '共七站，遍览作品集的所有区域。'),
      steps: [
        { page: 'home', label: tr('Home world', '主页'), reason: tr('Learn the map and navigation metaphor', '熟悉地图与导航方式') },
        { page: 'research', section: 'overview', label: tr('Research', '研究'), reason: tr('Talks and publications', '学术报告与论文') },
        { page: 'mods', section: 'overview', label: tr('Mizuki Mod', '水月模组'), reason: tr('A complete Slay the Spire character', '为《杀戮尖塔》制作的完整角色') },
        { page: 'mods', mod: 'big-watch', section: 'wrist', label: 'Big Watch', reason: tr('Try the wristwatch in Big Walk', '体验《Big Walk》运动手表') },
        { page: 'projects', section: 'overview', label: tr('Projects', '项目'), reason: tr('Real-time GPU fluid simulation', '实时 GPU 流体模拟') },
        { page: 'zine', section: 'intro', label: tr('The Zine', '诗集'), reason: tr('Experimental poetry', '实验诗') },
        { page: 'about', section: 'about-me', label: tr('About', '关于'), reason: tr('Biography, interests, and photography', '个人简介、兴趣爱好与摄影作品') },
      ],
    },
  };
}

const PAGE_SCOPED_NAMES = new Set([
  'get-page-overview',
  'focus-page-section',
  'get-fluid-simulation',
  'get-talks',
  'get-publications',
  'get-citation',
  'copy-citation',
  'list-mods', 'select-mod', 'set-watch-preview',
  'get-mod-details',
  'goto_workshop_page',
  'read-zine-piece',
  'get-photography-captions',
]);

let ctxRef: { router: Router; home: HomeLevel } | null = null;
let mc: ModelContext | null = null;
let homeAbort: AbortController | null = null;
let articleAbort: AbortController | null = null;
let articleArea: ArticleArea | null = null;
let registeredNames: string[] = [];

export type ToolDocScope = 'global' | 'home' | 'content' | ArticleArea;

export interface ToolDoc {
  name: string;
  summary: string;
  readOnly: boolean;
  scope: ToolDocScope;
}

/** Static tool metadata for the About page (kept in sync with registration below). */
export function describeTools(): ToolDoc[] {
  return [
    { name: 'list-site-pages', summary: tr('lists every page of the site and how to reach it', '列出所有页面及其访问方式'), readOnly: true, scope: 'global' },
    { name: 'get-about-me', summary: tr("returns the author's short biography", '获取作者简介'), readOnly: true, scope: 'global' },
    { name: 'goto-site-page', summary: tr(`jumps to a page (${AREAS.join(', ')}) — like resting at the bonfire`, '跳转到指定页面，效果与在篝火处传送相同'), readOnly: false, scope: 'global' },
    { name: 'set-language', summary: tr(`switches the UI language (${LANGS.map((l) => l.id).join(', ')})`, '切换网站语言（英语或中文）'), readOnly: false, scope: 'global' },
    { name: 'create-portfolio-tour', summary: tr('creates a visible, goal-specific route that the visitor and agent can follow together', '根据目标生成访客和智能体可共同浏览的导览路线'), readOnly: false, scope: 'global' },
    { name: 'walk-hero-to-landmark', summary: tr('walks the pixel hero to a landmark and optionally interacts with it', '让像素角色走到地标处，并可选择与之交互'), readOnly: false, scope: 'home' },
    { name: 'get-hero-status', summary: tr('reports where the hero stands and what is nearby', '查看角色位置和附近的地标'), readOnly: true, scope: 'home' },
    { name: 'get-page-overview', summary: tr('returns the active content as structured JSON', '以结构化 JSON 返回当前页面内容'), readOnly: true, scope: 'content' },
    { name: 'focus-page-section', summary: tr('scrolls to and highlights a section', '滚动到指定章节并高亮显示'), readOnly: false, scope: 'content' },
    { name: 'get-fluid-simulation', summary: tr('returns test scenes and technical capabilities for the fluid simulator', '获取流体模拟器的测试场景和技术特性'), readOnly: true, scope: 'projects' },
    { name: 'get-talks', summary: tr('returns conference talks, authors, dates, slides, and related resources', '返回学术报告、作者、日期、演示文稿及相关资料'), readOnly: true, scope: 'research' },
    { name: 'get-publications', summary: tr('returns first-author publications as structured JSON', '以结构化 JSON 返回第一作者论文信息'), readOnly: true, scope: 'research' },
    { name: 'get-citation', summary: tr('returns the complete BibTeX citation without copying it', '获取完整的 BibTeX 引用条目，不写入剪贴板'), readOnly: true, scope: 'research' },
    { name: 'copy-citation', summary: tr('copies the complete BibTeX citation to the clipboard', '将完整的 BibTeX 引用条目复制到剪贴板'), readOnly: false, scope: 'research' },
    { name: 'list-mods', summary: tr('lists mods, games and platforms', '列出模组、游戏与发布平台'), readOnly: true, scope: 'mods' },
    { name: 'select-mod', summary: tr('switches the visible mod', '切换当前模组'), readOnly: false, scope: 'mods' },
    { name: 'set-watch-preview', summary: tr('changes the Big Watch preview page or colour', '切换 Big Watch 预览页面或配色'), readOnly: false, scope: 'mods' },
    { name: 'get-mod-details', summary: tr('reads the selected mod and its links', '获取当前模组的详情与链接'), readOnly: true, scope: 'mods' },
    { name: 'goto_workshop_page', summary: tr('opens the Mizuki Mod Steam Workshop listing', '打开水月模组的 Steam 创意工坊页面'), readOnly: false, scope: 'mods' },
    { name: 'read-zine-piece', summary: tr('returns one poem or editorial section by id', '按标识符读取诗作或编者文字'), readOnly: true, scope: 'zine' },
    { name: 'get-photography-captions', summary: tr('lists the titles of Yunhao Luo’s portfolio photographs', '列出 Yunhao Luo 的摄影作品标题'), readOnly: true, scope: 'about' },
  ];
}

function trPageName(id = 'home'): string {
  const poi = POIS.find(p => p.action === id);
  return poi ? tPoi(poi, 'label') : tr('Home', '主页');
}

function createPortfolioTour(goal: TourGoal, router: Router): string {
  const plan = tourPlans()[goal];
  document.getElementById('portfolio-tour')?.remove();

  const panel = document.createElement('aside');
  panel.id = 'portfolio-tour';
  panel.dataset.goal = goal;
  panel.setAttribute('aria-label', plan.title);

  const header = document.createElement('header');
  const headingGroup = document.createElement('div');
  const eyebrow = document.createElement('span');
  eyebrow.className = 'tour-eyebrow';
  eyebrow.textContent = tr('✦ Agent-created route', '✦ 智能体生成的路线');
  const title = document.createElement('h2');
  title.textContent = plan.title;
  headingGroup.append(eyebrow, title);
  const close = document.createElement('button');
  close.className = 'tour-close';
  close.type = 'button';
  close.setAttribute('aria-label', tr('Close portfolio tour', '关闭作品集导览'));
  close.addEventListener('click', () => panel.remove());
  header.append(headingGroup, close);

  const introduction = document.createElement('p');
  introduction.className = 'tour-intro';
  introduction.textContent = plan.introduction;
  const list = document.createElement('ol');
  const status = document.createElement('p');
  status.className = 'tour-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = tr(`Shared page: ${router.current?.id ?? 'home'}. Choose a stop to continue.`, `当前页面：${trPageName(router.current?.id)}。请选择下一站。`);

  const buttons: HTMLButtonElement[] = [];
  let markedCurrentPage = false;
  for (const [index, step] of plan.steps.entries()) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<span class="tour-number">${index + 1}</span><span><strong>${step.label}</strong><small>${step.reason}</small></span>`;
    const mod = step.mod ?? 'mizuki';
    if (!markedCurrentPage && router.current?.id === step.page && (step.page !== 'mods' || activeMod() === mod)) {
      button.classList.add('is-current');
      markedCurrentPage = true;
    }
    button.addEventListener('click', async () => {
      status.textContent = tr(`Opening ${step.label}…`, `正在打开「${step.label}」……`);
      const currentPage = router.current?.id ?? 'home';
      const arrivingOnNewPage = currentPage !== step.page;
      if (arrivingOnNewPage || (step.page === 'mods' && activeMod() !== mod)) {
        const moved = await router.go(step.page === 'mods' ? 'mods/' + mod : step.page);
        if (!moved) {
          status.textContent = tr('The page is already transitioning. Try this stop again in a moment.', '正在切换页面，请稍后再选择此站。');
          return;
        }
      }
      buttons.forEach((candidate) => candidate.classList.remove('is-current'));
      button.classList.add('is-current');
      if (step.page !== 'home') {
        focusPageSection(step.page, step.section ?? 'overview');
      }
      status.textContent = tr(`Now sharing ${step.label}. The visitor and agent are on the same page state.`, `正在共同浏览「${step.label}」。访客与智能体的页面状态已同步。`);
    });
    buttons.push(button);
    item.appendChild(button);
    list.appendChild(item);
  }

  panel.append(header, introduction, list, status);
  document.getElementById('app')?.appendChild(panel);
  return `Created the visible ${plan.title} with ${plan.steps.length} stops: ${plan.steps.map((step) => step.label).join(' → ')}. The visitor can select any stop in the shared page UI.`;
}

function updateChip(): void {
  const chip = document.getElementById('mcp-chip');
  if (!chip) return;
  if (mc) {
    chip.classList.add('live');
    chip.textContent = tr(`WebMCP · ${registeredNames.length} tools`, `WebMCP · ${registeredNames.length} 个工具`);
    chip.title = getLang() === 'zh'
      ? `已检测到 WebMCP 宿主环境。已注册的工具：\n${registeredNames.join('\n')}`
      : `Model-context host detected. Registered tools:\n${registeredNames.join('\n')}`;
  } else {
    chip.classList.remove('live');
    chip.textContent = tr('WebMCP · N/A', 'WebMCP · 不可用');
    chip.title = getLang() === 'zh'
      ? `未检测到 WebMCP 宿主环境。在支持 WebMCP 的浏览器或智能体中，可使用以下工具切换页面、移动角色或阅读研究内容：\n${describeTools().map(t => t.name).join('\n')}`
      : 'No model-context host detected (document.modelContext is absent).\n' +
      'In a WebMCP-capable browser or agent, this site exposes tools to travel, walk the hero, and read the research.\n' +
      `Would-be tools:\n${describeTools().map((t) => t.name).join('\n')}`;
  }
}

function throwIfCancelled(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException('The tool execution was cancelled.', 'AbortError');
  }
}

async function register(tool: ToolDefinition, signal?: AbortSignal): Promise<void> {
  if (!mc) return;
  try {
    const guardedTool: ToolDefinition = {
      ...tool,
      execute: (params, options) => {
        throwIfCancelled(options?.signal);
        document.getElementById('mcp-chip')?.animate?.([
          { color: '#d1efff', boxShadow: '0 0 14px #99cfee4d' }, {}
        ], 850);
        return tool.execute(params, options);
      },
    };
    const registrationOptions = signal ? { signal } : undefined;
    // Keep the standards-track call explicit in the implementation so source
    // review (and simple challenge scanners) can see the WebMCP entry point.
    // Chrome 149–151 may still expose only the deprecated navigator alias.
    if (document.modelContext === mc) {
      await document.modelContext.registerTool(guardedTool, registrationOptions);
    } else {
      await mc.registerTool(guardedTool, registrationOptions);
    }
    // A route can change while an asynchronous host is still registering the
    // previous page's tools. Never let a late completion revive a stale name.
    if (signal?.aborted) return;
    if (!registeredNames.includes(tool.name)) registeredNames.push(tool.name);
    updateChip();
  } catch (e) {
    console.warn(`WebMCP: failed to register ${tool.name}`, e);
  }
}

export function initWebMCP(router: Router, home: HomeLevel): void {
  ctxRef = { router, home };
  mc = getModelContext();
  onLangChange(() => {
    updateChip();
    const goal = document.getElementById('portfolio-tour')?.dataset.goal as TourGoal | undefined;
    if (goal) createPortfolioTour(goal, router);
  });
  updateChip();
  if (!mc) return;

  void register({
    name: 'list-site-pages',
    title: 'List site pages',
    description:
      'List every page of this personal website (a Souls-inspired home world) with what it contains and the landmark that leads to it. Use this first to orient yourself.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: false },
    execute: () =>
      JSON.stringify({
        currentPage: router.current?.id ?? 'home',
        // extracted from the POIs at call time — the exact names and
        // subtitles the page shows on its floating labels and travel menu
        pages: [
          { id: 'home', name: tr('Crepusculum Dream', '暮色梦境'), content: tr('the explorable HD-2D home world; all landmarks live here', '可自由探索的 HD-2D 主页，所有地标都在这里') },
          ...POIS.filter((p) => p.action !== 'menu').map((p) => ({ id: p.action, name: tPoi(p, 'label'), content: tPoi(p, 'sub'), landmark: p.id })),
        ],
      }),
  });

  // universal: the author's bio is readable from any page; if the visitor
  // isn't on the About page, the result nudges them to travel there
  void register({
    name: 'get-about-me',
    title: 'Get biography',
    description: "Return the author's short biography.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: false },
    execute: () => {
      const visibleBio = document.querySelector<HTMLElement>('.article.about #about-me');
      if (visibleBio) return cleanText(visibleBio.textContent).replace(/^(?:ABOUT ME|关于我)\s*/i, '');
      if (getLang() === 'zh') return `${aboutMeText()}\n\n使用 goto-site-page({ page: "about" }) 前往关于页，查看更多个人介绍、兴趣爱好和 WebMCP 工具。`;
      return `${aboutMeText()}\n\n(You are not on the About page. To see this in context — alongside interests and the WebMCP tools — go there with goto-site-page({ page: "about" }).)`;
    },
  });

  void register({
    name: 'goto-site-page',
    title: 'Go to site page',
    description:
      'Immediately jump to a page of the site, as if resting at the bonfire and warping. For the scenic route through the home world, use walk-hero-to-landmark instead.',
    inputSchema: {
      type: 'object',
      properties: {
        page: { type: 'string', enum: [...AREAS], description: 'Destination page id' },
      },
      required: ['page'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (p: { page?: string }, { signal } = {}) => {
      const page = String(p?.page ?? '');
      if (!(AREAS as readonly string[]).includes(page)) {
        return `Unknown page "${page}". Valid pages: ${AREAS.join(', ')}.`;
      }
      if (router.current?.id === page) return `Already on page "${page}".`;
      const ok = await router.go(page, true, signal);
      throwIfCancelled(signal);
      return ok ? `Navigated to "${page}".` : `Could not go to "${page}" right now (a transition may already be in progress). Try again in a moment.`;
    },
  });

  // universal: switch the UI language; available languages are the enum below
  void register({
    name: 'set-language',
    title: 'Set interface language',
    description:
      `Switch the interface language. Available languages: ${LANGS.map((l) => `${l.id} (${l.label})`).join(', ')}. The whole UI retranslates in place.`,
    inputSchema: {
      type: 'object',
      properties: {
        language: { type: 'string', enum: LANGS.map((l) => l.id), description: 'Target language code' },
      },
      required: ['language'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: (p: { language?: string }) => {
      const lang = String(p?.language ?? '');
      if (!LANGS.some((l) => l.id === lang)) {
        return `Unknown language "${lang}". Available: ${LANGS.map((l) => l.id).join(', ')}.`;
      }
      if (getLang() === lang) return `The interface is already in "${lang}".`;
      setLang(lang as Lang);
      return `Interface language switched to "${lang}".`;
    },
  });

  void register({
    name: 'create-portfolio-tour',
    title: 'Create a portfolio tour',
    description: 'Create and display a goal-specific portfolio route in the shared page UI. The visitor can click each stop to navigate and focus its relevant section.',
    inputSchema: {
      type: 'object',
      properties: {
        goal: {
          type: 'string',
          enum: Object.keys(tourPlans()),
          description: 'Visitor goal: recruiting, research collaboration, technical review, creative exploration, interaction design, game design or complete tour.',
        },
      },
      required: ['goal'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: (p: { goal?: string }) => {
      const goal = String(p?.goal ?? '');
      if (!Object.hasOwn(tourPlans(), goal)) return `Unknown goal "${goal}". Valid goals: ${Object.keys(tourPlans()).join(', ')}.`;
      return createPortfolioTour(goal as TourGoal, router);
    },
  });

  // context-scoped tools follow the active area: registered when their page
  // state can satisfy them, aborted the moment it changes
  router.onChange((area) => syncContextTools(area));

  updateChip();
}

function isArticleArea(area: string): area is ArticleArea {
  return area in PAGE_CONTEXTS;
}

function cleanText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function clipText(value: string, limit: number): string {
  if (value.length <= limit) return value;
  return `${value.slice(0, Math.max(0, limit - 3)).trimEnd()}...`;
}

function articleRoot(area: ArticleArea): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.article.${area} .article-body`);
}

function articleHeading(area: ArticleArea, heading: string): HTMLElement | null {
  const root = articleRoot(area);
  if (!root) return null;
  return [...root.querySelectorAll<HTMLElement>('h1, h2')]
    .find((el) => cleanText(el.textContent).toLocaleLowerCase() === headingText(heading).toLocaleLowerCase()) ?? null;
}

function visibleCitation(): string {
  return document.querySelector<HTMLElement>('.article.research .bibtex code')?.textContent?.trim() ?? BIBTEX;
}

function sectionText(area: ArticleArea, heading: string): string {
  const target = articleHeading(area, heading);
  if (!target) return '';
  return cleanText((target.closest('section, .zine-paper') ?? target.parentElement)?.textContent);
}

function pageOverview(area: ArticleArea): string {
  const root = articleRoot(area);
  const config = pageContext(area);
  if (!root) return `The ${config.label} page is not mounted.`;

  const summary = cleanText(root.querySelector(area === 'mods' ? '.mod-detail .abstract' : '.abstract')?.textContent);
  const seenLinks = new Set<string>();
  const links = [...root.querySelectorAll<HTMLAnchorElement>('a[href]')]
    .filter((link) => !link.closest('.site-footer'))
    .map((link) => ({ label: cleanText(link.textContent), url: link.href }))
    .filter((link) => link.label && !seenLinks.has(link.url) && seenLinks.add(link.url));
  const sections = config.sections.map(({ id, heading, description, descriptionZh, parent }) => ({
    id, parent, heading: headingText(heading), description: tr(description, descriptionZh),
  }));

  return JSON.stringify({
    page: area,
    ...(area === 'mods' ? { activeMod: activeMod(), mods: listMods().mods.map(mod => mod.id) } : {}),
    label: tr(config.label, trPageName(area)),
    title: cleanText(root.querySelector('h1')?.textContent),
    summary,
    sections,
    links,
  });
}

function focusPageSection(area: ArticleArea, sectionId: string): string {
  const config = pageContext(area);
  const section = config.sections.find((candidate) => candidate.id === sectionId);
  if (!section) {
    return `Unknown section "${sectionId}" on ${config.label}. Valid sections: ${config.sections.map((candidate) => candidate.id).join(', ')}.`;
  }
  const citation = area === 'research' && sectionId === 'cite'
    ? articleRoot(area)?.querySelector<HTMLDetailsElement>('[data-publication] details.bibtex')
    : null;
  if (citation) citation.open = true;
  const heading = citation?.querySelector('summary') ?? articleHeading(area, section.heading);
  if (!heading) return `The "${section.heading}" section is not available right now.`;

  const intro = sectionId === 'overview' ? articleRoot(area)?.querySelector(area === 'mods' ? '.mod-detail .abstract' : '.abstract') : null;
  const target = citation ?? intro ?? heading.closest('section, .zine-paper') ?? heading;
  document.querySelectorAll('.webmcp-focus').forEach((el) => el.classList.remove('webmcp-focus'));
  // Anchor the heading, even when the highlighted section spans several screens.
  heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
  target.classList.add('webmcp-focus');
  window.setTimeout(() => target.classList.remove('webmcp-focus'), 1800);
  return tr(`Focused "${section.heading}" on ${config.label}.`, `已定位到「${trPageName(area)}」中的「${headingText(section.heading)}」。`);
}

function registerArticleTools(area: ArticleArea, signal: AbortSignal): void {
  const config = pageContext(area);
  const sectionIds = config.sections.map((section) => section.id);

  // These two names intentionally stay stable while their page-specific
  // descriptions, enums, returned content, and visible effects are replaced.
  void register(
    {
      name: 'get-page-overview',
      title: `Overview of ${config.label}`,
      description: `Return a structured overview of ${config.label}, including sections and links.`,
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute: () => pageOverview(area),
    },
    signal,
  );
  void register(
    {
      name: 'focus-page-section',
      title: `Focus a ${config.label} section`,
      description: `Scroll to and briefly highlight a section of ${config.label}.` + (area === 'research' ? ' Selecting cite expands the paper’s BibTeX entry.' : ''),
      inputSchema: {
        type: 'object',
        properties: {
          section: { type: 'string', enum: sectionIds, description: 'Section id; call get-page-overview to list the available sections.' },
        },
        required: ['section'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      execute: (p: { section?: string }) => focusPageSection(area, String(p?.section ?? '')),
    },
    signal,
  );

  if (area === 'projects') {
    void register(
      {
        name: 'get-fluid-simulation',
        title: 'Get fluid-simulation details',
        description: 'Return the real-time GPU fluid simulator’s recorded test scenes, capabilities, and test hardware.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => {
          const root = articleRoot('projects');
          if (!root) return 'The Projects page is not mounted.';
          const scenes = [...root.querySelectorAll<HTMLElement>('.video-card')].map((card) => ({
            title: cleanText(card.querySelector('b')?.textContent),
            description: cleanText(card.querySelector('figcaption span:not(.credit)')?.textContent),
          }));
          return JSON.stringify({
            project: 'Real-time GPU fluid simulation',
            summary: cleanText(root.querySelector('.abstract')?.textContent),
            scenes,
            capabilities: clipText(sectionText('projects', 'SYSTEM CAPABILITIES'), 360),
            testHardware: sectionText('projects', 'EXPERIMENT SETUP'),
          });
        },
      },
      signal,
    );
  }

  if (area === 'research') {
    void register(
      {
        name: 'get-talks',
        title: 'Get conference talks',
        description: 'List conference talks and breakout sessions, including TPAC, with authors, chair, date, summary, diagram, slides, agenda, and minutes. For papers use get-publications.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => {
          const root = articleRoot('research');
          if (!root) return { error: 'Open the Research page to read talks.' };
          const talks = [...root.querySelectorAll<HTMLElement>('[data-talk]')].map((card) => {
            const text = (selector: string) => cleanText(card.querySelector(selector)?.textContent);
            const title = text('.ic-title');
            return {
              id: card.dataset.talk,
              title,
              originalTitle: text('.research-original') || title,
              event: text('.research-meta strong'),
              date: card.querySelector('time')?.dateTime,
              authors: [...card.querySelectorAll('[data-author]')].map(author => cleanText(author.textContent)),
              affiliation: text('[data-affiliation]'),
              chair: text('[data-chair]'),
              summary: text('[data-summary]'),
              diagramUrl: card.querySelector<HTMLAnchorElement>('figure a')?.href,
              links: [...card.querySelectorAll<HTMLAnchorElement>('.article-links a')]
                .map(link => ({ label: cleanText(link.textContent), url: link.href })),
            };
          });
          return { talks };
        },
      },
      signal,
    );
    void register(
      {
        name: 'get-publications',
        title: 'Get publications',
        description: 'Return publication metadata as structured JSON: title, authors, venue, year, DOI, links, and award.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => {
          const root = articleRoot('research');
          if (!root) return 'The Research page is not mounted.';
          return JSON.stringify([...root.querySelectorAll<HTMLElement>('[data-publication]')].map((card) => {
            const authors = [...card.querySelectorAll('[data-author]')].map(author => cleanText(author.textContent));
            const affiliations = [...card.querySelectorAll('[data-affiliation]')].map(el => cleanText(el.textContent));
            const links = [...card.querySelectorAll<HTMLAnchorElement>('.article-links a')]
              .map((link) => ({ label: cleanText(link.textContent), url: link.href }));
            const doiUrl = links.find((link) => link.url.startsWith('https://doi.org/'))?.url;
            return {
              title: cleanText(card.querySelector('.ic-title')?.textContent),
              authors: authors.join(', '),
              affiliations,
              venue: card.querySelector<HTMLElement>('.research-meta strong')?.title,
              year: Number(card.querySelector('time')?.dateTime),
              doi: doiUrl?.replace('https://doi.org/', '') ?? null,
              award: cleanText(card.querySelector('.badge')?.textContent),
              links,
            };
          }));
        },
      },
      signal,
    );
    void register(
      {
        name: 'get-citation',
        title: 'Get BibTeX citation',
        description: 'Read the complete BibTeX citation without expanding or copying it.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => visibleCitation(),
      },
      signal,
    );
    void register(
      {
        name: 'copy-citation',
        title: 'Copy BibTeX citation',
        description: "Copy the complete BibTeX citation to the user's clipboard and update the visible Copy confirmation.",
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: false, untrustedContentHint: false },
        execute: async (_p: Record<string, never>, { signal: executionSignal } = {}) => {
          const citation = visibleCitation();
          await navigator.clipboard.writeText(citation);
          throwIfCancelled(executionSignal);
          const copyButton = articleRoot('research')?.querySelector<HTMLButtonElement>('.bibtex-copy');
          if (copyButton) {
            copyButton.textContent = tr('Copied', '已复制');
            window.setTimeout(() => { copyButton.textContent = tr('Copy BibTeX', '复制 BibTeX'); }, 1600);
          }
          return 'Copied the BibTeX citation to the clipboard.';
        },
      },
      signal,
    );
  }

  if (area === 'mods') {
    const read = { readOnlyHint: true, untrustedContentHint: false };
    const action = { readOnlyHint: false, untrustedContentHint: false };
    void register({
      name: 'list-mods', title: 'List game mods',
      description: 'List available mods, their ids, games, platforms, descriptions and current selection.',
      annotations: read, inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: listMods,
    }, signal);
    void register({
      name: 'select-mod', title: 'Select a mod',
      description: 'Show a mod in the portfolio and update its shareable URL. Does not leave this website.',
      annotations: action, inputSchema: { type: 'object', properties: {
        id: { type: 'string', description: 'Mod id returned by list-mods.' },
      }, required: ['id'], additionalProperties: false },
      execute: selectMod,
    }, signal);
    if (activeMod() === 'big-watch') void register({
      name: 'set-watch-preview', title: 'Change Big Watch preview',
      description: 'Show a page or colour preset in the interactive sample watch. Only changes the website preview.',
      annotations: action, inputSchema: { type: 'object', properties: {
        page: { type: 'string', description: 'Page id from get-mod-details preview.pages.' },
        colour: { type: 'string', description: 'Colour id from get-mod-details preview.colours.' },
      }, additionalProperties: false },
      execute: setWatchPreview,
    }, signal);
    void register(
      {
        name: 'get-mod-details',
        title: 'Get selected mod details',
        description: 'Read the selected mod’s stats and links, including Mizuki mechanics and cards or Big Watch controls, preview pages and colours.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => {
          const root = articleRoot('mods');
          if (!root) return { error: 'The Mods page is not mounted.' };
          const stats = [...root.querySelectorAll<HTMLElement>('.stat')].map((stat) => ({
            value: cleanText(stat.querySelector('b')?.textContent),
            label: cleanText(stat.querySelector('span')?.textContent),
          }));
          const listingUrl = root.querySelector<HTMLAnchorElement>('.mod-links [data-listing]')?.href;
          const sourceUrl = root.querySelector<HTMLAnchorElement>('.mod-links [data-source]')?.href;
          const common = { id: activeMod(), stats, sourceUrl, summary: cleanText(root.querySelector('.mod-detail .abstract')?.textContent) };
          if (common.id === 'big-watch') return {
            ...common, mod: 'Big Watch', game: 'Big Walk', nexusUrl: listingUrl,
            thunderstoreUrl: root.querySelector<HTMLAnchorElement>('.mod-links [data-thunderstore]')?.href,
            controls: cleanText(root.querySelector('.wrist-controls')?.textContent), preview: watchState(),
          };
          const featuredCards = [...root.querySelectorAll<HTMLElement>('.sts-card')].map((card) => ({
            name: cleanText(card.querySelector('.c-name')?.textContent),
            cost: cleanText(card.querySelector('.cost')?.textContent),
            type: cleanText(card.querySelector('.c-type')?.textContent),
          }));
          return {
            ...common,
            mod: tr('Mizuki Mod for Slay the Spire', '《杀戮尖塔》水月模组'),
            coreMechanic: clipText(sectionText('mods', 'THE MECHANIC — NERVOUS IMPAIRMENT'), 480),
            featuredCards,
            workshopUrl: listingUrl,
          };
        },
      },
      signal,
    );
    if (activeMod() === 'mizuki') void register(
      {
        name: 'goto_workshop_page',
        title: 'Open Steam Workshop page',
        description: 'Open the public Steam Workshop listing for Mizuki Mod.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: false, untrustedContentHint: false },
        execute: () => {
          if (activeMod() !== 'mizuki') return { error: 'Select Mizuki Mod first.' };
          window.setTimeout(() => location.assign(STEAM_URL), 0);
          return { destination: STEAM_URL };
        },
      },
      signal,
    );
  }

  if (area === 'zine') {
    const pieces = config.sections.filter((section) => section.id !== 'overview');
    void register(
      {
        name: 'read-zine-piece',
        title: 'Read a zine piece',
        description: 'Return one poem or editorial section from experimental Poetry as plain text.',
        inputSchema: {
          type: 'object',
          properties: {
            piece: {
              type: 'string',
              enum: pieces.map((piece) => piece.id),
              description: 'Piece id; call get-page-overview to list the available sections.',
            },
          },
          required: ['piece'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: (p: { piece?: string }) => {
          const pieceId = String(p?.piece ?? '');
          const piece = pieces.find((candidate) => candidate.id === pieceId);
          if (!piece) return `Unknown piece "${pieceId}". Valid pieces: ${pieces.map((candidate) => candidate.id).join(', ')}.`;
          const heading = articleHeading('zine', piece.heading);
          const paper = heading?.closest<HTMLElement>('.zine-paper');
          return paper ? clipText(paper.innerText.trim(), 1500) : `The "${piece.heading}" piece is not available right now.`;
        },
      },
      signal,
    );
  }

  if (area === 'about') {
    void register(
      {
        name: 'get-photography-captions',
        title: 'Get photography captions',
        description: 'List the titles of Yunhao Luo’s portfolio photographs.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => {
          const root = articleRoot('about');
          if (!root) return 'The About page is not mounted.';
          return JSON.stringify([...root.querySelectorAll<HTMLImageElement>('.photo-card img')]
            .map((photo) => photo.alt)
            .filter(Boolean));
        },
      },
      signal,
    );
  }
}

/** Register/unregister area-scoped tools to match the current area. */
function syncContextTools(area: string): void {
  if (!mc || !ctxRef) return;
  const { home } = ctxRef;

  if (area === 'home' && !homeAbort) {
    homeAbort = new AbortController();
    void register(
      {
        name: 'walk-hero-to-landmark',
        title: 'Walk hero to landmark',
        description:
          'Walk the pixel hero across the home world to a named landmark. Set interact=true to also use the landmark on arrival (the bonfire opens the travel menu; other landmarks travel to their area).',
        inputSchema: {
          type: 'object',
          properties: {
            landmark: {
              type: 'string',
              enum: [...LANDMARKS],
              description: 'Landmark id. Use list-site-pages for details; bonfire opens travel and the others lead to their content page.',
            },
            interact: { type: 'boolean', description: 'Interact with the landmark after arriving (default false)' },
          },
          required: ['landmark'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: false, untrustedContentHint: false },
        execute: (p: { landmark?: string; interact?: boolean }, { signal: executionSignal } = {}) => {
          const lm = String(p?.landmark ?? '');
          if (!(LANDMARKS as readonly string[]).includes(lm)) {
            return `Unknown landmark "${lm}". Valid landmarks: ${LANDMARKS.join(', ')}.`;
          }
          return home.mcpWalkTo(lm, !!p?.interact, executionSignal);
        },
      },
      homeAbort.signal,
    );
    void register(
      {
        name: 'get-hero-status',
        title: 'Get hero status',
        description: 'Report the hero’s current area, tile position, and the nearest landmark.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, untrustedContentHint: false },
        execute: () => home.mcpStatus(),
      },
      homeAbort.signal,
    );
  } else if (area !== 'home' && homeAbort) {
    homeAbort.abort();
    homeAbort = null;
    registeredNames = registeredNames.filter((n) => n !== 'walk-hero-to-landmark' && n !== 'get-hero-status');
  }

  const nextArticleArea = isArticleArea(area) ? area : null;
  if (articleAbort && (articleArea !== nextArticleArea || area === 'mods')) {
    articleAbort.abort();
    articleAbort = null;
    articleArea = null;
    registeredNames = registeredNames.filter((name) => !PAGE_SCOPED_NAMES.has(name));
  }
  if (nextArticleArea && !articleAbort) {
    articleArea = nextArticleArea;
    articleAbort = new AbortController();
    registerArticleTools(nextArticleArea, articleAbort.signal);
  }

  updateChip();
}
