// Central map of the decorative botanical artwork.
//
//   public/images/botanicals/florals/       larger floral illustrations (rose spray, single bloom)
//   public/images/botanicals/decorations/   small ornaments (sprig divider, leaf branch)
//
// "mask" artwork is single-colour line art: the site uses it as a CSS mask and
// paints it in the surrounding text colour, so one file works in wine on cream
// and in cream on burgundy. To replace a drawing, save a new single-colour SVG
// or transparent PNG at the same path.
//
// If you later add a full-colour illustration, set its mode to "image" so it
// is shown as-is instead of being recoloured.

export interface BotanicalAsset {
  src: string;
  width: number;
  height: number;
  mode: "mask" | "image";
}

export const botanicals = {
  roseCornerSpray: { src: "/images/botanicals/florals/rose-corner-spray.svg", width: 360, height: 300, mode: "mask" },
  roseBloom: { src: "/images/botanicals/florals/rose-bloom.svg", width: 120, height: 120, mode: "mask" },
  roseSprigDivider: { src: "/images/botanicals/decorations/rose-sprig-divider.svg", width: 260, height: 48, mode: "mask" },
  leafBranch: { src: "/images/botanicals/decorations/leaf-branch.svg", width: 90, height: 320, mode: "mask" },
} satisfies Record<string, BotanicalAsset>;

export type BotanicalName = keyof typeof botanicals;
