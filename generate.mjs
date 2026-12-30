#!/usr/bin/env node
// Build both galleries, or pass --dicebear-only to skip the bot gallery.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { ROLES, agentSvg } from './agents.mjs';
import { animateBot } from './bot-motion.mjs';
import { hoverStyles } from './generate-hover.mjs';

const diceOnly = process.argv[2] === '--dicebear-only';
const catalog = {};
if (!diceOnly) {
  mkdirSync('avatars/agents', { recursive: true });
  catalog.agents = Object.entries(ROLES).map(([name, [role]]) => {
    writeFileSync(`avatars/agents/${name}.svg`, agentSvg(name));
    return { name, role };
  });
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
}
const dicebear = [...Object.keys(hoverStyles), 'cats', 'dogs', 'sprouts', 'voxel-bot', 'gaze', 'moods'];
for (const style of dicebear) {
  const dir = style in hoverStyles ? `avatars/${style}/hover` : `avatars/${style}`;
  mkdirSync(dir, { recursive: true });
  const files = readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
  if (files.length) catalog[style] = files.map(f => ({ name: f.slice(0, -4), hover: style in hoverStyles || undefined }));
}
const template = readFileSync('gallery.html', 'utf8');
function gallery(path, data) {
  if (!Object.keys(data).length) return;
  writeFileSync(path, template.replace('/* catalog */{}', () => JSON.stringify(data).replaceAll('<', '\\u003c')));
}
if (!diceOnly) {
  const main = { bots: catalog.bots, agents: catalog.agents };
  for (const style of Object.keys(hoverStyles)) main[style] = catalog[style];
  gallery('index.html', main);
  console.log(Object.values(main).flat().length + ' avatars in index.html');
}
gallery('dicebear.html', Object.fromEntries(Object.entries(catalog).filter(([style]) => dicebear.includes(style))));
