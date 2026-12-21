import { getLang } from '../i18n';

/**
 * The "About Me" bio — single source of truth shared by the About page
 * (rendered as HTML) and the WebMCP `get-about-me` tool (plain text). Living
 * here avoids a circular import between about.ts and webmcp.ts.
 */

/** Paragraphs of the bio, as HTML (bold + in-site links). */
const ABOUT_ME_HTML: string[] = [
  `I am <b>Yunhao Luo</b>, an AI researcher at Huawei Canada's Web Technology Lab. I previously
   researched real-time GPU fluid simulation at Ubisoft La Forge and hold an M.Sc. in Computer
   Science from McGill University, where my thesis work on physically simulated hand control
   received the Best Presentation Award at MIG '21.`,
  `My current research centers on the <b>agentic web</b>: web agents, website generation, and
   emerging standards for making the web agent-friendly — alongside a long-standing foundation in
   character animation, physics-based simulation, and real-time rendering. This site presents selected work: the real-time GPU
   liquid simulator developed at Ubisoft Montreal (<a href="#/projects">Projects</a>), my
   W3C TPAC 2026 talk and first-author publication (<a href="#/research">Research</a>), and independent game
   development (<a href="#/mods">Mods</a>).`,
];

const ABOUT_ME_ZH = [
  `我是 <b>Yunhao Luo</b>，现任华为加拿大 Web 技术实验室人工智能研究员。此前，我在育碧 La Forge 研究实时 GPU 流体模拟。我在麦吉尔大学获得计算机科学硕士学位，硕士论文研究的是基于物理仿真的人手运动控制。我在 MIG 2021 上报告了这项研究的成果，并获得大会最佳报告奖。`,
  `目前，我主要研究 <b>Agentic Web</b>，关注 AI 智能体如何代表用户与网站交互。我的研究方向包括 Web 智能体、网站生成，以及支持智能体调用网站功能的新兴 Web 标准。我也长期从事角色动画、物理仿真和实时渲染方面的研究。这里收录了我的部分作品，包括在育碧蒙特利尔工作室开发的实时 GPU 液体模拟器（<a href="#/projects">项目</a>）、我在 W3C TPAC 2026 上的报告和以第一作者身份发表的论文（<a href="#/research">研究</a>）和独立游戏开发作品（<a href="#/mods">模组</a>）。`,
];

export function aboutMeHtml(): string[] {
  return getLang() === 'zh' ? ABOUT_ME_ZH : ABOUT_ME_HTML;
}

/** The same bio as plain text (tags stripped, whitespace collapsed). */
export const aboutMeText = () => aboutMeHtml().map((p) =>
  p.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
).join('\n\n');

/**
 * Center the "About Me" section (#about-me) on screen and flash a brief
 * golden highlight over it. Used by the top-bar name click; WebMCP keeps the
 * read-only get-about-me operation separate from focus-page-section.
 */
export function revealAboutMe(): boolean {
  const el = document.getElementById('about-me');
  if (!el) return false;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  // restart the animation even if it fired moments ago
  el.classList.remove('about-flash');
  void el.offsetWidth; // reflow so re-adding the class replays it
  el.classList.add('about-flash');
  const clear = () => el.classList.remove('about-flash');
  el.addEventListener('animationend', clear, { once: true });
  setTimeout(clear, 2000); // fallback if animationend is throttled (background tab)
  return true;
}
