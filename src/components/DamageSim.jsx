// Damage sim: what every button does in numbers, with your stats and buffs.
import { useState } from 'react';
import { ENEMIES, MOVES, PHASE_TRANSITION, SIM_BUFFS } from '../data/moves.js';
import { CHARACTER_BY_ID } from '../data/game.js';
import { ADDENDUM_BY_ID } from '../lib/addendums.js';
import { simulate } from '../lib/damage.js';
import { buildOf } from '../lib/myBuilds.js';
import { load, save } from '../lib/storage.js';
import { Portrait } from './Tags.jsx';
import '../sim.css';

// Every character keeps their own stats, copies and combo.
const START = {
  char: 'cinderella',
  of: {},
  buffs: ['cynthia-ii', 'gratia'],
  enemy: 'usual',
  stunned: false,
  phase: false,
};
const PLAYS = [
  ['Striker', 'Main damage'],
  ['Breaker', 'Breakers'],
  ['', 'Support and healing'],
];
const jobOf = (id) => PLAYS.find(([f]) => f === CHARACTER_BY_ID[id].role?.function)?.[0] ?? '';
const isReso = (id) => CHARACTER_BY_ID[id].role?.prefix === 'Resonance';
/** A fair starting point, so nobody begins at zero. */
const usualStats = (id) => ({
  atk: Math.round((MOVES[id].atk + 525) * 0.22) * 10,
  motiveAtk: 525,
  dmg: 30,
  ...(isReso(id)
    ? { critRate: 12, critDmg: 50, resoCrit: 60, resoMult: 110 }
    : { critRate: 70, critDmg: 150, resoCrit: 5, resoMult: 50 }),
});
// My build's names for the same stats
const FROM_BUILD = {
  ATK: 'atk',
  'CRIT Rate': 'critRate',
  'CRIT DMG': 'critDmg',
  'Resonance CRIT': 'resoCrit',
  'Resonance CRIT Multiplier': 'resoMult',
  'Break DMG': 'breakDmg',
  'Attribute DMG': 'dmg',
};
const FIELDS = [
  ['atk', 'ATK', 'From the character screen'],
  ['critRate', 'CRIT Rate %'],
  ['critDmg', 'CRIT DMG %'],
  ['resoCrit', 'Resonance CRIT %'],
  ['resoMult', 'Resonance CRIT Multiplier %'],
  ['dmg', 'Attribute DMG %'],
  ['breakDmg', 'Break DMG %'],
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
  ['break-dmg', 'breakDmg'],
  ['reso-crit', 'resoCrit'],
  ['reso-crit-mult', 'resoMult'],
];
const int = (n) => Math.round(n).toLocaleString('en-US');
const num = (v) => Math.min(99999, Math.max(0, parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0));

const buffText = (b) =>
  [
    b.amp && `+${b.amp}% DMG Amp`,
    b.taken && `+${b.taken}% DMG taken`,
    b.critDmg && `+${b.critDmg}% CRIT DMG`,
    b.dmg && `+${b.dmg[1]}% ${b.dmg[0]} DMG`,
    b.atk && `+${b.atk}% ATK`,
    b.resoCrit && `+${b.resoCrit}% Resonance CRIT`,
  ]
    .filter(Boolean)
    .join(', ');

function Field({ k, label, hint, stats, set }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        inputMode="decimal"
        key={k + (stats[k] ?? '')}
        defaultValue={stats[k] ?? ''}
        placeholder="0"
        onBlur={(e) => set({ [k]: num(e.target.value) })}
        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
      />
      {hint && <em className="muted small">{hint}</em>}
    </label>
  );
}

export default function DamageSim() {
  const [s, setS] = useState(() => {
    const old = load('sim', {});
    const x = { ...START, ...old };
    if (old.stats && !old.of) x.of = { [old.char]: { stats: old.stats, counts: old.counts ?? {} } }; // the first version kept one set
    return MOVES[x.char] ? x : START;
  });
  const set = (patch) => {
    const n = { ...s, ...patch };
    setS(n);
    save('sim', n);
  };
  const kit = MOVES[s.char];
  const c = CHARACTER_BY_ID[s.char];
  const mine = { psyche: 0, counts: {}, kept: null, ...(s.of[s.char] ?? {}) };
  const stats = { ...usualStats(s.char), ...(mine.stats ?? {}) };
  const setMine = (patch) => set({ of: { ...s.of, [s.char]: { ...mine, ...patch } } });
  const others = SIM_BUFFS.filter((b) => b.id !== s.char);
  const picked = others.filter((b) => s.buffs.includes(b.id));
  const buffs = SIM_BUFFS.filter((b) => b.id === s.char || picked.includes(b));
  const run = (st, psyche = mine.psyche) =>
    simulate(kit, st, buffs, mine.counts, {
      psyche,
      enemy: s.enemy,
      stunned: s.stunned,
      final: s.phase ? PHASE_TRANSITION : 0,
    });
  const r = run(stats);
  const top = Math.max(1, r.reso.total, ...r.rows.map((x) => x.total));
  const share = (n) => (r.total ? Math.round((n / r.total) * 100) : 0);
  const gains = LINES.map(([id, k]) => {
    const { step, name } = ADDENDUM_BY_ID[id];
    const st =
      k === 'atkPct'
        ? { ...stats, atk: stats.atk + ((kit.atk + stats.motiveAtk) * step) / 100 }
        : { ...stats, [k]: (stats[k] || 0) + step };
    return { id, name, step, gain: r.total ? run(st).total / r.total - 1 : 0 };
  }).sort((a, b) => b.gain - a.gain);
  const { kept } = mine;
  const diff = kept ? (r.total / kept - 1) * 100 : 0;
  const setStats = (p) => setMine({ stats: { ...stats, ...p } });
  const build = buildOf(s.char);
  const fromBuild = Object.entries(FROM_BUILD).filter(([k]) => parseFloat(build?.stats?.[k]) > 0);
  const next = mine.psyche < 6 && r.total ? run(stats, mine.psyche + 1).total / r.total - 1 : null;
  const enemy = ENEMIES[s.enemy] ?? ENEMIES.usual;
  return (
    <section className="tool box sim">
      <h2 className="rule">Damage sim</h2>
      <p className="sim__warn">
        <b>The combos here are simple examples, not the best ones.</b> Use them to compare builds on one character and
        see where the damage comes from, not as what you should expect to hit: that depends on your timing, team and
        enemy. Combos differ in length, so the totals don’t rank characters against each other.
      </p>
      {PLAYS.map(([job, label]) => (
        <div className="sim__who" key={label}>
          <h3>{label}</h3>
          <div className="pbar" role="group" aria-label={label}>
            {Object.keys(MOVES)
              .filter((id) => jobOf(id) === job)
              .map((id) => (
                <button
                  key={id}
                  aria-pressed={id === s.char}
                  className={id === s.char ? 'on' : ''}
                  onClick={() => set({ char: id })}
                >
                  {CHARACTER_BY_ID[id].name}
                </button>
              ))}
          </div>
        </div>
      ))}

      <div className="sim__total">
        <p>
          <b>{int(r.total)}</b> <span className="muted">average damage for the example combo below</span>
        </p>
        <div>
          {kept && (
            <span className={`sim__diff ${diff >= 0 ? 'is-up' : 'is-down'}`}>
              {diff >= 0 ? '+' : ''}
              {diff.toFixed(1)}% against your saved build ({int(kept)})
            </span>
          )}
          <button className="btn btn--small" onClick={() => setMine({ kept: r.total })}>
            {kept ? 'Save this one instead' : 'Save to compare'}
          </button>
        </div>
      </div>

      <div className="sim__set">
        <label className="field">
          <span>Psyche</span>
          <select value={mine.psyche} onChange={(e) => setMine({ psyche: +e.target.value })}>
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                P{n}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Enemy</span>
          <select value={s.enemy} onChange={(e) => set({ enemy: e.target.value })}>
            {Object.entries(ENEMIES).map(([id, e]) => (
              <option key={id} value={id}>
                {e.label} ({e.def} DEF)
              </option>
            ))}
          </select>
        </label>
        <label className="sim__check">
          <input type="checkbox" checked={s.stunned} onChange={(e) => set({ stunned: e.target.checked })} /> Enemy is
          stunned
        </label>
        <label className="sim__check">
          <input type="checkbox" checked={s.phase} onChange={(e) => set({ phase: e.target.checked })} /> Three
          attributes in the team (+{PHASE_TRANSITION}% Final DMG)
        </label>
        {next != null && (
          <p className="muted small">
            {next > 0.0005
              ? `P${mine.psyche + 1} would add ${(next * 100).toFixed(1)}% to ${c.name}’s own damage here.`
              : `P${mine.psyche + 1} doesn’t raise ${c.name}’s own damage in this combo.`}
          </p>
        )}
      </div>

      <h3>What each button does</h3>
      <ul className="sim__moves">
        {r.rows.map((m) => (
          <li key={m.id} className={m.count ? '' : 'is-off'}>
            <div className="sim__what">
              <b>{m.press}</b>
              <span>{m.does}</span>
              <span className="muted small">
                {+m.mult.toFixed(2)}% of ATK{m.unit ? ' a second' : ''} · {int(m.plain)} normal, {int(m.crit)} CRIT
              </span>
            </div>
            <div className="sim__count">
              <button
                aria-label={`One less ${m.press}`}
                disabled={!m.count}
                onClick={() => setMine({ counts: { ...mine.counts, [m.id]: m.count - 1 } })}
              >
                −
              </button>
              <span>
                {m.count}
                {m.unit ? ' s' : '×'}
              </span>
              <button
                aria-label={`One more ${m.press}`}
                disabled={m.count >= 99}
                onClick={() => setMine({ counts: { ...mine.counts, [m.id]: m.count + 1 } })}
              >
                +
              </button>
            </div>
            <div className="sim__bar">
              <i style={{ width: `${(m.total / top) * 100}%` }} />
            </div>
            <span className="sim__share">{share(m.total)}%</span>
          </li>
        ))}
        <li className="sim__reso">
          <div className="sim__what">
            <b>Resonance</b>
            <span>Your {kit.attribute} hits fill the enemy’s bar; it goes off by itself</span>
            <span className="muted small">{int(r.reso.one)} each time on average, CRITs included</span>
          </div>
          <div className="sim__count">
            <span>{r.reso.times.toFixed(1)}×</span>
          </div>
          <div className="sim__bar">
            <i style={{ width: `${(r.reso.total / top) * 100}%` }} />
          </div>
          <span className="sim__share">{share(r.reso.total)}%</span>
        </li>
      </ul>
      <p className="muted small">
        Example combo: {kit.note}{' '}
        {Object.keys(mine.counts).length > 0 && (
          <button className="linkbtn" onClick={() => setMine({ counts: {} })}>
            Back to the example combo
          </button>
        )}
      </p>

      <div className="sim__cols">
        <div>
          <h3>Your stats</h3>
          <div className="mybuild__grid">
            {FIELDS.map(([k, label, hint]) => (
              <Field key={k} k={k} label={label} hint={hint} stats={stats} set={setStats} />
            ))}
          </div>
          {build && (
            <p className="small">
              {fromBuild.length ? (
                <button
                  className="linkbtn"
                  onClick={() =>
                    setMine({
                      psyche: build.psyche ?? 0,
                      stats: { ...stats, ...Object.fromEntries(fromBuild.map(([k, to]) => [to, num(build.stats[k])])) },
                    })
                  }
                >
                  Fill in from My build
                </button>
              ) : (
                <span className="muted">
                  Type your stats in {c.name}’s My build tab once and you can fill them in here.
                </span>
              )}
            </p>
          )}
          <details>
            <summary>More DMG Bonuses</summary>
            <div className="mybuild__grid">
              {MORE.map(([k, label, hint]) => (
                <Field key={k} k={k} label={label} hint={hint} stats={stats} set={setStats} />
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
        {others.map((b) => {
          const on = s.buffs.includes(b.id);
          return (
            <button
              key={b.id}
              aria-pressed={on}
              className={on ? 'on' : ''}
              disabled={!on && picked.length >= 3}
              onClick={() =>
                set({ buffs: on ? picked.filter((x) => x !== b).map((x) => x.id) : [...picked.map((x) => x.id), b.id] })
              }
            >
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
        Skills at Lv. 10 against one target with {enemy.def} DEF, {enemy.res}% RES and {enemy.resoRes}% Resonance RES.{' '}
        {c.name}’s passive counts, and so do their own buffs to the team. Gear effects that only work in a fight aren’t
        added for you: type their bonus into your stats. Teammates’ damage and Signature Moves aren’t counted. On a
        stunned enemy, Break DMG stops counting. Use it to compare builds, not to predict exact numbers.
      </p>
    </section>
  );
}
