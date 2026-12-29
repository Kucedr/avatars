#!/usr/bin/env node
// Original square (1:1) cartoon avatars, two styles: people + creatures. The name is the seed:
// the same name always gives the same avatar. Everything moves only on hover.
// Hover works when the SVG is inline, in <object>, or opened directly; an <img> tag shows the still frame.
// Usage: node generate.mjs [Name ...]   (no names = built-in list)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { animateBot } from './bot-motion.mjs';
import { person } from './people.mjs';
import { matrix } from './matrix.mjs';
import assert from 'node:assert';

import { ink as K, paper as PAPER, accentFor } from './palette.mjs';

// Only animated groups pivot around their own bounds. Mirrored features
// use the SVG coordinate system for their translate/scale transforms.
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
  const cheeks = [-1,1].map(s => `<ellipse cx="${s*23}" cy="7" rx="5" ry="2.8" fill="#ed7768" opacity=".48"/>`).join('');
  return background(bg) + `<g class="bd">${behind}
    <ellipse cx="50" cy="111" rx="33" ry="36" fill="${body}" ${S()}/>
    <path d="M26 86Q50 102 74 86" fill="none" stroke="${body===K ? bg : K}" stroke-width="3"/>
    <path d="${shape}" fill="${c}" ${S()}/>
    <path d="M22 42Q28 31 43 29" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".55"/>
    <path d="M17 68Q50 94 83 68Q76 85 50 85T17 68" fill="${K}" opacity=".10"/>
    <g transform="translate(50 ${r.pick([49,52,55])}) rotate(${r.pick([-7,-4,0,4,7])})">${cheeks}${muzzle}${expression}${smile}${whiskers}</g></g>`;
}

// ---------- output ----------
const STYLES = { people: person, creatures: creature };
function avatar(style, name, standalone = true) {
  const h = hash(style + ':' + name), body = STYLES[style](rng(h), h);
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

const catalog = {};
for (const style of diceOnly ? [] : Object.keys(STYLES)) {
  mkdirSync(`avatars/${style}`, { recursive: true });
  catalog[style] = names.map(name => {
    writeFileSync(`avatars/${style}/${file(name)}.svg`, avatar(style, name));
    return { name, file: file(name), svg: avatar(style, name, false) };
  });
}
if (!diceOnly) {
  mkdirSync('avatars/bots/animated', { recursive: true });
  catalog.bots = readdirSync('avatars/bots').filter(f => f.endsWith('.png')).sort().map(f => {
    const file = f.slice(0, -4);
    const source = `avatars/bots/${file}.svg`;
    const vector = existsSync(source);
    const motion = vector && animateBot(file, readFileSync(source, 'utf8'));
    const animated = motion ? `avatars/bots/animated/${file}.svg` : null;
    if (motion) writeFileSync(animated, motion);
    return { file, name: file === "soundengineer" ? "Sound Engineer" : file[0].toUpperCase() + file.slice(1), ext: 'png', vector, animated };
  });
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
if (!diceOnly) gallery('index.html', { bots: catalog.bots, people: catalog.people, creatures: catalog.creatures, matrix: catalog.matrix });
gallery('dicebear.html', Object.fromEntries(Object.entries(catalog).filter(([style]) => dicebear.includes(style))));

// self-check: deterministic, square, and every name looks different within a style
for (const style of diceOnly ? [] : Object.keys(STYLES)) {
  assert.equal(avatar(style, names[0]), avatar(style, names[0]));
  const looks = names.map(n => avatar(style, n).replace(/aria-label="[^"]*"|p[0-9a-z]+(?=[")])/g, ''));
  assert(looks.every(s => !s.includes('NaN') && s.startsWith('<svg') && s.includes('viewBox="0 0 100 100"')));
  const dupes = looks.length - new Set(looks).size;
  if (dupes) console.warn(`${style}: ${dupes} look-alike avatar(s)`);
}
if (!diceOnly) console.log(`${names.length * 2 + matrix.length + catalog.bots.length} avatars in index.html`);
