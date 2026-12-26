import { initDemo } from './demo';

/**
 * The laptop in the projects section: each project is a browser tab.
 * Without this file both projects are simply listed one after the other on the screen.
 */
export function initLaptop(calm: boolean): void {
  const laptop = document.querySelector<HTMLElement>('.laptop');
  const strip = laptop?.querySelector<HTMLElement>('.tabs');
  if (!laptop || !strip) return;

  const tabs = [...strip.querySelectorAll<HTMLButtonElement>('button')];
  const pages = tabs.map(tab => document.getElementById(tab.dataset.page ?? ''));

  let stopDemo = (): void => {};
  const show = (index: number): void => {
    stopDemo();
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      pages[i]?.classList.toggle('on', on);
    });
  };

  strip.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.id = `tab-${tab.dataset.page}`;
    tab.setAttribute('aria-controls', tab.dataset.page ?? '');
    pages[i]?.setAttribute('role', 'tabpanel');
    pages[i]?.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('keydown', e => {
      const last = tabs.length - 1;
      const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      show(next);
      tabs[next]?.focus();
    });
  });
  laptop.classList.add('tabbed');

  // coming back from a project page opens that project's tab
  const fromHash = (): void => {
    const i = pages.findIndex(page => page !== null && `#${page.id}` === location.hash);
    if (i >= 0) show(i);
  };
  show(0);
  fromHash();
  addEventListener('hashchange', fromHash);

  // "next: TalentFlow" at the end of the address bar, or under the text on phones
  laptop.querySelectorAll<HTMLButtonElement>('.next').forEach(next => {
    next.hidden = false;
    next.addEventListener('click', () => {
      const i = tabs.findIndex(tab => tab.dataset.page === next.dataset.show);
      show(i);
      tabs[i]?.focus({ preventScroll: true });
      if (innerWidth <= 700) laptop.scrollIntoView();
    });
  });

  // the demo fills the laptop's screen while it plays, then the project comes back
  const video = laptop.querySelector('video');
  const play = laptop.querySelector<HTMLButtonElement>('.play');
  const stop = laptop.querySelector<HTMLButtonElement>('.stop');
  if (video && play && stop) {
    initDemo(video, play, () => {
      laptop.classList.add('watching');
      stop.hidden = false;
    });
    stopDemo = () => {
      if (!laptop.classList.contains('watching')) return;
      laptop.classList.remove('watching');
      stop.hidden = true;
      play.hidden = false;
      video.controls = false;
      video.pause();
      video.load(); // back to the picture
    };
    const close = (): void => {
      stopDemo();
      play.focus({ preventScroll: true });
    };
    stop.addEventListener('click', close);
    video.addEventListener('ended', () => { if (!document.fullscreenElement) close(); });
    laptop.addEventListener('keydown', e => {
      if (e.key === 'Escape' && laptop.classList.contains('watching')) close();
    });
  }

  // the lid opens once enough of the laptop is on screen (phones get it open: there it is taller than the screen)
  // if its top already shows when the page loads, it opens right away, so the first view isn't empty there
  if (calm || innerWidth <= 700 || document.documentElement.classList.contains('returning')) return;
  const peeking = laptop.getBoundingClientRect().top < innerHeight - 40;
  laptop.classList.add('shut');
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    laptop.classList.add('opening');
    laptop.classList.remove('shut');
    io.disconnect();
  }, { threshold: peeking ? 0 : .3 });
  io.observe(laptop);
}
