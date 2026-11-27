// render.mjs — draws the poster and writes entry.png (Node 22, standard library only).
//
//   node tools/render.mjs [--data data/day.json] [--template news.html] [--out entry.png]
//
// The poster is drawn by a headless Chrome: news.html holds the layout, the data file
// holds the day, and this script fills one into the other. Before it takes a picture,
// Chrome measures the page: if a panel leaves the canvas, if two cards overlap, if a
// line of text is cut off or if an illustration did not load, the run reports the
// problem and writes no entry.png at all.
//
// The picture Chrome takes is a full-colour PNG; it is reduced here to a palette of at
// most 256 colours and written as an indexed PNG, which keeps the file well under the
// 1 MiB limit. The build is deterministic: the same data always gives the same bytes.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { decodePNG, encodePalettePNG, quantize } from './png.mjs';
import { buildMapSVG } from './worldmap.mjs';
import { buildScene } from './scenes.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const BUILD = join(ROOT, '.build');

const CANVAS = 1024;
const MAX_BYTES = 1048576;
const MAX_COLOURS = 256;

const MAP_WIDTH = 446;
const MAP_HEIGHT = 213;

const NUMBER_COLOURS = ['#1B3FA0', '#C0392B', '#0E7C6B', '#B7791F', '#7B2D8E', '#16697A'];

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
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

function assetUrl(file) {
  return pathToFileURL(resolve(ROOT, file)).href;
}

/** The illustration of a story: the picture in the repository, or a scene drawn in code. */
function picture(story, width, height) {
  if (story.scene) return buildScene(story.scene, width, height);
  if (!story.image || !existsSync(resolve(ROOT, story.image.file))) return '';
  return `<img src="${assetUrl(story.image.file)}" alt="">`;
}

// ---------------------------------------------------------------------------
// The blocks of the poster
// ---------------------------------------------------------------------------

function buildNumbers(data) {
  return data.numbers
    .map((item, index) => {
      const colour = NUMBER_COLOURS[index % NUMBER_COLOURS.length];
      return `<div style="background:${colour}"><b>${escapeHtml(item.n)}</b><span>${escapeHtml(item.k)}</span></div>`;
    })
    .join('');
}

function buildRegions(data) {
  // The blocks are as wide as their label needs: the width of each is estimated from
  // the length of its text, and the browser hands out the row in those proportions.
  const labels = data.regions.map((region) => `${region.name} ${region.count}`);
  const weights = labels.map((label) => label.length * 6.9 + 12);
  const total = weights.reduce((sum, value) => sum + value, 0);
  return data.regions
    .map((region, index) => {
      const label = labels[index];
      return `<div style="flex:${weights[index].toFixed(2)} 1 0;background:${region.color}"><span>${escapeHtml(label)}</span></div>`;
    })
    .join('');
}

function buildTimeline(data) {
  const width = 1000;
  const step = width / data.timeline.length;
  return data.timeline
    .map((entry, index) => {
      const region = data.regions.find((r) => r.id === entry.region);
      const left = index * step;
      return `<div class="t" style="left:${left.toFixed(1)}px;width:${step.toFixed(1)}px"><b>${escapeHtml(entry.t)}</b><span><i style="color:${region.color}">●</i>${escapeHtml(entry.label)}</span></div>`;
    })
    .join('');
}

function statusBadge(data, status) {
  const colour = (data.statuses[status] || {}).color || '#3d4654';
  return `<span class="badge" style="background:${colour}">${escapeHtml(status)}</span>`;
}

function buildLead(data, story) {
  const region = data.regions.find((r) => r.id === story.region);
  return `<div class="lead">
  <div class="pic">${picture(story, 632, 300)}</div>
  <div class="num" style="background:${region.color}">${story.n}</div>
  <div class="body">
    <div class="kick" style="color:${region.color}">${story.n} · ${escapeHtml(story.place.toUpperCase())} · ${escapeHtml(story.beat)}</div>
    <h2 data-clip="1">${escapeHtml(story.title)}</h2>
    <p data-clip="1">${escapeHtml(story.line)}</p>
    <div class="why" data-clip="1"><b>WHY IT MATTERS</b> ${escapeHtml(story.why)}</div>
    <div class="foot">${escapeHtml(story.source)} ${statusBadge(data, story.status)}</div>
  </div>
</div>`;
}

function buildSmall(data, story, shortCopy) {
  const region = data.regions.find((r) => r.id === story.region);
  const source = shortCopy[`src${story.n}`] || story.source;
  const line = shortCopy[String(story.n)] || story.line;
  const beat = String(story.beat).split('·')[0].trim();
  const chip = `${story.place.toUpperCase()} · ${beat.toUpperCase()}`;
  return `<div class="small">
  <div class="pic">${picture(story, 316, 120)}<div class="num" style="background:${region.color}">${story.n}</div><div class="chip" style="background:${region.color}">${escapeHtml(chip)}</div></div>
  <div class="body">
    <h3 data-clip="1">${escapeHtml(story.title)}</h3>
    <p data-clip="1">${escapeHtml(line)}</p>
    <div class="foot">${escapeHtml(source)} ${statusBadge(data, story.status)}</div>
  </div>
</div>`;
}

function buildBriefs(data, shortCopy) {
  const columnWidth = 241;
  const rowHeight = 9.2;
  return data.briefs
    .map((story, index) => {
      const region = data.regions.find((r) => r.id === story.region);
      const column = index % 2;
      const row = Math.floor(index / 2);
      const text = shortCopy[String(story.n)] || story.text;
      const place = shortCopy[`place${story.n}`] || story.place.toUpperCase();
      return `<div style="left:${(column * columnWidth).toFixed(1)}px;top:${(row * rowHeight).toFixed(1)}px;width:${(columnWidth - 8).toFixed(1)}px"><i style="background:${region.color}"></i><u>${story.n} ${escapeHtml(place)}</u> ${escapeHtml(text)}</div>`;
    })
    .join('');
}

function buildDateCheck(data) {
  return data.datecheck.rows
    .map((row) => `<li><b>${escapeHtml(row.date)}</b> · ${escapeHtml(row.text)}</li>`)
    .join('');
}

function buildLegend(data) {
  const rows = Object.entries(data.statuses)
    .map(([status, info]) => `<p><span class="sw" style="background:${info.color}"></span><b>${escapeHtml(status)}</b> ${escapeHtml(info.note)}</p>`)
    .join('');
  return `${rows}<p>${escapeHtml(data.legend.note)}</p><p>${escapeHtml(data.legend.sources)}</p>`;
}

function buildMap(data) {
  const byRegion = new Map(data.regions.map((r) => [r.id, r.color]));
  const dots = [];
  // The small pins go down first, so the large ones of the lead and card stories
  // always sit on top of them.
  for (const story of data.briefs) {
    dots.push({ lon: story.lon, lat: story.lat, color: byRegion.get(story.region), label: story.n, big: false });
  }
  for (const story of [...data.headlines, ...data.cards]) {
    dots.push({ lon: story.lon, lat: story.lat, color: byRegion.get(story.region), label: story.n, big: true });
  }
  return buildMapSVG({ width: MAP_WIDTH, height: MAP_HEIGHT, dots });
}

// ---------------------------------------------------------------------------
// The build
// ---------------------------------------------------------------------------

function fillTemplate(template, data, shortCopy) {
  const replacements = {
    BAR: escapeHtml(data.meta.strapline),
    TITLE: escapeHtml(data.meta.title),
    SUBTITLE: escapeHtml(data.meta.subtitle),
    NUMBERS: buildNumbers(data),
    REGIONS: buildRegions(data),
    TIMELINE: buildTimeline(data),
    LEADS: data.headlines.map((story) => buildLead(data, story)).join('\n'),
    SMALL1: data.cards.slice(0, 6).map((story) => buildSmall(data, story, shortCopy)).join('\n'),
    SMALL2: data.cards.slice(6, 12).map((story) => buildSmall(data, story, shortCopy)).join('\n'),
    MAPCAP: `WHERE THE NEWS LANDED · ${data.meta.stories} STORIES`,
    MAPSVG: buildMap(data),
    MAPNOTE: 'Every story is on the map: large pins for the 15 lead and card stories, small numbered pins for the 30 ALSO ON briefs. Continents, grid and pins drawn in code.',
    BRIEFS: buildBriefs(data, shortCopy),
    DATECHECK_TITLE: escapeHtml(data.datecheck.title),
    DATECHECK_ROWS: buildDateCheck(data),
    LEGEND_TITLE: escapeHtml(data.legend.title),
    LEGEND_BODY: buildLegend(data),
  };
  let html = template;
  for (const [key, value] of Object.entries(replacements)) {
    html = html.split(`{{${key}}}`).join(value);
  }
  const left = html.match(/\{\{([A-Z_0-9]+)\}\}/);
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
    '--virtual-time-budget=5000',
    '--dump-dom',
    'file://' + htmlPath,
  ]);
  const start = dump.indexOf('<pre id="__measure">');
  if (start === -1) throw new Error('the page did not report its measurements');
  const end = dump.indexOf('</pre>', start);
  const raw = dump
    .slice(start + '<pre id="__measure">'.length, end)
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
    '--virtual-time-budget=5000',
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
  const shortCopy = JSON.parse(readFileSync(resolve(ROOT, 'data/briefs-short.json'), 'utf8'));
  const template = readFileSync(templatePath, 'utf8');
  const chrome = findChrome();

  rmSync(BUILD, { recursive: true, force: true });
  mkdirSync(BUILD, { recursive: true });
  const htmlPath = join(BUILD, 'news.html');
  writeFileSync(htmlPath, fillTemplate(template, data, shortCopy));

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
