// What it takes to raise a character from Lv. 1 to fully built, and where each
// material comes from. Every character pays the same amounts; only the material
// names change with Attribute, Identity and the character.
// Source: silverpalacemeta.com character planner and materials pages, checked
// against silverpalacebuild.com. See SOURCES.md.
import { CHARACTER_BY_ID } from './game.js';

const CONCENTRATE = { Ignis: 'High-Temp', Glacies: 'Condensate', Fulmen: 'Conductive', Gravitas: 'Darkmatter', Radiatio: 'Decay', Alba: 'Essence', Ferrugo: 'Ferrugo' };
const STAGE = { Hero: "Hero's Path", Guardian: "Guardian's Resilience", Outlaw: "Outlaw's Determination", Victim: "Victim's Decree", Saviour: "Saviour's Aid", Witness: "Witness's Verdict" };
const GATHER = { mistletoe: 'Golden Bough Mistletoe', whitesand: 'Recyclable Whitesand', core: 'Ephemeral Electrified Core', conch: 'Can Conch' };
const DROPS = {
  claw: { name: 'Metal-Blooded Claw', tiers: ['Crude', 'Intact', 'Rare', 'Heirloom'], from: 'Werewolves' },
  maid: { name: 'Maid Name Tag', tiers: ['Intern', 'Official', 'Advanced', 'Royal'], from: 'MISS members' },
  receiver: { name: 'Signal Receiver', tiers: ['Broken', 'Intact', 'Special', 'Customised'], from: "UMI's security personnel" },
  chains: { name: 'Chains', tiers: ['Old', 'Mass-Produced', 'Newly-Forged', 'Artificed'], from: 'Street Punksters' },
  power: { name: 'Power Core', tiers: ['Damaged', 'Short-Circuited', 'Complete', 'Custom'], from: 'Automata' },
};
const BOSS = {
  chainsword: { name: 'Everburning Chainsword', icon: 'chainsword', from: 'Case Review: Farewells and Cinders' },
  embryo: { name: 'Embryo in a Bottle', icon: 'embryo', from: 'Case Review: The Eternal and the Ephemeral' },
};
// character: [gathered, enemy drop, weekly boss]
const WHO = {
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
/** 5-star material pictures: public/items/<icon>.webp */
export const itemArt = (icon) => (icon ? `${import.meta.env.BASE_URL}items/${icon}.webp` : null);
export const TIER_COLORS = ['#4E9A5B', '#3F7FC4', '#8E5CC4', '#C9912B'];

/** The full shopping list for a character, or null when it isn't known yet. */
export function farmingFor(id) {
  const c = CHARACTER_BY_ID[id];
  const w = WHO[id];
  if (!c || !w) return null;
  const drop = DROPS[w[1]];
  const boss = BOSS[w[2]];
  return {
    level: [
      { name: `Rectified ${CONCENTRATE[c.attribute]} Concentrate`, qty: 47, from: `Potential Exploration: ${c.attribute}` },
      { name: GATHER[w[0]], qty: 93, from: 'Gathered around the city · Curio Exchange' },
      { name: drop.name, icon: `drop-${w[1]}`, tiers: drop.tiers.map((t, i) => [t, [3, 8, 13, 5][i]]), from: `${drop.from} · Curio Exchange` },
      { name: 'The Science of All Things: Volume IV', icon: 'science-iv', qty: 239, from: 'Daily Routine: Combat Training · 4,771,400 EXP in all' },
    ],
    methods: [
      { name: `${c.identity}'s crystals`, icon: `legacy-${c.identity.toLowerCase()}`, tiers: ['Instinct', 'Insight', 'Gauntlet', 'Legacy'].map((t, i) => [t, [41, 38, 46, 66][i]]), from: `${STAGE[c.identity]} stage` },
      { name: boss.name, icon: boss.icon, qty: 50, from: `${boss.from} (weekly)` },
      { name: 'Twin Argent Strands', icon: 'twin-argent-strands', qty: 4, from: 'Curio Exchange · Mind Shard Exchange' },
    ],
    motive: [
      { name: 'Crystal Bookmark of Provenance', icon: 'crystal-bookmark', qty: 237, from: 'Daily Routine: Motive Analysis · Mind Shard Exchange · 3,790,750 EXP in all' },
      { name: `${c.identity}'s crystals`, icon: `legacy-${c.identity.toLowerCase()}`, tiers: ['Instinct', 'Insight', 'Gauntlet', 'Legacy'].map((t, i) => [t, [8, 8, 15, 15][i]]), from: `${STAGE[c.identity]} stage` },
      { name: 'Gold Key of Enlightenment', icon: 'gold-key', qty: 1, from: 'Curio Exchange · for the last breakthrough at Lv. 80' },
    ],
  };
}
