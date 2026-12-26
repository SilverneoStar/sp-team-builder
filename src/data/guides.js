// In-depth community guides, summarised in this site's own words, one per
// character. Removing an entry here removes its Guide tab and its Catalyst
// picks everywhere (see SOURCES.md).
export const GUIDES = {
  alf: {
    title: 'Extended Alf guide',
    by: 'Flamberk (fighter106) and BlueYoshi (blueyisho)',
    url: 'https://docs.google.com/document/d/1-44Z6aES75vyACbx1nzDAXtHbJBPNrwu_ozxazVgrpc/edit?usp=sharing',
    checked: '26 Dec 2026',
    unfinished: 'Epiphany substats and full team lineups',
    idea: 'Alf wins by building Resonance. Tap her Skill for Slide Shot as often as you can: it builds almost five times as much as holding the Skill.',
    play: [
      ['Artless Strike and Ultimate both ready', 'Use them back to back. The Ultimate cuts off Artless Strike’s long recovery.'],
      ['Artless Strike ready and you want to swap', 'Use it, then swap to cancel the recovery.'],
      ['Reserve Ammo left', 'Keep tapping Slide Shot. Dash as soon as its 7 hits are out to skip the rest of the animation.'],
      ['Out of Ammo, Tactical Assault ready', 'Swap out and bring her back in with it to refill.'],
      ['Out of Ammo, no Tactical Assault', 'Do the full 3-hit Basic Attack string.'],
    ],
    tips: [
      'On a stunned enemy: Tactical Assault, six Slide Shots, Artless Strike into Ultimate, Artless Strike into Execution, then refill and repeat.',
      'A parry or dodge counter gives 2 Ammo, and a well-timed one restores a lot of Stamina.',
      'Raise her Skill first by far, then Basic Attack and Ultimate, and Tactical Assault last.',
    ],
    catalysts: {
      main: ['concentrated-nitric-acid', 'asphaltnium', 'fluorescent-uranium'],
      mainNote: 'Keep her above 80% HP for Concentrated Nitric Acid. Fluorescent Uranium makes Asphaltnium last longer.',
      support: ['wolframite', 'green-vitriol', 'lotus-agate'],
      supportNote: 'Put all three on a support.',
      other: 'If you parry and dodge a lot: Blaze Salts, Galena and Galmei on Alf, with Rhodonite on a support.',
    },
    mates: [
      ['morgane', 'Her best support: Resonance CRIT and more damage. P1, P2 and P5 help most.'],
      ['firtho', 'Best healer for her from P2: ATK, Ultimate charge, Resonance CRIT and plenty of Reactor Energy.'],
      ['gratia', 'The easier pick over Firtho: ATK and Ultimate charge, with no Tactical Assault needed.'],
      ['cynthia-ii', 'Free and strong: quick turns, fast Reactor Energy, stun and grouping.'],
      ['tinsley', 'Only if you want a stunner; most teams can skip one.'],
      ['cordelia', 'The other stunner option.'],
    ],
    psyche: 'P1 to P3 add very little. P4 gives Resonance CRIT, which she often has too much of. P5 (about 9 to 10% more of her own damage) and P6 (about 11%) are the real gains.',
  },
};
