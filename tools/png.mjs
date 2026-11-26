// png.mjs — a small PNG reader, writer and quantiser (Node 22, standard library only).
//
// It is the tool that turns a Chrome screenshot into the entry image: the screenshot
// is decoded to RGBA, the colours are reduced to a palette of at most 256 entries, and
// the result is written as an indexed (colour type 3) PNG. Everything here is
// deterministic — the same pixels always give the same palette and the same bytes.

import { deflateSync, inflateSync } from 'node:zlib';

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

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/** Decode a non-interlaced PNG into straight RGBA bytes. */
export function decodePNG(bytes) {
  if (!bytes.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  let offset = 8;
  let ihdr = null;
  let palette = null;
  const idat = [];
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      ihdr = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        bitDepth: data[8],
        colourType: data[9],
        interlace: data[12],
      };
    } else if (type === 'PLTE') {
      palette = Buffer.from(data);
    } else if (type === 'IDAT') {
      idat.push(Buffer.from(data));
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  if (!ihdr) throw new Error('the PNG has no IHDR chunk');
  if (ihdr.interlace !== 0) throw new Error('interlaced PNG images are not supported');

  const { width, height, bitDepth, colourType } = ihdr;
  const channels = CHANNELS[colourType];
  if (!channels) throw new Error(`unsupported colour type ${colourType}`);
  const bpp = Math.max(1, Math.ceil((channels * bitDepth) / 8));
  const rowBytes = Math.ceil((width * channels * bitDepth) / 8);
  const raw = inflateSync(Buffer.concat(idat));
  if (raw.length !== height * (1 + rowBytes)) throw new Error('the PNG image data has the wrong length');

  const out = new Uint8Array(width * height * 4);
  let cur = new Uint8Array(rowBytes);
  let prev = new Uint8Array(rowBytes);
  const maxValue = (1 << bitDepth) - 1;

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (1 + rowBytes)];
    const start = y * (1 + rowBytes) + 1;
    for (let i = 0; i < rowBytes; i++) {
      const x = raw[start + i];
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let value;
      switch (filter) {
        case 0: value = x; break;
        case 1: value = x + a; break;
        case 2: value = x + b; break;
        case 3: value = x + ((a + b) >> 1); break;
        case 4: value = x + paeth(a, b, c); break;
        default: throw new Error(`row ${y} uses filter ${filter}`);
      }
      cur[i] = value & 0xff;
    }
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      if (colourType === 3) {
        const index = bitDepth === 8 ? cur[x] : (cur[x >> 3] >> (8 - bitDepth - (x & ((1 << bitDepth) - 1)) * bitDepth)) & maxValue;
        if (!palette) throw new Error('an indexed PNG without a palette');
        out[p] = palette[index * 3];
        out[p + 1] = palette[index * 3 + 1];
        out[p + 2] = palette[index * 3 + 2];
        out[p + 3] = 255;
      } else if (colourType === 0 || colourType === 4) {
        const rawValue = bitDepth === 8 ? cur[x * channels] : bitDepth === 16 ? cur[x * channels * 2] : (cur[x >> 3] >> (8 - bitDepth - (x & ((1 << bitDepth) - 1)) * bitDepth)) & maxValue;
        const grey = bitDepth === 16 ? rawValue : bitDepth === 8 ? rawValue : Math.round((rawValue * 255) / maxValue);
        out[p] = grey;
        out[p + 1] = grey;
        out[p + 2] = grey;
        out[p + 3] = colourType === 4 ? (bitDepth === 8 ? cur[x * channels + 1] : 255) : 255;
      } else {
        const base = x * channels;
        const take = (c) => (bitDepth === 8 ? cur[base + c] : cur[(base + c) * 2]);
        out[p] = take(0);
        out[p + 1] = take(1);
        out[p + 2] = take(2);
        out[p + 3] = colourType === 6 ? (bitDepth === 8 ? cur[base + 3] : cur[(base + 3) * 2]) : 255;
      }
    }
    const swap = prev;
    prev = cur;
    cur = swap;
  }
  return { width, height, rgba: out };
}

/** Encode indexed pixels as an 8-bit palette PNG. */
export function encodePalettePNG(width, height, indices, palette) {
  if (palette.length > 256) throw new Error(`a PNG palette holds at most 256 colours, got ${palette.length}`);
  const rowBytes = width;
  const raw = Buffer.alloc(height * (1 + rowBytes));
  const previous = new Uint8Array(rowBytes);
  const current = new Uint8Array(rowBytes);
  const candidate = new Uint8Array(rowBytes);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) current[x] = indices[y * width + x];
    let best = null;
    let bestScore = Infinity;
    for (let filter = 0; filter < 5; filter++) {
      let score = 0;
      for (let x = 0; x < rowBytes; x++) {
        const a = x >= bppOf(filter) ? current[x - bppOf(filter)] : 0;
        const b = previous[x];
        const c = x >= bppOf(filter) ? previous[x - bppOf(filter)] : 0;
        let value;
        switch (filter) {
          case 0: value = current[x]; break;
          case 1: value = current[x] - a; break;
          case 2: value = current[x] - b; break;
          case 3: value = current[x] - ((a + b) >> 1); break;
          default: value = current[x] - paeth(a, b, c); break;
        }
        value &= 0xff;
        candidate[x] = value;
        score += value < 128 ? value : 256 - value;
      }
      if (score < bestScore) {
        bestScore = score;
        best = { filter, bytes: Uint8Array.from(candidate) };
      }
    }
    raw[y * (1 + rowBytes)] = best.filter;
    raw.set(best.bytes, y * (1 + rowBytes) + 1);
    previous.set(current);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 3; // colour type: indexed
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const plte = Buffer.alloc(palette.length * 3);
  for (let i = 0; i < palette.length; i++) {
    plte[i * 3] = palette[i][0];
    plte[i * 3 + 1] = palette[i][1];
    plte[i * 3 + 2] = palette[i][2];
  }

  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', ihdr),
    chunk('PLTE', plte),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function bppOf(filter) {
  return 1;
}

function distance(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
}

/**
 * Reduce RGBA pixels to at most `maxColors` colours.
 *
 * The most frequent colours keep an exact palette entry, so flat areas of the design
 * stay exactly as they were drawn; the long tail of anti-aliased edge pixels is
 * reduced by a median cut. Both steps are ordered deterministically, so the same
 * image always gives the same palette.
 */
export function quantize(rgba, maxColors = 256) {
  const counts = new Map();
  for (let i = 0; i < rgba.length; i += 4) {
    const key = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const unique = [...counts.entries()].map(([key, count]) => ({
    r: (key >> 16) & 0xff,
    g: (key >> 8) & 0xff,
    b: key & 0xff,
    count,
  }));
  unique.sort((x, y) => (y.count - x.count) || (x.r - y.r) || (x.g - y.g) || (x.b - y.b));

  if (unique.length <= maxColors) {
    const palette = unique.map((c) => [c.r, c.g, c.b]);
    const lookup = new Map();
    unique.forEach((c, i) => lookup.set((c.r << 16) | (c.g << 8) | c.b, i));
    const indices = new Uint8Array(rgba.length / 4);
    for (let i = 0; i < indices.length; i++) {
      const key = (rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2];
      indices[i] = lookup.get(key);
    }
    return { palette, indices };
  }

  const exactCount = Math.min(Math.floor(maxColors * 0.62), unique.length);
  const exact = unique.slice(0, exactCount);
  const rest = unique.slice(exactCount);
  const boxes = rest.length ? medianCut(rest, maxColors - exactCount) : [];

  const palette = [];
  const seen = new Set();
  for (const c of exact) {
    const key = (c.r << 16) | (c.g << 8) | c.b;
    if (!seen.has(key)) {
      seen.add(key);
      palette.push([c.r, c.g, c.b]);
    }
  }
  for (const box of boxes) {
    let r = 0;
    let g = 0;
    let b = 0;
    let total = 0;
    for (const c of box) {
      r += c.r * c.count;
      g += c.g * c.count;
      b += c.b * c.count;
      total += c.count;
    }
    if (!total) continue;
    const entry = [Math.round(r / total), Math.round(g / total), Math.round(b / total)];
    const key = (entry[0] << 16) | (entry[1] << 8) | entry[2];
    if (!seen.has(key) && palette.length < maxColors) {
      seen.add(key);
      palette.push(entry);
    }
  }

  const cache = new Map();
  const nearest = (r, g, b) => {
    let bestIndex = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const d = distance(r, g, b, palette[i][0], palette[i][1], palette[i][2]);
      if (d < bestDistance) {
        bestDistance = d;
        bestIndex = i;
      }
    }
    return bestIndex;
  };
  const indices = new Uint8Array(rgba.length / 4);
  for (let i = 0; i < indices.length; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const key = (r << 16) | (g << 8) | b;
    let index = cache.get(key);
    if (index === undefined) {
      index = nearest(r, g, b);
      cache.set(key, index);
    }
    indices[i] = index;
  }
  return { palette, indices };
}

/** Split a list of colours into boxes of roughly equal weight, one per palette slot. */
function medianCut(colors, boxCount) {
  let boxes = [colors];
  while (boxes.length < boxCount) {
    let target = -1;
    let targetScore = -1;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].length < 2) continue;
      const extent = longestAxis(boxes[i]);
      const score = extent * Math.log2(boxes[i].length + 1);
      if (score > targetScore) {
        targetScore = score;
        target = i;
      }
    }
    if (target === -1) break;
    const box = boxes[target];
    const axis = longestAxis(box);
    const key = axis === 0 ? 'r' : axis === 1 ? 'g' : 'b';
    const sorted = [...box].sort((a, b) => (a[key] - b[key]) || (a.r - b.r) || (a.g - b.g) || (a.b - b.b));
    const total = sorted.reduce((sum, c) => sum + c.count, 0);
    let running = 0;
    let split = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      running += sorted[i].count;
      if (running * 2 >= total) {
        split = i + 1;
        break;
      }
    }
    if (split <= 0) split = 1;
    if (split >= sorted.length) split = sorted.length - 1;
    boxes = [...boxes.slice(0, target), sorted.slice(0, split), sorted.slice(split), ...boxes.slice(target + 1)];
  }
  return boxes;
}

function longestAxis(box) {
  let minR = 255;
  let maxR = 0;
  let minG = 255;
  let maxG = 0;
  let minB = 255;
  let maxB = 0;
  for (const c of box) {
    if (c.r < minR) minR = c.r;
    if (c.r > maxR) maxR = c.r;
    if (c.g < minG) minG = c.g;
    if (c.g > maxG) maxG = c.g;
    if (c.b < minB) minB = c.b;
    if (c.b > maxB) maxB = c.b;
  }
  const dr = maxR - minR;
  const dg = maxG - minG;
  const db = maxB - minB;
  if (dr >= dg && dr >= db) return 0;
  if (dg >= db) return 1;
  return 2;
}
