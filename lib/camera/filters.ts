// The looks for Evermory's live camera. Each one is plain data that the shader
// in renderer.ts reads, so adding or tuning a look never touches the camera
// screen. They are original looks in the spirit of retro film cameras, not
// copies of any app's presets.
//
// Colour triplets are [red, green, blue]. A balance of 1 and a tone colour of
// 0.5 change nothing.

export type RGB = [number, number, number];

export interface CameraLook {
  id: string;
  name: string;
  /** Two colours for the little swatch in the picker. */
  swatch: [string, string];
  /** Brightness in photographic stops. */
  exposure: number;
  /** 1 leaves contrast as it is. */
  contrast: number;
  /** 1 leaves colour as it is; 0 is grey. */
  saturation: number;
  /** Multiplies red, green and blue: above 1 in red and below 1 in blue is warm. */
  balance: RGB;
  /** Raises the blacks, the faded-film look (0 to 0.15). */
  lift: number;
  /** Softens the whites (0 to 0.1). */
  roll: number;
  /** 0 colour, 1 black and white. */
  mono: number;
  /** Colour pushed into the shadows and highlights, with 0.5 as neutral. */
  toneShadow: RGB;
  toneHighlight: RGB;
  /** How strongly that colour is applied (0 to 1). */
  tone: number;
  /** Film grain strength (0 to 0.15). */
  grain: number;
  /** Darkening toward the corners (0 to 0.6). */
  vignette: number;
  /** Light leak strength (0 to 1), its colour, and where it enters (0 to 1, from the top left). */
  leak: number;
  leakColor: RGB;
  leakPos: [number, number];
}

const NEUTRAL: Omit<CameraLook, "id" | "name" | "swatch"> = {
  exposure: 0,
  contrast: 1,
  saturation: 1,
  balance: [1, 1, 1],
  lift: 0,
  roll: 0,
  mono: 0,
  toneShadow: [0.5, 0.5, 0.5],
  toneHighlight: [0.5, 0.5, 0.5],
  tone: 0,
  grain: 0,
  vignette: 0,
  leak: 0,
  leakColor: [1, 0.6, 0.3],
  leakPos: [0, 0],
};

export const LOOKS: CameraLook[] = [
  { ...NEUTRAL, id: "original", name: "Original", swatch: ["#d9d4cc", "#8f8a82"] },
  {
    ...NEUTRAL,
    id: "sunday-film",
    name: "Sunday Film",
    swatch: ["#f0c58f", "#8a5a3a"],
    contrast: 1.06,
    saturation: 1.06,
    balance: [1.03, 1.0, 0.94],
    lift: 0.035,
    roll: 0.03,
    toneShadow: [0.47, 0.5, 0.54],
    toneHighlight: [0.55, 0.51, 0.45],
    tone: 0.4,
    grain: 0.07,
    vignette: 0.28,
  },
  {
    ...NEUTRAL,
    id: "golden-hour",
    name: "Golden Hour",
    swatch: ["#ffd27a", "#d9772b"],
    exposure: 0.04,
    contrast: 1.04,
    saturation: 1.1,
    balance: [1.06, 1.01, 0.88],
    lift: 0.02,
    roll: 0.03,
    toneShadow: [0.5, 0.49, 0.5],
    toneHighlight: [0.57, 0.5, 0.4],
    tone: 0.3,
    grain: 0.04,
    vignette: 0.3,
    leak: 0.38,
    leakColor: [1, 0.5, 0.16],
    leakPos: [0, 0.05],
  },
  {
    ...NEUTRAL,
    id: "soft-rose",
    name: "Soft Rose",
    swatch: ["#f6d3d6", "#b9808a"],
    exposure: 0.08,
    contrast: 0.92,
    saturation: 0.95,
    balance: [1.04, 0.98, 1.0],
    lift: 0.07,
    roll: 0.04,
    toneShadow: [0.56, 0.46, 0.5],
    toneHighlight: [0.52, 0.5, 0.48],
    tone: 0.4,
    grain: 0.03,
    vignette: 0.12,
    leak: 0.22,
    leakColor: [1, 0.6, 0.72],
    leakPos: [1, 1],
  },
  {
    ...NEUTRAL,
    id: "flash-roll",
    name: "Flash Roll",
    swatch: ["#c9d6b8", "#46524a"],
    exposure: 0.04,
    contrast: 1.16,
    saturation: 1.15,
    balance: [1.0, 1.02, 0.97],
    lift: 0.025,
    roll: 0.02,
    toneShadow: [0.45, 0.52, 0.5],
    toneHighlight: [0.52, 0.51, 0.48],
    tone: 0.3,
    grain: 0.11,
    vignette: 0.45,
  },
  {
    ...NEUTRAL,
    id: "mono-grain",
    name: "Mono Grain",
    swatch: ["#e8e8e8", "#303030"],
    contrast: 1.2,
    lift: 0.04,
    roll: 0.03,
    mono: 1,
    toneHighlight: [0.54, 0.51, 0.47],
    tone: 0.2,
    grain: 0.1,
    vignette: 0.3,
  },
  {
    ...NEUTRAL,
    id: "midnight",
    name: "Midnight",
    swatch: ["#8fb4c9", "#2c3350"],
    exposure: -0.12,
    contrast: 1.1,
    balance: [0.95, 0.99, 1.08],
    lift: 0.02,
    roll: 0.02,
    toneShadow: [0.43, 0.5, 0.58],
    toneHighlight: [0.53, 0.5, 0.47],
    tone: 0.45,
    grain: 0.06,
    vignette: 0.4,
    leak: 0.25,
    leakColor: [0.62, 0.42, 1],
    leakPos: [1, 0.05],
  },
];

export const DEFAULT_LOOK_ID = "sunday-film";

export function getLook(id: string): CameraLook {
  return LOOKS.find((look) => look.id === id) ?? LOOKS[0];
}
