/**
 * Projects — real-time GPU fluid simulation built during an internship at
 * Ubisoft Montreal (now part of the Anvil engine), presented as an article
 * with the captured test-scene videos from src/assets/fluid-simulation.
 */
import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';
import damUrl from '../assets/fluid-simulation/Breaking_Dam_10k.mp4';
import damObstacleUrl from '../assets/fluid-simulation/Breaking_Dam_with_Obstacle.mp4';
import waterfallUrl from '../assets/fluid-simulation/Waterfall.mp4';
import fountainUrl from '../assets/fluid-simulation/Fountain.mp4';
import planetUrl from '../assets/fluid-simulation/Liquid_Planet.mp4';
import gravityUrl from '../assets/fluid-simulation/Extreme_Gravity.mp4';

const SCENES = [
  { src: damUrl, title: 'Breaking Dam', desc: 'a 10k-particle column collapses and races across the tank',
    titleZh: '溃坝', descZh: '由一万个粒子组成的水柱坍塌，水流迅速涌向水槽另一端' },
  { src: damObstacleUrl, title: 'Breaking Dam with Obstacle', desc: 'the collapsing column meets a barrier boundary',
    titleZh: '带障碍物的溃坝', descZh: '水柱坍塌后，水流撞上障碍物' },
  { src: waterfallUrl, title: 'Waterfall', desc: 'an emitter pours from above while a sink drains the pool',
    titleZh: '瀑布', descZh: '发射器从上方注水，吸收器同时排出池中的水' },
  { src: fountainUrl, title: 'Fountain', desc: 'a jet fired upward falls back on itself in a steady plume',
    titleZh: '喷泉', descZh: '水流向上喷出后回落，形成稳定的水柱' },
  { src: planetUrl, title: 'Liquid Planet', desc: 'gravity bends toward a user-defined point and the fluid finds an orbit',
    titleZh: '液态星球', descZh: '引力指向用户指定的点，流体逐渐进入环绕轨道' },
  { src: gravityUrl, title: 'Extreme Gravity', desc: 'the solver holds its footing under punishing forces',
    titleZh: '极强引力', descZh: '在极强的引力作用下，求解器仍能稳定运行' },
];

export function makeFluidLevel(router: Router) {
  return makeArticleLevel(router, 'projects', 'PROJECTS', (inner) => {
    inner.innerHTML = `
      <h1>${headingText('Fluid Simulation')}</h1>
      <p class="abstract">${tr(`During my internship at Ubisoft Montreal, I developed a real-time liquid simulator
        based on position-based fluids and implemented with GPU compute shaders. It is now part of the Anvil engine.`, `在育碧蒙特利尔工作室实习期间，我用 GPU 计算着色器实现了基于位置的流体动力学方法（Position Based Fluids，PBF），开发了一套实时液体模拟器。这套模拟器现已集成到 Anvil 引擎中。`)}</p>
      <div class="rule"></div>

      <section>
        <h2>${headingText('TEST SCENES')}</h2>
        <div class="video-grid">
          ${SCENES.map(
            (s) => `
          <figure class="video-card">
            <video data-src="${s.src}" autoplay muted loop playsinline preload="metadata"></video>
            <figcaption><b>${tr(s.title, s.titleZh)}</b><span>${tr(s.desc, s.descZh)}</span><span class="credit">${tr(`© Yunhao Luo · shared with Ubisoft's permission`, `© Yunhao Luo · 经育碧授权展示`)}</span></figcaption>
          </figure>`,
          ).join('')}
        </div>
      </section>

      <section>
        <h2>${headingText('SYSTEM CAPABILITIES')}</h2>
        <div class="cap-columns">
          <ul>
            <li><b>${tr(`Core solver`, `核心求解器`)}</b>
              <ul>
                <li>${tr(`PBF simulation`, `PBF 模拟`)}</li>
                <li>${tr(`External forces`, `外力`)}</li>
                <li>${tr(`Particle emitters / sinks`, `粒子发射器与吸收器`)}</li>
                <li>${tr(`Basic rendering`, `基础渲染`)}</li>
              </ul>
            </li>
            <li><b>${tr(`Performance`, `性能优化`)}</b>
              <ul>
                <li>${tr(`Index bucket sorting for particles`, `对粒子索引进行桶排序`)}</li>
                <li>${tr(`Efficient nearest-neighbor search`, `高效最近邻搜索`)}</li>
                <li>${tr(`PBF position correction`, `PBF 粒子位置修正`)}</li>
              </ul>
            </li>
          </ul>
          <ul>
            <li><b>${tr(`Advanced shading`, `高级着色`)}</b>
              <ul>
                <li>${tr(`Refraction`, `折射`)}</li>
                <li>${tr(`Reflection`, `反射`)}</li>
                <li>${tr(`Thickness`, `厚度`)}</li>
                <li>${tr(`Absorption`, `光吸收`)}</li>
                <li>${tr(`Splashes`, `飞溅`)}</li>
                <li>${tr(`Surface smoothing`, `表面平滑`)}</li>
              </ul>
            </li>
          </ul>
          <ul>
            <li><b>${tr(`Boundaries`, `边界条件`)}</b>
              <ul>
                <li>${tr(`Particle boundaries`, `粒子边界`)}</li>
                <li>${tr(`Barrier boundaries`, `障碍物边界`)}</li>
                <li>${tr(`Viscosity`, `黏度`)}</li>
                <li>${tr(`Surface tension`, `表面张力`)}</li>
              </ul>
            </li>
            <li><b>${tr(`Cross-platform`, `跨平台支持`)}</b>
              <ul>
                <li>${tr(`Built with HLSL`, `使用高级着色器语言（HLSL）编写`)}</li>
                <li>${tr(`Runs on PCs and consoles`, `支持 PC 和游戏主机`)}</li>
              </ul>
            </li>
          </ul>
        </div>
      </section>

      <section>
        <h2>${headingText('EXPERIMENT SETUP')}</h2>
        <ul>
          <li><b>GPU</b> — NVIDIA GeForce RTX 2070 SUPER</li>
          <li><b>${tr(`Processor`, `处理器`)}</b> — Intel Xeon W-2255 @ 3.70 GHz${tr(', ', '，')}${tr(`10 cores / 20 logical processors`, `10 个核心，20 个逻辑处理器`)}</li>
          <li><b>${tr(`RAM`, `内存`)}</b> — 2 × 32 GB DDR4 RDIMM @ 2933 MHz</li>
        </ul>
      </section>

      <section>
        <h2>${headingText('REFERENCES')}</h2>
        <ul>
          <li>Miles Macklin and Matthias Müller. 2013. <a href="https://doi.org/10.1145/2461912.2461984" target="_blank" rel="noopener">${tr(`Position Based Fluids`, `基于位置的流体动力学（Position Based Fluids）`)}</a>. ACM Trans. Graph. 32, 4, Article 104.</li>
          <li><a href="https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu" target="_blank" rel="noopener">${tr(`GPU Gems — Fast Fluid Dynamics Simulation on the GPU`, `《GPU Gems》：基于 GPU 的快速流体动力学模拟`)}</a></li>
          <li><a href="https://developer.nvidia.com/gpugems/gpugems3/part-v-physics-simulation/chapter-30-real-time-simulation-and-rendering-3d-fluids" target="_blank" rel="noopener">${tr(`GPU Gems 3 — Real-Time Simulation and Rendering of 3D Fluids`, `《GPU Gems 3》：三维流体的实时模拟与渲染`)}</a></li>
        </ul>
      </section>

    `;
  });
}
