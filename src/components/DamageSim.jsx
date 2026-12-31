// Damage sim: what every button does in numbers, with your stats and buffs.
import { useState } from 'react';
import { MOVES, SIM_BUFFS } from '../data/moves.js';
import { CHARACTER_BY_ID } from '../data/game.js';
import { ADDENDUM_BY_ID } from '../lib/addendums.js';
import { simulate } from '../lib/damage.js';
import { load, save } from '../lib/storage.js';
import { Portrait } from './Tags.jsx';
import '../sim.css';

const START = { char: 'cinderella', stats: { atk: 2400, motiveAtk: 525, critRate: 70, critDmg: 150, dmg: 30 }, buffs: ['cynthia-ii', 'gratia'], counts: {}, kept: null };
const FIELDS = [
  ['atk', 'ATK', 'From the character screen'],
  ['critRate', 'CRIT Rate %'],
  ['critDmg', 'CRIT DMG %'],
  ['dmg', 'Attribute DMG %', 'Ignis DMG, Gravitas DMG…'],
];
const MORE = [
  ['skill', 'Skill DMG %'],
  ['charged', 'Charged Attack DMG %'],
  ['basic', 'Basic Attack DMG %'],
  ['ultimate', 'Ultimate DMG %'],
  ['tactical', 'Tactical Assault DMG %'],
  ['motiveAtk', 'Motive ATK', '525 on a 5★ at Lv. 80'],
];
// one more dot of an Epiphany line, tried on your own build
const LINES = [
  ['crit-rate', 'critRate'],
  ['crit-dmg', 'critDmg'],
  ['atk-pct', 'atkPct'],
  ['skill-dmg', 'skill'],
  ['charged-dmg', 'charged'],
  ['basic-dmg', 'basic'],
  ['ultimate-dmg', 'ultimate'],
  ['tactical-dmg', 'tactical'],
];
const int = (n) => Math.round(n).toLocaleString('en-US');
const num = (v) => Math.min(99999, Math.max(0, parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0));

const buffText = (b) =>
  [b.amp && `+${b.amp}% DMG Amp`, b.taken && `+${b.taken}% DMG taken`, b.critDmg && `+${b.critDmg}% CRIT DMG`, b.dmg && `+${b.dmg[1]}% ${b.dmg[0]} DMG`, b.atk && `+${b.atk}% ATK`]
    .filter(Boolean)
    .join(', ');

function Field({ k, label, hint, stats, set }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input inputMode="decimal" key={k + (stats[k] ?? '')} defaultValue={stats[k] ?? ''} placeholder="0" onBlur={(e) => set({ [k]: num(e.target.value) })} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />
      {hint && <em className="muted small">{hint}</em>}
    </label>
  );
}

export default function DamageSim() {
  const [s, setS] = useState(() => {
    const x = { ...START, ...load('sim', {}) };
    return MOVES[x.char] ? x : START;
  });
  const set = (patch) => {
    const n = { ...s, ...patch };
    setS(n);
    save('sim', n);
  };
  const kit = MOVES[s.char];
  const c = CHARACTER_BY_ID[s.char];
  const buffs = SIM_BUFFS.filter((b) => s.buffs.includes(b.id));
  const run = (stats) => simulate(kit, stats, buffs, s.counts);
  const r = run(s.stats);
  const top = Math.max(1, ...r.rows.map((x) => x.total));
  const gains = LINES.map(([id, k]) => {
    const { step, name } = ADDENDUM_BY_ID[id];
    const stats = k === 'atkPct' ? { ...s.stats, atk: s.stats.atk + ((kit.atk + s.stats.motiveAtk) * step) / 100 } : { ...s.stats, [k]: (s.stats[k] || 0) + step };
    return { id, name, step, gain: r.total ? run(stats).total / r.total - 1 : 0 };
  }).sort((a, b) => b.gain - a.gain);
  const kept = s.kept?.char === s.char ? s.kept : null;
  const diff = kept ? (r.total / kept.total - 1) * 100 : 0;
  const setStats = (p) => set({ stats: { ...s.stats, ...p } });
  return (
    <section className="tool box sim">
      <h2 className="rule">
        Damage sim <small>first version</small>
      </h2>
      <div className="pbar" role="radiogroup" aria-label="Character">
        {Object.keys(MOVES).map((id) => (
          <button key={id} role="radio" aria-checked={id === s.char} className={id === s.char ? 'on' : ''} onClick={() => set({ char: id, counts: {} })}>
            {CHARACTER_BY_ID[id].name}
          </button>
        ))}
      </div>

      <div className="sim__total">
        <p>
          <b>{int(r.total)}</b> <span className="muted">average damage for the combo below</span>
        </p>
        <div>
          {kept && (
            <span className={`sim__diff ${diff >= 0 ? 'is-up' : 'is-down'}`}>
              {diff >= 0 ? '+' : ''}
              {diff.toFixed(1)}% against your saved build ({int(kept.total)})
            </span>
          )}
          <button className="btn btn--small" onClick={() => set({ kept: { char: s.char, total: r.total } })}>
            {kept ? 'Save this one instead' : 'Save to compare'}
          </button>
        </div>
      </div>

      <h3>What each button does</h3>
      <ul className="sim__moves">
        {r.rows.map((m) => (
          <li key={m.id} className={m.count ? '' : 'is-off'}>
            <div className="sim__what">
              <b>{m.press}</b>
              <span>{m.does}</span>
              <span className="muted small">
                {m.mult}% of ATK{m.unit ? ' a second' : ''} · {int(m.plain)} normal, {int(m.crit)} CRIT
              </span>
            </div>
            <div className="sim__count">
              <button aria-label={`One less ${m.press}`} disabled={!m.count} onClick={() => set({ counts: { ...s.counts, [m.id]: m.count - 1 } })}>
                −
              </button>
              <span>
                {m.count}
                {m.unit ? ' s' : '×'}
              </span>
              <button aria-label={`One more ${m.press}`} disabled={m.count >= 99} onClick={() => set({ counts: { ...s.counts, [m.id]: m.count + 1 } })}>
                +
              </button>
            </div>
            <div className="sim__bar">
              <i style={{ width: `${(m.total / top) * 100}%` }} />
            </div>
            <span className="sim__share">{r.total ? Math.round((m.total / r.total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        {kit.note}{' '}
        {Object.keys(s.counts).length > 0 && (
          <button className="linkbtn" onClick={() => set({ counts: {} })}>
            Back to the usual combo
          </button>
        )}
      </p>

      <div className="sim__cols">
        <div>
          <h3>Your stats</h3>
          <div className="mybuild__grid">
            {FIELDS.map(([k, label, hint]) => (
              <Field key={k} k={k} label={label} hint={hint} stats={s.stats} set={setStats} />
            ))}
          </div>
          <details>
            <summary>More DMG Bonuses</summary>
            <div className="mybuild__grid">
              {MORE.map(([k, label, hint]) => (
                <Field key={k} k={k} label={label} hint={hint} stats={s.stats} set={setStats} />
              ))}
            </div>
          </details>
        </div>
        <div>
          <h3>What to raise next</h3>
          <p className="muted small">One more dot on your Epiphany, for {c.name} with these stats:</p>
          <ol className="sim__gains">
            {gains.slice(0, 5).map((g) => (
              <li key={g.id}>
                <span>
                  {g.name} <span className="muted small">+{g.step}%</span>
                </span>
                <b>+{(g.gain * 100).toFixed(1)}%</b>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <h3>Teammates’ buffs</h3>
      <div className="sim__buffs">
        {SIM_BUFFS.map((b) => {
          const on = s.buffs.includes(b.id);
          return (
            <button key={b.id} aria-pressed={on} className={on ? 'on' : ''} disabled={!on && buffs.length >= 3} onClick={() => set({ buffs: on ? s.buffs.filter((x) => x !== b.id) : [...s.buffs, b.id] })}>
              <Portrait c={CHARACTER_BY_ID[b.id]} />
              <span>
                <b>{CHARACTER_BY_ID[b.id].name}</b>
                <span className="muted small">{buffText(b)}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="muted small">
        Skills at Lv. 10, no Psyches, against the Thought Experiment target (950 DEF, 10% RES) before it’s stunned. Gear effects that only work in a fight
        aren’t added for you: type their bonus into your stats. Resonance damage isn’t counted yet. Use it to compare builds, not to predict exact numbers.
      </p>
    </section>
  );
}
