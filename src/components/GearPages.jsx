// The four gear lists: Weapons (Motives), Gear Sets (Implements),
// Bonus Gear (Epiphanies) and Team Boosts (Catalysts), each with search,
// filters and sorting. Filter and sort choices are kept in this browser.
import { EPIPHANY_BOOKS } from '../data/epiphanyBooks.js';
import { gearArt } from '../data/gearArt.js';
import ImplementPieces from './ImplementPieces.jsx';
import MotivePicture from './MotivePicture.jsx';
import { Shelves } from './Shelf.jsx';
import { useState } from 'react';
import {
  ATTRIBUTES,
  CATALYSTS,
  CHARACTER_BY_ID,
  EPIPHANIES,
  IDENTITIES,
  IMPLEMENTS,
  MOTIVES,
  PLAYABLE,
  REACTOR,
  art,
} from '../data/game.js';
import { RECOMMENDED } from '../data/recommended.js';
import { EPIPHANY_DROPS, MOTIVE_LEVELS, motiveStatsAt } from '../data/gearExtras.js';
import { MOTIVE_ART } from '../data/motiveArt.js';
import { useDetective } from '../lib/detective.js';

import { load, save } from '../lib/storage.js';

const has = (q, ...s) => !q || s.join(' ').toLowerCase().includes(q.toLowerCase());
const ATTR = ATTRIBUTES.map((a) => a.name);

/** Filter state for one page, remembered per page. */
function useGearState(page, initial) {
  // A choice that always needs a value (the level) falls back to its default, so
  // clearing the filters, or an old saved blank, can't leave it empty.
  const filled = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v ?? initial[k] ?? null]));
  const [s, setS] = useState(() => filled({ ...initial, ...load(`gear:${page}`, {}), q: '' }));
  const set = (patch) =>
    setS((cur) => {
      const next = filled({ ...cur, ...patch });
      const { q, ...keep } = next;
      save(`gear:${page}`, keep);
      return next;
    });
  return [s, set];
}

function Chips({ label, options, value, onChange, render }) {
  return (
    <div className="filters__row" role="group" aria-label={label}>
      <span className="filters__label">{label}</span>
      {options.map((o) => {
        const v = typeof o === 'object' ? o.value : o;
        const on = value === v;
        return (
          <button
            key={String(v)}
            className={`fchip ${on ? 'fchip--on' : ''}`}
            aria-pressed={on}
            onClick={() => onChange(on ? null : v)}
          >
            {render ? render(o) : typeof o === 'object' ? o.label : o}
          </button>
        );
      })}
    </div>
  );
}

function Toolbar({ s, set, label, sorts, children, count, total }) {
  return (
    <div className="filters gearfilters">
      <div className="gearfilters__top">
        <input
          className="search"
          type="search"
          placeholder={`Search ${label}`}
          value={s.q}
          onChange={(e) => set({ q: e.target.value })}
          aria-label={`Search ${label}`}
        />
        <label className="sortby">
          <span>Sort</span>
          <select value={s.sort} onChange={(e) => set({ sort: e.target.value })}>
            {sorts.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </div>
      {children}
      <p className="muted small gearfilters__count">
        {count} of {total} shown
        {count < total && (
          <button
            className="linkbtn"
            onClick={() =>
              set(
                Object.fromEntries(
                  Object.keys(s)
                    .filter((k) => k !== 'sort')
                    .map((k) => [k, k === 'q' ? '' : null]),
                ),
              )
            }
          >
            Clear filters
          </button>
        )}
      </p>
      {count === 0 && <p className="gear__none">Nothing matches these filters. Clear them, or pick fewer.</p>}
    </div>
  );
}

// Who the build guides recommend each item for, worked out once per kind of gear.
const recIndex = {};
const index = (field) => {
  if (recIndex[field]) return recIndex[field];
  const out = { best: {}, alt: {} };
  Object.entries(RECOMMENDED).forEach(([cid, r]) => {
    const name = cid === 'munin' ? 'Detective' : CHARACTER_BY_ID[cid]?.name;
    if (cid === 'hugin' || !name) return;
    if (r[field]) (out.best[r[field]] ??= []).push(name);
    (r.alt?.[field] ?? []).forEach((id) => (out.alt[id] ??= []).push(name));
  });
  return (recIndex[field] = out);
};
const NONE = [];
const recFor = (field, id) => index(field).best[id] ?? NONE;
const altFor = (field, id) => index(field).alt[id] ?? NONE;

function RecLine({ field, id }) {
  const best = recFor(field, id);
  const alt = altFor(field, id);
  if (!best.length && !alt.length) return null;
  return (
    <p className="small gcard__rec">
      {best.length > 0 && (
        <>
          <b>Guides' pick for</b> {best.join(', ')}
        </>
      )}
      {best.length > 0 && alt.length > 0 && ' · '}
      {alt.length > 0 && <span className="muted">also for {alt.join(', ')}</span>}
    </p>
  );
}

const by =
  (f, dir = -1) =>
  (a, b) =>
    dir * ((f(a) ?? -Infinity) - (f(b) ?? -Infinity)) || a.name.localeCompare(b.name);
const byName = (a, b) => a.name.localeCompare(b.name);

export function WeaponsPage() {
  useDetective(); // redraw the art when the Detective changes
  const [s, set] = useGearState('weapons', {
    ident: null,
    grade: null,
    char: null,
    art: null,
    level: '80 · Enigma Resolved',
    sort: 'grade',
  });
  const charIdent = s.char ? CHARACTER_BY_ID[s.char]?.identity : null;
  const list = MOTIVES.filter(
    (m) =>
      has(s.q, m.name, m.effectSummary) &&
      (!s.ident || m.identity === s.ident) &&
      (!s.grade || m.rarity === s.grade) &&
      (!charIdent || m.identity === charIdent) &&
      (!s.art || MOTIVE_ART.has(m.id)),
  ).sort(
    {
      grade: by((m) => (m.rarity ?? 0) * 1e4 + (m.baseStatsLv80?.atk ?? 0)),
      atk: by((m) => m.baseStatsLv80?.atk),
      hp: by((m) => m.baseStatsLv80?.hp),
      recommended: by((m) => recFor('motive', m.id).length * 10 + altFor('motive', m.id).length),
      name: byName,
    }[s.sort] ?? byName,
  );
  return (
    <div>
      <Toolbar
        s={s}
        set={set}
        label="Motives"
        count={list.length}
        total={MOTIVES.length}
        sorts={[
          ['grade', 'Grade (stars), best first'],
          ['atk', 'ATK, highest first'],
          ['hp', 'HP, highest first'],
          ['recommended', 'Most recommended'],
          ['name', 'Name A to Z'],
        ]}
      >
        <Chips
          label="Grade"
          options={[5, 4, 3]}
          value={s.grade}
          onChange={(v) => set({ grade: v })}
          render={(n) => '★'.repeat(n)}
        />
        <Chips
          label="Identity"
          options={IDENTITIES.map((i) => i.name)}
          value={s.ident}
          onChange={(v) => set({ ident: v })}
          render={(n) => (
            <>
              <img src={art.identity(n)} alt="" />
              {n}
            </>
          )}
        />
        <Chips
          label="Card art"
          options={[{ value: 'yes', label: 'Has art' }]}
          value={s.art}
          onChange={(v) => set({ art: v })}
        />
        <div className="filters__row">
          <label className="sortby">
            <span>Skill works on</span>
            <select value={s.char ?? ''} onChange={(e) => set({ char: e.target.value || null })}>
              <option value="">Any character</option>
              {PLAYABLE.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.identity})
                </option>
              ))}
            </select>
          </label>
          <label className="sortby">
            <span>Stats at level</span>
            <select value={s.level} onChange={(e) => set({ level: e.target.value })}>
              {MOTIVE_LEVELS.map((l) => (
                <option key={l.label} value={l.label}>
                  Lv. {l.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Toolbar>
      <p className="note">
        A Motive's skill only works on a character with the same Identity; its stats work on anyone. "T" is the
        ascension tier. Enigma Resolution gives 4★ and 5★ Motives new card art; 3★ ones keep their art and change
        border.
      </p>
      <Shelves
        id="motives"
        title="Motives"
        items={list}
        groupBy={s.sort === 'grade' ? (m) => (m.rarity ? `${m.rarity}-star Motives` : 'Grade unknown') : null}
        rows={2}
        render={(m) => {
          const st = motiveStatsAt(m, s.level);
          const enigmaArt = s.level.includes('Enigma');
          return (
            <article
              key={m.id}
              className={`gcard gcard--r${m.rarity ?? 0}${MOTIVE_ART.has(m.id) ? ' gcard--art' : ''}`}
            >
              <MotivePicture m={m} startEnigma={enigmaArt} />
              <div className="gcard__head">
                <img src={art.identity(m.identity)} alt={m.identity} title={m.identity} />
                <div>
                  <h3>{m.name}</h3>
                  <p className="muted small">
                    <span className={`gstars gstars--${m.rarity}`}>
                      {m.rarity ? '★'.repeat(m.rarity) : 'Grade unknown'}
                    </span>{' '}
                    · {m.identity}
                  </p>
                </div>
              </div>
              {st && (
                <p className="gcard__stats">
                  <span>
                    ATK <b>{st.atk}</b>
                  </span>
                  <span>
                    HP <b>{st.hp.toLocaleString()}</b>
                  </span>
                  <span className="muted">Lv. {s.level}</span>
                </p>
              )}
              <p>{m.effectSummary}</p>
              <RecLine field="motive" id={m.id} />
              <p className="muted small">
                Works on:{' '}
                {PLAYABLE.filter((c) => c.identity === m.identity)
                  .map((c) => c.name)
                  .join(', ') || 'no one yet'}
              </p>
            </article>
          );
        }}
      />
    </div>
  );
}

// What a Gear Set's 4-piece bonus is about, read from its text.
const IMPL_FOCUS = [
  ['Resonance', /Resonance/i],
  ['Skill', /\bSkill\b/i],
  ['Break', /Break|Stun/i],
  ['Heal and shield', /heal|shield|Restor/i],
  ['Team buff', /team|teammates/i],
  ['CRIT', /CRIT/i],
];
const focusOf = (text) => IMPL_FOCUS.filter(([, re]) => re.test(text)).map(([k]) => k);
const attrOf = (text) => ATTR.filter((a) => text.includes(a));

export function GearSetsPage() {
  const [s, set] = useGearState('gear-sets', { focus: null, attr: null, sort: 'recommended' });
  const list = IMPLEMENTS.filter(
    (m) =>
      has(s.q, m.name, m.bonus4pc, m.pieces.join(' ')) &&
      (!s.focus || focusOf(m.bonus4pc).includes(s.focus)) &&
      (!s.attr || attrOf(m.bonus4pc).includes(s.attr) || (s.attr === 'Any' && !attrOf(m.bonus4pc).length)),
  ).sort(
    { recommended: by((m) => recFor('impl', m.id).length * 10 + altFor('impl', m.id).length), name: byName }[s.sort] ??
      byName,
  );
  return (
    <div>
      <Toolbar
        s={s}
        set={set}
        label="Implements"
        count={list.length}
        total={IMPLEMENTS.length}
        sorts={[
          ['recommended', 'Most recommended'],
          ['name', 'Name A to Z'],
        ]}
      >
        <Chips label="Bonus" options={IMPL_FOCUS.map(([k]) => k)} value={s.focus} onChange={(v) => set({ focus: v })} />
        <Chips
          label="Attribute"
          options={[...ATTR, 'Any']}
          value={s.attr}
          onChange={(v) => set({ attr: v })}
          render={(a) => (a === 'Any' ? 'No Attribute needed' : a)}
        />
      </Toolbar>
      <p className="note">
        Implement sets only have a 4-piece bonus; there is no 2-piece bonus. Piece grade and level depend on the copy
        you farm, so they aren't listed per set.
      </p>
      <Shelves
        id="implements"
        title="Implement sets"
        items={list}
        rows={2}
        phoneRows={2}
        render={(m) => (
          <article key={m.id} className="gcard">
            <h3>{m.name}</h3>
            <p className="gcard__tags">
              {[...attrOf(m.bonus4pc), ...focusOf(m.bonus4pc)].map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </p>
            <p>{m.bonus4pc}</p>
            <ImplementPieces set={m} />
            <RecLine field="impl" id={m.id} />
          </article>
        )}
      />
    </div>
  );
}

const pctNum = (v) => parseFloat(String(v ?? '').replace('%', '')) || 0;
const EPI_MAIN = [...new Set(EPIPHANIES.map((e) => e.mainStatMasterwork?.stat).filter(Boolean))];
const EPI_SUB = [...new Set(EPIPHANIES.map((e) => e.substatAtPlus5?.stat).filter(Boolean))];

export function BonusGearPage() {
  const [s, set] = useGearState('bonus-gear', { level: null, main: null, sub: null, sort: 'level' });
  const lv = (m) => EPIPHANY_DROPS[m.id]?.level;
  const list = EPIPHANIES.filter(
    (m) =>
      has(s.q, m.name, m.effectSummary, EPIPHANY_BOOKS[m.id]?.join(' ')) &&
      (!s.level || lv(m) === s.level) &&
      (!s.main || m.mainStatMasterwork?.stat === s.main) &&
      (!s.sub || m.substatAtPlus5?.stat === s.sub),
  ).sort(
    {
      level: by((m) => lv(m)),
      levelUp: by((m) => lv(m), 1),
      main: by((m) => pctNum(m.mainStatMasterwork?.value)),
      sub: by((m) => pctNum(m.substatAtPlus5?.value)),
      recommended: by((m) => recFor('epi', m.id).length * 10 + altFor('epi', m.id).length),
      name: byName,
    }[s.sort] ?? byName,
  );
  return (
    <div>
      <Toolbar
        s={s}
        set={set}
        label="Epiphanies"
        count={list.length}
        total={EPIPHANIES.length}
        sorts={[
          ['level', 'Drop level, highest first'],
          ['levelUp', 'Drop level, lowest first'],
          ['main', 'Main stat, highest first'],
          ['sub', 'Fixed line at +5, highest first'],
          ['recommended', 'Most recommended'],
          ['name', 'Name A to Z'],
        ]}
      >
        <Chips
          label="Drop level"
          options={[20, 40, 60, 70, 80]}
          value={s.level}
          onChange={(v) => set({ level: v })}
          render={(n) => `Lv. ${n}`}
        />
        <Chips label="Main stat" options={EPI_MAIN} value={s.main} onChange={(v) => set({ main: v })} />
        <Chips label="Fixed line" options={EPI_SUB} value={s.sub} onChange={(v) => set({ sub: v })} />
      </Toolbar>
      <p className="note">
        Drop level is the Implement Overhaul box an Epiphany comes from. Each copy also rolls a grade from 1 to 5 stars;
        a higher grade raises its stats but not its effect, so grade is per copy rather than per title. Any title can
        also be bought from the Epiphany Archive. The real books are matches by{' '}
        <a href="https://x.com/cinnacali/status/2136087170272436432" target="_blank" rel="noreferrer">
          @cinnacali
        </a>
        , not official.
      </p>
      <Shelves
        id="epiphanies"
        title="Epiphanies"
        items={list}
        groupBy={/^level/.test(s.sort) ? (m) => (lv(m) ? `Drops from Lv. ${lv(m)}` : 'Other') : null}
        rows={2}
        render={(m) => {
          const d = EPIPHANY_DROPS[m.id];
          return (
            <article key={m.id} className={`gcard${gearArt.epiphany(m.id) ? ' gcard--book' : ''}`}>
              {gearArt.epiphany(m.id) && (
                <img
                  className="gcard__book"
                  src={gearArt.epiphany(m.id)}
                  alt=""
                  loading="lazy"
                  width="328"
                  height="318"
                />
              )}
              <div className="gcard__head gcard__head--text">
                <h3>{m.name}</h3>
                {d && <span className="gcard__lv">Lv. {d.level}</span>}
              </div>
              <p className="muted small">
                {m.mainStatMasterwork && `Main: ${m.mainStatMasterwork.stat} ${m.mainStatMasterwork.value}`}
                {m.substatAtPlus5 && ` · Fixed line at +5: ${m.substatAtPlus5.stat} ${m.substatAtPlus5.value}`}
              </p>
              <p>{m.effectSummary}</p>
              {EPIPHANY_BOOKS[m.id] && (
                <p className="gcard__inspired">
                  Seems based on <cite>{EPIPHANY_BOOKS[m.id][0]}</cite> ({EPIPHANY_BOOKS[m.id][1]})
                </p>
              )}
              <RecLine field="epi" id={m.id} />
              {d && <p className="muted small">Drops from: {d.from.join(', ')}</p>}
            </article>
          );
        }}
      />
    </div>
  );
}

const BOOST_TYPES = [...new Set(CATALYSTS.map((c) => c.type).filter(Boolean))];
const BOOST_CATS = [...new Set(CATALYSTS.map((c) => c.category).filter(Boolean))];

export function TeamBoostsPage() {
  const [s, set] = useGearState('team-boosts', { type: null, cat: null, sort: 'type' });
  const list = CATALYSTS.filter(
    (m) =>
      has(s.q, m.name, m.type, m.category, m.tacticalAssaultEffect, m.from) &&
      (!s.type || m.type === s.type) &&
      (!s.cat || m.category === s.cat),
  ).sort(
    {
      type: (a, b) =>
        (a.type === 'Omni' ? -1 : 0) - (b.type === 'Omni' ? -1 : 0) ||
        String(a.type).localeCompare(String(b.type)) ||
        String(a.category).localeCompare(String(b.category)) ||
        byName(a, b),
      category: (a, b) => String(a.category).localeCompare(String(b.category)) || byName(a, b),
      name: byName,
      from: (a, b) => String(a.from).localeCompare(String(b.from)) || byName(a, b),
    }[s.sort] ?? byName,
  );
  return (
    <div>
      <Toolbar
        s={s}
        set={set}
        label="Catalysts"
        count={list.length}
        total={CATALYSTS.length}
        sorts={[
          ['type', 'Attribute (Omni first)'],
          ['category', 'Category'],
          ['from', 'Where to get it'],
          ['name', 'Name A to Z'],
        ]}
      >
        <Chips
          label="Attribute"
          options={BOOST_TYPES}
          value={s.type}
          onChange={(v) => set({ type: v })}
          render={(t) => (t === 'Omni' ? 'Omni (any team)' : t)}
        />
        <Chips label="Category" options={BOOST_CATS} value={s.cat} onChange={(v) => set({ cat: v })} />
      </Toolbar>
      <p className="note">
        Up to {REACTOR.maxCatalystsPerCharacter} per character, each once per team. Slots cost 1, 2 and 4 Reactor Power;
        the team has up to {REACTOR.teamPowerMax}, raised with Crisis Level (1, 3, 7, then 14 from Crisis Level 4).
        Effects trigger after the holder's Tactical Assault. All {CATALYSTS.length} are one-time rewards, so none need
        farming.
      </p>
      <Shelves
        id="catalysts"
        title="Catalysts"
        items={list}
        groupBy={
          s.sort === 'type'
            ? (m) => (m.type === 'Omni' ? 'Omni (any team)' : m.type)
            : s.sort === 'category'
              ? (m) => m.category
              : s.sort === 'from'
                ? (m) => m.from.split(/:| [IV]+ /)[0]
                : null
        }
        rows={2}
        phoneRows={2}
        render={(m) => (
          <article key={m.id} className="gcard">
            <div className="gcard__cat">
              <img src={gearArt.catalyst(m.id)} alt="" loading="lazy" width="144" height="144" />
              <div>
                <h3>{m.name}</h3>
                <p className="muted small">
                  {m.type}
                  {m.category ? ` · ${m.category}` : ''}
                </p>
              </div>
            </div>
            <p>{m.tacticalAssaultEffect}</p>
            <p className="gcard__meta muted small">From: {m.from}</p>
          </article>
        )}
      />
    </div>
  );
}
