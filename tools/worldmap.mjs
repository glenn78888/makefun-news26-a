// worldmap.mjs — the world map of the poster, drawn in code (no image file).
//
// The map is a set of hand-written outlines in geographic coordinates, projected onto
// the poster's box by an equirectangular projection, so the shape of the continents
// reads at a glance without pretending to be a survey. Every story of the day drops a
// pin on the map in the colour of its region: the fifteen lead and card stories get a
// large numbered pin, the thirty briefs a small numbered one.

export const LANDMASSES = [
  {
    name: 'north-america',
    points: [
      [-168, 65], [-165, 60], [-158, 58], [-152, 59], [-148, 60], [-140, 60], [-135, 57],
      [-130, 54], [-128, 50], [-124, 46], [-124, 42], [-122, 37], [-118, 34], [-114, 31],
      [-110, 24], [-106, 23], [-98, 26], [-97, 22], [-92, 18], [-88, 16], [-84, 10], [-79, 9],
      [-77, 8], [-82, 15], [-87, 16], [-88, 21], [-90, 21], [-94, 18], [-97, 21], [-97, 26],
      [-94, 29], [-89, 29], [-84, 30], [-82, 25], [-80, 25], [-81, 31], [-76, 35], [-74, 40],
      [-70, 42], [-67, 45], [-64, 45], [-60, 47], [-56, 51], [-64, 53], [-68, 58], [-78, 62],
      [-80, 55], [-85, 55], [-92, 57], [-95, 62], [-85, 67], [-95, 70], [-105, 69], [-115, 70],
      [-125, 70], [-135, 69], [-145, 70], [-156, 71], [-165, 68],
    ],
  },
  {
    name: 'central-america',
    points: [[-92, 16], [-88, 16], [-83, 9], [-78, 8], [-80, 12], [-86, 15], [-92, 16]],
  },
  {
    name: 'south-america',
    points: [
      [-78, 8], [-75, 11], [-72, 12], [-66, 11], [-61, 10], [-60, 8], [-55, 6], [-51, 4],
      [-50, 0], [-44, -2], [-38, -4], [-35, -6], [-35, -9], [-39, -14], [-40, -19], [-44, -23],
      [-48, -25], [-52, -31], [-57, -35], [-62, -39], [-65, -43], [-66, -45], [-68, -50],
      [-69, -52], [-71, -55], [-75, -53], [-74, -48], [-73, -44], [-73, -40], [-73, -37],
      [-71, -30], [-70, -24], [-70, -19], [-71, -15], [-76, -14], [-79, -8], [-81, -6], [-80, -3],
      [-80, 0], [-78, 2], [-77, 5],
    ],
  },
  { name: 'greenland', points: [[-45, 83], [-20, 80], [-22, 70], [-38, 62], [-45, 60], [-52, 64], [-58, 72], [-55, 80], [-45, 83]] },
  { name: 'iceland', points: [[-24, 65], [-18, 66], [-14, 65], [-15, 63], [-22, 63], [-24, 65]] },
  { name: 'vancouver', points: [[-128, 51], [-124, 50], [-123, 48], [-126, 49], [-128, 51]] },
  { name: 'newfoundland', points: [[-59, 47], [-53, 47], [-53, 50], [-58, 51], [-59, 47]] },
  { name: 'cuba', points: [[-85, 22], [-79, 22], [-74, 20], [-80, 20], [-85, 22]] },
  { name: 'hispaniola', points: [[-74, 19], [-68, 19], [-69, 18], [-74, 18], [-74, 19]] },
  {
    name: 'iberia',
    points: [[-9, 43], [-9, 37], [-6, 36], [0, 39], [3, 42], [-2, 43], [-9, 43]],
  },
  {
    name: 'france',
    points: [[-2, 43], [-4, 48], [0, 49], [4, 52], [8, 54], [10, 54], [12, 50], [16, 48], [13, 45], [7, 44], [3, 43], [-2, 43]],
  },
  { name: 'britain', points: [[-5, 50], [-2, 52], [-3, 55], [-5, 58], [-6, 56], [-5, 50]] },
  { name: 'ireland', points: [[-10, 52], [-6, 52], [-6, 55], [-10, 55], [-10, 52]] },
  { name: 'denmark', points: [[8, 55], [10, 57], [12, 56], [9, 55]] },
  {
    name: 'scandinavia',
    points: [[5, 58], [11, 59], [14, 63], [18, 66], [22, 70], [28, 71], [31, 70], [30, 66], [25, 60], [21, 63], [18, 60], [12, 58], [5, 58]],
  },
  { name: 'baltics', points: [[20, 56], [24, 58], [28, 60], [30, 59], [24, 57], [20, 56]] },
  {
    name: 'eastern-europe',
    points: [[16, 49], [20, 50], [24, 52], [28, 54], [32, 52], [36, 53], [40, 52], [45, 50], [50, 48], [48, 46], [40, 47], [32, 46], [28, 44], [24, 42], [20, 40], [16, 42], [16, 49]],
  },
  { name: 'italy', points: [[12, 44], [13, 46], [15, 42], [18, 40], [16, 38], [13, 40], [12, 44]] },
  { name: 'sicily', points: [[12, 38], [15, 38], [15, 37], [12, 37], [12, 38]] },
  { name: 'sardinia', points: [[8, 41], [9, 41], [9, 39], [8, 39], [8, 41]] },
  { name: 'balkans', points: [[16, 42], [20, 40], [24, 40], [26, 42], [28, 41], [30, 45], [28, 44], [24, 42], [20, 42], [16, 42]] },
  { name: 'greece', points: [[20, 40], [24, 40], [26, 40], [23, 36], [21, 37], [20, 40]] },
  { name: 'crete', points: [[23, 35], [26, 35], [26, 35], [23, 35]] },
  { name: 'turkey', points: [[26, 42], [32, 42], [36, 42], [41, 42], [44, 40], [36, 36], [32, 36], [28, 37], [26, 38], [26, 42]] },
  { name: 'cyprus', points: [[32, 35], [34, 35], [34, 34], [32, 34], [32, 35]] },
  {
    name: 'africa',
    points: [
      [-17, 21], [-16, 15], [-14, 12], [-9, 13], [-5, 11], [0, 9], [4, 6], [9, 4], [9, 0],
      [12, -5], [13, -9], [12, -14], [14, -22], [15, -27], [18, -33], [20, -35], [25, -34],
      [28, -32], [32, -29], [33, -26], [35, -22], [40, -16], [40, -10], [39, -6], [42, -2],
      [45, 1], [51, 10], [44, 11], [43, 12], [38, 16], [35, 20], [34, 24], [32, 29], [30, 31],
      [25, 32], [20, 32], [16, 20], [11, 20], [3, 19], [-4, 15], [-8, 12], [-13, 15], [-17, 21],
    ],
  },
  { name: 'madagascar', points: [[43, -12], [49, -13], [50, -20], [45, -25], [43, -18], [43, -12]] },
  {
    name: 'asia',
    points: [
      [30, 45], [35, 50], [45, 55], [55, 60], [60, 65], [70, 72], [80, 74], [95, 78],
      [110, 76], [125, 73], [140, 72], [155, 70], [165, 68], [175, 66], [180, 65], [178, 62],
      [170, 60], [163, 58], [158, 52], [155, 50], [143, 54], [135, 48], [130, 43], [128, 38],
      [122, 39], [118, 38], [122, 31], [120, 26], [113, 22], [108, 21], [106, 10], [100, 6],
      [98, 10], [95, 16], [90, 22], [88, 21], [85, 19], [80, 13], [77, 8], [73, 15], [70, 21],
      [67, 24], [62, 25], [58, 23], [56, 26], [52, 28], [48, 30], [44, 36], [36, 36], [35, 42],
      [32, 45], [30, 45],
    ],
  },
  { name: 'arabia', points: [[35, 28], [39, 21], [43, 13], [52, 13], [55, 17], [59, 22], [56, 26], [50, 28], [43, 30], [38, 28]] },
  { name: 'sri-lanka', points: [[80, 9], [82, 7], [81, 6], [79, 8], [80, 9]] },
  { name: 'japan', points: [[130, 31], [132, 34], [136, 35], [139, 35], [141, 39], [142, 42], [145, 44], [141, 45], [140, 41], [137, 37], [133, 34], [130, 31]] },
  { name: 'sakhalin', points: [[142, 46], [143, 50], [143, 54], [141, 53], [141, 48], [142, 46]] },
  { name: 'taiwan', points: [[120, 22], [122, 25], [121, 25], [120, 23], [120, 22]] },
  { name: 'hainan', points: [[108, 19], [111, 20], [110, 18], [108, 18], [108, 19]] },
  { name: 'sumatra', points: [[95, 6], [99, 4], [104, -2], [106, -6], [102, -5], [97, 1], [95, 6]] },
  { name: 'java', points: [[105, -6], [110, -7], [114, -8], [112, -8], [106, -7], [105, -6]] },
  { name: 'borneo', points: [[109, 2], [113, 4], [117, 4], [119, 1], [117, -3], [111, -3], [109, 0], [109, 2]] },
  { name: 'sulawesi', points: [[119, 1], [125, 1], [125, -2], [121, -5], [120, -1], [119, 1]] },
  { name: 'philippines', points: [[120, 18], [122, 16], [124, 13], [126, 9], [126, 7], [122, 7], [120, 12], [120, 18]] },
  { name: 'new-guinea', points: [[131, -1], [136, -2], [141, -3], [147, -6], [150, -10], [143, -9], [138, -8], [134, -4], [131, -1]] },
  {
    name: 'australia',
    points: [
      [113, -22], [114, -26], [115, -33], [120, -34], [126, -32], [131, -31], [135, -35],
      [138, -35], [140, -38], [146, -38], [150, -36], [153, -29], [153, -25], [149, -20],
      [146, -19], [143, -14], [142, -11], [136, -12], [130, -11], [126, -14], [122, -17],
      [118, -20], [113, -22],
    ],
  },
  { name: 'tasmania', points: [[145, -41], [148, -41], [147, -43], [145, -42], [145, -41]] },
  { name: 'new-zealand-north', points: [[172, -34], [175, -37], [178, -38], [177, -40], [174, -41], [172, -39], [172, -34]] },
  { name: 'new-zealand-south', points: [[172, -40], [174, -42], [171, -45], [167, -46], [169, -43], [172, -40]] },
  { name: 'novaya-zemlya', points: [[52, 71], [58, 74], [62, 76], [58, 73], [53, 70], [52, 71]] },
  { name: 'svalbard', points: [[12, 77], [22, 79], [20, 80], [12, 79], [11, 78], [12, 77]] },
];

/**
 * Equirectangular projection into a box of the given size, between two latitudes.
 */
export function project(lon, lat, width, height, latMin = -90, latMax = 90) {
  const x = ((lon + 180) / 360) * width;
  const y = ((latMax - lat) / (latMax - latMin)) * height;
  return [x, y];
}

/**
 * Build the SVG of the map: land in a flat slate colour, a grid of graticule lines
 * and one pin per story, coloured by region and numbered with the story's number.
 */
export function buildMapSVG({ width, height, dots = [], land = '#dce3ed', edge = '#93a2b8', grid = '#eaeff6' }) {
  const parts = [];
  const pad = 4;
  const innerWidth = width - 2 * pad;
  const innerHeight = height - 2 * pad;
  const latMin = -58;
  const latMax = 84;
  const place = (lon, lat) => {
    const [x, y] = project(lon, lat, innerWidth, innerHeight, latMin, latMax);
    return [x + pad, y + pad];
  };
  parts.push(`<svg class="worldmap" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision" preserveAspectRatio="xMidYMid slice">`);

  // Graticule.
  const meridians = [];
  for (let lon = -150; lon <= 150; lon += 30) {
    const [x] = place(lon, 0);
    meridians.push(`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${height}" stroke="${grid}" stroke-width="1"/>`);
  }
  const parallels = [];
  for (let lat = -40; lat <= 80; lat += 20) {
    const [, y] = place(0, lat);
    parallels.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${width}" y2="${y.toFixed(1)}" stroke="${grid}" stroke-width="1"/>`);
  }
  parts.push(meridians.join(''), parallels.join(''));

  for (const mass of LANDMASSES) {
    const points = mass.points.map(([lon, lat]) => place(lon, lat).map((n) => n.toFixed(1)).join(','));
    parts.push(`<polygon points="${points.join(' ')}" fill="${land}" stroke="${edge}" stroke-width="0.7" stroke-linejoin="round"/>`);
  }

  // Pins that would sit on top of one another are pushed apart, in a fixed order,
  // so the same map is drawn every time.
  const placed = [];
  for (const dot of dots) {
    const [px, py] = place(dot.lon, dot.lat);
    const big = dot.big === true;
    const keepOut = big ? 10 : 7;
    let x = px;
    let y = py;
    for (let step = 0; step < 60; step++) {
      const clash = placed.some((p) => Math.hypot(p.x - x, p.y - y) < keepOut);
      if (!clash) break;
      const angle = step * 2.399963;
      const radius = keepOut * 0.75 + step * 1.35;
      x = px + Math.cos(angle) * radius;
      y = py + Math.sin(angle) * radius;
    }
    placed.push({ x, y });
    const radius = big ? 6.6 : 4.4;
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius}" fill="${dot.color}" stroke="#ffffff" stroke-width="${big ? 1.1 : 0.9}"/>`);
    parts.push(`<text x="${x.toFixed(1)}" y="${(y + (big ? 2.5 : 1.7)).toFixed(1)}" fill="#ffffff" font-size="${big ? 7 : 5}" font-weight="bold" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif">${dot.label}</text>`);
  }

  parts.push('</svg>');
  return parts.join('');
}
