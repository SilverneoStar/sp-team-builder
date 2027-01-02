// Psyche advice: what the next copy of a character does, who on your account
// can use it, and whether another character already brings the same buff.
import { CHARACTER_BY_ID } from '../data/game.js';
import { PSYCHE_VALUE } from '../data/psycheValue.js';
import { buildOf } from './myBuilds.js';

export const nodesOf = (id) => PSYCHE_VALUE[id] ?? [];
export const nodeAt = (id, p) => nodesOf(id)[p - 1] ?? null;
const isDealer = (c) => ['Striker', 'Breaker'].includes(c?.role?.function);

/** Can this character put a team buff to use? Style and Attribute buffs only help matching damage. */
export function canUse(c, node) {
  if (!isDealer(c)) return false;
  if (node.fits?.style) return c.role.prefix === node.fits.style || c.role.prefix === 'Hybrid';
  if (node.fits?.attr) return c.attribute === node.fits.attr;
  return true;
}

/** Highest Psyche known for a character: the collection, or a saved build. */
export const psycheOf = (id, collection) => Math.max(collection?.chars?.[id]?.psyche ?? 0, buildOf(id)?.psyche ?? 0);

export const buffText = (n) =>
  n.amt == null
    ? n.buff
    : `${n.buff === 'Resonance RES Penetration' || /cut|taken|ignored/.test(n.buff) ? '' : '+'}${n.amt}% ${n.buff}`;
const single = (id) => (id === 'hugin' ? 'munin' : id);

/** The same named team buff on other characters: [{ c, p, amt }], strongest first. */
export function sameBuff(id, p) {
  const n = nodeAt(id, p);
  if (!n?.team || n.fits?.style !== 'Resonance') return []; // general ATK and DMG buffs are everywhere; only the rare ones are worth comparing
  const out = [];
  for (const [o, nodes] of Object.entries(PSYCHE_VALUE)) {
    if (single(o) === single(id)) continue;
    nodes.forEach((x, i) => x.team && x.buff === n.buff && out.push({ c: CHARACTER_BY_ID[o], p: i + 1, amt: x.amt }));
  }
  return out.sort((a, b) => b.amt - a.amt);
}

/** Next node that is worth stopping at, from psyche p: { p, node, copies } or null. */
export function nextStop(id, p) {
  const nodes = nodesOf(id);
  for (let i = p; i < nodes.length; i++)
    if (nodes[i].grade === 'key') return { p: i + 1, node: nodes[i], copies: i + 1 - p };
  return null;
}

/** Value of the next copy for this account: { score, why, grade, node, p }. owned: character objects. */
export function nextCopy(c, p, owned, collection) {
  const node = nodeAt(c.id, p + 1);
  const effect = c.psyche?.[p]?.effect;
  if (!node) return null;
  const why = [`P${p + 1}: ${effect}`];
  let score = { key: 5, good: 2, comfort: 1, minor: 0 }[node.grade];
  if (node.team) {
    const users = owned.filter((o) => o.id !== c.id && o.id !== 'hugin' && canUse(o, node));
    if (users.length) {
      if (node.grade !== 'minor') score += 2;
      why.push(
        `Helps the whole team; useful for your ${users.map((u) => (u.isDetective ? 'Detective' : u.name)).join(', ')}.`,
      );
    } else {
      score = Math.min(score, 1);
      why.push(
        `Only ${node.fits?.style ?? node.fits?.attr ?? 'other'} damage dealers use this, and you have none marked.`,
      );
    }
  } else if (node.grade === 'key' || node.grade === 'good')
    why.push(`Only raises ${c.name}’s own damage, so it pays off if you play ${c.name} a lot.`);
  const have = sameBuff(c.id, p + 1).filter(
    (s) => owned.some((o) => o.id === s.c.id) && psycheOf(s.c.id, collection) >= s.p,
  );
  if (have.length) {
    const top = have[0];
    score -= 2;
    why.push(
      node.amt > top.amt
        ? `Same buff as your ${top.c.name} P${top.p} (+${top.amt}%), but stronger (+${node.amt}%): an upgrade more than something new.`
        : `Your ${top.c.name} P${top.p} already gives this buff at +${top.amt}%, so you gain less.`,
    );
  }
  if (node.grade === 'minor' || node.grade === 'comfort') {
    const s = nextStop(c.id, p);
    if (s) why.push(`The next big one is P${s.p}, ${s.copies} copies away.`);
  }
  return { score: Math.max(0, score), why, grade: node.grade, node, p: p + 1 };
}

/** Team buffs that a team's Psyche levels switch on: [{ c, p, node }]. */
export const activeTeamNodes = (c, psyche) =>
  nodesOf(c?.id)
    .map((node, i) => ({ c, p: i + 1, node }))
    .filter((x) => x.node.team && x.p <= psyche);

// The Detective is never on a banner: their nodes take Munin's or Hugin's Trait, which main
// quests give. Version 1.0 has two of them, so P2 is as far as the known sources go.
export const STORY_TRAITS = ['All Aboard', 'Epilogue'];
export const traitName = (c) => `${c.name}’s Trait`;
