import { tr } from '../i18n';

const pages = [
  ['overview', 'Overview', '总览'], ['walk', 'This walk', '本次徒步'],
  ['energy', 'Energy', '能量消耗'], ['history', 'History', '运动历史'],
  ['achievements', 'Achievements', '长期成就'],
];
const colours = [
  ['midnight', 'Midnight', '午夜', '#0e111c', '#5b697b', '#ff5382', '#bffa40', '#38ddff'],
  ['coral', 'Coral', '珊瑚', '#321824', '#eb9384', '#ffa660', '#ff7889', '#80e7d6'],
  ['mint', 'Mint', '薄荷', '#0c2928', '#8cccb6', '#e2fc83', '#70f4cf', '#76dfff'],
  ['ocean', 'Ocean', '海洋', '#10213e', '#649ed9', '#81fac7', '#ffce7b', '#7acbff'],
  ['cream', 'Cream', '奶油白', '#fffbeb', '#dfcba5', '#537128', '#a15325', '#276389'],
];

// Persist the visitor's choices across article translations and mod switches.
let page = 0;
let colour = 1;

function dial() {
  const [, en, zh] = pages[page];
  const [, , , , , a, b, c] = colours[colour];
  const text = (x: number, y: number, s: string, size = 13, fill = 'currentColor', align = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${align}" fill="${fill}">${s}</text>`;
  const metric = (x: number, y: number, label: string, value: string, ink: string) =>
    text(x, y, label, 12) + text(x, y + 22, value, 20, ink);
  const rule = (y: number) => `<path d="M20 ${y}H220" stroke="currentColor" opacity=".22"/>`;
  const steps = tr('Steps', '步数');
  const active = tr('Active', '活动时间');
  const distance = tr('Distance', '路程');
  const climb = tr('Climb', '爬升');
  const energy = tr('Est. kcal', '估算 kcal');
  let body = text(21, 31, tr(en, zh), 16, a, 'start') +
    text(219, 31, ['10:09', '10:09', '10:09', '12/21', '5 / 6'][page], 16, 'currentColor', 'end') + rule(42);
  switch (pages[page][0]) {
    case 'overview':
      body = text(23, 33, tr('Mon 12/21', '周一 12/21'), 15, a, 'start') +
        text(215, 37, '10:09', 32, 'currentColor', 'end');
      [a,b,c].forEach((ink, i) => {
        const circle = `cx="77" cy="107" r="${51 - i * 11}" fill="none" stroke="${ink}" stroke-width="9"`;
        body += `<circle ${circle} opacity=".2"/><circle ${circle} pathLength="100" stroke-dasharray="${[78,81,62][i]} 100" stroke-linecap="round" transform="rotate(-90 77 107)"/>`;
      });
      body += text(77, 110, '37', 21, c) + text(77, 124, tr('sec','秒'), 11) +
        metric(181, 77, steps, '2,348', a) + metric(181, 129, active, '16:14', b) + rule(169) +
        metric(66, 186, energy, '98.3', 'currentColor') + metric(171, 186, climb + ' m', '36.4', 'currentColor');
      break;
    case 'walk':
      body += text(120, 63, distance + ' km') + text(120, 104, '1.86', 44, a) + rule(116) +
        metric(64, 136, steps, '2,348', b) + metric(174, 136, active, '16:14', a) +
        metric(64, 184, tr('Speed m/s', '速度 m/s'), '0.0', c) +
        metric(174, 184, tr('Steps/min', '步/分钟'), '145', 'currentColor');
      break;
    case 'energy':
      body += text(120, 68, energy) + text(120, 111, '98.3', 45, a) +
        `<path stroke="${c}" stroke-width="9" d="M21 136h43"/><path stroke="${b}" stroke-width="9" d="M64 136h65"/><path stroke="${a}" stroke-width="9" d="M129 136h90"/>` +
        text(43, 161, climb, 13, c) + text(97, 161, tr('Run','跑步'), 13, b) +
        text(174, 161, tr('Walk','步行'), 13, a) + text(120, 201, climb + '   36.4 m', 20, c);
      break;
    case 'history':
      [19,39,27,48,21,35,28].forEach((h,i) => {
        body += `<rect x="${24+i*29}" y="${99-h}" width="17" height="${h}" fill="${i === 6 ? a : b}" opacity="${i === 6 ? 1 : .6}"/>` +
          text(32+i*29, 114, String(15+i), 11);
      });
      body += text(120, 138, steps + '   2,348', 18) + rule(147) +
        metric(65, 170, distance, '1.86 km', b) + metric(174, 170, active, '16:14', a);
      break;
    case 'achievements':
      [tr('100 steps','走满 100 步'), tr('Walk 10 km','徒步 10 公里'), tr('Climb 100 m','爬升 100 米'),
        tr('Active 1 hour','活动 1 小时'), tr('7 active days','活动 7 天'), tr('Marathon','马拉松')].forEach((name, i) => {
        const y = 61 + i * 28;
        body += text(26,y,name,13,'currentColor','start') + text(212,y,['12/15','12/20','12/21','12/18','12/21','33%'][i],12,a,'end') +
          `<path d="M26 ${y+7}h${i === 5 ? 61 : 186}" stroke="${i === 5 ? c : a}" stroke-width="3"/>`;
      });
  }
  return `<svg viewBox="0 0 240 240" role="img" aria-label="${tr(en,zh)}">${body}
    ${pages.map((_,i) => `<rect x="${93+11*i}" y="224" width="8" height="2" fill="currentColor" opacity="${i === page ? 1 : .25}"/>`).join('')}
  </svg>`;
}

export function mountWatch(root: HTMLElement) {
  const options = (items: string[][], key: string) => items.map(([id,en,zh,,edge]) =>
    `<button type="button" data-${key}="${id}">${edge ? `<i style="background:${edge}"></i>` : ''}${tr(en,zh)}</button>`).join('');
  root.innerHTML = `
    <div class="watch-stage">
      <div class="watch-case">
        <button type="button" class="crown" aria-label="${tr('Turn crown to next page','转动表冠，查看下一页')}"></button>
        <div class="watch-face" aria-live="polite"></div>
      </div>
    </div>
    <div class="watch-settings">
      <strong>${tr('Try the watch','试戴手表')}</strong>
      <p>${tr('Scroll over the dial, swipe sideways or tap the crown. Sample activity only.', '在表盘上滚动滚轮、左右滑动或轻点表冠即可翻页。以下为示例数据。')}</p>
      <div>${tr('Page','功能页面')}</div><div class="watch-options">${options(pages,'watch-page')}</div>
      <div>${tr('Colour','预设配色')}</div><div class="watch-options">${options(colours,'watch-colour')}</div>
    </div>`;
  const housing = root.querySelector<HTMLElement>('.watch-case')!;
  const face = root.querySelector<HTMLElement>('.watch-face')!;
  function paint() {
    const [, , , bg, edge] = colours[colour];
    housing.style.setProperty('--case', edge);
    face.style.backgroundColor = bg;
    face.style.color = colours[colour][0] === 'cream' ? '#39392c' : '#fff';
    face.innerHTML = dial();
    root.querySelectorAll<HTMLButtonElement>('.watch-options button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.watchPage === pages[page][0] || btn.dataset.watchColour === colours[colour][0]));
    });
  }
  root.querySelectorAll<HTMLButtonElement>('[data-watch-page]').forEach((btn,i) => btn.onclick = () => { page = i; paint(); });
  root.querySelectorAll<HTMLButtonElement>('[data-watch-colour]').forEach((btn,i) => btn.onclick = () => { colour = i; paint(); });
  const turn = (delta: number) => { page = (page + delta + pages.length) % pages.length; paint(); };
  const crown = housing.querySelector('button')!;
  // A tap immediately after a swipe can lose the synthesized click.
  // Handle the touch directly and suppress only its compatibility click.
  let tapping = false;
  crown.onpointerdown = e => { tapping = e.isPrimary && e.pointerType === 'touch'; };
  crown.onpointercancel = () => { tapping = false; };
  crown.addEventListener('touchend', e => {
    if (!tapping || !e.cancelable || e.touches.length) return;
    tapping = false;
    e.preventDefault();
    turn(1);
  }, { passive: false });
  crown.onclick = () => turn(1);
  let lastWheel = -Infinity;
  housing.addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY) return;
    e.preventDefault();
    if (e.timeStamp - lastWheel < 180) return;
    lastWheel = e.timeStamp;
    turn(Math.sign(e.deltaY));
  }, { passive: false });
  let start = 0;
  face.onpointerdown = e => { start = e.clientX; face.setPointerCapture(e.pointerId); };
  face.onpointerup = e => {
    if (face.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - start) > 24) turn(Math.sign(start - e.clientX));
  };
  paint();
}
