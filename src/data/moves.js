// What each button does in numbers, for the damage sim. mult: % of ATK at skill
// Lv. 10, all hits added up. kind: which DMG Bonus raises it. n: how many times
// it is used in the default combo. atk: ATK % from their own passive while used.
// Direct damage only, no Psyches. Sources: see SOURCES.md.
const detective = (m) => ({
  attribute: 'Gravitas',
  atk: 535,
  note: 'Two rounds of the combo and one Ultimate.',
  moves: [
    ['ta', 'Gold swap', 'Dashes in, hits and refills Ammunition', m.ta, 'tactical', 1],
    ['s1', 'Skill, 1st shot', 'Spends 1 Ammunition, +10 Overdrive', m.s1, 'skill', 4],
    ['s2', 'Skill, 2nd shot', 'Spends 1 Ammunition, +20 Overdrive', m.s2, 'skill', 4],
    ['s3', 'Skill, 3rd shot', 'Spends 1 Ammunition, +30 Overdrive', m.s3, 'skill', 2],
    ['ca', 'Attack after the 3rd shot', 'Charged Attack: +2 Ammunition, +15 Overdrive', m.ca, 'charged', 2],
    ['hs', 'Hold Skill', 'Spends 100 Overdrive on a shot that goes through everyone', m.hs, 'skill', 2],
    ['ba', 'Attack ×5', 'The full sword combo, refills Ammunition', m.ba, 'basic', 0],
    ['ult', 'Ultimate', 'Big hit, then a field that slows enemies', m.ult, 'ultimate', 1],
  ],
});
export const MOVES = {
  munin: detective({ ta: 311.63, s1: 55.74, s2: 98.8, s3: 152, ca: 217.14, hs: 387.93, ba: 401.73, ult: 977.03 }),
  hugin: detective({ ta: 255.9, s1: 50.67, s2: 91.2, s3: 152.01, ca: 180.96, hs: 403.92, ba: 448.79, ult: 880.57 }),
  cinderella: {
    attribute: 'Ignis',
    atk: 566,
    ownAtk: 12, // Thermal Rampage, while the 12 seconds last
    note: 'One Ultimate: 12 seconds of Quenched State.',
    moves: [
      ['ta', 'Gold swap', 'A flying kick that starts your Catalysts', 377.56, 'tactical', 1, false],
      ['burn', 'Ultimate', 'Starts 12 seconds of fire; burns enemies every second', 13.51, 'ultimate', 12, true, 's'],
      ['qs', 'Skill', 'Leaps back and fires a barrage, builds Overheat', 439.28, 'skill', 2, true],
      ['qb', 'Attack ×4', 'The burning combo, builds Overheat', 660.24, 'basic', 2, true],
      ['ec', 'Hold Attack', 'Spends full Overheat on her strongest strike', 416.48, 'charged', 2, true],
      ['aa', 'When time runs out', 'The carriage charges through everyone', 222.95, 'ultimate', 1, true],
      ['rs', 'Skill, outside the 12 seconds', 'At full flame: keeps firing after you swap out', 461.6, 'skill', 0, false],
    ],
  },
};

// Buffs a teammate gives with one copy. amp: DMG Amp (its own multiplier).
// taken: enemy takes more, added to your DMG Bonus. dmg: only for that attribute.
export const SIM_BUFFS = [
  { id: 'cynthia-ii', amp: 12, taken: 15 },
  { id: 'gratia', amp: 8 },
  { id: 'red-rose', amp: 20, critDmg: 40, dmg: ['Ignis', 10] },
  { id: 'morgane', amp: 12 },
  { id: 'susan', amp: 8, dmg: ['Gravitas', 15] },
  { id: 'argos', amp: 8 },
  { id: 'grimm', amp: 8 },
  { id: 'gucia', amp: 8 },
  { id: 'skink', amp: 8 },
  { id: 'firtho', atk: 12 },
  { id: 'feys', atk: 8 },
];
