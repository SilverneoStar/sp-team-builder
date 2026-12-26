// Team codes: a short code for one Team File, e.g. SP1-4K2QM-0X9ZM-D3T5B.
// It goes in share links (#/share/<code>), in the QR code on exported
// images and inside the saved PNG, and can be pasted on Team Files.
//
// Layout, bits written most significant first (Crockford base 32, so the
// QR code can use its compact alphanumeric mode):
//   check (5) · on-field slot (2)
//   per slot: character (7), index + 1 in CHAR_ORDER, 0 = empty
//   per filled slot: weapon (8) · gear set (6) · bonus gear (6) · Psyche (3)
//                    boost count (2) · boosts (6 each)
//   optional, added later: 1 marker bit, then per filled slot
//                    Addendum count (3) · per line: line (5, index + 1 in
//                    ADDENDUMS) · dots (3). Older codes end in zero padding,
//                    so the marker reads 0 and they decode with no Addendums.
//
// IMPORTANT: the lists below are APPEND-ONLY. A code stores positions in
// them, so reordering or removing an entry breaks codes already shared.
// When the game adds something, add it at the END of its list.

// prettier-ignore
const CHAR_ORDER = ['munin', 'hugin', 'cinderella', 'red-rose', 'cynthia-ii', 'gratia', 'rex', 'tinsley', 'morgane', 'alf', 'argos', 'bentham', 'captain-kaboom', 'cordelia', 'feys', 'firtho', 'grimm', 'gucia', 'lorin', 'skink', 'susan', 'bunsen'];
// prettier-ignore
const MOTIVE_ORDER = ['the-bloodbath-mystery', 'the-burning-stone-mystery', 'the-chivalry-mystery', 'the-cinderella-mystery', 'the-daydream-mystery', 'the-doppelganger-mystery', 'the-little-mermaid-mystery', 'the-little-red-riding-hood-mystery', 'the-love-and-death-mystery', 'the-ordinance-mystery', 'the-peter-pan-mystery', 'the-sleeping-beauty-mystery', 'the-snow-white-mystery', 'the-unrecognised-gear-mystery', 'the-adolescence-mystery', 'the-buried-coffin-mystery', 'the-burned-to-cinders-mystery', 'the-bygone-saint-mystery', 'the-clever-tricks-mystery', 'the-conjuring-mystery', 'the-curiosity-mystery', 'the-duplicity-mystery', 'the-empty-armour-mystery', 'the-entwined-fates-mystery', 'the-evermore-mystery', 'the-festival-drinks-mystery', 'the-fine-stitches-mystery', 'the-flashbulb-mystery', 'the-formalism-mystery', 'the-hatching-fledgling-mystery', 'the-heart-rate-mystery', 'the-hunted-hunter-mystery', 'the-hunting-eye-mystery', 'the-ivory-tower-mystery', 'the-lucidity-mystery', 'the-mechanical-creations-mystery', 'the-mind-palace-mystery', 'the-office-mystery', 'the-primordial-mother-mystery', 'the-prosperity-mystery', 'the-remembered-figure-mystery', 'the-resurrection-mystery', 'the-rite-of-awakening-mystery', 'the-scaled-sojourner-mystery', 'the-silent-rain-mystery', 'the-soulless-mystery', 'the-stolen-silver-mystery', 'the-toiling-bees-mystery', 'the-undying-flesh-mystery', 'the-wild-ones-mystery', 'the-wingbeats-among-towers-mystery', 'the-withering-violets-mystery', 'the-would-be-adult-mystery', 'the-aberrant-mystery', 'the-bellowing-mystery', 'the-blade-wind-mystery', 'the-bullet-mystery', 'the-cannon-fire-mystery', 'the-coin-mystery', 'the-fatuity-mystery', 'the-furious-speed-mystery', 'the-pincers-mystery', 'the-protection-mystery', 'the-rich-fragrance-mystery', 'the-richness-mystery', 'the-sealed-fortune-mystery', 'the-shadowed-cult-mystery', 'the-soft-songs-mystery', 'the-tailbreak-mystery', 'the-treasure-casket-mystery', 'the-unsung-merit-mystery'];
// prettier-ignore
const IMPL_ORDER = ['flora-and-fate', 'born-with-a-silver-spoon', 'city-grime-alliance', 'embers-and-flame', 's-ance-whispers', 'the-hunter-and-the-hunted', 'hey-jack', 'centuries-of-wisdom', 'elitism', 'illusion-of-life', 'cogs-of-the-city', 'hippocratic-oath', 'the-pre-argent-light', 'retainer-s-code', 'to-serve-and-protect', 'queen-s-divine-right'];
// prettier-ignore
const EPI_ORDER = ['bloodline-feud', 'cinderella', 'death-of-a-clerk', 'diamond-necklace', 'farewell-chivalrous-age', 'flattery-and-honesty', 'frustrations-of-youth', 'killing-that-which-you-love', 'resurrected-monstrosity', 'return-from-the-underworld', 'song-of-the-paladin', 'the-barber-of-meadow', 'the-castaway-s-tale', 'the-count-of-the-cavern', 'the-cursed-hound', 'the-fall-of-the-house-of-rot', 'the-hero-s-shoulder-blades', 'the-last-leaf', 'the-metamorphosis', 'the-murders-in-morgue-street', 'the-price-of-safe-passage', 'the-priest-and-the-bread-thief', 'the-red-shoes', 'the-sword-in-silvernia', 'the-tragedy-of-man', 'thunderous-strike', 'till-death-do-us-part', 'villainous-crown', 'white-beast-of-the-deep'];
// prettier-ignore
const BOOST_ORDER = ['asphaltnium', 'concentrated-nitric-acid', 'fluorescent-uranium', 'green-vitriol', 'lotus-agate', 'wolframite', 'acetic-acid', 'alkali', 'tin', 'aurum-sand', 'hexogen', 'nightshine-pearl', 'refined-tourmaline', 'tourmaline', 'blaze-salts', 'galena', 'galmei', 'heavy-black-lead', 'rhodonite', 'tiger-s-eye', 'golden-topaz', 'limestone', 'starbrite', 'titanite'];

import { CATALYST_BY_ID } from '../data/game.js';
import { ADDENDUMS, cleanAddenda } from './addendums.js';

const ADD_ORDER = ADDENDUMS.map((a) => a.id);
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const PREFIX = 'SP1';
const SALT = 0x0b;

const pos = (list, id) => (id ? list.indexOf(id) + 1 : 0);
const at = (list, n) => (n > 0 ? list[n - 1] ?? '' : '');

function write(bits, value, width) {
  for (let i = width - 1; i >= 0; i -= 1) bits.push((value >> i) & 1);
}
function reader(bits) {
  let p = 0;
  return (width) => {
    if (p + width > bits.length) throw new Error('short');
    let v = 0;
    for (let i = 0; i < width; i += 1) v = (v << 1) | bits[p++];
    return v;
  };
}
const check = (bits) => {
  let sum = 0;
  for (let i = 0; i < bits.length; i += 5) {
    let v = 0;
    for (let k = 0; k < 5; k += 1) v = (v << 1) | (bits[i + k] ?? 0);
    sum += v * (i / 5 + 3);
  }
  return (sum % 32) ^ SALT;
};
const toChars = (bits) => {
  let out = '';
  for (let i = 0; i < bits.length; i += 5) {
    let v = 0;
    for (let k = 0; k < 5; k += 1) v = (v << 1) | (bits[i + k] ?? 0);
    out += ALPHABET[v];
  }
  return out;
};

/** The code for a Team File. */
export function encodeTeam(file) {
  const body = [];
  write(body, file.onField ?? 0, 2);
  file.slots.forEach((s) => write(body, pos(CHAR_ORDER, s.char), 7));
  file.slots.forEach((s) => {
    if (!s.char) return;
    write(body, pos(MOTIVE_ORDER, s.motive), 8);
    write(body, pos(IMPL_ORDER, s.impl), 6);
    write(body, pos(EPI_ORDER, s.epi), 6);
    write(body, Math.min(6, s.psyche ?? 0), 3);
    const boosts = (s.boosts ?? []).filter((b) => BOOST_ORDER.includes(b)).slice(0, 3);
    write(body, boosts.length, 2);
    boosts.forEach((b) => write(body, pos(BOOST_ORDER, b), 6));
  });
  const filled = file.slots.filter((s) => s.char);
  if (filled.some((s) => cleanAddenda(s.addenda).length)) {
    write(body, 1, 1);
    filled.forEach((s) => {
      const lines = cleanAddenda(s.addenda);
      write(body, lines.length, 3);
      lines.forEach((a) => (write(body, pos(ADD_ORDER, a.id), 5), write(body, a.up, 3)));
    });
  }
  while (body.length % 5) body.push(0);
  const bits = [];
  write(bits, check(body), 5);
  const chars = toChars([...bits, ...body]);
  return `${PREFIX}-${chars.match(/.{1,5}/g).join('-')}`;
}

/** Normalise what someone typed or scanned: a link, "SP:…", spaces, lower case, I/L/O. */
export function cleanCode(text) {
  const t = String(text ?? '').trim();
  const fromLink = t.match(/#\/share\/([^/\s]+)/);
  let c = (fromLink ? decodeURIComponent(fromLink[1]) : t).toUpperCase().replace(/^SP:/, '');
  c = c.replace(/[\s-]/g, '');
  if (!c.startsWith(PREFIX)) return null;
  return c.slice(PREFIX.length).replace(/[IL]/g, '1').replace(/O/g, '0');
}

/** A Team File from a code, or null when it isn't a valid code. */
export function decodeTeam(text) {
  const c = cleanCode(text);
  if (!c || /[^0-9A-Z]/.test(c)) return null;
  const bits = [...c].flatMap((ch) => {
    const v = ALPHABET.indexOf(ch);
    return [4, 3, 2, 1, 0].map((i) => (v >> i) & 1);
  });
  try {
    const read = reader(bits);
    const sum = read(5);
    const body = bits.slice(5);
    if (sum !== check(body)) return null;
    const r = reader(body);
    const onField = r(2);
    const chars = [0, 1, 2, 3].map(() => at(CHAR_ORDER, r(7)) || null);
    const slots = chars.map((char) => {
      if (!char) return { char: null, motive: '', impl: '', epi: '', psyche: 0, boosts: [], addenda: [] };
      const motive = at(MOTIVE_ORDER, r(8));
      const impl = at(IMPL_ORDER, r(6));
      const epi = at(EPI_ORDER, r(6));
      const psyche = r(3);
      const n = r(2);
      const boosts = Array.from({ length: n }, () => at(BOOST_ORDER, r(6))).filter((b) => CATALYST_BY_ID[b]);
      return { char, motive, impl, epi, psyche, boosts, addenda: [] };
    });
    // Addendums, when the code has them
    try {
      if (r(1) === 1) {
        slots.forEach((s) => {
          if (!s.char) return;
          const n = r(3);
          s.addenda = cleanAddenda(Array.from({ length: n }, () => ({ id: at(ADD_ORDER, r(5)), up: r(3) })));
        });
      }
    } catch {
      /* padding ran out: no Addendums */
    }

    return { onField, slots };
  } catch {
    return null;
  }
}

/** Text for the QR code: letters, digits and ":" so it uses alphanumeric mode. */
export const qrText = (code) => `SP:${code.replace(/-/g, '')}`;

export const SITE = 'https://silverneostar.github.io/sp-team-builder/';
/** The share link for a Team File; the name rides along after the code. */
export const shareLink = (file) => `${SITE}#/share/${encodeTeam(file)}${file.name ? `/${encodeURIComponent(file.name)}` : ''}`;
