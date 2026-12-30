// Agent portraits in the style of kucedr.com's bots: a softly shaded, painterly bust on a warm flat
// (or night / dusk) backdrop, holding a prop that says what the agent does. Original characters.
// The name picks the role, prop and backdrop; the hash of the name picks the face.

export const ROLES = {
  Ledger: ['Bookkeeping', 'calculator'], Beacon: ['Alerts', 'phone'], Easel: ['Illustration', 'palette'],
  Prism: ['Analytics', 'chart'], Comet: ['Deploys', 'rocket', 'night'], Lantern: ['On-call', 'lantern', 'night'],
  Spanner: ['Fixes and upkeep', 'wrench'], Lens: ['Photo edits', 'camera'], Ember: ['Morning briefs', 'mug'],
  Tally: ['QA checklists', 'clipboard'], Sieve: ['Inbox triage', 'envelope'], Almanac: ['Scheduling', 'calendar'],
  Echo: ['Podcasts', 'microphone'], Bridge: ['Translation', 'globe'], Trellis: ['Garden plans', 'sprout'],
  Spark: ['Brainstorms', 'bulb'], Vault: ['Security', 'shield'], Tempo: ['Playlists', 'notes'],
  Scout: ['Hiking routes', 'map', 'dusk'], Rudder: ['Sprint planning', 'sticky'], Nib: ['Copywriting', 'pen'],
  Lodestar: ['Stargazing', 'telescope', 'night'], Plumb: ['Code review', 'review'], Relay: ['Support', 'chat'],
  Tide: ['Weather', 'umbrella'], Sundial: ['Focus timer', 'hourglass'], Pulse: ['Fitness', 'dumbbell'],
  Fable: ['Bedtime stories', 'book', 'night'], Kernel: ['Shell scripts', 'laptop'], Bearing: ['Trip planning', 'compass', 'dusk'],
  Docket: ['Meeting notes', 'notebook'], Gazette: ['News digests', 'newspaper'],
};

const FLAT = ['#c95a73', '#ee7a26', '#f0a07a', '#e2a93b', '#4f8e8a', '#8d63aa', '#d8654b', '#6b90c2', '#7aa46a'];
const SKINS = [ // base, shade, lips
  ['#f7d7bf', '#e3b199', '#c9767a'], ['#efc09d', '#d79c7b', '#c06a62'], ['#dca47e', '#c18562', '#a8594d'],
  ['#be8058', '#a0643f', '#8e4a3c'], ['#94603f', '#784a2f', '#6e3a2e'], ['#6e432b', '#58331f', '#5a2d24'],
];
const HAIRS = [['#1e1612', '#4f3c30'], ['#3a2418', '#75503a'], ['#5c3520', '#9a6644'], ['#7a3a1e', '#bd6e40'],
  ['#b8b2aa', '#efebe5'], ['#c4934f', '#ecc88a'], ['#2c2a2e', '#a3a1a6']];
const CLOTH = ['#1f6b6b', '#3f5a2e', '#1f2a44', '#7a2a3a', '#c99227', '#ece0c8', '#5a3a6b', '#a6512b', '#3a3a40', '#4a6a90', '#8c3b2e'];
const SCARVES = ['#d9a23a', '#c0392b', '#2f7d6d', '#e8d9b5', '#7a3a6b', '#3f6fae'];
const IRIS = ['#3b2416', '#5a3a22', '#4d5a2e', '#3e5870', '#2a1c14'];
const DARK = '#22150f';

const f = n => +n.toFixed(1);
const mix = (a, b, t) => '#' + [1, 3, 5].map(i =>
  Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const far = (a, b) => [1, 3, 5].reduce((s, i) => s + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0) > 140;
const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const C = (cx, cy, r, fill, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${x}/>`;
const R = (x, y, w, h, rx, fill, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${e}/>`;
const G = (t, s) => `<g transform="${t}">${s}</g>`;
const both = s => s + G('matrix(-1 0 0 1 100 0)', s); // mirror around x = 50
const op = o => ` opacity="${o}"`;
const spark = (x, y, s, c) => P(`M${x} ${f(y - s)}Q${x} ${y} ${f(x + s)} ${y}Q${x} ${y} ${x} ${f(y + s)}Q${x} ${y} ${f(x - s)} ${y}Q${x} ${y} ${x} ${f(y - s)}Z`, c);

// ---------- hair: back (behind body), drape (over shoulders, behind face), front (over forehead) ----------
function curlRing(r, c, dark, shine, { cx, cy, rx, ry, n, from, to, min, max }) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = (from + (to - from) * i / (n - 1)) * Math.PI / 180, rad = f(min + r() * (max - min));
    const x = f(cx + rx * Math.cos(a)), y = f(cy + ry * Math.sin(a));
    out += C(f(x + .7), f(y + .9), rad, dark) + C(x, y, rad, c)
      + L(`M${f(x - rad * .55)} ${y}q${f(rad * .5)} ${f(-rad * .6)} ${f(rad * 1.1)} ${f(-rad * .25)}`, shine, .8, op(.7));
  }
  return out;
}
const HAIR = {
  curls: (r, c, d, s) => ({
    back: P('M28 48C21 34 25 15 38 11C46 6 58 6 65 11C77 16 80 34 72 48Z', d)
      + curlRing(r, c, d, s, { cx: 50, cy: 30, rx: 21, ry: 18, n: 17, from: 165, to: 375, min: 4.5, max: 6.5 }),
    front: curlRing(r, c, d, s, { cx: 50, cy: 33, rx: 15, ry: 9, n: 7, from: 195, to: 345, min: 3.4, max: 4.6 }),
  }),
  afro: (r, c, d, s) => ({
    back: `<ellipse cx="50" cy="31" rx="26" ry="24" fill="${c}"/>`
      + curlRing(r, c, d, s, { cx: 50, cy: 31, rx: 25, ry: 23, n: 24, from: 150, to: 390, min: 3.8, max: 5.4 })
      + curlRing(r, c, d, s, { cx: 50, cy: 27, rx: 16, ry: 13, n: 12, from: 160, to: 380, min: 3.4, max: 4.6 }),
    front: P('M32.5 40Q31 16.5 50 16Q69 16.5 67.5 40Q61 29 50 29Q39 29 32.5 40Z', c)
      + curlRing(r, c, d, s, { cx: 50, cy: 30, rx: 15, ry: 11, n: 6, from: 200, to: 340, min: 2.6, max: 3.4 }),
  }),
  locs: (r, c, d, s) => {
    let drape = '';
    for (const x of [27, 30.5, 34]) {
      const end = f(86 + r() * 10);
      drape += L(`M${x + 3} 30C${x - 2} 48 ${x + 3} 66 ${x - 1} ${end}`, c, 3.4) + L(`M${x + 2.4} 31C${x - 2.6} 48 ${x + 2.4} 66 ${x - 1.6} ${end - 1}`, s, .8, op(.55));
    }
    return {
      back: P('M30 32Q30 12 50 12Q70 12 70 32L73 84H27Z', d),
      drape: both(drape),
      front: P('M32 38Q30 15 50 13.5Q70 15 68 38Q62 25 50 23.5Q38 25 32 38Z', c)
        + both(L('M50 15Q41 17 35.5 30M50 16Q44 19 39.5 27', s, .8, op(.6))),
    };
  },
  bun: (r, c, d, s) => ({
    front: C(50, 11.5, 7.5, c) + L('M45.5 9.5Q50 5.5 54.5 9.5M46 13Q50 10.5 54 13.5', s, .8, op(.7))
      + P('M32.5 39Q31 17 50 16Q69 17 67.5 39Q66 27 58 23Q50 26.5 42 23Q34 27 32.5 39Z', c)
      + both(L('M41 23.5Q44.5 18.5 48 16.5', s, .8, op(.6)) + L('M34.4 31Q31.6 39 33.8 47', c, .9)),
  }),
  waves: (r, c, d, s) => ({
    back: P('M30 34C27 52 31 70 24 92H76C69 70 73 52 70 34Q68 13 50 13Q32 13 30 34Z', d),
    drape: both(P('M33.5 35C29 48 33 60 28 72C25 80 29 88 25 97H35.5C37.5 88 33.5 80 37.5 71C40.5 60 36.5 48 38 37Z', c)
      + L('M32.6 44C30.5 56 33.5 66 29.5 78', s, .8, op(.6))),
    front: P('M32.5 41Q30 17 50 16Q70 17 67.5 41Q66 28.5 60 24Q52 30.5 38 27Q34 32 32.5 41Z', c)
      + L('M60 18Q51 22 40 24M63 22Q56 27 47 27.5', s, .8, op(.6)),
  }),
  braid: (r, c, d, s) => {
    let braid = '';
    for (let i = 0; i < 8; i++) {
      const x = f(62.5 + i * 1.3), y = f(58 + i * 5.2);
      braid += `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="3.4" transform="rotate(${i % 2 ? 28 : -28} ${x} ${y})" fill="${c}"/>`
        + L(`M${f(x - 2)} ${f(y - .6)}q2-1.6 4 0`, s, .7, op(.6));
    }
    return {
      back: P('M31 34C28 50 31 62 28 70H72C69 62 72 50 69 34Q68 13 50 13Q32 13 31 34Z', d),
      drape: P('M33.5 35C29 48 33 60 28 72C25 80 29 88 25 97H35.5C37.5 88 33.5 80 37.5 71C40.5 60 36.5 48 38 37Z', c)
        + P('M66 36C69 45 67 52 63 57L61 55C64 50 64 44 62 38Z', c) + braid,
      front: P('M32.5 41Q30 17 50 16Q70 17 67.5 41Q66 28.5 60 24Q52 30.5 38 27Q34 32 32.5 41Z', c)
        + L('M60 18Q51 22 40 24M63 22Q56 27 47 27.5', s, .8, op(.6)),
    };
  },
  swept: (r, c, d, s) => ({
    front: C(40, 16, 5, c) + C(48, 12.5, 5.5, c) + C(57, 13, 5.5, c) + C(64, 18, 5, c)
      + P('M32.5 41Q30 28 33 22Q36 13 46 12Q54 9 62 13Q70 17 68 28Q68 34 67.5 41Q66 31 63 27Q57 25 52 26Q42 24 37 28Q34 32 32.5 41Z', c)
      + L('M37 24Q42 14 52 13M47 25Q53 15 63 17M57 25Q63 20 66 26', s, .8, op(.7))
      + both(P('M33 38L33.5 47.5H35L35.6 37Z', c)),
  }),
  crop: (r, c, d, s) => ({
    front: P('M33 39Q31 18 50 17Q69 18 67 39Q66 28 61 25Q50 22.5 39 25Q34 28 33 39Z', c)
      + Array.from({ length: 16 }, () => C(f(37 + r() * 26), f(19 + r() * 6), .35, s, op(.5))).join(''),
  }),
  part: (r, c, d, s) => ({
    front: P('M32.5 41Q30 18 46 15Q60 12 66 20Q69 27 67.5 41Q66 30 62 26Q52 22.5 41 26Q36 30 32.5 41Z', c)
      + P('M40 26Q45 14.5 62 17Q53 18.5 48 24Z', s, op(.45)) + both(P('M33 38L33.5 46H35L35.6 37Z', c)),
  }),
  bob: (r, c, d, s) => ({
    back: P('M29 36Q28 13 50 13Q72 13 71 36L72.5 63Q66 66 62 62L38 62Q34 66 27.5 63Z', d),
    front: P('M32.5 39Q32 16.5 50 16Q68 16.5 67.5 39L66 34Q62 30 60 31Q55 29 50 30Q44 29 40 31Q36 30 34 34Z', c)
      + both(P('M30 34Q28.5 50 30.5 63L37 62Q34 50 35.5 36Z', c) + L('M38 22Q44 18.5 50 18.5', s, .8, op(.6))),
  }),
  straight: (r, c, d, s) => ({
    back: P('M30 36Q28 14 50 14Q72 14 70 36L73 88H27Z', d),
    drape: both(P('M33 36Q30 60 29 92H36.5Q36 62 37.5 38Z', c) + L('M32.6 44Q31 64 31 84', s, .7, op(.55))),
    front: P('M32.5 41Q32 18 50 17Q68 18 67.5 41Q64 26.5 50 22Q36 26.5 32.5 41Z', c)
      + both(L('M49 19.5Q40 23 36 32', s, .8, op(.6))),
  }),
  bald: () => ({ front: `<ellipse cx="44" cy="24" rx="6" ry="2.6" fill="#fff"${op(.2)} transform="rotate(-12 44 24)"/>` }),
};
const STYLE_POOL = ['curls', 'afro', 'locs', 'bun', 'waves', 'braid', 'swept', 'crop', 'part', 'bob', 'straight', 'bald', 'scarf'];

// ---------- clothes: drawn over the torso ----------
function torso(r, c, x) {
  const d = mix(c, '#000000', .22), l = mix(c, '#ffffff', .18);
  const base = P('M2 101C3 88 12 81.5 26 79L41 75.5Q50 80.5 59 75.5L74 79C88 81.5 97 88 98 101Z', c);
  const looks = {
    hoodie: () => P('M29 82C31 73 39 70.5 43 72L50 85L57 72C61 70.5 69 73 71 82C64 85 57 88 50 89.5C43 88 36 85 29 82Z', d)
      + L('M46 86.5L45 97M54 86.5L55 96', '#efe6d6', 1.1),
    blazer: () => P('M41 75.5Q50 80.5 59 75.5L56 101H44Z', '#f1e6d2') + both(P('M40.5 76L34.5 80.5L39.5 85.5L37 88.5L45 101H47.5L43.5 84Z', d))
      + P('M50 81Q43.5 76 42.5 81.5Q44.5 84.5 50 81ZM50 81Q56.5 76 57.5 81.5Q55.5 84.5 50 81Z', '#f1e6d2')
      + L('M49.2 82L46.5 92M50.8 82L53.5 91', '#f1e6d2', 1.8) + C(50, 81, 1.6, '#ddcfb7'),
    sweater: () => P('M40 75.5Q50 81.5 60 75.5L61.8 78.4Q50 85.5 38.2 78.4Z', d) + Array.from({ length: 23 }, (_, i) => {
      const px = 5 + i * 4.1, y0 = f(px < 26 ? 80 + 21 * ((26 - px) / 24) ** 2 : px > 74 ? 80 + 21 * ((px - 74) / 24) ** 2 : 84);
      return L(`M${f(px)} ${y0}V101`, d, .7, op(.4));
    }).join(''),
    scarf: () => P('M38.5 74.5Q50 83 61.5 74.5L63.5 81Q50 89.5 36.5 81Z', x) + P('M53 83L57.5 101H47.5L49 85Z', mix(x, '#000000', .1))
      + L('M49 90H56.5M48.5 95H57.2', mix(x, '#000000', .28), .9),
    turtleneck: () => P('M42.3 68Q50 71.5 57.7 68L58.5 78.5Q50 83 41.5 78.5Z', d)
      + L('M42.6 71.5Q50 75 57.4 71.5M42.4 75Q50 78.6 57.6 75', mix(d, '#000000', .25), .6),
    shawl: () => P('M41 75.5Q50 80.5 59 75.5L54 92Q50 95 46 92Z', d)
      + Array.from({ length: 14 }, () => spark(f(8 + r() * 84), f(86 + r() * 13), .9, '#e6b24c')).join('')
      + L('M26 79Q37 86 43 101M74 79Q63 86 57 101', '#e6b24c', 1.2),
    shirt: () => both(P('M41 75.5L37.5 81.5L46 84.5L50 80Z', l)) + L('M50 80V101', d, .6) + C(50, 87, .7, l) + C(50, 93, .7, l) + C(50, 99, .7, l),
    tee: () => L('M41 75.8Q50 81.5 59 75.8', d, 1.6),
  };
  return base + looks[r.pick(Object.keys(looks))]()
    + P('M60 76L74 79C88 81.5 97 88 98 101H67Z', '#000', op(.16)) + P('M26 79C12 81.5 3 88 2 101H13Q16 87 26 79Z', '#fff', op(.08));
}

// ---------- props: what the agent does ----------
const note = (x, y, c) => G(`translate(${x} ${y})`, L('M0 9V.4M8 7V-1.6', c, 1.1) + P('M-.5-.2L8.5-2.4V-.6L-.5 1.6Z', c)
  + `<ellipse cx="-1.8" cy="9.2" rx="2.4" ry="1.8" transform="rotate(-20 -1.8 9.2)" fill="${c}"/><ellipse cx="6.2" cy="7.2" rx="2.4" ry="1.8" transform="rotate(-20 6.2 7.2)" fill="${c}"/>`);
const magnifier = (x, y) => L(`M${x + 6.5} ${y + 6.5}L${x + 16} ${y + 18}`, '#5a3a28', 4.2) + C(x, y, 8.2, '#d8eef8', op(.35))
  + C(x, y, 8.2, 'none', ' stroke="#3a3a42" stroke-width="2.4"') + L(`M${x - 4.5} ${y - 3.5}Q${x - 2.5} ${y - 6} ${x + .5} ${y - 6.2}`, '#fff', 1, op(.8));
const PROPS = {
  laptop: () => P('M57 101L60.6 81Q61.2 78.4 64 78.4H95.6Q98.6 78.4 98 81L95.4 101Z', '#9ea4ad')
    + P('M57 101L60.6 81Q61.2 78.4 64 78.4H66.5Q63.8 78.4 63.2 81L59.6 101Z', '#7d838c') + C(78.5, 89, 7, '#8ff0ff', op(.18))
    + L('M74.5 85.6L71.4 88.9L74.4 92.2M83 85.6L86.1 88.9L83.1 92.2M80.3 84.6L77.3 93.2', '#8ff0ff', 1.4),
  book: (k) => `<ellipse cx="50" cy="86" rx="32" ry="16" fill="url(#${k.id}l)"/>`
    + P('M43 91V83h2v-2.5h1V83h1.6v-5l2.4-3 2.4 3v5H54v-2.5h1V83h2v8Z', '#ffd66e', op(.9))
    + [[30, 78, 1.6], [37, 72, 1.1], [62, 74, 1.4], [70, 80, 1], [55, 68, 1]].map(([x, y, s]) => spark(x, y, s, '#ffeab0')).join('')
    + P('M16 101L19.5 89.5Q34 84 50 89.5Q66 84 80.5 89.5L84 101Z', '#4a2418')
    + P('M20.5 92.5Q35 86.5 49.6 91.2V101H19.5Z', '#f4e7c9') + P('M79.5 92.5Q65 86.5 50.4 91.2V101H80.5Z', '#e9d8b2')
    + both(L('M24 95.5Q35 91 47 94.2M24.5 98.5Q35 94 47 97.2', '#cdb98f', .5)),
  compass: () => C(80, 87, 9.5, '#b8862f') + C(80, 87, 8, '#d9a640') + C(80, 87, 6.6, '#f6ecd4')
    + L('M80 81.4V82.6M80 91.4V92.6M74.4 87H75.6M84.4 87H85.6', '#7a5a2a', .6)
    + P('M80 81.8L81.7 87H78.3Z', '#c0392b') + P('M80 92.2L81.7 87H78.3Z', '#2b2b30') + C(80, 87, .8, '#b8862f')
    + C(80, 76.4, 1.6, 'none', ' stroke="#b8862f" stroke-width="1"'),
  notebook: () => G('rotate(-10 80 92)', R(66, 78, 26, 30, 2, '#1f2a44') + R(66, 78, 3, 30, 1, '#2d3b5e') + R(86, 78, 1.2, 30, 0, '#c0392b')
    + [['#e74c3c', 70], ['#f1c40f', 74], ['#3498db', 78], ['#2ecc71', 82]].map(([c, x]) => R(x, 75.5, 2.6, 4, .6, c)).join('')),
  review: () => G('rotate(-6 74 92)', R(58, 79, 26, 26, 1.2, '#fbf7ef') + [[62, 83, 10, '#c678dd'], [64, 86.5, 14, '#61afef'], [64, 90, 8, '#98c379'],
    [62, 93.5, 12, '#e5c07b'], [64, 97, 9, '#61afef']].map(([x, y, w, c]) => L(`M${x} ${y}h${w}`, c, 1.4)).join('')) + magnifier(80, 86),
  mug: (k) => L('M70 79q-2-3 0-6t0-6M76 79q-2-3 0-6t0-6', '#fff', .9, op(.55)) + L('M83 87.5Q89.5 87.5 89.5 92T83 96.5', '#e8e2d6', 2.6)
    + P('M64 84.5H83V96.5Q83 101 78.5 101H68.5Q64 101 64 96.5Z', '#f3eee4') + R(64, 89, 19, 3, 0, k.acc)
    + `<ellipse cx="73.5" cy="84.5" rx="9.5" ry="2" fill="#5a3522"/>`,
  map: () => G('rotate(8 22 92)', R(8, 82, 28, 20, 1, '#efe0bb') + R(6, 81, 4, 22, 2, '#d8c08e') + R(34, 81, 4, 22, 2, '#d8c08e')
    + L('M13 97Q16 88 22 92T31 86', '#b5482f', 1, ' stroke-dasharray="1.4 1.3"') + L('M30 84.5l2.4 2.4M32.4 84.5l-2.4 2.4', '#b5482f', 1)
    + L('M13 89l2.5-3.5 2.5 3.5M17.5 89l2-2.6 2 2.6', '#7a6a48', .8)),
  camera: () => G('rotate(-8 78 92)', R(62, 84, 32, 19, 3.5, '#2b2b31') + R(68, 80.5, 10, 5, 1.5, '#2b2b31') + R(84, 82, 6, 3, 1, '#c9c9cf')
    + C(78, 93.5, 7.4, '#45454d') + C(78, 93.5, 5.4, '#14141a') + C(78, 93.5, 3.6, '#2f5675') + C(76.6, 92.1, 1.1, '#fff', op(.7))),
  palette: () => P('M60 93C57 83 69 78 82 79.5C95 81 99.5 90 93 96C89 99.5 82 97.5 78 101H65C61.5 99.5 60.5 96 60 93Z', '#c99a60')
    + `<ellipse cx="70" cy="93.5" rx="3" ry="2.3" fill="#8a6234"/>`
    + [['#e74c3c', 75, 84], ['#f1c40f', 82, 83], ['#3498db', 89, 86.5], ['#2ecc71', 90, 92.5], ['#ffffff', 84, 95]].map(([c, x, y]) => C(x, y, 2.4, c)).join('')
    + L('M91 101L71 81', '#8a5a32', 1.6) + L('M71 81L68 78', '#c9c9cf', 2) + L('M68 78L65.5 75.5', '#e74c3c', 2.2),
  calculator: () => G('rotate(-8 78 92)', R(65, 78, 25, 30, 3, '#e9e4da') + R(68, 81, 19, 6.5, 1.2, '#2f4a3a') + L('M77 84.2h8', '#9fe0a8', 1.4)
    + Array.from({ length: 16 }, (_, i) => R(68 + i % 4 * 5, f(90 + Math.floor(i / 4) * 4.4), 4, 3.4, .8, i === 7 ? '#f08a24' : '#c5bdb0')).join('')),
  clipboard: () => G('rotate(6 78 92)', R(64, 78, 27, 32, 2.5, '#a8743f') + R(67, 82, 21, 26, 1, '#fbf8f2') + R(72, 76, 11, 5, 1.5, '#9aa3ad')
    + [86, 91, 96].map(y => L(`M69.5 ${y}l1.4 1.5 2.6-3`, '#2e9e5b', 1.1) + L(`M76 ${y}h9`, '#c9c2b6', 1.2)).join('')),
  envelope: () => G('rotate(-10 78 90)', R(62, 81, 32, 21, 1.5, '#f7f0e3') + L('M62.6 81.8L78 93L93.4 81.8', '#d8cbb3', 1)
    + L('M62.6 101.4L74 91.5M93.4 101.4L82 91.5', '#e5dac6', .8)
    + P('M78 96.2C73.6 93 74.2 89.6 76.4 89.6Q77.6 89.6 78 90.8Q78.4 89.6 79.6 89.6C81.8 89.6 82.4 93 78 96.2Z', '#d9534f')),
  calendar: () => G('rotate(5 78 92)', R(64, 79, 27, 25, 2, '#fbf7f0') + R(64, 79, 27, 7, 2, '#d9534f') + R(64, 83, 27, 3, 0, '#d9534f')
    + L('M70 77.5V81M85 77.5V81', '#55555c', 1.4)
    + Array.from({ length: 15 }, (_, i) => C(f(68.5 + i % 5 * 4.5), f(90 + Math.floor(i / 5) * 4.5), 1, '#cfc6b8')).join('')
    + C(77.5, 94.5, 2.4, 'none', ' stroke="#d9534f" stroke-width="1"')),
  microphone: () => L('M78 101V92.5', '#2b2b31', 2.2) + L('M70.5 81Q70.5 92.5 78 92.5Q85.5 92.5 85.5 81', '#2b2b31', 1.3)
    + R(72.5, 70, 11, 17, 5.5, '#3c3c44') + L('M74 74H82M73.5 77H82.5M73.5 80H82.5M74 83H82', '#6a6a74', .6) + R(72.5, 79.5, 11, 1.6, 0, '#c9a24a'),
  wrench: () => G('rotate(-38 80 88)', R(77, 82, 6, 24, 3, '#a3acb6') + P('M76.5 71.4A7.5 7.5 0 1 0 83.5 71.4V76.5H76.5Z', '#a3acb6')
    + L('M78.4 84V100', '#d6dce2', .8)),
  chart: () => G('rotate(-6 78 92)', R(61, 78, 34, 25, 3, '#23262c') + R(63.5, 80.5, 29, 20, 1.2, '#f6f2ea')
    + [[67, 8, '#4f8fd6'], [72.5, 12, '#f0a23a'], [78, 6, '#59b48a'], [83.5, 15, '#e0607e']].map(([x, h, c]) => R(x, 98 - h, 4, h, .6, c)).join('')
    + L('M67 88L72.5 84L78 87L85.5 81', '#2b2b31', .8)),
  sprout: () => L('M78 87V76', '#3f8a46', 1.4) + P('M78 80C72 80.5 67.5 76 68.5 72C74 71.5 78 75 78 80Z', '#5bb15e')
    + P('M78 77C84 77.5 88.5 72 87.5 68C81.5 67.5 78 72 78 77Z', '#6cc06b') + L('M77.5 79.5Q73 76.5 70 73M78.5 76.5Q83 73 86 69.5', '#3f8a46', .6)
    + P('M67.5 89H88.5L85.5 101H70.5Z', '#c4673d') + R(66, 85.5, 24, 4.5, 1.2, '#d77f50'),
  bulb: (k) => C(78, 80, 15, `url(#${k.id}l)`) + L('M78 61.5V64.5M65 67l2.2 2.2M91 67l-2.2 2.2M60.5 80h3M92.5 80h3', '#fff0b0', 1.2)
    + P('M78 71.5A8 8 0 0 0 73.4 86V90.5H82.6V86A8 8 0 0 0 78 71.5Z', '#ffe28a') + L('M75.6 84.5L76.8 80.5L78 83L79.2 80.5L80.4 84.5', '#e08a2a', .8)
    + R(73.4, 90.5, 9.2, 2.4, .6, '#a8adb5') + R(73.8, 93, 8.4, 2.2, .6, '#8e939b') + R(75, 95.2, 6, 2, 1, '#6d727a'),
  shield: () => P('M78 73L91 77.5V87C91 95 85 99.5 78 102C71 99.5 65 95 65 87V77.5Z', '#2f7d6d')
    + P('M78 76.2L88 79.8V87.2C88 93.5 83.5 97 78 99C72.5 97 68 93.5 68 87.2V79.8Z', '#3d9a86')
    + C(78, 85.5, 2.6, '#f3e6c8') + P('M76.6 87H79.4L80.2 93H75.8Z', '#f3e6c8'),
  notes: () => note(70, 80, '#fff') + G('scale(.7)', note(122, 100, '#fff')) + spark(66, 72, 1.4, '#fff'),
  rocket: () => G('rotate(32 80 86)', P('M77 94Q80 106 83 94Z', '#ffb03b') + P('M78.3 94Q80 101 81.7 94Z', '#fff1b8')
    + P('M75.6 88L70.5 96.5L76 95Z', '#e2483d') + P('M84.4 88L89.5 96.5L84 95Z', '#e2483d')
    + P('M80 70C85.5 75 86.5 84.5 84.5 94H75.5C73.5 84.5 74.5 75 80 70Z', '#f4f1ea')
    + P('M80 70C82.5 72.3 84 75.5 84.8 79H75.2C76 75.5 77.5 72.3 80 70Z', '#e2483d') + C(80, 84, 2.6, '#5aa9d6', ' stroke="#9aa3ad" stroke-width="1"')),
  globe: () => L('M65.5 80A13.5 13.5 0 0 0 88 97', '#b8862f', 1.6) + R(73, 98.5, 10, 3, 1, '#8a6328') + C(78, 87, 10, '#4a8fca')
    + P('M72 81Q75 78.5 78 80.5Q77 84 74 84.5Q71.5 84 72 81ZM79 86Q83 84 85.5 86.5Q85 91 81.5 93Q79 91 79 86ZM71 89Q73.5 88.5 74.5 91Q73 94 71.5 92.5Z', '#74c06f')
    + `<ellipse cx="78" cy="87" rx="4.5" ry="10" fill="none" stroke="#fff" stroke-width=".5"${op(.45)}/>` + L('M68 87H88', '#fff', .5, op(.45)),
  sticky: () => [['#ffe36e', 62, 79, -10], ['#ff9fb5', 76, 82, 7], ['#9fe3c4', 68, 90, -3]].map(([c, x, y, a]) =>
    G(`rotate(${a} ${x + 8} ${y + 8})`, R(x, y, 16, 16, 1, c) + L(`M${x + 3} ${y + 5}h9M${x + 3} ${y + 8.5}h7M${x + 3} ${y + 12}h8`, '#000', .8, op(.25)))).join(''),
  pen: () => G('rotate(-7 76 92)', R(60, 80, 30, 26, 1, '#fbf6ec') + L('M64 86h20M64 90h22M64 94h17M64 98h21', '#c8bfae', .8))
    + G('rotate(42 82 86)', R(79.5, 70, 5, 20, 2.5, '#1f2a44') + R(79.5, 77, 5, 1.5, 0, '#d9a440') + P('M79.5 90L82 98L84.5 90Z', '#d9a440')),
  telescope: () => L('M76 90L68 101M76 90L84 101M76 90V101', '#5a3a28', 1.3) + G('rotate(-28 76 88)', R(62, 85, 30, 6.5, 1.5, '#c08f3c')
    + R(86, 84, 9, 8.5, 1.5, '#a87a2e') + R(58, 86, 5, 4.5, 1, '#8a6328') + L('M70 85V91.5M80 85V91.5', '#f0cf86', .9)),
  umbrella: () => L('M64 62l-1 3M72 58l-1 3M90 60l-1 3M97 66l-1 3', '#dcecff', .8, op(.7))
    + L('M80 83V98.5Q80 101.5 77 101.5Q74 101.5 74 98.5', '#3a2a24', 1.4)
    + P('M61 84Q62 69 80 68Q98 69 99 84Q94.5 81 90 84Q85 81 80 84Q75 81 70 84Q65.5 81 61 84Z', '#e24e4e')
    + L('M80 68Q74.5 74 70 84M80 68Q85.5 74 90 84', '#b83636', .7),
  hourglass: () => R(67, 74, 22, 3, 1.2, '#8a5a32') + R(67, 98, 22, 3, 1.2, '#8a5a32') + L('M69 77V98M87 77V98', '#a8743f', 1.2)
    + P('M70.5 77H85.5Q85.5 85 79.2 87.5Q85.5 90 85.5 98H70.5Q70.5 90 76.8 87.5Q70.5 85 70.5 77Z', '#e9f4f7', op(.75))
    + P('M72.5 80.5H83.5Q82.5 85 78 87Z', '#e2b35e') + P('M72 98Q78 91 84 98Z', '#e2b35e') + L('M78 87V96', '#e2b35e', .6),
  dumbbell: () => G('rotate(-22 80 90)', R(64, 88.5, 32, 3, 1.2, '#9aa3ad') + R(66, 82, 5, 15, 1.5, '#2b2b31') + R(61.5, 84, 4.5, 11, 1.5, '#3a3a42')
    + R(89, 82, 5, 15, 1.5, '#2b2b31') + R(94, 84, 4.5, 11, 1.5, '#3a3a42')),
  lantern: (k) => C(78, 87, 16, `url(#${k.id}l)`) + L('M73.5 76Q78 67 82.5 76', '#2b2b31', 1.2) + P('M71.5 79H84.5L82.5 75.5H73.5Z', '#3a3a42')
    + R(72, 79, 12, 16, 2, '#ffcf5c') + P('M78 82.5Q74.8 87.5 78 91Q81.2 87.5 78 82.5Z', '#fff4c2')
    + L('M72 79V95M84 79V95M78 79V82M78 91V95', '#3a3a42', 1) + R(70.5, 95, 15, 3, 1, '#3a3a42'),
  phone: (k) => G('rotate(10 78 90)', R(68, 74, 19, 32, 3.5, '#23262c') + R(69.8, 77.5, 15.4, 25, 1.5, '#cfe0f0') + R(71.5, 80, 12, 5.5, 1.5, '#fff')
    + R(71.5, 87.5, 12, 5.5, 1.5, '#fff', op(.7)) + C(73.6, 82.75, 1.4, k.acc) + L('M76.5 81.8h5M76.5 83.8h3.5', '#9aa3ad', .7))
    + C(88.5, 75, 2.8, '#e74c3c') + L('M92 69q2.2 2.4 0 4.8M95 67q4 4.4 0 8.8', '#fff', .9, op(.8)),
  chat: (k) => P('M62 79H84Q87 79 87 82V90Q87 93 84 93H70L65.5 97.5V93H62Q59 93 59 90V82Q59 79 62 79Z', '#fff')
    + [66, 73, 80].map(x => C(x, 86, 1.4, '#9aa3ad')).join('')
    + P('M76 90H94Q97 90 97 93V99Q97 102 94 102H76Q73 102 73 99V93Q73 90 76 90Z', k.acc) + L('M81 96l2.4 2.4 5-5', '#fff', 1.4),
  newspaper: () => G('rotate(-8 78 90)', R(62, 78, 30, 26, 1, '#f2eee6') + R(64.5, 81, 25, 4, .5, '#2b2b31') + R(64.5, 87, 11, 9, .5, '#b9b3a8')
    + L('M78 87.5h11.5M78 90.5h11.5M78 93.5h9M64.5 99h25', '#9a958c', .9)),
};
const HEADWEAR = { chat: 'headset', notes: 'headphones', microphone: 'headphones' };

// ---------- backdrops ----------
function backdrop(r, sky, bg, id) {
  const stars = n => Array.from({ length: n }, () => C(f(r() * 100), f(r() * 70), f(.15 + r() * .4), '#fff', op(f(.35 + r() * .6)))).join('');
  if (sky === 'night') return `<linearGradient id="${id}s" x2="0" y2="1"><stop offset="0" stop-color="#0f1630"/><stop offset="1" stop-color="#2b3160"/></linearGradient>`
    + `<rect width="100" height="100" fill="url(#${id}s)"/><ellipse cx="62" cy="24" rx="55" ry="8" transform="rotate(-24 62 24)" fill="#a9b6ff"${op(.08)}/>`
    + stars(36) + [[14, 14], [86, 22], [22, 58], [90, 54]].map(([x, y]) => spark(x, y, 1.6, '#ffeab0')).join('');
  if (sky === 'dusk') return `<linearGradient id="${id}s" x2="0" y2="1"><stop offset="0" stop-color="#15364d"/><stop offset=".45" stop-color="#3d6c82"/><stop offset=".78" stop-color="#f2a066"/></linearGradient>`
    + `<rect width="100" height="100" fill="url(#${id}s)"/>` + stars(14) + C(82, 77, 6, '#ffd38a') + R(0, 77, 100, 23, 0, '#1d4557')
    + L('M75 80.5h14M77 83.5h10M79.5 86.5h5', '#ffd38a', .8, op(.6));
  return `<radialGradient id="${id}s" cx=".5" cy=".38" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + `<rect width="100" height="100" fill="${bg}"/><rect width="100" height="100" fill="url(#${id}s)"/>`;
}

export function agent(r, seed, name) {
  const [, prop, sky = 'flat'] = ROLES[name];
  const id = 'p' + seed.toString(36);
  const bg = FLAT[seed % FLAT.length], ground = sky === 'flat' ? bg : '#2b3160';
  const [skin, shade, lip] = r.pick(SKINS), light = mix(skin, '#ffffff', .22);
  const [hair, shine] = r.pick(HAIRS), dark = mix(hair, '#000000', .3), brow = mix(hair, DARK, .5);
  let cloth = r.pick(CLOTH);
  while (!far(cloth, ground)) cloth = r.pick(CLOTH);
  const acc = r.pick(SCARVES.filter(c => far(c, cloth)));
  const style = r.pick(STYLE_POOL), scarf = style === 'scarf';
  const h = scarf ? {} : HAIR[style](r, hair, dark, shine);
  const headwear = HEADWEAR[prop] ?? (r.chance(.08) ? 'headset' : null);

  // eyes: open with a gaze, or closed in a happy squint
  const gx = r.pick([0, 0, -.7, .7]), gy = r.pick([0, 0, -.8]);
  const happy = r.chance(.2), iris = r.pick(IRIS);
  // local eye space: viewer-left eye, outer corner at -x; the right eye is the mirror
  const ALMOND = 'M-4.6-.2Q-1.2-4.4 4.4-.1Q1.4 3-4.6-.2Z';
  const lids = happy
    ? L('M-4.4.6Q0-3 4.3.5', DARK, 1.2) + L('M-3 2.7Q0 3.9 3 2.7', shade, .6)
    : P(ALMOND, '#f6efe9');
  const eye = s => G(`translate(${50 - 7.5 * s} 42) scale(${s} 1)`, lids);
  const lash = P('M-5 .2Q-1.6-5.4 4.6-.2Q-1.2-4.1-5 .2Z', DARK) // tapered upper lid, no wing
    + L('M-4-3Q-.6-5.7 3.8-2.7', shade, .6, op(.75)) + L('M-3.6 1.2Q0 2.9 3.6 1', shade, .5, op(.6));
  const irises = happy ? '' : `<clipPath id="${id}c">${[1, -1].map(s => `<path transform="translate(${50 - 7.5 * s} 42) scale(${s} 1)" d="${ALMOND}"/>`).join('')}</clipPath>`
    + `<g clip-path="url(#${id}c)">${[42.5, 57.5].map(x => C(f(x + gx), f(41.6 + gy), 2.35, iris, ` stroke="${mix(iris, '#000000', .45)}" stroke-width=".4"`)
      + C(f(x + gx), f(41.6 + gy), 1.05, '#120c0a') + C(f(x + gx - .75), f(40.8 + gy), .65, '#fff') + C(f(x + gx + .8), f(42.3 + gy), .3, '#fff', op(.7))).join('')}</g>`;
  const eyes = `<g class="e">${eye(1)}${eye(-1)}${irises}${happy ? '' : G('translate(42.5 42)', lash) + G('translate(57.5 42) scale(-1 1)', lash)}</g>`;
  const raised = r.chance(.3);
  const browL = P('M36.5 37.6Q40.5 34.2 46.3 35.3L46 36.9Q41 36 36.5 37.6Z', brow);
  const brows = browL + G(`matrix(-1 0 0 1 100 ${raised ? -1.3 : 0})`, browL);

  const mouths = {
    smile: L('M44.5 56.8Q47 58.4 50 58.2Q53 58.4 55.5 56.8', mix(lip, DARK, .4), 1) + P('M46 58.7Q50 61.6 54 58.7Q50 59.7 46 58.7Z', lip, op(.9)),
    grin: P('M43.8 56.4Q50 58 56.2 56.4Q55 63 50 63Q45 63 43.8 56.4Z', '#5a1f1c') + P('M44.6 56.9Q50 58.4 55.4 56.9L55 58.6Q50 59.8 45 58.6Z', '#fbf5ee')
      + L('M46.5 62.4Q50 63.9 53.5 62.4', lip, 1.2),
    soft: L('M45.5 57.6Q50 59.4 54.5 57.4', mix(lip, DARK, .4), 1) + P('M46.5 58.8Q50 61.2 53.5 58.8Q50 59.8 46.5 58.8Z', lip, op(.9)),
    smirk: L('M45 57.9Q50 58.8 55.6 56.3', mix(lip, DARK, .4), 1) + P('M46.5 58.9Q50 61.1 54 58.7Q50 59.8 46.5 58.9Z', lip, op(.9)),
  };
  const beard = !scarf && r.chance(.3) ? r.pick([1, .3]) : 0;
  const beardPath = P('M33.6 44C34 56 40 66 50 67.5C60 66 66 56 66.4 44C64 52 61 56.5 57 57.8Q55 55 50 55.2Q45 55 43 57.8C39 56.5 36 52 33.6 44Z', hair, op(beard * .95))
    + P('M44 56.6Q46 54.4 50 55.4Q54 54.4 56 56.6Q53 56.2 50 57Q47 56.2 44 56.6Z', hair, op(Math.min(1, beard * 1.6)));
  const face = r.pick([
    'M33.5 40C33.5 25 41 19 50 19S66.5 25 66.5 40C66.5 53 60 63.5 50 65.5C40 63.5 33.5 53 33.5 40Z',
    'M33 39C33 25 41 19 50 19S67 25 67 39C67 50 64 58 58 62.5Q54 65.5 50 65.5Q46 65.5 42 62.5C36 58 33 50 33 39Z',
    'M33 41C33 25 41 19 50 19S67 25 67 41C67 55 59 64.5 50 64.5S33 55 33 41Z',
  ]);
  const glasses = r.chance(.28) ? (c => both(C(42.5, 42.2, 5, '#fff', op(.08)) + C(42.5, 42.2, 5, 'none', ` stroke="${c}" stroke-width="1"`) + L('M37.6 41.2L33.6 40.4', c, .9))
    + L('M47.4 41.4Q50 40.2 52.6 41.4', c, .9))(r.pick([DARK, '#a8322c', '#b8873a', '#6b4a2e'])) : '';
  const ears = scarf ? '' : both(`<ellipse cx="33.6" cy="44" rx="3" ry="5" fill="${skin}"/>` + L('M33.2 41.6q-1.5 2.4 0 5', shade, .7));
  const earrings = !scarf && r.chance(.35) ? both(C(33.8, 50.6, 1.8, 'none', ' stroke="#d9a440" stroke-width=".9"')) : '';
  const wrap = scarf ? (sc => P('M28 42Q27 12 50 12Q73 12 72 42C72 56 68 64 64 69L80 80C88 84 93 90 95 100H5C7 90 12 84 20 80L36 69C32 64 28 56 28 42Z', sc)
    + both(L('M30.5 50Q34 64 44 72', mix(sc, '#000000', .2), .8, op(.7))) + L('M38 75Q50 81 62 75', mix(sc, '#000000', .2), .8, op(.7))
  )(acc) : '';
  const wrapFront = scarf ? P('M33 37Q32 20 50 20Q68 20 67 37Q64 26 50 25.5Q36 26 33 37Z', acc) : '';
  const hat = headwear === 'headset'
    ? L('M31 42Q30 10 50 10Q70 10 69 42', '#2b2b31', 2.2) + both(R(28.5, 38, 5.5, 10, 2.5, '#2b2b31')) + L('M31.5 47Q33 58 42.5 59.5', '#2b2b31', 1.1) + C(43.5, 59.5, 1.4, '#2b2b31')
    : headwear === 'headphones'
      ? L('M30.5 42Q29 8 50 8Q71 8 69.5 42', '#2b2b31', 2.6) + both(R(26, 36, 7.5, 13, 3.5, acc) + R(31, 37.5, 3, 10, 1.5, '#2b2b31'))
      : '';

  return `<defs><linearGradient id="${id}k" x2="1" y2=".25"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/></linearGradient>`
    + `<radialGradient id="${id}l"><stop offset="0" stop-color="#ffe08a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>`
    + `<filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 0 0 0 -.6"/></filter></defs>`
    + backdrop(r, sky, bg, id)
    + '<g transform="matrix(1.08 0 0 1.08 -4 -5.6)">' // ponytail: 8% closer crop around (50,70), like kucedr's tight portraits
    + `<g class="hd">${h.back ?? ''}</g>`
    + P('M43.2 55L42.6 79Q50 84 57.4 79L56.8 55Z', shade) + P('M43 62Q50 72 57 62V68.5Q50 76 43 68.5Z', mix(shade, '#000000', .3), op(.4))
    + torso(r, cloth, acc)
    + `<g class="hd">${ears}${earrings}${h.drape ?? ''}${wrap}<path d="${face}" fill="url(#${id}k)"/>`
    + both(`<ellipse cx="40.5" cy="50.5" rx="3.6" ry="2.2" fill="#f06a5c"${op(.2)}/>`)
    + eyes + brows
    + L('M50.6 43.5Q49.6 48.5 48.1 50.6', shade, .9, op(.85)) + L('M46.8 51.6Q48 53 50 52.4Q52 53 53.2 51.6', shade, .9) + C(50, 50.2, 1.2, light, op(.5))
    + (beard ? beardPath : '') + mouths[r.pick(Object.keys(mouths))]
    + (h.front ?? '') + wrapFront + glasses + hat + '</g></g>'
    + PROPS[prop]({ id, acc })
    + `<rect width="100" height="100" filter="url(#${id}n)"${op(.14)}/>`;
}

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
// In the gallery the image URL targets #play only while hovered.
const motion = `
.hd{transform-box:view-box;transform-origin:50px 84px}
.e{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:no-preference){
  :root:is(:hover,:target) .hd{animation:tilt 1.6s ease-in-out infinite}
  :root:is(:hover,:target) .e{animation:blink 1.6s .1s infinite}
}
@keyframes tilt{0%,100%{transform:none}30%{transform:rotate(-5deg)}70%{transform:rotate(4deg)}}
@keyframes blink{0%,8%,14%,100%{transform:none}11%{transform:scaleY(.1)}}
`;

export function agentSvg(name) {
  const seed = hash('agents:' + name);
  return `<svg xmlns="http://www.w3.org/2000/svg" id="play" viewBox="0 0 100 100" role="img" aria-label="${esc(name)}"><style>${motion}</style>${agent(rng(seed), seed, name)}</svg>`;
}
