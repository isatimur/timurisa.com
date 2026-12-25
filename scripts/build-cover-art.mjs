import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SRC = new URL('../content/cover-art/', import.meta.url);
const OUT = new URL('../public/cover-art/', import.meta.url);
const ORANGE = '#ff7b42';
const CREAM = '#f0eee7';
const SLOTS = 24;
const SPARKS = 7;
const PERSONALITIES = ['hop', 'wiggle', 'sway', 'jelly'];

function hash(text) {
  let value = 2166136261;
  for (const char of text) {
    value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  return value;
}

function seeded(seed) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const stagger = Array.from({ length: SLOTS }, (_, i) => {
  const n = i + 1;
  const period = (3.4 + (n % 4) * 0.55).toFixed(2);
  return `svg>:nth-child(${n}){animation-delay:${n * 55}ms,${-n * 410}ms;animation-duration:.9s,${period}s}`;
}).join('');

const KEYFRAMES = [
  '@keyframes pop{0%{opacity:0;scale:.5 1.3;rotate:-8deg;translate:0 24px}60%{opacity:1;scale:1.12 .9;rotate:2deg;translate:0 -6px}100%{scale:1;rotate:0deg;translate:0 0}}',
  '@keyframes hop{0%,100%{translate:0 0;scale:1 1}18%{translate:0 0;scale:1.06 .92}45%{translate:0 -13px;scale:.97 1.05}70%{translate:0 0;scale:1.04 .95}85%{scale:.99 1.01}}',
  '@keyframes wiggle{0%,100%{rotate:0deg}20%{rotate:-3.2deg}40%{rotate:2.6deg}60%{rotate:-1.6deg}80%{rotate:1deg}}',
  '@keyframes sway{0%,100%{translate:-7px 0;rotate:-1.4deg}50%{translate:7px -4px;rotate:1.4deg}}',
  '@keyframes jelly{0%,100%{scale:1 1}25%{scale:1.07 .94}50%{scale:.95 1.06}75%{scale:1.04 .97}}',
  '@keyframes pulse{0%,100%{opacity:.8;scale:1;filter:drop-shadow(0 0 0 rgba(255,123,66,0))}50%{opacity:1;scale:1.1;filter:drop-shadow(0 0 9px rgba(255,123,66,.75))}}',
  '@keyframes march{to{stroke-dashoffset:-18}}',
  '@keyframes twinkle{0%,100%{opacity:0;scale:0;rotate:0deg}50%{opacity:1;scale:1;rotate:90deg}}',
].join('');

function motionFor(personality) {
  return [
    `svg>*{transform-box:fill-box;transform-origin:center;animation:pop .9s cubic-bezier(.34,1.56,.64,1) backwards,${personality} 4s ease-in-out infinite}`,
    stagger,
    `[fill="${ORANGE}"],[stroke="${ORANGE}"]{animation:pulse 2s ease-in-out infinite}`,
    '[stroke-dasharray]{animation:march 1.2s linear infinite}',
    'svg>.spark{animation:twinkle 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}',
    KEYFRAMES,
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}.spark{display:none}}',
  ].join('');
}

function sparkPath(x, y, size) {
  const waist = size * 0.28;
  const points = [
    [x, y - size],
    [x + waist, y - waist],
    [x + size, y],
    [x + waist, y + waist],
    [x, y + size],
    [x - waist, y + waist],
    [x - size, y],
    [x - waist, y - waist],
  ];
  return `M${points.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L')}Z`;
}

function sparklesFor(slug) {
  const next = seeded(hash(slug));
  return Array.from({ length: SPARKS }, (_, i) => {
    const x = 24 + next() * 392;
    const y = 24 + next() * 582;
    const size = 5 + next() * 7;
    const delay = (-next() * 2.6).toFixed(2);
    const duration = (1.8 + next() * 1.8).toFixed(2);
    const fill = i % 3 === 0 ? ORANGE : CREAM;
    return `<path class="spark" fill="${fill}" style="animation-delay:${delay}s;animation-duration:${duration}s" d="${sparkPath(x, y, size)}"/>`;
  }).join('');
}

mkdirSync(OUT, { recursive: true });
let written = 0;
for (const name of readdirSync(SRC).filter(file => file.endsWith('.svg'))) {
  const slug = name.replace(/\.svg$/, '');
  const personality = PERSONALITIES[hash(slug) % PERSONALITIES.length];
  const source = readFileSync(new URL(name, SRC), 'utf8');
  const animated = source
    .replace(/<svg([^>]*)>/, `<svg$1><style>${motionFor(personality)}</style>`)
    .replace(/<\/svg>\s*$/, `${sparklesFor(slug)}</svg>`);
  writeFileSync(new URL(name, OUT), animated);
  written += 1;
}
console.log(`Wrote ${written} animated covers to public/cover-art/`);
