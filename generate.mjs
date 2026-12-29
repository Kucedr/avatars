#!/usr/bin/env node
// Original square (1:1) cartoon avatars, two styles: people + creatures. The name is the seed:
// the same name always gives the same avatar. Everything moves only on hover.
// Hover works when the SVG is inline, in <object>, or opened directly; an <img> tag shows the still frame.
// Usage: node generate.mjs [Name ...]   (no names = built-in list)
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { matrix } from './matrix.mjs';
import { ROLES, agent } from './agents.mjs';
import assert from 'node:assert';

import { ink as K, paper as PAPER, accentFor } from './palette.mjs';

const CSS = `.a :is(.bd,.t,.el,.er,.e){transform-box:fill-box}.a .hd{transform-box:view-box;transform-origin:50px 84px}
.bd,.t,.el,.er{transform-origin:50% 100%}.e{transform-origin:50% 50%}
.a:hover .bd{animation:bob .8s ease-in-out infinite}.a:hover .hd{animation:tilt 1.6s ease-in-out infinite}
.a:hover .e{animation:blink 1.6s .1s infinite}
.a:hover .t{animation:wob .5s ease-in-out infinite alternate}
.a:hover .el{animation:twL .9s infinite}.a:hover .er{animation:twR .9s .15s infinite}
@keyframes bob{0%,100%{transform:none}25%{transform:scale(1.05,.95)}60%{transform:translateY(-4px) scale(.97,1.03)}}
@keyframes tilt{0%,100%{transform:none}30%{transform:rotate(-5deg)}70%{transform:rotate(4deg)}}
@keyframes blink{0%,8%,14%,100%{transform:none}11%{transform:scaleY(.1)}}
@keyframes wob{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}
@keyframes twL{0%,60%,100%{transform:none}70%{transform:rotate(-14deg)}80%{transform:rotate(4deg)}}
@keyframes twR{0%,60%,100%{transform:none}70%{transform:rotate(14deg)}80%{transform:rotate(-4deg)}}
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
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const S = (w = 2.2) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- shared pieces ----------
const background = color => `<rect width="100" height="100" fill="${color}"/>`;
function eyes(x, size) {
  return `<g class="e" fill="${K}">${[-x,x].map(cx => `<circle cx="${cx}" r="${size}"/><circle cx="${cx-1}" cy="-1" r="1.1" fill="${PAPER}"/>`).join('')}</g>`;
}

// ---------- creatures ----------
const HEAD_SHAPES = [
  'M10 58C10 35 26 22 50 22S90 35 90 58Q90 87 50 87T10 58Z',
  'M11 56Q11 22 50 22T89 56C89 76 72 88 50 88S11 76 11 56Z',
  'M8 60C8 41 25 22 50 22S92 41 92 60Q92 86 50 86T8 60Z',
];
const SIDE_TOPS = { // drawn behind the body, one per side (s = -1 left, 1 right)
  catEars: (s, x, y, c) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M-12-5Q9-31 10-19L12 12Z" fill="${c}" ${S()}/><path d="M-5-4L6-15L7 3Z" fill="${K}"/></g>`,
  bearEars: (s, x, y, c) => `<circle cx="${x+s*3}" cy="27" r="13" fill="${c}" ${S()}/><circle cx="${x+s*3}" cy="27" r="7.5" fill="${K}"/>`,
  bunny: (s, x, y, c) => `<g transform="translate(${x} 23) rotate(${s*22})"><ellipse rx="9" ry="19" fill="${c}" ${S()}/><ellipse rx="4.5" ry="13" fill="${K}"/></g>`,
  feelers: (s, x, y, c, acc) => `<path d="M${x} ${y + 4}Q${x} ${y - 8} ${x + s * 7} ${y - 16}" fill="none" ${S()}/><circle cx="${x + s * 7}" cy="${y - 18}" r="4" fill="${acc}" ${S()}/>`,
};
const CENTER_TOPS = { // one piece at the top center
  antenna: (t, c, acc) => `<path d="M50 ${t + 6}V${t - 10}" ${S()}/><circle cx="50" cy="${t - 13}" r="4.5" fill="${acc}" ${S()}/>`,
  sprout: t => `<path d="M50 ${t + 6}V${t - 6}" ${S()}/><path d="M50 ${t - 6}c-2-8-10-10-14-8 2 6 8 9 14 8zM50 ${t - 6}c2-8 10-10 14-8-2 6-8 9-14 8z" fill="${K}" ${S(2)}/>`,
};
function creature(r, seed) {
  const tone = accentFor(seed);
  const shape = r.pick(HEAD_SHAPES);
  const spacing = r.pick([12, 14, 16]);
  const c = r.chance(.5) ? PAPER : tone;
  const bg = c === PAPER ? tone : PAPER;
  const acc = K;
  const top = r.pick([...Object.keys(SIDE_TOPS), ...Object.keys(CENTER_TOPS)]);
  const behind = SIDE_TOPS[top]
    ? [-1, 1].map(s => `<g class="${s < 0 ? 'el' : 'er'}">${SIDE_TOPS[top](s, 50 + s * 23, 35, c, acc)}</g>`).join('')
    : `<g class="t">${CENTER_TOPS[top](22, c, acc)}</g>`;
  const expression = r.pick([
    eyes(spacing, 4), eyes(spacing, 3.2),
    `<path class="e" d="M-20 1q5-8 10 0M10 1q5-8 10 0" fill="none" ${S(3)}/>`,
    `<g fill="none" ${S()}><circle cx="-14" r="10"/><circle cx="14" r="10"/><path d="M-4 0h8"/></g>${eyes(14,3.2)}`,
  ]);
  const smile = r.pick([
    `<path d="M-7 11q7 9 14 0" fill="none" ${S(2.6)}/>`,
    `<path d="M-7 11Q0 13 7 11C6 21-6 21-7 11" fill="${K}"/>`,
    `<path d="M-7 12q3 6 7 0q4 6 7 0" fill="none" ${S()}/>`,
  ]);
  const animal = ['catEars','bearEars','bunny'].includes(top);
  const muzzle = animal ? `<ellipse cy="12" rx="13" ry="10" fill="${bg}"/>
    <path d="M-4 6Q0 4 4 6Q0 14-4 6" fill="${K}"/><path d="M0 9v3" ${S(1.6)}/>` : '';
  const whiskers = top === 'catEars' ? `<path d="M17 8l17-4M17 12l18 3M-17 8l-17-4M-17 12l-18 3" ${S(1.3)}/>` : '';
  const body = r.pick([c, K, bg]);
  return background(bg) + `<g class="bd">${behind}
    <ellipse cx="50" cy="111" rx="33" ry="36" fill="${body}" ${S()}/>
    <path d="${shape}" fill="${c}" ${S()}/>
    <g transform="translate(50 ${r.pick([49,52,55])}) rotate(${r.pick([-7,-4,0,4,7])})">${muzzle}${expression}${smile}${whiskers}</g></g>`;
}

// ---------- people ----------
// Faces are centered at (50, 45). The jaw and chin vary independently of the hair.
const hairstyles = [
  'short', 'side', 'waves', 'crop', 'bald', 'curls', 'afro', 'bun', 'ponytail', 'long', 'bob', 'fringe'
];
const fringe = {
  short:'M28 46C25 29 27 15 43 14L39 11Q56 8 65 17L70 16L68 20Q77 24 71 46L68 34L64 27Q53 32 37 26L32 32L31 45Z',
  side:'M29 47Q18 19 43 14Q57 7 66 18Q80 22 71 47L68 42Q68 30 62 25Q54 35 33 34L31 45Z',
  waves:'M29 45Q22 40 25 31C16 26 25 16 32 17Q35 8 46 12Q58 4 65 15Q80 13 74 28Q78 34 71 46L68 34L63 26Q57 34 49 29Q39 35 32 30Z',
  crop:'M29 45Q23 15 50 15T71 45L67 31L62 25L50 27L37 25L32 32Z',
  sleek:'M29 46C16 2 84 2 71 46L68 34Q61 32 50 23Q39 32 32 34Z',
  fringe:'M28 49Q20 12 50 12T72 49L68 42L65 32L62 35L58 29L58 35L41 35L39 29L37 35L33 33L31 43Z',
  curls:'M29 47Q22 43 24 36Q16 31 24 23Q22 14 33 15Q37 6 46 12Q54 5 61 13Q71 10 72 21Q82 24 76 33Q80 40 71 47L67 32Q61 35 57 29Q49 36 44 29Q36 35 33 31Z'
};
const hairBack = {
  long:'M20 95C29 70 11 22 37 15Q63 5 74 28C82 46 72 63 84 94Z',
  bob:'M23 73C13 20 31 13 50 13S85 20 77 73Q49 81 23 73Z',
  afro:'M23 70Q10 66 14 54Q3 45 14 34Q9 23 23 20Q23 9 36 11Q45 0 56 10Q71 5 75 18Q89 20 86 31Q98 41 87 53Q92 65 77 70Z',
  bun:'M36 21C29 0 68-4 64 21Z',
  ponytail:'M62 22C92 16 79 56 88 71Q68 68 64 41Z',
};
const frontStyles = {bun:'sleek', ponytail:'sleek', long:'side', bob:'sleek', afro:'curls'};
const skinTones = ['#ffdcc0','#f8c49c','#edaf82','#d88f63','#c27d56','#ad694e'];

function person(r, seed) {
  const bg = accentFor(seed);
  const skin = r.pick(skinTones);
  const ink = r.pick(['#382a2a','#442d28','#312735']);
  const line = (d, fill='none', width=1.5) =>
    `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const solid = (d, fill=ink) => `<path d="${d}" fill="${fill}"/>`;
  const pair = draw => [-1,1].map(s=>`<g transform="translate(50 0) scale(${s} 1)">${draw}</g>`).join('');
  const shirt = r.pick([ink, bg, ink]);
  const hair = r.pick([ink,ink,ink,skinTones.indexOf(skin) < 3 ? skin : ink]);
  const style = r.pick(hairstyles);
  const hat = r.chance(.12) ? 'beanie' : r.chance(.1) ? 'phones' : null;
  const back = hairBack[style] && (hat !== 'beanie' || style === 'long') ? line(hairBack[style],hair) : '';
  const front = frontStyles[style] || style;
  const jaw = r.pick([16,18,19]), chin = r.pick([68,70,72]);
  const head = line(`M29 42C29 8 71 8 71 42L${50+jaw} 55C${47+jaw} 63 56 ${chin} 50 ${chin}S${53-jaw} 63 ${50-jaw} 55Z`,skin);
  const ears = pair(line('M19 43C27 37 26 54 19 54Z',skin) + line('M21 47l1-1', 'none',1.2));
  const brow = r.pick(['M4 40Q9 34 16 40Q10 38 5 41Z','M4 39L13 37L16 39L5 41Z']);
  const eye = r.pick(['M5 45Q10 40 15 44Q10 49 5 45','M5 45Q10 41 15 44Q10 48 5 45']);
  const gaze = pair(solid(brow) + `<g class="e">${solid(eye,bg)}
    <circle cx="10" cy="44.6" r="2.25" fill="${ink}"/><circle cx="10.6" cy="43.9" r=".65" fill="${bg}"/>
    ${line('M5 45Q10 40 15 44','none',1.35)}</g>`);
  const glasses = r.chance(.22) ? pair(line('M3 44Q3 39 17 42Q18 51 10 51Q3 51 3 44ZM17 43L20 42M0 44H3')) : '';
  const nose = line(r.pick(['M49 46L47 53Q49 55 52 54','M50 47L48 52L51 53','M47 53Q50 55 53 53']),'none',1.3);
  const mouth = r.pick([
    line('M43 58Q50 63 57 58M48 63h4','none',1.35),
    line('M43 58Q50 60 57 58Q50 67 43 58Z',bg,1.3),
    solid('M43 58L48 58L50 57.5L52 58L57 57Q51 64 43 58')
  ]);
  let hairline = fringe[front] ? line(fringe[front],hair) : '';
  if (hair === ink && ['side','waves','short','sleek'].includes(front))
    hairline += solid('M31 26Q39 15 54 16Q40 18 31 26',bg);
  if (hat === 'beanie') hairline = line('M26 34C25 1 75 1 74 34Z',ink) + line('M24 28Q50 23 76 28V36Q50 32 24 36Z',bg);
  if (hat === 'phones') hairline += line('M24 48C19 0 81 0 76 48','none',5)
    + `<path d="M24 48C19 0 81 0 76 48" stroke="${bg}" stroke-width="1.5" fill="none"/>`
    + pair(line('M20 41Q28 37 28 47T20 54Z',bg));
  const collar = shirt === ink ? bg : ink;
  const bust = line('M6 105Q6 86 19 82L38 75H62L81 82Q94 86 94 105Z',shirt)
    + solid('M33 77Q50 107 67 77L60 75H40Z',collar)
    + line('M41 59L40 72L35 77Q50 99 65 77L60 72L59 59Z',skin)
    + solid('M41 63H59V69L40 76Z');
  return background(bg) + back + bust + `<g class="hd">${ears}${head}${gaze}${glasses}${nose}${mouth}${hairline}</g>`;
}
// ---------- output ----------
const STYLES = { people: person, creatures: creature, agents: agent };
function avatar(style, name, standalone = true) {
  const h = hash(style + ':' + name), body = STYLES[style](rng(h), h, name);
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
const diceOnly = process.argv[2] === '--dicebear-only';
const names = [...new Set(process.argv.slice(2).length ? process.argv.slice(2) : NAMES)];
const namesFor = style => style === 'agents' ? Object.keys(ROLES) : names; // agents have their own cast

const catalog = {};
for (const style of diceOnly ? [] : Object.keys(STYLES)) {
  mkdirSync(`avatars/${style}`, { recursive: true });
  catalog[style] = namesFor(style).map(name => {
    writeFileSync(`avatars/${style}/${file(name)}.svg`, avatar(style, name));
    return { name, file: file(name), svg: avatar(style, name, false), role: ROLES[name]?.[0] };
  });
}
if (!diceOnly) {
  mkdirSync('avatars/matrix', { recursive: true });
  catalog.matrix = matrix.map(({ name, svg }) => {
    writeFileSync(`avatars/matrix/${file(name)}.svg`, svg);
    return { name, file: file(name) };
  });
}
const dicebear = ['cats', 'dogs', 'sprouts', 'voxel-bot', 'gaze', 'moods'];
for (const style of dicebear) {
  const dir = `avatars/${style}`;
  mkdirSync(dir, { recursive: true });
  const files = readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
  if (files.length) catalog[style] = files.map(f => ({ name: f.slice(0, -4) }));
}
const template = readFileSync('gallery.html', 'utf8');
function gallery(path, data) {
  if (!Object.keys(data).length) return;
  writeFileSync(path, template.replace('/* avatar styles */', CSS)
    .replace('/* catalog */{}', () => JSON.stringify(data).replaceAll('<', '\\u003c')));
}
if (!diceOnly) gallery('index.html', { people: catalog.people, creatures: catalog.creatures, agents: catalog.agents, matrix: catalog.matrix });
gallery('dicebear.html', Object.fromEntries(Object.entries(catalog).filter(([style]) => dicebear.includes(style))));

// self-check: deterministic, square, and every name looks different within a style
for (const style of diceOnly ? [] : Object.keys(STYLES)) {
  const list = namesFor(style);
  assert.equal(avatar(style, list[0]), avatar(style, list[0]));
  const looks = list.map(n => avatar(style, n).replace(/aria-label="[^"]*"|p[0-9a-z]+(?=[")])/g, ''));
  assert(looks.every(s => !s.includes('NaN') && s.startsWith('<svg') && s.includes('viewBox="0 0 100 100"')));
  const dupes = looks.length - new Set(looks).size;
  if (dupes) console.warn(`${style}: ${dupes} look-alike avatar(s)`);
}
if (!diceOnly) console.log(`${names.length * 2 + namesFor('agents').length + matrix.length} avatars in index.html`);
