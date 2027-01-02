// Banner odds for the pull calculator and simulator. Rules from the game's
// rate pages as reported by guides (Dec 2026):
//   Limited character (Limited-Time Repertoire): 0.8% 5-star, half of it the
//     featured character; the featured one is guaranteed by the 100th pull
//     since the last one. Counter carries to the next banner.
//   Limited Motive (Limited-Time Monologue): 0.4% featured Motive, guaranteed
//     within 80 pulls.
//   Standard (Repertoire or Monologue): 0.8% 5-star, guaranteed within 80.
//   Every 10 pulls hold at least one 4-star or better.
// Soft pity, from Silver Studio's letter of 19 Dec 2026 (in place since launch):
//   the rate rises from the 66th pull on every banner, to 30% on the 99th
//   (limited character), 14.4% on the 79th (limited Motive) and 35.8% on the
//   79th (standard). The letter gives only those end points, so the steps in
//   between are ours: even steps for Motives and standard, which come out at the
//   official overall rates (1.5% and 1.8%), and a slower start for the limited
//   character (`curve`), fitted to the official 1.4%.
// One pull costs 160 Reactor Crystals or one Shot of the banner's type.
export const CRYSTALS_PER_PULL = 160;

export const BANNERS = {
  character: {
    label: 'Limited character',
    shot: 'Judgement Shots',
    featured: 0.004,
    other5: 0.004,
    hard: 100,
    top: 0.3,
    curve: 1.8,
    four: 0.06,
    limited: true,
    item: 'character',
  },
  motive: {
    label: 'Limited Motive',
    shot: 'Deduction Shots',
    featured: 0.004,
    other5: 0.004,
    hard: 80,
    top: 0.144,
    curve: 1,
    four: 0.06,
    limited: true,
    motive: true,
    item: 'Motive',
  },
  standard: {
    label: 'Standard character',
    shot: 'Standard Shots',
    featured: 0.008,
    other5: 0,
    hard: 80,
    top: 0.358,
    curve: 1,
    four: 0.06,
    item: '5-star character',
  },
  standardMotive: {
    label: 'Standard Motive',
    shot: 'Standard Shots',
    featured: 0.008,
    other5: 0,
    hard: 80,
    top: 0.358,
    curve: 1,
    four: 0.06,
    motive: true,
    item: '5-star Motive',
  },
};

// The Motive on each limited character's Limited-Time Monologue.
export const FEATURED_MOTIVE = { cinderella: 'the-burning-stone-mystery', 'red-rose': 'the-bloodbath-mystery' };

/** What a pull pays on top: Mind Shards, or Mind Grains for a 3-star. `copy` counts from 1. */
export function bonusFor(type, rarity, copy) {
  if (rarity === 3) return { grains: 15 };
  if (type === 'character' && copy > 7) return { shards: rarity === 5 ? 40 : 8 };
  return { shards: rarity === 5 ? 15 : 3 };
}

export const SOFT_FROM = 66;

/** Chance of the featured item on one pull after `k` pulls without it. */
function hit(b, k) {
  const n = k + 1;
  if (n >= b.hard) return 1;
  if (n < SOFT_FROM) return b.featured;
  return b.featured + (b.top - b.featured) * ((n - SOFT_FROM + 1) / (b.hard - SOFT_FROM)) ** b.curve;
}

/**
 * Probability of getting at least 1..maxCopies featured copies within `pulls`,
 * starting `pity` pulls into the counter. Returns an array p[c] for c = 1..max.
 */
export function chanceOfCopies(banner, pulls, pity = 0, maxCopies = 7) {
  const b = BANNERS[banner];
  // dist[k][c]: probability of counter k with c copies so far.
  let dist = Array.from({ length: b.hard }, () => new Float64Array(maxCopies + 1));
  dist[Math.min(pity, b.hard - 1)][0] = 1;
  for (let n = 0; n < pulls; n += 1) {
    const next = Array.from({ length: b.hard }, () => new Float64Array(maxCopies + 1));
    for (let k = 0; k < b.hard; k += 1)
      for (let c = 0; c <= maxCopies; c += 1) {
        const p = dist[k][c];
        if (!p) continue;
        const h = hit(b, k);
        next[0][Math.min(maxCopies, c + 1)] += p * h;
        if (h < 1) next[k + 1][c] += p * (1 - h);
      }
    dist = next;
  }
  const atLeast = new Array(maxCopies + 1).fill(0);
  for (let k = 0; k < b.hard; k += 1)
    for (let c = 0; c <= maxCopies; c += 1) for (let x = 1; x <= c; x += 1) atLeast[x] += dist[k][c];
  return atLeast;
}

/** Pulls needed in the worst case for `copies` featured copies. */
export const worstCase = (banner, copies, pity = 0) => BANNERS[banner].hard * copies - pity;

/** Average pulls for one featured copy from a fresh counter. */
export function averagePulls(banner) {
  const b = BANNERS[banner];
  let e = 0;
  let survive = 1;
  for (let k = 0; k < b.hard; k += 1) {
    e += survive;
    survive *= 1 - hit(b, k);
  }
  return e;
}

/** One simulated pull. state: { sinceFeatured, sinceFour }. Returns { rarity, featured }. */
export function pullOnce(banner, state, rand = Math.random) {
  const b = BANNERS[banner];
  const h = hit(b, state.sinceFeatured);
  const r = rand();
  if (r < h) {
    state.sinceFeatured = 0;
    state.sinceFour = 0;
    return { rarity: 5, featured: true };
  }
  state.sinceFeatured += 1;
  if (r < h + b.other5) {
    state.sinceFour = 0;
    return { rarity: 5, featured: false };
  }
  if (state.sinceFour >= 9 || r < h + b.other5 + b.four) {
    state.sinceFour = 0;
    return { rarity: 4, featured: false };
  }
  state.sinceFour += 1;
  return { rarity: 3, featured: false };
}
