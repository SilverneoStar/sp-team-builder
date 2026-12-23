// What each Psyche node (extra copy) is really worth.
//   grade: 'key' (worth pulling for) | 'good' | 'comfort' (safer or smoother, no damage) | 'minor'
//   team:  true when the whole team gets it
//   fits:  who can use a team buff: { style: 'Resonance' | 'Skill' } or { attr: 'Ignis' }; none = anyone
//   buff / amt: named team buff, so two characters bringing the same one can be compared
//   pct:   team damage this one node adds, worked out from Prydwen's per-Psyche table
// Nodes with a pct, and those of `rated` characters, follow Prydwen's ratings.
// The others are this site's own estimate from the node's text.
const M = { grade: 'minor' };
const minor = (pct) => ({ grade: 'minor', pct });
const self = (grade, pct) => ({ grade, pct });
const team = (grade, buff, amt, fits, pct) => ({ grade, team: true, buff, amt, fits, pct });
const comfort = { grade: 'comfort' };
const RCM = 'Resonance CRIT Multiplier';
const reso = { style: 'Resonance' };
const el = (attr) => ({ attr });

const detective = [self('good'), self('good'), self('good'), M, team('good', 'ATK', 15), self('good')];

export const PSYCHE_VALUE = {
  // rated by Prydwen
  morgane: [team('key', RCM, 36, reso, 5.1), team('key', 'Resonance RES Penetration', 7.5, reso, 6.5), minor(0.1), minor(0.2), team('key', RCM, 36, reso, 5.1), minor(0.2)],
  gucia: [team('key', RCM, 24, reso), team('key', 'DMG', 10), M, M, team('good', 'ATK', 10), M],
  'cynthia-ii': [team('key', 'damage taken by enemies', 15, null, 6.4), { ...comfort, pct: 0.4 }, team('key', 'ATK', 15, null, 5), minor(0.1), team('key', 'DMG', 15, null, 6), minor(0)],
  gratia: [comfort, team('good', 'damage taken by enemies', 4, null, 2.6), minor(0.1), minor(0.2), team('key', 'ATK', 20, null, 6.6), minor(0.1)],
  rex: [self('key', 10.3), self('key', 12.2), self('good', 2), self('good', 3.7), team('minor', 'Resonance CRIT', 18, reso, 1.6), self('key', 19.6)],
  tinsley: [minor(1.6), self('good', 2.3), minor(1.5), minor(0), team('good', 'Alba DMG', 15, el('Alba'), 2.5), self('good', 5.7)],
  susan: [team('key', 'Gravitas RES cut', 10, el('Gravitas'), 7.2), minor(0.1), team('good', 'Skill DMG', 14, { style: 'Skill' }, 2.3), minor(0.1), team('good', 'Gravitas DMG', 15, el('Gravitas'), 3.8), minor(0.2)],
  grimm: [team('good', 'Fulmen damage taken by enemies', 10, el('Fulmen'), 3), team('good', 'Fulmen damage', 10, el('Fulmen'), 2.9), minor(0.2), minor(0.3), team('good', 'Fulmen DMG', 10, el('Fulmen'), 2.8), minor(0.4)],
  argos: [team('key', 'Glacies damage taken by enemies', 10, el('Glacies')), M, team('good', 'ATK', 10), M, team('good', 'Glacies DMG', 15, el('Glacies')), M],
  feys: [comfort, { ...team('good', 'ATK', null) }, M, M, team('good', 'Gravitas DMG', 10, el('Gravitas')), M],
  // this site's estimate
  munin: detective,
  hugin: detective,
  cinderella: [self('key'), self('good'), self('good'), self('good'), team('good', 'Ignis DMG', 15, el('Ignis')), self('good')],
  'red-rose': [self('good'), team('good', 'DEF ignored', 10), self('good'), self('good'), team('good', 'CRIT Rate', 18), team('good', 'Ignis DMG', 18, el('Ignis'))],
  alf: [self('good'), M, M, M, team('good', 'Ignis DMG', 15, el('Ignis')), self('good')],
  bentham: [self('good'), M, M, M, team('good', 'Glacies DMG', 15, el('Glacies')), self('good')],
  'captain-kaboom': [self('good'), M, M, M, team('good', 'Radiatio DMG', 10, el('Radiatio')), self('good')],
  cordelia: [comfort, self('good'), M, M, team('good', 'Ignis DMG', 15, el('Ignis')), M],
  firtho: [comfort, M, M, comfort, team('good', 'Radiatio DMG', 10, el('Radiatio')), M],
  lorin: [M, M, M, M, team('good', 'Fulmen DMG', 10, el('Fulmen')), M],
  skink: [team('good', 'Radiatio DMG', 10, el('Radiatio')), M, team('good', 'Ultimate Charge Efficiency', 15), M, team('good', 'Radiatio RES cut', 15, el('Radiatio')), M],
};

const RATED = new Set(['morgane', 'gucia', 'cynthia-ii', 'gratia', 'rex', 'tinsley', 'susan', 'grimm', 'argos', 'feys']);
export const isRated = (id) => RATED.has(id);
export const GRADE_LABEL = { key: 'Worth pulling for', good: 'Good', comfort: 'Comfort', minor: 'Minor' };
