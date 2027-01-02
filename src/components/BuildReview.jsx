// Build review: grades a saved build against what the character's combat
// style wants. Rules of thumb from community guides, not exact maths.
import { EPIPHANY_BY_ID, IMPLEMENT_BY_ID, MOTIVE_BY_ID } from '../data/game.js';
import { autoGear } from '../lib/autoPick.js';
import { statFocus } from '../lib/statFocus.js';
import { RECOMMENDED } from '../data/recommended.js';
import { STORY_TRAITS, nodeAt, nextStop, traitName } from '../lib/psyche.js';

// Resonance CRIT a character gains in battle from their own Psyche nodes, which the character screen doesn't show.
const OWN_RESO_CRIT = { rex: [5, 18], alf: [4, 7] };
// Nodes that change what to build.
const GEAR_BY_PSYCHE = {
  morgane: [
    1,
    's-ance-whispers',
    'P1 already gives Resonance CRIT Multiplier, the same buff as Séance Whispers. Born With a Silver Spoon (+12% team ATK) adds something different.',
  ],
  gucia: [
    1,
    's-ance-whispers',
    'P1 already gives Resonance CRIT Multiplier, the same buff as Séance Whispers. Born With a Silver Spoon (+12% team ATK) adds something different.',
  ],
};
const UCE_NODE = { 'cynthia-ii': [2, 30], gratia: [5, 25], lorin: [6, 15] };

const n = (v) => (v === '' || v == null ? null : Number(v));

/** Checks for one build: [{ level: 'ok'|'tip'|'warn', text }]. */
function reviewBuild(c, b) {
  const out = [];
  const add = (level, text) => out.push({ level, text });
  const f = c.role?.function;
  const p = c.role?.prefix;
  const s = b.stats ?? {};

  if (b.level < 80)
    add('tip', `Level ${b.level}: each Potential Break raises base stats a lot; aim for 80 on your main characters.`);
  else add('ok', 'Level 80.');

  const m = MOTIVE_BY_ID[b.motive];
  if (!m) add('warn', 'No Motive picked.');
  else if (m.identity !== c.identity)
    add('warn', `${m.name} is a ${m.identity} Motive, so its skill doesn't work on ${c.name} (${c.identity}).`);
  else add('ok', `${m.name}'s skill works on ${c.name}${b.attunement > 1 ? ` at T${b.attunement}` : ''}.`);

  const auto = autoGear(c);
  const alt = RECOMMENDED[c.id]?.alt ?? {};
  if (!b.impl) add('warn', 'No Implements picked.');
  else if (alt.impl?.includes(b.impl)) add('ok', `${IMPLEMENT_BY_ID[b.impl]?.name} is one of the guides' picks.`);
  else if (b.impl !== auto.impl)
    add(
      'tip',
      `${IMPLEMENT_BY_ID[b.impl]?.name} is fine if it suits your team; guides suggest ${IMPLEMENT_BY_ID[auto.impl]?.name}.`,
    );
  else add('ok', `${IMPLEMENT_BY_ID[b.impl]?.name} is the guides' pick.`);
  if (!b.epi) add('warn', 'No Epiphany picked.');
  else if (alt.epi?.includes(b.epi)) add('ok', `${EPIPHANY_BY_ID[b.epi]?.name} is one of the guides' picks.`);
  else if (b.epi !== auto.epi)
    add('tip', `Epiphany: ${EPIPHANY_BY_ID[b.epi]?.name}; guides suggest ${EPIPHANY_BY_ID[auto.epi]?.name}.`);

  // Method levels: damage dealers want their damage Methods first.
  const ms = b.methods ?? {};
  const key =
    f === 'Striker'
      ? p === 'Resonance'
        ? 'tacticalAssault'
        : 'skill'
      : f === 'Healer' || f === 'Support'
        ? 'ultimate'
        : 'skill';
  const names = {
    skill: 'Skill',
    ultimate: 'Ultimate',
    tacticalAssault: 'Tactical Assault',
    standardAttack: 'Standard Attack',
  };
  if ((ms[key] ?? 1) < 10) add('tip', `Raise ${names[key]} first (now ${ms[key] ?? 1} of 10).`);
  else add('ok', `${names[key]} is at 10.`);
  const low = Object.entries(ms).filter(([, v]) => v < 6);
  if (low.length) add('tip', `${low.map(([k]) => names[k]).join(', ')} below level 6.`);

  // Entered stats against simple targets.
  if (f === 'Striker' && p === 'Resonance') {
    const rc = n(s['Resonance CRIT']);
    const [at, plus] = OWN_RESO_CRIT[c.id] ?? [9, 0];
    if (rc != null && b.psyche >= at) {
      const need = 100 - plus;
      add(
        rc >= need ? 'ok' : 'tip',
        `Resonance CRIT ${rc}%: P${at} adds ${plus}% in battle, so ${need}% on the character screen is enough${rc > need + 5 ? '; move the rest into Resonance CRIT Multiplier' : ''}.`,
      );
    } else if (rc != null) {
      if (rc >= 100)
        add(
          rc > 115 ? 'tip' : 'ok',
          rc > 115
            ? `Resonance CRIT ${rc}%: anything over 100% is wasted, move some into Resonance CRIT Multiplier.`
            : `Resonance CRIT ${rc}%: capped.`,
        );
      else add('tip', `Resonance CRIT ${rc}%: aim for 100% with team buffs counted.`);
    }
  } else if (f === 'Striker') {
    const cr = n(s['CRIT Rate']);
    const cd = n(s['CRIT DMG']);
    if (cr != null)
      add(cr >= 55 ? 'ok' : 'tip', cr >= 55 ? `CRIT Rate ${cr}%.` : `CRIT Rate ${cr}%: aim for 55% or more.`);
    if (cr != null && cd != null) {
      const ratio = cd / Math.max(cr, 1);
      add(
        ratio >= 1.6 && ratio <= 2.4 ? 'ok' : 'tip',
        `CRIT DMG to Rate is ${ratio.toFixed(1)} : 1; around 2 : 1 gives the most damage.`,
      );
    }
  } else if (f === 'Healer' || f === 'Support') {
    const uce = n(s['Ultimate Charge Efficiency']);
    if (uce != null)
      add(
        uce >= 120 ? 'ok' : 'tip',
        uce >= 120
          ? `Ultimate Charge Efficiency ${uce}%.`
          : `Ultimate Charge Efficiency ${uce}%: more lets the Ultimate come round faster.`,
      );
  } else if (f === 'Breaker') {
    const be = n(s['Break Exploit']);
    if (be != null)
      add(
        be >= 300 ? 'ok' : 'tip',
        be >= 300 ? `Break Exploit ${be}.` : `Break Exploit ${be}: some Epiphanies scale past 300.`,
      );
  }
  const gp = GEAR_BY_PSYCHE[c.id];
  if (gp && b.psyche >= gp[0] && b.impl === gp[1]) add('tip', gp[2]);
  const un = UCE_NODE[c.id];
  if (un && b.psyche >= un[0])
    add('ok', `P${un[0]} gives +${un[1]}% Ultimate Charge Efficiency, so more substats can go elsewhere.`);
  const stop = nextStop(c.id, b.psyche ?? 0);
  if (c.isDetective) {
    // Story rewards, not copies: say where the next one is instead of what to pull for.
    if ((b.psyche ?? 0) < STORY_TRAITS.length)
      add(
        'tip',
        `Free Psyche waiting: the main quests ${STORY_TRAITS.join(' and ')} each give one ${traitName(c)}, enough for P${STORY_TRAITS.length}.`,
      );
    else if ((b.psyche ?? 0) < 6) add('ok', `P${b.psyche}: you have the Traits the main story gives so far.`);
  } else if (stop) {
    const own = nodeAt(c.id, stop.p);
    add(
      'tip',
      `Next Psyche worth getting: P${stop.p}${stop.copies > 1 ? `, ${stop.copies} copies away` : ''}. ${c.psyche?.[stop.p - 1]?.effect ?? ''}${own.fits?.style ? ` Only for ${own.fits.style} teams.` : ''}`,
    );
  } else if ((b.psyche ?? 0) < 6 && c.psyche?.length)
    add('ok', `P${b.psyche ?? 0} is a fine place to stop; later nodes add less.`);
  return { out, focus: statFocus(c) };
}

export default function BuildReview({ c, b }) {
  const { out, focus } = reviewBuild(c, b);
  const score = Math.round((out.filter((x) => x.level === 'ok').length / Math.max(1, out.length)) * 100);
  return (
    <div className="review panel">
      <h3>
        Build review <small>{score}% on track</small>
      </h3>
      <ul className="checks">
        {out.map((x, i) => (
          <li key={i} className={`check check--${x.level}`}>
            {x.text}
          </li>
        ))}
      </ul>
      <p className="muted small">Stats to chase: {focus.join(' > ')}.</p>
    </div>
  );
}
