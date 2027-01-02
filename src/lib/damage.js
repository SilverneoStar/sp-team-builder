// Damage by the community formula ("Silver Palace Data Mechanics"), checked
// against its worked examples. Percentages come in as whole numbers.
//
// A hit:       ATK × DEF factor × multiplier × (1 + DMG Bonus) × (1 + DMG Amp)
//              × (1 + penetration − RES) × (1 + CRIT DMG on a CRIT + Break) × (1 + Final DMG)
// Resonance:   the same without DEF, CRIT, Break and move bonuses, × its own RES part
//              × its own CRIT. It goes off each time the enemy's bar fills.
import { ENEMIES, RESONANCE } from '../data/moves.js';
const p = (x) => (x || 0) / 100;

function hit({
  atk,
  mult,
  bonus = 0,
  amp = 0,
  critDmg = 0,
  level = 80,
  def = 950,
  res = 10,
  defIgnore = 0,
  pen = 0,
  nonBreak = 0,
  final = 0,
}) {
  const self = level * 10 + 200;
  const base =
    atk *
    (self / (self + def * (1 - Math.min(1, p(defIgnore))))) *
    p(mult) *
    (1 + p(bonus)) *
    (1 + p(amp)) *
    (1 + p(pen) - p(res)) *
    (1 + p(final));
  return { plain: base * (1 + nonBreak), crit: base * (1 + p(critDmg) + nonBreak) };
}

/**
 * How much Resonance CRITs add on average. A CRIT rolls ×2 to ×5 or more; with the
 * published odds the average CRIT comes out at exactly 2 + the CRIT Multiplier.
 */
const resoCrit = (rate, multi) => 1 + Math.min(1, Math.max(0, p(rate))) * (1 + p(multi));

function resonance({
  atk,
  attribute,
  bonus = 0,
  amp = 0,
  res = 10,
  pen = 0,
  resoRes = 50,
  resoPen = 0,
  rate = 5,
  multi = 50,
  times = 1,
  final = 0,
}) {
  return (
    atk *
    p(RESONANCE[attribute]) *
    times *
    (1 + p(bonus)) *
    (1 + p(amp)) *
    (1 + p(pen) - p(res)) *
    Math.max(0, 1 + (p(resoPen) - p(resoRes)) / 2) *
    (1 + p(final)) *
    resoCrit(rate, multi)
  );
}

/** A whole combo with your stats, buffs and copies: average damage, CRITs included. */
export function simulate(kit, stats, buffs, counts, { psyche = 0, enemy = 'usual', stunned = false, final = 0 } = {}) {
  const e = ENEMIES[enemy] ?? ENEMIES.usual;
  const nodes = (kit.psyche ?? []).slice(0, psyche);
  const parts = [kit.always ?? {}, ...nodes, ...buffs];
  const sum = (k) => parts.reduce((n, b) => n + (typeof b[k] === 'number' ? b[k] : 0), 0);
  const on = (k, id) => nodes.reduce((n, b) => n + (b[k]?.[id] || 0) + (k === 'final' ? b.final?.all || 0 : 0), 0);
  const stat = (k) => (stats[k] || 0) + sum(k);
  const team = buffs.reduce((n, b) => n + (b.dmg?.[0] === kit.attribute ? b.dmg[1] : 0), 0);
  const shared = (stats.dmg || 0) + sum('dmg') + sum('taken') + team;
  const base = kit.atk + stats.motiveAtk;
  const atkWith = (own) => stats.atk + base * p(sum('atk') + (own ? kit.own?.atk || 0 : 0));
  const amp = sum('amp');
  const pen = sum('pen');
  const rate = Math.min(100, stat('critRate'));
  const nonBreak = stunned ? 0 : p(stat('breakDmg')) * (kit.brk || 0);
  let points = 0;
  let weighted = 0;
  const rows = kit.moves.map(([id, press, does, m, kind, n, { own = false, unit } = {}]) => {
    const mult = m + on('extra', id);
    const atk = atkWith(own);
    const { plain, crit } = hit({
      atk,
      mult,
      bonus: shared + stat(kind) + on('on', id),
      amp,
      critDmg: stat('critDmg'),
      def: e.def,
      res: e.res,
      pen,
      defIgnore: sum('defIgnore') + on('defIgnoreOn', id) + (own ? sum('defIgnoreOwn') : 0),
      nonBreak,
      final: on('final', id) + final,
    });
    const count = counts[id] ?? n;
    const average = plain + (crit - plain) * p(rate);
    const built = mult * kit.reso * count * (1 + p(stat('resoEff')));
    points += built;
    weighted += built * atk;
    return { id, press, does, mult, kind, unit, count, plain, crit, average, total: average * count };
  });
  const direct = rows.reduce((n, r) => n + r.total, 0);
  const times = points / e.bar;
  const one = points
    ? resonance({
        atk: weighted / points,
        attribute: kit.attribute,
        bonus: shared,
        amp,
        res: e.res,
        pen,
        resoRes: e.resoRes,
        resoPen: stat('resoPen'),
        rate: stat('resoCrit'),
        multi: stat('resoMult'),
        times: kit.resoTimes,
        final,
      })
    : 0;
  return { rows, reso: { times, one, total: times * one }, total: direct + times * one };
}
