// icons.mjs — the flat glyphs of the poster, drawn in code.
//
// Every card carries one of these marks. They are built from plain geometric shapes
// on a 24x24 grid and take the colour of their region, so the poster needs no
// picture files and no photographic material at all.

const SOLID = 'fill="currentColor"';
const LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

export const ICONS = {
  bank: `<path ${SOLID} d="M12 3 2 8h20z"/><rect ${SOLID} x="4" y="9.5" width="3" height="8"/><rect ${SOLID} x="10.5" y="9.5" width="3" height="8"/><rect ${SOLID} x="17" y="9.5" width="3" height="8"/><rect ${SOLID} x="2" y="18" width="20" height="3"/>`,
  ballot: `<path ${LINE} d="M5 3h8l5 5v13H5z"/><path ${LINE} d="M13 3v5h5"/><path ${LINE} d="M8 14l3 3 5-6"/>`,
  shield: `<path ${SOLID} d="M12 2 4 5v6.5C4 16.5 7.5 20.5 12 22c4.5-1.5 8-5.5 8-10.5V5z"/><path ${LINE} stroke="#0E1626" d="M8.5 12l2.5 2.5 4.5-5"/>`,
  leaf: `<path ${SOLID} d="M20 4C10 4 4 8.5 4 15c0 3 2 5 5 5 6.5 0 11-6 11-16z"/><path ${LINE} stroke="#0E1626" d="M5 20 15 9"/>`,
  plane: `<path ${SOLID} d="M2 12 22 3l-8 19-3-8z"/>`,
  ship: `<path ${SOLID} d="M3 15h18l-3 6H6z"/><path ${LINE} d="M6 15V9h12v6"/><path ${LINE} d="M12 3v6"/>`,
  satellite: `<rect ${SOLID} x="9" y="9" width="6" height="6" rx="1"/><path ${LINE} d="M5 5l4 4M19 5l-4 4M5 19l4-4M19 19l-4-4"/>`,
  chart: `<rect ${SOLID} x="3" y="13" width="4" height="8"/><rect ${SOLID} x="10" y="8" width="4" height="13"/><rect ${SOLID} x="17" y="4" width="4" height="17"/>`,
  rise: `<path ${SOLID} d="M12 3l8 8h-5v10H9V11H4z"/>`,
  fall: `<path ${SOLID} d="M12 21l-8-8h5V3h6v10h5z"/>`,
  chip: `<rect ${LINE} x="7" y="7" width="10" height="10" rx="1.5"/><path ${LINE} d="M10 2v5M14 2v5M10 17v5M14 17v5M2 10h5M2 14h5M17 10h5M17 14h5"/>`,
  flask: `<path ${SOLID} d="M9 3h6v6l5 9.5A2 2 0 0 1 18 21H6a2 2 0 0 1-2-2.5L9 9z"/><path ${LINE} stroke="#0E1626" d="M7.5 15h9"/>`,
  drop: `<path ${SOLID} d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>`,
  sun: `<circle ${SOLID} cx="12" cy="12" r="4.5"/><path ${LINE} d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.5 4.5 6.6 6.6M17.4 17.4l2.1 2.1M19.5 4.5l-2.1 2.1M6.6 17.4l-2.1 2.1"/>`,
  turbine: `<path ${LINE} d="M12 12V2M12 12l9 4M12 12l-8 5"/><circle ${SOLID} cx="12" cy="12" r="2"/><path ${LINE} d="M12 2a4 4 0 0 1 3 6M21 16a4 4 0 0 1-4 4M3 17a4 4 0 0 1 0-6"/>`,
  train: `<rect ${LINE} x="5" y="3" width="14" height="13" rx="3"/><path ${LINE} d="M5 11h14M8 16l-2 5M16 16l2 5"/><circle ${SOLID} cx="9" cy="13.5" r="1.2"/><circle ${SOLID} cx="15" cy="13.5" r="1.2"/>`,
  flag: `<path ${LINE} d="M5 21V3"/><path ${SOLID} d="M5 4h13l-3 4.5L18 13H5z"/>`,
  document: `<path ${LINE} d="M6 2h8l4 4v16H6z"/><path ${LINE} d="M14 2v4h4M9 12h6M9 16h6"/>`,
  search: `<circle ${LINE} cx="10.5" cy="10.5" r="6"/><path ${LINE} stroke-width="2.6" d="M15 15l6 6"/>`,
  bolt: `<path ${SOLID} d="M13 2 4 14h6l-1 8 9-12h-6z"/>`,
  people: `<circle ${SOLID} cx="9" cy="7.5" r="3.4"/><path ${SOLID} d="M2 21c0-4.2 3.3-6.5 7-6.5s7 2.3 7 6.5z"/><circle ${SOLID} cx="17.5" cy="8.5" r="2.6"/><path ${SOLID} d="M15 14.5c3.6 0 7 1.9 7 5.5h-4.6c0-2-.7-3.8-1.9-5z"/>`,
  wheat: `<path ${LINE} d="M12 22V8"/><path ${SOLID} d="M12 9c0-3.3 2-5.5 5-5.5 0 3.3-2 5.5-5 5.5zM12 9c0-3.3-2-5.5-5-5.5 0 3.3 2 5.5 5 5.5zM12 15c0-3.3 2-5.5 5-5.5 0 3.3-2 5.5-5 5.5zM12 15c0-3.3-2-5.5-5-5.5 0 3.3 2 5.5 5 5.5z"/>`,
  oil: `<path ${SOLID} d="M8 22 12 6l4 16z"/><path ${LINE} d="M5 22h14M12 6V2"/>`,
  book: `<path ${LINE} d="M4 3h6.5v18H4zM13.5 3H20v18h-6.5z"/>`,
  gear: `<circle ${LINE} cx="12" cy="12" r="3.6"/><path ${LINE} stroke-width="2.6" d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22M4.9 4.9l2.5 2.5M16.6 16.6l2.5 2.5M19.1 4.9l-2.5 2.5M7.4 16.6l-2.5 2.5"/>`,
  key: `<circle ${LINE} cx="8" cy="12" r="4"/><path ${LINE} d="M12 12h10M18.5 12v4M22 12v3"/>`,
  camera: `<path ${LINE} d="M3 8h18v12H3z"/><path ${LINE} d="M8.5 8 10 4.5h4L15.5 8"/><circle ${LINE} cx="12" cy="13.5" r="3.4"/>`,
  cloud: `<path ${SOLID} d="M7 19h10.5a4.5 4.5 0 0 0 0-9 5.5 5.5 0 0 0-10.6 1.7A3.7 3.7 0 0 0 7 19z"/>`,
  scales: `<path ${LINE} d="M12 3v18M6 21h12M4 8h16M4 8 1 15h6zM20 8l-3 7h6z"/>`,
  tower: `<path ${LINE} d="M12 22V10M7 22l5-12 5 12"/><path ${LINE} d="M6 6.5a8 8 0 0 1 12 0M9 9.5a4.5 4.5 0 0 1 6 0"/>`,
  handshake: `<path ${LINE} d="M2 9l4-4h5l3 3 4-1 4 4-5 5-4-4"/><path ${LINE} d="M9 5l3 3-4 4-3-3"/>`,
  globe: `<circle ${LINE} cx="12" cy="12" r="9"/><path ${LINE} d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>`,
  fence: `<path ${LINE} d="M4 21V7l4-4 4 4v14M12 21V7l4-4 4 4v14M2 11h20M2 17h20"/>`,
  cross: `<path ${SOLID} d="M10 2h4v6h6v4h-6v6h-4v-6H4V8h6z"/>`,
};

export const ICON_NAMES = Object.keys(ICONS);

/** An inline SVG mark for the given icon, drawn in the given colour. */
export function iconSVG(name, color, size = 24, className = 'glyph') {
  const body = ICONS[name] || ICONS.globe;
  return `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 24 24" style="color:${color}" aria-hidden="true">${body}</svg>`;
}
