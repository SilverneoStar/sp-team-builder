// Achievements: the game's list by tab and group, with ticks saved on this
// device, and how many Reactor Crystals are left to claim.
import { useState } from 'react';
import FileTabs from './FileTabs.jsx';
import FoldGroups from './FoldGroups.jsx';
import { ACHIEVEMENT_TABS, MEDALS } from '../data/achievements.js';
import { load, save } from '../lib/storage.js';

const ALL = ACHIEVEMENT_TABS.flatMap((t) => t.groups.flatMap((g) => g.list));
const worth = (list) => list.reduce((n, a) => n + MEDALS[a.medal].crystals, 0);
const SHOW = [
  ['all', 'All'],
  ['todo', 'Not done'],
  ['done', 'Done'],
];

function Bar({ value, total, label }) {
  return (
    <div
      className="ach-bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
    >
      <span style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  );
}

// The game's tab names are long, so phones get a short one.
const SHORT = { hero: 'Story', world: 'World', subplots: 'Side', combat: 'Combat', character: 'Growth' };
const TabName = ({ tab }) => (
  <>
    <b className="ach-long">{tab.label}</b>
    <b className="ach-short" aria-hidden="true">
      {SHORT[tab.id]}
    </b>
  </>
);

export default function AchievementsPage({ id }) {
  const [done, setDone] = useState(() => {
    const v = load('achievements', []);
    return new Set(Array.isArray(v) ? v : []);
  });
  const [show, setShow] = useState('all');
  const [medal, setMedal] = useState(null);
  const [query, setQuery] = useState('');

  // Reads again first, so ticks made in another open tab aren't lost.
  const change = (ids, on) => {
    const now = load('achievements', []);
    const next = new Set(Array.isArray(now) ? now : []);
    ids.forEach((x) => (on ? next.add(x) : next.delete(x)));
    save('achievements', [...next]);
    setDone(next);
  };

  const q = query.trim().toLowerCase();
  const fits = (a) =>
    (show === 'all' || (show === 'done') === done.has(a.id)) &&
    (!medal || a.medal === medal) &&
    (!q || `${a.name} ${a.text}`.toLowerCase().includes(q));
  const got = ALL.filter((a) => done.has(a.id));
  const filtered = show !== 'all' || medal || q;

  const body = (tab) => {
    const groups = tab.groups.map((g) => ({ ...g, shown: g.list.filter(fits) })).filter((g) => g.shown.length);
    return (
      <>
        <p className="muted">{tab.about}</p>
        <FoldGroups
          key={tab.id}
          id={`achievements:${tab.id}`}
          force={!!q}
          groups={groups.map((g) => {
            const n = g.list.filter((a) => done.has(a.id)).length;
            const full = n === g.list.length;
            return {
              id: g.name,
              title: g.name,
              count: filtered ? `${g.shown.length} found` : `${n}/${g.list.length}`,
              body: () => (
                <>
                  {!filtered && (
                    <button
                      type="button"
                      className="btn btn--small ach-all"
                      onClick={() => {
                        const ids = g.list.map((a) => a.id);
                        if (
                          full
                            ? window.confirm(`Clear all ${ids.length} ticks in ${g.name}?`)
                            : ids.length - n < 11 || window.confirm(`Tick all ${ids.length} in ${g.name}?`)
                        )
                          change(ids, !full);
                      }}
                    >
                      {full ? 'Clear ticks' : 'Tick all'}
                    </button>
                  )}
                  <ul className="ach-list">
                    {g.shown.map((a) => (
                      <li key={a.id}>
                        <label className={`ach ${done.has(a.id) ? 'ach--done' : ''}`}>
                          <input
                            type="checkbox"
                            checked={done.has(a.id)}
                            onChange={(e) => change([a.id], e.target.checked)}
                          />
                          <span
                            className={`ach__medal ach__medal--${a.medal}`}
                            role="img"
                            aria-label={MEDALS[a.medal].label}
                            title={MEDALS[a.medal].label}
                          />
                          <span className="ach__text">
                            <strong>{a.name}</strong>
                            {a.text}
                          </span>
                          <span className="ach__pay" title={`${MEDALS[a.medal].crystals} Reactor Crystals`}>
                            ×{MEDALS[a.medal].crystals}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </>
              ),
            };
          })}
        />
        {!groups.length && (
          <p className="muted">Nothing in {tab.label} matches. Try another tab, or clear the search and filters.</p>
        )}
      </>
    );
  };

  return (
    <div className="achievements">
      <section className="box">
        <h2 className="rule">
          Your progress{' '}
          <small>
            {got.length} of {ALL.length}
          </small>
        </h2>
        <Bar value={got.length} total={ALL.length} label="Achievements done" />
        <p>
          <strong>{(worth(ALL) - worth(got)).toLocaleString('en')}</strong> of {worth(ALL).toLocaleString('en')} Reactor
          Crystals left to earn. Bronze gives 5, Silver 10 and Gold 20.
        </p>
        <div className="ach-tools">
          <input
            className="search"
            type="search"
            placeholder="Search name or how to get it"
            aria-label="Search achievements"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="ach-btns" role="group" aria-label="Show">
            {SHOW.map(([k, label]) => (
              <button
                key={k}
                type="button"
                className="btn btn--small"
                aria-pressed={show === k}
                onClick={() => setShow(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="ach-btns" role="group" aria-label="Medal">
            {Object.entries(MEDALS).map(([k, m]) => (
              <button
                key={k}
                type="button"
                className="btn btn--small"
                aria-pressed={medal === k}
                onClick={() => setMedal(medal === k ? null : k)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </section>
      <FileTabs
        view="achievements"
        label="Achievement tabs"
        active={id}
        tabs={ACHIEVEMENT_TABS.map((t) => {
          const list = t.groups.flatMap((g) => g.list);
          return {
            id: t.id,
            label: <TabName tab={t} />,
            count: filtered ? list.filter(fits).length : `${list.filter((a) => done.has(a.id)).length}/${list.length}`,
            body: body(t),
          };
        })}
      />
      <p className="muted small">
        Version 1.0 list, from community guides, in our own short words. Ticks are saved in this browser only.{' '}
        {got.length > 0 && (
          <button
            type="button"
            className="btn btn--small"
            onClick={() =>
              window.confirm('Clear every achievement tick?') &&
              change(
                ALL.map((a) => a.id),
                false,
              )
            }
          >
            Clear all ticks
          </button>
        )}
      </p>
    </div>
  );
}
