// "What to press": the shortest version of how to play each character, in this
// site's own words. steps: [button, what it does, attribute?]. A step with an
// attribute only helps teams whose main damage dealer has it. Removing an entry
// hides that character's card (see SOURCES.md).
const TA = 'Gold swap';
const OUT = 'Swap out';
const DETECTIVE = {
  job: 'Fill Overdrive with your Skill, then fire the big shot.',
  steps: [
    [TA, 'With full Ammunition'],
    ['Skill ×3', 'Builds Overdrive'],
    ['Attack', 'Turns into a Charged Attack'],
    ['Skill ×2', 'Overdrive is now full'],
    ['Hold Skill', 'The big shot'],
  ],
  after: 'Repeat from Skill ×3 once more, then swap out. Use the Ultimate once your team’s buffs are up.',
  remember: 'Overdrive full? Hold Skill.',
};

export const PRESS = {
  munin: DETECTIVE,
  hugin: DETECTIVE,
  cinderella: {
    job: 'Save up, then burn everything in 12 seconds.',
    steps: [
      [TA, 'Starts your Catalysts'],
      ['Ultimate', 'Your 12 seconds start'],
      ['Skill', 'Fires a barrage'],
      ['Attack', 'Until Overheat is full'],
      ['Hold Attack', 'Your strongest hit'],
      ['Skill', 'Again, if it’s back'],
    ],
    after: 'Attack and hold again until the time runs out; the carriage comes by itself. While you wait for the next Ultimate, use Skill when her flame is full, then swap out.',
    remember: 'Don’t press the Ultimate twice: it ends the 12 seconds early.',
  },
  'red-rose': {
    job: 'Three buffs in a few seconds, then leave.',
    steps: [
      [TA, 'Fills her Rose Petals'],
      ['Skill', 'Uses all six Petals'],
      ['Hold Attack', 'Team +20% DMG Amp, 50 s'],
      ['Ultimate', 'Team +40 to 60% CRIT DMG, 50 s'],
      [OUT, 'Her roses add up to +10% Ignis DMG'],
    ],
    remember: 'Hold Attack within 10 seconds of the Skill, or you lose the biggest buff.',
  },
  'cynthia-ii': {
    job: 'Buff your team, weaken the enemy, leave.',
    steps: [
      [TA, 'Fills Fluffiness'],
      ['Skill', 'Team +12% DMG Amp, 50 s'],
      ['Hold Attack', 'Enemy takes +15% DMG, 40 s'],
      ['Ultimate', 'Pulls enemies together'],
      [OUT, 'The boomerang keeps spinning'],
    ],
    remember: 'If the Skill gives no buff, Fluffiness wasn’t full. Come in on a gold swap.',
  },
  gratia: {
    job: 'Shield the team and leave.',
    steps: [
      [TA, 'Or a normal swap at the start'],
      ['Attack ×5', 'The last two hits fill her shield'],
      ['Skill', 'Team shield, 50 s'],
      ['Ultimate', 'Team +8% DMG Amp, 50 s'],
      [OUT, ''],
    ],
    remember: 'A good first character: she charges everyone’s Ultimate faster from the start.',
  },
  rex: {
    job: 'Build charges with your Skill, then call the lightning.',
    steps: [
      [TA, 'Gives one charge'],
      ['Skill ×3', 'The third one is the lightning'],
      ['Ultimate', 'Refills his Rage'],
      ['Skill, Attack', 'Build charges again'],
    ],
    after: 'Stay in and repeat for as long as the buffs last.',
    remember: 'Use the Ultimate after your Rage is spent, not when you come in.',
  },
  tinsley: {
    job: 'Load the axe, turn it into a cannon, stun the enemy.',
    steps: [
      [TA, 'Loads one round'],
      ['Attack ×3', 'Repeat until every round is loaded'],
      ['Skill', 'Axe becomes a cannon'],
      ['Attack', 'Fires every round and marks the enemy'],
      ['Ultimate', 'Blows up the marks'],
    ],
    after: 'When the enemy is stunned, use Execution and bring in your main damage.',
    remember: 'Save the Ultimate for when the enemy is covered in marks (12 is the most).',
  },
  morgane: {
    job: 'Stack Torment, set it off, leave a flower behind.',
    steps: [
      [TA, 'Lets you use the Skill at once'],
      ['Skill', 'Adds Torment'],
      ['Attack', 'Until the enemy has 10 Torment'],
      ['Hold Attack', 'Team +18% Resonance CRIT, 50 s'],
      ['Ultimate', 'Leaves a flower and swaps her out'],
    ],
    after: 'The flower bursts after 15 seconds, or when she comes back, and gives the team +12% DMG Amp.',
    remember: 'The Ultimate always comes last, because it swaps her out for you.',
  },
  alf: {
    job: 'Fire every shell, then the big shotgun blast.',
    steps: [
      [TA, 'Refills her Ammo'],
      ['Skill ×6', 'Keep tapping until Ammo is empty'],
      ['Hold Attack', 'The big blast'],
      ['Ultimate', 'Reloads the big blast'],
      ['Hold Attack', 'The big blast again'],
    ],
    after: 'Out of Ammo? Swap out and come back on a gold swap, or do the full three-hit Attack.',
    remember: 'Tap the Skill, don’t hold it.',
  },
  argos: {
    job: 'One button for most teams.',
    steps: [
      ['Attack ×3', 'Fills his bubbles', 'Glacies'],
      ['Skill', 'Enemy takes +5% Glacies DMG', 'Glacies'],
      ['Ultimate', 'Team +8% DMG Amp, 50 s'],
      ['Skill', 'Enemy takes +10% Glacies DMG', 'Glacies'],
      [OUT, ''],
    ],
    remember: 'No Glacies damage in your team? Just press the Ultimate and leave.',
  },
  bentham: {
    job: 'Collect six Assets, then spend them inside your circle.',
    steps: [
      [TA, 'Raises his ATK'],
      ['Attack', 'Earns Funds'],
      ['Skill ×2', 'Turns Funds into Assets'],
      ['Hold Attack', 'At six Assets: opens the circle'],
      ['Hold Attack', 'Inside the circle: spends the Assets'],
      ['Ultimate', 'When it’s ready'],
    ],
    after: 'Repeat Attack and Skill ×2 until you have six Assets.',
    remember: 'Stay inside the circle while you spend.',
  },
  'captain-kaboom': {
    job: 'Build Pressure, then hold for the spin.',
    steps: [
      [TA, 'Gives 60 Pressure'],
      ['Attack ×2', 'Tops it up'],
      ['Hold Attack', 'The spin'],
      ['Skill', 'Gives 60 Pressure again'],
      ['Attack ×2', 'Tops it up'],
      ['Hold Attack', 'The spin again'],
      ['Ultimate', 'When it’s ready'],
    ],
    after: 'When the enemy is stunned, use Execution. Swap to your main damage if that isn’t her.',
    remember: 'She takes half damage while you hold, so don’t let go early.',
  },
  cordelia: {
    job: 'Rev the chainsaw, then throw it.',
    steps: [
      [TA, ''],
      ['Ultimate', 'Revs the chainsaw to full'],
      ['Hold Attack', 'Throws the saw'],
      ['Skill', 'Ride it to rev up again'],
      ['Attack', 'Finish the string'],
      ['Hold Attack', 'Throw it again'],
    ],
    after: 'When the enemy is stunned, use Execution and bring in your main damage.',
    remember: 'No Ultimate yet? Start from the Skill.',
  },
  feys: {
    job: 'Shoot until Snooze is full, slam, leave.',
    steps: [
      [TA, 'Fills Languor'],
      ['Skill', 'Starts shooting'],
      ['Hold Attack', 'Until Snooze is full'],
      ['Attack', 'Team shield and +8% ATK, 50 s'],
      ['Ultimate', 'When it’s ready'],
      [OUT, ''],
    ],
    remember: 'At the start of a fight, do Attack ×4 first to fill Languor.',
  },
  firtho: {
    job: 'One long hold heals and buffs everyone.',
    steps: [
      [TA, 'Or a normal swap at the start'],
      ['Attack ×6', 'Fills Serum'],
      ['Hold Skill', 'Heals, and up to +12% team ATK'],
      ['Ultimate', 'When it’s ready'],
      [OUT, ''],
    ],
    remember: 'She pays with her own HP while you hold. That’s normal.',
  },
  grimm: {
    job: 'Two photos, one Ultimate, leave.',
    steps: [
      [TA, 'Fills his Intel'],
      ['Skill', 'First photo', 'Fulmen'],
      ['Skill', 'Within 10 s: enemy takes +10% Fulmen DMG', 'Fulmen'],
      ['Ultimate', 'Team +8% DMG Amp, 50 s'],
      [OUT, ''],
    ],
    remember: 'No Fulmen damage in your team? Just press the Ultimate and leave.',
  },
  gucia: {
    job: 'Light the fireflies and leave.',
    steps: [
      [TA, 'Fills half her Zeal'],
      ['Hold Attack', 'Fills the other half', 'Alba'],
      ['Hold Skill', 'Enemy takes +10% Alba DMG, 50 s', 'Alba'],
      ['Ultimate', 'Team +8% DMG Amp, 50 s'],
      [OUT, ''],
    ],
    remember: 'No Alba damage in your team? Just press the Ultimate and leave.',
  },
  lorin: {
    job: 'Two uppercuts, then the big punch.',
    steps: [
      [TA, 'Fills Street Smarts'],
      ['Skill', 'Uppercut: one point'],
      ['Ultimate', 'Gives the second point'],
      ['Hold Skill', 'The big punch'],
    ],
    after: 'Attack to fill Street Smarts again. When the enemy is stunned, use Execution and bring in your main damage.',
    remember: 'Two points of Combat Instinct? Hold the Skill.',
  },
  skink: {
    job: 'Collect six darts, throw them all, leave.',
    steps: [
      [TA, 'Gives two darts'],
      ['Attack ×4', 'One dart per hit'],
      ['Hold Skill', 'At six darts: team +8% DMG Amp, 50 s'],
      ['Ultimate', 'Team +15% Radiatio DMG, 50 s'],
      [OUT, ''],
    ],
    remember: 'Hold the Skill, don’t tap: tapping throws the darts one by one and gives no buff.',
  },
  susan: {
    job: 'The quickest buff in the game.',
    steps: [
      [TA, 'Team +8% DMG Amp, 50 s'],
      ['Ultimate', 'Pulls enemies in, team +15% Gravitas DMG'],
      [OUT, ''],
    ],
    remember: 'She must come in on a gold swap. A normal swap gives no buff.',
  },
};

export const PRESS_KEY = [
  [TA, 'Swap to them when the swap button glows gold (Tactical Assault)'],
  ['Hold', 'Keep the button down until the move comes out'],
];
