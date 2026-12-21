// Where each Epiphany (Bonus Gear) drops: the Implement Overhaul boxes, by
// box level. `level` is the lowest box that can give it (the site's "level"
// for sorting and filtering); `from` lists every box. Lv. 80 boxes differ by
// challenge and only drop from Tiers IV and V. Epiphanies not listed here come
// from elsewhere (map bosses, the Epiphany Archive).
// Source: allthings.how, "How to Get Epiphanies" (Dec 2026); see SOURCES.md.
export const EPIPHANY_DROPS = {
  "white-beast-of-the-deep": {
    "level": 20,
    "from": [
      "Lv. 20"
    ]
  },
  "resurrected-monstrosity": {
    "level": 20,
    "from": [
      "Lv. 20"
    ]
  },
  "the-priest-and-the-bread-thief": {
    "level": 20,
    "from": [
      "Lv. 20"
    ]
  },
  "the-price-of-safe-passage": {
    "level": 20,
    "from": [
      "Lv. 20"
    ]
  },
  "the-count-of-the-cavern": {
    "level": 40,
    "from": [
      "Lv. 40"
    ]
  },
  "bloodline-feud": {
    "level": 40,
    "from": [
      "Lv. 40"
    ]
  },
  "the-tragedy-of-man": {
    "level": 40,
    "from": [
      "Lv. 40"
    ]
  },
  "the-hero-s-shoulder-blades": {
    "level": 40,
    "from": [
      "Lv. 40"
    ]
  },
  "the-last-leaf": {
    "level": 60,
    "from": [
      "Lv. 60"
    ]
  },
  "the-fall-of-the-house-of-rot": {
    "level": 60,
    "from": [
      "Lv. 60"
    ]
  },
  "frustrations-of-youth": {
    "level": 60,
    "from": [
      "Lv. 60"
    ]
  },
  "diamond-necklace": {
    "level": 60,
    "from": [
      "Lv. 60"
    ]
  },
  "flattery-and-honesty": {
    "level": 70,
    "from": [
      "Lv. 70"
    ]
  },
  "song-of-the-paladin": {
    "level": 70,
    "from": [
      "Lv. 70"
    ]
  },
  "villainous-crown": {
    "level": 70,
    "from": [
      "Lv. 70"
    ]
  },
  "the-castaway-s-tale": {
    "level": 70,
    "from": [
      "Lv. 70",
      "Lv. 80 (Wolf King's Hunt)",
      "Lv. 80 (Superintendence)"
    ]
  },
  "cinderella": {
    "level": 80,
    "from": [
      "Lv. 80 (Wolf King's Hunt)"
    ]
  },
  "till-death-do-us-part": {
    "level": 80,
    "from": [
      "Lv. 80 (Wolf King's Hunt)"
    ]
  },
  "the-murders-in-morgue-street": {
    "level": 80,
    "from": [
      "Lv. 80 (Wolf King's Hunt)",
      "Lv. 80 (Superintendence)"
    ]
  },
  "the-cursed-hound": {
    "level": 80,
    "from": [
      "Lv. 80 (Superintendence)",
      "Lv. 80 (Rebels' Turmoil)"
    ]
  },
  "thunderous-strike": {
    "level": 80,
    "from": [
      "Lv. 80 (Superintendence)",
      "Lv. 80 (Rebels' Turmoil)"
    ]
  },
  "killing-that-which-you-love": {
    "level": 80,
    "from": [
      "Lv. 80 (Rebels' Turmoil)",
      "Lv. 80 (Stonefall Artillery)"
    ]
  },
  "farewell-chivalrous-age": {
    "level": 80,
    "from": [
      "Lv. 80 (Rebels' Turmoil)",
      "Lv. 80 (Stonefall Artillery)"
    ]
  },
  "the-red-shoes": {
    "level": 80,
    "from": [
      "Lv. 80 (Stonefall Artillery)",
      "Lv. 80 (Foreign Challenge)"
    ]
  },
  "the-sword-in-silvernia": {
    "level": 80,
    "from": [
      "Lv. 80 (Stonefall Artillery)",
      "Lv. 80 (Foreign Challenge)"
    ]
  },
  "death-of-a-clerk": {
    "level": 80,
    "from": [
      "Lv. 80 (Foreign Challenge)",
      "Lv. 80 (Knightly Joust)"
    ]
  },
  "return-from-the-underworld": {
    "level": 80,
    "from": [
      "Lv. 80 (Foreign Challenge)",
      "Lv. 80 (Knightly Joust)"
    ]
  },
  "the-metamorphosis": {
    "level": 80,
    "from": [
      "Lv. 80 (Knightly Joust)"
    ]
  },
  "the-barber-of-meadow": {
    "level": 80,
    "from": [
      "Lv. 80 (Knightly Joust)"
    ]
  }
};

// Motive base stats at each level and ascension, as a share of the Lv. 80
// Enigma Resolved value. Every Motive scales the same way, so one table fits
// all (checked on 5-star and 4-star Motives).
// Source: Icy Veins Motive pages (The Love and Death Mystery, The Entwined Fates Mystery), Dec 2026; see SOURCES.md.
const L = [
  ['1', 240, 42], ['20', 618, 110], ['20 · T1', 1001, 139], ['30', 1266, 175], ['30 · T2', 1549, 204],
  ['40', 1815, 240], ['40 · T3', 2596, 268], ['50', 2928, 304], ['50 · T4', 3282, 333], ['60', 3614, 369],
  ['60 · T5', 3968, 398], ['70', 4301, 434], ['70 · T6', 4655, 463], ['80', 4987, 498], ['80 · Enigma Resolved', 5250, 525],
];
export const MOTIVE_LEVELS = L.map(([label, hp, atk]) => ({ label, hp: hp / 5250, atk: atk / 525 }));
export const motiveStatsAt = (m, level) => {
  const l = MOTIVE_LEVELS.find((x) => x.label === level) ?? MOTIVE_LEVELS[MOTIVE_LEVELS.length - 1];
  const b = m.baseStatsLv80;
  return b ? { hp: Math.round(b.hp * l.hp), atk: Math.round(b.atk * l.atk) } : null;
};
