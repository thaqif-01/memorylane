// Watercolor filters for the Botanical template's artwork, mounted once in the
// root layout. They hold no colours (the artwork is coloured by the palette's
// CSS variables), so one copy serves every palette and every preview on the
// page. Kept outside any hidden container: browsers ignore filters defined
// inside display:none.
//
//   bf-wash    petals: a softly warped edge, pigment pooling darker along the
//              rim, and paper grain through the wash
//   bf-ruffle  peony petals: the same with looser, frillier edges
//   bf-leaf    foliage: a gentler warp
//   bf-line    stems and fine lines: a slight hand-drawn wobble

function Wash({ id, warp, freq, rim, seed }: { id: string; warp: number; freq: number; rim: number; seed: number }) {
  return (
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={seed} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={warp} xChannelSelector="R" yChannelSelector="G" result="shape" />
      {/* Pigment gathers at the edge of a drying wash: a darker rim. */}
      <feMorphology in="shape" operator="erode" radius={rim} result="inner" />
      <feComposite in="shape" in2="inner" operator="out" result="rim" />
      <feGaussianBlur in="rim" stdDeviation={rim * 0.45} result="rimSoft" />
      <feColorMatrix in="rimSoft" type="matrix" values="0.74 0 0 0 0  0 0.74 0 0 0  0 0 0.74 0 0  0 0 0 0.55 0" result="rimDark" />
      {/* Paper grain: the wash thins and thickens across the sheet. */}
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed + 5} result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.6 1.08" result="grainAlpha" />
      <feComposite in="shape" in2="grainAlpha" operator="in" result="grained" />
      <feMerge>
        <feMergeNode in="grained" />
        <feMergeNode in="rimDark" />
      </feMerge>
    </filter>
  );
}

export function BotanicalFilters() {
  return (
    <svg aria-hidden width="0" height="0" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        <Wash id="bf-wash" warp={5} freq={0.022} rim={1.3} seed={7} />
        <Wash id="bf-ruffle" warp={10} freq={0.05} rim={1.4} seed={13} />
        <Wash id="bf-leaf" warp={3.2} freq={0.03} rim={1} seed={21} />
        <filter id="bf-line" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={1} seed={3} result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
