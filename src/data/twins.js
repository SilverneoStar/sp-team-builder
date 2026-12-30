// The Detective's two versions share stats, skills and Psyches, but most of
// their damage values differ. Values at skill Lv. 20: [attack, Hugin, Munin].
export const TWINS = {
  level: 20,
  checked: '30 Dec 2026',
  rows: [
    ['Basic hit 1', 117.2, 85.95],
    ['Basic hit 2', 136.74, 109.4],
    ['Basic hit 3', 148.46, 125.02],
    ['Basic hit 4', 58.6, 218.79],
    ['Basic hit 5', 507.87, 328.17],
    ['Charged Attack', 390.69, 468.81],
    ['Dodge Counter', 304.74, 312.54],
    ['Parry Counter', 121.11, 117.2],
    ['Pursuit Attack', 187.52, 156.27],
    ['Execution', 1372.09, 1477.13],
    ['Skill, shot 1', 109.39, 120.33],
    ['Skill, shot 2', 196.9, 213.31],
    ['Hold Skill', 872.04, 837.51],
    ['Ultimate', 1901.08, 2109.38],
    ['Tactical Assault', 552.42, 672.72],
  ],
  tips: [
    ['Munin', 'Her Ultimate, Charged Attack and Tactical Assault hit harder, so stay on the Skill and Charged Attack loop.'],
    ['Hugin', 'His five-hit Basic Attack string deals about 12% more, but part of the last hit lands late. To save time, press Skill as soon as its first part connects. Let it finish when you only want Ammunition.'],
  ],
};
