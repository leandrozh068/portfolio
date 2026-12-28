const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Credential card: tilt and flip
const pass = $('#pass'), flipped = () => pass.getAttribute('aria-pressed') === 'true';
pass.onclick = () => { pass.removeAttribute('style'); pass.setAttribute('aria-pressed', !flipped()); };
pass.onpointermove = e => {
  if (calm || flipped() || e.pointerType !== 'mouse') return;
  const r = pass.getBoundingClientRect();
  pass.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 24 + 'deg');
  pass.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 18 + 'deg');
};
pass.onpointerleave = () => pass.removeAttribute('style');

// Decorative countdown
let secs = 7 * 3600 + 13 * 60 + 57;
if (!calm) setInterval(() => { secs--; const text = [secs / 3600, secs / 60 % 60, secs % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':'); $$('.count b').forEach(c => c.textContent = text); }, 1000);

// Draggable locker (placeholders until real files are added)
const kinds = ['Graphics', 'Articles', 'Figma', 'Posts', 'Editing'];
const colors = ['#a9c49c', '#bfb0e8', '#7d9f72', '#9a86d3', '#d5e5cf'];
const canvas = $('#canvas'), pit = $('#pit');
for (let i = 0; i < 15; i++) {
  const k = i % 5, t = document.createElement('div');
  t.className = 'tile'; t.dataset.kind = kinds[k];
  t.style.cssText = `left:${40 + (i % 5) * 290 + (i % 3) * 22}px;top:${30 + Math.floor(i / 5) * 255 + (i % 2) * 30}px;rotate:${(i * 7) % 11 - 5}deg;--c:${colors[k]};--h:${130 + (i % 3) * 30}px`;
  t.innerHTML = `<div></div>${kinds[k]} · add your work`;
  canvas.append(t);
}
let x = 0, y = 0, from;
const move = (nx, ny) => {
  x = Math.min(0, Math.max(pit.clientWidth - canvas.offsetWidth, nx));
  y = Math.min(0, Math.max(pit.clientHeight - canvas.offsetHeight, ny));
  canvas.style.translate = `${x}px ${y}px`;
};
pit.onpointerdown = e => { from = [e.clientX - x, e.clientY - y]; pit.setPointerCapture(e.pointerId); };
pit.onpointermove = e => from && move(e.clientX - from[0], e.clientY - from[1]);
pit.onpointerup = pit.onpointercancel = () => from = null;
pit.onkeydown = e => {
  const d = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
  if (d) { e.preventDefault(); move(x + d[0], y + d[1]); }
};
$$('.filters button').forEach(b => b.onclick = () => {
  $$('.filters button').forEach(o => o.setAttribute('aria-pressed', o === b));
  $$('.tile').forEach(t => t.classList.toggle('off', b.textContent !== 'All' && t.dataset.kind !== b.textContent));
  move(0, 0);
});

// Where I've been
const jobs = [
  ['Jan 2025', 'United Soccer League', 'Digital Services Intern', 'Jan – May 2025', ['CMS web building', 'Web analytics', 'Campaign activation', 'Club support']],
  ['Apr 2025', 'UC San Diego University Centers', 'Digital Web Marketing Assistant', 'Apr 2025 – Present', ['CMS web building', 'Web analytics', 'Event marketing', 'Content creation']],
  ['Sep 2025', 'UC San Diego Athletics', 'Lead Athletics Digital Marketing Intern', 'Sep 2025 – Present', ['Social strategy', 'Content creation', 'Copywriting', 'Analytics reporting']],
  ['May 2026', 'Adwave', 'Creative Strategist', 'May 2026 – Present', ['Branding', 'Campaign strategy', 'Creative communication']],
  ['Jun 2026', 'National Football League', 'Product Ops & Design Intern', 'Jun – Aug 2026', ['Product design', 'CMS web building', 'Analytics reporting']]
];
jobs.forEach((j, i) => {
  const b = document.createElement('button');
  b.innerHTML = `${j[0]}<br>${j[1]}`;
  b.onclick = () => {
    $$('.season button').forEach(o => o.setAttribute('aria-pressed', o === b));
    $('#stub').innerHTML = `<small>${j[3]} · ${j[1]}</small><h3>${j[2]}</h3><ul>${j[4].map(s => `<li>${s}</li>`).join('')}</ul>`;
  };
  $('#season').append(b);
  if (i === jobs.length - 1) b.click();
});

// Tabs
const pages = $$('.page');
let route = location.hash.slice(1);
function show() {
  const id = pages.some(p => p.id === route) ? route : 'home';
  pages.forEach(p => p.classList.toggle('on', p.id === id));
  $$('.links a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  // case studies drop the hero and get a back arrow in the side nav
  document.body.classList.toggle('study', !!$('.case.on'));
  scrollTo({ top: 0, behavior: 'instant' });
  replay($('.banner'), 'squash', booted);
  booted = true;
}
let booted = false;
function replay(el, name, go = true) {
  el.classList.remove('squash');
  if (!go) return;
  void el.offsetWidth;
  el.classList.add(name);
}
// switch pages in script, so links still work inside embedded previews
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !pages.some(p => p.id === a.hash.slice(1))) return;
  e.preventDefault();
  route = a.hash.slice(1);
  try { history.pushState(null, '', a.hash); } catch {}
  show();
});
addEventListener('popstate', () => { route = location.hash.slice(1); show(); });
show();


// Rotate the hero photos
const slides = $$('.slides img');
let slide = 0;
if (!calm) setInterval(() => {
  slides[slide].classList.remove('on');
  slide = (slide + 1) % slides.length;
  slides[slide].classList.add('on');
}, 3500);

// Light and dark mode
const root = document.documentElement, themeBtn = $('#theme');
const label = () => themeBtn.setAttribute('aria-label', `Switch to ${root.dataset.mode === 'dark' ? 'light' : 'dark'} mode`);
const swapMode = () => {
  const dark = root.dataset.mode !== 'dark';
  if (dark) root.dataset.mode = 'dark'; else delete root.dataset.mode;
  try { localStorage.setItem('lz-mode', dark ? 'dark' : 'light'); } catch {}
  label();
};
// sun leaves upward, moon drops in (and back), while the colours cross-fade
const orb = $('.orb');
const setSky = () => orb.classList.toggle('moon', root.dataset.mode === 'dark');
setSky();
requestAnimationFrame(() => requestAnimationFrame(() => orb.classList.add('ready')));
let fadeTimer;
themeBtn.onclick = () => {
  root.classList.add('fading');
  void root.offsetWidth;
  swapMode();
  setSky();
  clearTimeout(fadeTimer);
  fadeTimer = setTimeout(() => root.classList.remove('fading'), 800);
};
label();

// Stickers: drag them anywhere, or move with arrow keys
let top_ = 10;
$$('.stk').forEach(el => {
  let x = 0, y = 0, start;
  const put = (nx, ny) => { x = nx; y = ny; el.style.translate = `${x}px ${y}px`; };
  const side = () => { const r = el.getBoundingClientRect(), c = r.left + r.width / 2; el.dataset.side = c > innerWidth - 130 ? 'right' : c < 130 ? 'left' : ''; };
  el.addEventListener('pointerenter', side); el.addEventListener('focus', side); el.addEventListener('pointerup', side);
  el.onpointerdown = e => { side(); start = [e.clientX - x, e.clientY - y]; el.style.zIndex = ++top_; el.setPointerCapture(e.pointerId); el.classList.add('held'); };
  el.onpointermove = e => { if (start) { put(e.clientX - start[0], e.clientY - start[1]); side(); } };
  el.onpointerup = el.onpointercancel = () => { start = null; el.classList.remove('held'); };
  el.onkeydown = e => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (d) { e.preventDefault(); el.style.zIndex = ++top_; put(x + d[0], y + d[1]); }
  };
  el.reset = () => { put(0, 0); el.style.zIndex = ''; el.blur(); };
});
$('#restack').onclick = () => $$('.stk').forEach(el => el.reset());

// Doodle pad: drawing only happens inside the box
const ink = $('#ink'), pen = ink.getContext('2d'), erase = $('#erase');
let strokes = [], line = null;
const draw = () => {
  const d = devicePixelRatio || 1;
  ink.width = ink.clientWidth * d; ink.height = ink.clientHeight * d;
  pen.scale(d, d); pen.lineWidth = 4; pen.lineCap = pen.lineJoin = 'round';
  strokes.forEach(s => { pen.strokeStyle = s.c; pen.beginPath(); s.p.forEach(([a, b], i) => i ? pen.lineTo(a, b) : pen.moveTo(a, b)); pen.stroke(); });
};
new ResizeObserver(draw).observe(ink);
ink.addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault();
  ink.setPointerCapture(e.pointerId);
  line = { c: strokes.length % 2 ? '#7558c9' : '#4f7a57', p: [[e.offsetX, e.offsetY]] };
});
ink.addEventListener('pointermove', e => {
  if (!line) return;
  if (line.p.length === 1) { strokes.push(line); erase.hidden = false; }
  line.p.push([e.offsetX, e.offsetY]); draw();
});
ink.addEventListener('pointerup', () => line = null);
ink.addEventListener('pointercancel', () => line = null);
erase.onclick = () => { strokes = []; line = null; erase.hidden = true; draw(); };

// hero portrait: click to cycle photos
const me = document.querySelector('button.me');
if (me) {
  const img = me.querySelector('img'), total = 3;
  let n = 2; // opens on the headshot without the football
  for (let i = 1; i <= total; i++) new Image().src = `assets/me/${i}.webp`;
  me.addEventListener('click', () => {
    n = n % total + 1;
    img.src = `assets/me/${n}.webp`;
    img.classList.remove('pop'); void img.offsetWidth; img.classList.add('pop');
  });
}

// typing greeting: English and Chinese names on a loop
const typed = document.querySelector('.type');
if (typed && !calm) {
  const pre = typed.querySelector('.pre'), nm = typed.querySelector('.nm');
  const hi = "Hey! I'm ", nh = '你好！我是 ';
  const lines = [[hi, 'Leandro'], [hi, '鄭若文'], [nh, 'Leandro'], [nh, '鄭若文']];
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const chinese = c => /[\u3000-\u9fff\uff00-\uffef]/.test(c);
  const type = async (el, text) => {
    el.lang = chinese(text[0]) ? 'zh-Hant' : 'en';
    for (const c of text) { el.textContent += c; await wait(chinese(c) ? 220 : 95); }
  };
  const wipe = async el => {
    while (el.textContent) { el.textContent = Array.from(el.textContent).slice(0, -1).join(''); await wait(50); }
  };
  (async () => {
    let i = 0;
    for (;;) {
      await wait(1600);
      const [was] = lines[i];
      i = (i + 1) % lines.length;
      const [greet, name] = lines[i];
      await wipe(nm);
      if (greet !== was) { await wipe(pre); await wait(250); await type(pre, greet); }
      await type(nm, name);
    }
  })();
}

// case study contents: jump to a section, and mark the one being read
$$('.toc button').forEach(b => b.onclick = () =>
  document.getElementById(b.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
function spy() {
  const toc = $('.case.on .toc');
  if (!toc) return;
  const items = [...toc.children];
  let now = items.filter(b => document.getElementById(b.dataset.to).getBoundingClientRect().top < innerHeight * .4).pop() || items[0];
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = items.at(-1);
  items.forEach(b => b === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}
addEventListener('scroll', spy, { passive: true });
addEventListener('hashchange', spy);
addEventListener('click', () => requestAnimationFrame(spy));
spy();
