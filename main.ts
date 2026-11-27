// The entrypoint of this make.fun news-image entry (Node 22, standard library only).
//
// It writes one file: /output/entry.png. The picture is not drawn here — it is the
// entry.png in this repository, built by tools/render.mjs from news.html and
// data/day.json — so the run is offline, takes no input and writes the same bytes
// every time.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const source = new URL('./entry.png', import.meta.url);
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outputDir, 'entry.png');

// Read the picture and check it before it is handed over: the gate takes a whole
// PNG of at most 1 MiB and 1024 by 1024 pixels, and a broken file would be refused.
const image = readFileSync(source);

if (image.length < 24 || !image.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error('entry.png is not a PNG file');
}
const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, it must be at most ${MAX_SIDE}x${MAX_SIDE}`);
}
if (image.length > MAX_BYTES) {
  throw new Error(`entry.png is ${image.length} bytes, it must be at most ${MAX_BYTES}`);
}

// The colour type sits in the IHDR chunk, in the byte after the bit depth: 3 is an
// indexed picture, the form this entry is written in.
const colourType = image[25];
if (colourType !== 3) {
  throw new Error(`entry.png is colour type ${colourType}, it should be an indexed PNG`);
}
const paletteEntries = image.readUInt32BE(33) / 3;
if (paletteEntries > 256) {
  throw new Error(`entry.png carries ${paletteEntries} palette colours, at most 256 are allowed`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(target, image);

process.stdout.write(`wrote ${target} (${width}x${height}, ${image.length} bytes, ${paletteEntries} palette colours)\n`);
