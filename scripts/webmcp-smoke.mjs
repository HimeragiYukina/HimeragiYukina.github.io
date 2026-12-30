/**
 * End-to-end WebMCP smoke test using the site's ?mockmcp host.
 *
 * This exercises the same tool definitions, router, DOM, and route-owned
 * AbortControllers as a native host, while remaining runnable in headless
 * Chrome where document.modelContext is otherwise unavailable.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const PORT = 4174;
const BASE = `http://127.0.0.1:${PORT}`;
const EXPECTED = {
  home: ['list-site-pages', 'get-about-me', 'goto-site-page', 'set-language', 'create-portfolio-tour', 'walk-hero-to-landmark', 'get-hero-status'],
  projects: ['list-site-pages', 'get-about-me', 'goto-site-page', 'set-language', 'create-portfolio-tour', 'get-page-overview', 'focus-page-section', 'get-fluid-simulation'],
  research: ['list-site-pages', 'get-about-me', 'goto-site-page', 'set-language', 'create-portfolio-tour', 'get-page-overview', 'focus-page-section', 'get-talks', 'get-publications', 'get-citation', 'copy-citation'],
  mods: ['list-site-pages', 'get-about-me', 'goto-site-page', 'set-language', 'create-portfolio-tour', 'get-page-overview', 'focus-page-section', 'list-mods', 'select-mod', 'get-mod-details', 'goto_workshop_page'],
  zine: ['list-site-pages', 'get-about-me', 'goto-site-page', 'set-language', 'create-portfolio-tour', 'get-page-overview', 'focus-page-section', 'read-zine-piece'],
  about: ['list-site-pages', 'get-about-me', 'goto-site-page', 'set-language', 'create-portfolio-tour', 'get-page-overview', 'focus-page-section', 'get-photography-captions'],
};

function chromePath() {
  const candidates = process.platform === 'win32'
    ? [
        join(process.env.PROGRAMFILES ?? '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env['PROGRAMFILES(X86)'] ?? '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env.LOCALAPPDATA ?? '', 'Google/Chrome/Application/chrome.exe'),
      ]
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
      : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'];
  const found = candidates.find((candidate) => candidate && existsSync(candidate));
  if (!found) throw new Error('Google Chrome was not found. Install Chrome or update scripts/webmcp-smoke.mjs.');
  return found;
}

const server = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js',
  'preview',
  '--host', '127.0.0.1',
  '--port', String(PORT),
  '--strictPort',
], { stdio: 'ignore' });

let browser;
try {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(BASE);
      if (response.ok) break;
    } catch {
      // The preview server is still starting.
    }
    if (attempt >= 40) throw new Error('Vite preview did not start.');
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  console.log('preview ready');
  browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: ['--no-first-run', '--no-default-browser-check'],
  });
  console.log('browser launched');
  const page = await browser.newPage();
  // A failed first frame can recover before the first tool assertion.
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.stack ?? error.message));
  console.log('page opened');
  page.setDefaultTimeout(5_000);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  // Content pages intentionally stream large video assets; the WebMCP surface
  // is ready at DOMContentLoaded and should not wait for media idleness.
  await page.goto(`${BASE}/?mockmcp`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  console.log('page loaded');

  const names = () => page.evaluate(() => window.__mcp.tools.map((tool) => tool.name));
  const call = (name, params = {}) => page.evaluate(
    ({ toolName, toolParams }) => window.__mcp.call(toolName, toolParams),
    { toolName: name, toolParams: params },
  );
  const waitForToolCount = async (area) => {
    const count = EXPECTED[area].length;
    try {
      await page.waitForFunction((expected) => window.__mcp?.tools.length === expected, { timeout: 5_000 }, count);
    } catch {
      throw new Error(`${area} registered ${JSON.stringify(await names())}; expected ${JSON.stringify(EXPECTED[area])}`);
    }
  };
  const goToArea = async (area) => {
    for (let attempt = 0; attempt < 8; attempt++) {
      const result = await call('goto-site-page', { page: area });
      if (result.startsWith('Navigated') || result.startsWith('Already on')) return;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error(`goto-site-page could not reach ${area}`);
  };
  const assertRoute = async (area) => {
    const actual = await names();
    assert.deepEqual([...actual].sort(), [...EXPECTED[area]].sort(), `${area} tool surface drifted`);
    assert.equal(new Set(actual).size, actual.length, `${area} contains duplicate tool names`);
    const overview = area === 'home' ? null : await call('get-page-overview');
    if (overview) assert.ok(overview.length <= 1500, `${area} overview exceeds 1,500 characters`);
  };

  await waitForToolCount('home');
  await assertRoute('home');
  const navLabels = () => page.$$eval('.tb-map-item', items => items.map(item => item.textContent));
  assert.deepEqual(await navLabels(), ['Home', 'Research', 'Mods', 'Projects', 'Zine', 'About']);
  console.log('checked home');
  assert.equal(await page.$eval('.hud-prompt .key', el => el.textContent), 'E');

  const biographyState = await page.evaluate(async () => {
    const before = {
      hash: location.hash,
      scrollY,
      focusEffects: document.querySelectorAll('.webmcp-focus, .about-flash').length,
    };
    const result = await window.__mcp.call('get-about-me');
    return {
      before,
      after: {
        hash: location.hash,
        scrollY,
        focusEffects: document.querySelectorAll('.webmcp-focus, .about-flash').length,
      },
      result,
    };
  });
  assert.deepEqual(biographyState.after, biographyState.before, 'get-about-me changed visible page state');
  assert.match(biographyState.result, /Yunhao Luo/);

  await call('create-portfolio-tour', { goal: 'technical-reviewer' });
  assert.equal((await page.$$('#portfolio-tour')).length, 1, 'portfolio tour was not rendered');
  console.log('checked visible tour');

  // Compare the same elements before and after switching back to English.
  const fontStyles = selector => page.$$eval(selector, elements => elements.map(el => {
    const style = getComputedStyle(el);
    return [style.fontFamily, style.letterSpacing, style.fontStyle];
  }));
  const checkChineseUI = async selector => {
    const styles = await fontStyles(selector);
    assert.ok(styles.length, selector + ' is missing');
    for (const [family] of styles) assert.match(family, /Microsoft YaHei UI/, selector);
  };
  const homeFonts = await fontStyles('.hud-hint, .hud-name small, .pl-name');
  // Both the menu and WebMCP must update the same live UI and persisted setting.
  await page.click('[data-lang-toggle]');
  await page.click('[data-lang="zh"]');
  assert.equal(await page.$eval('html', el => el.lang), 'zh-CN');
  const chineseNav = ['主页', '研究', '模组', '项目', '诗集', '关于'];
  assert.deepEqual(await navLabels(), chineseNav);
  assert.equal(await page.$eval('#portfolio-tour h2', el => el.textContent), '技术评审导览');
  await checkChineseUI('.hud-hint, .hud-name small, .pl-name, #portfolio-tour small');
  const landmarks = JSON.parse(await call('get-hero-status')).landmarks;
  const { pages } = JSON.parse(await call('list-site-pages'));
  for (const { landmark, name } of pages.slice(1)) {
    assert.equal(landmarks.find(item => item.id === landmark).label, name);
  }
  const fire = landmarks.find(item => item.leadsTo === 'menu');
  assert.equal(fire.label, '快速传送');
  assert.match(await call('walk-hero-to-landmark', { landmark: fire.id }), /快速传送/);
  assert.equal(JSON.parse(await call('get-hero-status')).nearbyLandmark.label, fire.label);
  await call('create-portfolio-tour', { goal: 'complete-tour' });
  assert.deepEqual(await page.$$eval('#portfolio-tour strong', stops => stops.map(el => el.textContent)),
    ['主页', '研究', '水月模组', 'Big Watch', '项目', '诗集', '关于']);
  await page.reload();
  await waitForToolCount('home');
  assert.equal(await page.$eval('[data-lang-code]', el => el.textContent), '中');
  assert.match(await call('get-about-me'), /人工智能研究员/);
  await call('set-language', { language: 'en' });

  assert.deepEqual(await fontStyles('.hud-hint, .hud-name small, .pl-name'), homeFonts);
  const labels = {
    projects: '.video-card .credit',
    research: '.bibtex-copy, .badge',
    mods: '.c-type, .mod-table th',
    zine: '.zine-credit',
    about: '.webmcp-tool-group h3, .photo-card .credit',
  };
  const titles = { projects: '流体模拟', research: '研究', mods: '模组', zine: '实验诗', about: '关于' };
  const checkHeading = async selector => {
    await page.waitForFunction(sel => {
      const rect = document.querySelector(sel)?.getBoundingClientRect();
      const bar = document.querySelector('.top-bar').getBoundingClientRect();
      return rect && rect.top >= bar.bottom && rect.top <= bar.bottom + 32 && rect.bottom < innerHeight;
    }, {}, selector).catch(async error => {
      console.error(selector, await page.evaluate(sel => ({
        route: location.hash,
        heading: document.querySelector(sel)?.getBoundingClientRect().top,
        bar: document.querySelector('.top-bar')?.getBoundingClientRect().bottom,
        scroll: document.querySelector('.article')?.scrollTop,
        active: document.querySelector('#portfolio-tour .is-current')?.innerText,
      }), selector));
      throw error;
    });
  };
  const checkResearch = async () => {
    const overview = JSON.parse(await call('get-page-overview'));
    const talk = overview.sections.find(section => section.id === 'talks');
    assert.deepEqual(overview.sections.map(section => section.id), ['overview', 'talks', 'publications', 'cite']);
    assert.equal(overview.sections.find(section => section.id === 'cite').parent, 'publications');
    assert.equal((await page.$$('.article-body > section > h2')).length, 2);
    assert.equal((await page.$$('.article-body > section > article > h3')).length, 2);
    const diagram = await page.$eval('.research-talk figure img', async img => {
      await img.decode();
      return img.alt.length > 0 && img.naturalWidth === 1854 && img.closest('a').href === img.src;
    });
    assert.ok(diagram, 'the TPAC diagram should open at full resolution');
    const urls = await page.$$eval('.research-talk .article-links a', links => links.map(link => link.href));
    assert.equal(urls.length, 4);
    assert.ok(urls.every(url => overview.links.some(link => link.url === url)));
    assert.ok(urls.includes('https://github.com/w3c/tpac2026-breakouts/issues/36'));
    const data = await call('get-talks');
    assert.ok(JSON.stringify(data).length <= 1500);
    assert.equal(data.talks.length, 1);
    const [entry] = data.talks;
    assert.equal(entry.title, await page.$eval('.research-talk h3', el => el.textContent));
    assert.match(entry.originalTitle, /^Extending WebMCP/);
    assert.equal(entry.date, '2026-10-28T09:00:00Z');
    assert.equal(entry.event, 'W3C TPAC 2026');
    assert.deepEqual(entry.authors, ['Yunhao Luo', 'Wei Fang']);
    assert.equal(entry.chair, 'Yunhao Luo');
    assert.match(entry.summary, /WebArena/);
    assert.equal(entry.diagramUrl, await page.$eval('.research-talk figure a', el => el.href));
    assert.deepEqual(entry.links.map(link => link.url), urls);
    await call('focus-page-section', { section: talk.id });
    await checkHeading('.research-talk h2');
    assert.equal(await page.$eval('.research-talk.webmcp-focus h2', el => el.textContent), talk.heading);
    const papers = JSON.parse(await call('get-publications'));
    assert.equal(papers.length, 1);
    assert.equal(papers[0].year, 2021);
    assert.equal(papers[0].authors, 'Yunhao Luo, Kaixiang Xie, Sheldon Andrews, Paul G. Kry');
    assert.equal(papers[0].affiliations.length, 2);
    assert.match(papers[0].venue, /ACM SIGGRAPH/);
    assert.equal(papers[0].doi, '10.1145/3487983.3488300');
  };
  const results = { home: EXPECTED.home.length };
  for (const area of ['research', 'mods', 'projects', 'zine', 'about']) {
    if (area === 'research') {
      await call('create-portfolio-tour', { goal: 'technical-reviewer' });
      // Home tools register during mounting, before the router accepts another trip.
      await page.waitForSelector('#fader.clear');
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.click('#portfolio-tour li:nth-child(3) button');
      await checkHeading('section:has([data-publication]) h2');
      await page.click('#portfolio-tour .tour-close');
    } else {
      await goToArea(area);
    }
    await waitForToolCount(area);
    await assertRoute(area);
    if (area === 'research') {
      await checkResearch();
      assert.match(await call('get-citation'), /^@inproceedings/);
      assert.equal(await page.$eval('[data-publication] details', el => el.open), false);
      await call('focus-page-section', { section: 'cite' });
      assert.equal(await page.$eval('details.bibtex', el => el.open), true);
      await page.waitForFunction(() => {
        const rect = document.querySelector('.bibtex summary').getBoundingClientRect();
        return rect.top >= document.querySelector('.top-bar').getBoundingClientRect().bottom && rect.bottom < innerHeight;
      });
    }
    const original = await page.title();
    const fontSelector = labels[area] + ', .site-footer, .article code, .zine-paper pre';
    const englishFonts = await fontStyles(fontSelector);
    if (area === 'mods') {
      const cover = await page.$eval('[data-mod-id="mizuki"] img', el => el.src);
      assert.equal(await page.$eval('.slide-frame img.active', el => el.src), cover);
      assert.match(await page.$eval('[data-slide-caption]', el => el.textContent), /Character select/);
      await page.$eval('.slide-prev', el => el.click());
    }
    await call('set-language', { language: 'zh' });
    await checkChineseUI(labels[area]);
    for (const [family] of await fontStyles('.article code, .zine-mono')) {
      assert.match(family, /^Consolas/);
    }
    if (area === 'zine') {
      const rows = await page.$$eval('.zine-mono', diagrams => diagrams.map(diagram => {
        const walker = document.createTreeWalker(diagram, NodeFilter.SHOW_TEXT);
        const positions = [];
        const range = document.createRange();
        while (walker.nextNode()) {
          const node = walker.currentNode;
          for (const match of node.data.matchAll(/[*├└┬│]/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + 1);
            positions.push(range.getBoundingClientRect().left);
          }
        }
        return positions;
      }));
      const [stars, tree] = rows;
      const right = Math.max(...stars);
      assert.equal(stars.filter(x => Math.abs(x - right) < 1).length, 14);
      const columns = [];
      for (const left of tree) if (!columns.some(x => Math.abs(left - x) < 1)) columns.push(left);
      assert.equal(columns.length, 3, 'behavior tree branches must align');
    }
    await page.setViewport({ width: 390, height: 844 });
    // The top bar measures available space on the next animation frame.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll('.article h1, .abstract, .mod-table, .hud-avatar, [data-lang-toggle], .research a, .research h3, .citation-row, .bibtex-copy, .research-byline')]
        .filter(el => el.getBoundingClientRect().right > innerWidth + 1)
        .map(el => el.className));
    assert.deepEqual(clipped, [], area + ' overflows the mobile viewport');
    if (area === 'research') {
      assert.equal(await page.$eval('details.bibtex', el => el.open), true);
      await page.$eval('.bibtex summary', el => el.click());
      assert.equal(await page.$eval('details.bibtex', el => el.open), false);
      // Capture both copy paths without overwriting the developer's clipboard.
      const copies = await page.evaluate(async () => {
        const writes = [];
        const button = document.querySelector('.bibtex-copy');
        Object.defineProperty(navigator.clipboard, 'writeText', {
          configurable: true,
          value: async text => { writes.push(text); },
        });
        try {
          button.click();
          await window.__mcp.call('copy-citation');
          return { writes, label: button.textContent, open: document.querySelector('details.bibtex').open };
        } finally {
          delete navigator.clipboard.writeText;
        }
      });
      const citation = await call('get-citation');
      assert.deepEqual(copies, { writes: [citation, citation], label: '已复制', open: false });
      await checkResearch();
    }
    await page.setViewport({ width: 1280, height: 720 });
    assert.equal(await page.$eval('h1', el => el.textContent), titles[area]);
    assert.ok((await page.title()).includes(titles[area]));
    assert.equal(await page.$eval('[data-lang-code]', el => el.textContent), '中');
    assert.equal(await page.$eval('.lang-opt[aria-checked="true"]', el => el.dataset.lang), 'zh');
    assert.match(await page.$eval('.abstract', el => el.textContent), /[一-龥]/);
    assert.match(await page.$eval('.site-footer', el => el.textContent), /授权/);
    const overview = JSON.parse(await call('get-page-overview'));
    assert.match(overview.label, /[一-龥]/);
    for (const section of overview.sections) {
      assert.match(section.description, /[一-龥]/);
      assert.match(section.heading, /[一-龥]/);
      assert.match(await call('focus-page-section', { section: section.id }), /^已定位到/);
    }
    if (area === 'mods') {
      assert.match(await page.$eval('[data-slide-caption]', el => el.textContent), /官方立绘/);
      await page.$eval('.slide-next', el => el.click());
      assert.match(await page.$eval('[data-slide-caption]', el => el.textContent), /角色选择/);
      const mod = await call('get-mod-details');
      assert.match(mod.mod, /水月模组/);
      assert.equal(mod.featuredCards.find(card => card.name === '升格').cost, '2');
      const { mods } = await call('list-mods');
      assert.deepEqual(mods.map(item => item.id), ['mizuki', 'big-watch']);
      assert.ok(mods[0].selected);
      assert.ok((await call('select-mod', { id: 'other' })).error);
      const watch = mods.find(item => item.id === 'big-watch');
      assert.match(watch.platform, /Nexus Mods.*Thunderstore/);
      assert.equal((await call('select-mod', { id: watch.id })).url, watch.url);
      assert.deepEqual((await names()).sort(), EXPECTED.mods.map(n => n === 'goto_workshop_page' ? 'set-watch-preview' : n).sort());
      const detail = await call('get-mod-details');
      assert.equal(detail.nexusUrl, 'https://www.nexusmods.com/bigwalk/mods/65');
      assert.equal(detail.thunderstoreUrl, 'https://thunderstore.io/c/big-walk/p/OolongLatte/BigWatch/');
      assert.equal(detail.sourceUrl, 'https://github.com/HimeragiYukina/BigWatch');
      assert.equal(detail.preview.pages.length, 5);
      assert.equal(detail.preview.colours.length, 5);
      assert.ok(!detail.featuredCards);
      const watchOverview = JSON.parse(await call('get-page-overview'));
      assert.equal(watchOverview.activeMod, watch.id);
      for (const section of watchOverview.sections) {
        assert.match(await call('focus-page-section', { section: section.id }), /^已定位到/);
      }
      const faces = new Set();
      for (const [i, {id}] of detail.preview.pages.entries()) {
        const colour = detail.preview.colours[i].id;
        const change = await call('set-watch-preview', { page: id, colour });
        assert.equal(change.page, id);
        assert.equal(change.colour, colour);
        faces.add(await page.$eval('.watch-face', el => el.textContent));
      }
      assert.equal(faces.size, 5);
      assert.ok((await call('set-watch-preview', { page: 'walk', colour: 'invalid' })).error);
      assert.equal((await call('get-mod-details')).preview.pages.find(p => p.selected).id, 'achievements');
      await page.$eval('[data-slide="2"]', el => el.click());
      const chineseSlide = await page.$eval('.slide-frame .active', el => el.src);
      assert.match(await page.$eval('.slide-frame .active', el => el.alt), /五个功能页面/);
      await call('set-language', { language: 'en' });
      assert.notEqual(await page.$eval('.slide-frame .active', el => el.src), chineseSlide);
      assert.match(await page.$eval('.slide-frame .active', el => el.alt), /Five pages/);
      assert.equal(await page.$eval('[data-watch-colour][aria-pressed=true]', el => el.textContent), 'Cream');
      assert.match(await page.title(), /Big Watch/);
      assert.equal((await call('get-mod-details')).thunderstoreUrl, detail.thunderstoreUrl);
      await page.goBack();
      await page.waitForSelector('.mizuki');
      await assertRoute('mods');
      await page.goForward();
      await page.waitForSelector('.watch-demo');
      await call('create-portfolio-tour', { goal: 'game-design' });
      await page.click('#portfolio-tour li button');
      await page.waitForSelector('.mizuki .webmcp-focus');
      await call('create-portfolio-tour', { goal: 'interaction-design' });
      await page.click('#portfolio-tour li button');
      await page.waitForSelector('.big-watch .webmcp-focus');
      await page.click('#portfolio-tour .tour-close');
      await page.$eval('[data-mod-id="mizuki"]', el => el.click());
      assert.match(page.url(), /#\/mods\/mizuki$/);
      await assertRoute('mods');
      await page.evaluate(() => { location.hash = '/mods'; });
      await page.waitForFunction(() => document.title.startsWith('Mods'));
      console.log('checked mod selection, watch preview, galleries, tours and history');
    }
    if (area === 'zine') assert.match(await call('read-zine-piece', { piece: 'intro' }), /实验诗/);
    if (area === 'projects') assert.match(await call('get-fluid-simulation'), /求解器/);
    if (area === 'research') {
      await checkResearch();
      assert.match(await call('get-citation'), /Catching and Throwing/);
    }
    if (area === 'about') assert.match(await call('get-photography-captions'), /芝加哥/);
    await call('set-language', { language: 'en' });
    assert.equal(await page.title(), original);
    assert.deepEqual(await fontStyles(fontSelector), englishFonts, area + ' English font styles changed');
    assert.equal(await page.$eval('[data-lang-code]', el => el.textContent), 'EN');
    results[area] = EXPECTED[area].length;
    console.log(`checked ${area}`);

    if (area === 'projects') {
      const details = await call('get-fluid-simulation');
      assert.ok(details.length <= 1500, 'get-fluid-simulation exceeds 1,500 characters');
      await call('focus-page-section', { section: 'system-capabilities' });
      assert.equal((await page.$$('.webmcp-focus')).length, 1, 'focused section has no visible effect');
    }
    if (area === 'research') {
      const citation = await call('get-citation');
      assert.match(citation, /^@inproceedings\{/);
      for (const field of ['author =', 'title =', 'year =', 'booktitle =', 'doi =']) assert.ok(citation.includes(field));
      assert.ok(citation.length <= 1500, 'BibTeX citation exceeds 1,500 characters');
    }
    if (area === 'zine') {
      const piece = await call('read-zine-piece', { piece: 'intro' });
      assert.ok(piece.length <= 1500, 'read-zine-piece exceeds 1,500 characters');
    }
  }

  assert.equal((await page.$$('.top-bar .sunlit')).length, 0);
  const mobile = await browser.newPage();
  await mobile.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await mobile.goto(`${BASE}/?mockmcp`, { waitUntil: 'domcontentloaded' });
  await mobile.waitForSelector('.hud.has-touch .touch-interact', { visible: true });
  await mobile.evaluate(() => window.__mcp.call('walk-hero-to-landmark', { landmark: 'bonfire' }));
  await mobile.waitForSelector('.hud-prompt.show');
  assert.equal(await mobile.$eval('.hud-prompt .key', el => el.textContent), '✦');
  await mobile.tap('[data-lang-toggle]');
  await mobile.waitForFunction(() => getComputedStyle(document.querySelector('.lang-menu')).backgroundImage.includes('radial-gradient'));
  await mobile.tap('[data-lang-toggle]');
  await mobile.waitForFunction(() => !document.querySelector('.lang-menu.sunlit'));
  await mobile.setViewport({ width: 393, height: 668, isMobile: true, hasTouch: true });
  await mobile.waitForFunction(() => {
    const home = document.querySelector('.tb-map .here.sunlit');
    const more = document.querySelector('.tb-more-btn.sunlit');
    return home && more && getComputedStyle(home).color === 'rgb(255, 230, 166)'
      && getComputedStyle(home).backgroundImage.includes('72, 32, 13')
      && getComputedStyle(home, '::after').maskComposite.includes('exclude')
      && getComputedStyle(more, '::before').backgroundImage.includes('radial-gradient')
      && getComputedStyle(more, '::after').content.includes('▾')
      && getComputedStyle(home).textShadow !== 'none'
      && getComputedStyle(more).textShadow !== 'none';
  }, { timeout: 5000 });
  await mobile.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true });
  await mobile.waitForFunction(() => {
    const icons = [...document.querySelectorAll('.tb-links .glass-icon')];
    return icons.some(el => getComputedStyle(el).backgroundImage.includes('radial-gradient'))
      && icons.some(el => getComputedStyle(el).backgroundColor === 'rgba(10, 12, 18, 0.42)');
  }, { timeout: 5000 });
  await mobile.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await mobile.goto(`${BASE}/?mockmcp#/mods/big-watch`);
  await mobile.waitForSelector('.watch-face');
  await mobile.waitForSelector('#fader.clear');
  mobile.setDefaultTimeout(5000);
  for (const language of ['zh', 'en']) {
    await mobile.evaluate(language => window.__mcp.call('set-language', { language }), language);
    await mobile.waitForFunction(() => [...document.querySelectorAll('.slide-frame img')].every(img => img.naturalWidth > 0));
    assert.ok(await mobile.$eval('.article', el => el.scrollWidth <= el.clientWidth));
    await mobile.evaluate(() => document.fonts.ready.then(() => undefined));
    await mobile.$eval('.watch-demo', el => el.scrollIntoView({block:'center', behavior:'instant'}));
    const rect = await (await mobile.$('.watch-face')).boundingBox();
    const y = rect.y + rect.height / 2;
    await mobile.touchscreen.touchStart(rect.x + rect.width * .8, y);
    await mobile.touchscreen.touchMove(rect.x + rect.width * .2, y);
    await mobile.touchscreen.touchEnd();
    await mobile.waitForSelector('[data-watch-page="walk"][aria-pressed=true]');
    await mobile.waitForFunction(() => {
      const crown = document.querySelector('.crown');
      const r = crown.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === crown;
    });
    await mobile.tap('.crown');
    await mobile.waitForSelector('[data-watch-page="energy"][aria-pressed=true]');
    await mobile.$eval('[data-watch-page="overview"]', el => el.click());
    console.log('checked mobile watch', language);
  }
  await mobile.close();
  console.log('checked touch prompt and adaptive toolbar contrast');

  const budgets = await page.evaluate(() => window.__mcp.tools.map((tool) => ({
    name: tool.name,
    nameLength: tool.name.length,
    descriptionLength: tool.description.length,
    parameterDescriptions: Object.values(tool.inputSchema?.properties ?? {})
      .map((property) => property.description?.length ?? 0),
  })));
  for (const tool of budgets) {
    assert.ok(tool.nameLength <= 30, `${tool.name} exceeds the 30-character name budget`);
    assert.ok(tool.descriptionLength <= 500, `${tool.name} exceeds the 500-character description budget`);
    assert.ok(tool.parameterDescriptions.every((length) => length <= 150), `${tool.name} exceeds a parameter-description budget`);
  }

  assert.deepEqual(pageErrors, [], 'Uncaught errors during the WebMCP run');
  console.log(`WebMCP smoke test passed: ${Object.entries(results).map(([area, count]) => `${area}=${count}`).join(', ')}`);
} finally {
  await browser?.close();
  server.kill();
}
