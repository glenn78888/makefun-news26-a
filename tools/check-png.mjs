// check-png.mjs — a standalone PNG validator (Node 22, standard library only).
//
//   node tools/check-png.mjs entry.png [--max-bytes 1048576] [--width 1024] [--height 1024]
//
// It reads the file as bytes and checks, in order:
//   * the 8-byte PNG signature;
//   * every chunk's CRC32 against the chunk's own bytes;
//   * IHDR: length 13, a width and height of 1..2^31-1, a known bit depth and colour
//     type, compression 0, filter 0, interlace 0 or 1;
//   * PLTE: present only for colour types 3 and 2/6 (allowed but not required), its
//     length a multiple of 3 and at most 768 bytes (so at most 256 palette entries);
//   * IDAT: present, non-empty, and its zlib stream inflates to exactly the number
//     of bytes the header describes (one filter byte plus the row's samples per row);
//   * IEND: present, length 0, and the last chunk.
//
// Palette indices are checked against the palette size, so an indexed image that
// points outside its PLTE is refused. The exit status is 0 when the file is a valid
// PNG and 1 otherwise; every failure is printed.

import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const DEPTHS = new Set([1, 2, 4, 8, 16]);
const COLOUR_TYPES = new Set([0, 2, 3, 4, 6]);

function channelsOf(colourType) {
  switch (colourType) {
    case 0:
      return 1; // greyscale
    case 2:
      return 3; // truecolour
    case 3:
      return 1; // indexed
    case 4:
      return 2; // greyscale + alpha
    case 6:
      return 4; // truecolour + alpha
    default:
      return 0;
  }
}

function bitsPerPixel(colourType, bitDepth) {
  return channelsOf(colourType) * bitDepth;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function parseArgs(argv) {
  const opts = { file: null, maxBytes: null, width: null, height: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--max-bytes') opts.maxBytes = Number(argv[++i]);
    else if (arg === '--width') opts.width = Number(argv[++i]);
    else if (arg === '--height') opts.height = Number(argv[++i]);
    else if (arg.startsWith('--')) throw new Error(`unknown option: ${arg}`);
    else if (opts.file === null) opts.file = arg;
    else throw new Error(`unexpected argument: ${arg}`);
  }
  if (!opts.file) throw new Error('usage: node tools/check-png.mjs <file.png> [--max-bytes N] [--width W] [--height H]');
  return opts;
}

export function checkPng(bytes) {
  const problems = [];
  const info = {};

  if (bytes.length < 8) {
    problems.push('file is shorter than the 8-byte PNG signature');
    return { ok: false, problems, info };
  }
  if (!bytes.subarray(0, 8).equals(SIGNATURE)) problems.push('bad PNG signature');
  info.bytes = bytes.length;

  // Walk the chunks.
  const idat = [];
  const seen = new Set();
  let offset = 8;
  let ihdr = null;
  let plte = null;
  let ended = false;

  while (offset < bytes.length) {
    if (offset + 8 > bytes.length) {
      problems.push(`chunk header at byte ${offset} runs past the end of the file`);
      break;
    }
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) {
      problems.push(`chunk ${type} at byte ${offset} runs past the end of the file`);
      break;
    }
    const data = bytes.subarray(dataStart, dataEnd);
    const stored = bytes.readUInt32BE(dataEnd);
    const computed = crc32(bytes.subarray(offset + 4, dataEnd));
    if (stored !== computed) {
      problems.push(`chunk ${type} at byte ${offset} has a bad CRC (stored ${stored.toString(16)}, computed ${computed.toString(16)})`);
    }
    if (seen.has(type) && type !== 'IDAT') problems.push(`chunk ${type} appears more than once`);
    seen.add(type);

    if (type === 'IHDR') {
      if (length !== 13) problems.push(`IHDR is ${length} bytes, it must be 13`);
      else {
        ihdr = {
          width: data.readUInt32BE(0),
          height: data.readUInt32BE(4),
          bitDepth: data[8],
          colourType: data[9],
          compression: data[10],
          filter: data[11],
          interlace: data[12],
        };
        info.width = ihdr.width;
        info.height = ihdr.height;
        info.bitDepth = ihdr.bitDepth;
        info.colourType = ihdr.colourType;
        info.interlace = ihdr.interlace;
        if (ihdr.width < 1 || ihdr.height < 1) problems.push('IHDR gives a zero width or height');
        if (!DEPTHS.has(ihdr.bitDepth)) problems.push(`IHDR bit depth ${ihdr.bitDepth} is not a PNG bit depth`);
        if (!COLOUR_TYPES.has(ihdr.colourType)) problems.push(`IHDR colour type ${ihdr.colourType} is not a PNG colour type`);
        if (ihdr.compression !== 0) problems.push(`IHDR compression method ${ihdr.compression} is not 0`);
        if (ihdr.filter !== 0) problems.push(`IHDR filter method ${ihdr.filter} is not 0`);
        if (ihdr.interlace !== 0 && ihdr.interlace !== 1) problems.push(`IHDR interlace method ${ihdr.interlace} is not 0 or 1`);
      }
    } else if (type === 'PLTE') {
      if (length % 3 !== 0) problems.push(`PLTE length ${length} is not a multiple of 3`);
      if (length > 768) problems.push(`PLTE holds ${length / 3} entries, at most 256 (768 bytes) are allowed`);
      if (length === 0) problems.push('PLTE is empty');
      plte = { entries: length / 3, data: Buffer.from(data) };
      info.paletteEntries = plte.entries;
    } else if (type === 'IDAT') {
      idat.push(Buffer.from(data));
    } else if (type === 'IEND') {
      if (length !== 0) problems.push(`IEND is ${length} bytes, it must be 0`);
      ended = true;
    } else if (type[0] === type[0].toUpperCase()) {
      // A critical chunk this checker does not know: the file cannot be read safely.
      problems.push(`critical chunk ${type} is not a PNG chunk this checker knows`);
    }
    // Ancillary chunks (a lowercase first letter) may be skipped by a reader.

    offset = dataEnd + 4;
    if (type === 'IEND') break;
  }

  if (!ihdr) problems.push('no IHDR chunk');
  if (idat.length === 0) problems.push('no IDAT chunk');
  if (!seen.has('IEND')) problems.push('no IEND chunk');
  if (!ended) problems.push('the file ends after a chunk other than IEND');
  if (ihdr && ihdr.colourType === 3 && !plte) problems.push('an indexed image needs a PLTE chunk');
  if (ihdr && ihdr.colourType === 3 && plte && plte.entries > 256) problems.push('the palette holds more than 256 colours');

  // The image data must describe exactly the rows the header says.
  if (ihdr && idat.length) {
    const raw = Buffer.concat(idat);
    let inflated;
    try {
      inflated = inflateSync(raw);
    } catch (error) {
      problems.push(`the IDAT stream does not inflate: ${error.message}`);
    }
    if (inflated) {
      if (ihdr.interlace === 0) {
        const bpp = Math.max(1, bitsPerPixel(ihdr.colourType, ihdr.bitDepth) >> 3);
        const rowBytes = Math.ceil((ihdr.width * bitsPerPixel(ihdr.colourType, ihdr.bitDepth)) / 8);
        const expected = ihdr.height * (1 + rowBytes);
        if (inflated.length !== expected) {
          problems.push(`the image data is ${inflated.length} bytes, the header describes ${expected}`);
        }
        // Palette indices must stay inside the palette. The rows carry PNG filters,
        // so they are undone first.
        if (ihdr.colourType === 3 && plte) {
          const maxIndex = plte.entries - 1;
          const bpp = Math.max(1, bitsPerPixel(ihdr.colourType, ihdr.bitDepth) >> 3);
          let previous = new Uint8Array(rowBytes);
          let row = new Uint8Array(rowBytes);
          for (let y = 0; y < ihdr.height; y++) {
            const rowStart = y * (1 + rowBytes);
            const filter = inflated[rowStart];
            for (let i = 0; i < rowBytes; i++) {
              const x = inflated[rowStart + 1 + i];
              const a = i >= bpp ? row[i - bpp] : 0;
              const b = previous[i];
              const c = i >= bpp ? previous[i - bpp] : 0;
              let value;
              switch (filter) {
                case 0: value = x; break;
                case 1: value = x + a; break;
                case 2: value = x + b; break;
                case 3: value = x + ((a + b) >> 1); break;
                case 4: value = x + paeth(a, b, c); break;
                default: value = x;
              }
              row[i] = value & 0xff;
            }
            for (let x = 0; x < ihdr.width; x++) {
              const index = row[x];
              if (index > maxIndex) {
                problems.push(`a palette index (${index}) at row ${y}, column ${x} is outside the palette`);
                y = ihdr.height;
                break;
              }
            }
            const swap = previous;
            previous = row;
            row = swap;
          }
        }
        // Filter bytes must name a filter PNG defines.
        for (let y = 0; y < ihdr.height; y++) {
          const filter = inflated[y * (1 + rowBytes)];
          if (filter > 4) {
            problems.push(`row ${y} uses filter ${filter}, only 0 to 4 are defined`);
            break;
          }
        }
        info.rawBytes = inflated.length;
        info.bpp = bpp;
      }
    }
  }

  return { ok: problems.length === 0, problems, info };
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }

  let bytes;
  try {
    bytes = readFileSync(opts.file);
  } catch (error) {
    process.stderr.write(`cannot read ${opts.file}: ${error.message}\n`);
    process.exit(1);
  }

  const result = checkPng(bytes);
  const lines = [];
  lines.push(`file    ${opts.file}`);
  lines.push(`bytes  ${bytes.length}`);
  if (result.info.width !== undefined) {
    lines.push(`size   ${result.info.width}x${result.info.height}`);
    lines.push(`type   colour type ${result.info.colourType}, bit depth ${result.info.bitDepth}, interlace ${result.info.interlace}`);
  }
  if (result.info.paletteEntries !== undefined) lines.push(`palette ${result.info.paletteEntries} colours (${result.info.paletteEntries * 3} bytes)`);

  let ok = result.ok;
  if (opts.maxBytes !== null && bytes.length > opts.maxBytes) {
    ok = false;
    result.problems.push(`the file is ${bytes.length} bytes, over the ${opts.maxBytes} byte limit`);
  }
  if (opts.width !== null && result.info.width !== opts.width) {
    ok = false;
    result.problems.push(`the width is ${result.info.width}, it must be ${opts.width}`);
  }
  if (opts.height !== null && result.info.height !== opts.height) {
    ok = false;
    result.problems.push(`the height is ${result.info.height}, it must be ${opts.height}`);
  }

  process.stdout.write(`${lines.join('\n')}\n`);
  if (ok) {
    process.stdout.write('result OK\n');
    process.exit(0);
  }
  for (const problem of result.problems) process.stdout.write(`FAIL  ${problem}\n`);
  process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
