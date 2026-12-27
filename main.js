const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Home and away kits
function setKit(kit) {
  document.body.classList.toggle('away', kit === 'away');
  $$('[data-home]').forEach(el => el.innerHTML = el.dataset[kit]);
  $$('[data-kit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kit === kit));
  // lead with the work that fits the kit
  $$('.cards').forEach(g => {
    const list = [...g.children].sort((a, b) => (a.dataset.type !== kit) - (b.dataset.type !== kit) || a.dataset.i - b.dataset.i);
    list.forEach((a, n) => { a.style.order = n; if (g.classList.contains('top')) a.style.display = n < 3 ? 'block' : 'none'; });
  });
}
$$('.cards').forEach(g => [...g.children].forEach((a, i) => a.dataset.i = i));
$$('[data-kit]').forEach(b => b.onclick = () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  if (calm) return setKit(b.dataset.kit);
  const w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
  setTimeout(() => setKit(b.dataset.kit), 380);
});
setKit('home');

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
const colors = ['#e8502f', '#1488cc', '#6b46e5', '#2f7d55', '#e0a800'];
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
  ['Sep 2025', 'UC San Diego Athletics', 'Lead Digital Marketing Intern', 'Sep 2025 – Present', ['Social strategy', 'Content creation', 'Copywriting', 'Analytics reporting']],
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
function show() {
  const id = pages.some(p => p.id === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  pages.forEach(p => p.classList.toggle('on', p.id === id));
  $$('.links a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', show);
show();

// Crowd art (placeholder until real photos are added)
function paint(canvas, hero) {
  const w = canvas.width = hero ? 1200 : 900, h = canvas.height = hero ? 440 : 1000;
  const x = canvas.getContext('2d'), css = getComputedStyle(document.body);
  const cols = ['--pop', '--c2', '--c3'].map(v => css.getPropertyValue(v).trim());
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, hero ? '#232a55' : css.getPropertyValue('--bg')); g.addColorStop(1, hero ? cols[1] : cols[2]);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const skin = ['#f1c7a3', '#c98d62', '#8d5a3b', '#5a3825', '#e8ad85'];
  for (let y = hero ? 130 : 160, row = 0; y < h + 40; y += hero ? 30 : 46, row++) {
    const size = (hero ? 8 : 14) + row * (hero ? 1.4 : .8);
    for (let px = r() * size; px < w; px += size * 2.1) {
      const py = y + r() * size, c = r() < .75 ? cols[r() * 3 | 0] : '#ffffff';
      x.strokeStyle = x.fillStyle = c; x.lineWidth = size * .42; x.lineCap = 'round';
      if (r() < .22) { x.beginPath(); x.moveTo(px - size * .7, py + size); x.lineTo(px - size * 1.2, py - size * 1.3); x.moveTo(px + size * .7, py + size); x.lineTo(px + size * 1.2, py - size * 1.3); x.stroke(); }
      x.beginPath(); x.ellipse(px, py + size * 1.6, size, size * 1.4, 0, 0, 7); x.fill();
      x.fillStyle = skin[r() * 5 | 0]; x.beginPath(); x.arc(px, py, size * .62, 0, 7); x.fill();
    }
  }
  for (let i = 0; i < (hero ? 70 : 90); i++) { x.fillStyle = i % 3 ? '#fff' : cols[i % 3]; x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 6); x.fillRect(0, 0, 9, 4); x.restore(); }
}
const repaint = () => { paint($('#crowd'), false); paint($('#stands'), true); };
function setLook(look) {
  document.documentElement.dataset.look = look;
  $$('.looks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.look === look));
  try { localStorage.setItem('look', look); } catch {}
  repaint();
}
$$('.looks button').forEach(b => b.onclick = () => setLook(b.dataset.look));
$$('[data-kit]').forEach(b => b.addEventListener('click', () => setTimeout(repaint, 450)));
let saved; try { saved = localStorage.getItem('look'); } catch {}
setLook(['sunday', 'arena', 'press'].includes(saved) ? saved : 'sunday');

// Draggable stickers
$$('.sticker').forEach(el => {
  let sx, sy, dx = 0, dy = 0;
  el.onpointerdown = e => { sx = e.clientX - dx; sy = e.clientY - dy; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (el.hasPointerCapture(e.pointerId)) { dx = e.clientX - sx; dy = e.clientY - sy; el.style.translate = `${dx}px ${dy}px`; } };
});
