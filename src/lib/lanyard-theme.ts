export const LANYARD_PRESET_IDS = [
  'obsidian',
  'accent',
  'emerald',
  'navy',
  'maroon',
  'violet',
] as const;

export type LanyardPresetId = (typeof LANYARD_PRESET_IDS)[number];

export const LANYARD_STORAGE_KEY = 'nath-lanyard-color';
export const LANYARD_EVENT_NAME = 'nath-lanyard-color-change';

export interface LanyardColorPalette {
  id: string;
  label: string;
  swatch: string;
  strap: string;
  strapText: string;
  bgLight: string;
  bgMid: string;
  bgDark: string;
  brandColor: string;
  brandGlyphColor: string;
  panelTop: string;
  panelBottom: string;
  panelText: string;
  panelSubtext: string;
  idAccent: string;
  shadowColor: string;
}

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function isValidLanyardColor(value: string | null | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return (
    (LANYARD_PRESET_IDS as readonly string[]).includes(trimmed) ||
    isValidHexColor(trimmed)
  );
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  const safe = /^[0-9a-fA-F]{6}$/.test(clean) ? clean : '18181D';
  return [
    parseInt(safe.slice(0, 2), 16),
    parseInt(safe.slice(2, 4), 16),
    parseInt(safe.slice(4, 6), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function mixHex(baseHex: string, mixWithHex: string, weight: number): string {
  const [r1, g1, b1] = parseHex(baseHex);
  const [r2, g2, b2] = parseHex(mixWithHex);
  const w = Math.max(0, Math.min(1, weight));
  return toHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function buildPaletteFromHex(
  hex: string,
  id: string,
  label: string,
): LanyardColorPalette {
  const base = isValidHexColor(hex) ? hex.trim().toUpperCase() : '#FF4D00';
  const strap = mixHex(base, '#09090B', 0.56);
  const bgLight = mixHex(base, '#FFFFFF', 0.14);
  const bgMid = mixHex(base, '#000000', 0.18);
  const bgDark = mixHex(base, '#000000', 0.46);
  const panelTop = mixHex(base, '#FFFFFF', 0.89);
  const panelBottom = mixHex(base, '#FFFFFF', 0.81);
  const panelText = mixHex(base, '#000000', 0.68);
  const panelSubtext = hexToRgba(panelText, 0.78);
  const brandColor = relativeLuminance(bgMid) > 0.55 ? '#111114' : '#FFFFFF';
  const strapText =
    relativeLuminance(strap) > 0.55
      ? 'rgba(17, 17, 20, 0.86)'
      : 'rgba(255, 255, 255, 0.86)';

  return {
    id,
    label,
    swatch: base,
    strap,
    strapText,
    bgLight,
    bgMid,
    bgDark,
    brandColor,
    brandGlyphColor: brandColor,
    panelTop,
    panelBottom,
    panelText,
    panelSubtext,
    idAccent: mixHex(base, '#000000', 0.28),
    shadowColor: hexToRgba(strap, 0.34),
  };
}

export function getLanyardPresets(accentColor = '#FF4D00'): LanyardColorPalette[] {
  const safeAccent = isValidHexColor(accentColor)
    ? accentColor.trim().toUpperCase()
    : '#FF4D00';

  return [
    {
      id: 'obsidian',
      label: 'Tema Situs',
      swatch: '#18181D',
      strap: '#16161B',
      strapText: 'rgba(255, 255, 255, 0.86)',
      bgLight: '#2A2A33',
      bgMid: '#1B1B22',
      bgDark: '#101014',
      brandColor: '#FFFFFF',
      brandGlyphColor: safeAccent,
      panelTop: '#FAF9F6',
      panelBottom: '#ECEAE3',
      panelText: '#141418',
      panelSubtext: 'rgba(20, 20, 24, 0.72)',
      idAccent: safeAccent,
      shadowColor: 'rgba(17, 17, 20, 0.32)',
    },
    buildPaletteFromHex(safeAccent, 'accent', 'Aksen Situs'),
    {
      id: 'emerald',
      label: 'Emerald Teal',
      swatch: '#1C524B',
      strap: '#123934',
      strapText: 'rgba(255, 255, 255, 0.86)',
      bgLight: '#286B62',
      bgMid: '#1C524B',
      bgDark: '#143C37',
      brandColor: '#FFFFFF',
      brandGlyphColor: '#FFFFFF',
      panelTop: '#E4F0EE',
      panelBottom: '#D5E6E3',
      panelText: '#153531',
      panelSubtext: 'rgba(21, 53, 49, 0.78)',
      idAccent: '#1C524B',
      shadowColor: 'rgba(16, 41, 38, 0.3)',
    },
    {
      id: 'navy',
      label: 'Royal Navy',
      swatch: '#183661',
      strap: '#102340',
      strapText: 'rgba(255, 255, 255, 0.86)',
      bgLight: '#244F8A',
      bgMid: '#183661',
      bgDark: '#0F223F',
      brandColor: '#FFFFFF',
      brandGlyphColor: '#FFFFFF',
      panelTop: '#E7EFFA',
      panelBottom: '#D6E4F6',
      panelText: '#12294A',
      panelSubtext: 'rgba(18, 41, 74, 0.78)',
      idAccent: '#183661',
      shadowColor: 'rgba(16, 35, 64, 0.32)',
    },
    {
      id: 'maroon',
      label: 'Crimson',
      swatch: '#5B1722',
      strap: '#421017',
      strapText: 'rgba(255, 255, 255, 0.86)',
      bgLight: '#7F2331',
      bgMid: '#5B1722',
      bgDark: '#3B0E16',
      brandColor: '#FFFFFF',
      brandGlyphColor: '#FFFFFF',
      panelTop: '#F8EAEC',
      panelBottom: '#EED8DC',
      panelText: '#47121A',
      panelSubtext: 'rgba(71, 18, 26, 0.78)',
      idAccent: '#5B1722',
      shadowColor: 'rgba(66, 16, 23, 0.32)',
    },
    {
      id: 'violet',
      label: 'Deep Indigo',
      swatch: '#38216B',
      strap: '#241447',
      strapText: 'rgba(255, 255, 255, 0.86)',
      bgLight: '#523494',
      bgMid: '#38216B',
      bgDark: '#231445',
      brandColor: '#FFFFFF',
      brandGlyphColor: '#FFFFFF',
      panelTop: '#EFEAFA',
      panelBottom: '#E1D8F6',
      panelText: '#27174D',
      panelSubtext: 'rgba(39, 23, 77, 0.78)',
      idAccent: '#38216B',
      shadowColor: 'rgba(36, 20, 71, 0.32)',
    },
  ];
}

export function resolveLanyardPalette(
  colorValue: string | null | undefined,
  accentColor = '#FF4D00',
): LanyardColorPalette {
  const presets = getLanyardPresets(accentColor);
  const trimmed = colorValue?.trim();
  if (trimmed) {
    const matched = presets.find((p) => p.id === trimmed);
    if (matched) return matched;
    if (isValidHexColor(trimmed)) {
      return buildPaletteFromHex(trimmed, trimmed.toUpperCase(), 'Kustom');
    }
  }
  return presets[0];
}
