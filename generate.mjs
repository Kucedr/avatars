#!/usr/bin/env node
// Original square (1:1) cartoon avatars, two styles: people + creatures. The name is the seed:
// the same name always gives the same avatar. Everything moves only on hover.
// Hover works when the SVG is inline, in <object>, or opened directly; an <img> tag shows the still frame.
// Usage: node generate.mjs [Name ...]   (no names = built-in list)
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert';

const K = '#1d1b2c'; // ink
const COLORS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#748ffc', '#9775fa',
  '#f783ac', '#e599f7', '#a9e34b', '#3bc9db', '#ff8787', '#63e6be'];
const BGS = ['#fff4e6', '#e7f5ff', '#f3f0ff', '#ebfbee', '#fff0f6', '#fff9db', '#e3fafc', '#f8f0fc', '#f1f3f5'];
const DARK_BGS = ['#1e1b4b', '#2b2d42', '#14342b', '#3b1f2b'];
const SKINS = ['#ffe0bd', '#ffdbb4', '#f1c27d', '#e0ac69', '#d4a373', '#c68642', '#8d5524', '#5c3a21'];
const HAIRS = ['#2c1b18', '#4a312c', '#724133', '#a55728', '#b58143', '#d6b370', '#d9d4d4', '#c93305',
  '#6c5ce7', '#ff6b9a', '#20c997'];

const CSS = `.a *{transform-box:fill-box}.a .hd{transform-box:view-box;transform-origin:50px 84px}
.bd,.t,.el,.er,.h{transform-origin:50% 100%}.e,.ry{transform-origin:50% 50%}
.hw{transform:translateY(36px);transition:transform .4s cubic-bezier(.3,1.5,.5,1)}
.a:hover .bd{animation:bob .8s ease-in-out infinite}.a:hover .hd{animation:tilt 1.6s ease-in-out infinite}
.a:hover .e{animation:blink 1.6s .1s infinite}.a:hover .p{animation:look 1.6s ease-in-out infinite}
.a:hover .br{animation:brow 1.6s ease-in-out infinite}.a:hover .t{animation:wob .5s ease-in-out infinite alternate}
.a:hover .el{animation:twL .9s infinite}.a:hover .er{animation:twR .9s .15s infinite}
.a:hover .hw{transform:none}.a:hover .h{animation:wave .35s ease-in-out infinite alternate}
.a:hover .bg{animation:drift 2s linear infinite}.a:hover .ry{animation:spin 10s linear infinite}
@keyframes bob{0%,100%{transform:none}25%{transform:scale(1.05,.95)}60%{transform:translateY(-4px) scale(.97,1.03)}}
@keyframes tilt{0%,100%{transform:none}30%{transform:rotate(-5deg)}70%{transform:rotate(4deg)}}
@keyframes blink{0%,8%,14%,100%{transform:none}11%{transform:scaleY(.1)}}
@keyframes look{0%,100%{transform:none}30%,45%{transform:translateX(-2px)}70%,85%{transform:translateX(2px)}}
@keyframes brow{0%,100%{transform:none}20%,40%{transform:translateY(-2.5px)}}
@keyframes wob{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}
@keyframes twL{0%,60%,100%{transform:none}70%{transform:rotate(-14deg)}80%{transform:rotate(4deg)}}
@keyframes twR{0%,60%,100%{transform:none}70%{transform:rotate(14deg)}80%{transform:rotate(-4deg)}}
@keyframes wave{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
@keyframes drift{to{transform:translate(-10px,-10px)}}@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.a *{animation:none!important;transition:none!important}}`;

function hash(str) {
  let h = 1779033703 ^ str.length;
  for (const c of str) { h = Math.imul(h ^ c.codePointAt(0), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
  return (h ^ h >>> 16) >>> 0;
}
function rng(seed) { // mulberry32
  let a = seed;
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.chance = p => r() < p;
  return r;
}
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) +
  parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const S = (w = 2.5) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- shared pieces ----------
const TILES = {
  dots: `<circle cx="5" cy="5" r="1.4" fill="#000"/>`,
  stripes: `<path d="M-1 1l2-2M0 10L10 0M9 11l2-2" stroke="#000" stroke-width="2.2"/>`,
  checker: `<path d="M0 0h5v5H0zM5 5h5v5H5z" fill="#000"/>`,
  grid: `<path d="M0 .5h10M.5 0v10" stroke="#000"/>`,
  plus: `<path d="M5 3v4M3 5h4" stroke="#000" stroke-width="1.2" stroke-linecap="round"/>`,
};
function background(r, id) {
  const dark = r.chance(0.15), bg = dark ? r.pick(DARK_BGS) : r.pick(BGS);
  const ink = dark ? '#fff' : K, kind = r.pick([...Object.keys(TILES), 'rays', 'plain']);
  let deco = '';
  if (kind === 'rays') {
    const rays = Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6, w = Math.PI / 24, p = t => `${(50 + 90 * Math.cos(t)).toFixed(1)} ${(50 + 90 * Math.sin(t)).toFixed(1)}`;
      return `M50 50L${p(a - w)}L${p(a + w)}Z`;
    }).join('');
    deco = `<path class="ry" d="${rays}" fill="${ink}" opacity="${dark ? 0.1 : 0.06}"/>`;
  } else if (kind !== 'plain') {
    deco = `<defs><pattern id="p${id}" width="10" height="10" patternUnits="userSpaceOnUse">${TILES[kind].replaceAll('#000', ink)}</pattern></defs>` +
      `<g class="bg"><rect x="-10" y="-10" width="130" height="130" fill="url(#p${id})" opacity="${dark ? 0.14 : 0.08}"/></g>`;
  }
  return `<rect width="100" height="100" fill="${bg}"/>${deco}`;
}
function hand(r, arm, skin) { // hidden below the frame, pops up and waves on hover
  const x = r.chance(0.5) ? v => v : v => 100 - v;
  return `<g class="hw"><g class="h"><path d="M${x(74)} 108Q${x(80)} 96 ${x(84)} 88" fill="none" ${S(8)}/>` +
    `<path d="M${x(74)} 108Q${x(80)} 96 ${x(84)} 88" fill="none" stroke="${arm}" stroke-width="4.5" stroke-linecap="round"/>` +
    `<circle cx="${x(85)}" cy="84" r="6.5" fill="${skin}" ${S()}/></g></g>`;
}
const cheeks = (y, x = 18) => `<ellipse cx="-${x}" cy="${y}" rx="4" ry="2.5" fill="#ff6b8b" opacity=".4"/><ellipse cx="${x}" cy="${y}" rx="4" ry="2.5" fill="#ff6b8b" opacity=".4"/>`;
const freckles = (y, x = 17) => [-1, 1].map(s => `<g fill="${K}" opacity=".35"><circle cx="${s * x}" cy="${y}" r=".8"/><circle cx="${s * (x + 3)}" cy="${y + 1.5}" r=".8"/><circle cx="${s * (x - 1)}" cy="${y + 3}" r=".8"/></g>`).join('');

// ---------- creatures ----------
const BODIES = [ // bust shapes; top = highest y at center, ear = [x offset, y] for side pieces, face = face center y
  { d: 'M22 112V60a28 28 0 0 1 56 0v52z', top: 32, ear: [18, 40], face: 62 },
  { d: 'M20 112V52q0-20 20-20h20q20 0 20 20v60z', top: 32, ear: [21, 36], face: 58 },
  { d: 'M22 112V66c0-20 18-26 28-38 10 12 28 18 28 38v46z', top: 28, ear: [19, 50], face: 66, pointy: true },
  { d: 'M16 112V64c0-22 14-26 34-26s34 4 34 26v48z', top: 38, ear: [25, 44], face: 64 },
  { d: 'M20 112V60a10 10 0 0 1 10-14a12 12 0 0 1 20-10a12 12 0 0 1 20 10a10 10 0 0 1 10 14v52z', top: 35, ear: [22, 46], face: 62 },
  { d: 'M26 112V48a24 24 0 0 1 48 0v64z', top: 24, ear: [16, 32], face: 56 },
];
const SIDE_TOPS = { // drawn behind the body, one per side (s = -1 left, 1 right)
  catEars: (s, x, y, c) => `<path d="M${x + s * 9} ${y + 4}L${x + s * 6} ${y - 16}L${x - s * 8} ${y - 2}Z" fill="${c}" ${S()}/><path d="M${x + s * 5} ${y}L${x + s * 4.5} ${y - 9}L${x - s * 2} ${y - 1}Z" fill="#ffb3c6"/>`,
  bearEars: (s, x, y, c) => `<circle cx="${x + s * 3}" cy="${y - 8}" r="9" fill="${c}" ${S()}/><circle cx="${x + s * 3}" cy="${y - 8}" r="4.5" fill="#ffb3c6"/>`,
  horns: (s, x, y) => `<path d="M${x - s * 5} ${y + 2}Q${x - s * 6} ${y - 12} ${x + s * 4} ${y - 20}Q${x + s} ${y - 10} ${x + s * 7} ${y - 2}Z" fill="#fff1d0" ${S()}/>`,
  feelers: (s, x, y, c, acc) => `<path d="M${x} ${y + 4}Q${x} ${y - 8} ${x + s * 7} ${y - 16}" fill="none" ${S()}/><circle cx="${x + s * 7}" cy="${y - 18}" r="4" fill="${acc}" ${S()}/>`,
};
const CENTER_TOPS = { // one piece at the top center
  antenna: (t, c, acc) => `<path d="M50 ${t + 6}V${t - 12}" ${S()}/><circle cx="50" cy="${t - 15}" r="4.5" fill="${acc}" ${S()}/>`,
  sprout: t => `<path d="M50 ${t + 6}V${t - 6}" ${S()}/><path d="M50 ${t - 6}c-2-8-10-10-14-8 2 6 8 9 14 8zM50 ${t - 6}c2-8 10-10 14-8-2 6-8 9-14 8z" fill="#69db7c" ${S(2)}/>`,
  tuft: (t, c) => `<path d="M38 ${t + 8}L40 ${t - 8}L46 ${t + 2}L50 ${t - 12}L54 ${t + 2}L60 ${t - 8}L62 ${t + 8}Z" fill="${mix(c, '#000000', 0.25)}" ${S()}/>`,
};
const C_EYES = {
  dots: () => `<g class="e"><circle cx="-11" r="3.4" fill="${K}"/><circle cx="11" r="3.4" fill="${K}"/></g>`,
  big: () => `<g class="e"><circle cx="-11" r="7" fill="#fff" ${S()}/><circle cx="11" r="7" fill="#fff" ${S()}/><g class="p"><circle cx="-10" cy="1" r="3.3" fill="${K}"/><circle cx="12" cy="1" r="3.3" fill="${K}"/><circle cx="-9" r="1" fill="#fff"/><circle cx="13" r="1" fill="#fff"/></g></g>`,
  happy: () => `<g class="e" fill="none" ${S()}><path d="M-16 1q5-6 10 0M6 1q5-6 10 0"/></g>`,
  cyclops: () => `<g class="e"><circle cy="-2" r="10" fill="#fff" ${S()}/><g class="p"><circle cx="1" cy="-1" r="4.6" fill="${K}"/><circle cx="2.6" cy="-2.6" r="1.5" fill="#fff"/></g></g>`,
  three: () => `<g class="e">${[[-12, 1], [12, 1], [0, -9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" ${S(2)}/>`).join('')}<g class="p">${[[-12, 1], [12, 1], [0, -9]].map(([x, y]) => `<circle cx="${x + 0.6}" cy="${y + 0.6}" r="2.4" fill="${K}"/>`).join('')}</g></g>`,
  glasses: () => `<g fill="#fff" fill-opacity=".35" ${S(2.2)}><circle cx="-11" r="7.5"/><circle cx="11" r="7.5"/><path d="M-3.5 0h7"/></g><g class="e"><circle cx="-11" r="2.6" fill="${K}"/><circle cx="11" r="2.6" fill="${K}"/></g>`,
  sleepy: () => `<g class="e" fill="${K}"><path d="M-16 0a5 5 0 0 0 10 0zM6 0a5 5 0 0 0 10 0z"/></g>`,
};
const C_MOUTHS = {
  smile: () => `<path d="M-7 10q7 7 14 0" fill="none" ${S()}/>`,
  grin: () => `<path d="M-8 9q8 13 16 0z" fill="${K}" ${S(2)}/><ellipse cy="13.6" rx="3.6" ry="1.8" fill="#ff8fab"/>`,
  o: () => `<ellipse cy="12" rx="3.2" ry="3.8" fill="${K}"/>`,
  fangs: () => `<path d="M-8 10q8 6 16 0" fill="none" ${S()}/><path d="M-4.5 11.8l1.5 3.6 1.5-3.2zM4.5 11.8l-1.5 3.6-1.5-3.2z" fill="#fff" ${S(1.2)}/>`,
  teeth: () => `<rect x="-7" y="8" width="14" height="7" rx="3" fill="#fff" ${S(2)}/><path d="M0 8v7" ${S(1.5)}/>`,
  cat: () => `<path d="M-7 10q3.5 4 7 0q3.5 4 7 0" fill="none" ${S()}/>`,
  flat: () => `<path d="M-5 11h10" ${S()}/>`,
};
function creature(r, id) {
  const body = r.pick(BODIES), c = r.pick(COLORS), acc = r.pick(COLORS.filter(x => x !== c));
  const [ex, ey] = body.ear;
  const topKind = r.pick([...Object.keys(SIDE_TOPS), ...Object.keys(CENTER_TOPS), 'hat', 'none']);
  let behind = '', front = '';
  if (SIDE_TOPS[topKind]) behind = [-1, 1].map(s => `<g class="${s < 0 ? 'el' : 'er'}">${SIDE_TOPS[topKind](s, 50 + s * ex, ey, c, acc)}</g>`).join('');
  else if (CENTER_TOPS[topKind]) behind = `<g class="t">${CENTER_TOPS[topKind](body.top, c, acc)}</g>`;
  else if (topKind === 'hat' && !body.pointy) {
    const t = body.top;
    front = `<g class="t"><path d="M38 ${t + 5}L50 ${t - 20}L62 ${t + 5}Z" fill="${acc}" ${S()}/><circle cx="48" cy="${t - 3}" r="1.8" fill="#fff"/><circle cx="53" cy="${t - 10}" r="1.5" fill="#fff"/><circle cx="50" cy="${t - 21}" r="3.5" fill="#fff" ${S(2)}/></g>`;
  }
  let extra = '';
  if (r.chance(0.35)) extra = `<ellipse cx="50" cy="104" rx="20" ry="16" fill="${mix(c, '#ffffff', 0.45)}" ${S()}/>`;
  else if (r.chance(0.35)) extra = Array.from({ length: 3 }, () => `<circle cx="${(30 + r() * 40).toFixed(1)}" cy="${(84 + r() * 14).toFixed(1)}" r="${(2 + r() * 2.5).toFixed(1)}" fill="${mix(c, '#000000', 0.18)}"/>`).join('');
  const face = (r.chance(0.6) ? cheeks(8) : '') + (r.chance(0.2) ? freckles(5) : '') + r.pick(Object.values(C_EYES))() + r.pick(Object.values(C_MOUTHS))();
  return background(r, id) + `<g class="bd">${behind}<path d="${body.d}" transform="translate(4 2)" fill="${K}" opacity=".14"/>` +
    `<path d="${body.d}" fill="${c}" ${S()}/>${extra}<g transform="translate(50 ${body.face})">${face}</g>${front}</g>` +
    (r.chance(0.5) ? hand(r, c, c) : '');
}

// ---------- people ----------
const HEADS = [
  `<ellipse cx="50" cy="51" rx="22" ry="25"/>`,
  `<circle cx="50" cy="52" r="23"/>`,
  `<rect x="28" y="27" width="44" height="48" rx="18"/>`,
  `<path d="M28 48C28 22 72 22 72 48C72 66 62 78 50 78C38 78 28 66 28 48z"/>`,
];
const curls = [[30, 40, 8], [36, 30, 9], [46, 25, 9], [56, 25, 9], [65, 30, 9], [71, 40, 8]];
const HAIR_FRONT = {
  short: 'M26 52C24 30 34 21 50 21C66 21 76 30 74 52C72 44 68 38 62 36C54 40 40 40 32 37C29 41 27 46 26 52z',
  side: 'M26 54C22 28 36 20 52 20C68 20 78 30 74 54C72 42 66 34 56 32C50 38 36 42 28 44z',
  fringe: 'M26 56C24 28 36 21 50 21C64 21 76 28 74 56L70 56C70 46 68 42 66 40L34 40C32 42 30 46 30 56z',
  spiky: 'M26 50L24 34L32 36L32 24L40 30L44 18L50 28L56 18L60 30L68 24L68 36L76 34L74 50C70 42 62 38 50 38C38 38 30 42 26 50z',
  sleek: 'M26 50C24 30 34 22 50 22C66 22 76 30 74 50C70 38 60 34 50 34C40 34 30 38 26 50z',
  buzz: 'M27 46C26 30 36 23 50 23C64 23 74 30 73 46C68 36 60 33 50 33C40 33 32 36 27 46z',
};
const HAIRDOS = { // [back, front]
  short: [null, 'short'], side: [null, 'side'], spiky: [null, 'spiky'], buzz: [null, 'buzz'], bald: [null, null],
  curly: [null, 'curls'], afro: ['afro', 'curls'], bun: ['bun', 'sleek'], ponytail: ['ponytail', 'sleek'],
  long: ['long', 'side'], bob: ['bob', 'fringe'], longFringe: ['long', 'fringe'],
};
const HAIR_BACK = {
  afro: c => `<circle cx="50" cy="42" r="31" fill="${c}" ${S()}/>`,
  bun: c => `<circle cx="50" cy="18" r="9" fill="${c}" ${S()}/>`,
  ponytail: c => `<path d="M68 34C90 38 92 66 80 82C82 62 78 50 66 44z" fill="${c}" ${S()}/>`,
  long: c => `<path d="M24 50C22 24 78 24 76 50L78 94Q50 100 22 94z" fill="${c}" ${S()}/>`,
  bob: c => `<path d="M25 50C23 24 77 24 75 50L76 74Q50 80 24 74z" fill="${c}" ${S()}/>`,
};
const P_EYES = {
  dots: () => `<g class="e"><circle cx="-9" r="2.8" fill="${K}"/><circle cx="9" r="2.8" fill="${K}"/></g>`,
  ovals: () => `<g class="e"><ellipse cx="-9" rx="2.6" ry="3.4" fill="${K}"/><ellipse cx="9" rx="2.6" ry="3.4" fill="${K}"/><circle cx="-8.2" cy="-1.2" r=".9" fill="#fff"/><circle cx="9.8" cy="-1.2" r=".9" fill="#fff"/></g>`,
  happy: () => `<g class="e" fill="none" ${S(2.2)}><path d="M-13 1q4-5 8 0M5 1q4-5 8 0"/></g>`,
  lashes: () => `<g class="e"><circle cx="-9" r="2.6" fill="${K}"/><circle cx="9" r="2.6" fill="${K}"/><path d="M-11.5-1.5l-2.5-1.5M11.5-1.5l2.5-1.5" ${S(1.4)}/></g>`,
  wide: () => `<g class="e"><ellipse cx="-9" rx="4.6" ry="4" fill="#fff" ${S(1.8)}/><ellipse cx="9" rx="4.6" ry="4" fill="#fff" ${S(1.8)}/><g class="p"><circle cx="-9" cy=".4" r="2.2" fill="${K}"/><circle cx="9" cy=".4" r="2.2" fill="${K}"/></g></g>`,
  sleepy: () => `<g class="e" fill="${K}"><path d="M-12.5 0a3.5 3.5 0 0 0 7 0zM5.5 0a3.5 3.5 0 0 0 7 0z"/></g>`,
};
const BROWS = {
  arc: 'M-13-6q4-3 8 0M5-6q4-3 8 0', flat: 'M-13-7h8M5-7h8', bold: 'M-13-6l8-2M13-6l-8-2', worried: 'M-13-8l8 2M13-8l-8 2',
};
const NOSES = {
  arc: `<path d="M-1 3q-3 4 1 5" fill="none" ${S(1.8)}/>`, line: `<path d="M0 1v5h-2" fill="none" ${S(1.8)}/>`,
  curve: `<path d="M-2.5 7q2.5 1.8 5 0" fill="none" ${S(1.8)}/>`, button: null, // button uses skin shade, set below
};
const P_MOUTHS = {
  smile: () => `<path d="M-6 13q6 6 12 0" fill="none" ${S(2.2)}/>`,
  grin: () => `<path d="M-7 12q7 11 14 0z" fill="${K}" ${S(1.8)}/><ellipse cy="16.2" rx="3.2" ry="1.5" fill="#ff8fab"/>`,
  teeth: () => `<path d="M-7 12q7 10 14 0z" fill="#fff" ${S(1.8)}/>`,
  smirk: () => `<path d="M-5 15q5 3 9-2" fill="none" ${S(2.2)}/>`,
  o: () => `<ellipse cy="15" rx="2.6" ry="3" fill="${K}"/>`,
  tongue: () => `<path d="M-6 13q6 5 12 0" fill="none" ${S(2.2)}/><path d="M-2.5 15q0 5 2.5 5t2.5-5z" fill="#ff8fab" ${S(1.4)}/>`,
};
function person(r, id) {
  const skin = r.pick(SKINS), shade = mix(skin, '#7a3b1e', 0.22), hairC = r.pick(HAIRS), shirt = r.pick(COLORS);
  const acc = r.pick(COLORS.filter(x => x !== shirt));
  const [back, frontKind] = HAIRDOS[r.pick(Object.keys(HAIRDOS))];
  const hat = r.chance(0.12) ? 'beanie' : r.chance(0.1) ? 'phones' : null;
  const head = r.pick(HEADS).replace('/>', ` fill="${skin}" ${S()}/>`);
  let front = '';
  if (hat === 'beanie') front = `<path d="M25 40C25 16 75 16 75 40z" fill="${acc}" ${S()}/><rect x="23" y="34" width="54" height="9" rx="4" fill="${mix(acc, '#000000', 0.15)}" ${S()}/><circle cx="50" cy="20" r="5" fill="#fff" ${S(2)}/>`;
  else if (frontKind === 'curls') front = curls.map(([x, y, rad]) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${hairC}" ${S()}/>`).join('');
  else if (frontKind) front = `<path d="${HAIR_FRONT[frontKind]}" fill="${hairC}" ${S()}/>`;
  if (hat === 'phones') front += `<path d="M24 54C22 16 78 16 76 54" fill="none" ${S(6)}/><path d="M24 54C22 16 78 16 76 54" fill="none" stroke="${acc}" stroke-width="2.5"/><rect x="19" y="46" width="9" height="15" rx="4" fill="${acc}" ${S()}/><rect x="72" y="46" width="9" height="15" rx="4" fill="${acc}" ${S()}/>`;
  const beard = r.chance(0.12), stache = !beard && r.chance(0.08);
  const brow = mix(hairC, '#000000', 0.3);
  const glasses = r.chance(0.22) ? r.pick([
    `<g fill="#fff" fill-opacity=".3" ${S(1.8)}><circle cx="-9" r="6"/><circle cx="9" r="6"/><path d="M-3 0h6"/></g>`,
    `<g fill="#fff" fill-opacity=".3" ${S(1.8)}><rect x="-15.5" y="-4.5" width="12" height="9" rx="2.5"/><rect x="3.5" y="-4.5" width="12" height="9" rx="2.5"/><path d="M-3.5-1h7"/></g>`,
  ]) : '';
  const noseKind = r.pick(Object.keys(NOSES));
  const face = (r.chance(0.45) ? cheeks(8, 14) : '') + (r.chance(0.2) ? freckles(5, 13) : '') +
    (beard ? `<path d="M-20 4C-20 26 20 26 20 4C16 14 8 18 0 18C-8 18-16 14-20 4z" fill="${hairC}" ${S(1.8)}/>` : '') +
    r.pick(Object.values(P_EYES))() + `<path class="br" d="${BROWS[r.pick(Object.keys(BROWS))]}" fill="none" stroke="${brow}" stroke-width="2.4" stroke-linecap="round"/>` +
    glasses + (NOSES[noseKind] ?? `<ellipse cy="6" rx="2.4" ry="1.8" fill="${shade}"/>`) +
    (stache ? `<path d="M-7 12q3.5-3 7 0q3.5-3 7 0q-3.5 3-7 1q-3.5 2-7-1z" fill="${hairC}" ${S(1.2)}/>` : '') +
    r.pick(Object.values(P_MOUTHS))();
  const earring = r.chance(0.2) ? `<circle cx="28" cy="60.5" r="1.8" fill="${r.pick(['#ffd43b', '#e9ecef'])}" ${S(1)}/><circle cx="72" cy="60.5" r="1.8" fill="${r.pick(['#ffd43b', '#e9ecef'])}" ${S(1)}/>` : '';
  const bald = !frontKind && !hat;
  return background(r, id) +
    (back && hat !== 'beanie' || back === 'long' ? `<g class="hd">${HAIR_BACK[back](hairC)}</g>` : '') +
    `<path d="M12 112V98c0-13 15-19 38-19s38 6 38 19v14z" transform="translate(4 2)" fill="${K}" opacity=".14"/>` +
    `<path d="M12 112V98c0-13 15-19 38-19s38 6 38 19v14z" fill="${shirt}" ${S()}/>` +
    `<g class="hd"><path d="M43 64v15q7 5 14 0V64z" fill="${skin}" ${S()}/><path d="M43 66q7 7 14 0v4q-7 6-14 0z" fill="${shade}" opacity=".6"/>` +
    `<circle cx="28" cy="54" r="5.5" fill="${skin}" ${S()}/><circle cx="72" cy="54" r="5.5" fill="${skin}" ${S()}/>${earring}` +
    `${head}${bald ? `<path d="M38 33q6-4 12-4" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>` : ''}` +
    `<g transform="translate(50 52)">${face}</g>${front}</g>` + (r.chance(0.5) ? hand(r, shirt, skin) : '');
}

// ---------- output ----------
const STYLES = { people: person, creatures: creature };
function avatar(style, name, standalone = true) {
  const h = hash(style + ':' + name), body = STYLES[style](rng(h), h.toString(36));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="a" role="img" aria-label="${esc(name)}">` +
    (standalone ? `<style>${CSS}</style>` : '') + body + '</svg>';
}
const file = name => name.replace(/[^\p{L}\p{N}._-]+/gu, '_');

const NAMES = `Aaliyah Aarav Abel Ada Adele Adrian Ahmed Aiden Aisha Akira Alba Alejandro Alex Alice Amara Amelia Amir Ana
Anika Anton Arjun Aria Arlo Astrid Aurora Ava Axel Aya Beatrice Bella Ben Bianca Bodhi Bruno Caleb Camila Carlos Carmen
Cecilia Chen Chiara Chloe Clara Cosmo Dalia Dante Daniel Darius Diego Dina Dmitri Eden Elena Eli Elif Eliza Emil Emma Enzo
Esme Ethan Eva Ezra Fatima Felix Finn Flora Freya Gabriel Gemma Gia Grace Greta Gus Hana Harald Harper Hazel Hiro Hugo
Ibrahim Ida Ilsa Imani Ines Iris Isabella Ivan Ivy Jack Jade Jamal Javier Jin Joel Juno Kai Kaia Kamal Kenji Kian Kira
Kofi Lara Lars Layla Leah Leila Leo Levi Liam Lila Lina Lior Lola Luca Lucas Lucia Luna Mabel Malik Marco Maria Maya Mateo
Max Mei Mia Mila Milo Mina Mira Mohammed Nadia Naomi Nash Nia Nico Nina Noah Noor Nora Odin Olga Oliver Olivia Omar Oscar
Otto Paloma Pia Pablo Priya Quinn Rafael Rania Ravi Remy Riley Rio Rosa Ruby Rumi Sakura Sami Samuel Sana Sara Sebastian
Selma Sergio Sofia Sophie Stella Suki Tara Teo Theo Thiago Tomas Uma Valentina Vera Victor Violet Wanda Wei Willa William
Xavier Xia Yara Yasmin Yuki Yusuf Zain Zara Zeke Zoe Zion`.split(/\s+/);
const names = [...new Set(process.argv.slice(2).length ? process.argv.slice(2) : NAMES)];

let cards = '';
for (const style of Object.keys(STYLES)) {
  mkdirSync(`avatars/${style}`, { recursive: true });
  cards += `<h2 id="${style}">${style}</h2><div class="grid">`;
  for (const n of names) {
    writeFileSync(`avatars/${style}/${file(n)}.svg`, avatar(style, n));
    cards += `<figure>${avatar(style, n, false)}<figcaption><a href="avatars/${style}/${file(n)}.svg">${esc(n)}</a></figcaption></figure>`;
  }
  cards += '</div>';
}
// older sets already in avatars/ (e.g. the DiceBear download) are listed too; this script never deletes them
const others = readdirSync('avatars', { withFileTypes: true }).filter(d => d.isDirectory() && !STYLES[d.name]).map(d => d.name).sort();
for (const style of others) {
  cards += `<h2 id="${style}">${style.replaceAll('-', ' ')} <small>DiceBear</small></h2><div class="grid">`;
  for (const f of readdirSync(`avatars/${style}`).filter(f => f.endsWith('.svg')).sort()) {
    const n = esc(f.slice(0, -4));
    cards += `<figure><img src="avatars/${style}/${f}" alt="${n}" loading="lazy"><figcaption><a href="avatars/${style}/${f}">${n}</a></figcaption></figure>`;
  }
  cards += '</div>';
}
writeFileSync('index.html', `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Avatars</title>
<style>body{font:14px system-ui,sans-serif;margin:0;background:#f4f4f5;color:#18181b}
nav{position:sticky;top:0;z-index:1;background:#fff;padding:12px 16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #e4e4e7}
nav a{color:inherit;text-decoration:none;padding:4px 12px;border-radius:99px;background:#f4f4f5;text-transform:capitalize}
nav span{margin-left:auto;color:#71717a}h2{margin:24px 16px 8px;text-transform:capitalize}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;padding:0 16px 16px}
figure{margin:0;text-align:center}figure svg,figure img{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:18px;background:#fff}h2 small{font-weight:400;color:#a1a1aa}
figcaption a{color:#52525b;text-decoration:none}${CSS}</style>
<nav>${[...Object.keys(STYLES), ...others].map(s => `<a href="#${s}">${s.replaceAll("-", " ")}</a>`).join("")}<span>Hover an avatar to animate</span></nav>${cards}`);

// self-check: deterministic, square, and every name looks different within a style
for (const style of Object.keys(STYLES)) {
  assert.equal(avatar(style, names[0]), avatar(style, names[0]));
  const looks = names.map(n => avatar(style, n).replace(/aria-label="[^"]*"|p[0-9a-z]+(?=[")])/g, ''));
  assert(looks.every(s => !s.includes('NaN') && s.startsWith('<svg') && s.includes('viewBox="0 0 100 100"')));
  const dupes = looks.length - new Set(looks).size;
  if (dupes) console.warn(`${style}: ${dupes} look-alike avatar(s)`);
}
console.log(`${names.length * Object.keys(STYLES).length} avatars → avatars/{${Object.keys(STYLES)}}/<name>.svg, gallery → index.html`);
