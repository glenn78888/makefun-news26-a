// scenes.mjs — flat vector scenes drawn in code, for cards whose picture is not
// usable (an illustration that came back with lettering in it, or one that is
// missing). They are built from plain shapes on a 316 by 120 grid and take the
// colour of their region, so they sit beside the drawn illustrations without a seam.

const PALETTE = {
  navy: '#16324f',
  red: '#e0452f',
  amber: '#f2b134',
  teal: '#2fb3a3',
  blue: '#2f6fd0',
  sand: '#e8d9b8',
  grey: '#8d9bb0',
  water: '#dce9f2',
};

function box(x, y, w, h, fill) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
}

const SCENES = {
  // A cargo ship under stacked containers and a gantry crane.
  tariffs: () => `
    ${box(0, 96, 316, 24, PALETTE.water)}
    <path d="M24 96 L292 96 L276 70 L42 70 Z" fill="${PALETTE.navy}"/>
    <path d="M42 70 L276 70 L268 62 L50 62 Z" fill="${PALETTE.red}"/>
    ${box(48, 40, 32, 22, PALETTE.amber)}
    ${box(82, 40, 32, 22, PALETTE.blue)}
    ${box(116, 40, 32, 22, PALETTE.red)}
    ${box(150, 40, 32, 22, PALETTE.amber)}
    ${box(82, 16, 32, 22, PALETTE.teal)}
    ${box(116, 16, 32, 22, PALETTE.blue)}
    ${box(186, 26, 34, 36, PALETTE.sand)}
    ${box(191, 33, 11, 9, PALETTE.navy)}
    ${box(205, 33, 9, 9, PALETTE.teal)}
    <path d="M240 62 L240 10 L286 10" stroke="${PALETTE.amber}" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <path d="M286 10 L286 32" stroke="${PALETTE.amber}" stroke-width="5" fill="none"/>
    ${box(276, 32, 20, 14, PALETTE.grey)}
  `,
};

/**
 * A code-drawn scene for the given name, sized to the box it has to fill.
 */
export function buildScene(name, width, height) {
  const body = (SCENES[name] || SCENES.tariffs)();
  return `<svg class="scene" width="${width}" height="${height}" viewBox="0 0 316 120" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

export const SCENE_NAMES = Object.keys(SCENES);
