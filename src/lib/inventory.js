// The Inventory page: what you own, who you are farming for, and what is left.
// A material's id is its picture name in public/items; Ounce is 'ounce'.
//   have:  { [materialId]: amount }
//   plans: { [charId]: { from, to, methods: [4 levels], methodsTo, passive, nodes, motive: 0|4|5, mFrom, mTo } }
import { useEffect, useState } from 'react';
import { CHARACTER_BY_ID } from '../data/game.js';
import { BOSS, CONCENTRATE, DROPS, GATHER, STAGE, WHO } from '../data/farming.js';
import {
  BOOKMARKS,
  BOOKS,
  BREAKS,
  CHAR_EXP,
  CRAFT,
  METHOD_STEPS,
  MOTIVE_BREAKS,
  MOTIVE_EXP,
  NODES,
  PASSIVE,
  STAND_INS,
  stopLevel,
} from '../data/upgradeCosts.js';
import { load, save } from './storage.js';

const TIERS = ['instinct', 'insight', 'gauntlet', 'legacy'];
const DROP_TIERS = ['drop2', 'drop3', 'drop4', 'drop'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** Every material as cards: a ladder (tiers craft upwards), an EXP group, or single items. */
const GROUPS = [
  {
    id: 'char-exp',
    kind: 'exp',
    name: 'Character EXP',
    from: 'Daily Routine: Combat Training',
    best: 'Volume IV',
    worth: BOOKS,
    items: ['I', 'II', 'III', 'IV'].map((v, i) => ({
      id: `science-${v.toLowerCase()}`,
      label: `Volume ${v}`,
      name: `The Science of All Things: Volume ${v}`,
      stars: i + 2,
    })),
  },
  {
    id: 'motive-exp',
    kind: 'exp',
    name: 'Motive EXP',
    from: 'Daily Routine: Motive Analysis · Mind Shard Exchange',
    best: 'Crystal Bookmark',
    worth: BOOKMARKS,
    items: [
      ['paper', 'of Conspiracy'],
      ['steel', 'of Deceit'],
      ['gold', 'of Simulation'],
      ['crystal', 'of Provenance'],
    ].map(([k, of], i) => ({ id: `${k}-bookmark`, label: cap(k), name: `${cap(k)} Bookmark ${of}`, stars: i + 2 })),
  },
  ...Object.entries(STAGE).map(([identity, stage]) => ({
    id: `crystal-${identity}`,
    kind: 'ladder',
    name: `${identity}'s crystals`,
    from: `${stage} stage`,
    items: TIERS.map((t, i) => ({
      id: `${t}-${identity.toLowerCase()}`,
      label: cap(t),
      name: `${identity}'s ${cap(t)}`,
      stars: i + 2,
    })),
  })),
  ...Object.entries(CONCENTRATE).map(([attr, n]) => ({
    id: `conc-${attr}`,
    kind: 'ladder',
    name: `${n} Concentrate`,
    from: `Potential Exploration: ${attr}`,
    items: [
      ['basic', 'Basic'],
      ['filtered', 'Filtered'],
      ['concentrate', 'Rectified'],
    ].map(([k, l], i) => ({ id: `${k}-${attr.toLowerCase()}`, label: l, name: `${l} ${n} Concentrate`, stars: i + 2 })),
  })),
  ...Object.entries(DROPS).map(([k, d]) => ({
    id: `drop-${k}`,
    kind: 'ladder',
    name: d.name,
    from: `${d.from} · Curio Exchange`,
    items: d.tiers.map((t, i) => ({ id: `${DROP_TIERS[i]}-${k}`, label: t, name: `${t} ${d.name}`, stars: i + 2 })),
  })),
  {
    id: 'gathered',
    kind: 'single',
    name: 'Gathered materials',
    from: 'Around the city · Curio Exchange',
    items: Object.entries(GATHER).map(([k, n]) => ({ id: `gather-${k}`, label: n, name: n, stars: 1 })),
  },
  {
    id: 'boss',
    kind: 'single',
    name: 'Weekly bosses',
    from: 'Case Review',
    items: Object.values(BOSS).map((b) => ({ id: b.icon, label: b.name, name: b.name, stars: 5 })),
  },
  // Drops of characters who aren't out yet; amounts are the same for everyone.
  {
    id: 'tba-drop',
    kind: 'single',
    tba: true,
    name: 'Enemy drops, names to come',
    from: 'The amounts are the same for everyone',
    items: DROP_TIERS.map((t, i) => ({
      id: `${t}-tba`,
      label: `${i + 2}★ enemy drop`,
      name: `${i + 2}★ enemy drop`,
      stars: i + 2,
    })),
  },
  {
    id: 'tba',
    kind: 'single',
    tba: true,
    name: 'Other drops, names to come',
    from: 'The amounts are the same for everyone',
    items: [
      ['gather-tba', 'Gathered material', 1],
      ['tba-boss', 'Weekly boss drop', 5],
    ].map(([id, name, stars]) => ({ id, label: name, name, stars })),
  },
  {
    id: 'stand-ins',
    kind: 'stand',
    name: 'Stand-ins',
    from: 'City Roaming',
    items: [
      ['narrative-threads', 'Threads of the Narrative', 'for crystals'],
      ['polymerised-solution', 'Standard Polymerised Solution', 'for Concentrates'],
    ].map(([id, name, does]) => ({ id, label: name, name, does, stars: 4 })),
  },
  {
    id: 'rare',
    kind: 'single',
    name: 'Exchange items',
    from: 'Curio Exchange',
    items: [
      ['twin-argent-strands', 'Twin Argent Strands', 5],
      ['gold-key', 'Gold Key of Enlightenment', 5],
      ['silver-key', 'Silver Key of Perception', 4],
    ].map(([id, name, stars]) => ({ id, label: name, name, stars })),
  },
];

export const canPlan = (id) => !!WHO[id];
export const newPlan = () => ({
  from: 0,
  to: 13,
  methods: [1, 1, 1, 1],
  methodsTo: 10,
  passive: false,
  nodes: 0,
  motive: 0,
  mFrom: 0,
  mTo: 14,
});

/** What one plan still costs: { [materialId]: amount, ounce, charExp, motiveExp } */
export function planCost(id, plan) {
  const p = { ...newPlan(), ...plan };
  const c = CHARACTER_BY_ID[id];
  const [gather, drop, boss] = WHO[id];
  const attr = c.attribute.toLowerCase();
  const who = c.identity.toLowerCase();
  const need = {};
  const add = (k, n) => n && (need[k] = (need[k] ?? 0) + n);
  const study = ([tier, n, b, strands, ounce]) => {
    add(`${TIERS[tier]}-${who}`, n);
    add(boss ? BOSS[boss].icon : 'tba-boss', b);
    add('twin-argent-strands', strands);
    add('ounce', ounce);
  };
  // Even stops lead to a cap (EXP); odd ones to the break at that cap.
  for (let i = p.from; i < p.to; i++) {
    const k = i >> 1;
    if (i % 2 === 0) add('charExp', CHAR_EXP[k][0]), add('ounce', CHAR_EXP[k][1]);
    else {
      const b = BREAKS[k];
      add(`concentrate-${attr}`, b.conc);
      add(`gather-${gather ?? 'tba'}`, b.gather);
      add(`${DROP_TIERS[b.drop[0]]}-${drop ?? 'tba'}`, b.drop[1]);
      add('ounce', b.ounce);
    }
  }
  for (const lv of p.methods) METHOD_STEPS.slice(lv - 1, Math.max(lv, p.methodsTo) - 1).forEach(study);
  if (!p.passive) study(PASSIVE);
  const reach = stopLevel(Math.max(p.from, p.to));
  NODES.slice(p.nodes)
    .filter(([lv]) => lv <= reach)
    .forEach(([, ...cost]) => study(cost));
  if (p.motive) {
    for (let i = p.mFrom; i < p.mTo; i++) {
      const k = i >> 1;
      if (i % 2 === 0) add('motiveExp', MOTIVE_EXP[p.motive][k][0]), add('ounce', MOTIVE_EXP[p.motive][k][1]);
      else if (i === 13) add(p.motive === 5 ? 'gold-key' : 'silver-key', 1);
      else {
        const [tier, n, ounce] = MOTIVE_BREAKS[p.motive][k];
        add(`${TIERS[tier]}-${who}`, n);
        add('ounce', ounce);
      }
    }
  }
  return need;
}

export function totalNeed(plans) {
  const sum = {};
  for (const [id, p] of Object.entries(plans))
    if (canPlan(id)) for (const [k, n] of Object.entries(planCost(id, p))) sum[k] = (sum[k] ?? 0) + n;
  return sum;
}

/** One card's numbers: each item's need, have, crafted-in amount and what is left. */
function groupLeft(g, need, have, craft) {
  if (g.kind === 'exp') {
    const want = need[g.id === 'char-exp' ? 'charExp' : 'motiveExp'] ?? 0;
    const got = g.items.reduce((t, it) => t + (have[it.id] ?? 0) * g.worth[it.id], 0);
    const left = Math.max(0, want - got);
    return { want, got, left, items: Math.ceil(left / g.worth[g.items[3].id]), done: left === 0 };
  }
  let carry = 0;
  const rows = g.items.map((it) => {
    const want = need[it.id] ?? 0;
    const own = have[it.id] ?? 0;
    const crafted = Math.min(carry, Math.max(0, want - own));
    const spare = own + carry - want;
    carry = g.kind === 'ladder' && craft && spare > 0 ? Math.floor(spare / CRAFT) : 0;
    return { ...it, want, own, crafted, left: Math.max(0, want - own - crafted) };
  });
  return { rows, want: rows.reduce((t, r) => t + r.want, 0), done: rows.every((r) => !r.left) };
}

/**
 * Every card with its numbers. After your own items and crafting, stand-ins
 * fill what is still missing, lowest tier first so the most cards get finished.
 */
export function allCards(need, have, craft) {
  const cards = GROUPS.map((g) => ({ g, r: groupLeft(g, need, have, craft) }));
  const used = {};
  for (const s of STAND_INS) {
    let pool = have[s.id] ?? 0;
    const mine = cards.filter((x) => x.g.id.startsWith(s.for));
    s.rates.forEach((rate, tier) => {
      if (!rate) return;
      for (const { r } of mine) {
        const row = r.rows[tier];
        const n = Math.min(row.left, Math.floor(pool / rate));
        row.filled = n;
        row.left -= n;
        pool -= n * rate;
      }
    });
    mine.forEach(({ r }) => (r.done = r.rows.every((x) => !x.left)));
    used[s.id] = (have[s.id] ?? 0) - pool;
  }
  return { cards, used };
}

// ---- saved in this browser, shared by the Inventory page and the Farming tab
const subs = new Set();
let state = { have: {}, plans: {}, craft: true, ...load('inventory', {}) };
const set = (patch) => {
  state = { ...state, ...patch };
  save('inventory', state);
  subs.forEach((f) => f());
};
export function useInventory() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => subs.delete(f);
  }, []);
  return state;
}
export const setHave = (id, n) => {
  const { [id]: _, ...rest } = state.have;
  set({ have: n ? { ...rest, [id]: n } : rest });
};
export const setPlan = (id, patch) =>
  set({ plans: { ...state.plans, [id]: { ...newPlan(), ...state.plans[id], ...patch } } });
export const removePlan = (id) => {
  const { [id]: _, ...rest } = state.plans;
  set({ plans: rest });
};
export const setCraft = (craft) => set({ craft });
export const clearHave = () => set({ have: {} });
