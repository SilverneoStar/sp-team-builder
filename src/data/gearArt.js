// Gear pictures that are in the site, by id. Files go in public/gear/:
//   implements/<id>.png   Gear Sets (Implements)
//   epiphanies/<id>.jpg   Bonus Gear (Epiphanies)
//   catalysts/<type>.webp Team Boosts (Catalysts): one icon per Attribute, plus Omni
// Add an id here once its file is in place (and register its source in SOURCES.md);
// until then the export cards draw a lettered placeholder in the same spot.
import catalysts from './catalysts.json';

export const IMPLEMENT_ART = new Set([]);
export const EPIPHANY_ART = new Set([
  'bloodline-feud',
  'cinderella',
  'death-of-a-clerk',
  'diamond-necklace',
  'farewell-chivalrous-age',
  'flattery-and-honesty',
  'frustrations-of-youth',
  'killing-that-which-you-love',
  'resurrected-monstrosity',
  'return-from-the-underworld',
  'song-of-the-paladin',
  'the-barber-of-meadow',
  'the-castaway-s-tale',
  'the-count-of-the-cavern',
  'the-cursed-hound',
  'the-fall-of-the-house-of-rot',
  'the-hero-s-shoulder-blades',
  'the-last-leaf',
]);
const CATALYST_ICON = Object.fromEntries(catalysts.catalysts.map((c) => [c.id, c.type.toLowerCase()]));

const base = import.meta.env.BASE_URL;
export const gearArt = {
  implement: (id) => (IMPLEMENT_ART.has(id) ? `${base}gear/implements/${id}.png` : null),
  epiphany: (id) => (EPIPHANY_ART.has(id) ? `${base}gear/epiphanies/${id}.jpg` : null),
  catalyst: (id) => (CATALYST_ICON[id] ? `${base}gear/catalysts/${CATALYST_ICON[id]}.webp?v=${__ASSET_VERSION__}` : null),
};
