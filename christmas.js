/**
 * Literacy of Love — seasonal Christmas star (temporary).
 *
 * On a visitor's first page a golden star shoots across the screen, lands in
 * the corner with a burst of light and opens a Christmas card with a rotating
 * message and "Give hope" / "Sponsor a child" links. Afterwards the star stays
 * in the corner (rays, glint, a gentle pulse) with a "Merry Christmas" tag.
 *
 * script.js loads this file only from 1 December to 6 January, so it costs
 * nothing the rest of the year. To remove it for good, delete this file and
 * the "Seasonal: Christmas star" block in script.js.
 * Preview any time of year with ?xmas=1 on any page; switch off with ?xmas=0.
 */
(function christmasStar() {
  if (document.querySelector('.xmas')) return;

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
  const firstPage = store('sessionStorage', GREET_KEY) !== '1';

  const LINES = [
    'The best gift this Christmas is hope. Give a child the gift of education.',
    '“For unto us a child is born.” Help a child in Uganda learn and shine this Christmas.',
    'Every ounce of love causes a ripple of change. Be the reason a child smiles this Christmas.',
    'Joy to the world — and a school book in every child’s hands.',
    'Merry Christmas from all of us at The Heart in Uganda.',
  ];

  /* ------------------------------------------------------------------ */
  /* Styles                                                             */
  /* ------------------------------------------------------------------ */
  const css = `
.xmas{position:fixed;left:22px;bottom:22px;z-index:950;width:92px;height:92px;
  transition:opacity .45s ease,transform .45s ease}
.xmas[hidden]{display:none}
.xmas.is-waiting{opacity:0;transform:scale(.6);pointer-events:none}
.xmas__badge{position:absolute;inset:0;padding:0;border:0;border-radius:50%;background:none;cursor:pointer;
  -webkit-tap-highlight-color:transparent}
.xmas__badge:focus-visible{outline:3px solid #f0c878;outline-offset:3px}
.xmas__rays{position:absolute;inset:-14px;border-radius:50%;pointer-events:none;
  background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.55) 0deg 5deg,rgba(255,214,120,0) 5deg 20deg);
  -webkit-mask:radial-gradient(circle,#000 22%,transparent 68%);mask:radial-gradient(circle,#000 22%,transparent 68%);
  animation:xmasSpin 28s linear infinite}
.xmas__halo{position:absolute;inset:6px;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,rgba(255,233,166,.95) 0%,rgba(255,206,99,.45) 38%,rgba(255,206,99,0) 70%);
  animation:xmasHalo 3.4s ease-in-out infinite}
.xmas__star{position:absolute;left:50%;top:50%;width:68px;height:68px;margin:-28px 0 0 -34px;
  filter:drop-shadow(0 6px 10px rgba(150,90,10,.35));animation:xmasFloat 4.2s ease-in-out infinite}
.xmas__glint{transform-box:fill-box;animation:xmasGlint 6.5s ease-in-out infinite}
.xmas__hat{transform-box:fill-box;transform-origin:25% 95%;animation:xmasHatTilt 4.2s ease-in-out infinite}
.xmas__pom{transform-box:fill-box;transform-origin:center;animation:xmasPom 2.1s ease-in-out infinite}
.xmas__twinkle{position:absolute;width:14px;height:14px;pointer-events:none;animation:xmasTwinkle 2.6s ease-in-out infinite}
.xmas__twinkle--a{left:4px;top:10px}
.xmas__twinkle--b{right:0;top:46px;width:10px;height:10px;animation-delay:1.1s}
.xmas__twinkle--c{left:6px;bottom:12px;width:9px;height:9px;animation-delay:1.9s}
.xmas__ring{position:absolute;inset:8px;border-radius:50%;border:2px solid rgba(255,206,99,.8);opacity:0;pointer-events:none}
.xmas.is-idle .xmas__ring{animation:xmasRipple 9s ease-out 2s infinite}
.xmas__burst{position:absolute;inset:-30px;border-radius:50%;pointer-events:none;opacity:0;
  background:radial-gradient(circle,rgba(255,248,220,1) 0%,rgba(255,214,120,.75) 30%,rgba(255,214,120,0) 68%)}
.xmas.is-landing .xmas__burst{animation:xmasBurst .9s ease-out forwards}
.xmas.is-landing .xmas__star{animation:xmasLand .7s cubic-bezier(.2,1.6,.4,1) forwards,xmasFloat 4.2s ease-in-out .7s infinite}
.xmas__tag{position:absolute;left:84px;top:50%;display:flex;align-items:center;gap:.45rem;white-space:nowrap;
  margin-top:-17px;height:34px;padding:0 .95rem 0 .8rem;border:1px solid rgba(240,200,120,.55);border-radius:999px;
  background:linear-gradient(135deg,#13233c,#0b1628);color:#f6d98f;cursor:pointer;
  font:600 .8rem/1 var(--font-sans,system-ui,sans-serif);letter-spacing:.02em;
  box-shadow:0 8px 22px rgba(11,22,40,.35);opacity:0;transform:translateX(-10px);pointer-events:none;
  transition:opacity .4s ease .1s,transform .4s ease .1s}
.xmas__tag::before{content:'';width:7px;height:7px;border-radius:50%;background:#f6c453;box-shadow:0 0 8px 2px rgba(246,196,83,.8)}
.xmas.is-idle:not(.is-open) .xmas__tag{opacity:1;transform:none;pointer-events:auto}
.xmas__tag:hover{color:#fff2c6;border-color:rgba(246,196,83,.9)}
.xmas-flyer{position:fixed;left:0;top:0;z-index:960;width:58px;height:58px;margin:-29px 0 0 -29px;pointer-events:none;
  filter:drop-shadow(0 0 14px rgba(255,214,120,.95)) drop-shadow(0 0 30px rgba(255,190,80,.6));will-change:transform}
.xmas-dust{position:fixed;z-index:955;border-radius:50%;pointer-events:none;will-change:transform,opacity;
  animation:xmasDust var(--life,900ms) ease-out forwards}
.xmas-card{position:fixed;left:22px;bottom:128px;z-index:952;width:min(360px,calc(100vw - 44px));overflow:hidden;
  border-radius:20px;background:#fff;color:#0f1b2d;font-family:var(--font-sans,system-ui,sans-serif);
  box-shadow:0 24px 60px rgba(11,22,40,.35),0 4px 12px rgba(11,22,40,.12);
  opacity:0;transform:translateY(18px) scale(.95);transform-origin:46px 100%;pointer-events:none;
  transition:opacity .4s ease,transform .55s cubic-bezier(.2,1.25,.35,1)}
.xmas-card.is-open{opacity:1;transform:none;pointer-events:auto}
.xmas-card__sky{position:relative;height:132px;padding:1.15rem 1.25rem;overflow:hidden;
  background:radial-gradient(120% 140% at 80% 0%,#27406b 0%,#132544 45%,#0a1526 100%)}
.xmas-card__sky::after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;
  background:linear-gradient(90deg,#b8862b,#f6d98f 30%,#fff3c4 50%,#f6d98f 70%,#b8862b)}
.xmas-card__dot{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:.2;
  animation:xmasDot var(--d,3s) ease-in-out var(--delay,0s) infinite}
.xmas-card__fall{position:absolute;top:-6px;width:4px;height:4px;border-radius:50%;
  background:radial-gradient(circle,#fff6d6,#f6c453);opacity:0;animation:xmasFall var(--d,6s) linear var(--delay,0s) infinite}
.xmas-card__eyebrow{position:relative;margin:0 0 .3rem;font-size:.68rem;font-weight:700;letter-spacing:.16em;
  text-transform:uppercase;color:#c9d6ea}
.xmas-card__title{position:relative;margin:0;max-width:62%;font-family:var(--font-display,Georgia,serif);
  font-size:1.85rem;line-height:1.05;font-weight:700;
  background:linear-gradient(180deg,#fff6d6 0%,#f6d98f 45%,#e0a43a 100%);-webkit-background-clip:text;
  background-clip:text;color:transparent;text-shadow:0 0 18px rgba(246,196,83,.25)}
.xmas-card__scene{position:absolute;right:10px;bottom:6px;width:118px;height:118px}
.xmas-card__scene .xmas__glint{animation-delay:1.5s}
.xmas-card__close{position:absolute;top:10px;right:10px;z-index:2;width:32px;height:32px;border:0;border-radius:50%;
  background:rgba(255,255,255,.12);color:#fff;font-size:1.2rem;line-height:1;cursor:pointer}
.xmas-card__close:hover{background:rgba(255,255,255,.24)}
.xmas-card__body{padding:1rem 1.25rem 1.1rem}
.xmas-card__line{margin:0 0 1rem;font-size:.95rem;line-height:1.55;color:#33415c;min-height:4.6em;transition:opacity .45s ease}
.xmas-card__line.is-fading{opacity:0}
.xmas-card__actions{display:flex;gap:.55rem;flex-wrap:wrap}
.xmas-card__btn{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;padding:.65rem 1.1rem;
  border-radius:999px;font-weight:600;font-size:.88rem;text-decoration:none;transition:transform .2s ease,box-shadow .2s ease}
.xmas-card__btn:hover{transform:translateY(-1px)}
.xmas-card__btn--primary{background:var(--accent,#e8553d);color:#fff;box-shadow:0 8px 18px rgba(232,85,61,.3)}
.xmas-card__btn--primary:hover{background:var(--accent-hover,#d4442d)}
.xmas-card__btn--ghost{border:1.5px solid #d9dfe8;color:#0f1b2d}
.xmas-card__btn--ghost:hover{border-color:#0f1b2d}
.xmas-card__hide{display:block;margin:.85rem 0 0;padding:0;border:0;background:none;color:#7a8599;font-size:.76rem;
  text-decoration:underline;cursor:pointer}
body.menu-open .xmas,body.menu-open .xmas-card,
body.sim-in-view .xmas,body.sim-in-view .xmas-card{opacity:0!important;pointer-events:none!important}
@media (max-width:768px){
  .xmas{left:10px;bottom:calc(80px + env(safe-area-inset-bottom));width:74px;height:74px}
  .xmas__star{width:56px;height:56px;margin:-23px 0 0 -28px}
  .xmas__tag{display:none}
  .xmas-card{left:10px;right:10px;width:auto;max-width:420px;bottom:calc(164px + env(safe-area-inset-bottom))}
  .xmas-card__sky{height:118px}
  .xmas-card__title{font-size:1.6rem}
  .xmas-card__scene{width:104px;height:104px}
}
@keyframes xmasSpin{to{transform:rotate(360deg)}}
@keyframes xmasHalo{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.05)}}
@keyframes xmasFloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-5px) rotate(3deg)}}
@keyframes xmasGlint{0%,62%{transform:translateX(-90px) skewX(-20deg)}80%,100%{transform:translateX(90px) skewX(-20deg)}}
@keyframes xmasHatTilt{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
@keyframes xmasPom{0%,100%{transform:translate(0,0)}50%{transform:translate(.6px,1.6px)}}
@keyframes xmasTwinkle{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes xmasRipple{0%{opacity:.9;transform:scale(.85)}14%{opacity:0;transform:scale(1.9)}100%{opacity:0;transform:scale(1.9)}}
@keyframes xmasBurst{0%{opacity:1;transform:scale(.2)}100%{opacity:0;transform:scale(2.2)}}
@keyframes xmasLand{0%{transform:scale(1.35)}100%{transform:scale(1)}}
@keyframes xmasDust{0%{opacity:var(--o,1);transform:translate(0,0) scale(1)}
  100%{opacity:0;transform:translate(var(--dx,0),var(--dy,14px)) scale(.2)}}
@keyframes xmasDot{0%,100%{opacity:.15}50%{opacity:.95}}
@keyframes xmasFall{0%{opacity:0;transform:translateY(0)}15%{opacity:.9}100%{opacity:0;transform:translateY(150px)}}
@media (prefers-reduced-motion:reduce){
  .xmas,.xmas-card,.xmas-card__line,.xmas__tag{transition:none}
  .xmas__rays,.xmas__halo,.xmas__star,.xmas__glint,.xmas__hat,.xmas__pom,.xmas__twinkle,.xmas.is-idle .xmas__ring,
  .xmas-card__dot,.xmas-card__fall{animation:none}
  .xmas__twinkle,.xmas-card__fall{display:none}
}`;
  const style = document.createElement('style');
  style.id = 'lol-xmas-style';
  style.textContent = css;
  document.head.appendChild(style);

  /* ------------------------------------------------------------------ */
  /* The faceted gold star (SVG)                                        */
  /* ------------------------------------------------------------------ */
  let uid = 0;
  /**
   * A realistic Santa hat on the star's top point: a velvet cone (sheen, a
   * deep crease where the tip folds over, wrinkles above the brim), a fluffy
   * fur brim and pom-pom (fuzzy edges + fur texture), and a soft shadow cast
   * onto the star. `id` is the star's id prefix (its clip path is `${id}c`).
   */
  const santaHat = (id) => {
    const cone = 'M31 23.5 C31.5 6 40 -10 54 -14 C66 -17 80 -10 86 -1 C89 4 90.6 9 89.6 14 C85.6 8.5 80.6 5.6 74.6 6.6 C70.6 7.6 68.6 12.6 69 23.5 Z';
    const brim = 'M26.5 22.5 Q50 16 73.5 22.5 Q78.6 26.8 73.5 31.2 Q50 37.2 26.5 31.2 Q21.4 26.8 26.5 22.5 Z';
    return `
  <defs>
    <linearGradient id="${id}hv" x1="0" y1="0" x2="1" y2=".35">
      <stop offset="0" stop-color="#ea3a31"/><stop offset=".45" stop-color="#c91f1c"/><stop offset="1" stop-color="#780b0b"/>
    </linearGradient>
    <radialGradient id="${id}hs" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ff8a7d" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a7d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}fb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f4f5f9"/><stop offset="1" stop-color="#c5cad6"/>
    </linearGradient>
    <radialGradient id="${id}pp" cx="36%" cy="32%" r="72%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eff1f6"/><stop offset="1" stop-color="#b6bcc9"/>
    </radialGradient>
    <clipPath id="${id}cc"><path d="${cone}"/></clipPath>
    <filter id="${id}b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.9"/></filter>
    <filter id="${id}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>
    <filter id="${id}fur" x="-20%" y="-35%" width="140%" height="170%">
      <feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="2" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="9" result="n2"/>
      <feColorMatrix in="n2" type="matrix" values="0 0 0 0 .6  0 0 0 0 .63  0 0 0 0 .72  0 0 0 -2.2 1.25" result="speck"/>
      <feComposite in="speck" in2="d" operator="in" result="speckIn"/>
      <feBlend in="speckIn" in2="d" mode="multiply"/>
    </filter>
  </defs>
  <ellipse cx="51" cy="39" rx="22" ry="5.5" fill="#5a3306" opacity=".6" filter="url(#${id}b2)" clip-path="url(#${id}c)"/>
  <g transform="translate(0 4.5) rotate(7 50 27)"><g class="xmas__hat">
    <path d="${cone}" fill="url(#${id}hv)"/>
    <g clip-path="url(#${id}cc)">
      <ellipse cx="43" cy="2" rx="11" ry="19" fill="url(#${id}hs)"/>
      <path d="M35.5 19 C36.5 5 43 -6 53 -10.5" fill="none" stroke="#ff958a" stroke-width="3" opacity=".5" filter="url(#${id}b2)"/>
      <path d="M64 23 C63 10 66 3 72.5 0.5" fill="none" stroke="#4f0607" stroke-width="7" opacity=".45" filter="url(#${id}b2)"/>
      <path d="M62.5 5.5 C68.5 -1.5 77 -4.5 85.5 -1" fill="none" stroke="#3f0405" stroke-width="5" opacity=".75" filter="url(#${id}b2)"/>
      <path d="M72 7 C79 5.5 85 8 90 15" fill="none" stroke="#3f0405" stroke-width="5" opacity=".5" filter="url(#${id}b2)"/>
      <path d="M38 19.5 C43 15.5 48.5 15 54 16.8 M57 18.5 C60 16 63.5 15.6 66.5 17" fill="none" stroke="#5f0909" stroke-width="1.4" opacity=".5" filter="url(#${id}b1)"/>
      <rect x="24" y="16.5" width="52" height="8" fill="#3a0405" opacity=".5" filter="url(#${id}b2)"/>
    </g>
    <ellipse cx="86" cy="19.5" rx="7" ry="3.5" fill="#2e0203" opacity=".25" filter="url(#${id}b2)"/>
    <g class="xmas__pom"><circle cx="89.6" cy="15.5" r="8.4" fill="url(#${id}pp)" filter="url(#${id}fur)"/></g>
    <path d="${brim}" fill="url(#${id}fb)" filter="url(#${id}fur)"/>
  </g></g>`;
  };

  const starSvg = (cls, { hat = true } = {}) => {
    uid += 1;
    const id = `xmasStar${uid}`;
    const cx = 50;
    const cy = 53;
    const R = 46;
    const r = 19;
    const pt = (deg, rad) => [cx + Math.cos((deg * Math.PI) / 180) * rad, cy + Math.sin((deg * Math.PI) / 180) * rad];
    const outer = [0, 1, 2, 3, 4].map((i) => pt(-90 + i * 72, R));
    const inner = [0, 1, 2, 3, 4].map((i) => pt(-54 + i * 72, r));
    const light = (-125 * Math.PI) / 180; // light from the upper left
    const shade = (a, b) => {
      // facet colour from how much it faces the light
      const mid = Math.atan2((a[1] + b[1]) / 2 - cy, (a[0] + b[0]) / 2 - cx);
      const k = 0.5 + 0.5 * Math.cos(mid - light);
      const lo = [201, 128, 36];
      const hi = [255, 236, 170];
      return `rgb(${lo.map((v, j) => Math.round(v + (hi[j] - v) * k)).join(',')})`;
    };
    const f = (p) => p.map((n) => n.toFixed(1)).join(',');
    let facets = '';
    outer.forEach((p, i) => {
      const before = inner[(i + 4) % 5];
      const after = inner[i];
      // each point has a lit side and a shadowed side, like a cut ornament
      facets += `<polygon points="${f([cx, cy])} ${f(before)} ${f(p)}" fill="${shade(before, p)}"/>`;
      facets += `<polygon points="${f([cx, cy])} ${f(p)} ${f(after)}" fill="${shade(p, after)}" opacity=".93"/>`;
    });
    const outline = [];
    outer.forEach((p, i) => { outline.push(f(p), f(inner[i])); });
    return `
<svg class="${cls}" viewBox="0 0 100 100" style="overflow:visible" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${id}c"><polygon points="${outline.join(' ')}"/></clipPath>
    <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}h" cx="42%" cy="40%" r="40%"><stop offset="0" stop-color="#fffbe8" stop-opacity=".9"/>
      <stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>
  </defs>
  <polygon points="${outline.join(' ')}" fill="#b9771f" stroke="#a8691a" stroke-width="3" stroke-linejoin="round"/>
  ${facets}
  <g clip-path="url(#${id}c)">
    <circle cx="${cx}" cy="${cy}" r="26" fill="url(#${id}h)"/>
    <rect class="xmas__glint" x="20" y="-10" width="22" height="130" fill="url(#${id}g)"/>
  </g>
  <polygon points="${outline.join(' ')}" fill="none" stroke="#fff3c8" stroke-opacity=".7" stroke-width="1" stroke-linejoin="round"/>
  ${hat ? santaHat(id) : ''}
</svg>`;
  };
  const sparkleSvg = (cls, fill = '#fff6d6') => `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="${fill}"/></svg>`;

  /* ------------------------------------------------------------------ */
  /* Corner star + tag                                                  */
  /* ------------------------------------------------------------------ */
  const wrap = document.createElement('div');
  wrap.className = 'xmas is-waiting';
  wrap.innerHTML = `
    <span class="xmas__rays" aria-hidden="true"></span>
    <span class="xmas__halo" aria-hidden="true"></span>
    <span class="xmas__burst" aria-hidden="true"></span>
    <span class="xmas__ring" aria-hidden="true"></span>
    <button type="button" class="xmas__badge" aria-label="Open our Christmas message" aria-expanded="false" aria-controls="xmasCard">
      ${starSvg('xmas__star')}
    </button>
    ${sparkleSvg('xmas__twinkle xmas__twinkle--a')}
    ${sparkleSvg('xmas__twinkle xmas__twinkle--b', '#ffe08a')}
    ${sparkleSvg('xmas__twinkle xmas__twinkle--c')}
    <button type="button" class="xmas__tag" tabindex="-1" aria-hidden="true">Merry Christmas</button>`;

  /* ------------------------------------------------------------------ */
  /* The Christmas card                                                 */
  /* ------------------------------------------------------------------ */
  const card = document.createElement('div');
  card.className = 'xmas-card';
  card.id = 'xmasCard';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Christmas message from Literacy of Love');
  let sky = '';
  for (let i = 0; i < 22; i += 1) {
    sky += `<span class="xmas-card__dot" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;--d:${(2 + Math.random() * 3).toFixed(1)}s;--delay:${(Math.random() * 3).toFixed(1)}s"></span>`;
  }
  for (let i = 0; i < 9; i += 1) {
    sky += `<span class="xmas-card__fall" style="left:${(8 + Math.random() * 84).toFixed(1)}%;--d:${(5 + Math.random() * 4).toFixed(1)}s;--delay:${(Math.random() * 6).toFixed(1)}s"></span>`;
  }
  const actions = onDonatePage
    ? '<a class="xmas-card__btn xmas-card__btn--primary" href="sponsorship.html">Sponsor a child</a>'
    : `<a class="xmas-card__btn xmas-card__btn--primary" href="donate.html"><span aria-hidden="true">♥</span> Give hope</a>
       <a class="xmas-card__btn xmas-card__btn--ghost" href="sponsorship.html">Sponsor a child</a>`;
  card.innerHTML = `
    <div class="xmas-card__sky">
      ${sky}
      <p class="xmas-card__eyebrow">Christmas ${season} · Literacy of Love</p>
      <h2 class="xmas-card__title">Merry Christmas</h2>
      <svg class="xmas-card__scene" viewBox="0 0 120 120" aria-hidden="true">
        <defs><linearGradient id="xmasBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe7a1" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a1" stop-opacity="0"/></linearGradient></defs>
        <path d="M60 46 L24 100 L96 100 Z" fill="url(#xmasBeam)"/>
        <path d="M18 98 Q39 88 60 97 Q81 88 102 98 L102 104 Q81 95 60 104 Q39 95 18 104 Z" fill="none" stroke="#f6d98f" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M60 97 L60 104 M26 96.5 Q40 91 55 96 M65 96 Q80 91 94 96.5" fill="none" stroke="#f6d98f" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
        <g transform="translate(36 17) scale(.48)">${starSvg('').replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, '')}</g>
      </svg>
    </div>
    <button type="button" class="xmas-card__close" aria-label="Close Christmas message">×</button>
    <div class="xmas-card__body">
      <p class="xmas-card__line" aria-live="polite"></p>
      <div class="xmas-card__actions">${actions}</div>
      <button type="button" class="xmas-card__hide">Hide the star for this season</button>
    </div>`;

  document.body.append(card, wrap);
  const badge = wrap.querySelector('.xmas__badge');
  const tag = wrap.querySelector('.xmas__tag');
  const lineEl = card.querySelector('.xmas-card__line');

  /* ------------------------------------------------------------------ */
  /* Behaviour                                                          */
  /* ------------------------------------------------------------------ */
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
    }, 450);
  };

  const setOpen = (value, { auto = false } = {}) => {
    open = value;
    card.classList.toggle('is-open', open);
    wrap.classList.toggle('is-open', open);
    badge.setAttribute('aria-expanded', String(open));
    window.clearInterval(rotateTimer);
    window.clearTimeout(autoCloseTimer);
    if (open) {
      rotateTimer = window.setInterval(nextLine, 7000);
      if (auto) autoCloseTimer = window.setTimeout(() => setOpen(false), 18000);
    }
  };
  const toggle = () => {
    if (!open) nextLine();
    setOpen(!open);
  };

  badge.addEventListener('click', toggle);
  tag.addEventListener('click', toggle);
  card.querySelector('.xmas-card__close').addEventListener('click', () => {
    setOpen(false);
    badge.focus();
  });
  card.querySelector('.xmas-card__hide').addEventListener('click', () => {
    store('localStorage', HIDE_KEY, String(season));
    setOpen(false);
    wrap.classList.add('is-waiting');
    window.setTimeout(() => { wrap.remove(); card.remove(); }, 600);
    if (typeof window.showNotification === 'function') window.showNotification('Christmas star hidden. Merry Christmas!');
  });
  ['pointerenter', 'focusin'].forEach((t) => card.addEventListener(t, () => window.clearTimeout(autoCloseTimer)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });

  /* Settle into the corner (with a burst of light after a flight) */
  const arrive = (landed) => {
    wrap.classList.remove('is-waiting');
    if (landed) {
      wrap.classList.add('is-landing');
      window.setTimeout(() => wrap.classList.remove('is-landing'), 1000);
    }
    window.setTimeout(() => wrap.classList.add('is-idle'), landed ? 900 : 400);
    if (firstPage) {
      store('sessionStorage', GREET_KEY, '1');
      window.setTimeout(() => setOpen(true, { auto: true }), landed ? 450 : 900);
    }
  };

  /* The shooting-star entrance: an arc across the screen with a trail of light */
  const fly = () => {
    const target = wrap.getBoundingClientRect();
    const ex = target.left + target.width / 2;
    const ey = target.top + target.height / 2;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sx = vw + 50;
    const sy = Math.max(90, vh * 0.16);
    const qx = vw * 0.42;
    const qy = Math.max(70, vh * 0.08);
    const flyer = document.createElement('div');
    flyer.className = 'xmas-flyer';
    flyer.innerHTML = starSvg('');
    flyer.firstElementChild.style.cssText = 'width:100%;height:100%;display:block';
    document.body.appendChild(flyer);
    const duration = vw < 600 ? 1350 : 1750;
    const t0 = performance.now();
    let lastX = sx;
    let lastY = sy;
    const colours = ['#fff8dc', '#ffe08a', '#f6c453', '#ffffff', '#ffd36b'];
    const step = (now) => {
      const raw = Math.min(1, (now - t0) / duration);
      const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - ((-2 * raw + 2) ** 3) / 2;
      const u = 1 - t;
      const x = u * u * sx + 2 * u * t * qx + t * t * ex;
      const y = u * u * sy + 2 * u * t * qy + t * t * ey;
      const scale = 0.75 + Math.sin(raw * Math.PI) * 0.45;
      // leans into its path (no spinning, so the Santa hat stays on top)
      const lean = -16 * (1 - raw) + Math.sin(raw * Math.PI * 3) * 5;
      flyer.style.transform = `translate(${x}px, ${y}px) rotate(${lean.toFixed(2)}deg) scale(${scale})`;
      // trail of light along the path
      const dist = Math.hypot(x - lastX, y - lastY);
      const count = Math.min(5, Math.ceil(dist / 9));
      for (let i = 0; i < count; i += 1) {
        const k = i / count;
        const dot = document.createElement('span');
        const size = 2 + Math.random() * (raw < 0.85 ? 6 : 4);
        const c = colours[Math.floor(Math.random() * colours.length)];
        dot.className = 'xmas-dust';
        dot.style.cssText = `left:${lastX + (x - lastX) * k + (Math.random() - 0.5) * 10}px;top:${lastY + (y - lastY) * k + (Math.random() - 0.5) * 10}px;`
          + `width:${size}px;height:${size}px;background:${c};box-shadow:0 0 ${size * 2}px ${c};`
          + `--dx:${((Math.random() - 0.5) * 26).toFixed(1)}px;--dy:${(8 + Math.random() * 24).toFixed(1)}px;`
          + `--life:${Math.round(700 + Math.random() * 600)}ms;--o:${(0.6 + Math.random() * 0.4).toFixed(2)}`;
        document.body.appendChild(dot);
        window.setTimeout(() => dot.remove(), 1400);
      }
      lastX = x;
      lastY = y;
      if (raw < 1) {
        requestAnimationFrame(step);
      } else {
        flyer.remove();
        arrive(true);
      }
    };
    requestAnimationFrame(step);
  };

  const start = () => {
    const hiddenHere = document.body.classList.contains('sim-in-view') || document.body.classList.contains('menu-open');
    if (firstPage && !reduceMotion && !document.hidden && !hiddenHere) fly();
    else arrive(false);
  };
  // two frames so the page has painted before the entrance begins
  requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(start, firstPage ? 250 : 0)));
})();
