// Draws a Team File as a case-board image (1200×675 at 1×): each member as a
// pinned photo tied with red string, a typed record of their gear underneath,
// and luggage tags for Team Boosts, Attributes and roles. Drawn on a canvas so
// it can be saved, copied or shared.
import { CATALYST_BY_ID, CHARACTER_BY_ID, EPIPHANY_BY_ID, IMPLEMENT_BY_ID, MOTIVE_BY_ID, art, attrColor } from '../data/game.js';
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
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (q.isDark(r, c)) ctx.fillRect(ox + (c + 2) * m, oy + (r + 2) * m, m, m);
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
    [F.title, F.flavour, F.name, F.type, F.typeBold, F.tagTitle, F.label].map((f) => document.fonts.load(f).catch(() => {})),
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

function spaced(ctx, text, x, y, spacing) {
  // letter-spaced text (canvas letterSpacing where supported)
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
  } else ctx.fillText(text, x, y);
}

function cover(ctx, im, x, y, w, h) {
  if (!im) return;
  const s = Math.max(w / im.width, h / im.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) * 0.4, sw, sh, x, y, w, h);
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
export const LAYOUTS = [
  { id: 'board', label: 'Case board', hint: 'pinned photos and string' },
  { id: 'build', label: 'Build sheet', hint: 'stats and gear' },
  { id: 'simple', label: 'Simplified', hint: 'portraits only' },
];

export async function renderTeamCard(file, { scale = 2, fileNo = 'I', layout = 'board' } = {}) {
  if (layout === 'build') return renderBuild(file, { scale, fileNo });
  if (layout === 'simple') return renderSimple(file, { scale, fileNo });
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
  for (const c of members) if (c?.attribute && !attrIcons[c.attribute]) attrIcons[c.attribute] = await loadImage(art.attribute(c.attribute));

  const cv = document.createElement('canvas');
  cv.width = CARD_W * scale;
  cv.height = CARD_H * scale;
  const ctx = cv.getContext('2d');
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
  spaced(ctx, fit(ctx, file.name || 'Team File', 640), L, P.y + 66, 1.2);
  if (file.note) {
    ctx.font = F.flavour;
    ctx.fillStyle = '#5A4E3E';
    ctx.textAlign = 'right';
    ctx.fillText(fit(ctx, file.note, 440), R, P.y + 64);
    ctx.textAlign = 'left';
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
  for (let i = 1; i < 4; i++) ctx.quadraticCurveTo((pins[i - 1][0] + pins[i][0]) / 2, pins[i][1] + 30, pins[i][0], pins[i][1]);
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
      const v = ctx.createRadialGradient(ix + iw / 2, iy + photoH / 2, photoH * 0.35, ix + iw / 2, iy + photoH / 2, photoH * 0.8);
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
        ['WEAPON', MOTIVE_BY_ID[s.motive]?.name],
        ['GEAR SET', IMPLEMENT_BY_ID[s.impl]?.name],
        ['BONUS', EPIPHANY_BY_ID[s.epi]?.name],
      ];
      rows.forEach(([k, v], r) => {
        const y = ty + 84 + r * 20;
        ctx.font = F.type;
        ctx.fillStyle = '#7A6440';
        ctx.fillText(k, tx, y);
        ctx.font = F.typeBold;
        ctx.fillStyle = v ? '#2A241C' : '#9A8A6A';
        ctx.fillText(fit(ctx, v ?? 'None', colW - 96), tx + 68, y);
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
  luggageTag(ctx, x, tagY, tw[0] - 14, tagH, 'Team Boosts');
  const boosts = file.slots.flatMap((sl, i) => (members[i] ? sl.boosts.map((b) => CATALYST_BY_ID[b]?.name).filter(Boolean) : []));
  ctx.font = F.type;
  ctx.fillStyle = '#3A3226';
  ctx.fillText(fit(ctx, boosts.length ? boosts.join(' · ') : 'None', tw[0] - 60), x + 30, tagY + 38);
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
  ctx.fillText(fit(ctx, members.filter(Boolean).map((c) => c.role.function ?? '?').join(' · ') || 'None', tw[2] - 44), x + 30, tagY + 38);

  // Footer
  ctx.font = F.foot;
  ctx.fillStyle = '#5A4E3E';
  ctx.fillText('Made with the Silver Palace Team Builder · fan-made, unofficial · character art © Elementa · SilverStarneo', L, P.y + P.h - 14);
  const code = encodeTeam(file);
  drawQR(ctx, qrText(code), R - QR, tagY - 18, QR);
  ctx.textAlign = 'right';
  ctx.fillText(`${code} · ${SITE}`, R, P.y + P.h - 14);
  ctx.textAlign = 'left';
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
function gearIcon(ctx, im, name, x, y, s, tone = '#6E5527') {
  ctx.save();
  rr(ctx, x, y, s, s, 6);
  ctx.fillStyle = im ? '#1E2238' : '#EFE6D2';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = im ? '#8A7448' : '#B9A57E';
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
  o.fillStyle = '#FBF7EC';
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
    o.drawImage(im, sx + (sw - cw) / 2, sy + (sh - ch) * 0.45, cw, ch, m, m, iw, ih);
    o.strokeStyle = 'rgba(60,45,20,0.35)';
    o.lineWidth = 0.8;
    o.strokeRect(m + 0.4, m + 0.4, iw - 0.8, ih - 0.8);
  } else {
    o.fillStyle = '#E3D8BF';
    o.fillRect(m, m, w - m * 2, h - m * 2 - (label ? 11 : 0));
    o.fillStyle = '#8A7A5A';
    o.font = 'italic 500 12px "Cormorant Garamond", Georgia, serif';
    o.textAlign = 'center';
    o.fillText(label ? 'No art yet' : 'No weapon', w / 2, h / 2);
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
    o.beginPath(); o.arc(px, 0, r, 0, Math.PI * 2); o.fill();
    o.beginPath(); o.arc(px, h, r, 0, Math.PI * 2); o.fill();
  }
  for (let py = step / 2; py < h; py += step) {
    o.beginPath(); o.arc(0, py, r, 0, Math.PI * 2); o.fill();
    o.beginPath(); o.arc(w, py, r, 0, Math.PI * 2); o.fill();
  }
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((tilt * Math.PI) / 180);
  ctx.shadowColor = 'rgba(40,30,15,0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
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
  spaced(ctx, fit(ctx, file.name || 'Team File', 700), 52, 88, 1.2);
  if (file.note) {
    ctx.font = F.flavour;
    ctx.fillStyle = '#B9B2C9';
    ctx.textAlign = 'right';
    ctx.fillText(fit(ctx, file.note, 360), CARD_W - 52, 86);
    ctx.textAlign = 'left';
  }
}

function footerAndQR(ctx, file, qrX, qrY, QR, light = true) {
  const code = encodeTeam(file);
  drawQR(ctx, qrText(code), qrX, qrY, QR);
  ctx.font = F.foot;
  ctx.fillStyle = light ? '#A9A3B8' : '#5A4E3E';
  ctx.fillText('Made with the Silver Palace Team Builder · fan-made, unofficial · character art © Elementa · SilverStarneo', 52, CARD_H - 30);
  ctx.textAlign = 'right';
  ctx.fillText(`${code} · ${SITE}`, CARD_W - 52, CARD_H - 30);
  ctx.textAlign = 'left';
}

function stars(n) {
  return n ? '★'.repeat(n) : '';
}

const fmt = (n) => (n == null ? '—' : Math.round(n).toLocaleString('en-US'));

/* ---------------------------------------------------------------------------
   Build sheet: each member's stats and gear, Motives as stamps
--------------------------------------------------------------------------- */
async function renderBuild(file, { scale = 2, fileNo = 'I' } = {}) {
  await fontsReady();
  const { members, imgs } = await loadMembers(file);
  const boostIds = [...new Set(file.slots.flatMap((sl, i) => (members[i] ? sl.boosts : [])))];
  const boostImgs = await Promise.all(boostIds.map(async (b) => (gearArt.catalyst(b) ? loadImage(gearArt.catalyst(b)) : null)));

  const cv = document.createElement('canvas');
  cv.width = CARD_W * scale;
  cv.height = CARD_H * scale;
  const ctx = cv.getContext('2d');
  ctx.scale(scale, scale);
  frameAndHeader(ctx, file, fileNo, 'BUILD SHEET');

  const L = 48;
  const gap = 16;
  const colW = (CARD_W - L * 2 - gap * 3) / 4;
  const top = 112;
  const colH = 440;
  members.forEach((c, i) => {
    const x = L + i * (colW + gap);
    const s = file.slots[i];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    rr(ctx, x, top, colW, colH, 8);
    ctx.fillStyle = '#F1E9D6';
    ctx.fill();
    ctx.restore();
    rr(ctx, x, top, colW, colH, 8);
    ctx.save();
    ctx.clip();
    paper(ctx, x, top, colW, colH, '#F3ECDB');
    ctx.fillStyle = c ? (c.rarity === 5 ? '#C9A04A' : '#8E6BC4') : '#B9A886';
    ctx.fillRect(x, top, colW, 4);
    ctx.restore();
    rr(ctx, x + 0.5, top + 0.5, colW - 1, colH - 1, 8);
    ctx.strokeStyle = '#B79E6C';
    ctx.lineWidth = 1;
    ctx.stroke();
    const tx = x + 14;
    const tr = x + colW - 14;
    if (!c) {
      ctx.fillStyle = '#8A7A5A';
      ctx.font = F.caption;
      ctx.fillText('Vacant', tx, top + 40);
      return;
    }
    const im = imgs[i];
    // portrait
    const ps = 70;
    ctx.save();
    rr(ctx, tx, top + 16, ps, ps, 6);
    ctx.clip();
    cover(ctx, im.photo, tx, top + 16, ps, ps);
    ctx.restore();
    rr(ctx, tx, top + 16, ps, ps, 6);
    ctx.strokeStyle = c.rarity === 5 ? '#C9A04A' : '#8E6BC4';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (im.attr) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx + ps - 6, top + 16 + ps - 6, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#0A1028';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(im.attr, tx + ps - 16, top + ps, 20, 20);
      ctx.restore();
    }
    const nx = tx + ps + 12;
    ctx.fillStyle = '#1A1510';
    ctx.font = F.name;
    ctx.fillText(fit(ctx, c.name.toUpperCase(), tr - nx), nx, top + 36);
    ctx.font = F.typeBold;
    ctx.fillStyle = c.rarity === 5 ? '#8A6418' : '#6A4A9E';
    ctx.fillText(stars(c.rarity), nx, top + 54);
    const sw = ctx.measureText(stars(c.rarity)).width;
    ctx.fillStyle = '#4A3F30';
    ctx.fillText(`  P${s.psyche ?? 0}${file.onField === i ? '  · ON FIELD' : ''}`, nx + sw, top + 54);
    if (im.style) ctx.drawImage(im.style, nx, top + 62, 16, 16);
    ctx.font = F.type;
    ctx.fillStyle = '#3A3226';
    ctx.fillText(fit(ctx, `${c.role.label ?? '?'} / ${c.identity ?? '?'}`, tr - nx - 20), nx + 20, top + 75);

    // stats: Lv 80 base plus the weapon's base stats
    let y = top + 104;
    const mot = MOTIVE_BY_ID[s.motive];
    const b = c.baseStats?.lv80 ?? {};
    const mw = mot?.baseStatsLv80 ?? {};
    ctx.strokeStyle = '#C9B48A';
    ctx.beginPath();
    ctx.moveTo(tx, y - 8.5);
    ctx.lineTo(tr, y - 8.5);
    ctx.stroke();
    ctx.font = F.label;
    ctx.fillStyle = '#6E5527';
    spaced(ctx, 'STATS · LV 80 WITH WEAPON', tx, y + 4, 1.2);
    const stat = [
      ['HP', fmt((b.hp ?? 0) + (mw.hp ?? 0))],
      ['ATK', fmt((b.atk ?? 0) + (mw.atk ?? 0))],
      ['DEF', fmt(b.def)],
      ['CRIT', `${c.baseStats?.critRate ?? 5}% / ${c.baseStats?.critDmg ?? 50}%`],
    ];
    const half = (tr - tx) / 2;
    stat.forEach(([k, v], j) => {
      const sx = tx + (j % 2) * half;
      const sy = y + 24 + Math.floor(j / 2) * 22;
      ctx.font = F.type;
      ctx.fillStyle = '#7A6440';
      ctx.fillText(k, sx, sy);
      ctx.font = '700 13px "Courier Prime", monospace';
      ctx.fillStyle = '#1A1510';
      ctx.fillText(v, sx + 36, sy);
    });
    y += 76;
    ctx.font = F.type;
    ctx.fillStyle = '#7A6440';
    ctx.fillText('FOCUS', tx, y);
    ctx.font = F.typeBold;
    ctx.fillStyle = '#2A241C';
    ctx.fillText(fit(ctx, statFocus(c).slice(0, 3).join(' · '), tr - tx - 46), tx + 46, y);

    // weapon stamp
    y += 16;
    ctx.strokeStyle = '#C9B48A';
    ctx.beginPath();
    ctx.moveTo(tx, y + 0.5);
    ctx.lineTo(tr, y + 0.5);
    ctx.stroke();
    const stW = 104;
    const stH = 76;
    stamp(ctx, im.motive, tx + 2, y + 12, stW, stH, i % 2 ? 2 : -2, mot ? stars(mot.rarity) : '');
    const wx = tx + stW + 14;
    ctx.font = F.label;
    ctx.fillStyle = '#6E5527';
    spaced(ctx, 'WEAPON', wx, y + 24, 1.2);
    ctx.font = F.typeBold;
    ctx.fillStyle = mot ? '#1A1510' : '#9A8A6A';
    const nameLines = wrap(ctx, mot ? mot.name.replace(/^The\s+/, '').replace(/\s+Mystery$/, '') : 'None', wx, y + 40, tr - wx, 13, 2);
    if (mot) {
      ctx.font = F.type;
      ctx.fillStyle = '#4A3F30';
      ctx.fillText(`ATK ${fmt(mw.atk)} · HP ${fmt(mw.hp)}`, wx, y + 40 + nameLines * 13 + 4);
    }

    // what the weapon does, under the stamp
    if (mot?.effectSummary) {
      ctx.font = 'italic 500 13px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#4A3F30';
      wrap(ctx, mot.effectSummary, tx, y + 108, tr - tx, 14, 2);
    }

    // gear set and bonus gear
    y += 136;
    const rows = [
      ['GEAR SET', IMPLEMENT_BY_ID[s.impl], im.impl, (g) => (g?.bonus4pc ? `4-pc: ${g.bonus4pc}` : '')],
      ['BONUS', EPIPHANY_BY_ID[s.epi], im.epi, (g) =>
        g?.mainStatMasterwork
          ? `${g.mainStatMasterwork.stat} ${g.mainStatMasterwork.value}${g.substatAtPlus5 ? ` · ${g.substatAtPlus5.stat} ${g.substatAtPlus5.value}` : ''}`
          : '',
      ],
    ];
    rows.forEach(([k, g, gi, sub], r) => {
      const ry = y + r * 50;
      gearIcon(ctx, gi, g?.name, tx, ry, 40);
      const gx = tx + 50;
      ctx.font = F.label;
      ctx.fillStyle = '#6E5527';
      spaced(ctx, k, gx, ry + 10, 1.2);
      ctx.font = F.typeBold;
      ctx.fillStyle = g ? '#1A1510' : '#9A8A6A';
      ctx.fillText(fit(ctx, g?.name ?? 'None', tr - gx), gx, ry + 24);
      ctx.font = F.type;
      ctx.fillStyle = '#4A3F30';
      ctx.fillText(fit(ctx, sub(g), tr - gx), gx, ry + 37);
    });
  });

  // team boosts
  const by = top + colH + 16;
  const QR = 74;
  ctx.font = F.label;
  ctx.fillStyle = '#C9A86A';
  spaced(ctx, 'TEAM BOOSTS', L, by + 10, 2);
  let bx = L;
  ctx.font = '500 12px Inter, system-ui, sans-serif';
  boostIds.forEach((id, j) => {
    const g = CATALYST_BY_ID[id];
    const w = 34 + Math.min(150, ctx.measureText(g?.name ?? id).width) + 18;
    if (bx + w > CARD_W - 52 - QR - 20) return;
    gearIcon(ctx, boostImgs[j], g?.name, bx, by + 20, 28, '#6E5527');
    ctx.fillStyle = '#E9E3D3';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.fillText(fit(ctx, g?.name ?? id, 150), bx + 34, by + 39);
    bx += w;
  });
  if (!boostIds.length) {
    ctx.fillStyle = '#A9A3B8';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.fillText('None', L, by + 39);
  }
  footerAndQR(ctx, file, CARD_W - 52 - QR, by - 6, QR);
  return cv;
}

/* ---------------------------------------------------------------------------
   Simplified: four framed portraits with name, level of Psyche and weapon
--------------------------------------------------------------------------- */
async function renderSimple(file, { scale = 2, fileNo = 'I' } = {}) {
  await fontsReady();
  const { members, imgs } = await loadMembers(file);
  const cv = document.createElement('canvas');
  cv.width = CARD_W * scale;
  cv.height = CARD_H * scale;
  const ctx = cv.getContext('2d');
  ctx.scale(scale, scale);
  frameAndHeader(ctx, file, fileNo, 'CASE FILE');

  const L = 52;
  const gap = 22;
  const w = (CARD_W - L * 2 - gap * 3) / 4;
  const top = 116;
  const h = 430;
  members.forEach((c, i) => {
    const x = L + i * (w + gap);
    const s = file.slots[i];
    // silver frame
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 8;
    rr(ctx, x, top, w, h, 10);
    const fr = ctx.createLinearGradient(x, top, x + w, top + h);
    fr.addColorStop(0, '#E9ECF2');
    fr.addColorStop(0.45, '#9EA4B2');
    fr.addColorStop(1, '#D6DAE2');
    ctx.fillStyle = fr;
    ctx.fill();
    ctx.restore();
    const ix = x + 6;
    const iy = top + 6;
    const iw = w - 12;
    const ih = h - 12;
    ctx.save();
    rr(ctx, ix, iy, iw, ih, 7);
    ctx.clip();
    ctx.fillStyle = '#141A36';
    ctx.fillRect(ix, iy, iw, ih);
    if (c) {
      cover(ctx, imgs[i].photo, ix, iy, iw, ih);
      const g = ctx.createLinearGradient(0, iy + ih * 0.5, 0, iy + ih);
      g.addColorStop(0, 'rgba(10,16,40,0)');
      g.addColorStop(1, 'rgba(10,16,40,0.95)');
      ctx.fillStyle = g;
      ctx.fillRect(ix, iy, iw, ih);
    }
    ctx.restore();
    if (!c) {
      ctx.fillStyle = '#8F93A8';
      ctx.font = F.caption;
      ctx.textAlign = 'center';
      ctx.fillText('Vacant', x + w / 2, top + h / 2);
      ctx.textAlign = 'left';
      return;
    }
    const im = imgs[i];
    // icons top-left
    [im.attr, im.ident].forEach((ic, j) => {
      if (!ic) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ix + 20, iy + 20 + j * 30, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,16,40,0.75)';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(ic, ix + 8, iy + 8 + j * 30, 24, 24);
      ctx.restore();
    });
    if (file.onField === i) {
      ctx.save();
      ctx.font = '700 10px Cinzel, serif';
      const t = 'ON FIELD';
      const tw = ctx.measureText(t).width + t.length * 1.4 + 20;
      rr(ctx, ix + iw - tw - 8, iy + 10, tw, 20, 10);
      ctx.fillStyle = 'rgba(158,42,43,0.9)';
      ctx.fill();
      ctx.fillStyle = '#FBF7EC';
      spaced(ctx, t, ix + iw - tw + 1, iy + 24, 1.4);
      ctx.restore();
    }
    const bx = ix + 14;
    let by = iy + ih - 66;
    ctx.fillStyle = c.rarity === 5 ? '#F0D58A' : '#C9B2F0';
    ctx.font = '700 12px Inter, system-ui, sans-serif';
    ctx.fillText(`${stars(c.rarity)}  P${s.psyche ?? 0}`, bx, by);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '400 20px "Special Elite", "Courier Prime", monospace';
    ctx.fillText(fit(ctx, c.name.toUpperCase(), iw - 28), bx, by + 26);
    const mot = MOTIVE_BY_ID[s.motive];
    ctx.fillStyle = '#C9CDDA';
    ctx.font = 'italic 500 15px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(fit(ctx, mot ? mot.name : `${c.role.label ?? ''}`, iw - 28), bx, by + 48);
  });
  const QR = 64;
  footerAndQR(ctx, file, CARD_W - 52 - QR, top + h + 14, QR);
  ctx.font = '500 13px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#E9E3D3';
  const roles = members.filter(Boolean).map((c) => c.role.function ?? '?').join(' · ');
  ctx.fillText(fit(ctx, roles ? `Roles: ${roles}` : '', 900), 52, top + h + 40);
  return cv;
}

export const canvasToBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
