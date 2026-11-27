// make-readme.mjs — writes the news list into README.md (Node 22, standard library only).
//
//   node tools/make-readme.mjs
//
// The list is generated from data/day.json so it can never drift from the poster:
// the table between the markers in README.md is replaced with the current stories.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const START = '<!-- NEWS-LIST:START -->';
const END = '<!-- NEWS-LIST:END -->';

const data = JSON.parse(readFileSync(join(ROOT, 'data/day.json'), 'utf8'));
const shortCopy = JSON.parse(readFileSync(join(ROOT, 'data/briefs-short.json'), 'utf8'));

function headline(story) {
  if (story.title) return story.title;
  return shortCopy[String(story.n)] || story.text;
}

const rows = [...data.headlines, ...data.cards, ...data.briefs].map((story) => {
  const label = headline(story).replace(/\|/g, '/');
  return `| ${story.n} | ${story.place} | ${label} | ${story.event_date} | ${story.status} | ${story.source} | [link](${story.url}) |`;
});

const table = [
  '| # | Place | Story | Event date (UTC) | Status | Source | Link |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...rows,
].join('\n');

const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
const start = readme.indexOf(START);
const end = readme.indexOf(END);
if (start === -1 || end === -1) throw new Error('README.md has lost its news-list markers');
const updated = `${readme.slice(0, start + START.length)}\n\n${table}\n\n${readme.slice(end)}`;
writeFileSync(join(ROOT, 'README.md'), updated);
process.stdout.write(`README.md: ${rows.length} stories written\n`);
