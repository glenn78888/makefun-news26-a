// crop.mjs — cut a region out of a PNG and write it as a new PNG, for looking at.
//
//   node tools/crop.mjs <source.png> <out.png> <x> <y> <width> <height> [scale]
//
// The region is copied pixel for pixel and, when a scale is given, enlarged by that
// whole number with nearest-neighbour sampling, so what is written is exactly what
// the source holds. The colours are reduced to a palette of at most 256, as in the
// entry image.

import { readFileSync, writeFileSync } from 'node:fs';

import { decodePNG, encodePalettePNG, quantize } from './png.mjs';

function main() {
  const [source, target, x, y, width, height, scaleText] = process.argv.slice(2);
  if (!source || !target) {
    process.stderr.write('usage: node tools/crop.mjs <source.png> <out.png> <x> <y> <w> <h> [scale]\n');
    process.exit(1);
  }
  const left = Number(x);
  const top = Number(y);
  const cropWidth = Number(width);
  const cropHeight = Number(height);
  const scale = scaleText ? Math.max(1, Math.round(Number(scaleText))) : 1;

  const image = decodePNG(readFileSync(source));
  const outWidth = cropWidth * scale;
  const outHeight = cropHeight * scale;
  const rgba = new Uint8Array(outWidth * outHeight * 4);

  for (let row = 0; row < outHeight; row++) {
    const sourceY = Math.min(image.height - 1, Math.max(0, top + Math.floor(row / scale)));
    for (let column = 0; column < outWidth; column++) {
      const sourceX = Math.min(image.width - 1, Math.max(0, left + Math.floor(column / scale)));
      const from = (sourceY * image.width + sourceX) * 4;
      const to = (row * outWidth + column) * 4;
      rgba[to] = image.rgba[from];
      rgba[to + 1] = image.rgba[from + 1];
      rgba[to + 2] = image.rgba[from + 2];
      rgba[to + 3] = 255;
    }
  }

  const { palette, indices } = quantize(rgba, 256);
  writeFileSync(target, encodePalettePNG(outWidth, outHeight, indices, palette));
  process.stdout.write(`wrote ${target}: ${outWidth}x${outHeight}, ${palette.length} colours\n`);
}

main();
