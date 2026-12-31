type Hue = { name: string; shades: string[] };

/** Shades from light to dark; each hue is a column of the grid */
export const PALETTE: Hue[] = [
  { name: 'czerwony', shades: ['#ffc9c9', '#ff6467', '#fb2c36', '#c10007', '#82181a'] },
  { name: 'pomarańczowy', shades: ['#ffd6a7', '#ff8904', '#ff6900', '#ca3500', '#7e2a0c'] },
  { name: 'żółty', shades: ['#fff085', '#fdc700', '#f0b100', '#a65f00', '#733e0a'] },
  { name: 'limonkowy', shades: ['#d8f999', '#9ae600', '#7ccf00', '#497d00', '#35530e'] },
  { name: 'zielony', shades: ['#b9f8cf', '#05df72', '#00c950', '#008236', '#0d542b'] },
  { name: 'morski', shades: ['#96f7e4', '#00d5be', '#00bba7', '#00786f', '#0b4f4a'] },
  { name: 'turkusowy', shades: ['#a2f4fd', '#00d3f2', '#00b8db', '#007595', '#104e64'] },
  { name: 'niebieski', shades: ['#bedbff', '#51a2ff', '#2b7fff', '#1447e6', '#1c398e'] },
  { name: 'fioletowy', shades: ['#e9d4ff', '#c27aff', '#ad46ff', '#8200db', '#59168b'] },
  { name: 'purpurowy', shades: ['#f6cfff', '#ed6aff', '#e12afb', '#a800b7', '#721378'] },
  { name: 'różowy', shades: ['#fccee8', '#fb64b6', '#f6339a', '#c6005c', '#861043'] },
  { name: 'szary', shades: ['#e5e7eb', '#99a1af', '#6a7282', '#364153', '#101828'] },
];
