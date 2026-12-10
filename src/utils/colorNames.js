// Hex reference for the preset "Color" variant values (see
// ../data/variantTypes.js) — used to (a) show a swatch dot behind each
// preset color chip, and (b) map a custom hex (picked via the ColorPicker)
// back to its nearest readable name, so a buyer never sees a raw hex code
// (see variantLabel.js).
export const NAMED_COLOR_HEX = {
  Black: '#111111',
  White: '#FFFFFF',
  Red: '#E24C4C',
  Blue: '#3B6FE2',
  Green: '#3FA34D',
  Yellow: '#F2C94C',
  Orange: '#F2994A',
  Pink: '#F582AE',
  Purple: '#9B59B6',
  Brown: '#8B5E3C',
  Grey: '#9CA3AF',
  Silver: '#C7C9CC',
  Gold: '#D4AF37',
  Beige: '#E8DCC8',
  Maroon: '#7B1E2B',
  'Navy Blue': '#1B2A4A',
  Olive: '#6B6B2A',
  Cream: '#F5EFD9',
};

export const isHexColor = (value) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value || '').trim());

const hexToRgb = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const num = parseInt(h, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
};

// Nearest preset color name by RGB distance — a custom hex never displays as
// raw text to a buyer, it always resolves to the closest named color.
export const nearestColorName = (hex) => {
  if (!isHexColor(hex)) return hex;
  const { r, g, b } = hexToRgb(hex);
  let best = null;
  let bestDist = Infinity;
  for (const [name, namedHex] of Object.entries(NAMED_COLOR_HEX)) {
    const c = hexToRgb(namedHex);
    const dist = (r - c.r) ** 2 + (g - c.g) ** 2 + (b - c.b) ** 2;
    if (dist < bestDist) { bestDist = dist; best = name; }
  }
  return best || hex;
};

// Swatch color for a stored Color-variant value — a hex passes through
// as-is, a preset name resolves via NAMED_COLOR_HEX (falls back to a neutral
// grey for anything unrecognized, e.g. "Multicolor" or a free-typed name).
export const swatchHexFor = (value) => {
  if (isHexColor(value)) return value;
  return NAMED_COLOR_HEX[value] || '#D1D5DB';
};

// What a buyer/seller sees as the color's name — a stored hex resolves to
// its nearest preset name, a preset name (or a free-typed one) passes through.
export const displayColorName = (value) => (isHexColor(value) ? nearestColorName(value) : value);
