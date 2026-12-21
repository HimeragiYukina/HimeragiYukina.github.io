import { tr, headingText } from '../i18n';
import { gallery } from './mod-gallery';
import { mountWatch } from './watch-preview';

const images = import.meta.glob<string>('../assets/mods/big-watch/*/*.webp', {
  eager: true, import: 'default', query: '?url',
});
const repo = 'https://github.com/HimeragiYukina/BigWatch';
const nexus = 'https://www.nexusmods.com/bigwalk/mods/65';
const thunderstore = 'https://thunderstore.io/c/big-walk/p/OolongLatte/BigWatch/';

export function watchSlides() {
  return [
    ['00-Big-Watch', 'Big Watch · In-game close-up', 'Big Watch · 实机表盘特写'],
    ['01-in-game-150', 'Coral on the trail · 150% size', '徒步途中的珊瑚色手表 · 150% 尺寸'],
    ['03-watch-pages', 'Five pages · Sample activity', '五个功能页面 · 示例运动数据'],
    ['05-watch-colours', 'Midnight, Coral, Mint, Ocean and Cream', '午夜、珊瑚、薄荷、海洋和奶油白'],
    ['07-appearance', 'Appearance settings and 3D preview · Sample activity', '外观设置与三维预览 · 示例运动数据'],
  ].map(([file, caption, captionZh]) => ({
    src: images[`../assets/mods/big-watch/${tr('en', 'zh-Hans')}/${file}.webp`], caption, captionZh,
  }));
}

export function renderWatch(inner: HTMLElement) {
  const stats = [
    [5, tr('PAGES', '功能页面')], [6, tr('ACHIEVEMENTS', '长期成就')],
    [5, tr('PRESETS', '预设配色')], [3, tr('LANGUAGES', '支持语言')],
  ];
  inner.innerHTML = `
    <h2 class="mod-title">${headingText('Big Watch')}</h2>
    <p class="mod-tagline">${tr('How far did you walk to get here?', '朋友说「就走一小段路」？抬腕看看。')}</p>
    <p class="abstract">${tr('Big Watch puts a customisable wristwatch on your left arm in <em>Big Walk</em>. Check your steps, distance and elevation gain, then turn the crown to look back at yesterday’s walk.', 'Big Watch 为《Big Walk》加入了一块可自定义的运动手表。抬起左腕查看步数、路程和累计爬升，转动表冠，还能回顾昨天的徒步记录。')}</p>
    <div class="rule"></div>
    ${gallery(watchSlides())}
    <div class="article-links mod-links">
      <a data-listing href="${nexus}" target="_blank" rel="noopener">Nexus Mods</a>
      <a data-thunderstore href="${thunderstore}" target="_blank" rel="noopener">Thunderstore</a>
      <a data-source href="${repo}" target="_blank" rel="noopener">${tr('SOURCE ON GITHUB', 'GitHub 源码')}</a>
    </div>
    <div class="stat-row">${stats.map(([value, label]) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`).join('')}</div>
    <section>
      <h2>${headingText('WRIST INTERACTION')}</h2>
      <p class="wrist-controls">${tr('In the game, hold <b>G</b> with your hands free to raise your wrist. Scroll to turn the crown and switch pages. The watch moves out of the way when you grab, point, wave, chat or open a menu.', '游戏中，双手空闲时按住 <b>G</b> 抬腕，滚动鼠标滚轮即可转动表冠、切换页面。拿取物品、指向、挥手、打字或打开菜单时，手表会自动让位。')}</p>
      <div class="watch-demo"></div>
    </section>
    <section>
      <h2>${headingText('ACTIVITY TRACKING')}</h2>
      <p>${tr('The watch keeps counting with your arm down. Check speed and cadence on This walk, compare daily totals in History and follow six milestones from 100 steps to a cumulative marathon. Energy estimates apply to your game character.', '放下手腕，手表仍会记录运动数据。在「本次徒步」查看速度和步频，在「运动历史」比较每日记录。从走满 100 步到累计完成马拉松距离，共有六项长期成就。「能量消耗」显示游戏角色的估算值。')}</p>
      <p>${tr('Records stay on your PC. Hosts can switch between All rooms and This save. Guests keep their local totals.', '运动记录保存在本机。房主可以切换查看「本机累计」和「当前存档」，访客保留本机记录。')}</p>
    </section>
    <section>
      <h2>${headingText('CUSTOMISATION')}</h2>
      <p>${tr('Press <b>F8</b> to rotate the 3D preview. Pick a preset or adjust the dial, case, band, crown and three rings individually. Fine-tune size, distance and tilt under Fit. While wearing the watch, use keys 1–5 to change the displayed metrics.', '按 <b>F8</b> 打开设置，拖动手表即可旋转三维预览。选择预设，或分别调整表盘、表壳、表带、表冠和三圈颜色。在「佩戴」中调整大小、距离和倾角。抬腕时按 1–5 可切换显示指标。')}</p>
    </section>
    <section>
      <h2>${headingText('TECHNICAL DETAILS')}</h2>
      <p>${tr('Built with C# and BepInEx 6 for Unity IL2CPP, the interface sits on the character’s wrist. It remembers the last page and yields to other actions. Daily totals and achievement dates persist locally. The interface supports English, Simplified Chinese and Traditional Chinese.', '模组使用 C# 和 BepInEx 6 开发，运行于 Unity IL2CPP。界面直接呈现在角色腕间，会记住上次浏览的页面，并优先响应其他游戏操作。每日统计和成就解锁日期保存在本机。界面支持英语、简体中文和繁体中文。')}</p>
      <p>${tr('I designed the features, directed the visual changes and tested the watch in Big Walk. OpenAI Codex generated most of the C# code, interface and translations.', '我负责功能设计、视觉调整方向和游戏内测试。大部分 C# 代码、界面和翻译由 OpenAI Codex 生成。')}</p>
    </section>
    <section>
      <h2>${headingText('INSTALLATION')}</h2>
      <p>${tr('Windows x64 · BepInEx 6 IL2CPP. Only the player wearing the watch needs to install it.', '适用于 Windows x64，需要 BepInEx 6 IL2CPP。仅佩戴手表的玩家需要安装，队友无需安装。')}</p>
      <div class="article-links">
        <a href="${nexus}?tab=files" target="_blank" rel="noopener">${tr('Download on Nexus Mods', '在 Nexus Mods 下载')}</a>
        <a href="${thunderstore}" target="_blank" rel="noopener">${tr('Install via Thunderstore', '通过 Thunderstore 安装')}</a>
        <a href="${repo}${tr('#installation', '/blob/main/README.zh-Hans.md#安装')}" target="_blank" rel="noopener">${tr('Installation guide', '简体中文安装指南')}</a>
      </div>
    </section>
    <section>
      <h2>${headingText('COPYRIGHT')}</h2>
      <p class="mod-disclaimer">${tr('Big Watch is an unofficial MIT-licensed mod for Big Walk by House House. Game artwork belongs to its respective owners. The page collages and settings screens use sample data.', 'Big Watch 是为 House House 的《Big Walk》制作的非官方模组，代码采用 MIT 许可证。游戏美术素材归原权利人所有。功能拼图和设置截图使用示例数据。')}</p>
    </section>`;
  mountWatch(inner.querySelector<HTMLElement>('.watch-demo')!);
}
