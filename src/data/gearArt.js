// Gear pictures that are in the site, by id. Files go in public/gear/:
//   implements/<id>.png   Gear Sets (Implements)
//   epiphanies/<id>.png   Bonus Gear (Epiphanies)
//   catalysts/<id>.png    Team Boosts (Catalysts)
// Add an id here once its file is in place (and register its source in SOURCES.md);
// until then the export cards draw a lettered placeholder in the same spot.
export const IMPLEMENT_ART = new Set([]);
export const EPIPHANY_ART = new Set([]);
export const CATALYST_ART = new Set([]);

const base = import.meta.env.BASE_URL;
export const gearArt = {
  implement: (id) => (IMPLEMENT_ART.has(id) ? `${base}gear/implements/${id}.png` : null),
  epiphany: (id) => (EPIPHANY_ART.has(id) ? `${base}gear/epiphanies/${id}.png` : null),
  catalyst: (id) => (CATALYST_ART.has(id) ? `${base}gear/catalysts/${id}.png` : null),
};
