// The game's own names in plain words, per character: [name, kind, what it is,
// other spellings]. And CHANGES: why the same button does something else.
// Written in this site's own words; sources in SOURCES.md.
export const KINDS = {
  Meter: 'fills up as you fight; full, or full enough, it unlocks something',
  Charge: 'a few points you save and spend',
  Mark: 'sits on the enemy',
  Buff: 'makes your team or this character stronger',
  Mode: 'changes what the buttons do for a while',
  Move: 'one attack',
  Zone: 'an area on the ground',
};

const AMMO = ['Ammunition', 'Charge', 'Up to 6. Attacks and a gold swap refill it; each Skill tap spends 1.'];
const DETECTIVE = [
  AMMO,
  ['Gravity Overdrive', 'Meter', 'Up to 100. Skill taps fill it. When it’s full, hold the Skill for the big shot.', 'Overdrive'],
  ['Gravity Field', 'Zone', 'Left by the Ultimate for 3 seconds. Hurts and slows enemies inside.'],
  ['Time Dilation', 'Mark', 'The enemy moves in slow motion.'],
  ['Raven Slayer', 'Skill', 'Up to three shots, one Ammunition each. Hold it at full Overdrive for the big shot.'],
];

export const TERMS = {
  munin: DETECTIVE,
  hugin: DETECTIVE,
  cinderella: [
    ['Vengeful Flame', 'Meter', 'Up to 80. Attacks fill it, and it refills slowly by itself. Needed for the Skill outside the Ultimate.'],
    ['Quenched State', 'Mode', 'The 12 seconds after her Ultimate. Attack and Skill become stronger versions.', 'Quenched'],
    ['Overheat', 'Meter', 'Up to 120, filled by hits during the 12 seconds. When it’s full, hold Attack for her strongest hit.'],
    ['Blazing Ash', 'Meter', 'Refills by itself during the 12 seconds. When it’s full, the Skill is ready again.'],
    ['All to Ashes', 'Move', 'The carriage charge that ends the 12 seconds. It comes by itself, or early if you press the Ultimate again.'],
    ['Enhanced Charged Attack', 'Move', 'Hold Attack at full Overheat. Her strongest hit.', 'Enhanced Charged Attacks'],
    ['Re-Smelt', 'Skill', 'Sprays shots, then one big shot.'],
  ],
  'red-rose': [
    ['Rose Petals', 'Charge', 'Up to 6. A gold swap gives all six; her 1st, 3rd and 5th attacks give some. The Skill needs six.', 'Petals'],
    ['Bright Rhythm', 'Mode', 'The 10 seconds after her Skill. Hold Attack now does Crimson Bloom.'],
    ['Crimson Bloom', 'Move', 'Hold Attack within 10 seconds of the Skill. Gives the team +20% DMG Amp for 50 seconds.'],
    ['Rose Blooms', 'Zone', 'Flowers on the ground. They explode after 5 seconds or when hit by Ignis, and each hit buffs the team’s Ignis DMG.', 'Rose Bloom'],
  ],
  'cynthia-ii': [
    ['Fluffiness', 'Meter', 'Up to 100. A gold swap fills it at once; each Skill bounce adds some. When it’s full, the Skill becomes one big leap that buffs the team.'],
    ['Sweetness', 'Meter', 'Up to 100. The rolling 4th attack fills it fast, and it refills slowly by itself. When it’s full, hold Attack to throw the candy bomb.'],
    ['Sweetness Overload', 'Mark', 'From the candy bomb. The enemy takes 15% more damage for 40 seconds.'],
    ['Fluffy', 'Buff', 'The team’s +12% DMG Amp for 50 seconds, from the big leap.'],
    ['Boosted Leaping Strike', 'Move', 'The Skill at full Fluffiness: one big leap that buffs the team.'],
    ['Cakeball’s Frolic', 'Skill', 'Bounces on her ball. Press again when the pointer is in the bright zone for a stronger bounce.', "Cakeball's Frolic"],
  ],
  gratia: [
    ['Muscle Memory', 'Meter', 'Up to 100. Her 4th and 5th attacks fill it, and it refills by itself. The Skill spends all of it on the team shield.'],
    ['Counterforce', 'Move', 'An extra strike if she’s hit during her gold swap attack.'],
    ['Stalwart Fury', 'Meter', 'Fills while you hold Parry with her shield up. When it’s full, let go to slam.'],
    ['Silverium Blessing', 'Passive', 'Her passive: more HP, and everyone charges their Ultimate faster.'],
  ],
  rex: [
    ['Rage', 'Meter', 'Up to 120. Attacks fill it and the Ultimate refills it. The first two Skill presses cost 60 each.'],
    ['Volt Charge', 'Charge', 'Up to 2. One from each of the first two Skill presses, one from a gold swap. When it’s full, the next Skill is the lightning.'],
    ['Nunchucks Law', 'Move', 'The Skill at full Volt Charge: the lightning strike.'],
    ['Dual Truncheons', 'Move', 'The 1st Skill press.'],
    ['Extended Truncheon', 'Move', 'The 2nd Skill press.'],
    ['Whirling Strike', 'Move', 'Tap Attack after the 1st Skill press.'],
    ['Dashing Cleave', 'Move', 'Hold Attack after the 1st Skill press.'],
  ],
  tinsley: [
    ['Triple Steel Shot', 'Charge', 'Cannon rounds, up to 3. Her 3rd attack and a gold swap load one. Three rounds also load one heavy round.'],
    ['Piercing Gaze', 'Mark', 'Up to 12 on an enemy, 3 per cannon shot. The Ultimate blows them all up.'],
    ['Artillery Form', 'Mode', 'The axe is a cannon: Attack fires the loaded rounds.'],
    ['Ultima Round', 'Move', 'The Ultimate’s shot. Stronger for every mark on the enemy.'],
    ['Multi-Alloy Heavy Shot', 'Charge', 'The heavy round: you get one for having three normal rounds loaded.'],
  ],
  morgane: [
    ['Torment', 'Mark', 'Up to 10 on an enemy. Her Skill and her 4th and 5th attacks add it. At 10, hold Attack to set it off and buff the team.'],
    ['Thoughts', 'Meter', 'Up to 150. Refills by itself, and a gold swap gives 50. The Skill needs at least 50.'],
    ['Truth Undenied', 'Buff', 'The team’s +12% DMG Amp for 50 seconds, when her flower bursts.'],
  ],
  alf: [
    ['Reserve Ammo', 'Charge', 'Up to 6. Attacks and a gold swap refill it. Each Skill tap fires 1 and turns it into Special Ammo.'],
    ['Special Ammo', 'Charge', 'Up to 6, one per shot fired. At six, hold Attack for the big blast. The Ultimate gives all six.'],
    ['Artless Strike', 'Move', 'Hold Attack at six Special Ammo: the big blast.'],
    ['Slide Shot', 'Move', 'What each Skill tap does: a slide and a shot.'],
    ['Zeroth Shell', 'Mode', 'Her shooting stance after the Skill. It ends when Reserve Ammo runs out.'],
    ['Headbutt', 'Move', 'Her parry while shooting, or the Skill with no Reserve Ammo.'],
  ],
  argos: [
    ['Champagne Bubbles', 'Charge', 'Up to 6. His attacks fill it and the Ultimate gives all six. With six, the Skill weakens the enemy.', 'bubbles'],
    ['Tipsy', 'Mode', 'The 10 seconds after his Ultimate. The Skill’s weakening effect is twice as strong.'],
    ['Buzzed', 'Mark', 'The enemy takes 5% more Glacies DMG for 50 seconds.'],
    ['Inebriation', 'Mark', 'The stronger one: 10% more Glacies DMG for 50 seconds.'],
    ['Still Champagne', 'Move', 'The Skill with 1 to 5 bubbles: a plain shot.'],
    ['Champagne Waves', 'Move', 'The Skill with 6 bubbles: leaves Buzzed on the enemy.'],
    ['Brimming Champagne', 'Move', 'The Skill with 6 bubbles while Tipsy: leaves Inebriation on the enemy.'],
  ],
  bentham: [
    ['Funds', 'Meter', 'Up to 80. Attacks fill it. The Skill costs 40.'],
    ['Liquid Assets', 'Charge', 'Up to 6, from Skill hits. Spent inside his circle for extra hits.', 'Assets'],
    ['Contractual Circle', 'Zone', 'Made by holding Attack. Hold Attack again inside it to spend Assets.'],
  ],
  'captain-kaboom': [
    ['Pressure', 'Meter', 'Up to 90. Each attack gives 15; the Skill and a gold swap give 60. Hold Attack to spend it on the spin.'],
    ['Maximum Current', 'Meter', 'Refills by itself in 20 seconds. When it’s full, the Skill is ready.'],
    ['Faulty Part Removal', 'Move', 'The finish of the spin, when you’ve held Attack long enough.'],
  ],
  cordelia: [
    ['Chainsaw Speed', 'Meter', 'Up to 120. Attacks, riding the saw and the Ultimate raise it; it drops when she stops attacking. At 80, hold Attack throws the saw.'],
    ['Speed Up', 'Mode', 'Riding the saw. It uses Stamina and raises Chainsaw Speed, twice as fast while hitting enemies.'],
    ['Special Parry', 'Move', 'Parry during her 3rd attack: +40 Chainsaw Speed.'],
  ],
  feys: [
    ['Languor', 'Meter', 'Up to 120. Attacks and a gold swap fill it. Shooting spends it and turns it into Snooze.'],
    ['Snooze', 'Meter', 'Up to 120, filled by shooting. When it’s full, Attack becomes the slam that shields the team.'],
    ['Stress Relief', 'Move', 'The slam at full Snooze: team shield and +8% ATK.'],
    ['Shooting state', 'Mode', 'After her Skill: Attack fires, and she takes less damage.'],
    ['Troubles Away', 'Move', 'Her parry after the 3rd attack.'],
  ],
  firtho: [
    ['Special Serum', 'Charge', 'Up to 18. Attacks fill it, and it refills by itself. Hold Skill spends up to 18; a tap costs 6.', 'Serum'],
    ['Serum Effect', 'Buff', 'Team ATK +1.5% per stack, up to 8 stacks, for 50 seconds.'],
    ['Surgical Technique', 'Move', 'A counter if she’s hit just before her 5th or 6th attack.'],
  ],
  grimm: [
    ['First-Hand Intel', 'Meter', 'Up to 60. Attacks fill it, and a gold swap fills it at once. Each photo costs 30.', 'Intel'],
    ['Camera Battery', 'Charge', 'Up to 3, from his photos. With three, hold Attack for an aimed shot.', 'Camera Batteries'],
    ['Relentless Tail', 'Mark', 'From the 2nd photo. The enemy takes 10% more Fulmen DMG for 50 seconds.'],
    ['Joint Reporting', 'Buff', '+5% Fulmen DMG for 20 seconds for a teammate who comes in on a gold swap, if Grimm has a Camera Battery.'],
  ],
  gucia: [
    ['Intellectual Zeal', 'Meter', 'Up to 300. A gold swap and hold Attack give 150 each. When it’s full, hold the Skill for the fireflies.', 'Zeal'],
    ['Working Hypothesis', 'Meter', 'Fills while she attacks and is lost when she stops. Press Skill, parry or dodge in time to turn it into Research Findings.'],
    ['Research Findings', 'Meter', 'Up to 300. When it’s full, hold Attack for a big chunk of Zeal. A gold swap fills it at once.'],
    ['Fireflies', 'Move', 'Lights that fly at enemies. The Skill sends 3, the Ultimate 5.'],
    ['Illumination', 'Buff', 'Her own +6% ATK for 10 seconds, up to twice.'],
  ],
  lorin: [
    ['Street Smarts', 'Meter', 'Up to 60. Attacks fill it, it refills by itself, and a gold swap fills it at once. The Skill needs it full.'],
    ['Combat Instinct', 'Charge', 'Up to 2. One from the Skill, one from the Ultimate. With two, hold the Skill for the big punch.'],
    ['Silverfist Wallop', 'Move', 'Hold Skill with two Combat Instinct: the big punch.'],
    ['Strategic Retreat', 'Skill', 'The uppercut.'],
    ['Sway', 'Move', 'A dodge at the end of an attack that lets the combo skip ahead.'],
  ],
  skink: [
    ['Short Darts', 'Charge', 'Up to 6, one per attack that hits. A tap throws one; hold the Skill at six to throw them all and buff the team.', 'Short Dart'],
    ['Concealment', 'Move', 'Hold Attack after the 3rd or 4th attack: a strike that also dodges.'],
    ['Envenom', 'Buff', 'Skink’s own +1% DMG per dart collected, up to 12, for 16 seconds.'],
  ],
  susan: [
    ['Single Delivery', 'Meter', 'Refills by itself in 6 seconds. When it’s full, tap the Skill.'],
    ['Multi-Line Delivery', 'Charge', 'Up to 2, from the Skill or a gold swap. When it’s full, hold the Skill for the arrow rain.'],
    ['Joint Delivery', 'Charge', 'One, from the arrow rain. With it, hold Attack for the arrow that pulls enemies.'],
    ['Hidden-Pattern Missive', 'Move', 'Hold Skill: the arrow rain.'],
    ['Special Delivery', 'Mode', 'After her 4th attack: one free Skill.'],
    ['Silvered Missive', 'Move', 'Hold Attack with Joint Delivery: the arrow that pulls enemies.'],
    ['Route Planning', 'Buff', 'Her own +12% DMG for 5 seconds after pulling enemies.'],
  ],
  bunsen: [
    ['Tainted Fluid', 'Meter', 'When it’s full, the Skill becomes the pull.'],
    ['Cleaning Fluid', 'Meter', 'Builds Tainted Fluid.'],
    ['Tainted Stains', 'Zone', 'Left on the ground. Hurts enemies over time.'],
    ['Reverse Flush', 'Move', 'The Skill at full Tainted Fluid: pulls enemies together.'],
  ],
};

// [button, when, what happens]
const OVERDRIVE = [
  ['Attack', 'right after the 3rd Skill shot', 'becomes a Charged Attack'],
  ['Hold Skill', 'Overdrive is full', 'fires the big shot'],
  ['Hold Skill', 'Overdrive isn’t full', 'there’s no big shot yet: keep tapping Skill'],
];
export const CHANGES = {
  munin: OVERDRIVE,
  hugin: OVERDRIVE,
  cinderella: [
    ['Skill', 'during the 12 seconds', 'leaps back and fires a barrage'],
    ['Skill', 'any other time', 'sprays shots; needs 25 Vengeful Flame'],
    ['Hold Attack', 'Overheat is full', 'her strongest hit'],
  ],
  'red-rose': [
    ['Hold Attack', 'within 10 seconds of the Skill', 'plants roses and buffs the team'],
    ['Hold Attack', 'any other time', 'a normal Charged Attack that gives 3 Petals'],
  ],
  'cynthia-ii': [
    ['Skill', 'Fluffiness is full', 'one big leap that buffs the team'],
    ['Skill', 'Fluffiness isn’t full', 'timed bounces that fill it: press again when the pointer is in the bright zone'],
    ['Hold Attack', 'Sweetness is full', 'throws the candy bomb'],
    ['Hold Attack', 'Sweetness isn’t full', 'no bomb: do Attack up to the rolling 4th hit to fill it'],
  ],
  rex: [
    ['Skill', 'Volt Charge isn’t full', 'a truncheon attack that costs 60 Rage and gives one charge'],
    ['Skill', 'Volt Charge is full', 'the lightning, at no Rage cost'],
  ],
  tinsley: [
    ['Attack', 'after the Skill', 'fires the loaded rounds instead of swinging the axe'],
    ['Skill', 'no rounds loaded', 'no cannon: attack to load one first'],
  ],
  morgane: [
    ['Hold Attack', 'the enemy has 10 Torment', 'sets it off and buffs the team'],
    ['Hold Attack', 'less than 10', 'a normal hit, no buff'],
  ],
  alf: [
    ['Hold Attack', 'six Special Ammo', 'the big blast'],
    ['Skill', 'no Reserve Ammo left', 'a headbutt instead of a shot'],
  ],
  argos: [
    ['Skill', '1 to 5 bubbles', 'a plain shot'],
    ['Skill', '6 bubbles', 'enemy takes +5% Glacies DMG'],
    ['Skill', '6 bubbles after the Ultimate', 'enemy takes +10% Glacies DMG'],
  ],
  bentham: [
    ['Hold Attack', 'no circle yet', 'opens the circle'],
    ['Hold Attack', 'inside the circle', 'a kick combo that spends Assets for extra hits'],
  ],
  'captain-kaboom': [
    ['Hold Attack', 'with full Pressure', 'spins up to the strongest finish'],
    ['Hold Attack', 'with little Pressure', 'stops early at a weaker one'],
  ],
  cordelia: [
    ['Hold Attack', '80 Chainsaw Speed or more', 'two slashes, then the saw flies out'],
    ['Hold Attack', '40 to 79', 'one slash, no throw'],
    ['Skill', 'while riding', 'press it again (or Attack) to jump off with a finishing strike'],
  ],
  feys: [
    ['Attack', 'after the Skill', 'shoots; hold it to shoot faster'],
    ['Attack', 'Snooze is full', 'the slam that shields the team'],
  ],
  firtho: [
    ['Skill', 'tapped', 'a quick hit: no healing, no buff'],
    ['Skill', 'held', 'heals and buffs the team'],
  ],
  grimm: [
    ['Skill', '1st press', 'a normal photo'],
    ['Skill', 'again within 10 seconds', 'the enemy takes +10% Fulmen DMG'],
    ['Hold Attack', 'three Camera Batteries', 'an aimed shot: let go when the rings line up'],
  ],
  gucia: [
    ['Hold Attack', 'Research Findings are full', 'gives 150 Zeal'],
    ['Hold Skill', 'Zeal is full', 'sends the fireflies'],
  ],
  lorin: [
    ['Skill', 'Street Smarts are full', 'the uppercut'],
    ['Hold Skill', 'two Combat Instinct', 'the big punch'],
  ],
  skink: [
    ['Skill', 'tapped', 'throws one dart, no buff'],
    ['Hold Skill', 'six darts', 'throws them all and buffs the team'],
  ],
  susan: [
    ['Skill', 'tapped, Single Delivery is full', 'a quick shot'],
    ['Hold Skill', 'Multi-Line Delivery is full', 'arrow rain'],
    ['Hold Attack', 'with Joint Delivery', 'an arrow that pulls enemies'],
  ],
};
