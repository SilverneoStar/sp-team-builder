// Banner odds for the pull calculator and simulator. Rules from the game's
// rate pages as reported by guides (Dec 2026):
//   Limited character (Limited-Time Repertoire): 0.8% 5-star, half of it the
//     featured character; the featured one is guaranteed by the 100th pull
//     since the last one. No soft pity. Counter carries to the next banner.
//   Limited Motive (Limited-Time Monologue): 0.4% featured Motive, guaranteed
//     within 80 pulls.
//   Standard (Repertoire or Monologue): 0.8% 5-star, guaranteed within 80.
//   Every 10 pulls hold at least one 4-star or better.
// One pull costs 160 Reactor Crystals or one Shot of the banner's type.
export const CRYSTALS_PER_PULL = 160;

export const BANNERS = {
  character: { label: 'Limited character', shot: 'Judgement Shots', featured: 0.004, other5: 0.004, hard: 100, four: 0.06, item: 'character' },
  motive: { label: 'Limited Motive', shot: 'Deduction Shots', featured: 0.004, other5: 0.004, hard: 80, four: 0.06, item: 'Motive' },
  standard: { label: 'Standard character', shot: 'Standard Shots', featured: 0.008, other5: 0, hard: 80, four: 0.06, item: '5-star character' },
};

/** Chance of the featured item on one pull after `k` pulls without it. */
const hit = (b, k) => (k + 1 >= b.hard ? 1 : b.featured);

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
  for (let k = 0; k < b.hard; k += 1) for (let c = 0; c <= maxCopies; c += 1) for (let x = 1; x <= c; x += 1) atLeast[x] += dist[k][c];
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
