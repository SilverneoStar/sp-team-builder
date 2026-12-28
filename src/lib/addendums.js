// Epiphany Ending Effects (Addenda): up to four different extra lines on a
// character's Epiphany. Rolling a line again adds a dot, up to 5 (3 for skill
// levels), and every dot is worth the same fixed amount.
// Values: the "Alf sheet" calculator by Flamberk (fighter106) (maximums, used with
// permission) and silverpalacegame.wiki (value per dot). See SOURCES.md.
//
// IMPORTANT: APPEND-ONLY. Team codes store positions in this list.

const pct = (id, name, short, step) => ({ id, name, short, step, unit: '%', max: 5 });
const flat = (id, name, short, step) => ({ id, name, short, step, unit: '', max: 5 });
const level = (id, name, short) => ({ id, name, short, step: 1, unit: 'lv', max: 3 });

export const ADDENDUMS = [
  flat('hp', 'HP', 'HP', 178),
  flat('atk', 'ATK', 'ATK', 17),
  flat('def', 'DEF', 'DEF', 12),
  pct('hp-pct', 'HP %', 'HP %', 6.8),
  pct('atk-pct', 'ATK %', 'ATK %', 6.8),
  pct('def-pct', 'DEF %', 'DEF %', 6.8),
  pct('crit-rate', 'CRIT Rate', 'CRIT Rate', 8.16),
  pct('crit-dmg', 'CRIT DMG', 'CRIT DMG', 16.32),
  pct('basic-dmg', 'Basic Attack DMG Bonus', 'Basic DMG', 9.52),
  pct('charged-dmg', 'Charged Attack DMG Bonus', 'Charged DMG', 9.52),
  pct('skill-dmg', 'Skill DMG Bonus', 'Skill DMG', 9.52),
  pct('ultimate-dmg', 'Ultimate DMG Bonus', 'Ult. DMG', 9.52),
  pct('tactical-dmg', 'Tactical Assault DMG Bonus', 'Tactical DMG', 9.52),
  pct('break-dmg', 'Break DMG', 'Break DMG', 6.8),
  pct('reso-crit', 'Resonance CRIT', 'Reso. CRIT', 8.16),
  pct('reso-crit-mult', 'Resonance CRIT Multiplier', 'Reso. Multi.', 16.32),
  pct('uce', 'Ultimate Charge Efficiency', 'UCE', 10.2),
  level('lv-standard', 'Standard Attack level', 'Standard Lv.'),
  level('lv-skill', 'Skill level', 'Skill Lv.'),
  level('lv-ultimate', 'Ultimate level', 'Ultimate Lv.'),
  level('lv-tactical', 'Tactical Assault level', 'Tactical Lv.'),
  level('lv-all', 'All Skill Level', 'All Skill Lv.'),
];
export const ADDENDUM_BY_ID = Object.fromEntries(ADDENDUMS.map((a) => [a.id, a]));
export const ADDENDUM_SLOTS = 4;

/** What a line is worth at a number of dots: "+40.8%", "+890", "+3". */
export const addendumValue = (id, dots) => {
  const a = ADDENDUM_BY_ID[id];
  return `+${+(a.step * dots).toFixed(2)}${a.unit === '%' ? '%' : ''}`;
};

/** A slot's lines, cleaned: known, no repeats, dots within the line's limit. */
export const cleanAddenda = (list) => {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .filter((a) => a && ADDENDUM_BY_ID[a.id] && !seen.has(a.id) && seen.add(a.id))
    .slice(0, ADDENDUM_SLOTS)
    .map((a) => ({ id: a.id, up: Math.max(1, Math.min(ADDENDUM_BY_ID[a.id].max, a.up | 0)) }));
};
