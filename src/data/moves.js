// What each button does in numbers, for the damage sim. Sources: see SOURCES.md.
//
// moves: [id, button, what it does, % of ATK at skill Lv. 10 (all hits), kind, uses
//   in the default combo, { own: true, unit }]. kind picks the DMG Bonus that raises it.
// reso: Resonance points built per 1% of ATK. brk: how strongly Break DMG counts.
// always: passives that are on through the combo; own: only on moves marked own.
// psyche[n]: what copy n adds to this character's own damage. final: Final DMG per
//   move (or all); on: DMG Bonus for one move; extra: more % of ATK on a move.

const A = 'basic', C = 'charged', S = 'skill', U = 'ultimate', T = 'tactical';
const detective = (m) => ({
  attribute: 'Gravitas', atk: 535, reso: 2.86, brk: 0.6869, always: { atk: 6 },
  note: 'Two rounds of the combo and one Ultimate.',
  moves: [
    ['ta', 'Gold swap', 'Dashes in, hits and refills all Ammunition', m.ta, T, 1],
    ['s1', 'Skill, 1st shot', 'Spends 1 Ammunition, +10 Overdrive', m.s1, S, 4],
    ['s2', 'Skill, 2nd shot', 'Spends 1 Ammunition, +20 Overdrive', m.s2, S, 4],
    ['s3', 'Skill, 3rd shot', 'Spends 1 Ammunition, +30 Overdrive', m.s3, S, 2],
    ['ca', 'Attack after the 3rd shot', 'Charged Attack: +2 Ammunition, +15 Overdrive', m.ca, C, 2],
    ['hs', 'Hold Skill', 'Spends 100 Overdrive on a shot that goes through everyone', m.hs, S, 2],
    ['ba', 'Attack ×5', 'The full sword combo, refills Ammunition', m.ba, A, 0],
    ['ult', 'Ultimate', 'Big hit, then a field that slows enemies', m.ult, U, 1],
  ],
  psyche: [{ on: { hs: 58 } }, { atk: 24 }, { final: { hs: 18 } }, { ultimate: 15 }, { atk: 15 }, { final: { hs: 50 } }],
});
export const MOVES = {
  cinderella: {
    attribute: 'Ignis', atk: 566, reso: 3.43, brk: 0.649, own: { atk: 12 },
    note: 'One Ultimate: 12 seconds of Quenched State.',
    moves: [
      ['ta', 'Gold swap', 'A flying kick that starts your Catalysts', 377.56, T, 1],
      ['burn', 'Ultimate', 'Starts 12 seconds of fire; burns enemies every second', 13.51, U, 12, { own: true, unit: 's' }],
      ['qs', 'Skill', 'Leaps back and fires a barrage, builds Overheat', 439.28, S, 2, { own: true }],
      ['qb', 'Attack ×4', 'The burning combo, builds Overheat', 660.24, A, 2, { own: true }],
      ['ec', 'Hold Attack', 'Spends full Overheat on her strongest strike', 416.48, C, 2, { own: true }],
      ['aa', 'When time runs out', 'The carriage charges through everyone', 222.95, U, 1, { own: true }],
      ['rs', 'Skill, outside the 12 seconds', 'At full flame: keeps firing after you swap out', 461.6, S, 0],
    ],
    psyche: [{ final: { qs: 80 } }, { final: { ec: 40 } }, { final: { aa: 200 } }, { atk: 30 }, { dmg: 15 }, { defIgnoreOwn: 55 }],
  },
  munin: detective({ ta: 311.63, s1: 55.74, s2: 98.8, s3: 152, ca: 217.14, hs: 387.93, ba: 401.73, ult: 977.03 }),
  hugin: detective({ ta: 255.9, s1: 50.67, s2: 91.2, s3: 152.01, ca: 180.96, hs: 403.92, ba: 448.79, ult: 880.57 }),
  rex: {
    attribute: 'Fulmen', atk: 556, reso: 4.28, brk: 0.991, always: { atk: 12, resoEff: 40.8 },
    note: 'Two lightning strikes with one Ultimate in between.',
    moves: [
      ['ta', 'Gold swap', 'Hits and gives one charge', 143.6, T, 1],
      ['dt', 'Skill, 1st press', 'Two truncheons: spends 60 Rage, one charge', 72.52, S, 2],
      ['et', 'Skill, 2nd press', 'Long truncheon: spends 60 Rage, one charge', 79.77, S, 2],
      ['nl', 'Skill, 3rd press', 'Spends every charge to call lightning', 287.58, S, 2],
      ['ult', 'Ultimate', 'Two police dogs and lightning, refills Rage', 416.57, U, 1],
      ['ba', 'Attack ×4', 'The full string, builds Rage', 241.35, A, 1],
    ],
    psyche: [{ dmg: 8 }, { resoPen: 8 }, { atk: 10 }, { resoMult: 28 }, { resoCrit: 18 }, { resoPen: 15, extra: { nl: 201.4 } }],
  },
  alf: {
    attribute: 'Ignis', atk: 436, reso: 5.13, brk: 1.0108, always: { skill: 20, resoEff: 40 },
    note: 'Six taps of the Skill, one Ultimate, two big blasts.',
    moves: [
      ['ta', 'Gold swap', 'Hits and refills Reserve Ammo', 131.93, T, 1],
      ['ss', 'Skill, tapped', 'Slide Shot: spends 1 Reserve Ammo, builds the most Resonance', 150.64, S, 6],
      ['as', 'Hold Attack', 'Artless Strike: spends 6 Special Ammo', 167.93, C, 2],
      ['ult', 'Ultimate', 'Burst of fire that reloads the big blast', 499.72, U, 1],
      ['zs', 'Skill, held (each shot)', 'Zeroth Shell shot: 1 Reserve Ammo each', 29.12, S, 0],
      ['ba', 'Attack ×3', 'The full string, builds Reserve Ammo', 123.95, A, 0],
    ],
    psyche: [{ final: { ta: 28 } }, { final: { ult: 15 } }, { final: { as: 11 } }, { resoCrit: 7 }, { dmg: 15 }, { final: { all: 11 } }],
  },
  bentham: {
    attribute: 'Glacies', atk: 436, reso: 8.58, brk: 1.0108, always: { atk: 12 }, resoTimes: 1.4,
    note: 'One circle with six Assets and one Ultimate. His Resonance hits two extra times.',
    moves: [
      ['ta', 'Gold swap', 'A series of blade strikes, raises his ATK', 151.9, T, 1],
      ['ba', 'Attack ×4', 'The full string, earns Funds', 206.16, A, 2],
      ['s1', 'Skill, 1st press', 'Spends Funds, gives Assets', 74.16, S, 2],
      ['s2', 'Skill, 2nd press', 'Spends Funds, gives Assets', 102.6, S, 2],
      ['cc', 'Hold Attack in the circle', 'Spends six Assets on a long kick combo', 537.99, C, 1],
      ['ult', 'Ultimate', 'His security team opens fire', 383.88, U, 1],
    ],
    psyche: [{}, { final: { cc: 10 } }, {}, { charged: 10 }, { dmg: 15 }, { final: { cc: 10, ult: 10 } }],
  },
  'captain-kaboom': {
    attribute: 'Radiatio', atk: 428, reso: 2.86, brk: 1.7684, always: { breakDmg: 12 },
    note: 'Two spins, one Skill and one Ultimate.',
    moves: [
      ['ta', 'Gold swap', 'Lands in a balloon and blows it up, gives Pressure', 291.36, T, 1],
      ['b2', 'Attack ×2', 'Builds Pressure', 137.24, A, 2],
      ['spin', 'Hold Attack', 'The spin at full charge: spends 90 Pressure', 691.53, C, 2],
      ['sk', 'Skill', 'Balloon attack, gives 60 Pressure', 363.38, S, 1],
      ['ult', 'Ultimate', 'Throws a clockwork bear that explodes', 325.06, U, 1],
    ],
    psyche: [{ final: { spin: 15 } }, { charged: 20 }, { ultimate: 60 }, { dmg: 10 }, { dmg: 10 }, { defIgnoreOn: { spin: 16 } }],
  },
  cordelia: {
    attribute: 'Ignis', atk: 436, reso: 3.43, brk: 1.7329,
    note: 'One Ultimate, one ride, two saw throws.',
    moves: [
      ['ta', 'Gold swap', 'Jumps in with the saw', 246.54, T, 1],
      ['ult', 'Ultimate', 'Revs the chainsaw to 80 Speed', 639.68, U, 1],
      ['a4', 'Right after the Ultimate', 'The 4th strike comes by itself', 159.91, A, 1],
      ['ca', 'Hold Attack', 'At 80 Speed: slash, then the saw flies out', 533.14, C, 2],
      ['ride', 'Skill', 'Rides the saw, builds Speed, ends in a strike', 114.01, S, 1],
      ['ba', 'Attack after the ride', '3rd and 4th strikes, builds Speed', 259.87, A, 1],
    ],
    psyche: [{}, { final: { ca: 30 } }, { breakDmg: 3 }, { final: { ride: 20 } }, { dmg: 15 }, { final: { ult: 50 } }],
  },
  tinsley: {
    attribute: 'Alba', atk: 545, reso: 7.13, brk: 2.6009, always: { breakDmg: 12, resoPen: 35 },
    note: 'One full load of rounds, then the Ultimate at 12 marks.',
    moves: [
      ['ta', 'Gold swap', 'Bombs the area and loads one round', 289.92, T, 1],
      ['ba', 'Attack ×3', 'The axe string, loads one round', 261.1, A, 2],
      ['sl', 'Skill', 'A slash that turns the axe into a cannon', 43.71, S, 1],
      ['ts', 'Attack in cannon form', 'Triple Steel Shot: one round, adds marks', 218.52, S, 3],
      ['mh', 'Last cannon shot', 'The heavy round, loaded by the other three', 280.36, S, 1],
      ['ult', 'Ultimate', 'Blows up 12 marks', 449.29, U, 1],
    ],
    psyche: [{ dmg: 16 }, { final: { ts: 15 }, ultimate: 24 }, { dmg: 15 }, { atk: 15 }, { dmg: 15 }, { final: { ult: 20 }, dmg: 25 }],
  },
  lorin: {
    attribute: 'Fulmen', atk: 436, reso: 4.77, brk: 2.5994, always: { breakDmg: 12, resoPen: 35 },
    note: 'One big punch with one Ultimate.',
    moves: [
      ['ta', 'Gold swap', 'Charged punch, refills Street Smarts', 147.4, T, 1],
      ['sk', 'Skill', 'Uppercut: spends Street Smarts for one point', 163.6, S, 1],
      ['ult', 'Ultimate', 'Smashes the ground, gives one point', 278.13, U, 1],
      ['hp', 'Hold Skill', 'Spends two points on the big punch', 279.99, S, 1],
      ['ba', 'Attack ×5', 'The full string, builds Street Smarts', 158.03, A, 1],
    ],
    psyche: [{ final: { ult: 10 } }, { final: { sk: 12, hp: 12 } }, { basic: 40 }, { atk: 8 }, { dmg: 10 }, { ultimate: 145 }],
  },
  'red-rose': {
    attribute: 'Ignis', atk: 390, reso: 3.43, brk: 1.3461,
    note: 'Her quick buff visit.',
    moves: [
      ['ta', 'Gold swap', 'Hits and fills her Petals', 151.62, T, 1],
      ['sk', 'Skill', 'Spends six Petals, opens a 10 second window', 185.22, S, 1],
      ['cb', 'Hold Attack', 'Crimson Bloom: team +20% DMG Amp, plants roses', 361.2, S, 1],
      ['ult', 'Ultimate', 'Thorns, team CRIT DMG, eight roses', 263.87, U, 1],
      ['ba', 'Attack ×5', 'The full string, builds Petals', 275.2, A, 0],
    ],
    psyche: [{ dmg: 20 }, { defIgnore: 10 }, {}, { final: { cb: 100 } }, { critRate: 18 }, { defIgnore: 40, amp: 18 }],
  },
  'cynthia-ii': {
    attribute: 'Alba', atk: 390, reso: 9.65, brk: 2.0192,
    note: 'Her quick buff visit.',
    moves: [
      ['ta', 'Gold swap', 'Hits and fills Fluffiness', 117.94, T, 1],
      ['bl', 'Skill', 'The boosted leap: team +12% DMG Amp', 190.34, S, 1],
      ['sb', 'Hold Attack', 'Candy bomb: enemy takes +15% DMG', 52.49, C, 1],
      ['ult', 'Ultimate', 'A boomerang that pulls enemies in', 91.35, U, 1],
      ['a4', 'Attack, 4th hit', 'A long spin that builds Sweetness', 345.5, A, 0],
    ],
    psyche: [{ taken: 15 }, {}, { atk: 15 }, { ultimate: 30 }, { dmg: 15 }, {}],
  },
  gratia: {
    attribute: 'Glacies', atk: 426, reso: 5.71, brk: 1.2316,
    note: 'One shield visit.',
    moves: [
      ['ta', 'Gold swap', 'Shield bash', 44.88, T, 1],
      ['ba', 'Attack ×5', 'The full string, fills Muscle Memory', 340.14, A, 1],
      ['sk', 'Skill', 'Slams the shield down: team shield', 89.4, S, 1],
      ['ult', 'Ultimate', 'Spinning spear: team +8% DMG Amp', 250.67, U, 1],
      ['ca', 'Hold Attack', 'Jumps and slams', 108.53, C, 0],
    ],
    psyche: [{}, { taken: 6 }, {}, {}, { atk: 20 }, { skill: 20, ultimate: 24 }],
  },
  morgane: {
    attribute: 'Ferrugo', atk: 380, reso: 4.85, brk: 2.0723,
    note: 'One Torment burst and one flower.',
    moves: [
      ['ta', 'Gold swap', 'Saw charge, gives 50 Thoughts', 109.9, T, 1],
      ['sk', 'Skill', 'Rapid hits that add Torment', 100.02, S, 1],
      ['ba', 'Attack ×5', 'The full string, pulls enemies and adds Torment', 387.26, A, 1],
      ['ca', 'Hold Attack', 'Sets off 10 Torment: team Resonance CRIT', 115.79, C, 1],
      ['ult', 'Ultimate', 'The flower: 15 seconds of attacks, then it bursts', 179.99, U, 1],
    ],
    psyche: [{ resoMult: 36 }, { resoPen: 7.5 }, { final: { ca: 42 } }, { final: { sk: 42 } }, { resoMult: 36 }, { final: { ult: 47 } }],
  },
  susan: {
    attribute: 'Gravitas', atk: 270, reso: 2.86, brk: 1.5555, always: { dmg: 12 },
    note: 'Her longer visit. The quick one is only the first two.',
    moves: [
      ['ta', 'Gold swap', 'Pulls once: team +8% DMG Amp', 178.65, T, 1],
      ['ult', 'Ultimate', 'Pulls enemies in: team +15% Gravitas DMG', 198.84, U, 1],
      ['hs', 'Hold Skill', 'Arrow rain over an area', 74.94, S, 1],
      ['ca', 'Hold Attack', 'A big arrow that pulls enemies', 208.23, C, 1],
      ['ba', 'Attack ×5', 'The full string', 334.49, A, 0],
    ],
    psyche: [{ pen: 10 }, { ultimate: 15 }, { skill: 14 }, { charged: 25 }, { dmg: 15 }, { atk: 15 }],
  },
  argos: {
    attribute: 'Glacies', atk: 279, reso: 5.7, brk: 1.5067,
    note: 'The full visit for a Glacies team.',
    moves: [
      ['ba', 'Attack ×3', 'The full string, fills bubbles', 155.11, A, 1],
      ['sk', 'Skill', 'Spends bubbles: enemy takes more Glacies DMG', 139.92, S, 2],
      ['ult', 'Ultimate', 'Hits all around, refills bubbles: team +8% DMG Amp', 201.9, U, 1],
      ['ta', 'Gold swap', 'Hits and gives three bubbles', 138.92, T, 0],
    ],
    psyche: [{}, {}, { atk: 10 }, { final: { ult: 17 } }, { dmg: 15 }, { final: { all: 10 } }],
  },
  grimm: {
    attribute: 'Fulmen', atk: 270, reso: 6.42, brk: 2.3333,
    note: 'Two photos and the Ultimate.',
    moves: [
      ['ta', 'Gold swap', 'Hits and fills his Intel', 106.2, T, 1],
      ['s1', 'Skill, 1st press', 'First photo: spends 30 Intel', 124.64, S, 1],
      ['s2', 'Skill, 2nd press', 'Enemy takes +10% Fulmen DMG', 92.52, S, 1],
      ['ult', 'Ultimate', 'Leaping attack: team +8% DMG Amp', 103.14, U, 1],
      ['ps', 'Hold Attack, perfect timing', 'Spends three Batteries on an aimed shot', 113.53, C, 0],
    ],
    psyche: [{}, {}, { skill: 18 }, { atk: 15 }, { dmg: 10 }, { ultimate: 100 }],
  },
  gucia: {
    attribute: 'Alba', atk: 275, reso: 9.61, brk: 2.2909, always: { atk: 12 },
    note: 'Her quick buff visit.',
    moves: [
      ['ta', 'Gold swap', 'Lantern flurry, fills half her Zeal', 63.2, T, 1],
      ['ca', 'Hold Attack', 'Fills the other half', 81.36, C, 1],
      ['sk', 'Hold Skill', 'Fireflies: enemy takes +10% Alba DMG', 54.37, S, 1],
      ['ult', 'Ultimate', 'Five fireflies: team +8% DMG Amp', 127.94, U, 1],
      ['ba', 'Attack ×4', 'The full string, builds Zeal', 195.41, A, 0],
    ],
    psyche: [{ resoMult: 24 }, { dmg: 10 }, { skill: 30 }, { ultimate: 50 }, { atk: 10 }, {}],
  },
  skink: {
    attribute: 'Radiatio', atk: 288, reso: 6.45, brk: 2.1913,
    note: 'One throw of six darts and the Ultimate.',
    moves: [
      ['ta', 'Gold swap', 'Hits all around, gives two darts', 116.94, T, 1],
      ['ba', 'Attack ×4', 'The full string, one dart per hit', 114.93, A, 1],
      ['hs', 'Hold Skill', 'Throws six darts: team +8% DMG Amp', 191.92, S, 1],
      ['ult', 'Ultimate', 'Team +15% Radiatio DMG', 119.14, U, 1],
    ],
    psyche: [{ dmg: 10 }, { ultimate: 15 }, {}, { skill: 15 }, { pen: 15 }, { dmg: 12 }],
  },
  feys: {
    attribute: 'Gravitas', atk: 263, reso: 6.43, brk: 2.4,
    note: 'One slam and one Ultimate.',
    moves: [
      ['ta', 'Gold swap', 'Grenade, fills Languor', 162.33, T, 1],
      ['gr', 'Skill', 'Jumps back, throws a grenade, starts shooting', 37.84, S, 1],
      ['sf', 'Hold Attack', 'Keeps firing until Snooze is full', 75.6, S, 1],
      ['sr', 'Attack at full Snooze', 'The slam: team shield and ATK', 70.64, S, 1],
      ['ult', 'Ultimate', 'Water jet', 48.24, U, 1],
    ],
    psyche: [{}, { atk: 10 }, { final: { sr: 40 } }, { dmg: 10 }, { dmg: 10 }, { ultimate: 200 }],
  },
  firtho: {
    attribute: 'Radiatio', atk: 275, reso: 2.86, brk: 1.5272,
    note: 'One long hold and one Ultimate.',
    moves: [
      ['ta', 'Gold swap', 'Hits seven times', 125.81, T, 1],
      ['ba', 'Attack ×4', 'First four hits, fills Serum', 190.59, A, 1],
      ['hs', 'Hold Skill', 'Heals the team and raises ATK, then hits', 224.76, S, 1],
      ['ult', 'Ultimate', 'One heavy saw swing', 246.86, U, 1],
    ],
    psyche: [{}, { resoCrit: 12 }, { basic: 18 }, {}, { dmg: 10 }, { skill: 26, ultimate: 25 }],
  },
};

// Buffs a teammate gives with one copy; they last long enough to count for the giver too. amp: DMG Amp (its own multiplier).
// taken: enemy takes more, added to your DMG Bonus. dmg: only for that attribute.
export const SIM_BUFFS = [
  { id: 'cynthia-ii', amp: 12, taken: 15 },
  { id: 'gratia', amp: 8 },
  { id: 'red-rose', amp: 20, critDmg: 40, dmg: ['Ignis', 10] },
  { id: 'morgane', amp: 12, resoCrit: 18 },
  { id: 'susan', amp: 8, dmg: ['Gravitas', 15] },
  { id: 'argos', amp: 8 },
  { id: 'grimm', amp: 8 },
  { id: 'gucia', amp: 8 },
  { id: 'skink', amp: 8 },
  { id: 'firtho', atk: 12 },
  { id: 'feys', atk: 8 },
];

// What one full Resonance bar deals to its target, % of ATK, all hits.
export const RESONANCE = { Ignis: 390, Glacies: 234.08, Fulmen: 468.16, Alba: 312.1, Ferrugo: 624.21, Gravitas: 468.16, Radiatio: 468.15 };

// Final DMG for a team with three different attributes.
export const PHASE_TRANSITION = 42.7;

export const ENEMIES = {
  usual: { label: 'Thought Experiment', def: 950, res: 10, bar: 1500, resoRes: 50 },
  hard: { label: 'Hardest Thought Experiment', def: 1300, res: 10, bar: 2000, resoRes: 100 },
};
