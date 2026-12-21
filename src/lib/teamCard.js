// Draws a Team File as a case-board image (1200×675 at 1×): each member as a
// pinned photo tied with red string, a typed record of their gear underneath,
// and luggage tags for Team Boosts, Attributes and roles. Drawn on a canvas so
// it can be saved, copied or shared.
import { CATALYST_BY_ID, CHARACTER_BY_ID, EPIPHANY_BY_ID, IMPLEMENT_BY_ID, MOTIVE_BY_ID, art, attrColor } from '../data/game.js';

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
export async function renderTeamCard(file, { scale = 2, fileNo = 'I' } = {}) {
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

export const canvasToBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
