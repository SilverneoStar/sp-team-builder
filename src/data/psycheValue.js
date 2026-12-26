// What each Psyche node (extra copy) is really worth.
//   grade: 'key' (worth pulling for) | 'good' | 'comfort' (safer or smoother, no damage) | 'minor'
//   team:  true when the whole team gets it
//   fits:  who can use a team buff: { style: 'Resonance' | 'Skill' } or { attr: 'Ignis' }; none = anyone
//   buff / amt: named team buff, so two characters bringing the same one can be compared
// The grades are this site's own. They start from what the node does, then follow the build
// guides where those rank copies: see "Psyche ratings" in SOURCES.md.
const M = { grade: 'minor' };
const self = (grade) => ({ grade });
const team = (grade, buff, amt, fits = null) => ({ grade, team: true, buff, amt, fits });
const comfort = { grade: 'comfort' };
const RCM = 'Resonance CRIT Multiplier';
const reso = { style: 'Resonance' };
const el = (attr) => ({ attr });

const detective = [self('good'), self('good'), self('good'), M, team('good', 'ATK', 15), self('key')];

export const PSYCHE_VALUE = {
  morgane: [team('key', RCM, 36, reso), team('key', 'Resonance RES Penetration', 7.5, reso), M, M, team('key', RCM, 36, reso), M],
  gucia: [team('key', RCM, 24, reso), team('key', 'DMG', 10), M, M, team('good', 'ATK', 10), M],
  'cynthia-ii': [team('key', 'damage taken by enemies', 15), comfort, team('key', 'ATK', 15), M, team('key', 'DMG', 15), M],
  gratia: [comfort, team('good', 'damage taken by enemies', 4), M, M, team('key', 'ATK', 20), M],
  // Guides start valuing his copies at P3; RES Penetration (P2, P6) is the rarest boost he gets.
  rex: [self('good'), self('good'), self('good'), self('good'), team('minor', 'Resonance CRIT', 18, reso), self('key')],
  tinsley: [self('good'), self('good'), M, M, team('good', 'Alba DMG', 15, el('Alba')), self('good')],
  susan: [team('key', 'Gravitas RES cut', 10, el('Gravitas')), M, team('good', 'Skill DMG', 14, { style: 'Skill' }), M, team('good', 'Gravitas DMG', 15, el('Gravitas')), M],
  grimm: [team('good', 'Fulmen damage taken by enemies', 10, el('Fulmen')), team('good', 'Fulmen damage', 10, el('Fulmen')), M, M, team('good', 'Fulmen DMG', 10, el('Fulmen')), M],
  argos: [team('key', 'Glacies damage taken by enemies', 10, el('Glacies')), M, team('good', 'ATK', 10), M, team('key', 'Glacies DMG', 15, el('Glacies')), M],
  feys: [comfort, team('good', 'ATK'), M, M, team('good', 'Gravitas DMG', 10, el('Gravitas')), M],
  munin: detective,
  hugin: detective,
  cinderella: [self('key'), self('good'), self('good'), self('good'), team('good', 'Ignis DMG', 15, el('Ignis')), self('good')],
  'red-rose': [self('good'), team('good', 'DEF ignored', 10), self('good'), self('good'), team('good', 'CRIT Rate', 18), team('good', 'Ignis DMG', 18, el('Ignis'))],
  // P1 only lifts her Tactical Assault, which does little of her damage (Extended Alf guide).
  alf: [M, M, M, M, team('key', 'Ignis DMG', 15, el('Ignis')), self('good')],
  bentham: [self('good'), M, M, M, team('good', 'Glacies DMG', 15, el('Glacies')), self('good')],
  'captain-kaboom': [self('good'), M, M, M, team('good', 'Radiatio DMG', 10, el('Radiatio')), self('good')],
  cordelia: [comfort, self('good'), M, M, team('good', 'Ignis DMG', 15, el('Ignis')), M],
  firtho: [comfort, self('minor'), M, comfort, team('good', 'Radiatio DMG', 10, el('Radiatio')), M],
  lorin: [M, M, M, M, team('good', 'Fulmen DMG', 10, el('Fulmen')), M],
  skink: [team('good', 'Radiatio DMG', 10, el('Radiatio')), M, team('good', 'Ultimate Charge Efficiency', 15), M, team('good', 'Radiatio RES cut', 15, el('Radiatio')), M],
};

export const GRADE_LABEL = { key: 'Worth pulling for', good: 'Good', comfort: 'Comfort', minor: 'Minor' };
