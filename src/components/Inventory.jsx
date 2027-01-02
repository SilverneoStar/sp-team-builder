// Inventory (#/my-characters/inventory): type in the materials you own, pick who
// you are farming for, and see what is left. The sums are in lib/inventory.js.
import { useState } from 'react';
import { CHARACTERS, PLAYABLE } from '../data/game.js';
import { itemArt } from '../data/farming.js';
import { MOTIVE_STOPS, NODES, STOPS } from '../data/upgradeCosts.js';
import {
  allCards,
  canPlan,
  clearHave,
  newPlan,
  planCost,
  removePlan,
  setCraft,
  setHave,
  setPlan,
  totalNeed,
  useInventory,
} from '../lib/inventory.js';
import { oneDetective, useDetective } from '../lib/detective.js';
import { useStore } from '../lib/myBuilds.js';
import { Portrait } from './Tags.jsx';
import '../inventory.css';

const fmt = (n) => n.toLocaleString('en');
const METHODS = ['Standard Attack', 'Skill', 'Ultimate', 'Tactical Assault'];
const nameOf = (c) => (c.isDetective ? 'The Detective' : c.name);
const stopName = (s) => (s === '80+' ? 'Enigma' : `Lv. ${s}`);

function Amount({ id, name }) {
  const { have } = useInventory();
  return (
    <input
      className="inv__in"
      type="text"
      inputMode="numeric"
      value={have[id] ? fmt(have[id]) : ''}
      placeholder="0"
      aria-label={`${name}: how many you own`}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setHave(id, Math.min(999999999, Number(e.target.value.replace(/[^0-9]/g, '')) || 0))}
    />
  );
}

const Pick = ({ label, value, onChange, children }) => (
  <select aria-label={label} value={value} onChange={(e) => onChange(+e.target.value)}>
    {children}
  </select>
);

function Range({ label, stops, from, to, onChange }) {
  return (
    <div className="inv__row">
      <span>{label}</span>
      <Pick label={`${label} now`} value={from} onChange={(v) => onChange(v, Math.max(v, to))}>
        {stops.map((s, i) => (
          <option key={s} value={i}>
            {stopName(s)}
          </option>
        ))}
      </Pick>
      <i aria-hidden="true">→</i>
      <Pick label={`${label} goal`} value={to} onChange={(v) => onChange(from, v)}>
        {stops.map(
          (s, i) =>
            i >= from && (
              <option key={s} value={i}>
                {stopName(s)}
              </option>
            ),
        )}
      </Pick>
    </div>
  );
}

function Plan({ c, plan }) {
  const p = { ...newPlan(), ...plan };
  const up = (patch) => setPlan(c.id, patch);
  const lowest = Math.min(...p.methods);
  return (
    <article className="inv__plan">
      <header>
        <Portrait c={c} />
        <div>
          <h3>{nameOf(c)}</h3>
          <p className="small muted">{fmt(planCost(c.id, p).ounce ?? 0)} Ounce to go</p>
        </div>
        <button
          className="btn btn--ghost btn--small"
          onClick={() => removePlan(c.id)}
          aria-label={`Remove ${nameOf(c)}`}
        >
          Remove
        </button>
      </header>
      <Range label="Level" stops={STOPS} from={p.from} to={p.to} onChange={(from, to) => up({ from, to })} />
      <div className="inv__methods">
        {METHODS.map((m, i) => (
          <label key={m}>
            <span>{m}</span>
            <Pick
              label={`${m} level now`}
              value={p.methods[i]}
              onChange={(v) => up({ methods: p.methods.map((x, j) => (j === i ? v : x)) })}
            >
              {[...Array(10)].map((_, n) => (
                <option key={n} value={n + 1}>
                  {n + 1}
                </option>
              ))}
            </Pick>
          </label>
        ))}
        <label className="inv__goal">
          <span>Methods goal</span>
          <Pick label="Methods goal" value={Math.max(p.methodsTo, lowest)} onChange={(v) => up({ methodsTo: v })}>
            {[...Array(10)].map(
              (_, n) =>
                n + 1 >= lowest && (
                  <option key={n} value={n + 1}>
                    {n + 1}
                  </option>
                ),
            )}
          </Pick>
        </label>
        <label>
          <span>Bonus nodes owned</span>
          <Pick label="Bonus nodes owned" value={p.nodes} onChange={(v) => up({ nodes: v })}>
            {[...Array(NODES.length + 1)].map((_, n) => (
              <option key={n} value={n}>
                {n} of {NODES.length}
              </option>
            ))}
          </Pick>
        </label>
      </div>
      <label className="check-inline">
        <input type="checkbox" checked={p.passive} onChange={(e) => up({ passive: e.target.checked })} /> Passive
        unlocked
      </label>
      <div className="inv__row inv__row--motive">
        <span>Motive</span>
        <Pick label="Motive to raise" value={p.motive} onChange={(v) => up({ motive: v })}>
          <option value={0}>None</option>
          <option value={5}>5★ {c.identity}</option>
          <option value={4}>4★ {c.identity}</option>
        </Pick>
      </div>
      {p.motive > 0 && (
        <Range
          label="Motive Lv."
          stops={MOTIVE_STOPS}
          from={p.mFrom}
          to={p.mTo}
          onChange={(mFrom, mTo) => up({ mFrom, mTo })}
        />
      )}
    </article>
  );
}

const Left = ({ want, left }) =>
  !want ? (
    <small className="inv__none">not needed</small>
  ) : left ? (
    <small className="inv__left">{fmt(left)} left</small>
  ) : (
    <small className="inv__ok">✓ done</small>
  );

function Card({ g, r, planning, used }) {
  const exp = g.kind === 'exp';
  const items = exp ? g.items : r.rows;
  return (
    <article className={`inv__card ${planning && r.want && r.done ? 'inv__card--done' : ''}`}>
      <header>
        <h3>{g.name}</h3>
        {planning &&
          exp &&
          r.want > 0 &&
          (r.done ? (
            <b className="inv__ok">✓ done</b>
          ) : (
            <b>
              {fmt(r.items)} more {g.best}
              {r.items === 1 ? '' : 's'}
            </b>
          ))}
      </header>
      <ul className={`inv__items inv__items--${items.length}`}>
        {items.map((it) => (
          <li key={it.id}>
            {g.tba ? (
              <b className={`mat__icon mat__icon--${it.stars} inv__tba`}>×{fmt(it.want)}</b>
            ) : (
              <img
                className={`mat__icon mat__icon--${it.stars}`}
                src={itemArt(it.id)}
                alt=""
                title={it.name}
                loading="lazy"
                width="208"
                height="208"
              />
            )}
            <span>{it.label}</span>
            {!g.tba && <Amount id={it.id} name={it.name} />}
            {g.kind === 'stand' && <small>{it.does}</small>}
            {g.kind === 'stand' && planning && used[it.id] > 0 && (
              <small className="inv__ok">{fmt(used[it.id])} used</small>
            )}
            {planning && !exp && !g.tba && g.kind !== 'stand' && (
              <>
                {it.want > 0 && <small>needs {fmt(it.want)}</small>}
                <Left want={it.want} left={it.left} />
                {it.crafted > 0 && <small className="inv__ok">+{fmt(it.crafted)} crafted</small>}
                {it.filled > 0 && <small className="inv__ok">+{fmt(it.filled)} filled</small>}
              </>
            )}
            {exp && <small>{fmt(g.worth[it.id])} EXP</small>}
          </li>
        ))}
      </ul>
      {planning && exp && r.want > 0 && (
        <p className="small muted">
          {fmt(r.got)} of {fmt(r.want)} EXP
        </p>
      )}
      <p className="tiny muted">{g.from}</p>
    </article>
  );
}

export default function Inventory() {
  const inv = useInventory();
  const det = useDetective();
  const { collection } = useStore();
  const [show, setShow] = useState('needed');
  const roster = [...oneDetective(PLAYABLE, det), ...CHARACTERS.filter((c) => c.upcoming)].filter((c) => canPlan(c.id));
  // The Detective keeps one plan whichever twin is shown.
  const twin = (id) => (id === 'munin' ? 'hugin' : id === 'hugin' ? 'munin' : null);
  const planned = roster.filter((c) => inv.plans[c.id] || inv.plans[twin(c.id)]);
  const plans = Object.fromEntries(planned.map((c) => [c.id, inv.plans[c.id] ?? inv.plans[twin(c.id)]]));
  const toggle = (c) => {
    if (plans[c.id]) [c.id, twin(c.id)].forEach((id) => id && inv.plans[id] && removePlan(id));
    else setPlan(c.id, {});
  };
  const planning = planned.length > 0;
  const need = totalNeed(plans);
  const { cards: every, used } = allCards(need, inv.have, inv.craft);
  const cards = every.filter(({ g, r }) => !g.tba || r.want > 0);
  const wanted = cards.filter((x) => x.r.want > 0);
  const mode = planning ? show : 'all';
  const list =
    mode === 'all'
      ? cards
      : cards.filter(
          ({ g, r }) =>
            (r.want > 0 && (mode === 'needed' || !r.done)) ||
            (g.kind === 'stand' && wanted.some((x) => x.r.done === false)),
        );
  // Single items (gathered, weekly, exchange) drop the ones nobody needs.
  const trim = ({ g, r }) =>
    mode === 'all' || g.kind !== 'single'
      ? { g, r }
      : { g, r: { ...r, rows: r.rows.filter((x) => (mode === 'left' ? x.left : x.want)) } };
  const ounceLeft = Math.max(0, (need.ounce ?? 0) - (inv.have.ounce ?? 0));
  const named = wanted.filter((x) => !x.g.tba);
  const ready = named.filter((x) => x.r.done).length;
  return (
    <div className="inv">
      <section className="box">
        <h2 className="rule">
          Who are you farming for? <small>{planned.length} picked</small>
        </h2>
        <div className="inv__who">
          {[...roster]
            .sort((a, b) => !!collection.chars[b.id] - !!collection.chars[a.id])
            .map((c) => (
              <button
                key={c.id}
                className={`inv__face ${plans[c.id] ? 'inv__face--on' : ''}`}
                aria-pressed={!!plans[c.id]}
                onClick={() => toggle(c)}
              >
                <Portrait c={c} />
                <span>{nameOf(c)}</span>
              </button>
            ))}
        </div>
        {planning && (
          <>
            <p className="small muted">
              Set where each one is now and your goal. “Lv. 20+” means the upgrade at 20 is done. In between two levels?
              Pick the lower one.
            </p>
            <div className="inv__plans">
              {planned.map((c) => (
                <Plan key={c.id} c={c} plan={plans[c.id]} />
              ))}
            </div>
          </>
        )}
      </section>
      <section className="box">
        <h2 className="rule">
          Your materials{' '}
          {planning && (
            <small>
              {ready} of {named.length} ready
            </small>
          )}
        </h2>
        {!planning && <p className="small muted">Type in what you own. Pick a character to see what’s left to farm.</p>}
        <div className="inv__bar">
          <label className="inv__ounce">
            <span>Ounce</span>
            <Amount id="ounce" name="Ounce" />
            {planning &&
              (ounceLeft ? (
                <small className="inv__left">
                  {fmt(ounceLeft)} left of {fmt(need.ounce)}
                </small>
              ) : (
                <small className="inv__ok">✓ done</small>
              ))}
          </label>
          {planning && (
            <div className="pbar pbar--wide" role="group" aria-label="Show">
              {[
                ['needed', 'Needed'],
                ['left', 'Still to farm'],
                ['all', 'All'],
              ].map(([k, l]) => (
                <button key={k} aria-pressed={k === show} className={k === show ? 'on' : ''} onClick={() => setShow(k)}>
                  {l}
                </button>
              ))}
            </div>
          )}
          {planning && (
            <label className="check-inline">
              <input type="checkbox" checked={inv.craft} onChange={(e) => setCraft(e.target.checked)} /> Craft spares up
              (3 into 1)
            </label>
          )}
        </div>
        <div className="inv__cards">
          {list.map(trim).map(({ g, r }) => (
            <Card key={g.id} g={g} r={r} planning={planning} used={used} />
          ))}
        </div>
        {!list.length && <p className="note">Everything on the list is ready.</p>}
        {Object.keys(inv.have).length > 0 && (
          <button
            className="btn btn--ghost btn--small"
            onClick={() => window.confirm('Clear every amount you typed in?') && clearHave()}
          >
            Clear amounts
          </button>
        )}
      </section>
    </div>
  );
}
