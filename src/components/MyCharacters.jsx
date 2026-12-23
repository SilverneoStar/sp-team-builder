// My Characters: tick who and which weapons you own (with Psyche and
// Attunement), see what's missing, and which banner is worth pulling on.
import { useState } from 'react';
import { CHARACTER_BY_ID, MOTIVES, PLAYABLE } from '../data/game.js';
import calendarJson from '../data/calendar.json';
import { PRESETS } from '../data/presets.js';
import { setOwned, useStore } from '../lib/myBuilds.js';
import { Portrait } from './Tags.jsx';
import DetectivePicker from './DetectivePicker.jsx';
import { oneDetective, useDetective } from '../lib/detective.js';

const FREE = ['munin', 'hugin'];
// The Detective (the main character) is one character played as Munin or Hugin,
// so the collection shows one card and keeps both ids in step.
const ROSTER = PLAYABLE.filter((c) => c.id !== 'hugin');
const setChar = (id, value) => {
  if (id === 'munin' || id === 'hugin') {
    setOwned('chars', 'munin', value);
    setOwned('chars', 'hugin', value);
  } else setOwned('chars', id, value);
};
const displayName = (c) => (c.isDetective ? 'The Detective' : c.name);
const TABS = [
  ['characters', 'Characters'],
  ['weapons', 'Motives'],
  ['worth-pulling', 'Worth pulling'],
];

export default function MyCharacters({ id }) {
  const tab = TABS.some(([k]) => k === id) ? id : 'characters';
  const { collection } = useStore();
  const owned = ROSTER.filter((c) => collection.chars[c.id]).length;
  return (
    <div className="mine">
      <nav className="ctabs" aria-label="My Characters">
        {TABS.map(([k, label]) => (
          <a key={k} href={`#/my-characters/${k}`} className={`ctab ${k === tab ? 'ctab--on' : ''}`} aria-current={k === tab ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <p className="note">
        {owned} of {ROSTER.length} characters marked (the Detective counts once). Saved in this browser only.
      </p>
      {tab === 'characters' && <CharGrid collection={collection} />}
      {tab === 'weapons' && <WeaponList collection={collection} />}
      {tab === 'worth-pulling' && <WorthPulling collection={collection} />}
    </div>
  );
}

function CharGrid({ collection }) {
  const [filter, setFilter] = useState('all');
  const det = useDetective();
  const list = oneDetective(PLAYABLE, det).filter((c) => (filter === 'all' ? true : filter === 'owned' ? collection.chars[c.id] : !collection.chars[c.id]));
  return (
    <section className="box" aria-label="Your characters">
      <div className="pbar pbar--wide" role="radiogroup" aria-label="Show">
        {[
          ['all', 'All'],
          ['owned', 'Owned'],
          ['missing', 'Missing'],
        ].map(([k, l]) => (
          <button key={k} role="radio" aria-checked={k === filter} className={k === filter ? 'on' : ''} onClick={() => setFilter(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="owngrid">
        {list.map((c) => {
          const own = collection.chars[c.id];
          return (
            <article key={c.id} className={`own ${own ? 'own--yes' : ''}`}>
              <button className="own__pic" aria-pressed={!!own} onClick={() => setChar(c.id, own ? null : { psyche: 0 })} title={own ? 'Mark as not owned' : 'Mark as owned'}>
                <Portrait c={c} />
                <span className="own__tick">{own ? '✓' : '+'}</span>
              </button>
              <p className="own__name">
                {displayName(c)}
              </p>
              {c.isDetective && <DetectivePicker compact />}
              {own && (
                <select value={own.psyche} aria-label={`${displayName(c)} Psyche`} onChange={(e) => setChar(c.id, { psyche: +e.target.value })}>
                  {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      P{n}
                    </option>
                  ))}
                </select>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function WeaponList({ collection }) {
  return (
    <div className="ownweapons">
      {[5, 4].map((r) => (
        <section key={r} className="box">
          <h2 className="rule">{r}-star Motives</h2>
          <ul className="owntiles">
            {MOTIVES.filter((m) => m.rarity === r).map((m) => {
              const own = collection.motives[m.id];
              const users = ROSTER.filter((c) => c.identity === m.identity && collection.chars[c.id]);
              return (
                <li key={m.id} className="ownweapon">
                  <label className="check-inline">
                    <input type="checkbox" checked={!!own} onChange={() => setOwned('motives', m.id, own ? null : { attunement: 1 })} />
                    <strong>{m.name}</strong> <span className="muted">{m.identity}</span>
                  </label>
                  {own && (
                    <select value={own.attunement} aria-label={`${m.name} Attunement`} onChange={(e) => setOwned('motives', m.id, { attunement: +e.target.value })}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          T{n}
                        </option>
                      ))}
                    </select>
                  )}
                  {own && <span className="muted small">{users.length ? `for ${users.map(displayName).join(', ')}` : 'none of your characters can use its skill'}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

const ownsFn = (collection) => (id) => FREE.includes(id) || !!collection.chars[id];

/** Score a character as a pull: teams it completes, roles it fills, and copies you already have. */
export function pullValue(c, collection) {
  const owns = ownsFn(collection);
  const why = [];
  let score = 0;
  const own = collection.chars[c.id];
  if (own) {
    if (own.psyche >= 6) return { score: -1, why: ['You already have every Psyche node.'] };
    score += 1;
    why.push(`You have it at P${own.psyche}; another copy adds P${own.psyche + 1}.`);
  } else {
    score += 3;
    why.push('New character for your roster.');
  }
  const completes = PRESETS.filter((p) => p.members.includes(c.id) && p.members.every((m) => m === c.id || owns(m)));
  if (completes.length && !own) {
    score += 3 * completes.length;
    why.push(`Completes ${completes.length} ready-made team${completes.length > 1 ? 's' : ''}: ${completes.map((p) => p.name).join(', ')}.`);
  }
  const fn = c.role?.function;
  const ownedChars = ROSTER.filter((x) => owns(x.id));
  const sameRole = ownedChars.filter((x) => x.role?.function === fn).length;
  if (!own && fn && sameRole === 0) (score += 3), why.push(`You have no ${fn} yet.`);
  else if (!own && fn === 'Healer' && sameRole < 2) (score += 1), why.push('A second Healer lets you run two teams.');
  const mates = ownedChars.filter((x) => x.attribute === c.attribute && x.id !== c.id).length;
  if (mates) (score += Math.min(2, mates)), why.push(`${mates} of your characters share its ${c.attribute} Attribute.`);
  if (c.rarity === 5) score += 1;
  return { score, why };
}

function WorthPulling({ collection }) {
  const banners = calendarJson.calendar.banners.filter((b) => b.type === 'Limited-Time Repertoire' && b.featured);
  const today = new Date().toISOString().slice(0, 10);
  const rows = banners.map((b) => {
    const c = CHARACTER_BY_ID[b.featured];
    const v = c?.upcoming ? { score: null, why: ['Kit not fully revealed yet; check back nearer the banner.'] } : c ? pullValue(c, collection) : null;
    return { b, c, v };
  });
  const standard = PLAYABLE.filter((c) => c.rarity === 5 && /^Standard/.test(c.obtain ?? ''))
    .map((c) => ({ c, v: pullValue(c, collection) }))
    .sort((a, b) => b.v.score - a.v.score);
  const verdict = (s) => (s == null ? 'Wait and see' : s >= 8 ? 'Strong pull' : s >= 5 ? 'Good pull' : s >= 2 ? 'Optional' : 'Skip');
  return (
    <section className="box">
      {!Object.keys(collection.chars).length && <p className="warn small">Mark who you own on the Characters tab first, or every banner looks like a new character.</p>}
      <h2 className="rule">Limited banners</h2>
      {rows.map(({ b, c, v }) =>
        c ? (
          <article key={b.name} className="preset">
            <div className="preset__faces">
              <Portrait c={c} />
            </div>
            <div className="preset__text">
              <h3>
                {c.name} <span className="muted small">· {b.name}</span>
              </h3>
              <p className="small muted">
                {b.start > today ? `Starts ${b.start}` : `From ${b.start}`} · {b.type}
              </p>
              <ul className="checks">
                {v.why.map((w, i) => (
                  <li key={i} className="check check--tip">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <span className={`verdict verdict--${verdict(v.score).split(' ')[0].toLowerCase()}`}>{verdict(v.score)}</span>
          </article>
        ) : null,
      )}
      <h2 className="rule">Standard 5-stars, best for you first</h2>
      <p className="muted small">Useful when choosing from a selector or spending Standard Shots.</p>
      {standard.map(({ c, v }) => (
        <article key={c.id} className="preset">
          <div className="preset__faces">
            <Portrait c={c} />
          </div>
          <div className="preset__text">
            <h3>{c.name}</h3>
            <p className="small">{v.why.join(' ')}</p>
          </div>
          <span className={`verdict verdict--${verdict(v.score).split(' ')[0].toLowerCase()}`}>{verdict(v.score)}</span>
        </article>
      ))}
    </section>
  );
}
