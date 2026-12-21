// Team synergy: a 0–100 score with plain-language checks, and teammate
// suggestions for one character. It reads only the tags (Attribute, combat
// style, Identity) and the suggested teams, so it is a rule of thumb, not a
// damage simulation.
import { CHARACTER_BY_ID, PLAYABLE } from '../data/game.js';
import { PRESETS } from '../data/presets.js';

const fn = (c) => c?.role?.function;
const pre = (c) => c?.role?.prefix;
const base = (id) => (id === 'hugin' ? 'munin' : id);

/** How often two characters appear together in suggested teams. */
function pairCount(a, b) {
  const [x, y] = [base(a), base(b)];
  return PRESETS.filter((p) => p.members.includes(x) && p.members.includes(y)).length;
}

/** The team's main damage dealer: the on-field Striker, else the first Striker, else the first member. */
export function carryOf(members, onField = 0) {
  if (fn(members[onField]) === 'Striker') return members[onField];
  return members.find((c) => fn(c) === 'Striker') ?? members.find(Boolean) ?? null;
}

/**
 * Score a team. members: array of character objects or null.
 * Returns { score, grade, checks: [{ ok, warn?, text }] }.
 */
export function teamSynergy(members, onField = 0) {
  const ms = members.filter(Boolean);
  if (!ms.length) return { score: 0, grade: '–', checks: [] };
  const carry = carryOf(members, onField);
  const checks = [];
  let score = 0;

  const count = (f) => ms.filter((c) => fn(c) === f).length;
  const strikers = count('Striker');
  if (strikers === 1) (score += 20), checks.push({ ok: true, text: `${carry.name} is the one main damage dealer.` });
  else if (strikers === 2) (score += 14), checks.push({ ok: true, text: 'Two Strikers: fine, but only one is on the field at a time.' });
  else if (strikers > 2) (score += 6), checks.push({ ok: false, warn: true, text: `${strikers} Strikers: the others mostly sit idle, so swap one for a Support or Breaker.` });
  else checks.push({ ok: false, text: 'No Striker: the team lacks a main damage dealer.' });

  const lead = members[onField];
  if (lead && carry && lead !== carry && fn(carry) === 'Striker')
    checks.push({ ok: false, warn: true, text: `${lead.name} is set on field, but ${carry.name} is the main damage dealer: put ${carry.name} on field.` });

  if (count('Breaker')) (score += 15), checks.push({ ok: true, text: 'A Breaker builds Stun for Executes.' });
  else checks.push({ ok: false, text: 'No Breaker: Stun builds slowly, so Executes come later.' });

  if (count('Healer') || ms.some((c) => c.id === 'gratia' || c.id === 'feys'))
    (score += 15), checks.push({ ok: true, text: 'A Healer keeps the team standing.' });
  else checks.push({ ok: false, text: 'No Healer: harder fights may need heals or shields.' });

  // Supports that lean the same way as the carry (Skill with Skill, Resonance with Resonance; Universal fits any).
  const supports = ms.filter((c) => fn(c) === 'Support');
  if (supports.length && carry) {
    const fit = supports.filter((s) => pre(s) === 'Universal' || pre(s) === pre(carry));
    if (fit.length) (score += 20), checks.push({ ok: true, text: `${fit.map((s) => s.name).join(' and ')} support ${carry.name}'s ${pre(carry)} damage.` });
    else (score += 8), checks.push({ ok: false, warn: true, text: `The Support leans ${pre(supports[0])}, but ${carry.name} deals ${pre(carry)} damage.` });
  } else if (carry) checks.push({ ok: false, text: 'No Support: buffs would raise the damage.' });

  // Shared Attribute with the carry: many buffs raise one Attribute's DMG.
  if (carry?.attribute) {
    const same = ms.filter((c) => c !== carry && c.attribute === carry.attribute).length;
    score += Math.min(15, same * 7.5);
    checks.push(
      same
        ? { ok: true, text: `${same} teammate${same > 1 ? 's share' : ' shares'} ${carry.name}'s ${carry.attribute} Attribute, so Attribute buffs count twice.` }
        : { ok: false, warn: true, text: `Nobody shares ${carry.name}'s ${carry.attribute} Attribute; Attribute DMG buffs from teammates won't line up.` },
    );
  }

  // Seen together in the game's or guides' teams.
  if (carry) {
    const pairs = ms.filter((c) => c !== carry && pairCount(carry.id, c.id) > 0).length;
    score += Math.min(15, pairs * 5);
    if (pairs) checks.push({ ok: true, text: `${pairs} teammate${pairs > 1 ? 's appear' : ' appears'} with ${carry.name} in suggested teams.` });
  }

  if (ms.length < 4) checks.push({ ok: false, text: `${4 - ms.length} slot${ms.length === 3 ? '' : 's'} still open.` });
  score = Math.round(score * (ms.length / 4) ** 0.5);
  const grade = score >= 85 ? 'S' : score >= 70 ? 'A' : score >= 55 ? 'B' : score >= 40 ? 'C' : 'D';
  return { score, grade, checks };
}

/** Teammate suggestions for one character, best first: [{ c, score, why: [] }]. */
export function teammatesFor(c, limit = 8) {
  return PLAYABLE.filter((o) => o.id !== c.id && !(c.isDetective && o.isDetective))
    .map((o) => {
      let s = 0;
      const why = [];
      const n = pairCount(c.id, o.id);
      if (n) (s += 4 * n), why.push(`in ${n} suggested team${n > 1 ? 's' : ''}`);
      if (o.attribute && o.attribute === c.attribute) (s += 3), why.push(`same Attribute (${o.attribute})`);
      if (fn(c) === 'Striker') {
        if (fn(o) === 'Support' && (pre(o) === 'Universal' || pre(o) === pre(c))) (s += 4), why.push(`${o.role.label} fits ${pre(c)} damage`);
        if (fn(o) === 'Breaker') (s += 2), why.push('Breaker for Stun');
        if (fn(o) === 'Healer') (s += 2), why.push('keeps the team alive');
        if (fn(o) === 'Striker') s -= 3;
      } else if (fn(o) === 'Striker') {
        if (fn(c) === 'Support' && (pre(c) === 'Universal' || pre(c) === pre(o))) (s += 4), why.push(`${c.name} boosts ${pre(o)} damage`);
        else (s += 2), why.push('a damage dealer to support');
      }
      return { c: o, score: s, why };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.c.rarity ?? 0) - (a.c.rarity ?? 0))
    .slice(0, limit);
}

export const charOf = (id) => (id ? CHARACTER_BY_ID[id] ?? null : null);
