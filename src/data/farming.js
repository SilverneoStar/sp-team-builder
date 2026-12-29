// What it takes to raise a character from Lv. 1 to fully built, and where each
// material comes from. Every character pays the same amounts; only the material
// names change with Attribute, Identity and the character.
// Source: silverpalacemeta.com character planner and materials pages, checked
// against silverpalacebuild.com. See SOURCES.md.
import activities from './activities.json';
import { CHARACTER_BY_ID } from './game.js';

const RIDING = activities.activities.detectiveTalents.equestrianSkills;

export const CONCENTRATE = { Ignis: 'High-Temp', Glacies: 'Condensate', Fulmen: 'Conductive', Gravitas: 'Darkmatter', Radiatio: 'Decay', Alba: 'Essence', Ferrugo: 'Ferrugo' };
export const STAGE = { Hero: "Hero's Path", Guardian: "Guardian's Resilience", Outlaw: "Outlaw's Determination", Victim: "Victim's Decree", Saviour: "Saviour's Aid", Witness: "Witness's Verdict" };
export const GATHER = { mistletoe: 'Golden Bough Mistletoe', whitesand: 'Recyclable Whitesand', core: 'Ephemeral Electrified Core', conch: 'Can Conch' };
export const DROPS = {
  claw: { name: 'Metal-Blooded Claw', tiers: ['Crude', 'Intact', 'Rare', 'Heirloom'], from: 'Werewolves' },
  maid: { name: 'Maid Name Tag', tiers: ['Intern', 'Official', 'Advanced', 'Royal'], from: 'MISS members' },
  receiver: { name: 'Signal Receiver', tiers: ['Broken', 'Intact', 'Special', 'Customised'], from: "UMI's security personnel" },
  chains: { name: 'Chains', tiers: ['Old', 'Mass-Produced', 'Newly-Forged', 'Artificed'], from: 'Street Punksters' },
  power: { name: 'Power Core', tiers: ['Damaged', 'Short-Circuited', 'Complete', 'Custom'], from: 'Automata' },
};
export const BOSS = {
  chainsword: { name: 'Everburning Chainsword', icon: 'chainsword', from: 'Case Review: Farewells and Cinders' },
  embryo: { name: 'Embryo in a Bottle', icon: 'embryo', from: 'Case Review: The Eternal and the Ephemeral' },
};
// character: [gathered, enemy drop, weekly boss]
export const WHO = {
  munin: ['mistletoe', 'claw', 'chainsword'],
  hugin: ['mistletoe', 'claw', 'chainsword'],
  cinderella: ['mistletoe', 'claw', 'chainsword'],
  rex: ['mistletoe', 'claw', 'chainsword'],
  alf: ['core', 'claw', 'chainsword'],
  bentham: ['core', 'claw', 'chainsword'],
  firtho: ['core', 'chains', 'chainsword'],
  gratia: ['core', 'chains', 'chainsword'],
  susan: ['core', 'chains', 'chainsword'],
  feys: ['core', 'chains', 'chainsword'],
  lorin: ['whitesand', 'receiver', 'chainsword'],
  tinsley: ['whitesand', 'receiver', 'chainsword'],
  cordelia: ['whitesand', 'receiver', 'embryo'],
  'captain-kaboom': ['whitesand', 'chains', 'embryo'],
  argos: ['conch', 'power', 'embryo'],
  gucia: ['conch', 'power', 'embryo'],
  'cynthia-ii': ['conch', 'maid', 'embryo'],
  'red-rose': ['conch', 'maid', 'embryo'],
  grimm: ['conch', 'maid', 'embryo'],
  morgane: ['conch', 'maid', 'embryo'],
  skink: ['conch', 'maid', 'chainsword'],
  // Not out yet: the amounts are known (the same for everyone), these three names aren't.
  bunsen: [null, null, null],
};

export const OUNCE = [
  ['Lv. 1 to 80', 1145140],
  ['6 Potential Breaks', 354000],
  ['All Methods', 1204750],
  ['12 bonus nodes', 335750],
];
export const OUNCE_TOTAL = OUNCE.reduce((t, [, n]) => t + n, 0);
// A 5-star Motive, Lv. 1 to 80 with every breakthrough: 3,790,750 EXP (16,000 a bookmark).
export const MOTIVE_OUNCE = 909780 + 236000;
// A 4-star one: 2,843,600 EXP (8,000 a Gold Bookmark).
export const MOTIVE4_OUNCE = 682500 + 177000;
/** Material pictures: public/items/<icon>.webp */
export const itemArt = (icon) => (icon ? `${import.meta.env.BASE_URL}items/${icon}.webp` : null);
export const TIER_COLORS = ['#4E9A5B', '#3F7FC4', '#8E5CC4', '#C9912B'];

// Tier boxes: [name, amount, picture or null], from 2 to 5 stars.
const crystals = (c, amounts) => {
  const who = c.identity.toLowerCase();
  const pics = [`instinct-${who}`, `insight-${who}`, `gauntlet-${who}`, `legacy-${who}`];
  return { name: `${c.identity}'s crystals`, tiers: ['Instinct', 'Insight', 'Gauntlet', 'Legacy'].map((t, i) => [t, amounts[i], pics[i]]), from: `${STAGE[c.identity]} stage` };
};

/** The full shopping list for a character, or null when it isn't known yet. */
export function farmingFor(id) {
  const c = CHARACTER_BY_ID[id];
  const w = WHO[id];
  if (!c || !w) return null;
  const drop = DROPS[w[1]] ?? { name: 'Enemy drop (name to come)', tiers: ['2★ drop', '3★ drop', '4★ drop', '5★ drop'], from: 'Defeating enemies' };
  const boss = BOSS[w[2]] ?? { name: 'Weekly boss drop (name to come)', icon: null, from: 'Case Review' };
  return {
    level: [
      { name: `Rectified ${CONCENTRATE[c.attribute]} Concentrate`, icon: `concentrate-${c.attribute.toLowerCase()}`, stars: 4, qty: 47, from: `Potential Exploration: ${c.attribute}` },
      w[0]
        ? { name: GATHER[w[0]], icon: `gather-${w[0]}`, stars: 1, qty: 93, from: 'Gathered around the city · Curio Exchange' }
        : { name: 'Gathered material (name to come)', icon: null, stars: 1, qty: 93, from: 'Around the city' },
      { name: drop.name, tiers: drop.tiers.map((t, i) => [t, [3, 8, 13, 5][i], w[1] ? [`drop2-${w[1]}`, `drop3-${w[1]}`, `drop4-${w[1]}`, `drop-${w[1]}`][i] : null]), from: w[1] ? `${drop.from} · Curio Exchange` : drop.from },
      { name: 'The Science of All Things: Volume IV', icon: 'science-iv', stars: 5, qty: 239, from: 'Daily Routine: Combat Training · 4,771,400 EXP in all' },
    ],
    methods: [
      crystals(c, [41, 38, 46, 66]),
      { name: boss.name, icon: boss.icon, stars: 5, qty: 50, from: `${boss.from} (weekly)` },
      { name: 'Twin Argent Strands', icon: 'twin-argent-strands', stars: 5, qty: 4, from: 'Curio Exchange · Mind Shard Exchange' },
    ],
    motive5: [
      { name: 'Crystal Bookmark of Provenance', icon: 'crystal-bookmark', stars: 5, qty: 237, from: 'Daily Routine: Motive Analysis · Mind Shard Exchange · 3,790,750 EXP in all' },
      crystals(c, [8, 8, 15, 15]),
      { name: 'Gold Key of Enlightenment', icon: 'gold-key', stars: 5, qty: 1, from: 'Curio Exchange · for the last breakthrough at Lv. 80' },
    ],
    motive4: [
      { name: 'Gold Bookmark of Simulation', icon: 'gold-bookmark', stars: 4, qty: 356, from: 'Or 178 Crystal Bookmarks · Daily Routine: Motive Analysis · 2,843,600 EXP in all' },
      crystals(c, [6, 6, 9, 10]),
      { name: 'Silver Key of Perception', icon: 'silver-key', stars: 4, qty: 1, from: 'Curio Exchange · for the last breakthrough at Lv. 80' },
    ],
    standIns: [
      { name: 'The Science of All Things: Volume III', icon: 'science-iii', stars: 4, from: '10,000 EXP: two are worth one Volume IV' },
      { name: 'Threads of the Narrative', icon: 'narrative-threads', stars: 4, from: `Replaces missing ${c.identity}'s crystals · City Roaming, Curio Exchange` },
      { name: 'Standard Polymerised Solution', icon: 'polymerised-solution', stars: 4, from: 'Replaces a missing Concentrate · City Roaming' },
    ],
    // The 2-star and 3-star versions, worth using up first.
    small: [
      { name: `Filtered ${CONCENTRATE[c.attribute]} Concentrate`, icon: `filtered-${c.attribute.toLowerCase()}`, stars: 3, from: 'One step below the Rectified one' },
      { name: `Basic ${CONCENTRATE[c.attribute]} Concentrate`, icon: `basic-${c.attribute.toLowerCase()}`, stars: 2, from: 'Two steps below the Rectified one' },
      { name: 'The Science of All Things: Volume II', icon: 'science-ii', stars: 3, from: 'Less character EXP than Volume III' },
      { name: 'The Science of All Things: Volume I', icon: 'science-i', stars: 2, from: 'The lowest character EXP book' },
      { name: 'Steel Bookmark of Deceit', icon: 'steel-bookmark', stars: 3, from: 'Less Motive EXP than a Gold Bookmark' },
      { name: 'Paper Bookmark of Conspiracy', icon: 'paper-bookmark', stars: 2, from: 'The lowest Motive EXP item' },
      { name: 'Bronze Key of Acquaintance', icon: 'bronze-key', stars: 3, from: 'The 3★ key, below Silver and Gold' },
    ],
    // For gear, which the amounts above leave out.
    gear: [{ name: 'Surplus Materials', icon: 'surplus-materials', stars: 3, from: 'Salvage spare Implements and Epiphanies: a 5★ Epiphany gives 10 · 600 make a Sketch Ink' }],
    // Riding skills belong to the Detective.
    riding: c.isDetective ? RIDING.known.map((k) => ({ name: k.name, icon: 'bridle-set', stars: 4, from: `${k.cost} · ${k.effect}` })) : null,
  };
}
