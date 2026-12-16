import { getLang } from './i18n';

interface PageMetadata {
  title: string;
  description: string;
}

const PAGE_METADATA: Record<string, PageMetadata> = {
  home: {
    title: 'Yunhao Luo — Playable WebMCP Portfolio',
    description:
      "Explore Yunhao Luo's playable HD-2D portfolio by keyboard, mouse, or page-aware WebMCP tools—featuring research, simulation, mods, writing, and photography.",
  },
  projects: {
    title: 'Fluid Simulation — Yunhao Luo',
    description:
      "Explore Yunhao Luo's real-time GPU liquid simulation built at Ubisoft Montreal with position-based fluids and GPU compute shaders.",
  },
  research: {
    title: 'Research — Yunhao Luo',
    description:
      "Read Yunhao Luo's MIG '21 research on catching and throwing control for a physically simulated hand, including the abstract, paper, and BibTeX citation.",
  },
  mods: {
    title: 'Mizuki Mod — Yunhao Luo',
    description:
      "Explore the Mizuki Mod, Yunhao Luo's complete custom Slay the Spire character with 78 cards, original mechanics, animation, and Workshop links.",
  },
  zine: {
    title: 'Experimental Poetry — Yunhao Luo',
    description:
      "Read experimental Poetry, Yunhao Luo's interactive modern-poetry zine with visual poems, branching pages, and cited influences.",
  },
  about: {
    title: 'About Yunhao Luo — AI Researcher',
    description:
      'Learn about Yunhao Luo, an AI researcher at Huawei Canada working on the agentic web, character animation, physics simulation, and real-time rendering.',
  },
};

const PAGE_METADATA_ZH: Record<string, PageMetadata> = {
  home: { title: 'Yunhao Luo 的互动作品集 · WebMCP', description: '用键盘、鼠标或 WebMCP 工具探索暮色梦境，浏览 Yunhao Luo 的研究、流体模拟、游戏模组、诗集和摄影作品。' },
  projects: { title: '流体模拟 — Yunhao Luo', description: '了解 Yunhao Luo 在育碧蒙特利尔工作室采用基于位置的流体动力学方法（PBF）和 GPU 计算着色器开发的实时液体模拟器。' },
  research: { title: '研究 — Yunhao Luo', description: '阅读 Yunhao Luo 在 MIG 2021 发表的论文《基于物理仿真的人手接物与投掷控制》，查看摘要、预印本和 BibTeX 引用格式。' },
  mods: { title: '水月模组 — Yunhao Luo', description: '探索 Yunhao Luo 为《杀戮尖塔》制作的水月模组，了解 78 张卡牌、原创机制和角色动画，前往 Steam 创意工坊订阅。' },
  zine: { title: '实验诗 — Yunhao Luo', description: '翻阅 Yunhao Luo 的互动现代诗集《实验诗》，欣赏视觉诗、分支式诗作和诗评。' },
  about: { title: '关于 Yunhao Luo — 人工智能研究员', description: '了解华为加拿大人工智能研究员 Yunhao Luo 在 Agentic Web、角色动画、物理仿真和实时渲染领域的工作。' },
};

function setMetaContent(selector: string, content: string): void {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content);
}

/** Keep browser- and agent-visible metadata aligned with the active SPA page. */
export function updatePageMetadata(pageId: string): void {
  const pages = getLang() === 'zh' ? PAGE_METADATA_ZH : PAGE_METADATA;
  const metadata = pages[pageId] ?? pages.home;
  document.title = metadata.title;
  setMetaContent('meta[name="description"]', metadata.description);
  setMetaContent('meta[property="og:title"]', metadata.title);
  setMetaContent('meta[property="og:description"]', metadata.description);
  setMetaContent('meta[name="twitter:title"]', metadata.title);
  setMetaContent('meta[name="twitter:description"]', metadata.description);
}
