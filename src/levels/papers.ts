/** Research — conference talks and first-author publications. */
import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';
import teaserCatchThrow from '../assets/research/catching-and-throwing/teaser.webp';
import agentLoop from '../assets/research/tpac-2026/agent-loop.webp';

const TPAC_TITLE = 'Extending WebMCP: Tool Generation, Agent Integration, and Ecosystem Growth';

function tpacTalk(): string {
  return `
    <section class="research-talk">
      <h2>${headingText('TALKS & PRESENTATIONS')}</h2>
      <article class="item-card" data-talk="tpac-2026-webmcp">
        <div class="research-meta">
          <strong>W3C TPAC 2026</strong>
          <time datetime="2026-10-28T09:00:00Z">${tr('28 October 2026', '2026 年 10 月 28 日')}</time>
        </div>
        <h3 class="ic-title">${tr(TPAC_TITLE, '扩展 WebMCP：工具生成、智能体集成与生态发展')}</h3>
        ${tr('', `<p class="research-original" lang="en">${TPAC_TITLE}</p>`)}
        <p class="research-byline"><span data-author>Yunhao Luo</span>${tr(' and ', '、')}<span data-author>Wei Fang</span> · <span data-affiliation>${tr('Huawei Canada', '华为加拿大')}</span><br>
          ${tr('Breakout session chaired by ', '分组讨论 · 主持人：')}<span data-chair>Yunhao Luo</span></p>
        <figure class="ic-teaser-fig">
          <a href="${agentLoop}" target="_blank" rel="noopener" aria-label="${tr('Open full-size agent loop diagram in a new tab', '在新标签页中查看智能体循环原图')}">
            <img class="ic-teaser" src="${agentLoop}" width="1854" height="816"
              alt="${tr('The agent observes page state and available tools, requests details if needed, then acts through the browser or WebMCP. The result informs the next observation.', '智能体观察页面状态和可用工具，按需请求详细信息，再执行浏览器操作或调用 WebMCP 工具。执行结果进入下一轮观察。')}">
          </a>
          <figcaption class="credit">${tr('WebMCP in the agent loop · Slide 12 · Click the diagram to enlarge', '智能体如何在观察、决策与执行中使用 WebMCP · 第 12 页 · 点击图片查看原图')}</figcaption>
        </figure>
        <p data-summary>${tr(
          'How can a website offer tools that agents can reuse across different tasks? At TPAC, I presented our work on generating WebMCP tools from page states and testing them in WebArena. We compared four ways of integrating tools into web agents, measuring task success, token usage, and action counts.',
          '网站如何为智能体提供能在不同任务中复用的工具？我在 TPAC 上介绍了我们如何根据页面状态生成 WebMCP 工具，并在 WebArena 中进行测试。我们比较了四种将工具集成到 Web 智能体中的方案，评估了任务成功率、令牌消耗量和操作次数。',
        )}</p>
        <p>${tr(
          'We discussed how a tool map could help agents discover available actions, and how a tool could pause to ask the agent for a decision when several options match a user’s request.',
          '我们还讨论了如何用工具地图帮助智能体发现可用操作，以及当多个选项都符合用户要求时，工具如何暂停执行，请智能体做出选择后再继续。',
        )}</p>
        <div class="article-links">
          <a href="https://drive.google.com/file/d/1mJcf4lIKj2NgQ9OuYDgS6X0Db6iKCVbM/view?usp=drivesdk" target="_blank" rel="noopener">${tr('SLIDES', '演示文稿')}</a>
          <a href="https://www.w3.org/events/meetings/f765d218-3e85-455a-9f35-672045a4658c/" target="_blank" rel="noopener">${tr('W3C AGENDA', 'W3C 议程')}</a>
          <a href="https://www.w3.org/2026/10/28-extending-webmcp-minutes.html" target="_blank" rel="noopener">${tr('MINUTES', '会议纪要')}</a>
          <a href="https://github.com/w3c/tpac2026-breakouts/issues/36" target="_blank" rel="noopener">${tr('GITHUB #36', 'GitHub 议题 #36')}</a>
        </div>
      </article>
    </section>`;
}

// Resolve the downloadable paper without importing it as a module. Vite still
// fingerprints and copies the file for production, but the browser does not
// request the PDF (or a development ?import wrapper) until the link is opened.
const preprintCatchThrow = new URL(
  '../assets/research/catching-and-throwing/preprint.pdf',
  import.meta.url,
).href;

export const BIBTEX = `@inproceedings{10.1145/3487983.3488300,
    author = {Luo, Yunhao and Xie, Kaixiang and Andrews, Sheldon and Kry, Paul},
    title = {Catching and Throwing Control of a Physically Simulated Hand},
    year = {2021},
    isbn = {9781450391313},
    publisher = {Association for Computing Machinery},
    address = {New York, NY, USA},
    url = {https://doi.org/10.1145/3487983.3488300},
    doi = {10.1145/3487983.3488300},
    booktitle = {Proceedings of the 14th ACM SIGGRAPH Conference on Motion, Interaction and Games},
    articleno = {15},
    numpages = {7},
    keywords = {throwing, physics-based animation, hand simulation, grasping, catching},
    location = {Virtual Event, Switzerland},
    series = {MIG '21}
}`;

export interface Publication {
  title: string;
  authors: string[];
  affiliations: number[];
  venue: string;
  year: number;
  doi: string;
  pdf: string;
  video: string;
  award?: string;
  awardUrl?: string;
  abstract: string;
  page?: string;
  teaser?: string;
}

export const PUBLICATIONS: Publication[] = [
  {
    title: 'Catching and Throwing Control of a Physically Simulated Hand',
    authors: ['Yunhao Luo', 'Kaixiang Xie', 'Sheldon Andrews', 'Paul G. Kry'],
    affiliations: [1, 1, 2, 1],
    venue: 'Proceedings of the 14th ACM SIGGRAPH Conference on Motion, Interaction and Games',
    year: 2021,
    doi: '10.1145/3487983.3488300',
    pdf: preprintCatchThrow,
    video: 'https://drive.google.com/file/d/1o-CJK0HzPpar9M6bjOkYZdYaqjIbYGoz/view?usp=sharing',
    award: "Best Presentation Award — MIG '21",
    awardUrl: 'https://mig2021.inria.fr/awards/',
    abstract:
      'We design a nominal controller for animating an articulated physics-based human arm model, including the hands and fingers, to catch and throw objects. The controller is based on a finite state machine that defines the target poses for proportional-derivative control of the hand, as well as the orientation and position of the center of the palm using the solution of an inverse kinematics solver. We then use reinforcement learning to train agents to improve the robustness of the nominal controller for achieving many different goals. Imitation learning based on trajectories output by a numerical optimization is used to accelerate the training process. The success of our controllers is demonstrated by a variety of throwing and catching tasks, including flipping objects, hitting targets, and throwing objects to a desired height, and for several different objects, such as cans, spheres, and rods. We also discuss ways to extend our approach so that more challenging tasks, such as juggling, may be accomplished.',
    page: 'https://profs.etsmtl.ca/sandrews/publication/catchthrow_mig2021/',
    teaser: teaserCatchThrow,
  },
];

export function makePapersLevel(router: Router) {
  return makeArticleLevel(router, 'research', 'RESEARCH', (inner) => {
    const citationOpen = inner.querySelector('details.bibtex')?.hasAttribute('open');
    const paper = PUBLICATIONS[0];
    const p = {
      ...paper,
      title: tr(paper.title, '基于物理仿真的人手接物与投掷控制'),
      venue: tr(paper.venue, '第 14 届 ACM SIGGRAPH 运动、交互与游戏会议（MIG）论文集'),
      award: tr(paper.award ?? '', 'MIG 2021 大会最佳报告奖（Best Presentation Award）'),
      abstract: tr(paper.abstract, '我们为多关节人体上肢物理模型（包括手掌和手指）设计了一种标称控制器，使模型能够接住和投掷物体。控制器通过有限状态机（FSM）设定手部的目标姿态，采用比例–微分（PD）控制跟踪目标姿态，并通过逆运动学（IK）求解器确定手掌中心的位置和朝向。随后，我们利用强化学习训练智能体，提高标称控制器在不同任务目标下的鲁棒性。为加快训练，我们采用模仿学习，让智能体学习数值优化生成的运动轨迹。我们用罐子、球体和杆件等物体测试了多种接物与投掷任务，包括让物体翻转、命中目标以及将物体抛到指定高度。实验结果验证了控制器的有效性。最后，我们探讨了如何扩展这一方法，以完成杂耍抛接等更具挑战性的任务。'),
    };
    inner.innerHTML = `
      <h1>${headingText('Research')}</h1>
      <p class="abstract">${tr('I study how AI agents interact with the web and how simulated characters learn to move.', '我研究 AI 智能体如何与 Web 交互，以及物理仿真中的角色如何学习运动。')}</p>
      <div class="rule"></div>

      ${tpacTalk()}

      <section>
        <h2>${headingText('PUBLICATIONS')}</h2>
        <article class="item-card" data-publication>
          <div class="research-meta">
            <strong title="${p.venue}">ACM SIGGRAPH MIG</strong>
            <time datetime="${p.year}">${p.year}</time>
          </div>
          <h3 class="ic-title">${p.title}</h3>
          ${tr('', `<p class="research-original" lang="en">${paper.title}</p>`)}
          <p class="research-byline">
            ${p.authors.map((name, i) => `<span class="research-author"><span data-author>${name}</span><sup>${paper.affiliations[i]}</sup></span>`).join(tr(', ', '、'))}<br>
            <sup>1</sup> <span data-affiliation>${tr('McGill University', '麦吉尔大学')}</span> ·
            <sup>2</sup> <span data-affiliation>${tr('École de technologie supérieure (ÉTS Montréal)', '蒙特利尔高等技术学院（ÉTS Montréal）')}</span>
          </p>
          ${p.award ? (p.awardUrl
            ? `<a class="badge" href="${p.awardUrl}" target="_blank" rel="noopener">🏆 ${p.award}</a>`
            : `<span class="badge">🏆 ${p.award}</span>`) : ''}
          ${p.teaser ? `<figure class="ic-teaser-fig"><img class="ic-teaser" src="${p.teaser}" alt="${tr(`Teaser — the simulated arm and hand catching and throwing a cylinder`, `仿真手臂与手部模型接住并投掷圆柱体的过程`)}" width="1250" height="247"><figcaption class="credit">${tr(`Figure © the authors · published by ACM (MIG '21)`, `图片版权归作者所有 · 由 ACM 出版（MIG 2021）`)}</figcaption></figure>` : ''}
          <p style="margin-top:10px; margin-bottom: 20px;">${p.abstract}</p>
          <div class="article-links">
            <a href="${p.pdf}" target="_blank" rel="noopener">${tr(`READ THE PREPRINT`, `阅读预印本`)}</a>
            <a href="${p.page}" target="_blank" rel="noopener">${tr(`PROJECT PAGE`, `项目主页`)}</a>
            <a href="https://doi.org/${p.doi}" target="_blank" rel="noopener">DOI ${
              // break hints after / and . so the pill wraps on narrow screens;
              // <wbr> adds no character, so the copied DOI stays intact
              p.doi.replace(/([/.])/g, '$1<wbr>')
            }</a>
          </div>
          <div class="citation-row">
            <details class="bibtex"${citationOpen ? ' open' : ''}>
              <summary>${headingText('CITE')} · BibTeX</summary>
              <pre><code>${BIBTEX.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>
            </details>
            <button class="bibtex-copy" type="button" aria-live="polite">${tr('Copy BibTeX', '复制 BibTeX')}</button>
          </div>
        </article>
      </section>
    `;

    // wire the BibTeX copy button
    const copyBtn = inner.querySelector<HTMLButtonElement>('.bibtex-copy');
    copyBtn?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(BIBTEX);
        copyBtn.textContent = tr('Copied', '已复制');
      } catch {
        copyBtn.textContent = tr('Copy failed', '复制失败');
      }
      setTimeout(() => { copyBtn.textContent = tr('Copy BibTeX', '复制 BibTeX'); }, 1600);
    });
  });
}
