// Gear pictures that are in the site, by id. Files go in public/gear/:
//   implements/<id>--<slot>.webp  Gear Sets (Implements), one per piece: head, neck, weapon, accessory
//   epiphanies/<id>.jpg   Bonus Gear (Epiphanies)
//   catalysts/<type>.webp Team Boosts (Catalysts): one icon per Attribute, plus Omni
// Add an id here once its file is in place (and register its source in SOURCES.md);
// until then the export cards draw a lettered placeholder in the same spot.
import catalysts from './catalysts.json';

export const IMPLEMENT_ART = new Set(['queen-s-divine-right', 'to-serve-and-protect', 'retainer-s-code', 'the-pre-argent-light', 'hippocratic-oath', 'cogs-of-the-city', 'illusion-of-life', 'elitism', 'centuries-of-wisdom', 'hey-jack', 'the-hunter-and-the-hunted', 's-ance-whispers', 'embers-and-flame', 'city-grime-alliance', 'born-with-a-silver-spoon', 'flora-and-fate']);
export const IMPLEMENT_SLOTS = [
  ['head', 'Head'],
  ['neck', 'Neck'],
  ['weapon', 'Secondary Weapon'],
  ['accessory', 'Accessory'],
];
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
  // the Head piece stands for the whole set where there is room for one picture
  implement: (id, slot = 'head') => (IMPLEMENT_ART.has(id) ? `${base}gear/implements/${id}--${slot}.webp` : null),
  epiphany: (id) => (EPIPHANY_ART.has(id) ? `${base}gear/epiphanies/${id}.jpg` : null),
  catalyst: (id) => (CATALYST_ICON[id] ? `${base}gear/catalysts/${CATALYST_ICON[id]}.webp?v=${__ASSET_VERSION__}` : null),
};
