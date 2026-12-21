// Build review: grades a saved build against what the character's combat
// style wants. Rules of thumb from community guides, not exact maths.
import { EPIPHANY_BY_ID, IMPLEMENT_BY_ID, MOTIVE_BY_ID } from '../data/game.js';
import { autoGear } from '../lib/autoPick.js';
import { statFocus } from '../lib/statFocus.js';

const n = (v) => (v === '' || v == null ? null : Number(v));

/** Checks for one build: [{ level: 'ok'|'tip'|'warn', text }]. */
export function reviewBuild(c, b) {
  const out = [];
  const add = (level, text) => out.push({ level, text });
  const f = c.role?.function;
  const p = c.role?.prefix;
  const s = b.stats ?? {};

  if (b.level < 80) add('tip', `Level ${b.level}: each Potential Break raises base stats a lot; aim for 80 on your main characters.`);
  else add('ok', 'Level 80.');

  const m = MOTIVE_BY_ID[b.motive];
  if (!m) add('warn', 'No weapon picked.');
  else if (m.identity !== c.identity) add('warn', `${m.name} is a ${m.identity} weapon, so its skill doesn't work on ${c.name} (${c.identity}).`);
  else add('ok', `${m.name}'s skill works on ${c.name}${b.attunement > 1 ? ` at T${b.attunement}` : ''}.`);

  const auto = autoGear(c);
  if (!b.impl) add('warn', 'No Gear Set picked.');
  else if (b.impl !== auto.impl) add('tip', `${IMPLEMENT_BY_ID[b.impl]?.name} is fine if it suits your team; the auto pick is ${IMPLEMENT_BY_ID[auto.impl]?.name}.`);
  else add('ok', `${IMPLEMENT_BY_ID[b.impl]?.name} matches the auto pick.`);
  if (!b.epi) add('warn', 'No Bonus Gear picked.');
  else if (b.epi !== auto.epi) add('tip', `Bonus Gear: ${EPIPHANY_BY_ID[b.epi]?.name}; the auto pick is ${EPIPHANY_BY_ID[auto.epi]?.name}.`);

  // Method levels: damage dealers want their damage Methods first.
  const ms = b.methods ?? {};
  const key = f === 'Striker' ? (p === 'Resonance' ? 'tacticalAssault' : 'skill') : f === 'Healer' || f === 'Support' ? 'ultimate' : 'skill';
  const names = { skill: 'Skill', ultimate: 'Ultimate', tacticalAssault: 'Tactical Assault', standardAttack: 'Standard Attack' };
  if ((ms[key] ?? 1) < 10) add('tip', `Raise ${names[key]} first (now ${ms[key] ?? 1} of 10).`);
  else add('ok', `${names[key]} is at 10.`);
  const low = Object.entries(ms).filter(([, v]) => v < 6);
  if (low.length) add('tip', `${low.map(([k]) => names[k]).join(', ')} below level 6.`);

  // Entered stats against simple targets.
  if (f === 'Striker' && p === 'Resonance') {
    const rc = n(s['Resonance CRIT']);
    if (rc != null) {
      if (rc >= 100) add(rc > 115 ? 'tip' : 'ok', rc > 115 ? `Resonance CRIT ${rc}%: anything over 100% is wasted, move some into Resonance CRIT Multiplier.` : `Resonance CRIT ${rc}%: capped.`);
      else add('tip', `Resonance CRIT ${rc}%: aim for 100% with team buffs counted.`);
    }
  } else if (f === 'Striker') {
    const cr = n(s['CRIT Rate']);
    const cd = n(s['CRIT DMG']);
    if (cr != null) add(cr >= 55 ? 'ok' : 'tip', cr >= 55 ? `CRIT Rate ${cr}%.` : `CRIT Rate ${cr}%: aim for 55% or more.`);
    if (cr != null && cd != null) {
      const ratio = cd / Math.max(cr, 1);
      add(ratio >= 1.6 && ratio <= 2.4 ? 'ok' : 'tip', `CRIT DMG to Rate is ${ratio.toFixed(1)} : 1; around 2 : 1 gives the most damage.`);
    }
  } else if (f === 'Healer' || f === 'Support') {
    const uce = n(s['Ultimate Charge Efficiency']);
    if (uce != null) add(uce >= 120 ? 'ok' : 'tip', uce >= 120 ? `Ultimate Charge Efficiency ${uce}%.` : `Ultimate Charge Efficiency ${uce}%: more lets the Ultimate come round faster.`);
  } else if (f === 'Breaker') {
    const be = n(s['Break Exploit']);
    if (be != null) add(be >= 300 ? 'ok' : 'tip', be >= 300 ? `Break Exploit ${be}.` : `Break Exploit ${be}: some Bonus Gear scales past 300.`);
  }
  if (b.psyche === 0 && c.rarity === 4) add('tip', '4-star copies are common; Psyche nodes are cheap power for this character.');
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
