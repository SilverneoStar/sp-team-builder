// Ready-made teams, strongest first: the team community guides agree on for the
// current version (1.0) opens the list. Then come the 13 the game itself suggests on
// its Partners screen (lead first; "MC" is the Detective, stored as Munin);
// the last ones come from community build guides, or are the site owner's own
// picks (source `site`). Notes are short summaries.
export const PRESETS = [
  { id: 'cinderella-tinsley', name: 'Cinderella with Tinsley', source: 'guide', lead: 'cinderella', members: ['cinderella', 'tinsley', 'cynthia-ii', 'gratia'], note: 'The strongest team in most 1.0 guides: Tinsley breaks, Cynthia II supports and Gratia keeps everyone safe. Cordelia can take Tinsley’s place, Firtho Gratia’s.' },
  { id: 'starter', name: 'Free starter squad', source: 'game', lead: 'munin', members: ['munin', 'lorin', 'alf', 'firtho'], note: 'Only the free Detective and 4-stars: run it before pulling any 5-star.' },
  { id: 'detective-skill', name: 'Detective Gravitas Skill', source: 'game', lead: 'munin', members: ['munin', 'captain-kaboom', 'susan', 'firtho'], note: 'Gravitas Skill team; Susan boosts Gravitas DMG.' },
  { id: 'cinderella', name: 'Cinderella Ignis', source: 'game', lead: 'cinderella', members: ['cinderella', 'cordelia', 'argos', 'cynthia-ii'], note: "The game's suggested Cinderella lineup." },
  { id: 'cinderella-shield', name: 'Cinderella with shield', source: 'game', lead: 'cinderella', members: ['cinderella', 'cordelia', 'susan', 'gratia'], note: 'Swaps in Gratia for shields and Susan for support.' },
  { id: 'rex', name: 'Rex Fulmen Resonance', source: 'game', lead: 'rex', members: ['rex', 'lorin', 'cynthia-ii', 'morgane'], note: 'Morgane adds Resonance CRIT on top of Rex.' },
  { id: 'tinsley', name: 'Tinsley Alba Resonance', source: 'game', lead: 'tinsley', members: ['tinsley', 'lorin', 'grimm', 'cynthia-ii'], note: 'Alba and Fulmen Resonance.' },
  { id: 'bentham', name: 'Bentham Glacies Resonance', source: 'game', lead: 'bentham', members: ['bentham', 'lorin', 'rex', 'feys'], note: 'Feys covers shields.' },
  { id: 'cordelia', name: 'Cordelia Skill and Stun', source: 'game', lead: 'cordelia', members: ['cordelia', 'lorin', 'grimm', 'feys'], note: 'Skill damage with heavy Stun.' },
  { id: 'kaboom', name: 'Captain Kaboom Skill and Stun', source: 'game', lead: 'captain-kaboom', members: ['captain-kaboom', 'cordelia', 'munin', 'gratia'], note: "Cordelia's Ignis buff with Gratia's shields." },
  { id: 'gratia-firtho', name: 'Gratia Skill support', source: 'game', lead: 'gratia', members: ['gratia', 'captain-kaboom', 'munin', 'firtho'], note: 'Gratia shields the team; Firtho heals.' },
  { id: 'gratia-susan', name: 'Gratia with Susan', source: 'game', lead: 'gratia', members: ['gratia', 'captain-kaboom', 'munin', 'susan'], note: 'Susan adds a Gravitas DMG buff.' },
  { id: 'susan', name: 'Susan Gravitas Skill', source: 'game', lead: 'susan', members: ['susan', 'captain-kaboom', 'argos', 'firtho'], note: 'Susan’s Ultimate gives +15% Gravitas DMG.' },
  { id: 'gucia', name: 'Gucia Alba Resonance', source: 'game', lead: 'gucia', members: ['gucia', 'lorin', 'cynthia-ii', 'feys'], note: 'Another Alba and Fulmen Resonance option.' },
  { id: 'alf-best', name: 'Alf: best team right now', source: 'site', lead: 'alf', members: ['alf', 'cynthia-ii', 'morgane', 'firtho'], note: 'Cynthia II pulls enemies in, Morgane adds Resonance CRIT, Firtho heals. Swap Firtho for Gratia if you have her instead.' },
  { id: 'alf-free', name: 'Alf: no 5★ pulls', source: 'site', lead: 'alf', members: ['alf', 'cordelia', 'cynthia-ii', 'firtho'], note: 'Cynthia II is free on your 3rd login day (Fortnight of Deduction), with no end date.' },
  { id: 'alf', name: 'Alf with a stunner', source: 'guide', lead: 'alf', members: ['alf', 'tinsley', 'morgane', 'gratia'], note: 'Community build: Tinsley breaks, Morgane adds Resonance CRIT, Gratia shields.' },
  { id: 'rex-grimm', name: 'Rex with Grimm', source: 'guide', lead: 'rex', members: ['rex', 'tinsley', 'grimm', 'gratia'], note: 'Community build with an all-round Fulmen support.' },
  { id: 'detective-tinsley', name: 'Detective with Tinsley', source: 'guide', lead: 'munin', members: ['munin', 'tinsley', 'susan', 'gratia'], note: 'Community build for the free Detective.' },
  { id: 'bunsen-f2p', name: 'Bunsen Gravitas (upcoming)', source: 'guide', lead: 'bunsen', members: ['munin', 'susan', 'cynthia-ii', 'bunsen'], note: 'Suggested for Bunsen once she is out (25 Jan 2027): the Detective, Susan and Cynthia II, built around Gravitas.' },
];

export const PRESET_SOURCES = {
  game: "Suggested by the game (Partners screen)",
  guide: 'Community build guides',
  site: "SilverStarNeo's pick",
};

/** Presets that include a character, the ones they lead first (the Detective's twin counts for both). */
export const presetsWith = (id) => {
  const ids = id === 'hugin' ? ['hugin', 'munin'] : [id];
  const list = PRESETS.filter((p) => p.members.some((m) => ids.includes(m)));
  const leads = (p) => ids.includes(p.lead);
  return [...list.filter(leads), ...list.filter((p) => !leads(p))];
};
