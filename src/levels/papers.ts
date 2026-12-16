/** Research — first-author publications, presented as an article. */
import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';
import teaserCatchThrow from '../assets/research/catching-and-throwing/teaser.webp';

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
    const paper = PUBLICATIONS[0];
    const p = {
      ...paper,
      title: tr(paper.title, '基于物理仿真的人手接物与投掷控制'),
      venue: tr(paper.venue, '第 14 届 ACM SIGGRAPH 运动、交互与游戏会议（MIG）论文集'),
      award: tr(paper.award ?? '', 'MIG 2021 最佳报告奖（Best Presentation Award）'),
      abstract: tr(paper.abstract, '我们为多关节人体上肢物理模型（包括手掌和手指）设计了一种标称控制器，使模型能够接住和投掷物体。控制器通过有限状态机（FSM）设定手部的目标姿态，采用比例–微分（PD）控制跟踪目标姿态，并通过逆运动学（IK）求解器确定手掌中心的位置和朝向。随后，我们利用强化学习训练智能体，提高标称控制器在不同任务目标下的鲁棒性。为加快训练，我们采用模仿学习，让智能体学习数值优化生成的运动轨迹。我们用罐子、球体和杆件等物体测试了多种接物与投掷任务，包括让物体翻转、命中目标以及将物体抛到指定高度。实验结果验证了控制器的有效性。最后，我们探讨了如何扩展这一方法，以完成杂耍抛接等更具挑战性的任务。'),
    };
    inner.innerHTML = `
      <h1>${headingText('Research')}</h1>
      <p class="abstract">${tr(`Research on character animation — teaching simulated bodies to move with intent using high-level control policies assisted by reinforcement learning.`, `我研究角色动画，探索如何借助强化学习改进高层控制策略，让仿真角色能够有目的地运动。`)}</p>
      <div class="rule"></div>

      <div class="item-card">
        <div class="ic-title">${p.title}</div>
        <p><em>${p.authors.join(', ')}</em></p>
        <div class="ic-type">${p.venue}${tr(', ', '，')}${p.year}</div>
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
      </div>

      <section>
        <h2>${headingText('CITE')}</h2>
        <div class="bibtex">
          <button class="bibtex-copy" type="button">${tr(`Copy`, `复制`)}</button>
          <pre><code>${BIBTEX.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>
        </div>
      </section>

      <section>
        <h2>${headingText('COLLABORATION')}</h2>
        <ul>
          <li>${tr(`This work was conducted with Kaixiang Xie, Sheldon Andrews (ÉTS Montréal), and Paul G. Kry (McGill University).`, `本研究与 Kaixiang Xie、Sheldon Andrews（蒙特利尔高等技术学院，ÉTS Montréal）及 Paul G. Kry（麦吉尔大学）合作完成。`)}</li>
        </ul>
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
      setTimeout(() => { copyBtn.textContent = tr('Copy', '复制'); }, 1600);
    });
  });
}
