import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SRC = new URL('../content/cover-art/', import.meta.url);
const OUT = new URL('../public/cover-art/', import.meta.url);
const ORANGE = '#ff7b42';
const SLOTS = 24;

const stagger = Array.from({ length: SLOTS }, (_, i) => {
  const n = i + 1;
  const bob = (4.6 + (n % 3) * 0.7).toFixed(1);
  return `svg>:nth-child(${n}){animation-delay:${n * 60}ms,${-n * 410}ms;animation-duration:.8s,${bob}s}`;
}).join('');

const MOTION = [
  'svg>*{transform-box:fill-box;transform-origin:center;animation:pop .8s cubic-bezier(.34,1.56,.64,1) backwards,bob 5s ease-in-out infinite}',
  stagger,
  `[fill="${ORANGE}"],[stroke="${ORANGE}"]{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-in-out infinite}`,
  '[stroke-dasharray]{animation:march 1.6s linear infinite}',
  '@keyframes pop{from{opacity:0;scale:.82;rotate:-3deg}}',
  '@keyframes bob{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -7px;rotate:.9deg}}',
  '@keyframes pulse{0%,100%{opacity:.8;scale:1;filter:drop-shadow(0 0 0 rgba(255,123,66,0))}50%{opacity:1;scale:1.07;filter:drop-shadow(0 0 7px rgba(255,123,66,.6))}}',
  '@keyframes march{to{stroke-dashoffset:-18}}',
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}',
].join('');

mkdirSync(OUT, { recursive: true });
let written = 0;
for (const name of readdirSync(SRC).filter(file => file.endsWith('.svg'))) {
  const source = readFileSync(new URL(name, SRC), 'utf8');
  const animated = source.replace(/<svg([^>]*)>/, `<svg$1><style>${MOTION}</style>`);
  writeFileSync(new URL(name, OUT), animated);
  written += 1;
}
console.log(`Wrote ${written} animated covers to public/cover-art/`);
