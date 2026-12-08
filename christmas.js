/**
 * Literacy of Love — seasonal Christmas star (temporary).
 *
 * A small animated star in a Santa hat, holding a book, that greets visitors
 * with a rotating Christmas message and a "Give hope" link.
 *
 * It is loaded by script.js only from 1 December to 6 January, so it costs
 * nothing the rest of the year. To remove it for good, delete this file and
 * the "Seasonal: Christmas star" block in script.js.
 * Preview any time of year with ?xmas=1 on any page.
 */
(function christmasStar() {
  if (document.querySelector('.xmas-star')) return;

  const now = new Date();
  const season = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const HIDE_KEY = 'lol-xmas-hidden';
  const GREET_KEY = 'lol-xmas-greeted';
  const forced = /[?&]xmas=1\b/.test(window.location.search);
  const store = (area, key, value) => {
    try {
      if (value === undefined) return window[area].getItem(key);
      window[area].setItem(key, value);
    } catch (e) { /* private mode: just don't remember */ }
    return null;
  };
  if (!forced && store('localStorage', HIDE_KEY) === String(season)) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = window.location.pathname.split('/').pop().replace('.html', '') || 'index';
  const onDonatePage = page === 'donate';

  const LINES = [
    'The best gift this Christmas is hope. Give a child the gift of education.',
    '“For unto us a child is born.” Help a child in Uganda learn and shine this Christmas.',
    'Every ounce of love causes a ripple of change. Be the reason a child smiles this Christmas.',
    'Joy to the world — and a school book in every child’s hands.',
    'Merry Christmas from all of us at The Heart in Uganda!',
  ];

  /* ---------- Styles ---------- */
  const css = `
.xmas-star{position:fixed;left:18px;bottom:18px;z-index:950;width:84px;height:84px;padding:0;border:0;
  background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;
  opacity:0;transform:scale(.4) translateY(30px);transition:opacity .5s ease,transform .6s cubic-bezier(.2,1.4,.4,1)}
.xmas-star.is-in{opacity:1;transform:none}
.xmas-star:focus-visible{outline:3px solid var(--honey-300,#f0c878);outline-offset:4px;border-radius:50%}
.xmas-star__body{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 10px rgba(217,154,58,.45));
  animation:xmasBob 3.2s ease-in-out infinite}
.xmas-star__glow{animation:xmasGlow 2.6s ease-in-out infinite}
.xmas-star__eyes{transform-box:fill-box;transform-origin:center;animation:xmasBlink 5s infinite}
.xmas-star__hat{transform-box:fill-box;transform-origin:20% 100%;animation:xmasHat 3.2s ease-in-out infinite}
.xmas-star:hover .xmas-star__body{animation-duration:1.4s}
.xmas-sparkle{position:fixed;z-index:951;width:14px;height:14px;pointer-events:none;
  animation:xmasSparkle 1.1s ease-out forwards}
.xmas-bubble{position:fixed;left:18px;bottom:114px;z-index:952;width:min(310px,calc(100vw - 36px));
  padding:1.05rem 1.1rem 1rem;background:#fff;color:var(--ink-900,#0f1b2d);border-radius:18px;
  box-shadow:0 18px 40px rgba(15,27,45,.22),0 2px 6px rgba(15,27,45,.08);
  font-family:var(--font-sans,system-ui,sans-serif);opacity:0;transform:translateY(12px) scale(.96);
  transform-origin:28px 100%;transition:opacity .35s ease,transform .45s cubic-bezier(.2,1.2,.4,1);pointer-events:none}
.xmas-bubble.is-open{opacity:1;transform:none;pointer-events:auto}
.xmas-bubble::before{content:'';position:absolute;inset:0 0 auto 0;height:6px;border-radius:18px 18px 0 0;
  background:repeating-linear-gradient(90deg,#c8302c 0 14px,#fff 14px 20px,#2f7a3b 20px 34px,#fff 34px 40px)}
.xmas-bubble::after{content:'';position:absolute;left:30px;bottom:-9px;width:18px;height:18px;background:#fff;
  transform:rotate(45deg);border-radius:0 0 4px 0;box-shadow:4px 4px 6px rgba(15,27,45,.06)}
.xmas-bubble__close{position:absolute;top:10px;right:8px;width:30px;height:30px;border:0;border-radius:50%;
  background:transparent;color:#6b7280;font-size:1.25rem;line-height:1;cursor:pointer}
.xmas-bubble__close:hover{background:#f3f4f6;color:#0f1b2d}
.xmas-bubble__kicker{margin:.2rem 0 .35rem;font-family:var(--font-display,Georgia,serif);font-size:1.2rem;
  font-weight:600;color:#c8302c;padding-right:1.6rem}
.xmas-bubble__line{margin:0 0 .85rem;font-size:.92rem;line-height:1.5;min-height:4.1em;transition:opacity .4s ease}
.xmas-bubble__line.is-fading{opacity:0}
.xmas-bubble__actions{display:flex;align-items:center;justify-content:space-between;gap:.6rem;flex-wrap:wrap}
.xmas-bubble__cta{display:inline-flex;align-items:center;gap:.45rem;padding:.55rem 1rem;border-radius:999px;
  background:var(--accent,#e8553d);color:#fff;font-weight:600;font-size:.88rem;text-decoration:none;
  box-shadow:0 6px 16px rgba(232,85,61,.28)}
.xmas-bubble__cta:hover{background:var(--accent-hover,#d4442d)}
.xmas-bubble__hide{border:0;background:none;padding:.3rem 0;color:#6b7280;font-size:.78rem;text-decoration:underline;cursor:pointer}
body.menu-open .xmas-star,body.menu-open .xmas-bubble,
body.sim-in-view .xmas-star,body.sim-in-view .xmas-bubble{opacity:0!important;pointer-events:none!important}
@media (max-width:768px){
  .xmas-star{left:12px;bottom:calc(84px + env(safe-area-inset-bottom));width:68px;height:68px}
  .xmas-bubble{left:12px;bottom:calc(164px + env(safe-area-inset-bottom))}
}
@keyframes xmasBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6px) rotate(4deg)}}
@keyframes xmasGlow{0%,100%{opacity:.45}50%{opacity:.9}}
@keyframes xmasBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes xmasHat{0%,100%{transform:rotate(0)}50%{transform:rotate(-6deg)}}
@keyframes xmasSparkle{0%{opacity:0;transform:translate(0,0) scale(.3) rotate(0)}
  25%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1) rotate(160deg)}}
@media (prefers-reduced-motion:reduce){
  .xmas-star,.xmas-bubble,.xmas-bubble__line{transition:none}
  .xmas-star__body,.xmas-star__glow,.xmas-star__eyes,.xmas-star__hat{animation:none}
}`;
  const style = document.createElement('style');
  style.id = 'lol-xmas-style';
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- The star (inline SVG) ---------- */
  const starPath = (cx, cy, R, r) => {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const a = (-90 + i * 36) * (Math.PI / 180);
      const rad = i % 2 ? r : R;
      pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
    }
    return `M${pts.join('L')}Z`;
  };
  const svg = `
<svg class="xmas-star__body" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="xmasGold" cx="45%" cy="40%" r="65%">
      <stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#f7c95a"/><stop offset="1" stop-color="#e0922a"/>
    </radialGradient>
    <radialGradient id="xmasHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffe9a6" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle class="xmas-star__glow" cx="60" cy="66" r="56" fill="url(#xmasHalo)"/>
  <path d="${starPath(60, 68, 47, 22)}" fill="url(#xmasGold)" stroke="#f0b441" stroke-width="9" stroke-linejoin="round"/>
  <path d="${starPath(60, 68, 47, 22)}" fill="none" stroke="#fff6d6" stroke-opacity=".55" stroke-width="2" stroke-linejoin="round" transform="translate(-1 -1)"/>
  <g class="xmas-star__eyes">
    <ellipse cx="50" cy="64" rx="4.2" ry="5.6" fill="#3a2410"/><ellipse cx="70" cy="64" rx="4.2" ry="5.6" fill="#3a2410"/>
    <circle cx="51.6" cy="61.8" r="1.5" fill="#fff"/><circle cx="71.6" cy="61.8" r="1.5" fill="#fff"/>
  </g>
  <circle cx="43" cy="74" r="5" fill="#ff8676" opacity=".55"/><circle cx="77" cy="74" r="5" fill="#ff8676" opacity=".55"/>
  <path d="M53 74 Q60 81 67 74" fill="none" stroke="#3a2410" stroke-width="3" stroke-linecap="round"/>
  <g transform="rotate(-6 60 98)">
    <path d="M42 89 L60 93.5 L78 89 L78 103 L60 107.5 L42 103 Z" fill="#b8322b"/>
    <path d="M44 88 L60 92 L60 105 L44 101 Z" fill="#fffaf0"/><path d="M60 92 L76 88 L76 101 L60 105 Z" fill="#fff"/>
    <path d="M47 92.5 L57 95 M47 96 L57 98.5 M63 95 L73 92.5 M63 98.5 L73 96" stroke="#c9b99a" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M60 92 L60 105" stroke="#d9cdb4" stroke-width="1"/>
  </g>
  <g class="xmas-star__hat">
    <path d="M42 30 Q55 6 88 4 Q76 14 80 30 Z" fill="#d23a33"/>
    <path d="M48 26 Q58 12 80 8" fill="none" stroke="#e85a52" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <rect x="38" y="26" width="46" height="10" rx="5" fill="#fff"/>
    <circle cx="89" cy="5" r="6" fill="#fff"/>
  </g>
</svg>`;

  const star = document.createElement('button');
  star.type = 'button';
  star.className = 'xmas-star';
  star.setAttribute('aria-label', 'Christmas message from Literacy of Love');
  star.setAttribute('aria-expanded', 'false');
  star.setAttribute('aria-controls', 'xmasBubble');
  star.innerHTML = svg;

  /* ---------- The message bubble ---------- */
  const bubble = document.createElement('div');
  bubble.className = 'xmas-bubble';
  bubble.id = 'xmasBubble';
  bubble.setAttribute('role', 'dialog');
  bubble.setAttribute('aria-label', 'Christmas message');
  const cta = onDonatePage
    ? '<a class="xmas-bubble__cta" href="sponsorship.html">Sponsor a child</a>'
    : '<a class="xmas-bubble__cta" href="donate.html"><span aria-hidden="true">♥</span> Give hope</a>';
  bubble.innerHTML = `
    <button type="button" class="xmas-bubble__close" aria-label="Close Christmas message">×</button>
    <p class="xmas-bubble__kicker">Merry Christmas!</p>
    <p class="xmas-bubble__line" aria-live="polite"></p>
    <div class="xmas-bubble__actions">
      ${cta}
      <button type="button" class="xmas-bubble__hide">Hide the star</button>
    </div>`;

  document.body.append(bubble, star);
  const lineEl = bubble.querySelector('.xmas-bubble__line');

  /* ---------- Behaviour ---------- */
  let lineIndex = Math.floor(Math.random() * LINES.length);
  lineEl.textContent = LINES[lineIndex];
  let rotateTimer = 0;
  let autoCloseTimer = 0;
  let open = false;

  const nextLine = () => {
    lineIndex = (lineIndex + 1) % LINES.length;
    if (reduceMotion) { lineEl.textContent = LINES[lineIndex]; return; }
    lineEl.classList.add('is-fading');
    window.setTimeout(() => {
      lineEl.textContent = LINES[lineIndex];
      lineEl.classList.remove('is-fading');
    }, 400);
  };

  const sparkle = (count = 7) => {
    if (reduceMotion || document.hidden) return;
    const box = star.getBoundingClientRect();
    if (!box.width) return;
    const colours = ['#ffd766', '#fff3c4', '#ffb347', '#ffffff', '#f7c95a'];
    for (let i = 0; i < count; i += 1) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 20 20');
      s.setAttribute('class', 'xmas-sparkle');
      s.setAttribute('aria-hidden', 'true');
      s.innerHTML = `<path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="${colours[i % colours.length]}"/>`;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
      const dist = 38 + Math.random() * 46;
      s.style.left = `${box.left + box.width / 2 - 7}px`;
      s.style.top = `${box.top + box.height * 0.45 - 7}px`;
      s.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      s.style.animationDelay = `${i * 45}ms`;
      document.body.appendChild(s);
      window.setTimeout(() => s.remove(), 1400 + i * 45);
    }
  };

  const setOpen = (value, { auto = false } = {}) => {
    open = value;
    bubble.classList.toggle('is-open', open);
    star.setAttribute('aria-expanded', String(open));
    window.clearInterval(rotateTimer);
    window.clearTimeout(autoCloseTimer);
    if (open) {
      sparkle(9);
      rotateTimer = window.setInterval(nextLine, 7000);
      if (auto) autoCloseTimer = window.setTimeout(() => setOpen(false), 16000);
    }
  };

  star.addEventListener('click', () => {
    if (!open) nextLine();
    setOpen(!open);
  });
  bubble.querySelector('.xmas-bubble__close').addEventListener('click', () => {
    setOpen(false);
    star.focus();
  });
  bubble.querySelector('.xmas-bubble__hide').addEventListener('click', () => {
    store('localStorage', HIDE_KEY, String(season));
    setOpen(false);
    star.classList.remove('is-in');
    window.setTimeout(() => { star.remove(); bubble.remove(); }, 600);
    if (typeof window.showNotification === 'function') window.showNotification('Christmas star hidden. Merry Christmas!');
  });
  // Reading the message keeps it open
  ['pointerenter', 'focusin'].forEach((t) => bubble.addEventListener(t, () => window.clearTimeout(autoCloseTimer)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });

  // Arrive, then greet once per visit
  window.setTimeout(() => {
    star.classList.add('is-in');
    window.setTimeout(() => sparkle(), 500);
  }, reduceMotion ? 0 : 1200);
  if (store('sessionStorage', GREET_KEY) !== '1') {
    window.setTimeout(() => {
      if (!document.body.contains(star)) return;
      store('sessionStorage', GREET_KEY, '1');
      setOpen(true, { auto: true });
    }, 3800);
  }
  // A little twinkle now and then
  if (!reduceMotion) window.setInterval(() => { if (!open) sparkle(4); }, 9000);
})();
