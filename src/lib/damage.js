// Direct damage, by the community formula ("Silver Palace Data Mechanics" v3.0,
// as explained by hakugincalc.com):
//   ATK × DEF factor × multiplier × (1 + DMG Bonus) × (1 + DMG Amp)
//       × (1 + penetration − RES) × (1 + CRIT DMG on a CRIT, + Break bonus)
// Percentages come in as whole numbers.
export const ENEMY = { def: 950, res: 10 }; // the Thought Experiment target
const p = (x) => (x || 0) / 100;

export function hit({ atk, mult, bonus = 0, amp = 0, critDmg = 0, level = 80, def = ENEMY.def, res = ENEMY.res, defIgnore = 0, pen = 0, nonBreak = 0 }) {
  const self = level * 10 + 200;
  const base = atk * (self / (self + def * (1 - p(defIgnore)))) * p(mult) * (1 + p(bonus)) * (1 + p(amp)) * (1 + p(pen) - p(res));
  return { plain: base * (1 + nonBreak), crit: base * (1 + p(critDmg) + nonBreak) };
}

/** Every move of a combo with your stats and buffs: average damage, with CRITs. */
export function simulate(kit, stats, buffs, counts) {
  const sum = (k) => buffs.reduce((n, b) => n + (b[k] || 0), 0);
  const amp = sum('amp');
  const critDmg = stats.critDmg + sum('critDmg');
  const rate = Math.min(100, Math.max(0, stats.critRate));
  const shared = stats.dmg + sum('taken') + buffs.reduce((n, b) => n + (b.dmg?.[0] === kit.attribute ? b.dmg[1] : 0), 0);
  const base = kit.atk + stats.motiveAtk;
  const rows = kit.moves.map(([id, press, does, mult, kind, n, own = false, unit]) => {
    const atk = stats.atk + base * p(sum('atk') + (own ? kit.ownAtk || 0 : 0));
    const { plain, crit } = hit({ atk, mult, bonus: shared + (stats[kind] || 0), amp, critDmg });
    const count = counts[id] ?? n;
    const average = plain + (crit - plain) * p(rate);
    return { id, press, does, mult, kind, unit, count, plain, crit, average, total: average * count };
  });
  return { rows, total: rows.reduce((n, r) => n + r.total, 0) };
}
