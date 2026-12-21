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
  'alf': { motive: 'the-ordinance-mystery', impl: 'illusion-of-life', epi: 'till-death-do-us-part', alt: { motive: ['the-curiosity-mystery'], impl: ['to-serve-and-protect'] } },
  'cordelia': { motive: 'the-little-mermaid-mystery', impl: 'cogs-of-the-city', epi: 'resurrected-monstrosity', alt: { impl: ['elitism'] } },
  'argos': { motive: 'the-soulless-mystery', impl: 'the-pre-argent-light', epi: 'the-barber-of-meadow', alt: { impl: ['born-with-a-silver-spoon'], epi: ['the-tragedy-of-man'] } },
  'grimm': { motive: 'the-soulless-mystery', impl: 'born-with-a-silver-spoon', epi: 'death-of-a-clerk', alt: { impl: ['s-ance-whispers'] } },
  'gucia': { motive: 'the-empty-armour-mystery', impl: 's-ance-whispers', epi: 'the-metamorphosis', alt: { impl: ['born-with-a-silver-spoon'], epi: ['the-sword-in-silvernia'] } },
  'susan': { motive: 'the-silent-rain-mystery', impl: 'the-pre-argent-light', epi: 'frustrations-of-youth', alt: { impl: ['retainer-s-code'] } },
  'skink': { motive: 'the-mechanical-creations-mystery', impl: 's-ance-whispers', epi: 'villainous-crown', alt: { impl: ['born-with-a-silver-spoon'], epi: ['return-from-the-underworld'] } },
  // Not released yet: only the Gear Set is known (silverpalacemeta.com). Her suggested
  // weapon, The Final Journey Mystery, isn't in the Motive list yet, so the weapon
  // and Bonus Gear are still guessed from tags.
  'bunsen': { motive: '', impl: 'hey-jack', epi: '', alt: {} },
};

export const RECOMMENDED_SOURCES = ['stashgg.com', 'silverpalacebuild.com', 'silverpalace.guide', 'silverpalacemeta.com (Bunsen)'];
