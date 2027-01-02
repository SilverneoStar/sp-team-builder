// Auto picks: suggests a weapon (Motive), Gear Set (Implement), Bonus Gear
// (Epiphany) and Team Boosts (Catalysts) from each character's tags.
// Each item's effect text is scored for its Attribute, combat role and
// Skill/Resonance lean; weapons must share the character's Identity so their
// skill works. These are suggestions to start from, not best-in-slot claims.
import { GUIDES } from '../data/guides.js';
import {
  ATTRIBUTES,
  CATALYSTS,
  CATALYST_BY_ID,
  EPIPHANIES,
  IMPLEMENTS,
  MOTIVES,
  MOTIVE_BY_ID,
  REACTOR,
} from '../data/game.js';
import { RECOMMENDED } from '../data/recommended.js';

const ATTR_NAMES = ATTRIBUTES.map((a) => a.name);

const ROLE_WORDS = {
  Striker: [/\bDMG\b/i, /\bCRIT\b/i, /\bATK\b/i, /Final DMG/i, /Execution/i],
  Breaker: [/Break/i, /Stun/i, /Exploit/i],
  Support: [/\bteam\b/i, /teammates/i, /allies/i, /other characters/i],
  Healer: [/heal/i, /shield/i, /\bHP\b/i, /Healing/i],
};

const KIT_WORDS = [
  'shield',
  'heal',
  'Break',
  'Charged Attack',
  'Basic Attack',
  'Tactical Assault',
  'Ultimate',
  'dodge',
  'parr',
  'Bleed',
  'Trauma',
  'Pursuit',
  'Max HP',
  'DEF',
];
const count = (text, re) => (text.match(re) || []).length;
const kitText = (c) =>
  [
    c.kitSummary,
    ...Object.values(c.methods ?? {}).map((m) => m.summary),
    ...(c.psyche ?? []).map((p) => p.effect),
  ].join(' ');

/** How well an item's text suits a character; higher is better. */
function score(text, c) {
  if (!text) return 0;
  let s = 0;
  if (c.attribute) s += 6 * Math.min(2, count(text, new RegExp(c.attribute, 'g')));
  for (const a of ATTR_NAMES) if (a !== c.attribute && text.includes(a)) s -= 3;
  for (const re of ROLE_WORDS[c.role.function] ?? []) if (re.test(text)) s += 2;
  // supports and healers gain little from pure self-damage lines
  if (['Support', 'Healer'].includes(c.role.function)) for (const re of ROLE_WORDS.Striker) if (re.test(text)) s -= 0.5;
  const skill = count(text, /\bSkill\b/g);
  const reso = count(text, /Resonance/g);
  if (c.role.prefix === 'Skill') s += 2 * Math.min(2, skill) - (reso && !skill ? 1.5 : 0);
  if (c.role.prefix === 'Resonance') s += 2 * Math.min(2, reso) - (skill && !reso ? 1.5 : 0);
  // words the character's own kit uses (shields, Break, Charged Attacks...)
  const kit = kitText(c);
  for (const w of KIT_WORDS)
    if (text.toLowerCase().includes(w.toLowerCase()) && kit.toLowerCase().includes(w.toLowerCase())) s += 1.5;
  return s;
}

const best = (items, rank) => items.map((it) => [rank(it), it]).sort((a, b) => b[0] - a[0])[0]?.[1];

/** True when the pick comes from the build guides rather than a tag-based guess. */
export const isGuidePick = (c) => !!RECOMMENDED[c?.id];
/** True when the guides only cover part of the gear. */
export const isPartialGuidePick = (c) =>
  !!RECOMMENDED[c?.id] && !(RECOMMENDED[c.id].motive && RECOMMENDED[c.id].impl && RECOMMENDED[c.id].epi);

export function autoGear(c) {
  if (!c?.identity) return {};
  // Guide picks first; a weapon is only kept if its Identity matches.
  const rec = RECOMMENDED[c.id];
  if (rec && MOTIVE_BY_ID[rec.motive]?.identity === c.identity && rec.impl && rec.epi)
    return { motive: rec.motive, impl: rec.impl, epi: rec.epi };
  // Partial guide picks (a character not out yet): use what the guides give, guess the rest.
  const guess = guessGear(c);
  if (rec)
    return {
      motive: MOTIVE_BY_ID[rec.motive]?.identity === c.identity ? rec.motive : guess.motive,
      impl: rec.impl || guess.impl,
      epi: rec.epi || guess.epi,
    };
  return guess;
}

function guessGear(c) {
  const motive = best(
    MOTIVES.filter((m) => m.identity === c.identity),
    (m) => score(m.effectSummary, c) + (m.rarity ?? 3) * 2.5,
  );
  const impl = best(IMPLEMENTS, (m) => score(m.bonus4pc, c));
  const epi = best(EPIPHANIES, (m) => score(`${m.effectSummary} ${m.mainStatMasterwork?.stat ?? ''}`, c));
  return { motive: motive?.id ?? '', impl: impl?.id ?? '', epi: epi?.id ?? '' };
}

const SETS = { Fulmen: 'Thundercall', Ignis: 'Scorch', Gravitas: 'Jovian' };
const byName = (n) => CATALYSTS.find((x) => x.name === n);

/**
 * Team Boosts for a whole team: the attribute's 3-piece set on the main
 * damage dealer (on field, or the first Striker), Asphaltnium (Trauma) on the
 * Healer, and a CRIT or Resonance boost on one more teammate, within the Reactor cap.
 * Returns an array of Catalyst id lists, one per slot.
 */
export function autoBoosts(members, onField) {
  const out = members.map(() => []);
  const used = new Set();
  const give = (i, cat) => {
    if (i < 0 || !cat || used.has(cat.id) || out[i].length >= REACTOR.maxCatalystsPerCharacter) return;
    out[i].push(cat.id);
    used.add(cat.id);
  };
  const idx = (pred) => members.findIndex((c, i) => c && pred(c, i));
  let carrier =
    members[onField] && members[onField].role.function !== 'Healer'
      ? onField
      : idx((c) => c.role.function === 'Striker');
  if (carrier < 0) carrier = idx(() => true);
  if (carrier < 0) return out;
  const main = members[carrier];
  // A guide's own Catalysts come first: its set on the main damage dealer, and
  // its support set on one teammate (a Support, or else the Healer).
  const guide = GUIDES[main.id]?.catalysts;
  if (guide) {
    guide.main.forEach((id) => give(carrier, CATALYST_BY_ID[id]));
    let helper = idx((c, i) => i !== carrier && c.role.function === 'Support');
    if (helper < 0) helper = idx((c, i) => i !== carrier && c.role.function === 'Healer');
    guide.support.forEach((id) => give(helper, CATALYST_BY_ID[id]));
    return out;
  }
  const set = SETS[main.attribute];
  if (set) CATALYSTS.filter((x) => x.type === main.attribute && x.category === set).forEach((x) => give(carrier, x));
  else ['Concentrated Nitric Acid', 'Asphaltnium', 'Fluorescent Uranium'].forEach((n) => give(carrier, byName(n)));

  const healer = idx((c) => c.role.function === 'Healer');
  give(healer, byName('Asphaltnium'));

  const second = idx((c, i) => i !== carrier && i !== healer && ['Striker', 'Breaker'].includes(c.role.function));
  if (second >= 0) {
    const crit = CATALYSTS.find(
      (x) => x.type === members[second].attribute && x.category === 'CRIT Bonus' && !used.has(x.id),
    );
    give(second, crit ?? byName('Concentrated Nitric Acid'));
  }
  return out;
}
