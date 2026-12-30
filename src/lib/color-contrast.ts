// Category colors are admin-picked via a free-form <input type="color">
// (CategoriesManager.tsx) with no contrast validation, so a badge that
// always uses white (or always uses the category's own hue) as text fails
// outright for some real colors — confirmed live against every category
// actually in use: #FFB703 (amarelo) is 1.75:1 against white, #8e0b0b
// (vermelho escuro) is 1.82:1 against navy. Picking whichever of white/navy
// has the higher contrast against the given color clears WCAG AA (4.5:1)
// for every color currently in use, with real margin to spare.
function relativeLuminance(hex: string): number {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

const DARK_TEXT = "#0d1b2a";

// Readable text color for a solid badge/background of an arbitrary hex
// color — used for category-color badges across the public site.
export function readableTextOn(backgroundHex: string): string {
  return contrastRatio(backgroundHex, "#ffffff") >= contrastRatio(backgroundHex, DARK_TEXT) ? "#ffffff" : DARK_TEXT;
}
