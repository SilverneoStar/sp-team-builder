// Widths of the smaller copies made by scripts/resize_art.py.
export const ART_SIZES = { characters: [48, 66, 98, 112, 143, 185, 194, 228, 294, 400, 600], motives: [228, 268, 300, 400, 540, 800] };

/** The smallest copy that is at least `px` wide, or the original when none is. */
export function sized(url, px) {
  const m = url.match(/^(.*\/)(characters|motives)\/([^/]+)$/);
  const w = m && ART_SIZES[m[2]].find((x) => x >= px - 1);
  return w ? `${m[1]}${m[2]}/${w}/${m[3]}` : url;
}
