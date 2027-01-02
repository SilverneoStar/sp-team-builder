// Draws a Team File as a case-board image (1200×675 at 1×): each member as a
// pinned photo tied with red string, a typed record of their gear underneath,
// and luggage tags for Team Boosts, Attributes and roles. Drawn on a canvas so
// it can be saved, copied or shared.
import {
  CATALYST_BY_ID,
  CHARACTER_BY_ID,
  EPIPHANY_BY_ID,
  IMPLEMENT_BY_ID,
  MOTIVE_BY_ID,
  art,
  attrColor,
} from '../data/game.js';
import { ADDENDUM_BY_ID, addendumValue, cleanAddenda } from './addendums.js';
import { MOTIVE_ART, MOTIVE_ART_BY_DETECTIVE } from '../data/motiveArt.js';
import { gearArt } from '../data/gearArt.js';
import { statFocus } from './statFocus.js';

export const CARD_W = 1200;
export const CARD_H = 675;
const NUM = ['I', 'II', 'III', 'IV'];
const TILT = [-1.6, 1.2, -0.9, 1.5];
const SITE = 'silverneostar.github.io/sp-team-builder';
import QRCode, { QRErrorCorrectLevel } from './vendor/qrcode.js';
import { encodeTeam, qrText } from './teamCode.js';

/** A QR code for `text` in a white square of `size`, top-left at x, y. */
/** The bottom line: credit on the left, team code and address on the right, shrunk together until they don't touch. */
function footerLine(ctx, code, x, right, y) {
  const a =
    'Made with the Silver Palace Team Builder · fan-made, unofficial · character art © Elementa · SilverStarNeo';
  const b = `${code} · ${SITE}`;
  let px = 9.5;
  const set = () => (ctx.font = `400 ${px}px Inter, system-ui, sans-serif`);
  set();
  while (px > 5 && ctx.measureText(a).width + ctx.measureText(b).width + 20 > right - x) {
    px -= 0.25;
    set();
  }
  ctx.fillText(a, x, y);
  ctx.textAlign = 'right';
  ctx.fillText(b, right, y);
  ctx.textAlign = 'left';
}

function drawQR(ctx, text, x, y, size) {
  const q = new QRCode(-1, QRErrorCorrectLevel.L);
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const k = ctx.getTransform().a || 1;
  const m = Math.max(1, Math.floor((size * k) / (n + 4))) / k;
  const side = m * (n + 4);
  const ox = x + (size - side) / 2;
  const oy = y + (size - side) / 2;
  ctx.fillStyle = '#fbf7ec';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#B8965A';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
  ctx.fillStyle = '#1A1510';
  for (let r = 0; r < n; r += 1)
    for (let c = 0; c < n; c += 1) if (q.isDark(r, c)) ctx.fillRect(ox + (c + 2) * m, oy + (r + 2) * m, m, m);
}

const F = {
  title: '700 30px Cinzel, Georgia, serif',
  label: '500 10.5px Inter, system-ui, sans-serif',
  flavour: 'italic 500 17px "Cormorant Garamond", Georgia, serif',
  caption: 'italic 500 15px "Cormorant Garamond", Georgia, serif',
  name: '400 16px "Special Elite", "Courier Prime", monospace',
  type: '400 10.5px "Courier Prime", monospace',
  typeBold: '700 10.5px "Courier Prime", monospace',
  tagTitle: '700 12px Cinzel, Georgia, serif',
  foot: '400 9.5px Inter, system-ui, sans-serif',
};

async function fontsReady() {
  if (!document.fonts) return;
  await Promise.all(
    [F.title, F.flavour, F.name, F.type, F.typeBold, F.tagTitle, F.label].map((f) =>
      document.fonts.load(f).catch(() => {}),
    ),
  );
}

const imgCache = new Map();
function loadImage(src) {
  if (!imgCache.has(src)) {
    imgCache.set(
      src,
      new Promise((res) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = src;
      }),
    );
  }
  return imgCache.get(src);
}

function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t}…`;
}

/** Team names and notes are capped in the editor (NAME_MAX, NOTE_MAX in teamActions.js); these keep any length inside the card. */
const TITLE_W = 620;

const spacedWidth = (ctx, text, spacing) =>
  ctx.measureText(text).width + ('letterSpacing' in ctx ? text.length * spacing : 0);

/** The team name on one line: the title font, shrunk until it fits maxW. Returns the width used. */
function titleFit(ctx, text, x, y, maxW = TITLE_W, spacing = 1.2) {
  let px = 30;
  const set = () => (ctx.font = `700 ${px}px Cinzel, Georgia, serif`);
  set();
  while (px > 12 && spacedWidth(ctx, text, spacing) > maxW) {
    px -= 0.5;
    set();
  }
  const t = spacedWidth(ctx, text, spacing) > maxW ? fit(ctx, text, maxW - text.length * spacing) : text;
  spaced(ctx, t, x, y, spacing);
  const w = spacedWidth(ctx, t, spacing);
  ctx.font = F.title;
  return w;
}

const titleWidth = (ctx, text, maxW = TITLE_W) => {
  const o = ctx.font;
  let px = 30;
  ctx.font = `700 ${px}px Cinzel, Georgia, serif`;
  while (px > 12 && spacedWidth(ctx, text, 1.2) > maxW) ctx.font = `700 ${(px -= 0.5)}px Cinzel, Georgia, serif`;
  const w = Math.min(maxW, spacedWidth(ctx, text, 1.2));
  ctx.font = o;
  return w;
};

/** Break text into lines no wider than maxW, splitting long words if needed. */
function lineBreak(ctx, text, maxW) {
  const out = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    let w = word;
    while (ctx.measureText(w).width > maxW) {
      let k = w.length;
      while (k > 1 && ctx.measureText(w.slice(0, k)).width > maxW) k--;
      if (line) out.push(line), (line = '');
      out.push(w.slice(0, k));
      w = w.slice(k);
    }
    const t = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(t).width > maxW) out.push(line), (line = w);
    else line = t;
  }
  if (line) out.push(line);
  return out;
}

/**
 * The team note in italics, wrapped into the box (maxW × maxH) and shrunk until it fits.
 * The last line sits on baseline y; align 'left' or 'right' at x. Returns the widest line.
 */
function noteFit(ctx, text, x, y, maxW, maxH, align = 'right', centreTop = null) {
  let px = 17;
  let lines;
  for (; ; px -= 0.5) {
    ctx.font = `italic 500 ${px}px "Cormorant Garamond", Georgia, serif`;
    lines = lineBreak(ctx, text, maxW);
    if (px <= 11 || (lines.length - 1) * px * 1.12 + px <= maxH) break;
  }
  const lh = px * 1.12;
  const fitsLines = Math.max(1, Math.floor((maxH - px) / lh) + 1);
  if (lines.length > fitsLines) {
    lines = lines.slice(0, fitsLines);
    lines[fitsLines - 1] = fit(ctx, lines[fitsLines - 1], maxW);
  }
  // centred in a box starting at centreTop, or sitting on baseline y
  if (centreTop !== null) y = centreTop + (maxH + (lines.length - 1) * lh + px * 0.7) / 2;
  ctx.textAlign = align;
  lines.forEach((l, i) => ctx.fillText(l, x, y - (lines.length - 1 - i) * lh));
  ctx.textAlign = 'left';
  return Math.max(...lines.map((l) => ctx.measureText(l).width));
}

/** Width the note needs on one line at full size (for sizing the sticky note). */
const noteWidth = (ctx, text) => {
  const o = ctx.font;
  ctx.font = F.flavour;
  const w = ctx.measureText(text).width;
  ctx.font = o;
  return w;
};

function spaced(ctx, text, x, y, spacing) {
  // letter-spaced text (canvas letterSpacing where supported)
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
  } else ctx.fillText(text, x, y);
}

/**
 * drawImage with good downscaling: big pictures shrunk to a small spot are halved
 * step by step first (one big jump in a canvas skips pixels and looks jagged),
 * then drawn with high-quality smoothing at the output's real pixel size.
 */
function drawHQ(ctx, im, sx, sy, sw, sh, dx, dy, dw, dh) {
  const k = Math.abs(ctx.getTransform().a) || 1;
  const tw = Math.max(1, Math.round(dw * k));
  const th = Math.max(1, Math.round(dh * k));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (sw <= tw * 2 && sh <= th * 2) {
    ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
    return;
  }
  let src = im;
  let x = sx;
  let y = sy;
  let w = sw;
  let h = sh;
  while (w > tw * 2 || h > th * 2) {
    const nw = Math.max(tw, Math.round(w / 2));
    const nh = Math.max(th, Math.round(h / 2));
    const c = document.createElement('canvas');
    c.width = nw;
    c.height = nh;
    const o = c.getContext('2d');
    o.imageSmoothingEnabled = true;
    o.imageSmoothingQuality = 'high';
    o.drawImage(src, x, y, w, h, 0, 0, nw, nh);
    src = c;
    x = 0;
    y = 0;
    w = nw;
    h = nh;
  }
  ctx.drawImage(src, 0, 0, w, h, dx, dy, dw, dh);
}

function cover(ctx, im, x, y, w, h) {
  if (!im) return;
  const s = Math.max(w / im.width, h / im.height);
  const sw = w / s;
  const sh = h / s;
  drawHQ(ctx, im, (im.width - sw) / 2, (im.height - sh) * 0.4, sw, sh, x, y, w, h);
}

function pin(ctx, x, y, brass) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3;
  const g = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 9);
  if (brass) {
    g.addColorStop(0, '#FFF3D0');
    g.addColorStop(0.35, '#E2C27A');
    g.addColorStop(0.8, '#9A7420');
    g.addColorStop(1, '#5E4410');
  } else {
    g.addColorStop(0, '#FFB3A8');
    g.addColorStop(0.35, '#D5433B');
    g.addColorStop(0.8, '#8E1D1D');
    g.addColorStop(1, '#5E1010');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paper(ctx, x, y, w, h, base) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const g = ctx.createRadialGradient(x + w * 0.15, y + h * 0.1, 0, x + w * 0.15, y + h * 0.1, Math.max(w, h));
  g.addColorStop(0, 'rgba(255,255,255,0.35)');
  g.addColorStop(0.6, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(120,90,40,0.15)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function corner(ctx, x, y, sx, sy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = '#C9A86A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, 61);
  ctx.lineTo(3, 14);
  ctx.quadraticCurveTo(3, 3, 14, 3);
  ctx.lineTo(61, 3);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, 61);
  ctx.lineTo(10, 20);
  ctx.quadraticCurveTo(10, 10, 20, 10);
  ctx.lineTo(61, 10);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(18, 30);
  ctx.quadraticCurveTo(18, 18, 30, 18);
  ctx.quadraticCurveTo(24, 22, 24, 30);
  ctx.quadraticCurveTo(24, 38, 32, 38);
  ctx.quadraticCurveTo(38, 38, 38, 32);
  ctx.stroke();
  ctx.fillStyle = '#C9A86A';
  ctx.translate(7.5, 7.5);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-3.5, -3.5, 7, 7);
  ctx.restore();
}

function luggageTag(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + 14, y + h);
  ctx.lineTo(x, y + h / 2);
  ctx.closePath();
  ctx.fillStyle = '#DCC9A0';
  ctx.fill();
  ctx.strokeStyle = '#B79E6C';
  ctx.stroke();
  ctx.fillStyle = '#F5EFE1';
  ctx.beginPath();
  ctx.arc(x + 16, y + h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1A1510';
  ctx.font = F.tagTitle;
  spaced(ctx, title.toUpperCase(), x + 30, y + 20, 1.2);
  ctx.restore();
}

/**
 * Renders the team file to a canvas.
 * file: { name, note, onField, slots: [{ char, motive, impl, epi, psyche, boosts }] }
 */
export async function renderTeamCard(file, { scale = 2, fileNo = 'I', layout = 'board' } = {}) {
  if (layout === 'build') return renderBuild(file, { scale, fileNo, style: 'cork' });
  if (layout === 'build-clip') return renderBuild(file, { scale, fileNo, style: 'navy' });
  await fontsReady();
  const members = file.slots.map((s) => (s.char ? CHARACTER_BY_ID[s.char] : null));
  const imgs = await Promise.all(
    members.map(async (c) =>
      c
        ? {
            photo: await loadImage(art.portrait(c.id)),
            attr: c.attribute ? await loadImage(art.attribute(c.attribute)) : null,
            ident: c.identity ? await loadImage(art.identity(c.identity)) : null,
            style: c.role.label ? await loadImage(art.combatStyle(c.role.label)) : null,
          }
        : null,
    ),
  );
  const attrIcons = {};
  for (const c of members)
    if (c?.attribute && !attrIcons[c.attribute]) attrIcons[c.attribute] = await loadImage(art.attribute(c.attribute));

  const cv = document.createElement('canvas');
  cv.width = CARD_W * scale;
  cv.height = CARD_H * scale;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';

  // Navy rim with brass rules and corner flourishes
  const bg = ctx.createRadialGradient(600, 260, 50, 600, 300, 700);
  bg.addColorStop(0, '#18224A');
  bg.addColorStop(1, '#0A1028');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = '#8A7448';
  ctx.lineWidth = 1;
  ctx.strokeRect(9.5, 9.5, CARD_W - 19, CARD_H - 19);

  const P = { x: 24, y: 24, w: CARD_W - 48, h: CARD_H - 48 };
  paper(ctx, P.x, P.y, P.w, P.h, '#E9E1CF');
  ctx.strokeStyle = '#B8965A';
  ctx.lineWidth = 2;
  ctx.strokeRect(P.x + 1, P.y + 1, P.w - 2, P.h - 2);
  ctx.lineWidth = 1;
  ctx.strokeRect(P.x - 4.5, P.y - 4.5, P.w + 9, P.h + 9);
  corner(ctx, 4, 4, 1, 1);
  corner(ctx, CARD_W - 4, 4, -1, 1);
  corner(ctx, 4, CARD_H - 4, 1, -1);
  corner(ctx, CARD_W - 4, CARD_H - 4, -1, -1);

  // Header
  const L = P.x + 30;
  const R = P.x + P.w - 30;
  ctx.fillStyle = '#6E5527';
  ctx.font = F.label;
  spaced(ctx, `SILVER PALACE · S.T.A.T.S. CASE FILE · TEAM FILE NO. ${fileNo}`, L, P.y + 30, 2.4);
  ctx.fillStyle = '#1A1510';
  ctx.font = F.title;
  const usedT = titleFit(ctx, file.name || 'Team File', L, P.y + 66);
  if (file.note) {
    ctx.fillStyle = '#5A4E3E';
    noteFit(ctx, file.note, R, P.y + 68, Math.min(460, R - L - usedT - 40), 40);
  }
  ctx.strokeStyle = '#B8A57E';
  ctx.beginPath();
  ctx.moveTo(L, P.y + 80.5);
  ctx.lineTo(R, P.y + 80.5);
  ctx.stroke();

  // Columns
  const colW = 263;
  const gap = (R - L - colW * 4) / 3;
  const top = P.y + 104;
  const photoW = 226;
  const photoH = 206;
  const pins = [];
  for (let i = 0; i < 4; i++) pins.push([L + i * (colW + gap) + colW / 2, top - 4]);

  // red string between the photo pins (drawn before the photos' pins)
  ctx.save();
  ctx.strokeStyle = 'rgba(163,42,42,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(pins[0][0], pins[0][1]);
  for (let i = 1; i < 4; i++)
    ctx.quadraticCurveTo((pins[i - 1][0] + pins[i][0]) / 2, pins[i][1] + 30, pins[i][0], pins[i][1]);
  ctx.stroke();
  ctx.restore();

  members.forEach((c, i) => {
    const cx = L + i * (colW + gap);
    const mid = cx + colW / 2;
    const s = file.slots[i];
    // Photo
    ctx.save();
    ctx.translate(mid, top + 120);
    ctx.rotate((TILT[i] * Math.PI) / 180);
    const px = -photoW / 2;
    const py = -120;
    ctx.shadowColor = 'rgba(40,30,15,0.35)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(px, py, photoW, photoH + 36);
    ctx.shadowColor = 'transparent';
    const ix = px + 5;
    const iy = py + 5;
    const iw = photoW - 10;
    if (c) {
      cover(ctx, imgs[i].photo, ix, iy, iw, photoH);
      // soft vignette
      const v = ctx.createRadialGradient(
        ix + iw / 2,
        iy + photoH / 2,
        photoH * 0.35,
        ix + iw / 2,
        iy + photoH / 2,
        photoH * 0.8,
      );
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(30,20,8,0.3)');
      ctx.fillStyle = v;
      ctx.fillRect(ix, iy, iw, photoH);
      // badges
      const b = 26;
      if (imgs[i].attr) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ix + 8 + b / 2, iy + 8 + b / 2, b / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(imgs[i].attr, ix + 8, iy + 8, b, b);
        ctx.restore();
      }
      if (imgs[i].ident) ctx.drawImage(imgs[i].ident, ix + 8, iy + 12 + b, b, b);
      // rarity strip
      const rg = ctx.createLinearGradient(ix, 0, ix + iw, 0);
      if (c.rarity === 5) {
        rg.addColorStop(0, '#8A6A2C');
        rg.addColorStop(0.5, '#F4E3AE');
        rg.addColorStop(1, '#C9A04A');
      } else {
        rg.addColorStop(0, '#8E6BC4');
        rg.addColorStop(1, '#8E6BC4');
      }
      ctx.fillStyle = rg;
      ctx.fillRect(ix, iy + photoH + 3, iw, 3);
      if (file.onField === i) {
        ctx.save();
        ctx.translate(ix + 12, iy + photoH - 14);
        ctx.rotate((-7 * Math.PI) / 180);
        ctx.fillStyle = 'rgba(247,243,234,0.85)';
        ctx.fillRect(0, -14, 82, 19);
        ctx.strokeStyle = '#9E2A2B';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, -14, 82, 19);
        ctx.fillStyle = '#9E2A2B';
        ctx.font = '700 10px Cinzel, serif';
        spaced(ctx, 'ON FIELD', 9, 0, 1.6);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#D9CFB8';
      ctx.fillRect(ix, iy, iw, photoH);
      ctx.fillStyle = '#8A7A5A';
      ctx.font = F.caption;
      ctx.textAlign = 'center';
      ctx.fillText('Vacant', ix + iw / 2, iy + photoH / 2);
      ctx.textAlign = 'left';
    }
    // caption
    ctx.font = F.caption;
    ctx.fillStyle = '#3A3226';
    ctx.fillText(`Subject ${NUM[i]}`, px + 8, py + photoH + 28);
    if (c?.title) {
      ctx.fillStyle = '#7A6A50';
      ctx.textAlign = 'right';
      ctx.fillText(fit(ctx, c.title, 120), px + photoW - 8, py + photoH + 28);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    pin(ctx, mid, top - 4, c?.isDetective);

    // Typed record
    const ty = top + photoH + 52;
    const th = 138;
    ctx.save();
    ctx.shadowColor = 'rgba(60,45,20,0.22)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    paper(ctx, cx, ty, colW, th, '#F4EEDD');
    ctx.restore();
    ctx.fillStyle = c ? (c.rarity === 5 ? '#C9A04A' : '#8E6BC4') : '#B9A886';
    ctx.fillRect(cx, ty, colW, 3);
    pin(ctx, mid, ty + 2, true);
    const tx = cx + 14;
    const tr = cx + colW - 14;
    if (c) {
      ctx.fillStyle = '#1A1510';
      ctx.font = F.name;
      spaced(ctx, fit(ctx, c.name.toUpperCase(), 150), tx, ty + 30, 0.6);
      ctx.font = F.type;
      ctx.textAlign = 'right';
      ctx.fillStyle = c.rarity === 5 ? '#8A6418' : '#6A4A9E';
      const stars = c.rarity ? '★'.repeat(c.rarity) : '';
      const lv = ` P${s.psyche ?? 0}`;
      ctx.fillText(stars, tr - ctx.measureText(lv).width, ty + 29);
      ctx.fillStyle = '#4A3F30';
      ctx.fillText(lv, tr, ty + 29);
      ctx.textAlign = 'left';
      ctx.strokeStyle = '#A99878';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(tx, ty + 38.5);
      ctx.lineTo(tr, ty + 38.5);
      ctx.stroke();
      ctx.setLineDash([]);
      if (imgs[i].style) ctx.drawImage(imgs[i].style, tx, ty + 46, 18, 18);
      ctx.font = F.typeBold;
      ctx.fillStyle = '#1A1510';
      const styleText = `${c.role.label ?? '?'} / ${c.identity ?? '?'}`;
      ctx.fillText(fit(ctx, styleText, colW - 60), tx + 24, ty + 59);
      ctx.fillStyle = attrColor(c.attribute);
      ctx.beginPath();
      ctx.arc(tr - 4, ty + 55, 4, 0, Math.PI * 2);
      ctx.fill();
      const rows = [
        ['MOTIVE', MOTIVE_BY_ID[s.motive]?.name],
        ['IMPLEMENTS', IMPLEMENT_BY_ID[s.impl]?.name],
        ['EPIPHANY', EPIPHANY_BY_ID[s.epi]?.name],
      ];
      rows.forEach(([k, v], r) => {
        const y = ty + 84 + r * 20;
        ctx.font = F.type;
        ctx.fillStyle = '#7A6440';
        ctx.fillText(k, tx, y);
        ctx.font = F.typeBold;
        ctx.fillStyle = v ? '#2A241C' : '#9A8A6A';
        shrinkFit(ctx, v ?? 'None', tx + 68, y, tr - tx - 68, 10.5, 6.5, 700, '"Courier Prime", monospace');
        ctx.strokeStyle = 'rgba(185,168,134,0.8)';
        ctx.setLineDash([1, 2]);
        ctx.beginPath();
        ctx.moveTo(tx + 68, y + 5.5);
        ctx.lineTo(tr, y + 5.5);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    } else {
      ctx.font = F.type;
      ctx.fillStyle = '#9A8A6A';
      ctx.fillText('No subject on file.', tx, ty + 34);
    }
  });

  // Luggage tags
  const tagY = P.y + P.h - 88;
  const tagH = 48;
  const QR = 84;
  const tw = [(R - L) * 0.42, (R - L) * 0.25, (R - L) * 0.33 - 28 - QR - 14];
  let x = L;
  // Team Boosts
  luggageTag(ctx, x, tagY, tw[0] - 14, tagH, 'Catalysts');
  const boosts = file.slots.flatMap((sl, i) =>
    members[i] ? sl.boosts.map((b) => CATALYST_BY_ID[b]?.name).filter(Boolean) : [],
  );
  ctx.font = F.type;
  ctx.fillStyle = '#3A3226';
  const catText = boosts.length ? boosts.join(' · ') : 'None';
  const catMax = tw[0] - 54;
  ctx.font = F.type;
  if (ctx.measureText(catText).width <= catMax) ctx.fillText(catText, x + 30, tagY + 38);
  else {
    const half = Math.ceil(boosts.length / 2);
    const two = [boosts.slice(0, half).join(' · '), boosts.slice(half).join(' · ')];
    let cp = 9;
    const setF = () => (ctx.font = `400 ${cp}px "Courier Prime", monospace`);
    setF();
    while (cp > 5 && two.some((t) => ctx.measureText(t).width > catMax)) {
      cp -= 0.25;
      setF();
    }
    two.forEach((t, i) => ctx.fillText(t, x + 30, tagY + 31 + i * 11));
  }
  x += tw[0];
  // Attributes
  luggageTag(ctx, x, tagY, tw[1] - 14, tagH, 'Attributes');
  const counts = {};
  members.forEach((c) => c?.attribute && (counts[c.attribute] = (counts[c.attribute] ?? 0) + 1));
  let ax = x + 30;
  ctx.font = F.typeBold;
  for (const [a, n] of Object.entries(counts)) {
    const ic = attrIcons[a];
    if (ic) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax + 8, tagY + 34, 8, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(ic, ax, tagY + 26, 16, 16);
      ctx.restore();
    }
    ctx.fillStyle = '#1A1510';
    const t = `×${n}`;
    ctx.fillText(t, ax + 19, tagY + 38);
    ax += 22 + ctx.measureText(t).width + 10;
  }
  x += tw[1];
  // Roles
  luggageTag(ctx, x, tagY, tw[2], tagH, 'Roles');
  ctx.font = F.type;
  ctx.fillStyle = '#3A3226';
  shrinkFit(
    ctx,
    members
      .filter(Boolean)
      .map((c) => c.role.function ?? '?')
      .join(' · ') || 'None',
    x + 30,
    tagY + 38,
    tw[2] - 48,
    10.5,
    6,
    400,
    '"Courier Prime", monospace',
  );

  // Footer
  ctx.font = F.foot;
  ctx.fillStyle = '#5A4E3E';
  const code = encodeTeam(file);
  // Stops short of the QR code, which reaches down past this line.
  footerLine(ctx, code, L, R - QR - 14, P.y + P.h - 14);
  drawQR(ctx, qrText(code), R - QR, tagY - 18, QR);
  return cv;
}

/* ---------------------------------------------------------------------------
   Shared bits for the Build sheet and Simplified layouts
--------------------------------------------------------------------------- */
const BASE_URL = import.meta.env.BASE_URL;
const motiveArtSrc = (id, who) =>
  MOTIVE_ART.has(id) ? `${BASE_URL}motives/${MOTIVE_ART_BY_DETECTIVE[id]?.[who] ?? id}.jpg` : null;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const initials = (name) =>
  (name || '?')
    .replace(/^The\s+/i, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !/^(of|and|the|a)$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

/** A square gear icon: the picture when the site has it, else a lettered placeholder. */
function gearIcon(ctx, im, name, x, y, s, tone = '#5A4114') {
  ctx.save();
  rr(ctx, x, y, s, s, 6);
  ctx.fillStyle = im ? '#1E2238' : '#F1E7CF';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = im ? '#8A7448' : '#9C8350';
  if (!im) ctx.setLineDash([3, 2]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (im) {
    ctx.clip();
    const k = Math.min(s / im.width, s / im.height) * 0.92;
    ctx.drawImage(im, x + (s - im.width * k) / 2, y + (s - im.height * k) / 2, im.width * k, im.height * k);
  } else if (name) {
    ctx.fillStyle = tone;
    ctx.font = `700 ${Math.round(s * 0.36)}px Cinzel, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(initials(name), x + s / 2, y + s / 2 + s * 0.13);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

/** A postage stamp with perforated edges holding a crop of the Motive's art. */
function stamp(ctx, im, x, y, w, h, tilt = 0, label = '') {
  const k = ctx.getTransform().a || 1;
  const off = document.createElement('canvas');
  const pad = 10;
  off.width = Math.ceil((w + pad * 2) * k);
  off.height = Math.ceil((h + pad * 2) * k);
  const o = off.getContext('2d');
  o.scale(k, k);
  o.translate(pad, pad);
  // stamp paper
  o.fillStyle = '#FFFFFF';
  o.fillRect(0, 0, w, h);
  // picture, cropped inside the Motive card's silver frame
  const m = 7;
  if (im) {
    const sx = im.width * 0.08;
    const sy = im.height * 0.08;
    const sw = im.width * 0.84;
    const sh = im.height * 0.84;
    const iw = w - m * 2;
    const ih = h - m * 2 - (label ? 11 : 0);
    const s = Math.max(iw / sw, ih / sh);
    const cw = iw / s;
    const ch = ih / s;
    drawHQ(o, im, sx + (sw - cw) / 2, sy + (sh - ch) * 0.45, cw, ch, m, m, iw, ih);
    o.strokeStyle = 'rgba(60,45,20,0.35)';
    o.lineWidth = 0.8;
    o.strokeRect(m + 0.4, m + 0.4, iw - 0.8, ih - 0.8);
  } else {
    o.fillStyle = '#E3D8BF';
    o.fillRect(m, m, w - m * 2, h - m * 2 - (label ? 11 : 0));
    o.fillStyle = '#8A7A5A';
    o.font = 'italic 500 12px "Cormorant Garamond", Georgia, serif';
    o.textAlign = 'center';
    o.fillText(label ? 'No art yet' : 'No Motive', w / 2, h / 2);
    o.textAlign = 'left';
  }
  if (label) {
    o.fillStyle = '#6E5527';
    o.font = '700 7.5px Inter, system-ui, sans-serif';
    o.textAlign = 'right';
    o.fillText(label, w - m, h - 5);
    o.textAlign = 'left';
  }
  // perforations: punch half-circles along every edge
  o.globalCompositeOperation = 'destination-out';
  const r = 2.6;
  const step = 7.2;
  for (let px = step / 2; px < w; px += step) {
    o.beginPath();
    o.arc(px, 0, r, 0, Math.PI * 2);
    o.fill();
    o.beginPath();
    o.arc(px, h, r, 0, Math.PI * 2);
    o.fill();
  }
  for (let py = step / 2; py < h; py += step) {
    o.beginPath();
    o.arc(0, py, r, 0, Math.PI * 2);
    o.fill();
    o.beginPath();
    o.arc(w, py, r, 0, Math.PI * 2);
    o.fill();
  }
  ctx.save();
  ctx.translate(Math.round((x + w / 2) * k) / k, Math.round((y + h / 2) * k) / k);
  if (tilt) ctx.rotate((tilt * Math.PI) / 180);
  ctx.shadowColor = 'rgba(40,30,15,0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(off, -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2);
  ctx.restore();
}

function wrap(ctx, text, x, y, max, lh, lines = 2) {
  const words = (text || '').split(/\s+/);
  let line = '';
  let n = 0;
  for (let i = 0; i < words.length; i++) {
    const t = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(t).width > max && line) {
      if (n === lines - 1) {
        ctx.fillText(fit(ctx, `${line} ${words.slice(i).join(' ')}`, max), x, y + n * lh);
        return n + 1;
      }
      ctx.fillText(line, x, y + n * lh);
      n += 1;
      line = words[i];
    } else line = t;
  }
  if (line) ctx.fillText(line, x, y + n * lh);
  return n + 1;
}

async function loadMembers(file) {
  const members = file.slots.map((s) => (s.char ? CHARACTER_BY_ID[s.char] : null));
  const imgs = await Promise.all(
    members.map(async (c, i) => {
      if (!c) return null;
      const s = file.slots[i];
      const ma = s.motive && motiveArtSrc(s.motive, c.isDetective ? c.id : undefined);
      const ia = s.impl && gearArt.implement(s.impl);
      const ea = s.epi && gearArt.epiphany(s.epi);
      return {
        photo: await loadImage(art.portrait(c.id)),
        attr: c.attribute ? await loadImage(art.attribute(c.attribute)) : null,
        ident: c.identity ? await loadImage(art.identity(c.identity)) : null,
        style: c.role.label ? await loadImage(art.combatStyle(c.role.label)) : null,
        motive: ma ? await loadImage(ma) : null,
        impl: ia ? await loadImage(ia) : null,
        epi: ea ? await loadImage(ea) : null,
      };
    }),
  );
  return { members, imgs };
}

function frameAndHeader(ctx, file, fileNo, kicker) {
  const bg = ctx.createRadialGradient(600, 260, 50, 600, 300, 700);
  bg.addColorStop(0, '#18224A');
  bg.addColorStop(1, '#0A1028');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = '#8A7448';
  ctx.lineWidth = 1;
  ctx.strokeRect(9.5, 9.5, CARD_W - 19, CARD_H - 19);
  corner(ctx, 4, 4, 1, 1);
  corner(ctx, CARD_W - 4, 4, -1, 1);
  corner(ctx, 4, CARD_H - 4, 1, -1);
  corner(ctx, CARD_W - 4, CARD_H - 4, -1, -1);
  ctx.fillStyle = '#C9A86A';
  ctx.font = F.label;
  spaced(ctx, `SILVER PALACE · ${kicker} · TEAM FILE NO. ${fileNo}`, 52, 52, 2.4);
  ctx.fillStyle = '#F4EEDD';
  ctx.font = F.title;
  const usedT = titleFit(ctx, file.name || 'Team File', 52, 88);
  if (file.note) {
    ctx.fillStyle = '#B9B2C9';
    noteFit(ctx, file.note, CARD_W - 52, 88, Math.min(460, CARD_W - 104 - usedT - 40), 34);
  }
}

function footerAndQR(ctx, file, qrX, qrY, QR, light = true, right = CARD_W - 52, fy = CARD_H - 30) {
  const code = encodeTeam(file);
  drawQR(ctx, qrText(code), qrX, qrY, QR);
  ctx.font = F.foot;
  ctx.fillStyle = light ? '#B9B3C8' : '#5A4E3E';
  footerLine(ctx, code, 52, right, fy);
}

function stars(n) {
  return n ? '★'.repeat(n) : '';
}

const fmt = (n) => (n == null ? '—' : Math.round(n).toLocaleString('en-US'));

/* ---------------------------------------------------------------------------
   Build sheet: each member's stats and gear, Motives as stamps
--------------------------------------------------------------------------- */
/** Write `text` on one line, shrinking the font (down to `min` px) until it fits `max`. */
function shrinkFit(ctx, text, x, y, max, size, min, weight, family) {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > min && ctx.measureText(text).width > max) {
    px -= 0.5;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  ctx.fillText(fit(ctx, text, max), x, y);
}

/**
 * A window of Epiphany Ending Effects: a 2 × 2 grid of lines with their value,
 * and a bar underneath with one segment per dot. Empty cells are dashed.
 */
function endingsWindow(ctx, lines, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#A88F5C';
  ctx.lineWidth = 1;
  rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4);
  ctx.stroke();
  if (!lines.length) {
    ctx.font = 'italic 500 13px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#6E5B38';
    ctx.textAlign = 'center';
    ctx.fillText('None picked yet', x + w / 2, y + h / 2 + 4);
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }
  const cw = (w - 11) / 2;
  const ch = (h - 11) / 2;
  for (let k = 0; k < 4; k++) {
    const cx = x + 4 + (k % 2) * (cw + 3);
    const cy = y + 4 + Math.floor(k / 2) * (ch + 3);
    const a = lines[k];
    if (!a) {
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(140,115,70,0.45)';
      rr(ctx, cx + 0.5, cy + 0.5, cw - 1, ch - 1, 3);
      ctx.stroke();
      ctx.setLineDash([]);
      continue;
    }
    const line = ADDENDUM_BY_ID[a.id];
    ctx.fillStyle = '#F1E6CC';
    rr(ctx, cx, cy, cw, ch, 3);
    ctx.fill();
    const val = addendumValue(a.id, a.up);
    ctx.font = '700 9.5px "Courier Prime", monospace';
    const vw = ctx.measureText(val).width;
    ctx.fillStyle = '#6B4A0C';
    ctx.fillText(val, cx + cw - 4 - vw, cy + 11);
    ctx.fillStyle = '#1A1510';
    shrinkFit(ctx, line.short, cx + 4, cy + 11, cw - 12 - vw, 9.5, 6.5, 700, '"Courier Prime", monospace');
    const sw = (cw - 8 - (line.max - 1) * 2) / line.max;
    for (let n = 0; n < line.max; n++) {
      ctx.fillStyle = n < a.up ? '#A87B1E' : 'rgba(140,115,70,0.25)';
      ctx.fillRect(cx + 4 + n * (sw + 2), cy + ch - 4.5, sw, 2);
    }
  }
  ctx.restore();
}

/** A strip of translucent masking tape with torn ends, centred on (cx, cy). */
function tape(ctx, cx, cy, w, h, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const tooth = (side) => {
    const pts = [];
    const n = Math.max(4, Math.round(h / 3));
    for (let i = 0; i <= n; i++) pts.push([side * (w / 2) + side * (i % 2 ? -1.6 : 0.6), -h / 2 + (h * i) / n]);
    return pts;
  };
  const left = tooth(-1);
  const right = tooth(1).reverse();
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  left.forEach(([x, y]) => ctx.lineTo(x, y));
  right.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.shadowColor = 'rgba(40,20,5,0.25)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = 'rgba(236,224,190,0.82)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.clip();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.28)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(120,95,50,0.12)');
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2 - 3, -h / 2, w + 6, h);
  ctx.strokeStyle = 'rgba(150,125,80,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** A sheet of paper pinned to the cork board, with a rarity strip along the top. */
function pinnedSheet(ctx, x, y, w, h, strip) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,5,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#FBF8F0';
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  paper(ctx, x, y, w, h, '#FBF8F0');
  ctx.fillStyle = strip;
  ctx.fillRect(x, y, w, 4);
  ctx.strokeStyle = 'rgba(120,95,50,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/** A clipboard: hardboard backing, a cream sheet, and a metal clip at the top. */
function clipboard(ctx, x, y, w, h, strip) {
  // board
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  rr(ctx, x, y, w, h, 12);
  const bd = ctx.createLinearGradient(x, y, x + w, y + h);
  bd.addColorStop(0, '#8A5A32');
  bd.addColorStop(0.5, '#6E4524');
  bd.addColorStop(1, '#5A3619');
  ctx.fillStyle = bd;
  ctx.fill();
  ctx.restore();
  // faint wood-fibre streaks and a bevelled edge
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.clip();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#F5D7A8';
  for (let k = 0; k < 14; k++) {
    const yy = y + ((k * 37) % h);
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.bezierCurveTo(x + w * 0.3, yy + 6, x + w * 0.7, yy - 5, x + w, yy + 3);
    ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 11.5);
  ctx.strokeStyle = 'rgba(255,220,170,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // sheet of paper
  const px = x + 8;
  const py = y + 18;
  const pw = w - 16;
  const ph = h - 26;
  ctx.save();
  ctx.shadowColor = 'rgba(30,15,0,0.35)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#FBF8F0';
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  paper(ctx, px, py, pw, ph, '#FBF8F0');
  ctx.fillStyle = strip;
  ctx.fillRect(px, py, pw, 4);
  // metal clip
  const cw = 92;
  const cx = x + (w - cw) / 2;
  const cy = y - 8;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  rr(ctx, cx, cy + 10, cw, 26, 5);
  const mg = ctx.createLinearGradient(0, cy + 10, 0, cy + 36);
  mg.addColorStop(0, '#F4F5F8');
  mg.addColorStop(0.45, '#B9BCC6');
  mg.addColorStop(1, '#7C808C');
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.restore();
  rr(ctx, cx + 0.5, cy + 10.5, cw - 1, 25, 5);
  ctx.strokeStyle = '#5E626E';
  ctx.lineWidth = 1;
  ctx.stroke();
  // lever ring
  ctx.beginPath();
  ctx.ellipse(x + w / 2, cy + 10, 20, 10, 0, Math.PI, 0);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#8D919C';
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E8EAF0';
  ctx.stroke();
  // rivets
  [cx + 12, cx + cw - 12].forEach((rx) => {
    ctx.beginPath();
    ctx.arc(rx, cy + 23, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#6A6E7A';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx - 0.8, cy + 22.2, 1.1, 0, Math.PI * 2);
    ctx.fillStyle = '#F4F5F8';
    ctx.fill();
  });
}

/** The cork detective board: dark wooden frame, speckled cork, soft vignette. */
function corkBoard(ctx) {
  const fr = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  fr.addColorStop(0, '#4A2C17');
  fr.addColorStop(0.5, '#3A2211');
  fr.addColorStop(1, '#2C190B');
  ctx.fillStyle = fr;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const ix = 16;
  const iy = 16;
  const iw = CARD_W - 32;
  const ih = CARD_H - 34;
  ctx.fillStyle = '#B9844E';
  ctx.fillRect(ix, iy, iw, ih);
  // cork speckles from a fixed seed, so every export looks the same
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 4200; k++) {
    const x = ix + rnd() * iw;
    const y = iy + rnd() * ih;
    const r = 0.5 + rnd() * 1.6;
    ctx.fillStyle = rnd() < 0.55 ? `rgba(90,50,20,${0.18 + rnd() * 0.25})` : `rgba(240,200,150,${0.15 + rnd() * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const v = ctx.createRadialGradient(CARD_W / 2, CARD_H / 2, CARD_H * 0.35, CARD_W / 2, CARD_H / 2, CARD_W * 0.7);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(40,20,5,0.4)');
  ctx.fillStyle = v;
  ctx.fillRect(ix, iy, iw, ih);
  // inner shadow under the frame
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(ix + 1.5, iy + 1.5, iw - 3, ih - 3);
}

/** Header for the cork board: an index card with the title, and a sticky note. */
function corkHeader(ctx, file, fileNo) {
  corkBoard(ctx);
  const title = file.name || 'Team File';
  const tw = titleWidth(ctx, title);
  ctx.font = F.label;
  const kicker = `SILVER PALACE · BUILD SHEET · TEAM FILE NO. ${fileNo}`;
  const kw = ctx.measureText(kicker).width + kicker.length * 2.2;
  ctx.font = F.title;
  const cw = Math.max(380, tw + 72, kw + 90);
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,5,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#FBF8F0';
  ctx.fillRect(36, 24, cw, 68);
  ctx.restore();
  ctx.fillStyle = '#B23A36';
  ctx.fillRect(36, 43, cw, 1.5);
  ctx.strokeStyle = 'rgba(80,120,190,0.25)';
  ctx.lineWidth = 1;
  for (const ly of [62, 80]) {
    ctx.beginPath();
    ctx.moveTo(36, ly + 0.5);
    ctx.lineTo(36 + cw, ly + 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#6E5527';
  ctx.font = F.label;
  spaced(ctx, kicker, 70, 37, 2.2);
  ctx.fillStyle = '#1A1510';
  ctx.font = F.title;
  titleFit(ctx, title, 70, 78);
  tape(ctx, 48, 36, 54, 18, -0.62);
  tape(ctx, 36 + cw - 12, 36, 54, 18, 0.62);
  if (file.note) {
    const room = CARD_W - 40 - (36 + cw + 30);
    const nw = Math.min(room, Math.max(200, noteWidth(ctx, file.note) + 34));
    const nx = CARD_W - 40 - nw;
    ctx.save();
    ctx.shadowColor = 'rgba(40,20,5,0.4)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#F3DE7C';
    ctx.fillRect(nx, 24, nw, 68);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(nx, 24, nw, 9);
    ctx.fillStyle = '#3A2E10';
    noteFit(ctx, file.note, nx + 15, 82, nw - 30, 50, 'left', 36);
  }
}

async function renderBuild(file, { scale = 2, fileNo = 'I', style = 'navy' } = {}) {
  const cork = style === 'cork';
  await fontsReady();
  const { members, imgs } = await loadMembers(file);
  const boostIds = [...new Set(file.slots.flatMap((sl, i) => (members[i] ? sl.boosts : [])))];
  const boostImgs = await Promise.all(
    boostIds.map(async (b) => (gearArt.catalyst(b) ? loadImage(gearArt.catalyst(b)) : null)),
  );

  const cv = document.createElement('canvas');
  cv.width = CARD_W * scale;
  cv.height = CARD_H * scale;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(scale, scale);
  if (cork) corkHeader(ctx, file, fileNo);
  else frameAndHeader(ctx, file, fileNo, 'BUILD SHEET');

  const L = 44;
  const gap = 12;
  const colW = (CARD_W - L * 2 - gap * 3) / 4;
  const top = cork ? 104 : 100;
  const colH = cork ? 512 : 508;
  members.forEach((c, i) => {
    const x = L + i * (colW + gap);
    const s = file.slots[i];
    const strip = c ? (c.rarity === 5 ? '#C9A04A' : '#8E6BC4') : '#B9A886';
    if (cork) pinnedSheet(ctx, x, top, colW, colH, strip);
    else clipboard(ctx, x, top, colW, colH, strip);
    const T = top + (cork ? 14 : 24);
    const tx = x + 20;
    const tr = x + colW - 20;
    if (!c) {
      ctx.fillStyle = '#8A7A5A';
      ctx.font = F.caption;
      ctx.fillText('Vacant', tx, T + 40);
      return;
    }
    const im = imgs[i];
    // portrait as a Polaroid: white frame, deeper bottom edge, a slight tilt
    const ps = 64;
    const pf = 5;
    const pb = 15;
    ctx.save();
    ctx.translate(tx + (ps + pf * 2) / 2, T + 14 + (ps + pf + pb) / 2);
    // kept straight: turning a small picture even slightly resamples it and softens it
    const ox = -(ps + pf * 2) / 2;
    const oy = -(ps + pf + pb) / 2;
    ctx.shadowColor = 'rgba(30,20,8,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ox, oy, ps + pf * 2, ps + pf + pb);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(90,70,40,0.25)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(ox + 0.4, oy + 0.4, ps + pf * 2 - 0.8, ps + pf + pb - 0.8);
    cover(ctx, im.photo, ox + pf, oy + pf, ps, ps);
    ctx.fillStyle = c.rarity === 5 ? '#C9A04A' : '#8E6BC4';
    ctx.fillRect(ox + pf, oy + pf + ps + 4, ps, 2.5);
    if (im.attr) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ox + pf + ps - 7, oy + pf + ps - 7, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#0A1028';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(im.attr, ox + pf + ps - 17, oy + pf + ps - 17, 20, 20);
      ctx.restore();
    }
    ctx.restore();
    const nx = tx + ps + pf * 2 + 14;
    ctx.fillStyle = '#1A1510';
    shrinkFit(
      ctx,
      c.name.toUpperCase(),
      nx,
      T + 34,
      tr - nx,
      16,
      11,
      400,
      '"Special Elite", "Courier Prime", monospace',
    );
    ctx.font = F.typeBold;
    ctx.fillStyle = c.rarity === 5 ? '#7A5410' : '#5A3A90';
    ctx.fillText(stars(c.rarity), nx, T + 52);
    const sw = ctx.measureText(stars(c.rarity)).width;
    ctx.fillStyle = '#2E271D';
    ctx.fillText(`  P${s.psyche ?? 0}${file.onField === i ? ' · ON FIELD' : ''}`, nx + sw, T + 52);
    if (im.style) ctx.drawImage(im.style, nx, T + 59, 15, 15);
    ctx.fillStyle = '#231E16';
    shrinkFit(ctx, c.role.label ?? '?', nx + 19, T + 71, tr - nx - 19, 10.5, 8, 700, '"Courier Prime", monospace');
    ctx.fillStyle = '#5E4A28';
    shrinkFit(ctx, `Identity: ${c.identity ?? '?'}`, nx, T + 88, tr - nx, 10.5, 8, 400, '"Courier Prime", monospace');

    // Epiphany Ending Effects: a little window of up to four lines
    let y = T + 112;
    const mot = MOTIVE_BY_ID[s.motive];
    const mw = mot?.baseStatsLv80 ?? {};
    ctx.strokeStyle = '#A88F5C';
    ctx.beginPath();
    ctx.moveTo(tx, y - 8.5);
    ctx.lineTo(tr, y - 8.5);
    ctx.stroke();
    ctx.font = F.label;
    ctx.fillStyle = '#5A4114';
    spaced(ctx, 'EPIPHANY SUBSTATS', tx, y + 4, 1.2);
    endingsWindow(ctx, cleanAddenda(s.addenda), tx, y + 9, tr - tx, 48);
    y += 70;
    ctx.font = F.type;
    ctx.fillStyle = '#5E4A28';
    ctx.fillText('FOCUS', tx, y);
    ctx.font = F.typeBold;
    ctx.fillStyle = '#2A241C';
    const fl = wrap(ctx, statFocus(c).slice(0, 3).join(' · '), tx + 46, y, tr - tx - 46, 13, 2);
    y += (fl - 1) * 13;

    // weapon stamp
    y += 16;
    ctx.strokeStyle = '#A88F5C';
    ctx.beginPath();
    ctx.moveTo(tx, y + 0.5);
    ctx.lineTo(tr, y + 0.5);
    ctx.stroke();
    const stW = 104;
    const stH = 76;
    stamp(ctx, im.motive, tx + 2, y + 12, stW, stH, 0, mot ? stars(mot.rarity) : '');
    const wx = tx + stW + 14;
    ctx.font = F.label;
    ctx.fillStyle = '#5A4114';
    spaced(ctx, 'MOTIVE', wx, y + 24, 1.2);
    ctx.fillStyle = mot ? '#1A1510' : '#9A8A6A';
    const wname = mot ? mot.name.replace(/^The\s+/, '').replace(/\s+Mystery$/, '') : 'None';
    let wpx = 10.5;
    ctx.font = `700 ${wpx}px "Courier Prime", monospace`;
    const longest = () => Math.max(...wname.split(' ').map((w) => ctx.measureText(w).width));
    while (wpx > 8 && (longest() > tr - wx || ctx.measureText(wname).width > (tr - wx) * 2)) {
      wpx -= 0.5;
      ctx.font = `700 ${wpx}px "Courier Prime", monospace`;
    }
    const nameLines = wrap(ctx, wname, wx, y + 40, tr - wx, 13, 2);
    if (mot) {
      ctx.font = F.type;
      ctx.fillStyle = '#2E271D';
      shrinkFit(
        ctx,
        `ATK ${fmt(mw.atk)} · HP ${fmt(mw.hp)}`,
        wx,
        y + 40 + nameLines * 13 + 4,
        tr - wx,
        10.5,
        8,
        400,
        '"Courier Prime", monospace',
      );
    }

    // what the weapon does, under the stamp
    if (mot?.effectSummary) {
      ctx.font = 'italic 500 13px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#2E271D';
      y += (wrap(ctx, mot.effectSummary, tx, y + 106, tr - tx, 13.5, 3) - 2) * 13.5;
    }

    // gear set and bonus gear
    y += 130;
    const rows = [
      ['IMPLEMENTS', IMPLEMENT_BY_ID[s.impl], im.impl, (g) => (g?.bonus4pc ? `4-pc: ${g.bonus4pc}` : '')],
      [
        'EPIPHANY',
        EPIPHANY_BY_ID[s.epi],
        im.epi,
        (g) =>
          g?.mainStatMasterwork
            ? `${g.mainStatMasterwork.stat} ${g.mainStatMasterwork.value}${g.substatAtPlus5 ? ` · ${g.substatAtPlus5.stat} ${g.substatAtPlus5.value}` : ''}`
            : '',
      ],
    ];
    let ry = y;
    rows.forEach(([k, g, gi, sub]) => {
      gearIcon(ctx, gi, g?.name, tx, ry, 40);
      const gx = tx + 50;
      ctx.font = F.label;
      ctx.fillStyle = '#5A4114';
      spaced(ctx, k, gx, ry + 10, 1.2);
      ctx.fillStyle = g ? '#1A1510' : '#9A8A6A';
      shrinkFit(ctx, g?.name ?? 'None', gx, ry + 24, tr - gx, 10.5, 8, 700, '"Courier Prime", monospace');
      ctx.font = '400 9.5px "Courier Prime", monospace';
      ctx.fillStyle = '#2E271D';
      const sl = wrap(ctx, sub(g), gx, ry + 36, tr - gx, 11, 5);
      ry += Math.max(50, 30 + sl * 11 + 6);
    });
  });

  if (cork) {
    const pins = [0, 1, 2, 3].map((i) => [L + i * (colW + gap) + colW / 2, top + 8]);
    ctx.save();
    ctx.strokeStyle = 'rgba(150,30,30,0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pins[0][0], pins[0][1]);
    for (let i = 1; i < 4; i++)
      ctx.quadraticCurveTo((pins[i - 1][0] + pins[i][0]) / 2, pins[i][1] + 22, pins[i][0], pins[i][1]);
    ctx.stroke();
    ctx.restore();
    pins.forEach(([px, py]) => pin(ctx, px, py, false));
  }

  // team boosts: one row under the columns, label first
  const by = top + colH + (cork ? 8 : 10);
  const QR = cork ? 42 : 50;
  const qrX = CARD_W - 52 - QR;
  const bL = cork ? 48 : L + 22;
  if (cork) {
    // a paper strip pinned to the board, and the QR on its own little card
    ctx.save();
    ctx.shadowColor = 'rgba(40,20,5,0.45)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FBF7EC';
    ctx.fillRect(bL - 12, by - 2, qrX - 26 - (bL - 12), 32);
    ctx.fillRect(qrX - 5, by - 9, QR + 10, QR + 10);
    ctx.restore();
  }
  ctx.font = F.label;
  ctx.fillStyle = cork ? '#5A4114' : '#E2C78A';
  spaced(ctx, 'CATALYSTS', bL + (cork ? 10 : 0), by + 20, 2);
  let bx = bL + (cork ? 10 : 0) + ctx.measureText('CATALYSTS').width + 9 * 2 + 18;
  // every Catalyst shows: text and icons shrink together until the row fits
  const names = boostIds.map((id) => CATALYST_BY_ID[id]?.name ?? id);
  let z = 1;
  const catW = () => {
    ctx.font = `600 ${12 * z}px Inter, system-ui, sans-serif`;
    return names.reduce((t, nm) => t + ctx.measureText(nm).width + 46 * z, -16 * z);
  };
  while (z > 0.45 && bx + catW() > qrX - 40) z -= 0.02;
  names.forEach((nm, j) => {
    // the icons are round medallions, so they need no tile behind them
    if (boostImgs[j]) ctx.drawImage(boostImgs[j], bx - z, by + 14 - 13.5 * z, 27 * z, 27 * z);
    else gearIcon(ctx, null, nm, bx, by + 14 - 12 * z, 24 * z, '#5A4114');
    ctx.fillStyle = cork ? '#1A1510' : '#FFFFFF';
    ctx.font = `600 ${12 * z}px Inter, system-ui, sans-serif`;
    ctx.fillText(nm, bx + 30 * z, by + 14 + 4.5 * z);
    bx += ctx.measureText(nm).width + 46 * z;
  });
  if (!boostIds.length) {
    ctx.fillStyle = cork ? '#5E4A28' : '#C9C3D6';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.fillText('None', bx, by + 19);
  }
  if (cork) {
    const code = encodeTeam(file);
    drawQR(ctx, qrText(code), qrX, by - 4, QR);
    tape(ctx, bL - 12, by + 14, 40, 16, 1.42);
    tape(ctx, qrX - 26, by + 14, 40, 16, -1.42);
    tape(ctx, qrX + QR / 2, by - 11, 38, 12, -0.08);
    ctx.font = F.foot;
    ctx.fillStyle = '#F1E2C6';
    footerLine(ctx, code, 40, qrX - 16, CARD_H - 6);
  } else footerAndQR(ctx, file, qrX, by - 6, QR, true, qrX - 14, CARD_H - 22);
  return cv;
}

export const canvasToBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));

// shared with characterCard.js
export {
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
};
