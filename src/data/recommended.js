// Recommended gear per character, from community build guides (Dec 2026):
// stashgg.com, silverpalacebuild.com and silverpalace.guide. Where they
// disagree, the pick at least two of them share comes first and the others
// are listed as alternatives. Every weapon here shares its character's
// Identity. Auto picks use these first and only fall back to the tag-based
// guess for characters missing from this list (such as new arrivals).
export const RECOMMENDED = {
  'cinderella': { motive: 'the-burning-stone-mystery', impl: 'embers-and-flame', epi: 'cinderella', alt: {} },
  'munin': { motive: 'the-doppelganger-mystery', impl: 'queen-s-divine-right', epi: 'the-last-leaf', alt: { epi: ['the-murders-in-morgue-street'] } },
  'hugin': { motive: 'the-doppelganger-mystery', impl: 'queen-s-divine-right', epi: 'the-last-leaf', alt: { epi: ['the-murders-in-morgue-street'] } },
  'rex': { motive: 'the-ordinance-mystery', impl: 'to-serve-and-protect', epi: 'the-cursed-hound', alt: { epi: ['villainous-crown'] } },
  'tinsley': { motive: 'the-unrecognised-gear-mystery', impl: 'centuries-of-wisdom', epi: 'song-of-the-paladin', alt: {} },
  'red-rose': { motive: 'the-bloodbath-mystery', impl: 'flora-and-fate', epi: 'the-red-shoes', alt: {} },
  'gratia': { motive: 'the-chivalry-mystery', impl: 'city-grime-alliance', epi: 'the-barber-of-meadow', alt: { impl: ['retainer-s-code'], epi: ['farewell-chivalrous-age'] } },
  'cynthia-ii': { motive: 'the-daydream-mystery', impl: 'born-with-a-silver-spoon', epi: 'the-metamorphosis', alt: { epi: ['the-sword-in-silvernia'] } },
  'captain-kaboom': { motive: 'the-would-be-adult-mystery', impl: 'cogs-of-the-city', epi: 'the-castaway-s-tale', alt: { epi: ['flattery-and-honesty'] } },
  'lorin': { motive: 'the-formalism-mystery', impl: 'elitism', epi: 'thunderous-strike', alt: {} },
  'feys': { motive: 'the-chivalry-mystery', impl: 'retainer-s-code', epi: 'farewell-chivalrous-age', alt: { impl: ['hippocratic-oath'], epi: ['the-price-of-safe-passage'] } },
  'firtho': { motive: 'the-heart-rate-mystery', impl: 'hippocratic-oath', epi: 'return-from-the-underworld', alt: { impl: ['born-with-a-silver-spoon'] } },
  'morgane': { motive: 'the-love-and-death-mystery', impl: 's-ance-whispers', epi: 'the-sword-in-silvernia', alt: { impl: ['born-with-a-silver-spoon'], epi: ['the-barber-of-meadow'] } },
  'bentham': { motive: 'the-office-mystery', impl: 'illusion-of-life', epi: 'killing-that-which-you-love', alt: { impl: ['to-serve-and-protect'], epi: ['the-count-of-the-cavern'] } },
  'alf': { motive: 'the-ordinance-mystery', impl: 'illusion-of-life', epi: 'till-death-do-us-part', alt: { motive: ['the-doppelganger-mystery', 'the-curiosity-mystery'], impl: ['to-serve-and-protect'], epi: ['the-count-of-the-cavern'] } },
  'cordelia': { motive: 'the-little-mermaid-mystery', impl: 'cogs-of-the-city', epi: 'resurrected-monstrosity', alt: { impl: ['elitism'] } },
  'argos': { motive: 'the-duplicity-mystery', impl: 'the-pre-argent-light', epi: 'the-barber-of-meadow', alt: { impl: ['born-with-a-silver-spoon'], epi: ['the-tragedy-of-man'] } },
  'grimm': { motive: 'the-flashbulb-mystery', impl: 'born-with-a-silver-spoon', epi: 'death-of-a-clerk', alt: { impl: ['s-ance-whispers'] } },
  'gucia': { motive: 'the-ivory-tower-mystery', impl: 's-ance-whispers', epi: 'the-metamorphosis', alt: { impl: ['born-with-a-silver-spoon'], epi: ['the-sword-in-silvernia'] } },
  'susan': { motive: 'the-silent-rain-mystery', impl: 'the-pre-argent-light', epi: 'frustrations-of-youth', alt: { impl: ['retainer-s-code'] } },
  'skink': { motive: 'the-scaled-sojourner-mystery', impl: 's-ance-whispers', epi: 'villainous-crown', alt: { impl: ['born-with-a-silver-spoon'], epi: ['return-from-the-underworld'] } },
  // Not released yet: only the Gear Set is known (silverpalacemeta.com). Her suggested
  // weapon, The Final Journey Mystery, isn't in the Motive list yet, so the weapon
  // and Bonus Gear are still guessed from tags.
  'bunsen': { motive: '', impl: 'hey-jack', epi: '', alt: {} },
};

// The Motive to use at each rarity, per character, best first: what the most
// guides name (Dec 2026: silverpalacemeta.com, showgamer.com, allthings.how,
// silverpalace.guide, stashgg.com). `own` marks a rarity no guide covers for that
// character; the pick is this site's, from the effect text.
export const MOTIVE_TIERS = {
  'cinderella': { 5: ['the-burning-stone-mystery', 'the-little-red-riding-hood-mystery'], 4: ['the-undying-flesh-mystery', 'the-toiling-bees-mystery'], 3: ['the-furious-speed-mystery'] },
  'munin': { 5: ['the-doppelganger-mystery', 'the-peter-pan-mystery'], 4: ['the-hatching-fledgling-mystery', 'the-lucidity-mystery'], 3: ['the-coin-mystery'], own: [3] },
  'hugin': { 5: ['the-doppelganger-mystery', 'the-peter-pan-mystery'], 4: ['the-hatching-fledgling-mystery', 'the-lucidity-mystery'], 3: ['the-coin-mystery'], own: [3] },
  'rex': { 5: ['the-ordinance-mystery'], 4: ['the-stolen-silver-mystery', 'the-hatching-fledgling-mystery'], 3: ['the-unsung-merit-mystery', 'the-coin-mystery'] },
  'tinsley': { 5: ['the-unrecognised-gear-mystery'], 4: ['the-entwined-fates-mystery', 'the-formalism-mystery'], 3: ['the-sealed-fortune-mystery', 'the-pincers-mystery'] },
  'red-rose': { 5: ['the-bloodbath-mystery'], 4: ['the-ivory-tower-mystery', 'the-primordial-mother-mystery'], 3: ['the-blade-wind-mystery'], own: [3] },
  'gratia': { 5: ['the-chivalry-mystery'], 4: ['the-wild-ones-mystery', 'the-clever-tricks-mystery'], 3: ['the-richness-mystery'] },
  'cynthia-ii': { 5: ['the-daydream-mystery', 'the-sleeping-beauty-mystery'], 4: ['the-festival-drinks-mystery', 'the-duplicity-mystery'], 3: ['the-fatuity-mystery'] },
  'morgane': { 5: ['the-love-and-death-mystery', 'the-little-mermaid-mystery'], 4: ['the-prosperity-mystery', 'the-rite-of-awakening-mystery'], 3: ['the-protection-mystery'] },
  'captain-kaboom': { 5: ['the-snow-white-mystery'], 4: ['the-would-be-adult-mystery', 'the-ivory-tower-mystery'], 3: ['the-cannon-fire-mystery'] },
  'lorin': { 5: ['the-unrecognised-gear-mystery'], 4: ['the-formalism-mystery', 'the-entwined-fates-mystery'], 3: ['the-richness-mystery'] },
  'feys': { 5: ['the-chivalry-mystery'], 4: ['the-clever-tricks-mystery', 'the-wild-ones-mystery'], 3: ['the-richness-mystery'] },
  'firtho': { 5: ['the-chivalry-mystery'], 4: ['the-heart-rate-mystery', 'the-resurrection-mystery'], 3: ['the-richness-mystery'], own: [5] },
  'bentham': { 5: ['the-little-red-riding-hood-mystery', 'the-burning-stone-mystery'], 4: ['the-office-mystery', 'the-undying-flesh-mystery'], 3: ['the-tailbreak-mystery', 'the-aberrant-mystery'] },
  'alf': { 5: ['the-ordinance-mystery', 'the-doppelganger-mystery'], 4: ['the-curiosity-mystery', 'the-stolen-silver-mystery'], 3: ['the-coin-mystery', 'the-bellowing-mystery'] },
  'cordelia': { 5: ['the-little-mermaid-mystery', 'the-love-and-death-mystery'], 4: ['the-adolescence-mystery', 'the-rite-of-awakening-mystery'], 3: ['the-shadowed-cult-mystery', 'the-soft-songs-mystery'] },
  'argos': { 5: ['the-daydream-mystery', 'the-sleeping-beauty-mystery'], 4: ['the-duplicity-mystery', 'the-festival-drinks-mystery'], 3: ['the-fatuity-mystery'] },
  'grimm': { 5: ['the-daydream-mystery', 'the-sleeping-beauty-mystery'], 4: ['the-flashbulb-mystery', 'the-festival-drinks-mystery'], 3: ['the-fatuity-mystery'] },
  'gucia': { 5: ['the-snow-white-mystery'], 4: ['the-ivory-tower-mystery', 'the-empty-armour-mystery'], 3: ['the-bullet-mystery'] },
  'susan': { 5: ['the-cinderella-mystery'], 4: ['the-silent-rain-mystery', 'the-resurrection-mystery'], 3: ['the-richness-mystery'] },
  'skink': { 5: ['the-little-red-riding-hood-mystery'], 4: ['the-scaled-sojourner-mystery', 'the-mechanical-creations-mystery'], 3: ['the-aberrant-mystery', 'the-furious-speed-mystery'] },
};

export const RECOMMENDED_SOURCES = ['stashgg.com', 'silverpalacebuild.com', 'silverpalace.guide', 'silverpalacemeta.com', 'showgamer.com', 'allthings.how'];
