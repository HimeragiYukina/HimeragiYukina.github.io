/** Shared language state, navigation labels and article headings. */
import { poiById, type POI } from './engine/world';

export type Lang = 'en' | 'zh';

/** Languages offered by the top-bar switch, in menu order: native name for
 *  the menu, short code for the switch badge, and the BCP 47 tag used for
 *  `lang` attributes (it drives the browser's CJK font fallback and screen
 *  reader pronunciation). */
export const LANGS: { id: Lang; label: string; short: string; htmlLang: string }[] = [
  { id: 'en', label: 'English', short: 'EN', htmlLang: 'en' },
  { id: 'zh', label: '中文', short: '中', htmlLang: 'zh-CN' },
];

/** BCP 47 tag for a language id (e.g. 'zh' → 'zh-CN'). */
export function htmlLangOf(l?: Lang): string {
  const id = l ?? lang;
  return LANGS.find((x) => x.id === id)?.htmlLang ?? id;
}

/** Short code for a language id, shown on the switch (e.g. 'EN', '中'). */
export function langShort(l?: Lang): string {
  const id = l ?? lang;
  return LANGS.find((x) => x.id === id)?.short ?? id.toUpperCase();
}

const KEY = 'site-lang';

function read(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'zh' || v === 'en') return v;
  } catch { /* storage may be blocked (private mode) */ }
  return 'en';
}

let lang: Lang = read();
const listeners = new Set<(l: Lang) => void>();

function applyDocLang(): void {
  document.documentElement.lang = htmlLangOf(lang);
}
applyDocLang();

export function getLang(): Lang {
  return lang;
}

export function setLang(next: Lang): void {
  if (next === lang) return;
  lang = next;
  try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
  applyDocLang();
  for (const cb of [...listeners]) cb(next);
}

export function toggleLang(): Lang {
  setLang(lang === 'en' ? 'zh' : 'en');
  return lang;
}

/** Subscribe to language changes; returns an unsubscribe function. */
export function onLangChange(cb: (l: Lang) => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

/* ---------------- static chrome strings ---------------- */

type Key =
  | 'banner' | 'close' | 'interact' | 'map'
  | 'title'
  | 'nav.home'
  | 'nav.more'
  | 'nav.menu'
  | 'settings.textSize'
  | 'hud.hint'
  | 'travel.title'
  | 'travel.flavor'
  | 'travel.return'
  | 'back';

const STRINGS: Record<Lang, Record<Key, string>> = {
  en: {
    banner: 'CREPUSCULUM DREAM', close: 'close', interact: 'interact', map: 'site map',
    'title': 'AI Researcher',
    'nav.home': 'Home',
    'nav.more': 'More',
    'nav.menu': 'Menu',
    'settings.textSize': 'Text size',
    'hud.hint': 'WASD / click to move · E to interact',
    'travel.title': 'Fast Travel',
    'travel.flavor': 'Rest a moment. Where will your curiosity take you?',
    'travel.return': 'RETURN TO THE DREAM',
    'back': '⟵ RETURN',
  },
  zh: {
    banner: '暮色梦境', close: '关闭', interact: '交互', map: '网站导航',
    'title': '人工智能研究员',
    'nav.home': '主页',
    'nav.more': '更多',
    'nav.menu': '菜单',
    'settings.textSize': '字号',
    'hud.hint': '按 WASD 或点击移动 · 按 E 交互',
    'travel.title': '快速传送',
    'travel.flavor': '稍作休憩。好奇心将带你去往何方？',
    'travel.return': '返回梦境',
    'back': '⟵ 返回',
  },
};

export function t(key: Key): string {
  return STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
}

/* ---------------- landmark (POI) strings ---------------- */

type PoiField = 'label' | 'sub' | 'verb';

// keyed by POI id; the English side is the POI table itself (single source of
// truth), so only the 中文 overrides live here
const POI_ZH: Record<string, Record<PoiField, string>> = {
  bonfire: { label: '快速传送', sub: '休憩，在各个区域间传送', verb: '休憩' },
  projects: { label: '项目', sub: '非学术项目', verb: '下行' },
  research: { label: '研究', sub: '学术报告与论文', verb: '进入' },
  mods: { label: '模组', sub: '我为游戏制作的模组', verb: '进入' },
  about: { label: '关于', sub: '关于我、本站及其 WebMCP 工具', verb: '查看' },
  zine: { label: '诗集', sub: '画架上的现代诗小册子', verb: '翻阅' },
};

export function tPoi(poi: POI, field: PoiField): string {
  if (lang === 'zh') return POI_ZH[poi.id]?.[field] ?? poi[field];
  return poi[field];
}

/* ---------------- in-place refresh ---------------- */

/**
 * Rewrite every translatable node under `root` to the current language.
 * `data-i18n="<key>"` → static string; `data-poi="<id>"` (+ optional
 * `data-poi-field`, default "label") → landmark string.
 */
export function refreshChrome(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria as Key));
  });
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n as Key);
  });
  root.querySelectorAll<HTMLElement>('[data-poi]').forEach((el) => {
    const field = (el.dataset.poiField as PoiField) || 'label';
    el.textContent = tPoi(poiById(el.dataset.poi!), field);
  });
}

export function tr(en: string, zh: string): string {
  return lang === 'zh' ? zh : en;
}

// Shared by the page templates and WebMCP section lookup.
const HEADINGS_ZH: Record<string, string> = {
  "Fluid Simulation": '流体模拟',
  "TEST SCENES": '测试场景',
  "SYSTEM CAPABILITIES": '系统功能',
  "EXPERIMENT SETUP": '实验环境',
  "REFERENCES": '参考文献',
  "Research": '研究',
  "TALKS & PRESENTATIONS": '学术报告',
  "PUBLICATIONS": '学术论文',
  "CITE": '引用格式',
  "Mods": '模组',
  "Big Watch": 'Big Watch 运动手表',
  "WRIST INTERACTION": '抬腕交互',
  "ACTIVITY TRACKING": '运动记录',
  "CUSTOMISATION": '个性化设置',
  "TECHNICAL DETAILS": '技术实现',
  "INSTALLATION": '安装与下载',
  "Mizuki Mod": '水月模组',
  "NOW ON STEAM WORKSHOP": '已上架 Steam 创意工坊',
  "THE MECHANIC — NERVOUS IMPAIRMENT": '核心机制：神经损伤',
  "FEATURED CARDS": '精选卡牌',
  "THE CARD POOL": '卡池构成',
  "NOTABLE RELICS": '特色遗物',
  "COPYRIGHT": '版权声明',
  "experimental Poetry": '实验诗',
  "Intro": '引言',
  "Sweet Dreamer": '做个好梦',
  "Compress the World!": '压缩世界！',
  "Stars": '星星',
  "Behavior Tree During the COVID-19 Pandemic": '新冠疫情期间的行为树',
  "Postscript": '后记',
  "Works Cited": '引用来源',
  "About": '关于',
  "ABOUT ME": '关于我',
  "INTERESTS": '兴趣爱好',
  "WEBMCP INTERFACE": 'WebMCP 接口',
};

export function headingText(en: string): string {
  return tr(en, HEADINGS_ZH[en] ?? en);
}
