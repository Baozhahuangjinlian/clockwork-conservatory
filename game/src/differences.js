// The catalogue of every difference the twin glasshouse can hide, and the
// five sets (levels) that deal them out in rising difficulty. Coordinates
// are in one panel's 560x430 space; scene.js draws each variant by id.

export const PANEL_W = 560;
export const PANEL_H = 430;

export const DIFFERENCES = [
  { id: 'lantern',    x: 448, y: 74,  r: 30, label: 'missing lantern' },
  { id: 'clock',      x: 280, y: 92,  r: 34, label: 'clock runs fast' },
  { id: 'cat',        x: 128, y: 348, r: 36, label: 'cat changed colour' },
  { id: 'teapot',     x: 438, y: 322, r: 32, label: 'teapot repainted' },
  { id: 'book',       x: 66,  y: 148, r: 28, label: 'a book vanished' },
  { id: 'bird',       x: 172, y: 118, r: 28, label: 'one bird flew off' },
  { id: 'flowers',    x: 508, y: 352, r: 30, label: 'extra flower' },
  { id: 'sign',       x: 280, y: 168, r: 32, label: 'sign rewritten' },
  { id: 'fish',       x: 280, y: 366, r: 30, label: 'goldfish appeared' },
  { id: 'bunting',    x: 352, y: 42,  r: 28, label: 'flag recoloured' },
  { id: 'moon',       x: 88,  y: 76,  r: 30, label: 'sun became moon' },
  { id: 'can',        x: 204, y: 386, r: 28, label: 'watering can gone' },
  { id: 'butterfly',  x: 152, y: 212, r: 28, label: 'butterfly wings' },
  { id: 'mushrooms',  x: 44,  y: 394, r: 28, label: 'mushroom count' },
  { id: 'rug',        x: 392, y: 404, r: 30, label: 'rug diamond lost' },
  { id: 'jars',       x: 498, y: 214, r: 28, label: 'jam jar swapped' },
];

export const LEVELS = [
  {
    name: 'Dawn Glasshouse', seconds: 150, hints: 3,
    palette: { skyTop: '#8fd0e8', skyBot: '#fdf0c0', hill: '#7fb069', wall: '#f3e5c3', trim: '#2c5a4a', floor: '#c98f5a', glow: '#fff3b0' },
    diffs: ['lantern', 'clock', 'cat', 'teapot', 'book', 'bird', 'flowers', 'sign', 'fish', 'moon'],
  },
  {
    name: 'Lantern Dusk', seconds: 140, hints: 3,
    palette: { skyTop: '#5b4a8a', skyBot: '#f2a65a', hill: '#4a6741', wall: '#e8d3ae', trim: '#3b2d5c', floor: '#a9713f', glow: '#ffd27d' },
    diffs: ['lantern', 'clock', 'teapot', 'book', 'sign', 'fish', 'bunting', 'can', 'butterfly', 'rug'],
  },
  {
    name: 'Rainy Teahouse', seconds: 130, hints: 2, rain: true,
    palette: { skyTop: '#6d8ea0', skyBot: '#cfd8c3', hill: '#5d7d5a', wall: '#e6ddc4', trim: '#33565e', floor: '#8a6a48', glow: '#ffe9a8' },
    diffs: ['cat', 'book', 'bird', 'flowers', 'sign', 'bunting', 'moon', 'can', 'mushrooms', 'jars', 'butterfly'],
  },
  {
    name: 'Harvest Noon', seconds: 120, hints: 2,
    palette: { skyTop: '#7ec8e3', skyBot: '#fff7ae', hill: '#a3b18a', wall: '#f7ead1', trim: '#6a4c2f', floor: '#d9a05b', glow: '#fff3b0' },
    diffs: ['lantern', 'cat', 'teapot', 'bird', 'flowers', 'fish', 'bunting', 'can', 'rug', 'jars', 'mushrooms', 'clock'],
  },
  {
    name: 'Starlight Conservatory', seconds: 110, hints: 2, night: true,
    palette: { skyTop: '#1d2a52', skyBot: '#3d5a80', hill: '#2c4638', wall: '#d9c9a3', trim: '#1d2a52', floor: '#7a5a3a', glow: '#ffe9a8' },
    diffs: ['lantern', 'clock', 'cat', 'teapot', 'book', 'bird', 'flowers', 'sign', 'fish', 'bunting', 'moon', 'can', 'butterfly', 'jars'],
  },
];

export function levelDifferences(levelIndex) {
  const byId = new Map(DIFFERENCES.map((d) => [d.id, d]));
  return LEVELS[levelIndex].diffs.map((id) => byId.get(id));
}
