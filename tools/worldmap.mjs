// worldmap.mjs — the world map of the poster, drawn in code (no image file).
//
// The map is a set of coarse outlines in geographic coordinates, projected onto the
// poster's box by an equirectangular projection, so the shape of the continents reads
// at a glance without pretending to be a survey. Each story of the day drops a dot
// on the map in the colour of its region.

export const LANDMASSES = [
  {
    name: 'north-america',
    points: [
      [-168, 66], [-160, 71], [-140, 70], [-125, 70], [-110, 68], [-95, 68], [-80, 73], [-65, 66],
      [-55, 52], [-60, 46], [-66, 44], [-70, 42], [-74, 40], [-76, 35], [-81, 25], [-84, 30],
      [-90, 29], [-97, 26], [-100, 22], [-95, 18], [-88, 16], [-83, 9], [-78, 8], [-83, 15],
      [-92, 16], [-105, 20], [-110, 24], [-117, 32], [-124, 40], [-124, 48], [-130, 54],
      [-140, 60], [-150, 60], [-158, 56], [-165, 60], [-168, 66],
    ],
  },
  {
    name: 'central-america',
    points: [
      [-92, 16], [-88, 16], [-83, 9], [-78, 8], [-79, 11], [-85, 15], [-92, 16],
    ],
  },
  {
    name: 'south-america',
    points: [
      [-77, 8], [-72, 12], [-64, 10], [-60, 8], [-52, 5], [-50, 0], [-44, -2], [-38, -5], [-35, -8],
      [-39, -14], [-40, -20], [-48, -25], [-53, -33], [-58, -35], [-62, -40], [-65, -45], [-68, -50],
      [-70, -55], [-75, -52], [-73, -45], [-73, -38], [-71, -30], [-70, -23], [-71, -18], [-76, -14],
      [-81, -6], [-80, 0], [-78, 2], [-77, 8],
    ],
  },
  {
    name: 'greenland',
    points: [[-45, 83], [-20, 80], [-22, 70], [-40, 60], [-52, 64], [-58, 72], [-55, 80], [-45, 83]],
  },
  {
    name: 'iceland',
    points: [[-24, 65], [-14, 66], [-14, 64], [-22, 63], [-24, 65]],
  },
  {
    name: 'europe',
    points: [
      [-10, 36], [-9, 43], [-2, 43], [-1, 46], [-4, 48], [0, 49], [4, 52], [8, 54], [10, 57], [5, 58],
      [8, 63], [15, 68], [25, 71], [30, 66], [25, 60], [23, 57], [28, 60], [30, 45], [28, 41], [26, 40],
      [22, 40], [18, 40], [15, 38], [18, 45], [12, 45], [8, 44], [3, 42], [-2, 37], [-10, 36],
    ],
  },
  {
    name: 'britain',
    points: [[-5, 50], [-3, 54], [-3, 58], [-5, 58], [-6, 54], [-5, 50]],
  },
  {
    name: 'africa',
    points: [
      [-17, 15], [-16, 22], [-10, 26], [0, 32], [10, 34], [20, 32], [30, 31], [34, 28], [38, 18],
      [43, 12], [51, 12], [48, 5], [42, -2], [40, -12], [36, -18], [32, -26], [26, -34], [18, -35],
      [14, -23], [11, -18], [9, -2], [9, 4], [3, 6], [-5, 5], [-10, 5], [-14, 9], [-17, 15],
    ],
  },
  {
    name: 'madagascar',
    points: [[43, -12], [49, -13], [50, -20], [45, -25], [43, -18], [43, -12]],
  },
  {
    name: 'asia',
    points: [
      [30, 45], [35, 50], [45, 55], [60, 60], [70, 72], [90, 75], [110, 76], [130, 72], [145, 70],
      [160, 68], [170, 66], [178, 64], [170, 60], [160, 58], [150, 59], [142, 54], [135, 48],
      [130, 43], [128, 38], [122, 39], [118, 38], [122, 31], [120, 26], [110, 21], [105, 10], [100, 6],
      [98, 14], [95, 20], [90, 22], [88, 21], [80, 15], [77, 8], [73, 15], [70, 22], [67, 24], [60, 25],
      [57, 28], [52, 28], [48, 30], [44, 36], [36, 36], [35, 42], [30, 45],
    ],
  },
  {
    name: 'japan',
    points: [[130, 33], [136, 35], [141, 40], [145, 44], [142, 36], [135, 33], [130, 33]],
  },
  {
    name: 'sumatra',
    points: [[95, 5], [106, -6], [103, -5], [96, 5]],
  },
  {
    name: 'borneo',
    points: [[109, 2], [117, 4], [118, -3], [110, -3], [109, 2]],
  },
  {
    name: 'java',
    points: [[105, -6], [114, -8], [113, -7], [106, -5], [105, -6]],
  },
  {
    name: 'sulawesi',
    points: [[120, 1], [125, 1], [125, -5], [121, -5], [120, 1]],
  },
  {
    name: 'philippines',
    points: [[120, 18], [124, 13], [126, 7], [121, 9], [120, 14], [120, 18]],
  },
  {
    name: 'new-guinea',
    points: [[131, -1], [141, -3], [150, -9], [140, -9], [132, -4], [131, -1]],
  },
  {
    name: 'australia',
    points: [
      [114, -22], [113, -26], [115, -34], [120, -34], [129, -32], [135, -35], [140, -38], [147, -38],
      [150, -35], [153, -28], [146, -19], [142, -11], [136, -12], [130, -12], [125, -14], [122, -17],
      [114, -22],
    ],
  },
  {
    name: 'new-zealand',
    points: [[172, -41], [174, -37], [178, -38], [175, -41], [172, -41]],
  },
  {
    name: 'tasmania',
    points: [[145, -41], [148, -41], [147, -43], [145, -42], [145, -41]],
  },
];

/** Equirectangular projection into a box of the given size. */
export function project(lon, lat, width, height) {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
}

/**
 * Build the SVG of the map: land in a flat slate colour, a grid of graticule lines
 * and one dot per story, coloured by region.
 */
export function buildMapSVG({ width, height, dots = [], land = '#1B2740', edge = '#2C3C5E', grid = '#182338' }) {
  const parts = [];
  parts.push(`<svg class="worldmap" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision">`);

  // Graticule.
  const meridians = [];
  for (let lon = -150; lon <= 150; lon += 30) {
    const [x] = project(lon, 0, width, height);
    meridians.push(`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${height}" stroke="${grid}" stroke-width="1"/>`);
  }
  const parallels = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = project(0, lat, width, height);
    parallels.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${width}" y2="${y.toFixed(1)}" stroke="${grid}" stroke-width="1"/>`);
  }
  parts.push(meridians.join(''), parallels.join(''));

  for (const mass of LANDMASSES) {
    const points = mass.points.map(([lon, lat]) => project(lon, lat, width, height).map((n) => n.toFixed(1)).join(','));
    const isAntarctica = mass.name === 'antarctica';
    parts.push(
      `<polygon points="${points.join(' ')}" fill="${isAntarctica ? '#141D31' : land}" stroke="${edge}" stroke-width="1.1" stroke-linejoin="round"/>`,
    );
  }

  for (const dot of dots) {
    const [x, y] = project(dot.lon, dot.lat, width, height);
    const radius = dot.count ? Math.min(7, 2.4 + dot.count * 0.55) : 2.6;
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${dot.color}" fill-opacity="0.9" stroke="#0B1220" stroke-width="1"/>`);
  }

  parts.push('</svg>');
  return parts.join('');
}
