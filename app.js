'use strict';
/* ---------- Event content: edit names, teams and times here ---------- */
const EVENT = {   // the visible date and venue text is in index-v1.html
  name: 'Interpersonal skill development session', by: 'Team Lumiere', venue: 'Central Auditorium',
  midnight: Date.parse('2027-01-05T00:00:00+05:30')
};

const PEOPLE = {
  gnapika: 'Gnapika', kavya: 'Kavya', yashashwin: 'Yashaswini', aiswarya: 'Aiswarya',
  manas: 'Manas', madhumita: 'Madhumita', harshitha: 'Harshitha', 'sasi-poornima': 'Sasi Poornima',
  nitish: 'Nitish', 'ram-charan': 'Ramcharan', 'prem-kumar': 'Prem Kumar', 'vidhi-patel': 'Vidhi Patel',
  manvith: 'Manvith', akshaya: 'Akshaya', udayani: 'Udayani', samyukta: 'Samyukta', parinaya: 'Parinaya',
  'mohit-patel': 'Mohit Patel', kashyap: 'Kashyap', pradeep: 'Pradeep', varshini: 'Varshini'
};
// Each key above is also the photo name: img/<key>.webp and img/<key>-s.webp

const TEAMS = [
  { id: 'host',   name: 'Hosting',                 who: ['gnapika', 'kavya'] },
  { id: 'news',   name: 'News',                    who: ['yashashwin', 'aiswarya'] },
  { id: 'gpres',  name: 'General presentation',    who: ['manas', 'madhumita'] },
  { id: 'bact',   name: 'Business activity',       who: ['ram-charan', 'prem-kumar'] },
  { id: 'gquiz',  name: 'General quiz',            who: ['harshitha', 'sasi-poornima', 'nitish'] },
  { id: 'bquiz',  name: 'Business quiz',           who: ['samyukta', 'gnapika', 'parinaya'] },
  { id: 'budget', name: 'Budgeting',               who: ['harshitha', 'sasi-poornima', 'varshini'] },
  { id: 'bpres',  name: 'Business presentation',   who: ['vidhi-patel', 'manvith'] },
  { id: 'bpres2', name: 'Business presentation 2', who: ['akshaya', 'udayani'] },
  { id: 'fun',    name: 'Fun activity',            who: ['mohit-patel', 'kashyap'] },
  { id: 'tech',   name: 'Technical',               who: ['pradeep', 'varshini'] }
];

// Times are 24-hour. team = who is on stage; hosts = show the hosts.
const DAY = [
  { at: '10:00', to: '10:10', name: 'Prayer and addressing',   hosts: true },
  { at: '10:10', to: '10:35', name: 'News and add-ons', team: 'news' },
  { at: '10:35', to: '11:00', name: 'General presentation', team: 'gpres' },
  { at: '11:00', to: '11:30', name: 'General quiz',   team: 'gquiz' },
  { at: '11:30', to: '12:00', name: 'Business activity',  team: 'bact' },
  { at: '12:00', to: '12:30', name: 'Business presentation', team: 'bpres' },
  { at: '12:30', to: '13:30', name: 'Lunch',   art: 'lunch' },
  { at: '13:30', to: '14:10', name: 'Presentation: case studies',  team: 'bpres2' },
  { at: '14:10', to: '14:40', name: 'Business quiz', team: 'bquiz' },
  { at: '14:40', to: '15:10', name: 'Fun activity', team: 'fun', party: true },
  { at: '15:10', to: '15:20', name: 'Break',   art: 'break' },
  { at: '15:20', to: '16:00', name: 'Vote of thanks and gifts', hosts: true, party: true }
];

/* Lines for the clapperboard. Add your own here. */
const LINES = [
  'Tell them about a teacher who changed how you think',
  'What do people get wrong about you at first?',
  'Describe your best friend without using their name',
  'What is one thing you want to be better at by June?',
  'Tell them about a time you changed your mind',
  'What makes you feel properly listened to?',
  'Find three things you have in common',
  'What is a small thing that always makes your day?',
  'Tell them about something you failed at and still laugh about',
  'Give them one honest compliment',
  'What would you do with a free Tuesday and no phone?',
  'Say hello in every language you both know',
  'Who do you call first with good news, and why?',
  'Tell them a story using only gestures. They guess it'
];

/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const ids = Object.keys(PEOPLE);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const show = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
const teamOf = id => TEAMS.find(t => t.id === id);
const slotOf = id => DAY.findIndex(d => d.team === id);
const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// A photo that fails on a weak connection gets two more tries
addEventListener('error', e => {
  const im = e.target;
  if (im.tagName !== 'IMG' || (im.tries = (im.tries || 0) + 1) > 2) return;
  const src = im.getAttribute('src').split('?')[0];
  setTimeout(() => { if (im.getAttribute('src').split('?')[0] === src) im.src = `${src}?r=${im.tries}`; }, 500 * im.tries);
}, true);

/* ---------- LUMIERE in light bulbs. The pointer paints with light ---------- */
const sign = $('#bulbs'), sx = sign.getContext('2d');
let bulbs = [], pitch = 10, BW = 0, BH = 0, rings = [], bulbsOn = false, litAt = 0, pen = null;
let glow = null, glass = null;
function sprite(size, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = size / 2, f = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([p, col]) => f.addColorStop(p, col));
  g.fillStyle = f; g.fillRect(0, 0, size, size);
  return c;
}
function wireSign() {
  BW = sign.clientWidth; BH = sign.clientHeight;
  const dpr = Math.min(2, devicePixelRatio || 1);
  sign.width = BW * dpr; sign.height = BH * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pitch = clamp(BW / 108, 4.6, 15);
  const cols = Math.floor(BW / pitch), rows = Math.floor(BH / pitch), k = 6;
  const m = document.createElement('canvas'); m.width = cols * k; m.height = rows * k;
  const g = m.getContext('2d', { willReadFrequently: true });
  g.font = "200px 'League Gothic', Impact, sans-serif"; g.letterSpacing = '9px';
  const t = g.measureText('LUMIERE'), h = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent;
  g.scale((m.width - 2 * k) / (t.width - 9), (m.height - 3 * k) / h);
  g.fillText('LUMIERE', k * t.width / m.width, t.actualBoundingBoxAscent + 1.5 * k * h / m.height);
  const px = g.getImageData(0, 0, m.width, m.height).data;
  bulbs = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let a = 0;
    for (let v = 1; v < k; v += 2) for (let u = 1; u < k; u += 2) a += px[((y * k + v) * m.width + x * k + u) * 4 + 3];
    if (a / 9 > 118) bulbs.push({ x: (x + .5) * pitch + (BW - cols * pitch) / 2, y: (y + .5) * pitch, heat: 0, wake: Math.random() * 900 + x / cols * 700, n: Math.random() });
  }
  glow = sprite(64, [[0, 'rgba(255,214,120,.62)'], [.35, 'rgba(255,190,90,.22)'], [1, 'rgba(255,170,70,0)']]);
  glass = sprite(32, [[0, '#fffdf2'], [.45, '#ffeeb8'], [.78, '#ffd169'], [.92, 'rgba(255,190,80,.5)'], [1, 'rgba(255,180,70,0)']]);
  drawSign(performance.now());
}
function drawSign(t) {
  sx.clearRect(0, 0, BW, BH);
  sx.fillStyle = '#3f0815';
  for (const b of bulbs) { sx.beginPath(); sx.arc(b.x, b.y, pitch * .44, 0, 7); sx.fill(); }
  const sweep = (t / 2600 % 1.7) * BW * 1.2 - BW * .2;
  rings = rings.filter(r => t - r.t < 1600);
  for (const b of bulbs) {
    const since = calm.matches ? 1e4 : t - litAt - b.wake;
    if (since < 0) continue;
    let v = since < 260 ? (Math.sin(since / 14 + b.n * 9) > 0 ? 1 : .15) : .86;
    if (!calm.matches) {
      v += .3 * Math.exp(-(((b.x + b.y * .5 - sweep) / (BW * .06)) ** 2)) + .07 * Math.sin(t / 300 + b.n * 40);
      if (pen) b.heat = Math.max(b.heat, Math.exp(-((b.x - pen.x) ** 2 + (b.y - pen.y) ** 2) / (pitch * 5.5) ** 2));
      for (const r of rings) { const d = Math.hypot(b.x - r.x, b.y - r.y) - (t - r.t) * BW / 1300; b.heat = Math.max(b.heat, Math.exp(-((d / (pitch * 3)) ** 2))); }
      b.heat *= .966;
    }
    v = clamp(v, .1, 1);
    const s = pitch * (1.02 + b.heat * .5), g = pitch * (2.7 + b.heat * 4);
    sx.globalAlpha = clamp(v * .8 + b.heat * .5, 0, 1);
    sx.drawImage(glow, b.x - g / 2, b.y - g / 2, g, g);
    sx.globalAlpha = clamp(v + b.heat, 0, 1);
    sx.drawImage(glass, b.x - s / 2, b.y - s / 2, s, s);
  }
  sx.globalAlpha = 1;
}
function runSign(t) {
  if (!bulbsOn || calm.matches) return;
  drawSign(t); requestAnimationFrame(runSign);
}
new IntersectionObserver(([e]) => {
  const was = bulbsOn; bulbsOn = e.isIntersecting;
  if (bulbsOn && !was) requestAnimationFrame(runSign);
}).observe(sign);
const at = e => { const r = sign.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
sign.addEventListener('pointermove', e => { pen = at(e); });
['pointerleave', 'pointercancel', 'pointerup'].forEach(n => sign.addEventListener(n, e => { if (n === 'pointerleave' || e.pointerType !== 'mouse') pen = null; }));
sign.addEventListener('pointerdown', e => rings.push({ ...at(e), t: performance.now() }));

/* Letters on the marquee board come loose when touched */
let nth = 0;
document.querySelectorAll('[data-board]').forEach(row => {
  const words = row.textContent.split(' ');
  row.innerHTML = `<span class="vh">${row.textContent.replace(' |', ',')}</span>` + words.map(w => w === '|' ? '<em></em>' : `<span aria-hidden="true">${[...w].map(l => `<i style="--r:${((nth * 37 % 7) - 3) * .45}deg;--w:${nth++ * 14}ms">${l}</i>`).join('')}</span>`).join('');
  row.addEventListener('pointerover', e => { if (e.target.tagName === 'I' && !calm.matches) e.target.classList.add('loose'); });
  row.addEventListener('animationend', e => { e.target.classList.add('set'); e.target.classList.remove('loose'); });
});

/* ---------- The story: words light up as they are read ---------- */
const lines = $('#lines');
lines.querySelectorAll('p').forEach(p => { p.innerHTML = p.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); });
const words = [...lines.querySelectorAll('span')];
let lamp = -1;
function lightWords() {
  const r = lines.getBoundingClientRect();
  const p = calm.matches ? 1 : clamp((innerHeight * .92 - r.top) / (r.height + innerHeight * .1), 0, 1);
  const n = Math.round(p * words.length);
  if (n === lamp) return;
  lamp = n;
  words.forEach((w, i) => w.classList.toggle('on', i < n));
}

/* ---------- Ticket: the picture on the page is the file you save ---------- */
const art = $('#t-art'), ax = art.getContext('2d'), nameIn = $('#t-name');
let upright = null;
function drawTicket() {
  const tall = innerWidth <= 900, W = tall ? 900 : 1600, H = tall ? 1300 : 760, cut = tall ? 1010 : 1190;
  if (upright !== tall) { art.width = W; art.height = H; upright = tall; }
  const g = ax, disp = "'League Gothic', Impact, sans-serif", body = "'Instrument Sans', Arial, sans-serif";
  const fit = (s, size, max, font = disp, w = '') => { do g.font = `${w} ${size}px ${font}`; while (g.measureText(s).width > max && (size -= 2) > 20); return size; };
  g.clearRect(0, 0, W, H); g.save();
  g.fillStyle = '#ffe3a0'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffd98a';                       // light rays from the lens
  const lx = tall ? W / 2 : 120, ly = tall ? 60 : H;
  for (let i = 0; i < 36; i += 2) { g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 2200, i * Math.PI / 18, (i + 1) * Math.PI / 18); g.fill(); }
  g.fillStyle = '#74112a'; if (tall) g.fillRect(0, cut, W, H); else g.fillRect(cut, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const edge = tall ? W : H, n = tall ? 18 : 15;
  for (let i = 0; i <= n; i++) { const p = i * edge / n; if (tall) { hole(p, 0, 14); hole(p, H, 14); } else { hole(0, p, 14); hole(W, p, 14); } }
  if (tall) { hole(0, cut, 40); hole(W, cut, 40); } else { hole(cut, 0, 40); hole(cut, H, 40); }
  for (let p = 66; p < edge - 50; p += 28) tall ? hole(p, cut, 5) : hole(cut, p, 5);
  g.globalCompositeOperation = 'source-over';
  const who = nameIn.value.trim() || 'Your name', L = tall ? 64 : 84, max = (tall ? W : cut) - 2 * L;
  g.fillStyle = '#1a080d'; g.textBaseline = 'alphabetic';
  g.font = `650 ${tall ? 38 : 36}px ${body}`; g.fillText('Team Lumiere presents', L, tall ? 116 : 112);
  let y = tall ? 116 : 112;
  (tall ? ['INTERPERSONAL', 'SKILL DEVELOPMENT', 'SESSION'] : ['INTERPERSONAL SKILL', 'DEVELOPMENT SESSION']).forEach(s => { fit(s, tall ? 142 : 148, max); y += tall ? 132 : 138; g.fillText(s, L, y); });
  g.fillStyle = '#a3142f'; const size = fit(who, tall ? 190 : 190, max);
  y += tall ? 210 : 188; g.fillText(who, L, y - (190 - size) * .3);
  g.fillStyle = '#1a080d'; g.fillRect(L, y + 26, max, 4);
  g.font = `650 ${tall ? 38 : 36}px ${body}`;
  if (tall) { g.fillText('Tuesday 5 January 2027', L, y + 88); g.fillText('10:00 to 4:00, Central Auditorium', L, y + 140); }
  else g.fillText('Tuesday 5 January 2027, 10:00 to 4:00, Central Auditorium', L, y + 88, max);
  g.fillStyle = '#ffe3a0'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.translate(tall ? W / 2 : (cut + W) / 2, tall ? (cut + H) / 2 + 8 : H / 2); if (!tall) g.rotate(-Math.PI / 2);
  fit('ADMIT ONE', 260, tall ? W - 150 : H - 130); g.fillText('ADMIT ONE', 0, 0);
  g.restore();
  art.setAttribute('aria-label', `Ticket for ${who}: Interpersonal skill development session, Tuesday 5 January 2027, 10:00 to 4:00, Central Auditorium`);
}
try { nameIn.value = localStorage.getItem('ticket-name') || ''; } catch {}
nameIn.addEventListener('input', () => { drawTicket(); try { localStorage.setItem('ticket-name', nameIn.value); } catch {} });
$('#t-save').addEventListener('click', () => {
  if (!nameIn.value.trim()) { nameIn.focus(); nameIn.placeholder = 'Type your name first'; return; }
  art.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'team-lumiere-ticket.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  replay(art, 'rip'); confetti();
});
const hold = $('.t-hold');
hold.addEventListener('pointermove', e => {
  if (calm.matches) return;
  const r = hold.getBoundingClientRect();
  art.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 26 + 'deg');
  art.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 22 + 'deg');
});
hold.addEventListener('pointerleave', () => { art.style.setProperty('--ry', '0deg'); art.style.setProperty('--rx', '0deg'); });

/* ---------- Film strips ---------- */
const reel = $('#cast'), pin = $('.pin'), films = [$('#film-a'), $('#film-b')];
const scene = t => {
  const s = slotOf(t.id), at = s >= 0 ? show(mins(DAY[s].at)) : '';
  return `<article class="scene${t.who.length === 3 ? ' three' : ''}"><div class="plate-t"><h3>${t.name}</h3>${at ? `<button type="button" data-slot="${s}" aria-label="${t.name}, ${at}, see in the programme">${at}</button>` : '<span>All day</span>'}</div>${
    t.who.map(id => `<button class="face" type="button" data-id="${id}"><img src="img/${id}.webp" alt="" width="640" height="800" loading="lazy"><b>${PEOPLE[id]}</b></button>`).join('')}</article>`;
};
const order = ['host', 'news', 'gpres', 'gquiz', 'bact', 'bpres', 'bpres2', 'bquiz', 'fun', 'tech', 'budget'].map(teamOf);
films[0].innerHTML = order.slice(0, 6).map(scene).join('');
films[1].innerHTML = order.slice(6).map(scene).join('');
const scenes = [...reel.querySelectorAll('.scene')];
let travel = [0, 0];
const strips = () => innerWidth > 900 && !calm.matches;
function layReel() {
  reel.classList.toggle('swipe', calm.matches && innerWidth > 900);
  travel = films.map(f => Math.max(0, f.offsetWidth - innerWidth));
  reel.style.height = strips() ? pin.offsetHeight + Math.max(...travel) * .75 + 'px' : '';
  rollReel();
}
function rollReel() {
  const r = reel.getBoundingClientRect();
  if (r.bottom < -200 || r.top > innerHeight + 200) return;
  if (strips()) {
    const p = clamp((56 - r.top) / (r.height - pin.offsetHeight), 0, 1);
    films[0].style.transform = `translateX(${-p * travel[0]}px)`;
    films[1].style.transform = `translateX(${-(1 - p) * travel[1]}px)`;
  }
  const wide = innerWidth > 900, mid = wide ? innerWidth / 2 : innerHeight / 2;
  const near = scenes.map(s => { const b = s.getBoundingClientRect(); return Math.max(0, (wide ? b.left : b.top) - mid, mid - (wide ? b.right : b.bottom)); });
  scenes.forEach((s, i) => s.classList.toggle('lit', near[i] < (wide ? innerWidth * .16 : innerHeight * .12)));
}
reel.addEventListener('focusin', e => {   // keep the focused frame on screen while tabbing
  if (!strips() || !e.target.matches(':focus-visible')) return;
  const f = e.target.closest('.film'), i = films.indexOf(f);
  if (i < 0) return;
  pin.scrollLeft = 0;
  const x = e.target.getBoundingClientRect().left - f.getBoundingClientRect().left + e.target.offsetWidth / 2;
  const q = clamp((x - innerWidth / 2) / travel[i], 0, 1), p = i ? 1 - q : q;
  scrollTo({ top: reel.offsetTop - 56 + p * (reel.offsetHeight - pin.offsetHeight), behavior: 'instant' });
});
reel.addEventListener('click', e => {
  const f = e.target.closest('.face'), s = e.target.closest('[data-slot]');
  if (f) openCard(f.dataset.id);
  if (s) goToSlot(+s.dataset.slot);
});

/* ---------- Character posters ---------- */
const card = $('#card');
let cardId = ids[0];
function fillCard(id) {
  cardId = id;
  $('#c-img').src = `img/${id}.webp`;
  $('#c-img').alt = `Portrait of ${PEOPLE[id]}`;
  $('#c-name').textContent = PEOPLE[id];
  $('#c-roles').innerHTML = TEAMS.filter(t => t.who.includes(id)).map(t => {
    const s = slotOf(t.id), d = DAY[s];
    return `<li>${d ? `<button type="button" data-slot="${s}">${t.name}, ${show(mins(d.at))} to ${show(mins(d.to))}</button>` : `${t.name}, all day`}</li>`;
  }).join('');
}
function openCard(id) { fillCard(id); if (!card.open) card.showModal(); }
const turnCard = n => fillCard(ids[(ids.indexOf(cardId) + n + ids.length) % ids.length]);
$('#c-prev').addEventListener('click', () => turnCard(-1));
$('#c-next').addEventListener('click', () => turnCard(1));
$('#c-close').addEventListener('click', () => card.close());
card.addEventListener('click', e => {
  const s = e.target.closest('[data-slot]');
  if (e.target === card) card.close();
  if (s) { card.close(); goToSlot(+s.dataset.slot); }
});
card.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') turnCard(-1);
  if (e.key === 'ArrowRight') turnCard(1);
});

/* ---------- Full window, with real full screen where the browser allows it ---------- */
const isFull = () => !!document.querySelector('[data-full]');
function setFull(el, btn, on) {
  if (on === 'full' in el.dataset) return;
  if (on) el.dataset.full = ''; else delete el.dataset.full;
  btn.textContent = on ? 'Exit full screen' : 'Full screen';
  if (on) el.requestFullscreen?.().catch(() => {});
  else { if (document.fullscreenElement) document.exitFullscreen(); el.scrollIntoView({ behavior: 'instant' }); }
}
const FULL = [[$('#day'), $('#full')], [$('#ice'), $('#ice-full')]];
FULL.forEach(([el, btn]) => btn.addEventListener('click', () => setFull(el, btn, !('full' in el.dataset))));
const leaveFull = () => FULL.forEach(([el, btn]) => setFull(el, btn, false));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leaveFull(); });

/* ---------- The day ---------- */
const day = $('#day'), list = $('#list'), bar = $('#bar'), follow = $('#follow');
const ART = {
  lunch: '<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="158" cy="160" r="118" fill="#15132b" opacity=".2"/><circle cx="150" cy="150" r="118" fill="#d9dce6"/><circle cx="150" cy="150" r="108" fill="#fff"/><circle cx="104" cy="168" r="31" fill="#a3142f"/><circle cx="104" cy="168" r="22" fill="#ff6b3d"/><circle cx="196" cy="168" r="31" fill="#2f7d3b"/><circle cx="196" cy="168" r="22" fill="#57a94c"/><circle cx="150" cy="212" r="27" fill="#74112a"/><circle cx="150" cy="212" r="19" fill="#fff"/><path d="M86 122q8-60 64-62t64 62q-64 22-128 0Z" fill="#f6e3ae"/><path d="M96 114q10-46 52-48 30 0 44 26-40-10-96 22Z" fill="#fff6dc"/></svg>',
  break: '<svg viewBox="0 0 300 300" aria-hidden="true"><path d="M92 112h132l-20 154q-2 14-16 14h-60q-14 0-16-14Z" fill="#15132b" opacity=".2"/><path d="M84 100h132l-20 154q-2 14-16 14h-60q-14 0-16-14Z" fill="#fff"/><path d="M90 132h120l-15 118q-2 10-12 10h-66q-10 0-12-10Z" fill="#c9743a"/><path d="M168 132h42l-15 118q-2 10-12 10h-28Z" fill="#a85a28"/><ellipse cx="150" cy="132" rx="60" ry="11" fill="#e8a76c"/><path d="M122 84q-16-20 0-38t0-34M154 84q-16-20 0-38t0-34M186 84q-16-20 0-38t0-34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>'
};
const start = mins(DAY[0].at), finish = mins(DAY[DAY.length - 1].to);
list.innerHTML = DAY.map((d, i) => `<li><button type="button" data-i="${i}"><time datetime="${d.at}">${show(mins(d.at))}</time>${d.name}</button></li>`).join('');
bar.innerHTML = DAY.map(d => `<i style="flex:${mins(d.to) - mins(d.at)}"></i>`).join('');
let dayOn = false, cur = -1, clock = start, clockRun = 0, following = 0;
function runClock(to) {
  cancelAnimationFrame(clockRun);
  const from = clock, t0 = performance.now(), el = $('#t-from');
  if (calm.matches || from === to) { clock = to; el.textContent = show(to); return; }
  const tick = t => {
    const p = clamp((t - t0) / 600, 0, 1);
    clock = p === 1 ? to : from + (to - from) * (1 - (1 - p) ** 3);
    el.textContent = show(clock);
    if (p < 1) clockRun = requestAnimationFrame(tick);
  };
  clockRun = requestAnimationFrame(tick);
}
function setSlot(i) {
  i = clamp(i, 0, DAY.length - 1);
  if (i === cur) return;
  const d = DAY[i], first = cur < 0;
  cur = i;
  if (!first) replay($('#sweep'), 'go');
  runClock(mins(d.at));
  $('#t-to').textContent = `to ${show(mins(d.to))}`;
  $('#s-title').textContent = d.name;
  $('#s-note').textContent = d.hosts ? 'With your hosts for the day' : d.team ? '' : `Back at ${show(mins(d.to))}`;
  const who = d.hosts ? teamOf('host').who : d.team ? teamOf(d.team).who : [];
  $('#s-faces').innerHTML = who.length
    ? who.map((id, n) => `<button type="button" data-id="${id}" style="--w:${120 + n * 110}ms"><img src="img/${id}.webp" alt="" width="640" height="800"><b>${PEOPLE[id]}</b></button>`).join('')
    : ART[d.art];
  list.querySelectorAll('button').forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  [...bar.children].forEach((b, n) => { b.className = n < i ? 'past' : n === i ? 'now' : ''; });
  if (d.party && !first && dayOn) confetti();
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === DAY.length - 1;
}
function stopFollow() {
  clearInterval(following); following = 0;
  follow.setAttribute('aria-pressed', 'false');
}
function tickClock() {
  const m = Math.floor((Date.now() - EVENT.midnight) / 60000), note = $('#s-note');
  const i = DAY.findIndex(d => m >= mins(d.at) && m < mins(d.to));
  setSlot(i >= 0 ? i : m < start ? 0 : DAY.length - 1);
  const left = i >= 0 ? mins(DAY[i].to) - m : 0;
  const text = i >= 0 ? `${left} ${left === 1 ? 'minute' : 'minutes'} left` : m < start ? `Starts on Tuesday 5 January at ${show(start)}` : `The day ended at ${show(finish)}`;
  if (note.textContent !== text) note.textContent = text;
}
const pick = i => { stopFollow(); setSlot(i); };
function goToSlot(i) { pick(i); day.scrollIntoView(); }
list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick(+b.dataset.i); if (innerWidth <= 1100) day.scrollIntoView(); } });
$('#prev').addEventListener('click', () => pick(cur - 1));
$('#next').addEventListener('click', () => pick(cur + 1));
$('#s-faces').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && !isFull()) openCard(b.dataset.id);
});
follow.addEventListener('click', () => {
  if (following) { const i = cur; stopFollow(); cur = -1; setSlot(i); return; }
  follow.setAttribute('aria-pressed', 'true');
  following = setInterval(tickClock, 1000);
  tickClock();
});
new IntersectionObserver(([e]) => { dayOn = e.isIntersecting; }, { threshold: .4 }).observe(day);
addEventListener('keydown', e => {   // arrow keys and presentation clickers
  if (card.open || e.target.matches('input')) return;
  const iceFull = 'full' in $('#ice').dataset, dayFull = 'full' in day.dataset;
  if (e.key === 'Escape') return leaveFull();
  if (iceFull && ['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); return newLine(); }
  if (iceFull || !dayOn && !dayFull) return;
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key] || (dayFull && { PageDown: 1, PageUp: -1 }[e.key]);
  if (step) { e.preventDefault(); pick(cur + step); }
});

/* ---------- Countdown and calendar ---------- */
const count = $('#count'), units = ['days', 'hours', 'minutes', 'seconds'];
let phase = '';
function tickCount() {
  const now = Date.now(), t0 = EVENT.midnight + start * 60000, t1 = EVENT.midnight + finish * 60000;
  const p = now < t0 ? 'before' : now < t1 ? 'live' : 'after';
  if (p !== phase) {
    if (phase === 'before' && p === 'live') confetti();
    phase = p;
    count.innerHTML = p === 'before' ? units.map(u => `<div><b></b><span>${u}</span></div>`).join('') : `<p>${p === 'live' ? 'Now showing' : 'Thank you for coming'}</p>`;
    if (p === 'live' && !following) follow.click();
  }
  if (p !== 'before') return;
  const s = Math.ceil((t0 - now) / 1000);
  [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => {
    const b = count.children[i].firstChild, text = String(v).padStart(2, '0');
    if (b.textContent === text) return;
    b.textContent = text;
    count.children[i].lastChild.textContent = v === 1 ? units[i].slice(0, -1) : units[i];
  });
}
$('#ics').addEventListener('click', () => {
  const utc = m => new Date(EVENT.midnight + m * 60000).toISOString().replace(/[-:]|\.\d+/g, '');
  const file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Team Lumiere//Session//EN', 'BEGIN:VEVENT', 'UID:session-2027-01-05@team-lumiere',
    `DTSTAMP:${utc(0)}`, `DTSTART:${utc(start)}`, `DTEND:${utc(finish)}`, `SUMMARY:${EVENT.name} (${EVENT.by})`, `LOCATION:${EVENT.venue}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
  a.download = 'team-lumiere-5-january.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  confetti();
});

/* ---------- The audience: a wave runs through every few seconds ---------- */
const crowd = $('#crowd'), cx = crowd.getContext('2d');
let heads = [], crowdX = null, waveT = -1e9, crowdOn = false, CW = 0, CH = 0;
function sizeCrowd() {
  CW = crowd.clientWidth; CH = crowd.clientHeight;
  const dpr = Math.min(2, devicePixelRatio || 1);
  crowd.width = CW * dpr; crowd.height = CH * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  heads = [];
  for (let row = 0; row < 2; row++) {
    const r = clamp(CW / 58, 13, 22) * (1 + row * .25), gap = r * 4.1, n = Math.ceil(CW / gap) + 1;
    for (let i = 0; i < n; i++) heads.push({ row, r, gap, x: i * gap + (row ? gap / 2 : 0), y: CH * (.42 + row * .27), up: 0, v: 0, hair: (i * 7 + row * 5) % 3 });
  }
  drawCrowd();
}
function drawCrowd() {
  cx.clearRect(0, 0, CW, CH);
  for (const h of heads) {
    const { r, x } = h, y = h.y - h.up * r * 1.5, tone = h.row ? '#0b0305' : '#260911';
    cx.fillStyle = cx.strokeStyle = tone;
    if (h.up > .2) {
      cx.lineWidth = r * .46; cx.lineCap = 'round';
      const a = clamp((h.up - .2) * 1.6, 0, 1);
      cx.beginPath();
      cx.moveTo(x - r * 1.2, y + r * 1.8); cx.lineTo(x - r * 1.6, y + r * (1.5 - 3.1 * a));
      cx.moveTo(x + r * 1.2, y + r * 1.8); cx.lineTo(x + r * 1.6, y + r * (1.5 - 3.1 * a));
      cx.stroke();
    }
    cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
    if (h.hair === 1) { cx.beginPath(); cx.roundRect(x - r, y, r * 2, r * 1.8, r * .5); cx.fill(); }
    if (h.hair === 2) { cx.beginPath(); cx.arc(x, y - r * 1.05, r * .5, 0, 7); cx.fill(); }
    cx.beginPath(); cx.roundRect(x - r * 1.45, y + r * 1.05, r * 2.9, CH, r); cx.fill();
    cx.fillStyle = h.row ? '#a51d3d' : '#7d1530';   // velvet seat in front of them
    cx.beginPath(); cx.roundRect(x - r * 1.85, h.y + r * 1.75, r * 3.7, CH, r * .9); cx.fill();
  }
}
function moveCrowd(t) {
  if (!crowdOn || calm.matches) return;
  if (t - waveT > 6500) waveT = t;
  const front = (t - waveT) / 1900 * (CW + 400) - 200;
  for (const h of heads) {
    const wave = Math.exp(-(((h.x - front) / 110) ** 2));
    const near = crowdX === null ? 0 : .8 * Math.exp(-(((h.x - crowdX) / 90) ** 2));
    h.v = (h.v + (Math.max(wave, near) - h.up) * .09) * .8;
    h.up += h.v;
  }
  drawCrowd();
  requestAnimationFrame(moveCrowd);
}
new IntersectionObserver(([e]) => {
  const was = crowdOn; crowdOn = e.isIntersecting;
  if (crowdOn && !was) requestAnimationFrame(moveCrowd);
}).observe(crowd);
crowd.addEventListener('pointermove', e => { crowdX = e.clientX - crowd.getBoundingClientRect().left; });
crowd.addEventListener('pointerleave', () => { crowdX = null; });
crowd.addEventListener('click', () => { waveT = performance.now(); });

/* ---------- Clapperboard ice-breaker ---------- */
let deck = [], take = 0, clockT = 0, sound = null;
const minute = $('#minute'), left = $('#left'), fuse = $('#fuse');
function snap() {   // a short wooden clap
  try {
    sound ||= new AudioContext();
    const n = sound.sampleRate * .09, buf = sound.createBuffer(1, n, sound.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 7;
    const src = sound.createBufferSource(), vol = sound.createGain();
    src.buffer = buf; vol.gain.value = .35; src.connect(vol).connect(sound.destination); src.start();
  } catch {}
}
function stopMinute() {
  clearInterval(clockT); clockT = 0;
  minute.textContent = 'Start 60 seconds'; left.textContent = '60'; fuse.style.transform = 'none';
}
function putLine() {
  if (!deck.length) deck = LINES.map(l => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let l = deck.pop();
  if (l === $('#line').textContent && deck.length) l = deck.pop();
  $('#line').textContent = l;
  $('#take').textContent = `Take ${++take}`;
}
function newLine() {
  stopMinute(); replay($('#stick'), 'hit');
  setTimeout(() => { snap(); putLine(); }, calm.matches ? 0 : 270);
}
$('#clap').addEventListener('click', newLine);
minute.addEventListener('click', () => {
  if (clockT) return stopMinute();
  const end = Date.now() + 60000;
  minute.textContent = 'Stop';
  clockT = setInterval(() => {
    const ms = Math.max(0, end - Date.now());
    left.textContent = Math.ceil(ms / 1000); fuse.style.transform = `scaleX(${ms / 60000})`;
    if (ms) return;
    stopMinute(); left.textContent = 'Swap'; confetti();
  }, 100);
});

/* ---------- End credits ---------- */
$('#credits').innerHTML = order.map(t => `<div><dt>${t.name.replace(' 2', '\u00a02')}</dt><dd>${t.who.map(id => PEOPLE[id]).join('<br>')}</dd></div>`).join('');

/* ---------- Confetti ---------- */
let bits = [], paper = null;
function confetti() {
  if (calm.matches) return;
  const running = !!paper;
  if (!paper) { paper = document.createElement('canvas'); paper.className = 'paper'; }
  (document.fullscreenElement || document.body).append(paper);
  paper.width = innerWidth; paper.height = innerHeight;
  const power = Math.min(1, innerHeight / 850);
  for (let i = 0; i < 170; i++) {
    const side = i % 2, a = (side ? -1 : 1) * (.25 + Math.random() * .75), v = (13 + Math.random() * 15) * power;
    bits.push({ x: side ? innerWidth + 10 : -10, y: innerHeight * .85, vx: Math.sin(a) * v * clamp(innerWidth / 1100, .45, 1.3), vy: -Math.cos(a) * v, s: 9 + Math.random() * 13, r: Math.random() * 6, w: (Math.random() - .5) * .3, c: ['#ff9eb5', '#ffe3a0', '#a3142f', '#fff'][i >> 1 & 3] });
  }
  bits = bits.slice(-500);
  if (!running) requestAnimationFrame(fall);
}
let fallT = 0;
function fall(t) {
  const c = paper.getContext('2d'), k = clamp((t - (fallT || t - 16)) / 16.7, .3, 3); fallT = t;
  c.clearRect(0, 0, paper.width, paper.height);
  bits = bits.filter(b => b.y < paper.height + 40);
  for (const b of bits) {
    b.vy = Math.min(5, b.vy + .38 * k); b.vx *= .99 ** k; b.x += b.vx * k; b.y += b.vy * k; b.r += b.w * k;
    c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(1, Math.cos(b.r * 1.7));
    c.fillStyle = b.c; c.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); c.restore();
  }
  if (bits.length) return requestAnimationFrame(fall);
  paper.remove(); paper = null; fallT = 0;
}

/* ---------- Opening film leader, once per visit ---------- */
function opening() {
  const el = $('#leader');
  let seen = calm.matches || !!location.hash;
  try { seen ||= !!sessionStorage.getItem('opened'); sessionStorage.setItem('opened', '1'); } catch {}
  litAt = performance.now();
  if (seen) return;
  el.hidden = false;
  let n = 3;
  const done = () => { clearInterval(run); if (el.classList.contains('out')) return; el.classList.add('out'); litAt = performance.now(); setTimeout(() => { el.hidden = true; }, 350); };
  const run = setInterval(() => { if (--n) el.lastChild.textContent = n; else done(); }, 620);
  el.addEventListener('click', done);
  addEventListener('keydown', done, { once: true });
}

/* ---------- Start ---------- */
function layout() { wireSign(); drawTicket(); layReel(); sizeCrowd(); lightWords(); }
let lastW = innerWidth, wait = 0;
addEventListener('scroll', () => { rollReel(); lightWords(); }, { passive: true });
addEventListener('resize', () => {
  clearTimeout(wait);
  wait = setTimeout(() => { if (innerWidth !== lastW || innerWidth > 900) { lastW = innerWidth; layout(); } }, 160);
});
setSlot(0);
putLine();
tickCount();
setInterval(tickCount, 1000);
layout();
opening();
// Canvas lettering needs the fonts asked for by name; redraw once they land
const again = () => { wireSign(); drawTicket(); layReel(); };
document.fonts?.addEventListener('loadingdone', again);
document.fonts?.load("40px 'League Gothic'").then(again, () => {});
