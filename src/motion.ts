/**
 * Small handmade motions. The page is fully readable without this file:
 * anything that starts hidden is only hidden by the classes added here.
 */
import { initLaptop } from './features/laptop';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Things are highlighted, written or placed the first time you scroll to them. */
function revealOnScroll(): void {
  if (calm) return;
  const io = new IntersectionObserver(entries => {
    // items that arrive together follow each other instead of moving as one block
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      (e.target as HTMLElement).style.setProperty('--wait', `${Math.min(i, 8) * 40}ms`);
      e.target.classList.add('seen');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  const returning = document.documentElement.classList.contains('returning');
  document.querySelectorAll('[data-in], .label').forEach(el => {
    if (returning && el.closest('#projects')) return; // already seen: show it straight away
    el.classList.add('waiting');
    io.observe(el);
  });
}

/** With a mouse, loose paper can be picked up; it slides back when you let go. */
function dragPaper(): void {
  document.querySelectorAll<HTMLElement>('[data-drag]').forEach(el => {
    let startX = 0;
    let startY = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return; // leave touch free for scrolling
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add('held');
      document.querySelector('.hint')?.classList.add('gone');
    });
    el.addEventListener('pointermove', e => {
      if (!el.classList.contains('held')) return;
      el.style.setProperty('--x', `${e.clientX - startX}px`);
      el.style.setProperty('--y', `${e.clientY - startY}px`);
    });
    const drop = (): void => {
      el.classList.remove('held');
      el.style.removeProperty('--x');
      el.style.removeProperty('--y');
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  });
}

/** "Copy" next to the email, for people whose browser has no mail app set up. */
function copyButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(btn => {
    const label = btn.textContent;
    btn.setAttribute('aria-live', 'polite');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy ?? '');
        btn.textContent = 'Copied';
      } catch {
        btn.textContent = 'Couldn\'t copy';
      }
      setTimeout(() => { btn.textContent = label; }, 1800);
    });
  });
}

/** The highlighter in the nav sits on the current section and follows the mouse or keyboard focus. */
function navMarker(): void {
  const nav = document.querySelector<HTMLElement>('.bar nav');
  const marker = nav?.querySelector<HTMLElement>('.marker');
  if (!nav || !marker) return;
  const links = [...nav.querySelectorAll('a')];
  // a section without a link (leadership) takes the highlighter off the one before it
  const sections = [...document.querySelectorAll('main > section')].map(el => ({
    el,
    link: links.find(link => el.id !== '' && link.getAttribute('href') === `#${el.id}`) ?? null,
  }));
  let current: HTMLAnchorElement | null = null;

  const moveTo = (link: HTMLAnchorElement | null): void => {
    const shown = link !== null && link.offsetWidth > 0; // some links are hidden on phones
    marker.classList.toggle('on', shown);
    if (!shown) return;
    marker.style.setProperty('--left', `${link.offsetLeft + 5}px`);
    marker.style.setProperty('--width', `${link.offsetWidth - 10}px`);
  };
  const track = (): void => {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const passed = sections.filter(s => s.el.getBoundingClientRect().top < innerHeight * .4);
    const next = (atEnd ? sections.at(-1) : passed.at(-1))?.link ?? null;
    if (next === current) return;
    current?.removeAttribute('aria-current');
    current = next;
    current?.setAttribute('aria-current', 'true');
    moveTo(current);
  };

  links.forEach(link => {
    link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') moveTo(link); });
    link.addEventListener('focus', () => moveTo(link));
    link.addEventListener('blur', () => moveTo(current));
  });
  nav.addEventListener('pointerleave', () => moveTo(current));
  addEventListener('scroll', track, { passive: true });
  addEventListener('resize', () => moveTo(current));
  void document.fonts.ready.then(() => moveTo(current)); // link widths change when the font arrives
  track();
}

/** The pen line beside my jobs fills in as you scroll past them. */
function fillTimeline(): void {
  const list = document.querySelector<HTMLElement>('.timeline');
  if (!list || calm) return;
  const jobs = [...list.children];
  const update = (): void => {
    const pen = innerHeight * .65;
    const box = list.getBoundingClientRect();
    const done = (pen - box.top - 24) / (box.height - 84);
    list.style.setProperty('--done', Math.min(1, Math.max(0, done)).toFixed(3));
    jobs.forEach(job => job.classList.toggle('passed', job.getBoundingClientRect().top + 28 < pen));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

/** The two photos drift slightly as the mouse moves over the intro. */
function driftPhotos(): void {
  const hello = document.querySelector<HTMLElement>('.hello');
  if (!hello || calm) return;
  hello.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const box = hello.getBoundingClientRect();
    hello.style.setProperty('--px', ((e.clientX - box.left) / box.width * 2 - 1).toFixed(3));
    hello.style.setProperty('--py', ((e.clientY - box.top) / box.height * 2 - 1).toFixed(3));
  });
  hello.addEventListener('pointerleave', () => {
    hello.style.removeProperty('--px');
    hello.style.removeProperty('--py');
  });
}

/** On short screens the nav gets out of the way going down and comes back going up. */
function tuckNav(): void {
  const bar = document.querySelector<HTMLElement>('.bar');
  if (!bar) return;
  let last = scrollY;
  let byHand = false; // jumps from links must not hide the nav, only real scrolling
  const hand = (): void => { byHand = true; };
  for (const type of ['wheel', 'touchmove', 'keydown']) addEventListener(type, hand, { passive: true });
  addEventListener('click', () => { byHand = false; });
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    bar.classList.toggle('away', byHand && innerHeight < 760 && y > last && y > 160);
    last = y;
  }, { passive: true });
}

/** The postmark shows this year, and "starting January 2027" becomes "starting now" once January is over. */
function updateDates(): void {
  const year = document.querySelector('.postmark .year');
  if (year) year.textContent = String(new Date().getFullYear());
  if (Date.now() < new Date(2027, 1, 1).getTime()) return;
  document.querySelectorAll('[data-start]').forEach(el => { el.textContent = 'starting now'; });
}

// after landing on a project, links on this page scroll smoothly again
addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('settled'), 300));

updateDates();
initLaptop(calm);
navMarker();
tuckNav();
fillTimeline();
driftPhotos();
revealOnScroll();
dragPaper();
copyButtons();
