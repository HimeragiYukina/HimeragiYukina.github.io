import { tr } from './i18n';

const picker = () => [...document.querySelectorAll<HTMLAnchorElement>('.article.mods [data-mod-id]')];
export function activeMod() {
  return picker().find(el => el.hasAttribute('aria-current'))?.dataset.modId;
}

export function listMods() {
  return { mods: picker().map(el => ({
    id: el.dataset.modId,
    name: el.querySelector('strong')!.textContent,
    game: el.querySelector('small')!.textContent,
    platform: el.dataset.platform,
    summary: el.dataset.summary,
    selected: el.hasAttribute('aria-current'),
    url: el.href,
  })) };
}

export function selectMod({ id }: { id?: string }) {
  const link = picker().find(el => el.dataset.modId === id);
  if (!link) return { error: 'Unknown mod. Choose an id from list-mods.' };
  if (activeMod() !== id) link.click();
  return activeMod() === id ? { id, url: location.href } : { error: 'Page transition in progress. Retry after navigation.' };
}

const choices = (key: 'page' | 'colour') =>
  [...document.querySelectorAll<HTMLButtonElement>(`.article.mods .watch-demo [data-watch-${key}]`)];
const readChoice = (key: 'page' | 'colour') => choices(key).map(el => ({
  id: el.getAttribute('data-watch-' + key), label: el.textContent, selected: el.getAttribute('aria-pressed') === 'true',
}));
export function watchState() {
  return { pages: readChoice('page'), colours: readChoice('colour'), sampleData: true };
}

export function setWatchPreview({ page, colour }: { page?: string; colour?: string }) {
  const root = document.querySelector('.article.mods .watch-demo');
  if (!root) return { error: 'Select Big Watch first.' };
  if (page === undefined && colour === undefined) return { error: 'Choose a page or colour from get-mod-details.' };
  const p = choices('page').find(el => el.dataset.watchPage === page);
  const c = choices('colour').find(el => el.dataset.watchColour === colour);
  if ((page !== undefined && !p) || (colour !== undefined && !c)) {
    return { error: 'Invalid page or colour. Check get-mod-details for options.' };
  }
  p?.click();
  c?.click();
  root.scrollIntoView({ block: 'center' });
  const state = watchState();
  return {
    page: state.pages.find(option => option.selected)?.id,
    colour: state.colours.find(option => option.selected)?.id,
    preview: tr('Sample activity', '示例运动数据'),
  };
}
