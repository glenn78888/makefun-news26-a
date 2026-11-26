// render.mjs — draws the poster and writes entry.png (Node 22, standard library only).
//
//   node tools/render.mjs [--data data/day.json] [--template news.html] [--out entry.png]
//
// The poster is drawn by a headless Chrome: the template holds the layout, the data
// file holds the day, and this script fills one into the other, then asks Chrome to
// measure the result before it takes a picture. If the layout does not measure up —
// text cut off, panels overlapping, something off the canvas — nothing is written.
//
// The picture Chrome takes is a full-colour PNG; it is reduced to a palette of at
// most 256 colours here and written as an indexed PNG, so the file stays small and
// holds no more colours than the competition allows.
//
// The steps are deterministic: the same data and template always give the same
// bytes, because the palette is built by a fixed rule and never by a random sample.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { decodePNG, encodePalettePNG, quantize } from './png.mjs';
import { iconSVG } from './icons.mjs';
import { buildMapSVG } from './worldmap.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const BUILD = join(ROOT, '.build');

const CANVAS = 1024;
const MAX_BYTES = 1048576;
const MAX_COLOURS = 256;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) if (existsSync(candidate)) return candidate;
  throw new Error('no Chrome or Chromium found; set CHROME_PATH to the browser binary');
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

// ---------------------------------------------------------------------------
// The markup the data file fills in
// ---------------------------------------------------------------------------

function buildStatBoxes(data, regions) {
  const stories = data.headlines.length + data.cards.length + data.briefs.length;
  const places = new Set([...data.headlines, ...data.cards, ...data.briefs].map((s) => s.place)).size;
  const hours = [...data.headlines, ...data.cards, ...data.briefs].map((s) => s.hour);
  const span = Math.max(...hours) - Math.min(...hours);
  const boxes = [
    { n: String(stories), k: 'STORIES FILED TODAY' },
    { n: String(regions.length), k: 'REGIONS COVERED' },
    { n: String(places), k: 'PLACES NAMED' },
    { n: `${span} H`, k: 'FIRST TO LAST REPORT' },
  ];
  return boxes
    .map((box, index) => {
      const left = 28 + index * 244;
      return `<div class="stat panel" data-box="1" style="left:${left}px"><div class="n">${box.n}</div><div class="k">${box.k}</div></div>`;
    })
    .join('\n');
}

function buildRegionBar(regions) {
  return regions
    .map((region) => {
      const ink = ['#F7C948', '#8FBF3F', '#35C9A5', '#9DB2C7', '#C8CFDB'].includes(region.color) ? '#0A111E' : '#0A111E';
      return `<div style="background:${region.color};color:${ink}">${region.short}</div>`;
    })
    .join('');
}

function buildHeadlines(data, regions) {
  const byId = new Map(regions.map((r) => [r.id, r]));
  return data.headlines
    .map((story, index) => {
      const region = byId.get(story.region);
      const left = 28 + index * 327;
      return `<div class="lead panel" data-box="1" data-clip="1" style="left:${left}px">
  <div class="row">${iconSVG(story.icon, region.color, 26)}<div class="tag" style="color:${region.color}">${region.name.toUpperCase()}</div></div>
  <h2 data-clip="1">${escapeHtml(story.title)}</h2>
  <p data-clip="1">${escapeHtml(story.detail)}</p>
  <div class="when">${pad2(story.hour)}:00 UTC</div>
</div>`;
    })
    .join('\n');
}

function buildCards(data, regions) {
  const byId = new Map(regions.map((r) => [r.id, r]));
  return data.cards
    .map((story, index) => {
      const region = byId.get(story.region);
      const left = 28 + (index % 4) * 244;
      const top = 536 + Math.floor(index / 4) * 78;
      return `<div class="card panel" data-box="1" style="left:${left}px;top:${top}px">
  <div class="row">${iconSVG(story.icon, region.color, 15, 'glyph')}<div class="tag" style="color:${region.color}">${region.name.toUpperCase()}</div></div>
  <h3 data-clip="1">${escapeHtml(story.title)}</h3>
</div>`;
    })
    .join('\n');
}

function buildBriefs(data, regions) {
  const byId = new Map(regions.map((r) => [r.id, r]));
  return data.briefs
    .map((story, index) => {
      const region = byId.get(story.region);
      const left = (index % 3) * 151;
      const top = Math.floor(index / 3) * 19;
      return `<div style="left:${left}px;top:${top}px"><i style="background:${region.color}"></i><span data-clip="1">${escapeHtml(story.title)}</span></div>`;
    })
    .join('');
}

function buildDateCheck(data) {
  return data.dateCheck.rows
    .map((row) => `<li>${escapeHtml(row)}</li>`)
    .join('');
}

function buildLegend(data, regions) {
  const byId = new Map(regions.map((r) => [r.id, r]));
  return data.legend.items
    .map((item, index) => {
      const region = byId.get(item.region);
      const left = (index % 3) * 71;
      const top = Math.floor(index / 3) * 13;
      return `<li style="left:${left}px;top:${top}px"><i style="background:${region.color}"></i><span>${escapeHtml(item.label)}</span></li>`;
    })
    .join('');
}

function buildTimeline(data) {
  const width = 940;
  const height = 36;
  const axisY = 20;
  const parts = [`<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`];
  parts.push(`<line x1="0" y1="${axisY}" x2="${width}" y2="${axisY}" stroke="#3A4C6E" stroke-width="1"/>`);
  for (let hour = 0; hour <= 24; hour += 3) {
    const x = (hour / 24) * width;
    parts.push(`<line x1="${x.toFixed(1)}" y1="${axisY}" x2="${x.toFixed(1)}" y2="${axisY + 4}" stroke="#4A5F85" stroke-width="1"/>`);
    parts.push(`<text x="${x.toFixed(1)}" y="${axisY + 13}" fill="#6E8099" font-size="8.5" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif">${pad2(hour)}:00</text>`);
  }
  const byId = new Map(data.regions.map((r) => [r.id, r]));
  const placed = [];
  for (const entry of data.timeline) {
    const region = byId.get(entry.region);
    const x = (entry.hour / 24) * width;
    const crowded = placed.some((p) => Math.abs(p.x - x) < 7);
    const y = crowded ? 7 : 13;
    placed.push({ x, y });
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y}" r="${crowded ? 3 : 3.6}" fill="${region.color}" stroke="#0A111E" stroke-width="0.8"/>`);
  }
  const nowHour = 11.5;
  const nowX = (nowHour / 24) * width;
  parts.push(`<line x1="${nowX.toFixed(1)}" y1="2" x2="${nowX.toFixed(1)}" y2="${axisY}" stroke="#FFC24B" stroke-width="1.2"/>`);
  parts.push(`<text x="${(nowX + 4).toFixed(1)}" y="9" fill="#FFC24B" font-size="8" font-family="Helvetica Neue, Arial, sans-serif">NOW 11:30</text>`);
  parts.push('</svg>');
  return parts.join('');
}

function buildMap(data) {
  const dots = [...data.headlines, ...data.cards, ...data.briefs].map((story) => ({
    lon: story.lon,
    lat: story.lat,
    color: data.regions.find((r) => r.id === story.region).color,
    count: 1,
  }));
  return buildMapSVG({ width: 460, height: 186, dots });
}

// ---------------------------------------------------------------------------
// The build
// ---------------------------------------------------------------------------

function fillTemplate(template, data) {
  const regions = data.regions;
  const places = new Set([...data.headlines, ...data.cards, ...data.briefs].map((s) => s.place)).size;
  const replacements = {
    EYEBROW: 'MAKE.FUN COMPETITION · ONE-DAY WORLD NEWS',
    DRAFT: data.draft ? 'DRAFT SKELETON' : '',
    TITLE: escapeHtml(data.title || 'THE WORLD IN ONE DAY'),
    STRAPLINE: escapeHtml(data.strapline),
    SUBTITLE: escapeHtml(data.subtitle),
    WEEKDAY: escapeHtml(data.date.weekday.toUpperCase()),
    DAY: escapeHtml(data.date.day),
    MONTHYEAR: `${escapeHtml(data.date.month)} ${escapeHtml(data.date.year)}`,
    STATS: buildStatBoxes(data, regions),
    TIMELINE: buildTimeline(data),
    REGIONBAR: buildRegionBar(regions),
    HEADLINES: buildHeadlines(data, regions),
    CARDS: buildCards(data, regions),
    BRIEFS: buildBriefs(data, regions),
    DATECHECK_TITLE: escapeHtml(data.dateCheck.title),
    DATECHECK_ROWS: buildDateCheck(data),
    LEGEND_TITLE: escapeHtml(data.legend.title),
    LEGEND_ITEMS: buildLegend(data, regions),
    MAPSVG: buildMap(data),
    DOTCOUNT: String(places),
  };
  let html = template;
  for (const [key, value] of Object.entries(replacements)) {
    html = html.split(`{{${key}}}`).join(value);
  }
  const left = html.match(/\{\{([A-Z_]+)\}\}/);
  if (left) throw new Error(`the template still holds the placeholder ${left[0]}`);
  return html;
}

function runChrome(chrome, args) {
  return execFileSync(chrome, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

function measureLayout(chrome, htmlPath) {
  const dump = runChrome(chrome, [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--font-render-hinting=none',
    '--disable-lcd-text',
    '--user-data-dir=' + join(BUILD, 'chrome-profile'),
    '--virtual-time-budget=4000',
    '--dump-dom',
    'file://' + htmlPath,
  ]);
  const start = dump.indexOf('<pre id="__measure">');
  if (start === -1) throw new Error('the page did not report its measurements');
  const end = dump.indexOf('</pre>', start);
  const raw = dump.slice(start + '<pre id="__measure">'.length, end)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
  return JSON.parse(raw);
}

function takeScreenshot(chrome, htmlPath, outPath) {
  runChrome(chrome, [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--font-render-hinting=none',
    '--disable-lcd-text',
    '--user-data-dir=' + join(BUILD, 'chrome-profile'),
    '--virtual-time-budget=4000',
    '--window-size=1024,1024',
    '--screenshot=' + outPath,
    'file://' + htmlPath,
  ]);
}

function main() {
  const args = process.argv.slice(2);
  const option = (name, fallback) => {
    const index = args.indexOf(name);
    return index === -1 ? fallback : args[index + 1];
  };
  const dataPath = resolve(ROOT, option('--data', 'data/day.json'));
  const templatePath = resolve(ROOT, option('--template', 'news.html'));
  const outPath = resolve(ROOT, option('--out', 'entry.png'));

  const data = JSON.parse(readFileSync(dataPath, 'utf8'));
  const template = readFileSync(templatePath, 'utf8');
  const chrome = findChrome();

  rmSync(BUILD, { recursive: true, force: true });
  mkdirSync(BUILD, { recursive: true });
  const htmlPath = join(BUILD, 'news.html');
  writeFileSync(htmlPath, fillTemplate(template, data));

  const measurement = measureLayout(chrome, htmlPath);
  if (measurement.problems.length) {
    process.stdout.write('the layout does not measure up, entry.png was not written:\n');
    for (const problem of measurement.problems) process.stdout.write(`  - ${problem}\n`);
    process.exit(1);
  }
  for (const note of measurement.notes) process.stdout.write(`measured: ${note}\n`);

  const shotPath = join(BUILD, 'shot.png');
  takeScreenshot(chrome, htmlPath, shotPath);
  const shot = decodePNG(readFileSync(shotPath));
  if (shot.width !== CANVAS || shot.height !== CANVAS) {
    process.stdout.write(`the picture is ${shot.width}x${shot.height}, it must be ${CANVAS}x${CANVAS}; entry.png was not written\n`);
    process.exit(1);
  }

  const { palette, indices } = quantize(shot.rgba, MAX_COLOURS);
  if (palette.length > MAX_COLOURS) {
    process.stdout.write(`the palette holds ${palette.length} colours, at most ${MAX_COLOURS} are allowed; entry.png was not written\n`);
    process.exit(1);
  }
  const png = encodePalettePNG(shot.width, shot.height, indices, palette);
  if (png.length > MAX_BYTES) {
    process.stdout.write(`the image would be ${png.length} bytes, over the ${MAX_BYTES} byte limit; entry.png was not written\n`);
    process.exit(1);
  }
  writeFileSync(outPath, png);
  process.stdout.write(`wrote ${outPath}: ${shot.width}x${shot.height}, ${png.length} bytes, ${palette.length} palette colours\n`);
}

main();
