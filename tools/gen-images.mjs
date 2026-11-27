// gen-images.mjs — draws the poster's illustrations with MiniMax image-01.
//
//   node tools/gen-images.mjs [--data data/day.json] [--only <name>] [--list]
//
// Every story in data/day.json that carries an "image" block gets one flat vector
// scene, generated once and cached in assets/. A picture that already exists is
// never requested again, so the repository holds the final artwork and the render
// stays offline and deterministic.
//
// The API key is read from the environment and never printed, logged or written to
// disk. Only the HTTP status and the API's own status fields are printed.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

const ENDPOINT = 'https://api.minimax.io/v1/image_generation';
const MODEL = 'image-01';
const ASPECT = '16:9';

const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function parseArgs(argv) {
  const options = { data: 'data/day.json', only: null, list: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--data') options.data = argv[++i];
    else if (argv[i] === '--only') options.only = argv[++i];
    else if (argv[i] === '--list') options.list = true;
  }
  return options;
}

/** The stories that carry an illustration, in poster order. */
function illustratedStories(data) {
  return [...data.headlines, ...data.cards].filter((story) => story.image && story.image.file);
}

async function generateOne(prompt) {
  const key = process.env.MINIMAX_API_KEY;
  if (!key) return { ok: false, reason: 'MINIMAX_API_KEY is not set' };

  const body = {
    model: MODEL,
    prompt,
    aspect_ratio: ASPECT,
    response_format: 'base64',
    n: 1,
  };

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
    });
  } catch (error) {
    return { ok: false, reason: `the request failed: ${error.message}` };
  }

  const status = response.status;
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  const baseResp = payload.base_resp || {};
  process.stdout.write(`  http ${status} · base_resp ${baseResp.status_code ?? '?'} ${baseResp.status_msg ?? ''}\n`);
  if (status !== 200) return { ok: false, reason: `the service answered ${status}` };

  const encoded = payload.data && payload.data.image_base64;
  const first = Array.isArray(encoded) ? encoded[0] : encoded;
  if (!first) return { ok: false, reason: 'the answer carried no image' };

  return { ok: true, bytes: Buffer.from(first, 'base64') };
}

function extensionFor(bytes) {
  if (bytes.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) return '.png';
  if (bytes.subarray(0, JPEG_MAGIC.length).equals(JPEG_MAGIC)) return '.jpg';
  return '.bin';
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const data = JSON.parse(readFileSync(resolve(ROOT, options.data), 'utf8'));
  const stories = illustratedStories(data);

  if (options.list) {
    for (const story of stories) process.stdout.write(`${story.image.file}\t${story.title}\n`);
    return;
  }

  const assets = join(ROOT, 'assets');
  mkdirSync(assets, { recursive: true });

  let drawn = 0;
  let cached = 0;
  let failed = 0;

  for (const story of stories) {
    const target = resolve(ROOT, story.image.file);
    if (existsSync(target)) {
      cached++;
      process.stdout.write(`${story.image.file} — already in the repository, skipped\n`);
      continue;
    }
    if (options.only && !target.includes(options.only)) continue;

    process.stdout.write(`${story.image.file} — drawing: ${story.title}\n`);
    const result = await generateOne(story.image.prompt);
    if (!result.ok) {
      failed++;
      process.stdout.write(`  failed: ${result.reason}\n`);
      continue;
    }
    const raw = join(assets, story.image.file.replace(/^assets\//, '').replace(/\.[a-z]+$/, '') + extensionFor(result.bytes));
    writeFileSync(raw, result.bytes);
    process.stdout.write(`  wrote ${raw} (${result.bytes.length} bytes) — convert it to ${story.image.file}\n`);
    drawn++;
  }

  process.stdout.write(`done: ${drawn} drawn, ${cached} already present, ${failed} failed\n`);
}

main();
