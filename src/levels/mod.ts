/**
 * Mods — the Mizuki Slay-the-Spire mod, presented as an article entry.
 * Content mirrors the public mod (github.com/HimeragiYukina/mizuki-mod-sts,
 * published on the Steam Workshop); card art and screenshots are the mod's
 * real media — official Arknights / Slay the Spire content used in a
 * non-commercial fan mod, credited below.
 */
import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';
// WebP encodes of the mod art (PNG originals kept alongside, unbundled)
import previewUrl from '../assets/mods/mizuki/gallery/preview.webp';
import artExaltation from '../assets/mods/mizuki/cards/Exaltation.webp';
import artCognitiveFilter from '../assets/mods/mizuki/cards/CognitiveFilter.webp';
import artDream from '../assets/mods/mizuki/cards/Dream.webp';
import artPriceOfPeace from '../assets/mods/mizuki/cards/PriceOfPeace.webp';
import artFeed from '../assets/mods/mizuki/cards/Feed.webp';
import artCRT from '../assets/mods/mizuki/cards/CRT.webp';
import relicMarionette from '../assets/mods/mizuki/relics/relic-Marionette.png';
import relicCaerulaHeart from '../assets/mods/mizuki/relics/relic-CaerulaHeart.png';
import relicCaerulaArbor from '../assets/mods/mizuki/relics/relic-CaerulaArbor.png';
// captured in-game screenshots (from the Steam Workshop listing)
import shotSelect from '../assets/mods/mizuki/gallery/screenshot-1.webp';
import shotCombat from '../assets/mods/mizuki/gallery/screenshot-2.webp';
import shotCards from '../assets/mods/mizuki/gallery/screenshot-3.webp';
import shotCardView from '../assets/mods/mizuki/gallery/screenshot-4.webp';

export const STEAM_URL = 'https://steamcommunity.com/sharedfiles/filedetails/?id=3764504027';
const GITHUB_URL = 'https://github.com/HimeragiYukina/mizuki-mod-sts';

// hero slideshow: the Workshop preview, then the in-game captures
const SLIDES: { src: string; caption: string; captionZh: string; cls?: string }[] = [
  { src: previewUrl, captionZh: '水月 ·《明日方舟》官方立绘 © 鹰角网络', caption: 'Mizuki — official Arknights artwork © Hypergryph', cls: 'slide-preview' },
  { src: shotSelect, captionZh: '角色选择界面 · 水月 · 《杀戮尖塔》© Mega Crit', caption: 'Character select — Mizuki · Slay the Spire © Mega Crit' },
  { src: shotCombat, captionZh: '战斗界面 · 叠加神经损伤，直至爆发 © Mega Crit', caption: 'Combat — stacking Nervous Impairment toward a detonation · © Mega Crit' },
  { src: shotCards, captionZh: '稀有卡牌一览 © Mega Crit / 鹰角网络', caption: 'A spread of the rare cards · © Mega Crit / Hypergryph' },
  { src: shotCardView, captionZh: '单张卡牌及关键词说明 © Mega Crit / 鹰角网络', caption: 'Single-card view — a card and its keyword tooltips · © Mega Crit / Hypergryph' },
];

interface FeaturedCard {
  name: string;
  zh: string;
  cost: string;
  type: string;
  typeZh: string;
  rare: boolean;
  text: string;
  textZh: string;
  art: string;
}

// real cards from the mod, effects paraphrased without magic numbers —
// see the repo for exact tuning
const CARDS: FeaturedCard[] = [
  {
    name: 'Exaltation', zh: '升格', cost: '2', type: 'Power · Rare', typeZh: '能力 · 稀有', rare: true, art: artExaltation,
    textZh: '每回合开始时，获得<b>力量</b>，自身受到<b>神经损伤</b>。力量自有代价。',
    text: 'At the start of each turn, gain <b>Strength</b> — and <b>Nervous Impairment</b> with it. Power at a price.',
  },
  {
    name: 'Cognitive Filter', zh: '认知滤镜', cost: '2', type: 'Attack · Rare', typeZh: '攻击 · 稀有', rare: true, art: artCognitiveFilter,
    textZh: '自身的<b>神经损伤</b>层数越高，这一击造成的伤害就越高。<b>消耗。</b>',
    text: 'A finisher that hits harder for every stack of <b>Nervous Impairment</b> you carry. <b>Exhaust.</b>',
  },
  {
    name: 'Dream', zh: '梦境', cost: '0', type: 'Skill · Uncommon', typeZh: '技能 · 罕见', rare: false, art: artDream,
    textZh: '自身受到<b>神经损伤</b>，获得<b>格挡</b>。若有<b>希望</b>，消耗 1 点希望并获得额外格挡。大海给予庇护，也索取代价。<b>消耗。</b>',
    text: 'Gain <b>Block</b> — and <b>Nervous Impairment</b> with it. The sea shelters, and the sea takes. <b>Exhaust.</b>',
  },
  {
    name: 'Price of Peace', zh: '息潮的代价', cost: '1', type: 'Power · Rare', typeZh: '能力 · 稀有', rare: true, art: artPriceOfPeace,
    textZh: '每打出一张牌，对所有敌人造成<b>神经损伤</b>。回合开始时，失去 1 点能量。<b>虚无。</b>',
    text: 'Every card you play applies <b>Nervous Impairment</b> to ALL enemies — but the tide taxes your energy each turn. <b>Ethereal.</b>',
  },
  {
    name: 'Feed', zh: '进食', cost: '1', type: 'Skill · Basic', typeZh: '技能 · 基础', rare: false, art: artFeed,
    textZh: '将至多 3 点<b>希望</b>转化为等量的<b>再生</b>，升级后上限为 5 点。<b>消耗。</b>',
    text: 'Convert up to 3 <b>Hope</b> into an equal amount of <b>Regen</b> (5 when upgraded). <b>Exhaust.</b>',
  },
  {
    name: 'CRT', zh: '老式显像器', cost: '1', type: 'Skill · Uncommon', typeZh: '技能 · 罕见', rare: false, art: artCRT,
    textZh: '重放本回合打出的上一张牌。<b>虚无。消耗。</b>老式显像器还记得。',
    text: 'Replay the last card you played. <b>Ethereal. Exhaust.</b> An old monitor remembers.',
  },
];

export function makeModLevel(router: Router) {
  return makeArticleLevel(router, 'mods', 'MODS', (inner) => {
    inner.innerHTML = `
      <h1>${headingText('Mizuki Mod')}</h1>
      ${tr('', '<p class="mod-tagline">百万大C降临尖塔！</p>')}
      <p class="abstract">${tr(`<b>Mizuki</b>, the operator from <em>Arknights</em>, joins <em>Slay the Spire</em> as a
        playable character — themed around the Integrated Strategies expedition <em>Mizuki &amp; Caerula Arbor</em>.`, `来自《明日方舟》的干员<b>水月</b>，作为可选角色加入《杀戮尖塔》！<br>模组以集成战略「水月与深蓝之树」为主题。`)}</p>
      <div class="rule"></div>

      <figure class="mod-hero mod-slides">
        <div class="slide-frame">
          ${SLIDES.map((s, i) => `<img class="${s.cls ?? ''}${i === 0 ? ' active' : ''}" src="${s.src}" alt="${tr(s.caption, s.captionZh)}" ${i > 0 ? 'loading="lazy"' : ''}>`).join('')}
          <button class="slide-nav slide-prev" type="button" aria-label="${tr(`previous slide`, `上一张`)}">‹</button>
          <button class="slide-nav slide-next" type="button" aria-label="${tr(`next slide`, `下一张`)}">›</button>
          <div class="slide-dots">
            ${SLIDES.map((_, i) => `<button class="slide-dot${i === 0 ? ' active' : ''}" type="button" data-slide="${i}" aria-label="${tr(`slide ${i + 1}`, `第 ${i + 1} 张`)}"></button>`).join('')}
          </div>
        </div>
        <figcaption class="credit" data-slide-caption>${tr(SLIDES[0].caption, SLIDES[0].captionZh)}</figcaption>
      </figure>

      <div class="article-links mod-links">
        <a href="${STEAM_URL}" target="_blank" rel="noopener">${tr(`STEAM WORKSHOP`, `Steam 创意工坊`)}</a>
        <a href="${GITHUB_URL}" target="_blank" rel="noopener">${tr(`SOURCE ON GITHUB`, `GitHub 源码`)}</a>
      </div>

      <div class="stat-row" style="justify-content:center">
        <div class="stat"><b>78</b><span>${tr(`CARDS`, `卡牌`)}</span></div>
        <div class="stat"><b>9</b><span>${tr(`RELICS`, `遗物`)}</span></div>
        <div class="stat"><b>5</b><span>${tr(`POTIONS`, `药水`)}</span></div>
        <div class="stat"><b>2</b><span>${tr(`LANGUAGES`, `支持语言`)}</span></div>
        <div class="stat"><b>Spine</b><span>${tr(`ANIMATED SPRITE`, `角色动画`)}</span></div>
      </div>

      <section>
        <h2>${headingText('NOW ON STEAM WORKSHOP')}</h2>
        <p>${tr(`The mod is live — play it via the <a href="${STEAM_URL}" target="_blank" rel="noopener">Steam Workshop</a>
          (recommended — <b>ModTheSpire</b>, <b>BaseMod</b> and <b>StSLib</b> subscribe automatically as
          dependencies), or build from source on <a href="${GITHUB_URL}" target="_blank" rel="noopener">GitHub</a>.`, `模组已发布，推荐在 <a href="${STEAM_URL}" target="_blank" rel="noopener">Steam 创意工坊</a>订阅。系统会自动订阅所需的前置模组 <b>ModTheSpire</b>、<b>BaseMod</b> 和 <b>StSLib</b>。你也可以从 <a href="${GITHUB_URL}" target="_blank" rel="noopener">GitHub</a> 获取源码，自行构建。`)}</p>
        <p>${tr(`In the main menu, go to <b>Mods → Mizuki Mod（水月） → Config</b> and enable <b>Disable mod content for other characters</b> to keep other characters from obtaining Mizuki’s cards through Prismatic Shard, Foreign Influence, or the Diverse modifier. This setting is off by default and takes effect immediately. Relics, potions, and events are always exclusive to Mizuki.`, `在主菜单中选择 <b>Mods → Mizuki Mod（水月） → Config</b>，即可打开模组设置。开启「<b>禁止其他角色获得本模组内容</b>」后，其他角色将无法通过彩虹碎片、异邦熏染、多彩等途径获得水月的卡牌。该选项默认关闭，修改后立即生效。遗物、药水与事件始终为水月专属，不受此选项影响。`)}</p>
      </section>

      <section>
        <h2>${headingText('THE MECHANIC — NERVOUS IMPAIRMENT')}</h2>
        <p>${tr(`The whole character orbits one custom debuff: <b>Nervous Impairment</b> stacks quietly on enemies (and,
          if you are careless, on you). At <b>10 stacks it bursts and resets</b>, giving the bearer 1 <b>Frenzy</b> —
          and each Frenzy gained burns HP equal to <b>10× its current Frenzy stacks</b> (10, 20, 30…). A monster is
          stunned only the <em>first</em> time it gains Frenzy, a deliberate design choice so bosses can't be
          stun-locked. Stunned targets cannot accumulate Nervous Impairment. Because many of Mizuki's strongest cards inflict NI on <em>himself</em>, self-affliction
          builds (see <em>Reflection</em>) are a genuine risk-reward axis rather than a gimmick.`, `水月的核心机制是一种独特的负面效果，叫作<b>神经损伤</b>。它会在敌人身上逐渐叠加，一不小心也会积累在自己身上。<b>叠至 10 层时，神经损伤爆发并清零</b>，使目标获得 1 层<b>癫狂</b>。每次获得癫狂，目标都会失去等同于<b>当前癫狂层数 × 10</b> 的生命值（10、20、30……）。怪物只有在<em>首次</em>获得癫狂时才会陷入<b>眩晕</b>。被眩晕的目标不会累积神经损伤。水月的许多强力卡牌也会使<em>自身</em>受到神经损伤。选择以「倒影」为代表的自伤流派，就得时刻权衡风险与收益。`)}</p>
        <p>${tr(`Around it: <b>Hope</b>, an accumulating resource that cards convert into damage, Block, Regen or gold —
          hoard it or spend it; and <b>Regen</b>, healing that ticks down each turn, giving Mizuki a survival
          style distinct from pure Block.`, `<b>希望</b>是一种可积攒的资源。你可以留待后用，也可以通过卡牌将其转化为伤害、格挡、再生或金币。<b>再生</b>每回合恢复生命值，层数逐回合递减，让水月在格挡之外多了一种生存手段。`)}</p>
      </section>

      <section>
        <h2>${headingText('FEATURED CARDS')}</h2>
        <div class="sts-cards"></div>
        <p class="credit">${tr(`Card artwork from the mod — official <em>Arknights</em> content © Hypergryph;
          card frames and UI © Mega Crit (<em>Slay the Spire</em>).`, `卡图取自模组，使用《明日方舟》官方美术素材 © 鹰角网络。卡框及界面 © Mega Crit（《杀戮尖塔》）。`)}</p>
      </section>

      <section>
        <h2>${headingText('THE CARD POOL')}</h2>
        <p>${tr(`<b>78 cards</b> — 72 obtainable cards and 6 generated cards. The pool is at full base-character size (a base Spire character ships ~73–75), with every
          archetype gap closed: X-cost AoE (<em>Noise</em>), an exhaust finisher (<em>Cognitive Filter</em>),
          block-scaling (<em>Crystal</em>), multi-hit, a growing attack, NI and Hope engine powers, and
          Strength ramp (<em>Exaltation</em>).`, `共 <b>78 张卡牌</b>，包括 72 张可获取卡牌和 6 张衍生卡。卡池规模与原版角色相当（每名角色约有 73 至 75 张牌），涵盖多种玩法，包括 X 费群体攻击「噪声」、带有「消耗」效果的终结技「认知滤镜」、伤害等于当前格挡值的「晶体」、多段攻击、成长型攻击，以及持续积累神经损伤或希望的能力牌和逐回合提升力量的「升格」。`)}</p>
        <table class="mod-table">
          <thead>
            <tr><th>${tr(`Type`, `类型`)}</th><th>${tr(`Basic`, `基础`)}</th><th>${tr(`Common`, `普通`)}</th><th>${tr(`Uncommon`, `罕见`)}</th><th>${tr(`Rare`, `稀有`)}</th><th>${tr(`Special`, `特殊`)}</th><th>${tr(`Total`, `合计`)}</th></tr>
          </thead>
          <tbody>
            <tr><td>${tr(`Attack`, `攻击`)}</td><td>1</td><td>10</td><td>11</td><td>4</td><td>0</td><td><b>26</b></td></tr>
            <tr><td>${tr(`Skill`, `技能`)}</td><td>3</td><td>7</td><td>16</td><td>6</td><td>4</td><td><b>36</b></td></tr>
            <tr><td>${tr(`Power`, `能力`)}</td><td>0</td><td>0</td><td>7</td><td>7</td><td>2</td><td><b>16</b></td></tr>
            <tr><td><b>${tr(`Total`, `合计`)}</b></td><td><b>4</b></td><td><b>17</b></td><td><b>34</b></td><td><b>17</b></td><td><b>6</b></td><td><b>78</b></td></tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>${headingText('NOTABLE RELICS')}</h2>
        <ul class="relic-list">
          <li><img class="relic-icon" src="${relicMarionette}" alt=""><span>${tr(`<b>Marionette</b> — enemies lose extra HP whenever their Nervous Impairment detonates.`, `<b>悬丝傀儡</b>：敌人的神经损伤爆发时，该敌人额外损失生命值。`)}</span></li>
          <li><img class="relic-icon" src="${relicCaerulaHeart}" alt=""><span>${tr(`<b>Caerula Heart</b> — +1 energy every turn… but the sea taxes you with NI at the start of each combat.`, `<b>深蓝之心</b>：每回合开始时获得 1 点额外能量，但每场战斗开始时，你都会受到神经损伤。`)}</span></li>
          <li><img class="relic-icon" src="${relicCaerulaArbor}" alt=""><span>${tr(`<b>Caerula Arbor</b> — gain a Nervous Impairment Reagent on pickup. If you win a fight with at least as much HP as you started with, gain max HP.`, `<b>深蓝之树</b>：拾取时获得一瓶「神经损伤试剂」。战斗胜利时，若当前生命值不低于战斗开始时的生命值，则提高最大生命值。`)}</span></li>
        </ul>
        <p>${tr(`All 9 relics are modeled on the biological curios of <em>Mizuki &amp; Caerula Arbor</em>.`, `全部 9 件遗物均以「水月与深蓝之树」中的生物制品陈设为原型。`)}</p>
      </section>

      <section>
        <h2>${headingText('COPYRIGHT')}</h2>
        <p class="mod-disclaimer">${tr(`<em>Arknights</em> and the character Mizuki are the property of <b>Hypergryph</b>;
          <em>Slay the Spire</em> and its card frames are the property of <b>Mega Crit</b>.
          All artwork shown on this page is official Arknights / Slay the Spire content, used in a
          <b>non-commercial fan mod</b> that is unaffiliated with Hypergryph or Mega Crit.
          The mod's code is MIT-licensed (© Alchyr for the BasicMod template; © Yunhao Luo for the
          Mizuki mod) — the systems, mechanics and card design are mine; the art is theirs.`, `《明日方舟》及角色水月归<b>鹰角网络</b>所有，《杀戮尖塔》及其卡框归 <b>Mega Crit</b> 所有。本页展示的美术素材均来自这两款游戏的官方作品，仅用于此<b>非商业同人模组</b>。本模组与鹰角网络及 Mega Crit 均无隶属关系。代码采用 MIT 许可证（BasicMod 模板 © Alchyr，水月模组 © Yunhao Luo）。系统、机制和卡牌由我设计，美术素材的版权归原权利人所有。`)}</p>
      </section>
    `;

    // build the featured cards with the mod's real art
    const holder = inner.querySelector('.sts-cards')!;
    for (const cd of CARDS) {
      const el = document.createElement('div');
      el.className = 'sts-card' + (cd.rare ? ' rare' : '');
      el.innerHTML = `
        <div class="cost">${cd.cost}</div>
        <div class="c-name">${tr(cd.name + ' · ' + cd.zh, cd.zh)}</div>
        <div class="c-type">${tr(cd.type, cd.typeZh)}</div>
        <img class="c-art" src="${cd.art}" alt="${tr(`${cd.name} card art`, `「${cd.zh}」卡图`)}" loading="lazy" width="250" height="190">
        <div class="c-text">${tr(cd.text, cd.textZh)}</div>
      `;
      holder.appendChild(el);
    }

    // hero slideshow: arrows / dots to navigate, auto-advance every 6s
    // (any manual step restarts the clock); the timer self-clears once the
    // page unmounts
    const hero = inner.querySelector<HTMLElement>('.mod-slides')!;
    const slides = [...hero.querySelectorAll<HTMLImageElement>('.slide-frame img')];
    const dots = [...hero.querySelectorAll<HTMLButtonElement>('.slide-dot')];
    const caption = hero.querySelector<HTMLElement>('[data-slide-caption]')!;
    let idx = 0;
    const show = (i: number) => {
      idx = (i + SLIDES.length) % SLIDES.length;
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
  });
}
