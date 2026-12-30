/** Hash router with souls-style fade + area-name banner between levels. */
import { updatePageMetadata } from './metadata';

export interface Level {
  id: string;
  banner: string;
  mount(stage: HTMLElement): void;
  refresh?(): void;
  unmount(): void;
}

export class Router {
  private levels = new Map<string, Level>();
  current: Level | null = null;
  private stage: HTMLElement;
  private fader: HTMLElement;
  private bannerEl: HTMLElement;
  private bannerText: HTMLElement;
  private navigating = false;
  private intro?: AbortController;
  private changeListeners: ((id: string) => void)[] = [];

  constructor() {
    this.stage = document.getElementById('stage')!;
    this.fader = document.getElementById('fader')!;
    this.bannerEl = document.getElementById('banner')!;
    this.bannerText = document.getElementById('banner-text')!;
    window.addEventListener('hashchange', () => {
      const id = this.idFromHash();
      void this.go(id, false);
    });
  }

  register(level: Level): void {
    this.levels.set(level.id, level);
  }

  /** Subscribe to area changes; fired after the new level has mounted. */
  onChange(cb: (id: string) => void): void {
    this.changeListeners.push(cb);
  }

  idFromHash(): string {
    const id = location.hash.replace(/^#\/?/, '');
    if (/^mods\/(mizuki|big-watch)$/.test(id)) return id;
    return this.levels.has(id) ? id : 'home';
  }

  async go(id: string, pushHash = true, signal?: AbortSignal): Promise<boolean> {
    const next = this.levels.get(id.startsWith('mods/') ? 'mods' : id);
    if (!next || this.navigating || signal?.aborted) return false;
    const hash = id === 'home' ? '#/' : `#/${id}`;
    if (next === this.current) {
      if (!next.refresh || (pushHash && location.hash === hash)) return false;
      if (pushHash) history.pushState(null, '', hash);
      next.refresh();
      updatePageMetadata(next.id);
      for (const cb of this.changeListeners) cb(next.id);
      return true;
    }
    this.navigating = true;
    this.finishIntro();

    // The initial frame is already black. Only fade out a mounted level.
    this.fader.classList.remove('clear');
    if (this.current) await wait(560);
    // Tool execution can be cancelled while the fade is running. Keep the
    // current page mounted and restore visibility before releasing the router.
    if (signal?.aborted) {
      this.fader.classList.add('clear');
      this.navigating = false;
      return false;
    }

    this.current?.unmount();
    this.stage.replaceChildren();
    this.current = next;
    if (pushHash && location.hash !== hash) history.pushState(null, '', hash);
    next.mount(this.stage);
    if (next.id === 'home') this.showBanner(next.banner);
    updatePageMetadata(next.id);
    for (const cb of this.changeListeners) cb(next.id);

    await wait(60);
    this.fader.classList.add('clear');
    this.navigating = false;
    return true;
  }

  private showBanner(text: string): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.bannerText.textContent = text;
    this.intro = new AbortController();
    const options = { capture: true, signal: this.intro.signal };
    const finish = () => this.finishIntro();
    window.addEventListener('pointerdown', finish, options);
    window.addEventListener('keydown', finish, options);
    this.bannerEl.addEventListener('animationend', finish, options);
    this.bannerEl.parentElement!.classList.add('home-intro');
  }

  finishIntro(): void {
    if (!this.intro) return;
    this.intro.abort();
    this.intro = undefined;
    this.bannerEl.parentElement!.classList.remove('home-intro');
  }
}

export const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
