// What every single upgrade step costs, for the Inventory page. The totals are
// the same ones the Farming tab shows (data/farming.js). Sources: the rows
// marked "Inventory page" in SOURCES.md.

// Level stops: a "+" means the Potential Break (or Motive breakthrough) at that level is done.
export const STOPS = ['1', '20', '20+', '30', '30+', '40', '40+', '50', '50+', '60', '60+', '70', '70+', '80'];
export const MOTIVE_STOPS = [...STOPS, '80+'];
export const stopLevel = (i) => parseInt(MOTIVE_STOPS[i], 10);

// Between caps: [EXP, Ounce] for Lv. 1-20, 20-30 … 70-80.
export const CHAR_EXP = [[93650, 22480], [140500, 33720], [326000, 78240], [590000, 141600], [828750, 198900], [1157500, 277800], [1635000, 392400]];
export const MOTIVE_EXP = {
  5: [[71500, 17160], [116000, 27840], [256750, 61620], [463000, 111120], [649500, 155880], [926000, 222240], [1308000, 313920]],
  4: [[53850, 12910], [87000, 20900], [192750, 46240], [347250, 83360], [487250, 116930], [694500, 166700], [981000, 235460]],
};

// Potential Breaks at Lv. 20 … 70: concentrate, gathered material, enemy drop [tier 0-3, amount], Ounce.
export const BREAKS = [
  { conc: 1, gather: 3, drop: [0, 3], ounce: 6000 },
  { conc: 2, gather: 5, drop: [1, 3], ounce: 18000 },
  { conc: 4, gather: 10, drop: [1, 5], ounce: 30000 },
  { conc: 8, gather: 15, drop: [2, 5], ounce: 60000 },
  { conc: 12, gather: 25, drop: [2, 8], ounce: 96000 },
  { conc: 20, gather: 35, drop: [3, 5], ounce: 144000 },
];

// Motive breakthroughs at Lv. 20 … 70: Identity crystal [tier 0-3, amount], Ounce. The one at Lv. 80 takes a key.
export const MOTIVE_BREAKS = {
  5: [[0, 8, 4000], [1, 8, 12000], [2, 5, 20000], [2, 10, 40000], [3, 6, 64000], [3, 9, 96000]],
  4: [[0, 6, 3000], [1, 6, 9000], [2, 3, 15000], [2, 6, 30000], [3, 4, 48000], [3, 6, 72000]],
};

// One Method, Lv. 1-2 … 9-10: crystal tier, amount, boss material, Twin Argent Strands, Ounce.
export const METHOD_STEPS = [
  [0, 3, 0, 0, 3750], [0, 5, 0, 0, 7500], [1, 3, 0, 0, 14000], [1, 5, 0, 0, 20000], [2, 3, 1, 0, 30000],
  [2, 5, 1, 0, 37500], [3, 3, 2, 0, 47500], [3, 4, 2, 0, 65000], [3, 6, 3, 1, 75000],
];
export const PASSIVE = [0, 3, 0, 0, 3750];

// The 12 bonus nodes, by the character level that opens them: level, then as above.
export const NODES = [
  [1, 0, 2, 0, 0, 4500], [10, 0, 4, 0, 0, 6750], [20, 1, 2, 0, 0, 9000], [30, 1, 4, 0, 0, 12500], [40, 2, 2, 1, 0, 16000], [50, 2, 3, 1, 0, 21500],
  [55, 2, 4, 1, 0, 27000], [60, 2, 5, 1, 0, 33500], [65, 3, 2, 2, 0, 40000], [70, 3, 3, 2, 0, 47500], [75, 3, 4, 3, 0, 55000], [80, 3, 5, 3, 0, 62500],
];

// EXP each book and bookmark gives.
export const BOOKS = { 'science-i': 2000, 'science-ii': 5000, 'science-iii': 10000, 'science-iv': 20000 };
export const BOOKMARKS = { 'paper-bookmark': 1600, 'steel-bookmark': 4000, 'gold-bookmark': 8000, 'crystal-bookmark': 16000 };
/** Three of one tier craft into one of the next, with no Ounce cost. */
export const CRAFT = 3;
/** Stand-ins: how many replace one missing item of each tier (0: can't). Which ladder: the start of its card's id. */
export const STAND_INS = [
  { id: 'narrative-threads', for: 'crystal-', rates: [1, 3, 9, 27] },
  { id: 'polymerised-solution', for: 'conc-', rates: [0, 0, 1] },
];
