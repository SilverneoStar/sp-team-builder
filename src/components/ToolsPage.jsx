// Tools (#/tools/<tool>): pull calculator, pull simulator, compare, and the
// Epiphany line checker. "Worth pulling" sits on My Characters.
import { ADDENDUMS, addendumValue } from '../lib/addendums.js';
import { useMemo, useState } from 'react';
import { CHARACTERS, CHARACTER_BY_ID, EPIPHANIES, METHOD_ORDER, MOTIVES, MOTIVE_BY_ID, PLAYABLE } from '../data/game.js';
import { BANNERS, CRYSTALS_PER_PULL, SOFT_FROM, averagePulls, chanceOfCopies, pullOnce, worstCase } from '../lib/gacha.js';
import { load, save } from '../lib/storage.js';
import { statFocus } from '../lib/statFocus.js';
import { Portrait, TagIcons } from './Tags.jsx';

export const TOOLS = [
  ['pull-calculator', 'Pull calculator'],
  ['pull-simulator', 'Pull simulator'],
  ['compare', 'Compare'],
  ['epiphany-checker', 'Epiphany checker'],
];

export default function ToolsPage({ id }) {
  const tool = TOOLS.some(([k]) => k === id) ? id : TOOLS[0][0];
  const Body = { 'pull-calculator': PullCalculator, 'pull-simulator': PullSimulator, compare: Compare, 'epiphany-checker': EpiphanyChecker }[tool];
  return (
    <div className="tools">
      <nav className="ctabs" aria-label="Tools">
        {TOOLS.map(([k, label]) => (
          <a key={k} href={`#/tools/${k}`} className={`ctab ${k === tool ? 'ctab--on' : ''}`} aria-current={k === tool ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <Body />
    </div>
  );
}

const pct = (p) => (p >= 0.9995 ? '100%' : p < 0.0005 ? '<0.1%' : `${(p * 100).toFixed(1)}%`);
const int = (v) => Math.max(0, Math.floor(Number(String(v).replace(/[^0-9]/g, '')) || 0));

function NumField({ label, value, onChange, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input inputMode="numeric" value={value} onChange={(e) => onChange(int(e.target.value))} />
      {hint && <em className="muted">{hint}</em>}
    </label>
  );
}

function PullCalculator() {
  const [s, setS] = useState(() => load('pullCalc', { banner: 'character', crystals: 0, shots: 0, pity: 0, perDay: 0, days: 0 }));
  const set = (patch) => {
    const n = { ...s, ...patch };
    setS(n);
    save('pullCalc', n);
  };
  const b = BANNERS[s.banner];
  const pulls = Math.floor(s.crystals / CRYSTALS_PER_PULL) + s.shots + Math.floor((s.perDay * s.days) / CRYSTALS_PER_PULL);
  const maxCopies = s.banner === 'character' ? 7 : 5;
  const chances = useMemo(() => chanceOfCopies(s.banner, pulls, Math.min(s.pity, b.hard - 1), maxCopies), [s.banner, pulls, s.pity]);
  const label = (n) => (s.banner === 'character' ? `P${n - 1}` : s.banner === 'motive' ? `T${n}` : `${n}×`);
  return (
    <section className="tool box">
      <div className="pbar" role="radiogroup" aria-label="Banner">
        {Object.entries(BANNERS).map(([k, x]) => (
          <button key={k} role="radio" aria-checked={k === s.banner} className={k === s.banner ? 'on' : ''} onClick={() => set({ banner: k })}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mybuild__grid">
        <NumField label="Reactor Crystals" value={s.crystals} onChange={(v) => set({ crystals: v })} hint={`${CRYSTALS_PER_PULL} per pull`} />
        <NumField label={b.shot} value={s.shots} onChange={(v) => set({ shots: v })} />
        <NumField label="Pulls since your last featured" value={s.pity} onChange={(v) => set({ pity: Math.min(v, b.hard - 1) })} hint={`guaranteed by ${b.hard}`} />
        <NumField label="Crystals you earn a day" value={s.perDay} onChange={(v) => set({ perDay: v })} />
        <NumField label="Days until the banner" value={s.days} onChange={(v) => set({ days: v })} />
      </div>
      <p className="tool__big">
        <b>{pulls}</b> pulls
      </p>
      <table className="stats">
        <thead>
          <tr>
            <th>Get at least</th>
            <th>Chance</th>
            <th>Worst case</th>
          </tr>
        </thead>
        <tbody>
          {chances.slice(1).map((p, i) => (
            <tr key={i}>
              <th>
                {i + 1} {b.item}
                {i ? 's' : ''} <span className="muted">({label(i + 1)})</span>
              </th>
              <td className={p >= 0.5 ? 'gold' : ''}>
                <span className="bar" style={{ '--w': `${p * 100}%` }} />
                {pct(p)}
              </td>
              <td>{worstCase(s.banner, i + 1, s.pity)} pulls</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        Average {averagePulls(s.banner).toFixed(0)} pulls each. {b.label}: {(b.featured * 100).toFixed(1)}% base for the featured {b.item}
        {b.other5 ? `, plus ${(b.other5 * 100).toFixed(1)}% for another 5-star` : ''}, rising from pull {SOFT_FROM} to {(b.top * 100).toFixed(1)}% on pull {b.hard - 1}, guaranteed by pull {b.hard}. Rates from
        Silver Studio's letter of 19 December 2026; how fast they rise in between is our estimate, matched to the official overall rate.
      </p>
    </section>
  );
}

const STANDARD_5 = PLAYABLE.filter((c) => c.rarity === 5 && /^Standard/.test(c.obtain ?? ''));
const FOUR = PLAYABLE.filter((c) => c.rarity === 4);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function PullSimulator() {
  const featuredChars = CHARACTERS.filter((c) => /^Limited/.test(c.obtain ?? '') && !c.upcoming);
  const [banner, setBanner] = useState('character');
  const [featured, setFeatured] = useState(featuredChars[0]?.id ?? 'cinderella');
  const [state] = useState(() => ({ sinceFeatured: 0, sinceFour: 0 }));
  const [log, setLog] = useState([]);
  const [total, setTotal] = useState(0);
  const motives5 = MOTIVES.filter((m) => m.rarity === 5);
  const run = (n) => {
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const r = pullOnce(banner, state);
      let name;
      if (r.rarity === 5) {
        if (banner === 'character') name = r.featured ? CHARACTER_BY_ID[featured]?.name : pick(STANDARD_5).name;
        else if (banner === 'motive') name = r.featured ? `${CHARACTER_BY_ID[featured]?.name}'s signature Motive` : pick(motives5).name;
        else name = pick(STANDARD_5).name;
      } else if (r.rarity === 4) name = banner === 'motive' ? pick(MOTIVES.filter((m) => m.rarity === 4)).name : pick(FOUR).name;
      else name = '3-star Motive';
      out.push({ ...r, name, n: total + i + 1 });
    }
    setTotal(total + n);
    setLog((l) => [...out.reverse(), ...l].slice(0, 300));
  };
  const reset = () => {
    state.sinceFeatured = 0;
    state.sinceFour = 0;
    setLog([]);
    setTotal(0);
  };
  const fives = log.filter((x) => x.rarity === 5);
  return (
    <section className="tool box">
      <div className="pbar" role="radiogroup" aria-label="Banner">
        {Object.entries(BANNERS).map(([k, x]) => (
          <button key={k} role="radio" aria-checked={k === banner} className={k === banner ? 'on' : ''} onClick={() => (setBanner(k), reset())}>
            {x.label}
          </button>
        ))}
      </div>
      {banner !== 'standard' && (
        <label className="field">
          <span>Featured</span>
          <select value={featured} onChange={(e) => (setFeatured(e.target.value), reset())}>
            {featuredChars.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="mybuild__actions">
        <button className="btn" onClick={() => run(1)}>
          Pull ×1
        </button>
        <button className="btn" onClick={() => run(10)}>
          Pull ×10
        </button>
        <button className="btn btn--ghost" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="small">
        {total} pulls · {total * CRYSTALS_PER_PULL} Reactor Crystals · {fives.length} five-star · counter {state.sinceFeatured} / {BANNERS[banner].hard}
      </p>
      <ol className="pulls" reversed>
        {log.map((x, i) => (
          <li key={i} className={`pull pull--${x.rarity}${x.featured ? ' pull--feat' : ''}`}>
            <span>#{x.n}</span> {x.name}
            {x.rarity === 5 && !x.featured && banner !== 'standard' && <em> (not featured)</em>}
          </li>
        ))}
      </ol>
      <p className="muted small">Just for fun: random pulls with the same odds as the calculator. Nothing is spent.</p>
    </section>
  );
}

function Compare() {
  const [mode, setMode] = useState('characters');
  const [a, setA] = useState(mode === 'characters' ? 'rex' : '');
  const [b, setB] = useState('alf');
  const [ma, setMa] = useState('the-ordinance-mystery');
  const [mb, setMb] = useState('');
  return (
    <section className="tool box">
      <div className="pbar" role="radiogroup" aria-label="Compare">
        {[
          ['characters', 'Characters'],
          ['weapons', 'Motives'],
        ].map(([k, label]) => (
          <button key={k} role="radio" aria-checked={k === mode} className={k === mode ? 'on' : ''} onClick={() => setMode(k)}>
            {label}
          </button>
        ))}
      </div>
      {mode === 'characters' ? (
        <div className="compare">
          {[
            [a, setA],
            [b, setB],
          ].map(([v, set], i) => (
            <CharCol key={i} id={v} onChange={set} other={i ? a : b} />
          ))}
        </div>
      ) : (
        <div className="compare">
          {[
            [ma, setMa],
            [mb, setMb],
          ].map(([v, set], i) => (
            <WeaponCol key={i} id={v} onChange={set} other={i ? ma : mb} />
          ))}
        </div>
      )}
    </section>
  );
}

function CharCol({ id, onChange, other }) {
  const c = CHARACTER_BY_ID[id];
  const o = CHARACTER_BY_ID[other];
  const diff = (k) => {
    const x = c?.baseStats?.lv80?.[k];
    const y = o?.baseStats?.lv80?.[k];
    if (x == null || y == null || x === y) return null;
    return <span className={x > y ? 'up' : 'down'}>{x > y ? `+${x - y}` : x - y}</span>;
  };
  return (
    <div className="compare__col">
      <select value={id} onChange={(e) => onChange(e.target.value)} aria-label="Character">
        <option value="">Pick a character</option>
        {PLAYABLE.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name}
          </option>
        ))}
      </select>
      {c && (
        <>
          <a href={`#/character-files/${c.id}`}>
            <Portrait c={c} />
          </a>
          <TagIcons c={c} size={18} />
          <dl className="facts facts--tight">
            <div>
              <dt>Style</dt>
              <dd>{c.role.label}</dd>
            </div>
            <div>
              <dt>Identity</dt>
              <dd>{c.identity}</dd>
            </div>
            {['hp', 'atk', 'def'].map((k) => (
              <div key={k}>
                <dt>{k.toUpperCase()} at Lv. 80</dt>
                <dd>
                  {c.baseStats?.lv80?.[k]?.toLocaleString() ?? '–'} {diff(k)}
                </dd>
              </div>
            ))}
            <div>
              <dt>Wants</dt>
              <dd>{statFocus(c).join(', ')}</dd>
            </div>
          </dl>
          {METHOD_ORDER.filter(([k]) => c.methods?.[k]).map(([k, label]) => (
            <p key={k} className="small">
              <b className="gold">{label}:</b> {c.methods[k].summary}
            </p>
          ))}
        </>
      )}
    </div>
  );
}

function WeaponCol({ id, onChange, other }) {
  const m = MOTIVE_BY_ID[id];
  const o = MOTIVE_BY_ID[other];
  const atk = m?.baseStatsLv80?.atk;
  const d = atk != null && o?.baseStatsLv80?.atk != null ? atk - o.baseStatsLv80.atk : 0;
  const users = m ? PLAYABLE.filter((c) => c.identity === m.identity) : [];
  return (
    <div className="compare__col">
      <select value={id} onChange={(e) => onChange(e.target.value)} aria-label="Motive">
        <option value="">Pick a Motive</option>
        {[5, 4, 3].map((r) => (
          <optgroup key={r} label={`${r}-star`}>
            {MOTIVES.filter((x) => x.rarity === r).map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} ({x.identity})
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {m && (
        <dl className="facts facts--tight">
          <div>
            <dt>Rarity · Identity</dt>
            <dd>
              ★{m.rarity} · {m.identity}
            </dd>
          </div>
          <div>
            <dt>ATK · HP at Lv. 80</dt>
            <dd>
              {atk ?? '–'} {d ? <span className={d > 0 ? 'up' : 'down'}>{d > 0 ? `+${d}` : d}</span> : null} · {m.baseStatsLv80?.hp ?? '–'}
            </dd>
          </div>
          <div>
            <dt>Skill (T{m.effectAtAttunement ?? 1})</dt>
            <dd>{m.effectSummary}</dd>
          </div>
          <div>
            <dt>Skill works on</dt>
            <dd>{users.map((c) => c.name).join(', ') || 'Nobody yet'}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

// Epiphany addendum lines: how much each kind of line helps each style.
const LINES = ADDENDUMS.map((x) => x.name);
const LINE = Object.fromEntries(ADDENDUMS.map((x) => [x.name, x]));
function lineWeight(c, line) {
  const f = c.role?.function;
  const p = c.role?.prefix;
  const w = {
    Striker: p === 'Resonance'
      ? { 'Resonance CRIT': 1, 'Resonance CRIT Multiplier': 1, 'ATK %': 0.8, 'Tactical Assault level': 0.9, 'Skill level': 0.7, 'All Skill Level': 1, ATK: 0.4, 'Ultimate level': 0.5, 'Ultimate Charge Efficiency': 0.3 }
      : { 'CRIT Rate': 1, 'CRIT DMG': 1, 'ATK %': 0.8, 'Skill DMG Bonus': 0.9, 'Skill level': 0.9, 'All Skill Level': 1, 'Charged Attack DMG Bonus': 0.5, 'Basic Attack DMG Bonus': 0.5, 'Ultimate DMG Bonus': 0.6, 'Tactical Assault DMG Bonus': 0.4, ATK: 0.4, 'Ultimate level': 0.5 },
    Breaker: { 'Break DMG': 1, 'ATK %': 0.6, 'Skill level': 0.6, 'All Skill Level': 0.8, 'Ultimate Charge Efficiency': 0.5, 'CRIT Rate': 0.4 },
    Support: { 'Ultimate Charge Efficiency': 1, 'ATK %': 0.7, 'Ultimate level': 0.8, 'All Skill Level': 0.9, 'Skill level': 0.5, 'HP %': 0.3 },
    Healer: { 'HP %': 1, 'Ultimate Charge Efficiency': 0.9, 'Ultimate level': 0.7, 'All Skill Level': 0.8, HP: 0.5, 'Skill level': 0.5 },
  }[f] ?? {};
  return w[line] ?? 0.1;
}

function EpiphanyChecker() {
  const [char, setChar] = useState('alf');
  const [epi, setEpi] = useState('till-death-do-us-part');
  const [lines, setLines] = useState([
    { stat: 'ATK %', up: 1 },
    { stat: '', up: 1 },
    { stat: '', up: 1 },
    { stat: '', up: 1 },
  ]);
  const c = CHARACTER_BY_ID[char];
  const e = EPIPHANIES.find((x) => x.id === epi);
  const setLine = (i, patch) => setLines((ls) => ls.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  const scored = lines.map((l) => {
    if (!l.stat || !c) return null;
    const maxUp = LINE[l.stat]?.max ?? 5;
    const w = lineWeight(c, l.stat);
    return { w, score: w * (Math.min(l.up, maxUp) / maxUp), maxUp };
  });
  const filled = scored.filter(Boolean);
  const total = filled.length ? filled.reduce((t, x) => t + x.score, 0) / 4 : 0;
  const grade = total >= 0.75 ? 'S' : total >= 0.55 ? 'A' : total >= 0.35 ? 'B' : total >= 0.2 ? 'C' : 'D';
  const mainFits = e && c && (e.substatAtPlus5?.stat === `${c.attribute} DMG` || statFocus(c).some((s) => e.mainStatMasterwork?.stat && s.startsWith(e.mainStatMasterwork.stat)));
  return (
    <section className="tool box">
      <div className="mybuild__grid">
        <label className="field field--wide">
          <span>Character</span>
          <select value={char} onChange={(ev) => setChar(ev.target.value)}>
            {PLAYABLE.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} · {x.role.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--wide">
          <span>Epiphany</span>
          <select value={epi} onChange={(ev) => setEpi(ev.target.value)}>
            {EPIPHANIES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {e && (
        <p className="small">
          <b className="gold">{e.name}:</b> {e.mainStatMasterwork?.stat} {e.mainStatMasterwork?.value} · {e.substatAtPlus5?.stat} {e.substatAtPlus5?.value} at +5 ·{' '}
          {e.effectSummary}. {mainFits ? 'Its fixed stats suit this character.' : ''}
        </p>
      )}
      <h3 className="subhead">
        Epiphany substats <small>up to four; 5 dots each (3 for skill levels)</small>
      </h3>
      <div className="addenda">
        {lines.map((l, i) => (
          <div key={i} className="addendum">
            <select value={l.stat} onChange={(ev) => setLine(i, { stat: ev.target.value, up: Math.min(l.up, LINE[ev.target.value]?.max ?? 5) })} aria-label={`Line ${i + 1}`}>
              <option value="">Empty line</option>
              {LINES.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
            <select value={l.up} onChange={(ev) => setLine(i, { up: +ev.target.value })} aria-label={`Line ${i + 1} upgrades`} disabled={!l.stat}>
              {[1, 2, 3, 4, 5].slice(0, scored[i]?.maxUp ?? 5).map((n) => (
                <option key={n} value={n}>
                  {l.stat ? addendumValue(LINE[l.stat].id, n) : '–'}
                </option>
              ))}
            </select>
            {scored[i] && <span className={`addendum__fit addendum__fit--${scored[i].w >= 0.8 ? 'good' : scored[i].w >= 0.4 ? 'ok' : 'bad'}`}>{scored[i].w >= 0.8 ? 'Great' : scored[i].w >= 0.4 ? 'Useful' : 'Wasted'}</span>}
          </div>
        ))}
      </div>
      {c && (
        <div className="synergy__head">
          <span className={`synergy__grade synergy__grade--${grade}`}>{grade}</span>
          <div className="meter">
            <span style={{ width: `${Math.round(total * 100)}%` }} />
          </div>
          <b>{Math.round(total * 100)}</b>
        </div>
      )}
      <p className="muted small">
        For a {c?.role.label}: {c ? statFocus(c).join(' > ') : ''}. Empty lines count as zero, so four good lines with upgrades score highest. A rough guide; overwrite
        a wasted line with Custom Ink.
      </p>
    </section>
  );
}
