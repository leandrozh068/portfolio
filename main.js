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

// Previous / next case study, in home page order. A card links once its page exists.
const studies = [
  ['tritons', '23 programs, one feed', 'Social content for UC San Diego Athletics.'],
  ['nfl-flag', 'A countdown built to click', 'Event banners for the NFL Flag Championships.'],
  ['match-day', 'Match day on one page', 'A reusable web template for the United Soccer League.'],
  ['lock-screen', 'Scores on your lock screen', 'A live activity concept for scores and kickoff times.'],
  ['nfl-cms', 'Promo pages, kept in shape', 'Web and CMS updates on NFL.com.'],
  ['ucen', 'Less digging, more finding', 'A web redesign for UC San Diego University Centers.']
];
$$('.pager').forEach(nav => {
  const at = studies.findIndex(s => s[0] === nav.dataset.for);
  [[-1, 'pg-prev', '← Previous'], [1, 'pg-next', 'Next →']].forEach(([step, cls, word]) => {
    const s = studies[at + step];
    if (!s) return;
    const [id, title, desc] = s, ready = !!document.getElementById(id);
    const card = document.createElement(ready ? 'a' : 'div');
    card.className = `glass ${cls}`;
    if (ready) card.href = '#' + id;
    card.innerHTML = `<small>${word}${ready ? '' : ' · coming soon'}</small><b>${title}</b><span>${desc}</span>`;
    nav.append(card);
  });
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

// Fan cards: a name (typed or generated) plus an autograph. Saved in this browser until there is a server.
const sig = $('#sig'), sc = sig.getContext('2d'), gname = $('#gname'), wall = $('#wall');
const pick = a => a[Math.floor(Math.random() * a.length)];
const reroll = () => gname.value = `${pick(['Clutch', 'Courtside', 'Rookie', 'Overtime', 'Buzzer', 'Matchday', 'Bleacher', 'Golden'])} ${pick(['Falcon', 'Otter', 'Panda', 'Comet', 'Fox', 'Triton', 'Tiger', 'Koala'])}`;
let pen2 = null, signed = false;
const at = e => { const r = sig.getBoundingClientRect(); return [(e.clientX - r.left) * sig.width / r.width, (e.clientY - r.top) * sig.height / r.height]; };
const clearSig = () => { sc.clearRect(0, 0, sig.width, sig.height); signed = false; };
sig.onpointerdown = e => { pen2 = at(e); sig.setPointerCapture(e.pointerId); };
sig.onpointermove = e => {
  if (!pen2) return;
  const p = at(e);
  sc.lineWidth = 6; sc.lineCap = 'round'; sc.strokeStyle = '#1f2420';
  sc.beginPath(); sc.moveTo(...pen2); sc.lineTo(...p); sc.stroke();
  pen2 = p; signed = true;
};
sig.onpointerup = sig.onpointercancel = () => pen2 = null;
// Favorite team (names only, no logos) and card color. League lineups are for the 2026 / 2026-27 seasons.
const leagues = {
  'NBA': 'Atlanta Hawks,Boston Celtics,Brooklyn Nets,Charlotte Hornets,Chicago Bulls,Cleveland Cavaliers,Dallas Mavericks,Denver Nuggets,Detroit Pistons,Golden State Warriors,Houston Rockets,Indiana Pacers,LA Clippers,Los Angeles Lakers,Memphis Grizzlies,Miami Heat,Milwaukee Bucks,Minnesota Timberwolves,New Orleans Pelicans,New York Knicks,Oklahoma City Thunder,Orlando Magic,Philadelphia 76ers,Phoenix Suns,Portland Trail Blazers,Sacramento Kings,San Antonio Spurs,Toronto Raptors,Utah Jazz,Washington Wizards',
  'NFL': 'Arizona Cardinals,Atlanta Falcons,Baltimore Ravens,Buffalo Bills,Carolina Panthers,Chicago Bears,Cincinnati Bengals,Cleveland Browns,Dallas Cowboys,Denver Broncos,Detroit Lions,Green Bay Packers,Houston Texans,Indianapolis Colts,Jacksonville Jaguars,Kansas City Chiefs,Las Vegas Raiders,Los Angeles Chargers,Los Angeles Rams,Miami Dolphins,Minnesota Vikings,New England Patriots,New Orleans Saints,New York Giants,New York Jets,Philadelphia Eagles,Pittsburgh Steelers,San Francisco 49ers,Seattle Seahawks,Tampa Bay Buccaneers,Tennessee Titans,Washington Commanders',
  'MLS': 'Atlanta United,Austin FC,CF Montréal,Charlotte FC,Chicago Fire,Colorado Rapids,Columbus Crew,D.C. United,FC Cincinnati,FC Dallas,Houston Dynamo,Inter Miami,LA Galaxy,LAFC,Minnesota United,Nashville SC,New England Revolution,New York City FC,New York Red Bulls,Orlando City,Philadelphia Union,Portland Timbers,Real Salt Lake,San Diego FC,San Jose Earthquakes,Seattle Sounders,Sporting Kansas City,St. Louis City,Toronto FC,Vancouver Whitecaps',
  'NHL': 'Anaheim Ducks,Boston Bruins,Buffalo Sabres,Calgary Flames,Carolina Hurricanes,Chicago Blackhawks,Colorado Avalanche,Columbus Blue Jackets,Dallas Stars,Detroit Red Wings,Edmonton Oilers,Florida Panthers,Los Angeles Kings,Minnesota Wild,Montréal Canadiens,Nashville Predators,New Jersey Devils,New York Islanders,New York Rangers,Ottawa Senators,Philadelphia Flyers,Pittsburgh Penguins,San Jose Sharks,Seattle Kraken,St. Louis Blues,Tampa Bay Lightning,Toronto Maple Leafs,Utah Mammoth,Vancouver Canucks,Vegas Golden Knights,Washington Capitals,Winnipeg Jets',
  'MLB': 'Arizona Diamondbacks,Athletics,Atlanta Braves,Baltimore Orioles,Boston Red Sox,Chicago Cubs,Chicago White Sox,Cincinnati Reds,Cleveland Guardians,Colorado Rockies,Detroit Tigers,Houston Astros,Kansas City Royals,Los Angeles Angels,Los Angeles Dodgers,Miami Marlins,Milwaukee Brewers,Minnesota Twins,New York Mets,New York Yankees,Philadelphia Phillies,Pittsburgh Pirates,San Diego Padres,San Francisco Giants,Seattle Mariners,St. Louis Cardinals,Tampa Bay Rays,Texas Rangers,Toronto Blue Jays,Washington Nationals',
  'Premier League': 'Arsenal,Aston Villa,Bournemouth,Brentford,Brighton,Chelsea,Coventry City,Crystal Palace,Everton,Fulham,Hull City,Ipswich Town,Leeds United,Liverpool,Manchester City,Manchester United,Newcastle United,Nottingham Forest,Sunderland,Tottenham Hotspur',
  'F1': 'Alpine,Aston Martin,Audi,Cadillac,Ferrari,Haas,McLaren,Mercedes,Racing Bulls,Red Bull Racing,Williams'
};
const league = $('#league'), team = $('#team'), card = $('.sign .tcard');
Object.keys(leagues).forEach(n => league.add(new Option(n)));
const teamLine = () => $('#gteam').textContent = team.value || 'Free agent';
league.onchange = () => {
  const list = leagues[league.value];
  team.replaceChildren(new Option(list ? 'Choose a team' : 'Pick a league first', ''), ...(list ? list.split(',').map(t => new Option(t)) : []));
  team.disabled = !list;
  teamLine();
};
team.onchange = teamLine;
let color = '';
const tint = (el, c) => c ? el.style.setProperty('--c', c) : el.style.removeProperty('--c');
const choose = c => { color = c; tint(card, c); };
[['', 'Sage and lavender'], ['#1d3f8f', 'Royal blue'], ['#c8102e', 'Red'], ['#e8721c', 'Orange'], ['#f2b705', 'Gold'], ['#0f7a72', 'Teal'], ['#5b2a86', 'Purple'], ['#14141c', 'Black']].forEach(([c, n], i) => {
  const l = document.createElement('label');
  l.innerHTML = `<input type="radio" name="color" aria-label="${n}" ${i ? '' : 'checked'}><i style="background:${c || 'linear-gradient(135deg,#4f7a57,#9a86d3)'}"></i>`;
  l.firstChild.onchange = () => choose(c);
  $('#colors').append(l);
});
const custom = document.createElement('input');
custom.type = 'color'; custom.value = '#2a9df4'; custom.setAttribute('aria-label', 'Pick any color');
custom.oninput = () => { $$('#colors [type=radio]').forEach(o => o.checked = false); choose(custom.value); };
$('#colors').append(custom);
let fans = [];
try { fans = JSON.parse(localStorage.getItem('lz-fans')) || []; } catch {}
const num = n => `No. ${String(n).padStart(3, '0')}`;
const paint = () => {
  $('#gno').textContent = num(fans.length + 1);
  wall.replaceChildren(...fans.map((f, i) => {
    const d = card.cloneNode(true), img = new Image(), nm = document.createElement('p');
    img.src = f.sig; img.alt = `Autograph of ${f.name}`; nm.textContent = f.name; nm.className = 'tc-name';
    d.querySelector('canvas').replaceWith(img);
    d.querySelector('input').replaceWith(nm);
    const tl = d.querySelector('#gteam'); tl.removeAttribute('id'); tl.textContent = f.team || 'Free agent';
    tint(d, f.color);
    const no = d.querySelector('#gno'); no.removeAttribute('id'); no.textContent = num(f.no || fans.length - i);
    return d;
  }));
};
$('#reroll').onclick = reroll;
$('#wipe').onclick = clearSig;
$('#sign').onsubmit = e => {
  e.preventDefault();
  if (!signed) { $('#signmsg').textContent = 'Sign the card first.'; return; }
  const name = gname.value.trim();
  if (!name) { $('#signmsg').textContent = 'Add a name first.'; return; }
  fans = [{ name, team: team.value, color, sig: sig.toDataURL(), no: (fans[0]?.no || fans.length) + 1 }, ...fans].slice(0, 24);
  try { localStorage.setItem('lz-fans', JSON.stringify(fans)); } catch {}
  $('#signmsg').textContent = "Your card is in the binder (saved on this device only).";
  paint(); clearSig(); gname.value = '';
};
reroll(); paint();

// The roaming ball: rolls along the bottom, hops now and then, and changes sport when kicked.
const ball = $('#ball'), skin = ball.firstElementChild;
const seam = d => `<g fill="none" stroke="#1f2420" stroke-width="2">${d}</g>`;
const balls = [
  ['#f08a3c', seam('<path d="M20 2v36M2 20h36M7 7c9 7 9 19 0 26M33 7c-9 7-9 19 0 26"/>')],
  ['#fff', '<path fill="#1f2420" d="M20 12l8 6-3 9h-10l-3-9zM20 2l5 3-5 4-5-4zM37 15l1 8-5-2v-5zM3 15l4 1v5l-5 2zM11 35l2-5 5 2v6zM29 35l-7 3v-6l5-2z"/>'],
  ['#fbe6a2', seam('<path d="M20 20C20 8 28 4 32 7M20 20c11 3 13 12 9 15M20 20C10 27 3 22 3 17M12 4c9 3 17 9 20 18M35 29c-8 5-18 5-24-1M7 30C3 20 7 12 14 9"/>')],
  ['#fff', seam('<path stroke="#d8323f" d="M9 6c7 8 7 20 0 28M31 6c-7 8-7 20 0 28"/>')]
];
let bi = 0;
const dress = () => skin.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="${balls[bi][0]}" stroke="#1f2420" stroke-width="2"/>${balls[bi][1]}</svg>`;
dress();
let bx = 24, by = 0, vx = 55, vy = 0, turn = 0, then = 0;
ball.onclick = () => { bi = (bi + 1) % balls.length; dress(); vy = 520; vx = (Math.random() < .5 ? -1 : 1) * (120 + Math.random() * 160); };
const roll = now => {
  const dt = Math.min(.05, (now - then) / 1000 || 0); then = now;
  const max = document.documentElement.clientWidth - 40;
  bx += vx * dt; vy -= 1400 * dt; by += vy * dt;
  if (by <= 0) { by = 0; vy = Math.abs(vy) > 120 ? -vy * .55 : (Math.random() < dt / 5 ? 300 : 0); }
  if (bx < 0 || bx > max) { bx = Math.max(0, Math.min(max, bx)); vx = -vx; }
  if (Math.abs(vx) > 60) vx *= 1 - dt * .6;
  turn += vx * dt * 2.9;
  ball.style.translate = `${bx}px ${-by}px`; skin.style.rotate = `${turn}deg`;
  requestAnimationFrame(roll);
};
if (!calm) requestAnimationFrame(roll); else ball.style.translate = '24px 0';

// Wide screens: the fixed contents list rides up with the page so it never crosses into the footer.
const keepClear = () => {
  const toc = $('.case.on .toc');
  if (!toc) return;
  toc.style.translate = '';
  if (getComputedStyle(toc).position !== 'fixed') return;
  const over = toc.getBoundingClientRect().bottom + 24 - $('footer.foot').getBoundingClientRect().top;
  if (over > 0) toc.style.translate = `0 ${-over}px`;
};
addEventListener('scroll', keepClear, { passive: true });
addEventListener('resize', keepClear);

// Campaign views: an animated ticker that restarts from the recorded figure each time it comes into view. Not live data.
$$('[data-count]').forEach(el => {
  const start = +el.dataset.count;
  // each digit sits on its own wheel, which spins up to the new number
  let last = '';
  const spin = (slot, from, to) => {
    const steps = calm ? 0 : (to - from + 10) % 10;
    const wheel = document.createElement('span');
    for (let k = steps ? 0 : (to - from + 10) % 10; k <= (to - from + 10) % 10; k++) wheel.append(Object.assign(document.createElement('i'), { textContent: (from + k) % 10 }));
    slot.replaceChildren(wheel);
    if (steps) wheel.animate([{ translate: '0 0' }, { translate: `0 ${-steps * 1.1}em` }], { duration: 450 + steps * 40, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' });
  };
  const show = n => {
    const text = n.toLocaleString('en-US');
    if (text.length !== last.length) {
      el.innerHTML = [...text].map(c => `<span class="${c === ',' ? 'comma' : 'wheel'}" aria-hidden="true">${c === ',' ? c : ''}</span>`).join('');
      [...text].forEach((c, i) => { if (c !== ',') spin(el.children[i], +c, +c); });
    } else [...text].forEach((c, i) => { if (c !== last[i]) spin(el.children[i], +last[i], +c); });
    el.setAttribute('aria-label', text);
    last = text;
  };
  el.setAttribute('role', 'img');
  show(start);
  let timer = 0, n = start;
  new IntersectionObserver(([hit]) => {
    clearTimeout(timer);
    if (!hit.isIntersecting || calm) return;
    show(n = start);
    const tick = () => { show(n += 1 + Math.floor(Math.random() * 3)); timer = setTimeout(tick, 700 + Math.random() * 1100); };
    timer = setTimeout(tick, 900);
  }).observe(el);
});

// Swipeable carousels: touch scrolls natively, a mouse can drag, arrows sit on the picture.
$$('.swipe').forEach(box => {
  const track = box.querySelector('.track'), count = box.querySelector('.count'), total = track.children.length;
  const prev = box.querySelector('.prev'), next = box.querySelector('.next');
  const at = () => Math.round(track.scrollLeft / (track.clientWidth || 1));
  const go = i => track.scrollTo({ left: Math.max(0, Math.min(total - 1, i)) * track.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  track.onscroll = () => { const i = at(); count.textContent = `${i + 1}/${total}`; prev.hidden = i === 0; next.hidden = i === total - 1; };
  prev.onclick = () => go(at() - 1);
  next.onclick = () => go(at() + 1);
  track.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(at() + d); } };
  let from = null;
  track.onpointerdown = e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    e.preventDefault();
    from = { x: e.clientX, left: track.scrollLeft, i: at() };
    track.setPointerCapture(e.pointerId);
    track.classList.add('dragging');
  };
  track.onpointermove = e => { if (from) track.scrollLeft = from.left + from.x - e.clientX; };
  track.onpointerup = track.onpointercancel = e => {
    if (!from) return;
    const moved = from.x - e.clientX;
    track.classList.remove('dragging');
    go(from.i + (Math.abs(moved) > 40 ? Math.sign(moved) : 0));
    from = null;
  };
});

// Post frames: likes, comments and reposts are a demo that stays on this page. Share uses the real post link.
$$('.ig').forEach(post => {
  const q = s => post.querySelector(s), note = q('.ig-note'), form = q('.ig-form'), input = form.querySelector('input');
  let fade;
  const say = (t, ms) => { note.textContent = t; clearTimeout(fade); if (ms) fade = setTimeout(() => note.textContent = '', ms); };
  const toggle = (b, on = b.getAttribute('aria-pressed') !== 'true') => b.setAttribute('aria-pressed', on);
  // motion modelled on the app: the heart jumps up and drops back, the arrows swing upright, the plane flies off
  const move = (el, frames, ms) => { if (!calm) el.animate(frames, { duration: ms, easing: 'ease-out' }); };
  const floater = (host, cls, html, frames, ms) => {
    if (calm) return;
    const f = document.createElement('span');
    f.className = cls; f.setAttribute('aria-hidden', 'true'); f.innerHTML = html; host.append(f);
    f.animate(frames, { duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }).onfinish = () => f.remove();
  };
  const heart = '<svg viewBox="0 0 24 24"><path d="M12 20.5C5 15.5 3 12 3 8.8 3 6 5.1 4 7.6 4c1.900 0 3.400 1 4.400 2.600C13 5 14.500 4 16.400 4 18.900 4 21 6 21 8.800c0 3.200-2 6.700-9 11.700z"/></svg>';
  const like = on => {
    const b = q('.like'), was = b.getAttribute('aria-pressed') === 'true';
    toggle(b, on);
    if (!on || was) return;
    move(b.firstElementChild, [{ scale: 1 }, { scale: .6, offset: .2 }, { scale: .6, offset: .65 }, { scale: 1.2, offset: .85 }, { scale: 1 }], 650);
    floater(b, 'pop-heart', heart, [{ translate: '0 0', scale: .6, opacity: 0 }, { translate: '0 -34px', scale: 1.35, opacity: 1, offset: .4 }, { translate: '0 -30px', scale: 1.25, opacity: 1, offset: .6 }, { translate: '0 0', scale: 1, opacity: 1 }], 600);
  };
  q('.like').onclick = () => like(q('.like').getAttribute('aria-pressed') !== 'true');
  q('.again').onclick = () => {
    const b = q('.again');
    toggle(b);
    const on = b.getAttribute('aria-pressed') === 'true';
    move(b.querySelector('.spin'), [{ rotate: on ? '-90deg' : '90deg' }, { rotate: '0deg' }], 320);
    if (!on) return;
    move(b.querySelector('.tick'), [{ scale: 0 }, { scale: 0, offset: .3 }, { scale: 1.4, offset: .75 }, { scale: 1 }], 420);
  };
  // captions show two lines, then "… more", like the app
  const cap = q('.ig-cap'), full = cap.innerHTML;
  let open = false, width = 0;
  const clip = keep => {
    cap.innerHTML = full;
    const walk = document.createTreeWalker(cap, NodeFilter.SHOW_ALL), nodes = [];
    while (walk.nextNode()) if (walk.currentNode.nodeType === 3 || walk.currentNode.nodeName === 'BR') nodes.push(walk.currentNode);
    let left = keep;
    nodes.forEach(n => {
      const chars = n.nodeType === 3 ? Array.from(n.textContent) : [''];
      if (left <= 0) n.remove();
      else if (n.nodeType === 3 && chars.length > left) n.textContent = chars.slice(0, left).join('').trimEnd();
      left -= chars.length;
    });
    cap.querySelectorAll('a').forEach(a => { if (!a.textContent) a.remove(); });
    while (cap.lastChild && (cap.lastChild.nodeName === 'BR' || !cap.lastChild.textContent.trim())) cap.lastChild.remove();
    const more = document.createElement('button');
    more.type = 'button'; more.className = 'cap-more'; more.textContent = '… more';
    more.onclick = () => { open = true; cap.innerHTML = full; };
    cap.append(more);
  };
  const fit = () => {
    cap.innerHTML = full;
    const css = getComputedStyle(cap);
    const max = parseFloat(css.lineHeight) * 2 + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + 2;
    if (cap.offsetHeight <= max) return;
    let lo = 0, hi = Array.from(cap.textContent).length + cap.querySelectorAll('br').length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      clip(mid);
      if (cap.offsetHeight <= max) lo = mid; else hi = mid - 1;
    }
    clip(lo);
  };
  // also runs when the page is first shown, since a hidden caption has no size to measure
  new ResizeObserver(() => {
    if (!open && post.clientWidth && post.clientWidth !== width) { width = post.clientWidth; fit(); }
  }).observe(post);
  document.fonts?.ready.then(() => { if (!open && post.clientWidth) fit(); });
  q('.talk').onclick = () => { form.hidden = !form.hidden; q('.talk').setAttribute('aria-expanded', !form.hidden); if (!form.hidden) input.focus(); };
  form.onsubmit = e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const li = document.createElement('li'), who = document.createElement('b');
    who.textContent = 'you '; li.append(who, text);
    q('.ig-comments').append(li); input.value = '';
    q('.ig-comments').scrollTop = q('.ig-comments').scrollHeight;
  };
  q('.send').onclick = async () => {
    move(q('.send svg'), [{ rotate: '0deg' }, { rotate: '-18deg' }, { rotate: '12deg' }, { rotate: '0deg' }], 350);
    const url = post.dataset.url;
    let ok = true;
    try { await navigator.clipboard.writeText(url); }
    catch {
      // older route, for places that block the clipboard API
      const t = document.createElement('textarea');
      t.value = url; document.body.append(t); t.select();
      ok = document.execCommand('copy'); t.remove();
    }
    say(ok ? 'Link copied!' : url, ok ? 2000 : 0);
  };
  q('.swipe, .reel')?.addEventListener('dblclick', e => {
    if (!e.target.closest('.track, video')) return;
    like(true);
    floater(q('.swipe, .reel'), 'big-heart', heart, [{ scale: 0, opacity: 0 }, { scale: 1.15, opacity: 1, offset: .25 }, { scale: 1, opacity: 1, offset: .7 }, { scale: 1, opacity: 0, translate: '0 -60px' }], 900);
  });
  // videos: tap to play or pause, one at a time, paused once out of sight
  const reel = q('.reel');
  if (reel) {
    const v = reel.querySelector('video'), bar = reel.querySelector('.seek'), mute = reel.querySelector('.sound');
    const flip = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
    v.onclick = flip;
    reel.querySelector('.play').onclick = flip;
    mute.onclick = () => { v.muted = !v.muted; reel.classList.toggle('muted', v.muted); mute.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute'); };
    v.onplay = () => { document.querySelectorAll('.reel video').forEach(o => { if (o !== v) o.pause(); }); reel.classList.add('on'); };
    v.onpause = () => reel.classList.remove('on');
    v.ontimeupdate = () => bar.firstElementChild.style.width = `${v.currentTime / v.duration * 100 || 0}%`;
    bar.onclick = e => { const r = bar.getBoundingClientRect(); if (v.duration) v.currentTime = (e.clientX - r.left) / r.width * v.duration; };
    new IntersectionObserver(([x]) => { if (!x.isIntersecting) v.pause(); }, { threshold: .25 }).observe(reel);
  }
  // page dots under the slides, five at most, smaller toward the edges
  const track = q('.track');
  if (track) {
    const dots = q('.ig-dots'), total = track.children.length;
    for (let i = 0; i < total; i++) dots.append(document.createElement('i'));
    const paint = () => {
      const at = Math.round(track.scrollLeft / (track.clientWidth || 1)), first = Math.max(0, Math.min(total - 5, at - 2));
      [...dots.children].forEach((d, i) => {
        const shown = i >= first && i < first + 5, edge = (i === first && first > 0) || (i === first + 4 && first + 5 < total);
        d.hidden = !shown; d.className = i === at ? 'on' : edge ? 'small' : '';
      });
    };
    track.addEventListener('scroll', paint, { passive: true });
    paint();
  }
});

// click a campaign graphic to see it large; arrows step through the set
const viewer = document.getElementById('viewer'), all = [...document.querySelectorAll('.gfx button')];
let shots = all, shot = 0;
const view = i => {
  shot = (i + shots.length) % shots.length;
  const from = shots[shot].querySelector('img'), to = viewer.querySelector('img');
  to.src = from.src; to.alt = from.alt;
};
// arrows stay within the case study that was clicked
all.forEach(b => b.onclick = () => { shots = all.filter(o => o.closest('.page') === b.closest('.page')); view(shots.indexOf(b)); viewer.showModal(); });
viewer.querySelector('.v-close').onclick = () => viewer.close();
viewer.querySelector('.v-prev').onclick = () => view(shot - 1);
viewer.querySelector('.v-next').onclick = () => view(shot + 1);
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
viewer.onkeydown = e => { if (e.key === 'ArrowLeft') view(shot - 1); if (e.key === 'ArrowRight') view(shot + 1); };
addEventListener('hashchange', () => viewer.close());

// muted cover loops play only while on screen; with reduced motion they stay on their still frame
document.querySelectorAll('video.loopv').forEach(v => {
  v.muted = true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new IntersectionObserver(([x]) => { if (x.isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe(v);
});

