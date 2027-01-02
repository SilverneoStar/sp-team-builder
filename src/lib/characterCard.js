// Shareable cards for one character (1200×675 at 1×), on the same cork board as
// the Build sheet: Guide, Build, Farming, Skills, Teams and My build. The case file is
// pinned on the left with a QR code to the character's page.
import {
  CATALYST_BY_ID,
  CHARACTER_BY_ID,
  EPIPHANY_BY_ID,
  IMPLEMENT_BY_ID,
  METHOD_ORDER,
  MOTIVE_BY_ID,
  art,
} from '../data/game.js';
import { MOTIVE_TIERS, RECOMMENDED } from '../data/recommended.js';
import { GUIDES } from '../data/guides.js';
import { GRADE_LABEL } from '../data/psycheValue.js';
import { gearArt } from '../data/gearArt.js';
import { presetsWith } from '../data/presets.js';
import { OUNCE, OUNCE_TOTAL, TIER_COLORS, farmingFor, itemArt } from '../data/farming.js';
import { CARD_TYPES } from './cardTypes.js';
import { cleanAddenda } from './addendums.js';
import { autoGear, isGuidePick, isPartialGuidePick } from './autoPick.js';
import { DETECTIVES, asChosen, detective } from './detective.js';
import { statFocus } from './statFocus.js';
import { STORY_TRAITS, nodesOf } from './psyche.js';
import { teammatesFor } from './synergy.js';
import { SITE } from './teamCode.js';
import {
  CARD_H,
  CARD_W,
  corkBoard,
  cover,
  drawQR,
  endingsWindow,
  fontsReady,
  footerLine,
  gearIcon,
  lineBreak,
  loadImage,
  motiveArtSrc,
  pin,
  pinnedSheet,
  rr,
  shrinkFit,
  spaced,
  stamp,
  tape,
} from './teamCard.js';

const MONO = '"Courier Prime", monospace';
const SERIF = 'Cinzel, Georgia, serif';
const SANS = 'Inter, system-ui, sans-serif';
const INK = '#1A1510';
const BROWN = '#5E4A28';
const GOLD = '#6B4A0C';
const X = 364; // right-hand side
const W = 796;
const Y = 108;
const H = 512;
const GAP = 14;
const fmt = (n) => Math.round(n).toLocaleString('en-US');

/** Wrapped text shrunk until it fits w × h; y is the top. Returns the height used. */
function block(
  ctx,
  text,
  x,
  y,
  w,
  h,
  { size = 12, min = 7, weight = 400, family = MONO, color = INK, style = '' } = {},
) {
  let px = size;
  let lines;
  for (; ; px -= 0.25) {
    ctx.font = `${style} ${weight} ${px}px ${family}`.trim();
    lines = lineBreak(ctx, text ?? '', w);
    if (px <= min || lines.length * px * 1.25 <= h) break;
  }
  ctx.fillStyle = color;
  lines.forEach((l, i) => ctx.fillText(l, x, y + px * 0.95 + i * px * 1.25));
  return lines.length * px * 1.25;
}

function heading(ctx, text, x, y, w, note = '') {
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = GOLD;
  spaced(ctx, text.toUpperCase(), x, y, 1.4);
  if (note) {
    ctx.fillStyle = BROWN;
    ctx.font = `400 10.5px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(note, x + w, y);
    ctx.textAlign = 'left';
  }
  ctx.strokeStyle = '#A88F5C';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 7.5);
  ctx.lineTo(x + w, y + 7.5);
  ctx.stroke();
}

function sheet(ctx, x, y, w, h, strip, red = true) {
  pinnedSheet(ctx, x, y, w, h, strip);
  pin(ctx, x + w / 2, y + 7, !red);
}

function polaroid(ctx, im, x, y, w, h, rarity) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,30,15,0.4)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  const m = Math.max(4, w * 0.045);
  const b = m * 2.4;
  if (im) cover(ctx, im, x + m, y + m, w - m * 2, h - m - b);
  ctx.fillStyle = rarity === 5 ? '#C9A04A' : '#8E6BC4';
  ctx.fillRect(x + m, y + h - b + m * 0.7, w - m * 2, Math.max(2, m * 0.45));
}

const stripOf = (c) => (c.rarity === 5 ? '#C9A04A' : '#8E6BC4');

/** The pinned case file on the left, the title card and the footer. */
async function frame(ctx, c, type) {
  corkBoard(ctx);
  const [photo, ...icons] = await Promise.all([
    loadImage(art.portrait(c.id)),
    c.attribute ? loadImage(art.attribute(c.attribute)) : null,
    c.role.label ? loadImage(art.combatStyle(c.role.label)) : null,
    c.identity ? loadImage(art.identity(c.identity)) : null,
  ]);
  const x = 40;
  const w = 304;
  sheet(ctx, x, 34, w, Y + H - 34, stripOf(c));
  polaroid(ctx, photo, x + 20, 58, w - 40, 268, c.rarity);
  ctx.fillStyle = INK;
  shrinkFit(ctx, c.name.toUpperCase(), x + 20, 360, w - 40, 27, 14, 400, '"Special Elite", "Courier Prime", monospace');
  if (c.profile?.epithet)
    block(ctx, `“${c.profile.epithet}”`, x + 20, 368, w - 40, 20, {
      size: 15,
      min: 10,
      style: 'italic',
      weight: 500,
      family: '"Cormorant Garamond", Georgia, serif',
      color: BROWN,
    });
  ctx.fillStyle = '#7A5208';
  ctx.font = `400 15px ${SANS}`;
  if (c.rarity) ctx.fillText('★'.repeat(c.rarity), x + 20, 408);
  [
    ['ATTRIBUTE', c.attribute],
    ['STYLE', c.role.label],
    ['IDENTITY', c.identity],
  ].forEach(([k, v], i) => {
    const y = 434 + i * 27;
    ctx.font = `500 9px ${SANS}`;
    ctx.fillStyle = BROWN;
    spaced(ctx, k, x + 20, y, 1.2);
    if (icons[i]) ctx.drawImage(icons[i], x + 98, y - 14, 20, 20);
    ctx.fillStyle = INK;
    shrinkFit(ctx, v ?? 'Not revealed', x + 124, y, w - 144, 13, 9, 700, MONO);
    ctx.strokeStyle = 'rgba(168,143,92,0.5)';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 9.5);
    ctx.lineTo(x + w - 20, y + 9.5);
    ctx.stroke();
  });
  const link = `${SITE}#/character-files/${c.id}`;
  drawQR(ctx, link, x + 20, 512, 92);
  ctx.fillStyle = BROWN;
  // Cards that use a community guide name its authors.
  const g = ['guide', 'build', 'teams', 'skills'].includes(type) && GUIDES[c.id];
  block(ctx, 'Scan to open the full case file', x + 124, g ? 510 : 530, w - 144, g ? 32 : 50, {
    size: 12.5,
    color: BROWN,
  });
  if (g)
    block(ctx, `Guide credit: ${g.by} on Discord`, x + 124, 545, w - 144, 60, {
      size: 12,
      min: 8.5,
      weight: 700,
      color: '#7D1F2C',
      family: SANS,
    });

  // title card
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,5,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#FBF8F0';
  ctx.fillRect(X, 30, W, 62);
  ctx.restore();
  ctx.fillStyle = '#B23A36';
  ctx.fillRect(X, 49, W, 1.5);
  ctx.fillStyle = '#6E5527';
  ctx.font = `500 10.5px ${SANS}`;
  spaced(ctx, 'SILVER PALACE · CHARACTER CARD', X + 36, 43, 2.2);
  ctx.fillStyle = INK;
  shrinkFit(ctx, `${c.name}: ${CARD_TYPES[type].title}`, X + 36, 80, W - 72, 27, 14, 700, SERIF);
  tape(ctx, X + 10, 40, 54, 18, -0.62);
  tape(ctx, X + W - 10, 40, 54, 18, 0.62);
  ctx.fillStyle = '#E8DCC2';
  footerLine(ctx, c.name, 40, X + W, CARD_H - 6);
}

/** Stamp, name, stats and effect of a Motive. */
function motiveSheet(ctx, m, im, x, y, w, h, extra, alt) {
  sheet(ctx, x, y, w, h, m?.rarity === 5 ? '#C9A04A' : '#8E6BC4');
  heading(ctx, 'Motive', x + 18, y + 32, w - 36, extra);
  stamp(ctx, im, x + 18, y + 52, 168, 112, 0, m?.rarity ? '★'.repeat(m.rarity) : '');
  const tx = x + 200;
  const tw = w - 218;
  const nh = block(ctx, m?.name ?? 'None picked', tx, y + 52, tw, 52, { size: 16, min: 10, weight: 700 });
  if (m?.baseStatsLv80) {
    block(ctx, `ATK ${m.baseStatsLv80.atk}`, tx, y + 60 + nh, tw, 18, { size: 13, color: BROWN });
    block(ctx, `HP ${fmt(m.baseStatsLv80.hp)}`, tx, y + 78 + nh, tw, 18, { size: 13, color: BROWN });
    block(ctx, 'at Lv. 80', tx, y + 97 + nh, tw, 14, { size: 10, color: BROWN });
  }
  block(ctx, m?.effectSummary ?? '', x + 18, y + 174, w - 36, h - 184 - (alt ? 18 : 0), { size: 13.5, min: 9 });
  if (alt) block(ctx, `Also good: ${alt}`, x + 18, y + h - 22, w - 36, 13, { size: 10.5, min: 7, color: BROWN });
}

function gearRow(ctx, label, g, text, im, alt, x, y, w, h) {
  gearIcon(ctx, im, g?.name ?? '', x, y, 52);
  ctx.font = `500 9.5px ${SANS}`;
  ctx.fillStyle = GOLD;
  spaced(ctx, label, x + 64, y + 9, 1.4);
  const used = block(ctx, g?.name ?? 'None picked', x + 64, y + 13, w - 64, 34, { size: 15, min: 10, weight: 700 });
  const ty = y + 17 + used;
  const altH = alt ? 14 : 0;
  block(ctx, text, x + 64, ty, w - 64, h - (ty - y) - altH, { size: 12, min: 8 });
  if (alt) block(ctx, `Also good: ${alt}`, x + 64, y + h - 12, w - 64, 12, { size: 10, min: 7, color: BROWN });
}

const names = (ids, by) =>
  (ids ?? [])
    .map((id) => by[id]?.name)
    .filter(Boolean)
    .join(', ');

async function gearTop(ctx, c, g, { extra = '', alt = {}, h = 262 } = {}) {
  const m = MOTIVE_BY_ID[g.motive];
  const i = IMPLEMENT_BY_ID[g.impl];
  const e = EPIPHANY_BY_ID[g.epi];
  const src = m && motiveArtSrc(m.id, c.id);
  const [mi, ii, ei] = await Promise.all([
    src ? loadImage(src) : null,
    i && gearArt.implement(i.id) ? loadImage(gearArt.implement(i.id)) : null,
    e && gearArt.epiphany(e.id) ? loadImage(gearArt.epiphany(e.id)) : null,
  ]);
  const cw = (W - GAP) / 2;
  motiveSheet(ctx, m, mi, X, Y, cw, h, extra, names(alt.motive, MOTIVE_BY_ID));
  const x2 = X + cw + GAP;
  sheet(ctx, x2, Y, cw, h, '#B9A886');
  heading(ctx, 'Gear', x2 + 18, Y + 32, cw - 36);
  const rh = (h - 62) / 2;
  gearRow(
    ctx,
    'IMPLEMENTS · 4 PIECES',
    i,
    i?.bonus4pc ?? '',
    ii,
    names(alt.impl, IMPLEMENT_BY_ID),
    x2 + 18,
    Y + 50,
    cw - 36,
    rh - 8,
  );
  gearRow(
    ctx,
    'EPIPHANY',
    e,
    e
      ? [e.mainStatMasterwork && `Main: ${e.mainStatMasterwork.stat} ${e.mainStatMasterwork.value}`, e.effectSummary]
          .filter(Boolean)
          .join('. ')
      : '',
    ei,
    names(alt.epi, EPIPHANY_BY_ID),
    x2 + 18,
    Y + 50 + rh,
    cw - 36,
    rh - 8,
  );
  return { m, cw, x2 };
}

const SHORT = {
  'Resonance CRIT Multiplier': 'Reso. CRIT Mult.',
  'Ultimate Charge Efficiency': 'Ult. Charge Eff.',
  'Resonance CRIT': 'Reso. CRIT',
  'Healing Efficiency': 'Healing Eff.',
};

function statTable(ctx, rows, x, y, w, rh) {
  rows.forEach(([k, v], i) => {
    const ry = y + i * rh;
    ctx.fillStyle = INK;
    shrinkFit(ctx, w < 200 ? (SHORT[k] ?? k) : k, x, ry, w - 58, 13, 7, 400, MONO);
    ctx.textAlign = 'right';
    ctx.font = `700 13px ${MONO}`;
    ctx.fillText(v, x + w, ry);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(168,143,92,0.4)';
    ctx.beginPath();
    ctx.moveTo(x, ry + 6.5);
    ctx.lineTo(x + w, ry + 6.5);
    ctx.stroke();
  });
}

const baseRows = (c, m) => {
  const b = c.baseStats;
  if (!b?.lv80) return [];
  return [
    ['HP', fmt(b.lv80.hp + (m?.baseStatsLv80?.hp ?? 0))],
    ['ATK', fmt(b.lv80.atk + (m?.baseStatsLv80?.atk ?? 0))],
    ['DEF', fmt(b.lv80.def)],
    ['CRIT Rate', `${b.critRate ?? 5}%`],
    ['CRIT DMG', `${b.critDmg ?? 50}%`],
  ];
};

// The whole character on one page: how to play, a Motive for every budget, gear
// and stats, which copies matter and who to bring. Characters with an in-depth
// guide (data/guides.js) get its turn-by-turn advice and Catalysts too.
async function drawGuide(ctx, c) {
  const g = GUIDES[c.id];
  const auto = autoGear(c);
  const cw = (W - GAP) / 2;
  const x2 = X + cw + GAP;
  const hA = g ? 222 : 92;
  const hC = g ? 116 : 168;
  const hB = H - hA - hC - GAP * 2;

  sheet(ctx, X, Y, W, hA, stripOf(c));
  heading(ctx, 'How to play', X + 18, Y + 32, W - 36, g ? `from the ${g.title}` : 'in one line');
  const used = block(ctx, g?.idea ?? c.kitSummary, X + 18, Y + 46, W - 36, g ? 34 : hA - 54, {
    size: 14,
    min: 9,
    weight: 700,
  });
  if (g) {
    const top = Y + 52 + used;
    const rows = Math.ceil(g.play.length / 2);
    const rh = (Y + hA - 8 - top) / rows;
    g.play.forEach(([when, what], i) => {
      const x = i % 2 ? x2 + 6 : X + 18;
      const y = top + Math.floor(i / 2) * rh;
      const wide = i === g.play.length - 1 && !(i % 2) ? W - 36 : cw - 24;
      const uh = block(ctx, when, x, y, wide, 15, { size: 12, min: 8, weight: 700, color: '#7D1F2C', family: SANS });
      block(ctx, what, x, y + uh, wide, rh - uh - 3, { size: 11.5, min: 8, family: SANS });
    });
  }

  // Motives for each budget, and the gear
  const yB = Y + hA + GAP;
  const tiers = MOTIVE_TIERS[c.id];
  const picks = tiers
    ? [5, 4, 3].filter((r) => tiers[r]?.length).map((r) => [r, tiers[r]])
    : auto.motive
      ? [[MOTIVE_BY_ID[auto.motive].rarity, [auto.motive]]]
      : [];
  sheet(ctx, X, yB, cw, hB, '#C9A04A', false);
  heading(ctx, 'Motive', X + 18, yB + 32, cw - 36, tiers ? 'best at each rarity' : 'a guess for now');
  const mh = Math.min(66, (hB - 54) / 3);
  const arts = await Promise.all(
    picks.map(([, ids]) => (motiveArtSrc(ids[0], c.id) ? loadImage(motiveArtSrc(ids[0], c.id)) : null)),
  );
  picks.forEach(([r, ids], i) => {
    const y = yB + 48 + i * mh;
    const th = mh - 7;
    const tw = th * 1.62;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(X + 18, y, tw, th);
    if (arts[i]) cover(ctx, arts[i], X + 20, y + 2, tw - 4, th - 4);
    const tx = X + 28 + tw;
    const lw = cw - 46 - tw;
    const stars = '★'.repeat(r);
    ctx.font = `400 11px ${SANS}`;
    ctx.fillStyle = r === 5 ? '#9A6A08' : r === 4 ? '#6B3FA8' : '#2F67A8';
    ctx.fillText(stars, tx, y + 10);
    const alt = names(ids.slice(1), MOTIVE_BY_ID);
    const nh = block(ctx, MOTIVE_BY_ID[ids[0]].name, tx, y + 13, lw, alt && mh > 48 ? 18 : 16, {
      size: 13.5,
      min: 9,
      weight: 700,
    });
    if (alt && mh > 40)
      block(ctx, `or ${alt}`, tx, y + 14 + nh, lw, th - 14 - nh, { size: 10.5, min: 7, color: BROWN });
  });

  sheet(ctx, x2, yB, cw, hB, '#B9A886', false);
  heading(ctx, 'Gear and stats', x2 + 18, yB + 32, cw - 36, isGuidePick(c) ? '' : 'a guess for now');
  const im = IMPLEMENT_BY_ID[auto.impl];
  const ep = EPIPHANY_BY_ID[auto.epi];
  const alt = RECOMMENDED[c.id]?.alt ?? {};
  const [ii, ei] = await Promise.all([
    im && gearArt.implement(im.id) ? loadImage(gearArt.implement(im.id)) : null,
    ep && gearArt.epiphany(ep.id) ? loadImage(gearArt.epiphany(ep.id)) : null,
  ]);
  const low = g ? 42 : 40; // stats (and Catalysts) under the two rows
  const gh = Math.min(64, (hB - 48 - low) / 2);
  [
    ['4 IMPLEMENTS', im, ii, names(alt.impl, IMPLEMENT_BY_ID)],
    ['EPIPHANY', ep, ei, names(alt.epi, EPIPHANY_BY_ID)],
  ].forEach(([label, it, pic, or], i) => {
    const y = yB + 46 + i * gh;
    const s = gh - 7;
    gearIcon(ctx, pic, it?.name ?? '', x2 + 18, y, s);
    const tx = x2 + 30 + s;
    ctx.font = `500 8.5px ${SANS}`;
    ctx.fillStyle = GOLD;
    spaced(ctx, label, tx, y + 8, 1.2);
    const nh = block(ctx, it?.name ?? 'Not known yet', tx, y + 10, cw - 48 - s, 17, {
      size: 13.5,
      min: 9,
      weight: 700,
    });
    if (or && gh > 40)
      block(ctx, `or ${or}`, tx, y + 11 + nh, cw - 48 - s, s - 11 - nh, { size: 10.5, min: 7, color: BROWN });
  });
  const ys = yB + 46 + gh * 2 + 2;
  const sh = block(ctx, `Stats: ${statFocus(c).join(' > ')}`, x2 + 18, ys, cw - 36, g ? 15 : yB + hB - ys - 6, {
    size: 12.5,
    min: 7.5,
    weight: 700,
    color: '#7D1F2C',
  });
  if (g)
    block(
      ctx,
      `Catalysts: ${names(g.catalysts.main, CATALYST_BY_ID)}`,
      x2 + 18,
      ys + sh + 2,
      cw - 36,
      yB + hB - ys - sh - 8,
      { size: 11.5, min: 7.5 },
    );

  // Copies worth pulling, and teammates
  const yC = yB + hB + GAP;
  const nodes = nodesOf(c.id);
  sheet(ctx, X, yC, cw, hC, '#B9A886', false);
  heading(
    ctx,
    c.isDetective ? 'Psyche' : 'Extra copies',
    X + 18,
    yC + 32,
    cw - 36,
    nodes.length ? "this site's ratings" : '',
  );
  if (nodes.length) {
    const COLORS = {
      key: ['#C9912B', '#1A1510'],
      good: ['#3F7FC4', '#FFFFFF'],
      comfort: ['#4E9A5B', '#FFFFFF'],
      minor: ['#E4D8BC', BROWN],
    };
    const bw = (cw - 36 - 5 * 6) / 6;
    nodes.forEach((n, i) => {
      const bx = X + 18 + i * (bw + 6);
      ctx.fillStyle = COLORS[n.grade][0];
      rr(ctx, bx, yC + 46, bw, 34, 5);
      ctx.fill();
      ctx.fillStyle = COLORS[n.grade][1];
      ctx.textAlign = 'center';
      ctx.font = `700 15px ${MONO}`;
      ctx.fillText(`P${i + 1}`, bx + bw / 2, yC + 61);
      shrinkFit(
        ctx,
        n.grade === 'key' ? 'Big' : GRADE_LABEL[n.grade],
        bx + bw / 2,
        yC + 74,
        bw - 4,
        9.5,
        6.5,
        600,
        SANS,
      );
      ctx.textAlign = 'left';
    });
    const stops = nodes.map((n, i) => (n.grade === 'key' ? i + 1 : 0)).filter(Boolean);
    const list = stops.map((n) => `P${n}`).join(', ');
    const text = c.isDetective
      ? `Copies aren't pulled: each node takes a story reward. Free up to P${STORY_TRAITS.length} so far.`
      : !stops.length
        ? 'No single copy stands out, so P0 is a fine place to stop.'
        : stops[0] >= 5
          ? `P0 is a fine place to stop. ${list} ${stops.length > 1 ? 'are' : 'is'} the big step, but far away.`
          : `Good places to stop: ${list}. The other copies add less.`;
    block(ctx, text, X + 18, yC + 86, cw - 36, hC - 94, { size: 12.5, min: 7.5 });
  } else block(ctx, 'Not revealed yet.', X + 18, yC + 50, cw - 36, 20, { size: 13, color: BROWN });

  sheet(ctx, x2, yC, cw, hC, '#C9A04A', false);
  heading(ctx, 'Teammates', x2 + 18, yC + 32, cw - 36, 'best first');
  const mates = (g ? g.mates.map(([id]) => CHARACTER_BY_ID[id]) : teammatesFor(c).map((t) => t.c))
    .filter((o) => !DETECTIVES.includes(o.id) || o.id === detective())
    .slice(0, 5);
  const faces = await Promise.all(mates.map((o) => loadImage(art.portrait(o.id))));
  const slot = (cw - 36) / 5;
  const pw = Math.min(slot - 12, hC - 64);
  mates.forEach((o, i) => {
    const mx = x2 + 18 + i * slot + (slot - pw) / 2;
    polaroid(ctx, faces[i], mx, yC + 44, pw, pw * 1.06, o.rarity);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    shrinkFit(ctx, o.name, mx + pw / 2, yC + 44 + pw * 1.06 + 13, slot - 4, 11, 6.5, 700, MONO);
    if (hC > 150) {
      ctx.fillStyle = BROWN;
      shrinkFit(ctx, o.role.function ?? '', mx + pw / 2, yC + 44 + pw * 1.06 + 26, slot - 4, 9.5, 6.5, 400, MONO);
    }
    ctx.textAlign = 'left';
  });
}

async function drawBuild(ctx, c) {
  const g = autoGear(c);
  const { m, cw, x2 } = await gearTop(ctx, c, g, { alt: RECOMMENDED[c.id]?.alt ?? {} });
  const y = Y + 262 + GAP;
  const h = Y + H - y;
  sheet(ctx, X, y, cw, h, '#B9A886', false);
  heading(ctx, 'Stats to look for', X + 18, y + 32, cw - 36, 'best first');
  statFocus(c).forEach((s, i) => {
    const ry = y + 66 + i * 30;
    ctx.fillStyle = '#7D1F2C';
    ctx.beginPath();
    ctx.arc(X + 30, ry - 5, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 12px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), X + 30, ry - 0.8);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    shrinkFit(ctx, s, X + 52, ry, cw - 70, 16, 10, 700, MONO);
  });
  block(
    ctx,
    isPartialGuidePick(c)
      ? 'Implements from guides; the rest guessed from tags for now.'
      : isGuidePick(c)
        ? 'Gear picks from community build guides.'
        : 'Gear guessed from tags until guides cover this character.',
    X + 18,
    y + h - 26,
    cw - 36,
    14,
    { size: 11, min: 8, color: BROWN },
  );
  sheet(ctx, x2, y, cw, h, '#B9A886', false);
  heading(ctx, 'Base stats', x2 + 18, y + 32, cw - 36, m && c.baseStats?.lv80 ? 'Lv. 80 with this Motive' : 'Lv. 80');
  const rows = baseRows(c, m);
  statTable(ctx, rows, x2 + 18, y + 66, cw - 36, 28);
  block(
    ctx,
    rows.length ? 'Before Implements, the Epiphany and buffs.' : 'Not revealed yet.',
    x2 + 18,
    y + h - 26,
    cw - 36,
    14,
    { size: 11, min: 8, color: BROWN },
  );
}

async function drawMine(ctx, c, b) {
  const { m, cw, x2 } = await gearTop(ctx, c, b, { extra: b.motive ? `Attunement T${b.attunement ?? 1}` : '', h: 244 });
  const y = Y + 244 + GAP;
  const h = Y + H - y;
  sheet(ctx, X, y, cw, h, '#B9A886', false);
  heading(ctx, 'Progress', X + 18, y + 32, cw - 36, `Lv. ${b.level} · P${b.psyche ?? 0}`);
  const ms = METHOD_ORDER.filter(([k]) => k !== 'passive');
  const bw = (cw - 36 - 3 * 8) / 4;
  ms.forEach(([k, label], i) => {
    const bx = X + 18 + i * (bw + 8);
    ctx.fillStyle = '#F1E6CC';
    rr(ctx, bx, y + 50, bw, 56, 5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD;
    ctx.font = `700 24px ${MONO}`;
    ctx.fillText(String(b.methods?.[k] ?? 1), bx + bw / 2, y + 78);
    ctx.fillStyle = BROWN;
    shrinkFit(ctx, label, bx + bw / 2, y + 96, bw - 8, 10, 6.5, 500, SANS);
    ctx.textAlign = 'left';
  });
  ctx.font = `500 9.5px ${SANS}`;
  ctx.fillStyle = GOLD;
  spaced(ctx, 'EPIPHANY SUBSTATS', X + 18, y + 128, 1.4);
  endingsWindow(ctx, cleanAddenda(b.addenda), X + 18, y + 135, cw - 36, 52);
  if (b.note) block(ctx, `Notes: ${b.note}`, X + 18, y + 196, cw - 36, h - 206, { size: 12.5, min: 7, color: BROWN });
  sheet(ctx, x2, y, cw, h, '#B9A886', false);
  const typed = Object.entries(b.stats ?? {})
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => [
      k === 'Attribute DMG' ? `${c.attribute} DMG` : k,
      ['HP', 'ATK', 'DEF', 'Break Exploit'].includes(k) ? fmt(+v) : `${v}%`,
    ]);
  const rows = typed.length ? typed : baseRows(c, m);
  heading(
    ctx,
    typed.length ? 'My stats' : 'Base stats',
    x2 + 18,
    y + 32,
    cw - 36,
    typed.length ? 'from the character screen' : m ? 'Lv. 80 with this Motive' : 'Lv. 80',
  );
  if (rows.length > 6) {
    const half = Math.ceil(rows.length / 2);
    const tw = (cw - 36 - 18) / 2;
    statTable(ctx, rows.slice(0, half), x2 + 18, y + 64, tw, 29);
    statTable(ctx, rows.slice(half), x2 + 36 + tw, y + 64, tw, 29);
  } else statTable(ctx, rows, x2 + 18, y + 66, cw - 36, 28);
}

function material(ctx, it, x, y, w, h, im, icons) {
  ctx.fillStyle = '#F1E6CC';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  if (im) {
    const s = Math.min(h - 12, 58);
    ctx.save();
    rr(ctx, x + 8, y + (h - s) / 2, s, s, 5);
    ctx.clip();
    const g = ctx.createLinearGradient(0, y + (h - s) / 2, 0, y + (h + s) / 2);
    const [top, low, edge] = { 1: ['#323230', '#8C8C80', '#B4B4A6'], 4: ['#2C1A44', TIER_COLORS[2], '#B98BE8'] }[
      it.stars
    ] ?? ['#422812', TIER_COLORS[3], '#E8BF62'];
    g.addColorStop(0, top);
    g.addColorStop(1, low);
    ctx.fillStyle = g;
    ctx.fillRect(x + 8, y + (h - s) / 2, s, s);
    ctx.drawImage(im, x + 8, y + (h - s) / 2, s, s);
    ctx.fillStyle = edge;
    ctx.fillRect(x + 8, y + (h + s) / 2 - 3, s, 3);
    ctx.restore();
    x += s + 6;
    w -= s + 6;
  }
  const q = it.qty ? `×${it.qty}` : '';
  ctx.font = `700 21px ${MONO}`;
  const qw = q ? ctx.measureText(q).width + 10 : 0;
  if (q) {
    ctx.fillStyle = '#7D1F2C';
    ctx.fillText(q, x + w - 12 - qw + 10, y + 27);
  }
  const used = block(ctx, it.name, x + 12, y + 10, w - 24 - qw, 34, { size: 14, min: 9.5, weight: 700 });
  let ty = y + 13 + used;
  if (it.tiers) {
    const tw = (w - 24 - 18) / 4;
    it.tiers.forEach(([t, n, pic], i) => {
      const bx = x + 12 + i * (tw + 6);
      ctx.save();
      rr(ctx, bx, ty, tw, 60, 4);
      ctx.clip();
      ctx.fillStyle = '#FBF8F0';
      ctx.fillRect(bx, ty, tw, 60);
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = TIER_COLORS[i];
      ctx.fillRect(bx, ty, tw, 60);
      ctx.globalAlpha = 1;
      const g = ctx.createLinearGradient(0, ty, 0, ty + 32);
      g.addColorStop(0, ['#1F3C28', '#1B3350', '#2C1A44', '#422812'][i]);
      g.addColorStop(1, TIER_COLORS[i]);
      ctx.fillStyle = g;
      ctx.fillRect(bx, ty, tw, 32);
      ctx.restore();
      ctx.textAlign = 'center';
      if (pic && icons[pic]) ctx.drawImage(icons[pic], bx + tw / 2 - 16, ty, 32, 32);
      else {
        ctx.font = `700 11px ${SANS}`;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillText(`${i + 2}★`, bx + tw / 2, ty + 20);
      }
      ctx.font = `700 13px ${MONO}`;
      ctx.fillStyle = INK;
      ctx.fillText(`×${n}`, bx + tw / 2, ty + 45);
      ctx.fillStyle = BROWN;
      shrinkFit(ctx, t, bx + tw / 2, ty + 56, tw - 6, 9.5, 6, 500, SANS);
      ctx.textAlign = 'left';
    });
    ty += 65;
  }
  block(ctx, it.from, x + 12, ty, w - 24, y + h - ty - 5, { size: 11.5, min: 7.5, color: BROWN });
}

async function drawFarming(ctx, c) {
  const f = farmingFor(c.id);
  const icons = {};
  await Promise.all(
    [...f.level, ...f.methods]
      .flatMap((it) => [it.icon, ...(it.tiers ?? []).map((t) => t[2])])
      .filter(Boolean)
      .map(async (k) => (icons[k] = await loadImage(itemArt(k)))),
  );
  const cw = (W - GAP) / 2;
  const h = 386;
  const col = (list, x, title, note) => {
    sheet(ctx, x, Y, cw, h, stripOf(c));
    heading(ctx, title, x + 18, Y + 32, cw - 36, note);
    const tall = 122;
    const free = h - 50 - 14 - (list.length - 1) * 8 - tall;
    const rh = Math.min(72, free / (list.length - 1));
    let y = Y + 50;
    list.forEach((it) => {
      const ih = it.tiers ? tall : rh;
      material(ctx, it, x + 18, y, cw - 36, ih, icons[it.icon], icons);
      y += ih + 8;
    });
    return y;
  };
  col(f.level, X, 'Level up', 'Lv. 1 to 80');
  const x2 = X + cw + GAP;
  const y2 = col(f.methods, x2, 'Methods', 'all to Lv. 10 + bonus nodes');
  block(
    ctx,
    'Spare materials craft up 3 to 1: three of one colour make one of the next.',
    x2 + 18,
    y2 + 2,
    cw - 36,
    Y + h - y2 - 12,
    { size: 12, min: 8, color: BROWN },
  );
  const y = Y + h + GAP;
  const bh = Y + H - y;
  sheet(ctx, X, y, W, bh, '#C9A04A', false);
  heading(ctx, 'Ounce', X + 18, y + 30, W - 36);
  const n = OUNCE.length + 1;
  const bw = (W - 36) / n;
  [...OUNCE, ['Total', OUNCE_TOTAL]].forEach(([k, v], i) => {
    const bx = X + 18 + i * bw;
    const last = i === n - 1;
    ctx.fillStyle = last ? '#7D1F2C' : INK;
    shrinkFit(ctx, fmt(v), bx, y + 66, bw - 8, last ? 22 : 18, 10, 700, MONO);
    ctx.fillStyle = BROWN;
    shrinkFit(ctx, k, bx, y + 84, bw - 8, 11.5, 7, 400, MONO);
  });
}

function drawSkills(ctx, c) {
  const ms = METHOD_ORDER.filter(([k]) => c.methods?.[k]);
  const ps = c.psyche ?? [];
  const cw = ps.length ? (W - GAP) / 2 : W;
  const rowsOf = (list, x, title, note) => {
    sheet(ctx, x, Y, cw, H, stripOf(c));
    heading(ctx, title, x + 18, Y + 32, cw - 36, note);
    const rh = (H - 62) / list.length;
    list.forEach(([tag, name, text], i) => {
      const y = Y + 52 + i * rh;
      ctx.font = `500 9.5px ${SANS}`;
      ctx.fillStyle = GOLD;
      spaced(ctx, tag.toUpperCase(), x + 18, y + 8, 1.4);
      const used = block(ctx, name, x + 18, y + 12, cw - 36, 20, { size: 15, min: 9, weight: 700 });
      block(ctx, text, x + 18, y + 15 + used, cw - 36, rh - 28 - used, { size: 13, min: 7.5 });
      if (i) {
        ctx.strokeStyle = 'rgba(168,143,92,0.45)';
        ctx.beginPath();
        ctx.moveTo(x + 18, y - 4.5);
        ctx.lineTo(x + cw - 18, y - 4.5);
        ctx.stroke();
      }
    });
  };
  rowsOf(
    ms.map(([k, l]) => [l, c.methods[k].name, c.methods[k].summary]),
    X,
    'Methods',
    "the game's word for skills",
  );
  if (ps.length)
    rowsOf(
      ps.map((p, i) => [`Node ${['I', 'II', 'III', 'IV', 'V', 'VI'][i]} · P${p.node}`, p.name, p.effect]),
      X + cw + GAP,
      'Psyche',
      c.isDetective ? 'Traits from the main story' : 'one extra copy each',
    );
}

async function drawTeams(ctx, c) {
  const cw = (W - GAP) / 2;
  const ch = (H - GAP) / 2;
  const list = presetsWith(c.id).slice(0, 4);
  const cell = (i) => [X + (i % 2) * (cw + GAP), Y + Math.floor(i / 2) * (ch + GAP)];
  await Promise.all(
    list.map(async (p, i) => {
      const who = p.members
        .map(asChosen)
        .map((id) => (c.isDetective && CHARACTER_BY_ID[id].isDetective ? c : CHARACTER_BY_ID[id]));
      const ims = await Promise.all(who.map((o) => loadImage(art.portrait(o.id))));
      const [x, y] = cell(i);
      const one = list.length === 1; // a single team gets the whole row, note on the right
      const tw = one ? W : cw;
      sheet(ctx, x, y, tw, ch, '#C9A04A');
      heading(
        ctx,
        'Team',
        x + 18,
        y + 32,
        tw - 36,
        { game: 'suggested by the game', site: "SilverStarNeo's pick" }[p.source] ?? 'community guides',
      );
      ctx.fillStyle = INK;
      shrinkFit(ctx, p.name, x + 18, y + 58, cw - 36, 16, 9, 700, MONO);
      const pw = one ? 112 : (cw - 36 - 30) / 4;
      who.forEach((o, k) => {
        const px = x + 18 + k * (pw + 10);
        polaroid(ctx, ims[k], px, y + 70, pw, pw * 1.08, o.rarity);
        ctx.fillStyle = o.id === c.id ? '#7D1F2C' : INK;
        ctx.textAlign = 'center';
        shrinkFit(ctx, o.name, px + pw / 2, y + 70 + pw * 1.08 + 16, pw + 6, 11.5, 7, 700, MONO);
        ctx.textAlign = 'left';
      });
      const ny = y + 70 + pw * 1.08 + 26;
      if (one)
        block(ctx, p.note, x + 18 + 4 * (pw + 10) + 16, y + 74, W - 36 - 4 * (pw + 10) - 16, ch - 90, {
          size: 14,
          min: 9,
          color: BROWN,
        });
      else block(ctx, p.note, x + 18, ny, cw - 36, y + ch - ny - 10, { size: 12.5, min: 8, color: BROWN });
    }),
  );
  if (list.length >= 4) return;
  // fill what's left with good teammates
  const start = list.length;
  const [x, y] = start === 1 ? cell(2) : cell(start);
  const w = start === 3 ? cw : W;
  const h = start === 0 ? H : ch;
  const cols = Math.round(w / cw);
  const room = Math.floor((h - 58) / 62) * cols;
  const mates = teammatesFor(c)
    .filter(({ c: o }) => !DETECTIVES.includes(o.id) || o.id === detective())
    .slice(0, room);
  if (!mates.length) return;
  sheet(ctx, x, y, w, h, '#B9A886', false);
  heading(ctx, 'Good teammates', x + 18, y + 32, w - 36, 'from tags and teams');
  const rows = Math.ceil(mates.length / cols);
  const rh = Math.min(112, (h - 58) / rows);
  const mw = (w - 36 - (cols - 1) * 24) / cols;
  await Promise.all(
    mates.map(async ({ c: o, why }, i) => {
      const im = await loadImage(art.portrait(o.id));
      const mx = x + 18 + (i % cols) * (mw + 24);
      const my = y + 50 + Math.floor(i / cols) * rh;
      polaroid(ctx, im, mx, my, 50, 54, o.rarity);
      ctx.fillStyle = INK;
      shrinkFit(ctx, o.name, mx + 62, my + 14, mw - 62, 14, 9, 700, MONO);
      block(ctx, why.join(' · '), mx + 62, my + 19, mw - 62, rh - 25, { size: 11.5, min: 7.5, color: BROWN });
    }),
  );
}

export async function renderCharacterCard(c, { type = 'build', scale = 2, mine } = {}) {
  await fontsReady();
  const cv = document.createElement('canvas');
  cv.width = CARD_W * scale;
  cv.height = CARD_H * scale;
  const ctx = cv.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';
  await frame(ctx, c, type);
  if (type === 'farming') await drawFarming(ctx, c);
  else if (type === 'guide') await drawGuide(ctx, c);
  else if (type === 'skills') drawSkills(ctx, c);
  else if (type === 'teams') await drawTeams(ctx, c);
  else if (type === 'mine') await drawMine(ctx, c, mine);
  else await drawBuild(ctx, c);
  return cv;
}
