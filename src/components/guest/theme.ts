export const PLUM = '#7c035c';
export const BEIGE = '#f0e4c1';

export interface GuestTheme {
  envelopeColor: string;
  contentColor: string;
  backgroundColor: string;
  backgroundGradientColor: string;
  photoFrameColor: string;
}

export const DEFAULT_THEME: GuestTheme = {
  envelopeColor: PLUM,
  contentColor: PLUM,
  backgroundColor: BEIGE,
  backgroundGradientColor: PLUM,
  photoFrameColor: BEIGE,
};

export function normalizeHexColor(value: string | null | undefined, fallback: string) {
  if (typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}
